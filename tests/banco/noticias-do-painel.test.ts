/*
 * AS NOTÍCIAS DO PAINEL CONTRA O BANCO DE VERDADE (changes painel-de-noticias, D3 e D4, e
 * publicar-noticias, D2, D3 e D7): as funções que
 * as ações e as telas chamam, com a sessão que o portal abre. A guarda e a origem, que vêm antes delas,
 * estão em src/features/noticias/acoes.test.ts.
 *
 * As linhas ficam em 2031, à frente das de exemplo, e levam a marca, que a limpeza apaga.
 *
 * ESTE ARQUIVO CARREGA MÓDULOS SÓ DELE, e os descarta ao sair. A suíte do banco roda sem isolamento
 * (vitest.banco.config.mts), e a ordem dos arquivos muda: o `dados.ts` daqui, sem as trocas de módulo
 * de leitura-publica.test.ts, ficaria para ele, ou o de lá para cá. Descartar zera também o contador
 * de células das políticas, e por isso o que ele tinha passa para o novo.
 */
import { randomUUID } from 'node:crypto'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import type { ConteudoDaNoticia, ListaDoPainel } from '@/features/noticias/tipos'
import { exigir } from '../politicas/ambiente'
import { apagarContas, clienteDeServico, criarConta, type Cliente } from '../politicas/clientes'
import { linhaMinima, MARCA } from '../politicas/colecoes'
import { contagem, ninguemGravou, permitiu, recusou } from '../politicas/matriz'
import { limpar, semear, type Semeadura } from '../politicas/preparo'
import { cookiesPara } from '../servico-de-contas-falso'

vi.mock('next/headers', async () => (await import('./navegador-falso')).cabecalhosDoNext)
vi.mock('next/server', async (original) => ({
  ...(await original<typeof import('next/server')>()),
  connection: async () => {},
}))

type Camada = typeof import('@/features/noticias/dados')
let camada: Camada
let filtroDaLista: (typeof import('@/features/noticias/regras'))['filtroDaLista']
let navegador: (typeof import('./navegador-falso'))['navegador']

let servico: Cliente
let idDaDiretoria: string
let linhas: Semeadura
const aparelhos = {
  diretoria: new Map<string, string>(),
  semPapel: new Map<string, string>(),
  semSessao: new Map<string, string>(),
}
const usar = (quem: keyof typeof aparelhos) => void (navegador.aparelho = aparelhos[quem])

const conteudo = (extra: Partial<ConteudoDaNoticia> = {}): ConteudoDaNoticia => ({
  titulo: `${MARCA} ${randomUUID()}`,
  categoria: 'liga',
  resumo: 'Resumo',
  data_noticia: '2031-06-10',
  fonte: null,
  link_externo: null,
  ...extra,
})
const lerLinha = async (id: string) => {
  const { data, error } = await servico.from('noticias').select('*').eq('id', id).single()
  if (error) throw new Error(`a testemunha não leu (${error.code})`)
  return data
}
const acharPeloTitulo = (titulo: string) => (cliente: Cliente) =>
  cliente.from('noticias').select('id').eq('titulo', titulo)
/** O resultado da camada, na forma que os contadores de células leem. */
const comoResposta = (r: { ok: boolean; motivo?: string }) => ({
  error: r.ok ? null : { message: r.motivo ?? '' },
})
const itensDe = (lista: ListaDoPainel) => {
  if (lista.situacao !== 'disponivel') throw new Error('a lista veio indisponível')
  return lista.itens
}

