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
 * arquivar e restaurar nas nove colecoes que nao sao a das noticias nem a dos eventos, e o motivo de cada recusa. O que o
 * contrato recusa sem chegar ao banco esta em src/lib/supabase/ciclo-de-vida.test.ts.
 *
 * AS NOTICIAS E OS EVENTOS TEM QUATRO ACOES (changes publicar-noticias, D1, e publicar-eventos, D2): cada uma com cada
 * situacao, com a versao antiga e com quem nao pode.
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
import { permitiu, recusou } from '../politicas/matriz'
import { limpar, semearAlbum } from '../politicas/preparo'
import {
  alterarComVersao,
  arquivar,
  mudarSituacaoDoConteudo,
  restaurar,
  type ColecaoComSituacao,
} from '@/lib/supabase/ciclo-de-vida'
import { ACOES_DA_SITUACAO, type AcaoDaSituacao } from '@/lib/utils/acoes-da-situacao'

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

    const { id, alterado_em: versao } = noticia
    const r = await mudarSituacaoDoConteudo(semTipos(diretoria), 'noticias', 'arquivar', id, versao)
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

const AS_OUTRAS_NOVE = COLECOES_DE_CONTEUDO.filter(
  (colecao) => colecao !== 'noticias' && colecao !== 'eventos'
)

