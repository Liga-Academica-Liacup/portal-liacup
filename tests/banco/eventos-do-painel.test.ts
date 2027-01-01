/*
 * OS EVENTOS DO PAINEL CONTRA O BANCO DE VERDADE (change painel-de-eventos, D3 a D6): a leitura e a gravação que as telas
 * chamam, com a sessão que o portal abre, e o início e o fim gravados e lidos de volta. O pedido exato está em
 * src/features/eventos/dados-do-painel.test.ts e em acoes.test.ts.
 *
 * As linhas ficam de 2031 em diante, à frente das de exemplo, e levam a marca, que a limpeza apaga. Os módulos são só
 * deste arquivo, pelo motivo escrito em noticias-do-painel.test.ts.
 */
import { randomUUID } from 'node:crypto'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { quandoParaGravar } from '@/features/eventos/regras'
import { conferirFormulario, estadoDoEventoNovo } from '@/features/eventos/regras-do-formulario'
import type { ListaDoPainel, QuandoDigitado, ValoresDoFormulario } from '@/features/eventos/tipos'
import { alterarComVersao, criar } from '@/lib/supabase/ciclo-de-vida'
import { filtroDaLista } from '@/lib/utils/busca-da-lista'
import { TETO_DA_LISTA_DO_PAINEL } from '@/lib/utils/contagem-da-lista'
import { exigir } from '../politicas/ambiente'
import {
  apagarContas,
  clienteDeServico,
  criarConta,
  semTipos,
  type Cliente,
} from '../politicas/clientes'
import { linhaMinima, MARCA } from '../politicas/colecoes'
import { contagem, permitiu } from '../politicas/matriz'
import { limpar, semear, type Semeadura } from '../politicas/preparo'
import { cookiesPara } from '../servico-de-contas-falso'

const doCache = vi.hoisted(() => ({ expiradas: [] as string[] }))
vi.mock('next/cache', () => ({
  unstable_cache: <T>(funcao: T) => funcao,
  updateTag: (etiqueta: string) => void doCache.expiradas.push(etiqueta),
  revalidateTag: () => {},
  refresh: () => {},
}))
vi.mock('next/headers', async () => (await import('./navegador-falso')).cabecalhosDoNext)
vi.mock('next/server', async (original) => ({
  ...(await original<typeof import('next/server')>()),
  connection: async () => {},
  after: () => {},
}))

let camada: typeof import('@/features/eventos/dados-do-painel')
let navegador: (typeof import('./navegador-falso'))['navegador']
let servico: Cliente
let diretoria: Cliente
let linhas: Semeadura
const aparelhos = {
  diretoria: new Map<string, string>(),
  semPapel: new Map<string, string>(),
  semSessao: new Map<string, string>(),
}
const usar = (quem: keyof typeof aparelhos) => void (navegador.aparelho = aparelhos[quem])

const itensDe = (lista: ListaDoPainel) => {
  if (lista.situacao !== 'disponivel') throw new Error('a lista veio indisponível')
  return lista.itens
}
async function inserir(eventos: Record<string, unknown>[]) {
  const { data, error } = await semTipos(servico)
    .from('eventos')
    .insert(eventos)
    .select('id, titulo')
  if (error) throw new Error(`preparação falhou (${error.code})`)
  return data as { id: string; titulo: string }[]
}
const abrir = async (id: string) => {
  const lido = await camada.lerEventoDoPainel(id)
  if (lido.situacao !== 'encontrado') throw new Error(`o evento veio ${lido.situacao}`)
  return lido.evento
}
const noBanco = async (id: string) => {
  const { data, error } = await semTipos(servico).from('eventos').select('*').eq('id', id).single()
  if (error) throw new Error(`leitura falhou (${error.code})`)
  return data as Record<string, unknown>
}