beforeAll(async () => {
  vi.resetModules()
  camada = await import('@/features/noticias/dados')
  ;({ filtroDaLista } = await import('@/features/noticias/regras'))
  ;({ navegador } = await import('./navegador-falso'))
  const { criarSessao } = await import('@/lib/supabase/sessao')

  vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', exigir('SUPABASE_TESTE_URL'))
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY', exigir('SUPABASE_TESTE_ANON_KEY'))
  servico = clienteDeServico()
  await limpar(servico, ['noticias'])
  linhas = await semear(servico, 'noticias')
  const { error } = await servico
    .from('noticias')
    .update({ data_noticia: '2031-06-10' })
    .in('id', Object.values(linhas))
  if (error) throw new Error(`preparação falhou (${error.code})`)
  const email = 'noticias-do-painel.teste@example.com'
  const conta = await criarConta(email, 'editor')
  idDaDiretoria = conta.id
  usar('diretoria')
  expect((await criarSessao(email, conta.senha)).situacao).toBe('entrou')

  /* O portal não deixa a conta sem papel entrar. A sessão dela vem direto do serviço de contas, para o
     banco ser quem recusa. */
  const semPapel = await criarConta('noticias-sem-papel.teste@example.com')
  const { data } = await semPapel.cliente.auth.getSession()
  if (!data.session) throw new Error('a conta sem papel ficou sem sessão')
  for (const { name, value } of cookiesPara(data.session)) aparelhos.semPapel.set(name, value)
})
afterAll(async () => {
  vi.unstubAllEnvs()
  navegador.aparelho = new Map()
  await apagarContas()
  await limpar(servico, ['noticias'])

  vi.resetModules()
  Object.assign((await import('../politicas/matriz')).contagem, contagem)
})

describe('a diretoria', () => {
  it('cria: a notícia nasce rascunho, com a autoria de quem criou', async () => {
    usar('diretoria')
    const nova = conteudo({ fonte: 'UnB', link_externo: 'https://exemplo.org/a' })
    const criada = await camada.guardarNoticiaNova(nova)
    permitiu(comoResposta(criada), 'noticias: a diretoria cria pelo painel')
    if (!criada.ok) return
    expect(await lerLinha(criada.id)).toMatchObject({
      ...nova,
      publicado: false,
      arquivado: false,
      autor_id: idDaDiretoria,
    })
  })

  it('altera: a situação e a autoria ficam como estavam', async () => {
    usar('diretoria')
    const antes = await lerLinha(linhas.publicado)
    const mudanca = conteudo({ resumo: 'Outro', data_noticia: '2031-06-11' })
    const r = await camada.guardarAlteracoes(antes.id, antes.alterado_em, mudanca)
    permitiu(comoResposta(r), 'noticias: a diretoria altera pelo painel')
    expect(await lerLinha(antes.id)).toEqual({
      ...antes,
      ...mudanca,
      alterado_em: r.ok ? r.alteradoEm : '',
    })
  })

  it('duas edições com a mesma versão: a segunda é conflito, e fica o da primeira', async () => {
    usar('diretoria')
    const lida = await camada.lerNoticiaDoPainel(linhas.rascunho)
    if (lida.situacao !== 'encontrada') throw new Error('a preparação não achou a notícia')
    const { id, versao } = lida.noticia
    const primeira = conteudo()
    const segunda = conteudo()
    permitiu(
      comoResposta(await camada.guardarAlteracoes(id, versao, primeira)),
      'noticias: a primeira edição'
    )
    const r = await camada.guardarAlteracoes(id, versao, segunda)
    recusou(comoResposta(r), 'noticias: a segunda edição da mesma versão')
    expect(r).toEqual({ ok: false, motivo: 'conflito', conteudoTentado: segunda })
    expect((await lerLinha(id)).titulo).toBe(primeira.titulo)
  })

  it('lê as três situações, na lista e uma a uma', async () => {
    usar('diretoria')
    const lista = itensDe(await camada.listarNoticiasDoPainel())
    for (const [id, situacao] of [
      [linhas.publicado, 'publicada'],
      [linhas.rascunho, 'rascunho'],
      [linhas.arquivado, 'arquivada'],
    ] as const) {
      contagem.permissoes += 1
      expect(lista.find((item) => item.id === id)?.situacao).toBe(situacao)
      const linha = await lerLinha(id)
      expect(await camada.lerNoticiaDoPainel(id)).toMatchObject({
        situacao: 'encontrada',
        noticia: { id, situacao, versao: linha.alterado_em, valores: { titulo: linha.titulo } },
      })
    }
  })

  /* As 12 combinações de ação e situação estão em ciclo-de-vida.test.ts. */
  it('publica, tira do ar, arquiva e restaura, com a versão que a leitura traz', async () => {
    usar('diretoria')
    const criada = await camada.guardarNoticiaNova(conteudo())
    if (!criada.ok) throw new Error('a preparação não criou')
    for (const [acao, situacao] of [
      ['publicar', 'publicada'],
      ['tirar-do-ar', 'rascunho'],
      ['arquivar', 'arquivada'],
      ['restaurar', 'rascunho'],
    ] as const) {
      const lida = await camada.lerNoticiaDoPainel(criada.id)
      if (lida.situacao !== 'encontrada') throw new Error('a notícia sumiu')
      const r = await camada.mudarSituacao(acao, criada.id, lida.noticia.versao)
      permitiu(comoResposta(r), `noticias: a diretoria pode ${acao} pelo painel`)
      expect(await camada.lerNoticiaDoPainel(criada.id)).toMatchObject({ noticia: { situacao } })
      /* A mesma versão de novo: o segundo envio não faz nada. */
      expect(await camada.mudarSituacao(acao, criada.id, lida.noticia.versao)).toMatchObject({
        motivo: 'conflito',
      })
    }
  })

  it('a que não existe é não encontrada', async () => {
    usar('diretoria')
    expect(await camada.lerNoticiaDoPainel(randomUUID())).toEqual({ situacao: 'nao-encontrada' })
  })
})

