// @vitest-environment node
/*
 * AS TRÊS AÇÕES DAS INSCRIÇÕES (change estado-das-inscricoes, D4), sem rede, com a linha de tests/inscricoes-falsas.ts. Contra
 * o banco de verdade: tests/banco/inscricoes-do-painel.test.ts.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  aparelho,
  desmontarPainelFalso,
  montarPainelFalso,
  resultadoDe,
  SEGREDOS,
} from '../../../tests/banco-da-sessao-falso'
import {
  DO_RASCUNHO,
  DO_SITE,
  linhaCom,
  MENSAGEM_DO_BANCO,
  montarInscricoesFalsas,
  recusaDoBanco,
} from '../../../tests/inscricoes-falsas'
import * as acoes from './acoes'
import { ERROS_DOS_CAMPOS } from './conteudo-do-painel'
import { paraCadaCampo } from './regras-do-cronograma'
import { estadoInicialDoCronograma } from './regras-do-painel'

vi.mock(
  'next/headers',
  async () => (await import('../../../tests/banco-da-sessao-falso')).cabecalhosDoNext
)
const doNext = vi.hoisted(() => ({ avisos: [] as unknown[][], telasRenovadas: 0 }))
vi.mock('next/cache', () => ({
  unstable_cache: <T>(funcao: T) => funcao,
  updateTag: (...pedido: unknown[]) => void doNext.avisos.push(['updateTag', ...pedido]),
  revalidateTag: (...pedido: unknown[]) => void doNext.avisos.push(['revalidateTag', ...pedido]),
  refresh: () => void (doNext.telasRenovadas += 1),
}))
vi.mock('next/server', async (original) => ({
  ...(await original<typeof import('next/server')>()),
  connection: async () => {},
  after: () => {},
}))

/** O que se digita ao salvar: diferente do que está nos dois lugares. */
const NOVO = { ...DO_RASCUNHO, fim_hora: '12:30', formulario: 'https://forms.gle/Novo' }
const CHEIA = linhaCom(DO_SITE, DO_RASCUNHO)

let painel: ReturnType<typeof montarPainelFalso>
let falsas: ReturnType<typeof montarInscricoesFalsas>

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date('2026-08-15T12:00:00-03:00'))
  Object.assign(doNext, { avisos: [], telasRenovadas: 0 })
  painel = montarPainelFalso()
  falsas = montarInscricoesFalsas()
  painel.entrar()
  falsas.deixar(DO_SITE, DO_RASCUNHO)
})
afterEach(() => {
  expect(falsas.pedidos.filter(({ quem }) => quem !== 'sessao')).toEqual([])
  const registro = painel.registro.join('\n')
  expect(registro).not.toMatch(SEGREDOS)
  expect(registro).not.toMatch(new RegExp(`${MENSAGEM_DO_BANCO}|forms|20\\d\\d-`))
  desmontarPainelFalso()
})

type Campos = Record<string, string | File>
const formularioCom = (campos: Campos) => {
  const formulario = new FormData()
  for (const [campo, valor] of Object.entries(campos)) formulario.set(campo, valor)
  return formulario
}
const anterior = estadoInicialDoCronograma({ noSite: null, rascunho: null }, 'do navegador')
const salvar = (campos: Campos = {}) =>
  resultadoDe(
    acoes.salvarInscricoes(anterior, formularioCom({ ...NOVO, versao: falsas.versao(), ...campos }))
  )

const nadaMudou = () => {
  expect(falsas.linha()).toEqual(CHEIA)
  expect(doNext.avisos).toEqual([])
}
const nadaFoiPedido = () => {
  expect(falsas.pedidos).toEqual([])
  nadaMudou()
}

const AVISO_CONFIRMADO = [['updateTag', 'inscricoes']]
const AVISO_SEM_CONFIRMACAO = [['revalidateTag', 'inscricoes:sem-confirmacao', 'max']]
const tela = (aviso: string) => `/processo-seletivo?aviso=inscricoes-${aviso}`