describe('arquivar e restaurar nas outras nove colecoes, e nada mais muda', () => {
  it('sao nove', () => expect(AS_OUTRAS_NOVE).toHaveLength(9))

  it.each(AS_OUTRAS_NOVE)('%s', async (colecao) => {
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

/* ---------- As quatro acoes (changes publicar-noticias, D1, e publicar-eventos, D2) ------------------- */

type Marcas = { publicado: boolean; arquivado: boolean }
const SITUACOES = {
  rascunho: { publicado: false, arquivado: false },
  publicada: { publicado: true, arquivado: false },
  arquivada: { publicado: false, arquivado: true },
} as const satisfies Record<string, Marcas>
const ACOES = ACOES_DA_SITUACAO
/** As cinco que valem, e a situacao a que cada uma leva. */
const VALEM: Partial<Record<string, keyof typeof SITUACOES>> = {
  'publicar rascunho': 'publicada',
  'tirar-do-ar publicada': 'rascunho',
  'arquivar rascunho': 'arquivada',
  'arquivar publicada': 'arquivada',
  'restaurar arquivada': 'rascunho',
}
/** A situacao em que cada acao vale. */
const PARTIDA = {
  publicar: 'rascunho',
  'tirar-do-ar': 'publicada',
  arquivar: 'publicada',
  restaurar: 'arquivada',
} as const satisfies Record<AcaoDaSituacao, keyof typeof SITUACOES>

/** Todos os campos preenchidos, para "nada mais muda" ter o que comparar. */
const CHEIA: Readonly<Record<ColecaoComSituacao, Record<string, unknown>>> = {
  noticias: {
    titulo: MARCA,
    categoria: 'liga',
    resumo: 'Resumo',
    fonte: 'UnB',
    link_externo: 'https://exemplo.org/a',
    data_noticia: '2031-06-10',
    ordem: 3,
  },
  eventos: {
    titulo: MARCA,
    descricao: 'Descricao',
    data_evento: '2031-08-22T22:00:00+00:00',
    data_fim: '2031-08-23T00:00:00+00:00',
    tipo: 'Roda de conversa',
    local: 'Auditorio',
    observacao: 'Aberto ao publico',
    inscricao_url: 'https://exemplo.org/a',
    ordem: 3,
  },
}
/** O campo que a outra pessoa muda, no caso da versao antiga. */
const OUTRO_CAMPO = { noticias: 'resumo', eventos: 'descricao' } as const

async function criarCheia(colecao: ColecaoComSituacao, marcas: Marcas): Promise<Linha> {
  const { data, error } = await semTipos(servico)
    .from(colecao)
    .insert({ ...CHEIA[colecao], ...marcas })
    .select('*')
    .single()
  if (error) throw new Error(`preparacao falhou: ${error.message}`)
  return data as Linha
}
const comoResposta = (r: { ok: boolean; motivo?: string }) => ({
  error: r.ok ? null : { message: r.motivo ?? '' },
})

const AS_DUAS = [
  ['da noticia', 'noticias'],
  ['do evento', 'eventos'],
] as const

describe.each(AS_DUAS)('mudar a situacao %s, com a conta da diretoria', (_nome, colecao) => {
  const combinacoes = ACOES.flatMap((acao) =>
    (Object.keys(SITUACOES) as (keyof typeof SITUACOES)[]).map((de) => ({
      acao,
      nome: `${acao}, da ${de}: ${VALEM[`${acao} ${de}`] ?? 'conflito'}`,
      de,
      para: VALEM[`${acao} ${de}`],
    }))
  )
  it('sao 12 combinacoes, e 5 valem', () => {
    expect(combinacoes).toHaveLength(12)
    expect(combinacoes.filter(({ para }) => para)).toHaveLength(5)
  })

  it.each(combinacoes)('$nome', async ({ acao, de, para }) => {
    const antes = await criarCheia(colecao, SITUACOES[de])
    const cliente = semTipos(diretoria)
    const r = await mudarSituacaoDoConteudo(cliente, colecao, acao, antes.id, antes.alterado_em)
    const depois = await lerLinha(colecao, antes.id)
    if (para === undefined) {
      recusou(comoResposta(r), `${colecao}: ${acao}, da ${de}`)
      expect(r).toMatchObject({ ok: false, motivo: 'conflito' })
      expect(depois).toEqual(antes)
      return
    }
    permitiu(comoResposta(r), `${colecao}: ${acao}, da ${de}`)
    if (!r.ok) return
    expect(depois).toEqual({ ...antes, ...SITUACOES[para], alterado_em: r.alteradoEm })
    expect(r.alteradoEm).not.toBe(antes.alterado_em)
  })

  it('a arquivada antes desta regra, ainda marcada como publicada, volta como rascunho', async () => {
    const antes = await criarCheia(colecao, { publicado: true, arquivado: true })
    const cliente = semTipos(diretoria)
    const r = await mudarSituacaoDoConteudo(
      cliente,
      colecao,
      'restaurar',
      antes.id,
      antes.alterado_em
    )
    permitiu(comoResposta(r), `${colecao}: restaurar uma arquivada antiga`)
    expect(await lerLinha(colecao, antes.id)).toMatchObject(SITUACOES.rascunho)
    /* A testemunha de quem visita: ela nao voltou ao site. */
    const doSite = await semTipos(clienteAnonimo()).from(colecao).select('id').eq('id', antes.id)
    expect(doSite.data).toEqual([])
  })

  /* So neste estado a condicao de nao estar arquivado decide sozinha se "tirar do ar" vale. */
  it('a mesma, com as outras tres acoes: conflito, e continua fora do site', async () => {
    const antes = await criarCheia(colecao, { publicado: true, arquivado: true })
    for (const acao of ['publicar', 'tirar-do-ar', 'arquivar'] as const) {
      const { id, alterado_em: versao } = antes
      const r = await mudarSituacaoDoConteudo(semTipos(diretoria), colecao, acao, id, versao)
      recusou(comoResposta(r), `${colecao}: ${acao}, de uma arquivada antiga`)
      expect(r, acao).toMatchObject({ motivo: 'conflito' })
      expect(await lerLinha(colecao, id), acao).toEqual(antes)
    }
  })

  it.each(ACOES)('%s, com a versao de antes de outra mudanca: conflito', async (acao) => {
    const cliente = semTipos(diretoria)
    const aberta = await criarCheia(colecao, SITUACOES[PARTIDA[acao]])
    /* Outra pessoa muda o conteudo, e a situacao continua a mesma: so a versao separa as duas. */
    const outra = await semTipos(servico)
      .from(colecao)
      .update({ [OUTRO_CAMPO[colecao]]: 'De outra pessoa' })
      .eq('id', aberta.id)
    expect(outra.error).toBeNull()
    const antes = await lerLinha(colecao, aberta.id)
    expect(antes.alterado_em).not.toBe(aberta.alterado_em)
    const r = await mudarSituacaoDoConteudo(cliente, colecao, acao, aberta.id, aberta.alterado_em)
    recusou(comoResposta(r), `${colecao}: ${acao}, com a versao antiga`)
    expect(r).toMatchObject({ motivo: 'conflito' })
    expect(await lerLinha(colecao, aberta.id)).toEqual(antes)
  })

  it('salvar uma arquivada, com a versao certa: conflito, e nada muda', async () => {
    const antes = await criarCheia(colecao, SITUACOES.arquivada)
    const conteudo = { titulo: `${MARCA} trocado` }
    const { id, alterado_em: versao } = antes
    const r = await alterarComVersao(semTipos(diretoria), colecao, id, versao, conteudo)
    recusou(comoResposta(r), `${colecao}: salvar uma arquivada`)
    expect(r).toEqual({ ok: false, motivo: 'conflito', conteudoTentado: conteudo })
    expect(await lerLinha(colecao, id)).toEqual(antes)
  })

  it(`arquivar e restaurar de antes recusam ${colecao === 'noticias' ? 'as noticias' : 'os eventos'}, sem mudar nada`, async () => {
    const antes = await criarCheia(colecao, SITUACOES.publicada)
    for (const mudar of [arquivar, restaurar]) {
      const r = await mudar(semTipos(diretoria), colecao, antes.id, antes.alterado_em)
      recusou(comoResposta(r), `${colecao}: o par antigo`)
      expect(r).toEqual({ ok: false, motivo: 'invalida', campo: null })
    }
    expect(await lerLinha(colecao, antes.id)).toEqual(antes)
  })
})

describe.each(AS_DUAS)('mudar a situacao %s, com quem nao pode', (_nome, colecao) => {
  it.each(ACOES)('%s: a conta sem papel e quem nao tem sessao nao mudam nada', async (acao) => {
    const semPapel = await criarConta(`situacao-${colecao}-${acao}.teste@example.com`)
    const antes = await criarCheia(colecao, SITUACOES[PARTIDA[acao]])
    for (const [quem, cliente, motivo] of [
      ['a conta sem papel', semPapel.cliente, 'conflito'],
      ['quem nao tem sessao', clienteAnonimo(), 'recusada'],
    ] as const) {
      const r = await mudarSituacaoDoConteudo(
        semTipos(cliente),
        colecao,
        acao,
        antes.id,
        antes.alterado_em
      )
      recusou(comoResposta(r), `${colecao}: ${quem}, ${acao}`)
      expect(r, quem).toMatchObject({ motivo })
      expect(await lerLinha(colecao, antes.id), quem).toEqual(antes)
    }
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

  /* Change painel-de-eventos, D3. */
  it('salvar um evento arquivado, com a versao certa: conflito, e nada muda', async () => {
    const arquivado = await semTipos(servico)
      .from('eventos')
      .insert({ ...linhaMinima('eventos'), arquivado: true })
      .select('*')
      .single()
    if (arquivado.error) throw new Error(`preparacao falhou: ${arquivado.error.message}`)
    const antes = arquivado.data as Linha
    const conteudo = { titulo: `${MARCA} trocado`, tipo: 'Roda' }
    const r = await alterarComVersao(
      semTipos(diretoria),
      'eventos',
      antes.id,
      antes.alterado_em,
      conteudo
    )
    recusou(comoResposta(r), 'eventos: salvar um arquivado')
    expect(r).toEqual({ ok: false, motivo: 'conflito', conteudoTentado: conteudo })
    expect(await lerLinha('eventos', antes.id)).toEqual(antes)
  })

  it.each([
    ['autor_id', null],
    ['inventado', null],
    /* So `mudarSituacaoDoConteudo` a grava (change imagem-das-noticias, D10). */
    ['publicado', false],
  ])('%s, junto com o titulo: nada muda', async (campo, valor) => {
    const { id } = await criarNoticia()
    const antes = await lerLinha('noticias', id)
    const r = await alterarComVersao(semTipos(diretoria), 'noticias', id, antes.alterado_em, {
      titulo: `${MARCA} trocado`,
      [campo]: valor,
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
