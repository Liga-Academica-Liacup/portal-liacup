/*
 * T054 — os tres comportamentos do ciclo de vida (FR-028 a FR-032, SC-015).
 *
 *   1. arquivar NAO remove, e o arquivado continua encontravel;
 *   2. arquivar um album leva as fotos junto, e restaurar traz as duas de volta;
 *   3. a segunda escrita da mesma versao e RECUSADA, devolvendo o que a pessoa
 *      tentou salvar.
 *
 * O terceiro e o unico que precisa de duas pessoas para acontecer na vida real,
 * e por isso e o que quase nunca e testado: aqui as duas sao dois clientes.
 *
 * E a escrita com contrato, com o banco de verdade (change seguranca-do-painel, D5 e D6):
 * arquivar e restaurar nas onze colecoes, e o motivo de cada recusa. O que o contrato recusa
 * sem chegar ao banco esta em src/lib/supabase/ciclo-de-vida.test.ts.
 */
import { createClient } from '@supabase/supabase-js'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { dataDoEventoParaGravar, quandoDoEvento } from '@/features/eventos/regras'
import { exigir } from '../politicas/ambiente'
import {
  apagarContas,
  clienteAnonimo,
  clienteAutenticado,
  clienteDeServico,
  criarConta,
  semTipos,
  type Cliente,
} from '../politicas/clientes'
import { COLECOES_DE_CONTEUDO, linhaMinima, MARCA } from '../politicas/colecoes'
import { limpar, semearAlbum } from '../politicas/preparo'
import { alterarComVersao, arquivar, restaurar } from '@/lib/supabase/ciclo-de-vida'

let servico: Cliente
let diretoria: Cliente

beforeAll(async () => {
  servico = clienteDeServico()
  diretoria = await clienteAutenticado()
  await limpar(servico, COLECOES_DE_CONTEUDO)
}, 120_000)

afterAll(async () => {
  await apagarContas()
  await limpar(servico, COLECOES_DE_CONTEUDO)
}, 120_000)

async function criarNoticia() {
  const { data, error } = await semTipos(servico)
    .from('noticias')
    .insert({ titulo: MARCA, categoria: 'liga', publicado: true, arquivado: false })
    .select('id, alterado_em')
    .single()
  if (error || !data) throw new Error(`preparacao falhou: ${error?.message}`)
  return data as { id: string; alterado_em: string }
}

describe('arquivar nao remove (FR-028, FR-029)', () => {
  it('apagar pelo caminho da aplicacao marca arquivado, e a linha continua no banco', async () => {
    const noticia = await criarNoticia()

    const r = await arquivar(semTipos(diretoria), 'noticias', noticia.id, noticia.alterado_em)
    expect(r.ok, 'a diretoria deveria conseguir arquivar').toBe(true)

    /* A testemunha e o cliente de servico: ele ve tudo, e por isso e ele que
       pode afirmar que a linha NAO sumiu. */
    const depois = await semTipos(servico)
      .from('noticias')
      .select('id, arquivado')
      .eq('id', noticia.id)
    expect(depois.data ?? [], 'arquivar removeu a linha').toHaveLength(1)
    expect((depois.data as { arquivado: boolean }[])[0]?.arquivado).toBe(true)
  })

  it('a consulta de arquivados encontra o que foi arquivado', async () => {
    const arquivadas = await semTipos(diretoria).from('noticias').select('id').eq('arquivado', true)
    expect(
      (arquivadas.data ?? []).length,
      'arquivar sem como olhar o arquivo e apagar'
    ).toBeGreaterThan(0)
  })
})