const ACOES = [
  {
    nome: 'salvar',
    chamar: salvar,
    linha: linhaCom(DO_SITE, NOVO),
    ordem: ['grava'],
    destino: '/processo-seletivo/inscricoes/publicar',
    formulario: true,
  },
  {
    nome: 'publicar',
    chamar: (campos: Campos = {}) =>
      resultadoDe(acoes.publicarInscricoes(formularioCom({ versao: falsas.versao(), ...campos }))),
    linha: linhaCom(DO_RASCUNHO, null),
    ordem: ['lê a linha', 'grava'],
    destino: tela('publicado'),
    formulario: false,
  },
  {
    nome: 'tirar do ar',
    chamar: (campos: Campos = {}) =>
      resultadoDe(acoes.tirarInscricoesDoAr(formularioCom({ versao: falsas.versao(), ...campos }))),
    linha: linhaCom(null, DO_RASCUNHO),
    ordem: ['lê a linha', 'grava'],
    destino: tela('fora-do-ar'),
    formulario: false,
  },
]

it('são as três, e nenhuma outra', () => {
  expect(Object.keys(acoes).sort()).toEqual([
    'publicarInscricoes',
    'salvarInscricoes',
    'tirarInscricoesDoAr',
  ])
})

describe.each(ACOES)('$nome', (acao) => {
  const { chamar } = acao
  /** O que não foi feito com certeza volta ao formulário, ao salvar, ou à tela, nas outras. */
  const naoFeito = acao.formulario
    ? expect.objectContaining({ aviso: 'recusada', valores: NOVO })
    : tela('nao-feito')

  it('dá certo: uma gravação só, o aviso ao site, e o lugar certo', async () => {
    expect(await chamar()).toBe(acao.destino)
    expect(falsas.linha()).toEqual(acao.linha)
    expect(falsas.ordem()).toEqual(acao.ordem)
    expect(doNext).toEqual({ avisos: AVISO_CONFIRMADO, telasRenovadas: 1 })
    expect(painel.registro).toEqual([])
  })

  it('na prévia, tudo fica em /painel', async () => {
    vi.stubEnv('VERCEL_ENV', 'preview')
    aparelho.cabecalhos = { host: 'previa.vercel.app', origin: 'https://previa.vercel.app' }
    expect(await chamar()).toBe(`/painel${acao.destino}`)
  })

  it.each<[string, () => void, string]>([
    ['sem sessão', () => aparelho.cookies.clear(), '/entrar'],
    ['sem o papel', () => void Object.assign(painel.ana, { app_metadata: {} }), '/entrar'],
    [
      'com o serviço de contas fora',
      () => painel.servico.quebrar(async () => new Response('x', { status: 503 })),
      '/entrar',
    ],
    [
      'pelo endereço do site',
      () => {
        aparelho.cabecalhos = { host: 'liacup.com.br', origin: 'https://liacup.com.br' }
      },
      '404',
    ],
    ['com o painel desligado', () => vi.stubEnv('PAINEL_PUBLICADO', 'false'), '404'],
  ])('a guarda, %s: nada é pedido nem muda', async (_, preparar, destino) => {
    preparar()
    expect(await chamar()).toBe(destino)
    nadaFoiPedido()
  })

  it('sem origem, ou com a versão malformada: nada é pedido nem muda', async () => {
    for (const versao of ['', 'now', `${falsas.versao()}x`]) {
      expect(await chamar({ versao }), versao).toEqual(naoFeito)
      nadaFoiPedido()
    }
    delete aparelho.cabecalhos.origin
    expect(await chamar()).toEqual(naoFeito)
    nadaFoiPedido()
  })

  it('com a versão antiga, ou com outra pessoa no meio: nada muda, e a tela mostra como está', async () => {
    const versao = falsas.versao()
    falsas.mudarALinha({})
    expect(await chamar({ versao })).toBe(tela('mudou-antes'))
    nadaMudou()
    falsas.provocar(({ oQue }) => {
      if (oQue === 'grava') falsas.mudarALinha({})
    })
    expect(await chamar()).toBe(tela('mudou-antes'))
    nadaMudou()
  })

  it.each([
    ['sem permissão', 403, '42501'],
    ['com a sessão que acabou', 401, 'PGRST303'],
    ['por uma restrição', 400, '23514'],
  ])('a gravação recusada %s: nada muda', async (_, status, code) => {
    falsas.provocar(({ oQue }) => (oQue === 'grava' ? recusaDoBanco(status, code) : undefined))
    expect(await chamar()).toEqual(naoFeito)
    nadaMudou()
  })

  it.each([
    ['e não gravou', () => recusaDoBanco(503, 'PGRST002'), CHEIA],
    ['mas gravou', () => 'perde' as const, acao.linha],
  ])('a gravação que não respondeu, %s: a tela manda conferir', async (_, resposta, linha) => {
    falsas.provocar(({ oQue }) => (oQue === 'grava' ? resposta() : undefined))
    expect(await chamar()).toBe(tela('sem-confirmacao'))
    expect(falsas.linha()).toEqual(linha)
    expect(doNext.avisos).toEqual(AVISO_SEM_CONFIRMACAO)
  })
})