beforeAll(async () => {
  vi.resetModules()
  camada = await import('@/features/eventos/dados-do-painel')
  ;({ navegador } = await import('./navegador-falso'))

  vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', exigir('SUPABASE_TESTE_URL'))
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY', exigir('SUPABASE_TESTE_ANON_KEY'))
  servico = clienteDeServico()
  await limpar(servico, ['eventos'])
  linhas = await semear(servico, 'eventos')
  for (const [quem, papel] of [
    ['diretoria', 'editor'],
    ['semPapel', undefined],
  ] as const) {
    const { cliente } = await criarConta(`eventos-${quem.toLowerCase()}.teste@example.com`, papel)
    const { data } = await cliente.auth.getSession()
    if (!data.session) throw new Error('a conta ficou sem sessão')
    for (const { name, value } of cookiesPara(data.session)) aparelhos[quem].set(name, value)
    if (quem === 'diretoria') diretoria = cliente
  }
})
afterAll(async () => {
  vi.unstubAllEnvs()
  navegador.aparelho = new Map()
  await apagarContas()
  await limpar(servico, ['eventos'])

  vi.resetModules()
  Object.assign((await import('../politicas/matriz')).contagem, contagem)
})

describe('quem lê', () => {
  it('a diretoria lê as três situações, na lista e uma a uma', async () => {
    usar('diretoria')
    const lista = itensDe(await camada.listarEventosDoPainel())
    for (const [id, situacao] of [
      [linhas.publicado, 'publicada'],
      [linhas.rascunho, 'rascunho'],
      [linhas.arquivado, 'arquivada'],
    ] as const) {
      contagem.permissoes += 1
      expect(lista.find((item) => item.id === id)?.situacao).toBe(situacao)
      expect(await abrir(id)).toMatchObject({ id, situacao, valores: { titulo: MARCA } })
    }
    expect(await camada.lerEventoDoPainel(randomUUID())).toEqual({ situacao: 'nao-encontrado' })
  })

  it.each([
    ['a conta sem papel', 'semPapel', 'nao-encontrado', 'mudou'],
    ['quem não tem sessão', 'semSessao', 'indisponivel', 'indisponivel'],
  ] as const)('%s não vê nenhum que o site não mostre', async (nome, quem, um, daVersao) => {
    usar('diretoria')
    const versoes = new Map<string, string>()
    for (const qual of ['rascunho', 'arquivado'] as const)
      versoes.set(linhas[qual], (await abrir(linhas[qual])).versao)

    usar(quem)
    const lista = await camada.listarEventosDoPainel()
    const vistos = lista.situacao === 'disponivel' ? lista.itens.map(({ id }) => id) : []
    if (quem === 'semSessao') expect(lista).toEqual({ situacao: 'indisponivel' })
    for (const [id, versao] of versoes) {
      contagem.recusas += 1
      expect(vistos, nome).not.toContain(id)
      expect(await camada.lerEventoDoPainel(id)).toEqual({ situacao: um })
      expect(await camada.lerQuandoDaVersao(id, versao)).toEqual({ situacao: daVersao })
    }
  })
})

describe('o dia e as horas, gravados e lidos de volta', () => {
  it.each<QuandoDigitado>([
    { data: '2031-08-22', inicio: '19:00', fim: '21:00' },
    { data: '2031-08-22', inicio: '22:00', fim: '23:59' },
    { data: '2031-08-22', inicio: '19:00', fim: '' },
    { data: '2031-08-22', inicio: '', fim: '' },
    /* Horário de verão. */
    { data: '2018-12-01', inicio: '19:00', fim: '23:30' },
  ])('$data, $inicio, $fim', async (digitado) => {
    const conferencia = quandoParaGravar(digitado)
    if (!conferencia.aceito) throw new Error('a regra recusou')
    const titulo = `${MARCA} ${randomUUID()}`
    const criado = await criar(semTipos(diretoria), 'eventos', { titulo, ...conferencia.quando })
    permitiu({ error: criado.ok ? null : { message: criado.motivo } }, 'eventos: a diretoria cria')
    if (!criado.ok) return
    usar('diretoria')
    const evento = await abrir(criado.id)
    expect(evento).toMatchObject({ valores: digitado, fimFora: null, situacao: 'rascunho' })

    const lido = await camada.lerQuandoDaVersao(criado.id, evento.versao)
    if (lido.situacao !== 'encontrado') throw new Error(`veio ${lido.situacao}`)
    expect(Date.parse(lido.quando.data_evento)).toBe(Date.parse(conferencia.quando.data_evento))

    /* Depois de outra gravação, a versão aberta já não é a do banco. */
    const r = await alterarComVersao(semTipos(diretoria), 'eventos', criado.id, evento.versao, {
      data_fim: null,
    })
    expect(r.ok).toBe(true)
    expect(await camada.lerQuandoDaVersao(criado.id, evento.versao)).toEqual({ situacao: 'mudou' })
    expect((await abrir(criado.id)).valores).toEqual({ ...evento.valores, fim: '' })
  })

  it('o fim em outro dia, gravado por fora, é dito ao abrir', async () => {
    const [evento] = await inserir([
      {
        titulo: MARCA,
        data_evento: '2031-08-22T22:00:00Z',
        data_fim: '2031-08-23T15:00:00Z',
      },
    ])
    usar('diretoria')
    expect(await abrir(evento!.id)).toMatchObject({
      valores: { fim: '' },
      fimFora: { motivo: 'outro-dia', gravado: { dia: '23 de agosto de 2031', hora: '12h00' } },
    })
  })

  it('o arquivado não tem versão para salvar', async () => {
    usar('diretoria')
    const { id, versao } = await abrir(linhas.arquivado)
    expect(await camada.lerQuandoDaVersao(id, versao)).toEqual({ situacao: 'mudou' })
  })
})