describe.each([
  ['a conta sem papel', 'semPapel'],
  ['quem não tem sessão', 'semSessao'],
] as const)('%s', (nome, quem) => {
  it('não cria, e nada é gravado', async () => {
    usar(quem)
    const nova = conteudo()
    const r = await camada.guardarNoticiaNova(nova)
    recusou(comoResposta(r), `noticias: ${nome} cria pelo painel`)
    expect(r).toEqual({ ok: false, motivo: 'recusada' })
    await ninguemGravou(acharPeloTitulo(nova.titulo), servico, `noticias: ${nome} cria`)
  })

  it.each(['publicado', 'rascunho', 'arquivado'] as const)(
    'não altera, e a linha fica igual: %s',
    async (qual) => {
      usar(quem)
      const antes = await lerLinha(linhas[qual])
      const r = await camada.guardarAlteracoes(antes.id, antes.alterado_em, conteudo())
      recusou(comoResposta(r), `noticias: ${nome} altera pelo painel (${qual})`)
      /* O limite do D6 da seguranca-do-painel: com sessão, a política esconde a linha, e não dá erro. */
      expect(r).toMatchObject({ motivo: quem === 'semPapel' ? 'conflito' : 'recusada' })
      expect(await lerLinha(antes.id)).toEqual(antes)
    }
  )

  it.each([
    ['publicar', 'rascunho'],
    ['tirar-do-ar', 'publicado'],
    ['arquivar', 'rascunho'],
    ['restaurar', 'arquivado'],
  ] as const)('não pode %s, e a linha fica igual', async (acao, qual) => {
    usar(quem)
    const antes = await lerLinha(linhas[qual])
    const r = await camada.mudarSituacao(acao, antes.id, antes.alterado_em)
    recusou(comoResposta(r), `noticias: ${nome} tenta ${acao} pelo painel`)
    expect(r).toMatchObject({ motivo: quem === 'semPapel' ? 'conflito' : 'recusada' })
    expect(await lerLinha(antes.id)).toEqual(antes)
  })

  it('não vê rascunho nem arquivada, na lista nem pelo identificador', async () => {
    usar(quem)
    const lista = await camada.listarNoticiasDoPainel()
    const ids = lista.situacao === 'disponivel' ? lista.itens.map(({ id }) => id) : []
    if (quem === 'semSessao') expect(lista).toEqual({ situacao: 'indisponivel' })
    for (const qual of ['rascunho', 'arquivado'] as const) {
      const id = linhas[qual]
      /* A testemunha: a linha existe. */
      expect((await lerLinha(id)).id).toBe(id)
      contagem.recusas += 1
      expect(ids, `${nome} viu a ${qual} na lista`).not.toContain(id)
      expect(await camada.lerNoticiaDoPainel(id)).toEqual({
        situacao: quem === 'semPapel' ? 'nao-encontrada' : 'indisponivel',
      })
    }
  })
})