describe('arquivar um album leva as fotos (FR-030)', () => {
  it('desce no arquivamento e volta na restauracao', async () => {
    const album = await semTipos(servico)
      .from('galeria_albuns')
      .insert({ titulo: MARCA, publicado: true, arquivado: false })
      .select('id, alterado_em')
      .single()
    if (album.error) throw new Error(`preparacao falhou: ${album.error.message}`)
    const { id: albumId, alterado_em: versao } = album.data as {
      id: string
      alterado_em: string
    }

    await semTipos(servico)
      .from('galeria_fotos')
      .insert([
        { album_id: albumId, legenda: MARCA, publicado: true, arquivado: false },
        { album_id: albumId, legenda: MARCA, publicado: true, arquivado: false },
      ])

    const arquivado = await arquivar(semTipos(diretoria), 'galeria_albuns', albumId, versao)
    expect(arquivado.ok).toBe(true)

    const fotosArquivadas = await semTipos(servico)
      .from('galeria_fotos')
      .select('id')
      .eq('album_id', albumId)
      .eq('arquivado', true)
    expect(
      (fotosArquivadas.data ?? []).length,
      'album arquivado com fotos publicadas nao e estado intermediario, e vazamento'
    ).toBe(2)

    /* A versao mudou ao arquivar: para restaurar e preciso a nova. */
    const atual = await semTipos(servico)
      .from('galeria_albuns')
      .select('alterado_em')
      .eq('id', albumId)
      .single()
    const versaoNova = (atual.data as { alterado_em: string }).alterado_em

    const restaurado = await restaurar(semTipos(diretoria), 'galeria_albuns', albumId, versaoNova)
    expect(restaurado.ok).toBe(true)

    const fotosDeVolta = await semTipos(servico)
      .from('galeria_fotos')
      .select('id')
      .eq('album_id', albumId)
      .eq('arquivado', false)
    expect((fotosDeVolta.data ?? []).length, 'restaurar deixou fotos para tras').toBe(2)
  })
})

describe('edicao concorrente (FR-031, FR-032)', () => {
  it('a segunda escrita da mesma versao e recusada, e devolve o que foi tentado', async () => {
    const noticia = await criarNoticia()

    /* Duas pessoas abrem a MESMA versao. */
    const versaoQueAmbasAbriram = noticia.alterado_em

    const primeira = await alterarComVersao(
      semTipos(diretoria),
      'noticias',
      noticia.id,
      versaoQueAmbasAbriram,
      { titulo: `${MARCA} salvo pela primeira pessoa` }
    )
    expect(primeira.ok, 'a primeira escrita deveria passar').toBe(true)

    const tentativaDaSegunda = { titulo: `${MARCA} texto longo que a segunda pessoa escreveu` }
    const segunda = await alterarComVersao(
      semTipos(diretoria),
      'noticias',
      noticia.id,
      versaoQueAmbasAbriram,
      tentativaDaSegunda
    )

    expect(segunda.ok, 'a segunda escrita sobrescreveu a primeira em silencio').toBe(false)
    if (segunda.ok) return
    expect(segunda.motivo).toBe('conflito')
    /* O que impede a perda barulhenta: avisar sem devolver e pior que nao avisar. */
    if (segunda.motivo !== 'conflito') return
    expect(segunda.conteudoTentado, 'a recusa perdeu o texto da pessoa').toEqual(tentativaDaSegunda)

    /* E o banco ficou com o da primeira, nao com o da segunda. */
    const noBanco = await semTipos(servico)
      .from('noticias')
      .select('titulo')
      .eq('id', noticia.id)
      .single()
    expect((noBanco.data as { titulo: string }).titulo).toBe(`${MARCA} salvo pela primeira pessoa`)
  })
})

type Linha = Record<string, unknown> & { id: string; alterado_em: string }

async function lerLinha(colecao: string, id: string): Promise<Linha> {
  const { data, error } = await semTipos(servico).from(colecao).select('*').eq('id', id).single()
  if (error) throw new Error(`leitura falhou: ${error.message}`)
  return data as Linha
}