describe('criar e salvar', () => {
  const digitar = (campos: Partial<ValoresDoFormulario> = {}) => ({
    ...estadoDoEventoNovo().valores,
    titulo: `${MARCA} ${randomUUID()}`,
    data: '2031-08-22',
    ...campos,
  })
  const paraGravar = (digitados: ValoresDoFormulario) => {
    const conferencia = conferirFormulario(digitados)
    if (!conferencia.aceito) throw new Error(`recusou ${JSON.stringify(conferencia.erros)}`)
    return conferencia.conteudo
  }

  it('no maior tamanho que o formulário aceita, o banco também aceita, e o evento nasce rascunho', async () => {
    usar('diretoria')
    const digitados = digitar({
      titulo: `${MARCA} `.padEnd(200, 'x'),
      tipo: '🙂'.repeat(60),
      descricao: 'x'.repeat(2_000),
      local: 'x'.repeat(200),
      observacao: 'x'.repeat(120),
      inscricao_url: 'https://exemplo.org/'.padEnd(2_000, 'x'),
      inicio: '19:00',
      fim: '21:00',
    })
    const criado = await camada.guardarEventoNovo(paraGravar(digitados))
    if (!criado.ok) throw new Error(`não criou: ${criado.motivo}`)
    contagem.permissoes += 1
    expect(await abrir(criado.id)).toMatchObject({ valores: digitados, situacao: 'rascunho' })
    const linha = await noBanco(criado.id)
    expect(linha).toMatchObject({ publicado: false, arquivado: false })
    expect(linha.autor_id).toEqual(expect.any(String))
  })

  it('salvar muda o conteúdo, e a situação e a autoria ficam: a do publicado também', async () => {
    usar('diretoria')
    for (const id of [linhas.publicado, linhas.rascunho]) {
      const antes = await noBanco(id)
      const { versao } = await abrir(id)
      const conteudo = paraGravar(digitar({ titulo: MARCA, local: 'Sala nova' }))
      expect(await camada.guardarAlteracoes(id, versao, conteudo)).toMatchObject({ ok: true })
      contagem.permissoes += 1
      const depois = await noBanco(id)
      const { publicado, arquivado, autor_id, ordem } = antes
      expect(depois).toMatchObject({ publicado, arquivado, autor_id, ordem, local: 'Sala nova' })
      expect(await camada.guardarAlteracoes(id, versao, conteudo), 'a versão velha').toMatchObject({
        ok: false,
        motivo: 'conflito',
      })
    }
  })

  it('o arquivado não se altera, nem com a versão certa', async () => {
    usar('diretoria')
    const antes = await noBanco(linhas.arquivado)
    const { versao } = await abrir(linhas.arquivado)
    const r = await camada.guardarAlteracoes(linhas.arquivado, versao, paraGravar(digitar()))
    expect(r).toMatchObject({ ok: false, motivo: 'conflito' })
    expect(await noBanco(linhas.arquivado)).toEqual(antes)
    contagem.recusas += 1
  })

  it.each([
    ['a conta sem papel', 'semPapel'],
    ['quem não tem sessão', 'semSessao'],
  ] as const)('%s não cria nem altera, nem o que está no site', async (_nome, quem) => {
    usar('diretoria')
    const alvos = [linhas.publicado, linhas.rascunho]
    const versoes = await Promise.all(alvos.map(async (id) => (await abrir(id)).versao))
    const antes = await Promise.all(alvos.map(noBanco))
    const conteudo = paraGravar(digitar())
    usar(quem)
    expect(await camada.guardarEventoNovo(conteudo)).toEqual({ ok: false, motivo: 'recusada' })
    contagem.recusas += 1
    for (const [n, id] of alvos.entries()) {
      expect(await camada.guardarAlteracoes(id, versoes[n]!, conteudo)).toMatchObject({ ok: false })
      contagem.recusas += 1
    }
    expect(await Promise.all(alvos.map(noBanco))).toEqual(antes)
    const { count } = await servico
      .from('eventos')
      .select('id', { count: 'exact', head: true })
      .eq('titulo', conteudo.titulo)
    expect(count).toBe(0)
  })
})