it('com mais de 100 no banco: as 100 mais novas, na ordem, e o total de todas', async () => {
  const { error } = await servico.from('noticias').insert(
    Array.from({ length: 101 }, (_, n) => ({
      ...linhaMinima('noticias'),
      titulo: `${MARCA} ${n}`,
      categoria: 'liga',
      /* Quatro dias, para haver empate de data. */
      data_noticia: `2031-07-0${(n % 4) + 1}`,
    }))
  )
  expect(error).toBeNull()
  /* A mais nova pela criação, no dia mais novo: é a primeira. */
  const ultima = conteudo({ data_noticia: '2031-07-04' })
  usar('diretoria')
  const criada = await camada.guardarNoticiaNova(ultima)
  const todas = await servico
    .from('noticias')
    .select('id, data_noticia, criado_em', { count: 'exact' })
    .order('data_noticia', { ascending: false })
    .order('criado_em', { ascending: false })
    .order('id')
  expect(todas.count).toBeGreaterThan(101)

  const lista = await camada.listarNoticiasDoPainel()
  expect(lista).toMatchObject({ situacao: 'disponivel', total: todas.count })
  const itens = itensDe(lista)
  expect(itens).toHaveLength(camada.TETO_DA_LISTA_DO_PAINEL)
  expect(itens.map(({ id }) => id)).toEqual(todas.data?.slice(0, 100).map(({ id }) => id))
  expect(itens[0]?.id).toBe(criada.ok ? criada.id : 'não criou')
})