describe('arquivar e restaurar nas onze colecoes, e nada mais muda', () => {
  it.each(COLECOES_DE_CONTEUDO)('%s', async (colecao) => {
    const albumId = colecao === 'galeria_fotos' ? await semearAlbum(servico) : undefined
    const criada = await semTipos(servico)
      .from(colecao)
      .insert(linhaMinima(colecao, { albumId }))
      .select('id')
      .single()
    if (criada.error) throw new Error(`preparacao falhou: ${criada.error.message}`)
    const antes = await lerLinha(colecao, (criada.data as { id: string }).id)

    const ida = await arquivar(semTipos(diretoria), colecao, antes.id, antes.alterado_em)
    if (!ida.ok) throw new Error(`${colecao}: nao arquivou, ${ida.motivo}`)
    expect(await lerLinha(colecao, antes.id)).toEqual({
      ...antes,
      arquivado: true,
      alterado_em: ida.alteradoEm,
    })

    const volta = await restaurar(semTipos(diretoria), colecao, antes.id, ida.alteradoEm)
    if (!volta.ok) throw new Error(`${colecao}: nao restaurou, ${volta.motivo}`)
    expect(await lerLinha(colecao, antes.id)).toEqual({ ...antes, alterado_em: volta.alteradoEm })
  })
})

describe('a escrita com contrato (LB-32, LB-33)', () => {
  it('grava os campos do contrato, e a data do evento volta igual', async () => {
    const criado = await semTipos(servico)
      .from('eventos')
      .insert(linhaMinima('eventos'))
      .select('id, alterado_em')
      .single()
    if (criado.error) throw new Error(`preparacao falhou: ${criado.error.message}`)
    const { id, alterado_em: versao } = criado.data as Linha
    const r = await alterarComVersao(semTipos(diretoria), 'eventos', id, versao, {
      /* Horario de verao: com -3 fixo, a hora voltaria errada. */
      data_evento: dataDoEventoParaGravar('2018-12-01', '19:00'),
      local: 'Auditorio',
      descricao: null,
    })
    expect(r.ok).toBe(true)
    const depois = await lerLinha('eventos', id)
    expect(depois).toMatchObject({ local: 'Auditorio', descricao: null })
    expect(quandoDoEvento(depois.data_evento as string)).toMatchObject({
      dataIso: '2018-12-01',
      hora: '19h00',
    })
  })

  it.each(['autor_id', 'inventado'])('%s, junto com o titulo: nada muda', async (campo) => {
    const { id } = await criarNoticia()
    const antes = await lerLinha('noticias', id)
    const r = await alterarComVersao(semTipos(diretoria), 'noticias', id, antes.alterado_em, {
      titulo: `${MARCA} trocado`,
      [campo]: null,
    })
    expect(r).toEqual({ ok: false, motivo: 'invalida', campo })
    expect(await lerLinha('noticias', id)).toEqual(antes)
  })

  /* A chave publica com uma sessao que nao vale: o banco recusa o proprio token. */
  const comSessaoQueNaoVale = () =>
    createClient(exigir('SUPABASE_TESTE_URL'), exigir('SUPABASE_TESTE_ANON_KEY'), {
      accessToken: () => Promise.resolve('nao.e.sessao'),
    })

  it.each([
    ['sem sessao', () => semTipos(clienteAnonimo()), 'recusada'],
    ['com sessao que nao vale', comSessaoQueNaoVale, 'recusada'],
    [
      /* O limite do D6: a politica esconde a linha, e nao da erro. */
      'com conta sem papel',
      async () => semTipos((await criarConta('sem-papel.teste@example.com')).cliente),
      'conflito',
    ],
  ])('%s: o motivo, e nada do banco no resultado nem no registro', async (_quem, abrir, motivo) => {
    const { id } = await criarNoticia()
    const antes = await lerLinha('noticias', id)
    const cliente = await abrir()
    const registro = vi.spyOn(console, 'error').mockImplementation(() => {})
    try {
      const conteudo = { titulo: `${MARCA} trocado` }
      const r = await alterarComVersao(cliente, 'noticias', id, antes.alterado_em, conteudo)
      expect(r).toEqual({
        ok: false,
        motivo,
        ...(motivo === 'conflito' ? { conteudoTentado: conteudo } : {}),
      })
      expect(registro.mock.calls).toEqual([[`[noticias] escrita nao feita: ${motivo}`]])
    } finally {
      registro.mockRestore()
    }
    expect(await lerLinha('noticias', id)).toEqual(antes)
  })
})