describe('salvar', () => {
  it('com erro: devolve o que foi digitado, e nada é pedido', async () => {
    const visto = await salvar({ inicio: '2026-02-29', fim_hora: ' 25:00 ', formulario: 'x' })
    expect(visto).toEqual({
      valores: { ...NOVO, inicio: '2026-02-29', fim_hora: ' 25:00 ', formulario: 'x' },
      versao: falsas.versao(),
      erros: {
        ...paraCadaCampo(() => null),
        inicio: ERROS_DOS_CAMPOS.data,
        fim_hora: ERROS_DOS_CAMPOS.hora,
        formulario: ERROS_DOS_CAMPOS.link,
      },
      aviso: 'invalida',
    })
    nadaFoiPedido()
    expect(doNext.telasRenovadas).toBe(0)
  })

  it('guarda o link sem o que vem depois do ?, e não lê arquivo nem campo a mais', async () => {
    const formulario = ` ${NOVO.formulario}?usp=sharing `
    await salvar({ formulario, alterado_em: 'x', rascunho_inicio: '2020-01-01', id: '2' })
    expect(falsas.linha()).toEqual(linhaCom(DO_SITE, NOVO))
    const comArquivo = await salvar({ inicio: new File(['x'], 'x.txt') })
    expect(comArquivo).toMatchObject({
      valores: { inicio: '' },
      erros: { inicio: ERROS_DOS_CAMPOS.obrigatorio },
    })
  })

  it('um rascunho com o resultado já passado se guarda: quem recusa é publicar', async () => {
    vi.setSystemTime(new Date('2026-10-01T12:00:00-03:00'))
    painel.entrar()
    expect(await salvar()).toBe('/processo-seletivo/inscricoes/publicar')
  })
})

describe('publicar e tirar do ar', () => {
  const [, publicar, tirar] = ACOES

  it('o passo que não vale: nada é gravado', async () => {
    falsas.deixar(DO_SITE, null)
    expect(await publicar!.chamar()).toBe(tela('nao-vale'))
    falsas.deixar(null, DO_RASCUNHO)
    expect(await tirar!.chamar()).toBe(tela('nao-vale'))
    expect(falsas.ordem()).toEqual(['lê a linha', 'lê a linha'])
    expect(doNext.avisos).toEqual([])
  })

  it('a leitura que falha, ou a linha que não confere: nada é gravado', async () => {
    for (const { chamar } of [publicar!, tirar!]) {
      falsas.provocar(({ oQue }) => (oQue === 'lê a linha' ? recusaDoBanco(503, 'x') : undefined))
      expect(await chamar()).toBe(tela('nao-feito'))
      falsas.provocar(() => undefined)
    }
    falsas.mudarALinha({ rascunho_formulario: 'https://example.com/' })
    expect(await publicar!.chamar()).toBe(tela('nao-feito'))
    expect(falsas.ordem()).not.toContain('grava')
  })

  it('no dia do resultado ainda se publica; no dia seguinte, em Brasília, não', async () => {
    vi.setSystemTime(new Date('2026-09-16T00:00:00-03:00'))
    painel.entrar()
    expect(await publicar!.chamar()).toBe(tela('resultado-passado'))
    nadaMudou()
    /* Em UTC, já é o dia 16. */
    vi.setSystemTime(new Date('2026-09-15T23:59:00-03:00'))
    painel.entrar()
    expect(await publicar!.chamar()).toBe(tela('publicado'))
  })

  it('do pedido, só a versão: datas e link mandados junto não entram', async () => {
    await publicar!.chamar({ ...NOVO, formulario: 'https://example.com/' })
    expect(falsas.linha()).toEqual(linhaCom(DO_RASCUNHO, null))
  })
})