/* As 12 combinações estão em ciclo-de-vida.test.ts. Aqui, a camada que as ações chamam, com a sessão do portal. */
describe('as quatro ações pela camada do painel', () => {
  const novo = async (situacao: Record<string, unknown>) => {
    const [evento] = await inserir([
      {
        titulo: `${MARCA} ${randomUUID()}`,
        data_evento: '2031-08-22T22:00:00Z',
        data_fim: '2031-08-23T00:00:00Z',
        tipo: 'Roda',
        observacao: 'Aberto',
        ...situacao,
      },
    ])
    return evento!.id
  }
  const QUATRO = [
    ['publicar', { publicado: false, arquivado: false }, { publicado: true, arquivado: false }],
    ['tirar-do-ar', { publicado: true, arquivado: false }, { publicado: false, arquivado: false }],
    ['arquivar', { publicado: true, arquivado: false }, { publicado: false, arquivado: true }],
    /* O arquivado antes desta regra, ainda marcado como publicado. */
    ['restaurar', { publicado: true, arquivado: true }, { publicado: false, arquivado: false }],
  ] as const

  it.each(QUATRO)(
    '%s, da versão da lista, só muda a situação, e o site é avisado',
    async (acao, de, para) => {
      const id = await novo(de)
      usar('diretoria')
      const antes = await noBanco(id)
      const { versao } = itensDe(await camada.listarEventosDoPainel()).find(
        (item) => item.id === id
      )!
      doCache.expiradas = []
      expect(await camada.mudarSituacao(acao, id, versao)).toMatchObject({ ok: true })
      contagem.permissoes += 1
      expect(doCache.expiradas).toEqual(['eventos'])
      const depois = await noBanco(id)
      expect(depois).toEqual({ ...antes, ...para, alterado_em: depois.alterado_em })

      /* A versão de antes já não vale, para nenhuma das quatro. */
      doCache.expiradas = []
      for (const [outra] of QUATRO)
        expect(await camada.mudarSituacao(outra, id, versao)).toMatchObject({ motivo: 'conflito' })
      expect(doCache.expiradas).toEqual([])
    }
  )

  it.each(['semPapel', 'semSessao'] as const)(
    '%s não muda nada, em nenhuma das quatro',
    async (quem) => {
      for (const [acao, de] of QUATRO) {
        const id = await novo(de)
        usar('diretoria')
        const { versao } = await abrir(id)
        const antes = await noBanco(id)
        usar(quem)
        doCache.expiradas = []
        expect(await camada.mudarSituacao(acao, id, versao)).toMatchObject({ ok: false })
        contagem.recusas += 1
        expect(await noBanco(id)).toEqual(antes)
        expect(doCache.expiradas).toEqual([])
      }
    }
  )

  it('o cartão e o lado vêm da mesma leitura, e a versão aberta diz se ele está no site', async () => {
    const id = await novo({ publicado: true })
    usar('diretoria')
    const lido = await camada.lerEventoDoPainel(id, new Date('2031-08-23T12:00:00-03:00'))
    if (lido.situacao !== 'encontrado') throw new Error(`o evento veio ${lido.situacao}`)
    expect(lido).toMatchObject({
      lado: 'anteriores',
      cartao: { tipo: 'Roda', observacao: 'Aberto' },
    })
    expect(Date.parse(lido.cartao.dataFim ?? '')).toBe(Date.parse('2031-08-23T00:00:00Z'))
    expect(await camada.lerQuandoDaVersao(id, lido.evento.versao)).toMatchObject({
      publicado: true,
    })
  })
})

