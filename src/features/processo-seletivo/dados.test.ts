// @vitest-environment node
/*
 * AS LEITURAS DAS INSCRIÇÕES (change estado-das-inscricoes, D3 e D7): a das duas páginas do site e a do painel, com a linha
 * de tests/inscricoes-falsas.ts. O `unstable_cache` daqui guarda de verdade, para provar que a página fecha com a mesma
 * resposta guardada.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { desmontarPainelFalso, SEGREDOS } from '../../../tests/banco-da-sessao-falso'
import {
  DO_RASCUNHO,
  DO_SITE,
  linhaCom,
  MENSAGEM_DO_BANCO,
  montarInscricoesFalsas,
  recusaDoBanco,
} from '../../../tests/inscricoes-falsas'
import { INSCRICOES_FECHADAS } from './regras-das-inscricoes'

const guardada = vi.hoisted(() => ({
  valor: undefined as unknown,
  vencida: false,
  chaves: [] as unknown[],
}))
vi.mock(
  'next/headers',
  async () => (await import('../../../tests/banco-da-sessao-falso')).cabecalhosDoNext
)
/* Como o Next: vencida, a guardada sai na hora, e a busca corre por trás. */
vi.mock('next/cache', () => ({
  unstable_cache:
    (buscar: () => Promise<unknown>, chaves: unknown, opcoes: unknown) => async () => {
      guardada.chaves.push([chaves, opcoes])
      if (guardada.valor === undefined) return (guardada.valor = await buscar())
      if (guardada.vencida) void buscar().catch(() => {})
      return guardada.valor
    },
}))
vi.mock('next/server', async (original) => ({
  ...(await original<typeof import('next/server')>()),
  connection: async () => {},
}))

const { formulario, ...DATAS } = DO_SITE
const ABERTO = { estado: 'aberto', datas: DATAS, formulario }
const INDISPONIVEL = { estado: 'indisponivel' }

let painel: ReturnType<(typeof import('../../../tests/banco-da-sessao-falso'))['montarPainelFalso']>
let falsas: ReturnType<typeof montarInscricoesFalsas>
let site: typeof import('./dados')
let doPainel: typeof import('./dados-do-painel')

const agora = (horaDeBrasilia: string) => vi.setSystemTime(new Date(`${horaDeBrasilia}-03:00`))

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ['Date'] })
  agora('2026-08-15T12:00:00')
  /* A pausa depois de uma falha é do módulo: cada caso carrega o seu. */
  vi.resetModules()
  Object.assign(guardada, { valor: undefined, vencida: false, chaves: [] })
  painel = (await import('../../../tests/banco-da-sessao-falso')).montarPainelFalso()
  falsas = montarInscricoesFalsas()
  painel.entrar()
  falsas.deixar(DO_SITE, DO_RASCUNHO)
  site = await import('./dados')
  doPainel = await import('./dados-do-painel')
})
afterEach(() => {
  const registro = painel.registro.join('\n')
  expect(registro).not.toMatch(SEGREDOS)
  expect(registro).not.toMatch(new RegExp(`${MENSAGEM_DO_BANCO}|forms|2026-`))
  desmontarPainelFalso()
})