/* Depois do caso de cima, de propósito: há mais de 100 notícias mais novas que todas estas. */
describe('a busca e o filtro da lista', () => {
  /* Uma palavra só destas linhas, para as de outros casos não entrarem na conta. */
  const SO_DAQUI = 'zq7k'
  const titulo = (texto: string) => `${MARCA} ${SO_DAQUI} ${texto}`
  const NOTICIA_JUNTA = 'Not\u00edcia'
  const NOTICIA_SEPARADA = 'Noti\u0301cia'
  const COM_SINAIS = 'a.*b (c) [d] \\e 50% f_g, "h" \'i\' {2} ^j$ k|l m+ n? #o'
  const TITULOS = {
    junta: titulo(`${NOTICIA_JUNTA} da a\u00e7\u00e3o`),
    separada: titulo(`${NOTICIA_SEPARADA} da ac\u0327a\u0303o`),
    maiuscula: titulo('NOT\u00cdCIA DA A\u00c7\u00c3O'),
    semAcento: titulo('noticia da acao'),
    sinais: titulo(COM_SINAIS),
    outra: titulo('axxb outra coisa'),
  }
  const ids: Record<string, string> = {}

  beforeAll(async () => {
    const { data, error } = await servico
      .from('noticias')
      .insert(
        Object.values(TITULOS).map((texto, n) => ({
          ...linhaMinima('noticias'),
          titulo: texto,
          categoria: 'liga',
          data_noticia: '2031-01-01',
          publicado: n === 1,
          arquivado: n === 2,
        }))
      )
      .select('id, titulo')
    if (error) throw new Error(`preparação falhou (${error.code})`)
    for (const [nome, texto] of Object.entries(TITULOS))
      ids[nome] = data.find((linha) => linha.titulo === texto)?.id ?? 'não gravou'
  })

  const procurar = async (pedido: Parameters<typeof filtroDaLista>[0]) => {
    usar('diretoria')
    const lista = await camada.listarNoticiasDoPainel(filtroDaLista(pedido))
    const achados = new Set(itensDe(lista).map(({ id }) => id))
    if (lista.situacao === 'disponivel') expect(lista.total).toBe(achados.size)
    return Object.keys(ids).filter((nome) => achados.has(ids[nome]!))
  }
  const AS_QUATRO = ['junta', 'separada', 'maiuscula', 'semAcento']

  it('acha a que está fora das 100 mais novas', async () => {
    usar('diretoria')
    const primeiras = new Set(itensDe(await camada.listarNoticiasDoPainel()).map(({ id }) => id))
    for (const id of Object.values(ids)) expect(primeiras.has(id)).toBe(false)
    expect(await procurar({ busca: SO_DAQUI })).toEqual(Object.keys(TITULOS))
  })

  /* O gravado das duas formas, e o digitado das duas (ajuste 3 do gestor). */
  it.each([
    ['sem acento', 'noticia'],
    ['com acento', NOTICIA_JUNTA],
    ['com o acento separado', NOTICIA_SEPARADA],
    ['em maiúsculas', 'NOT\u00cdCIA'],
    ['em maiúsculas, sem acento', 'NOTICIA'],
    ['com cedilha e til', 'not\u00edcia da a\u00e7\u00e3o'],
    ['com cedilha e til separados', 'noticia da ac\u0327a\u0303o'],
    ['com cedilha e til, sem acento', 'NOTICIA DA ACAO'],
    ['só um pedaço, que acaba na vogal', `${SO_DAQUI} noti`],
  ])('digitado %s, acha os quatro jeitos de gravar', async (_, busca) => {
    expect(await procurar({ busca })).toEqual(AS_QUATRO)
  })

  it.each([
    ...['.*', '(', '(c)', '[d', '[d]', '\\', '\\e', '%', '50%', 'f_g', ',', '"h"', "'i'"],
    ...['{2}', '^j$', 'k|l', 'm+', 'n?', '#o', '$', COM_SINAIS],
  ])('o sinal vale por ele mesmo: %s', async (sinal) => {
    expect(await procurar({ busca: sinal })).toEqual(['sinais'])
  })

  it.each(['\\d', '***', '%zq7k%', 'acao$', 'x,publicado.eq.true', '***:(?i)a'])(
    'o que não está em título nenhum não acha nada, e não dá erro: %s',
    async (busca) => {
      expect(await procurar({ busca })).toEqual([])
    }
  )

  it('60 vogais com acento: o banco responde, sem erro', async () => {
    expect(await procurar({ busca: 'ã'.repeat(60), situacao: 'rascunho' })).toEqual([])
  })

  it.each([
    ['rascunho', ['junta', 'semAcento', 'sinais', 'outra']],
    ['publicada', ['separada']],
    ['arquivada', ['maiuscula']],
  ])('com a busca, só a situação %s', async (situacao, esperadas) => {
    expect(await procurar({ busca: SO_DAQUI, situacao })).toEqual(esperadas)
  })

  it('a conta sem papel não acha rascunho nem arquivada pela busca', async () => {
    usar('semPapel')
    const lista = await camada.listarNoticiasDoPainel(filtroDaLista({ busca: SO_DAQUI }))
    const achados = lista.situacao === 'disponivel' ? lista.itens.map(({ id }) => id) : []
    contagem.recusas += 1
    for (const nome of ['junta', 'maiuscula', 'semAcento', 'sinais', 'outra'])
      expect(achados, nome).not.toContain(ids[nome])
  })
})