it('às 23h00 de Brasília, o de hoje está em próximos, e o de ontem, em anteriores', async () => {
  const [hoje, ontem] = await inserir([
    { titulo: MARCA, data_evento: '2031-06-10T19:00:00-03:00' },
    { titulo: MARCA, data_evento: '2031-06-09T19:00:00-03:00' },
  ])
  usar('diretoria')
  const agora = new Date('2031-06-10T23:00:00-03:00')
  const itens = itensDe(await camada.listarEventosDoPainel(undefined, agora))
  expect(itens.find(({ id }) => id === hoje!.id)?.lado).toBe('proximos')
  expect(itens.find(({ id }) => id === ontem!.id)?.lado).toBe('anteriores')
})

describe('com mais de 100 no banco', () => {
  /* Uma palavra só destas linhas, para as de outros casos não entrarem na conta. */
  const SO_DAQUI = 'zq7e'
  const titulo = (texto: string) => `${MARCA} ${SO_DAQUI} ${texto}`
  const TITULOS = [titulo('Cine Paliativo'), titulo('Ação (50%) .*')]

  beforeAll(async () => {
    await inserir(
      TITULOS.map((texto, n) => ({
        ...linhaMinima('eventos'),
        titulo: texto,
        data_evento: '2031-01-01T12:00:00Z',
        publicado: n === 1,
      }))
    )
    /* Quatro dias, para haver empate de data. */
    await inserir(
      Array.from({ length: 101 }, (_, n) => ({
        titulo: `${MARCA} ${n}`,
        data_evento: `2032-07-0${(n % 4) + 1}T12:00:00Z`,
      }))
    )
  })
  const procurar = async (pedido: Parameters<typeof filtroDaLista>[0]) => {
    usar('diretoria')
    const lista = await camada.listarEventosDoPainel(filtroDaLista(pedido))
    const itens = itensDe(lista)
    expect(lista).toMatchObject({ total: itens.length })
    return itens.map((item) => item.titulo).sort()
  }

  it('vêm os 100 de data mais distante no futuro, na ordem, e o total de todos', async () => {
    const todos = await servico
      .from('eventos')
      .select('id', { count: 'exact' })
      .order('data_evento', { ascending: false })
      .order('criado_em', { ascending: false })
      .order('id')
    expect(todos.count).toBeGreaterThan(101)
    usar('diretoria')
    const lista = await camada.listarEventosDoPainel()
    expect(lista).toMatchObject({ situacao: 'disponivel', total: todos.count })
    expect(TETO_DA_LISTA_DO_PAINEL).toBe(100)
    expect(itensDe(lista).map(({ id }) => id)).toEqual(
      todos.data?.slice(0, TETO_DA_LISTA_DO_PAINEL).map(({ id }) => id)
    )
    expect(itensDe(lista).map((item) => item.titulo)).not.toContain(TITULOS[0])
  })

  it.each([
    [{ busca: 'cine' }, [TITULOS[0]]],
    [{ busca: 'CINÉ paliativo' }, [TITULOS[0]]],
    [{ busca: 'acao' }, [TITULOS[1]]],
    [{ busca: '.*' }, [TITULOS[1]]],
    [{ busca: '(50%)' }, [TITULOS[1]]],
    [{ busca: SO_DAQUI, situacao: 'rascunho' }, [TITULOS[0]]],
    [{ busca: SO_DAQUI, situacao: 'publicada' }, [TITULOS[1]]],
    [{ busca: SO_DAQUI, situacao: 'arquivada' }, []],
  ])('%j acha só os que batem, também fora dos 100', async (pedido, esperados) => {
    expect(await procurar(pedido)).toEqual(esperados)
  })
})