describe('a do site', () => {
  it('como visitante, só os sete campos, e guarda a linha, e não o estado', async () => {
    expect(await site.lerInscricoesDoSite()).toEqual(ABERTO)
    expect(falsas.pedidos.map(({ oQue, quem }) => [oQue, quem])).toEqual([
      ['pergunta do site', 'visitante'],
    ])
    const { fim_hora, ...resto } = DO_SITE
    expect(guardada.valor).toEqual([{ ...resto, fim_hora: `${fim_hora}:00` }])
    const chaves = JSON.stringify(guardada.chaves)
    expect(chaves).toContain('inscricoes-do-site')
    expect(chaves).not.toMatch(/2026|T12|edital|noticias|eventos/)
  })

  it.each([
    ['em dia', false],
    ['vencida, com o banco fora', true],
  ])('com a mesma resposta guardada, %s: a página fecha no prazo', async (_, vencida) => {
    agora('2026-08-21T23:58:59')
    expect(await site.lerInscricoesDoSite()).toEqual(ABERTO)
    guardada.vencida = vencida
    falsas.provocar(() => recusaDoBanco(503, 'PGRST002'))
    agora('2026-08-21T23:59:59')
    expect(await site.lerInscricoesDoSite()).toEqual(ABERTO)
    agora('2026-08-22T00:00:59')
    expect(await site.lerInscricoesDoSite()).toEqual({ estado: 'encerrado', datas: DATAS })
    agora('2026-09-01T00:00:00')
    expect(await site.lerInscricoesDoSite()).toEqual(INSCRICOES_FECHADAS)
    /* Em dia, só a primeira visita pergunta. Vencida, a segunda também, e a falha dela faz a pausa. */
    expect(falsas.pedidos).toHaveLength(vencida ? 2 : 1)
  })

  it('nada publicado é fechado, mesmo com rascunho; banco fora e linha escondida, não se sabe', async () => {
    falsas.deixar(null, DO_RASCUNHO)
    expect(await site.lerInscricoesDoSite()).toEqual(INSCRICOES_FECHADAS)
    guardada.valor = undefined
    falsas.provocar(() => Response.json([]))
    expect(await site.lerInscricoesDoSite()).toEqual(INDISPONIVEL)
    guardada.valor = undefined
    falsas.provocar(() => recusaDoBanco(503, 'PGRST002'))
    expect(await site.lerInscricoesDoSite()).toEqual(INDISPONIVEL)
  })

  it.each([
    ['um link de fora', { formulario: 'https://example.com/forms' }],
    ['um campo a menos', { resultado: null }],
    ['as datas fora de ordem', { fim: '2026-08-01' }],
  ])('%s na linha: não se sabe, e o registro diz', async (_, campos) => {
    falsas.mudarALinha(campos)
    expect(await site.lerInscricoesDoSite()).toEqual(INDISPONIVEL)
    expect(painel.registro).toEqual(['[inscricoes] leitura indisponivel: resposta do banco'])
  })

  it.each([['PAINEL_PUBLICADO'], ['SITE_PUBLICADO']])(
    'com %s desligado: fechadas, sem perguntar',
    async (variavel) => {
      vi.stubEnv(variavel, 'false')
      expect(await site.lerInscricoesDoSite()).toEqual(INSCRICOES_FECHADAS)
      expect([falsas.pedidos, guardada.chaves]).toEqual([[], []])
    }
  )

  it('o banco lento: a página espera 1,5 segundo', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    falsas.provocar(() => new Promise<Response>(() => {}))
    let visto: unknown
    void site.lerInscricoesDoSite().then((leitura) => (visto = leitura))
    await vi.advanceTimersByTimeAsync(1_499)
    expect(visto).toBeUndefined()
    await vi.advanceTimersByTimeAsync(1)
    expect(visto).toEqual(INDISPONIVEL)
  })
})

describe('a do painel', () => {
  it('os dois lugares e a versão, com a conta da pessoa', async () => {
    expect(await doPainel.lerInscricoesDoPainel()).toEqual({
      situacao: 'disponivel',
      noSite: DO_SITE,
      rascunho: DO_RASCUNHO,
      versao: falsas.versao(),
    })
    falsas.mudarALinha(linhaCom(null, null))
    expect(await doPainel.lerInscricoesDoPainel()).toMatchObject({ noSite: null, rascunho: null })
    expect(new Set(falsas.pedidos.map(({ quem }) => quem))).toEqual(new Set(['sessao']))
  })

  it.each([
    ['fora', () => recusaDoBanco(503, 'x')],
    ['sem linha nenhuma', () => Response.json([])],
    [
      'com um rascunho que não confere',
      () => void falsas.mudarALinha({ rascunho_formulario: 'https://example.com/' }),
    ],
  ])('com o banco %s: indisponível, e não "nada no site"', async (_, resposta) => {
    falsas.provocar(resposta)
    expect(await doPainel.lerInscricoesDoPainel()).toEqual({ situacao: 'indisponivel' })
  })
})
