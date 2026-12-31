// @vitest-environment node
/*
 * AS LEITURAS DO EDITAL (change edital-como-arquivo, D7 e D8): a da página do site e a da tela do painel, com o banco falso
 * de tests/edital-falso.ts.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { desmontarPainelFalso, SEGREDOS } from '../../../tests/banco-da-sessao-falso'
import { DO_ARMAZENAMENTO, recusaDoBanco, VAZIA } from '../../../tests/edital-falso'

const guardadas = vi.hoisted(() => ({ chaves: [] as unknown[] }))
vi.mock(
  'next/headers',
  async () => (await import('../../../tests/banco-da-sessao-falso')).cabecalhosDoNext
)
vi.mock('next/cache', () => ({
  unstable_cache: <T>(funcao: T, chaves: unknown, opcoes: unknown) => {
    guardadas.chaves.push([chaves, opcoes])
    return funcao
  },
}))
vi.mock('next/server', async (original) => ({
  ...(await original<typeof import('next/server')>()),
  connection: async () => {},
}))

const NO_SITE = 'aaaaaaaa-0000-4000-8000-000000000001'
const A_ESPERA = 'aaaaaaaa-0000-4000-8000-000000000002'
const doSite = { numero: '02/2026', arquivo: NO_SITE, tamanho: 12 }
const daEspera = { numero: '03/2026', arquivo: A_ESPERA, tamanho: 13 }
const LINHA = {
  ...doSite,
  espera_numero: '03/2026',
  espera_arquivo: A_ESPERA,
  espera_tamanho: 13,
}

let falso: ReturnType<(typeof import('../../../tests/edital-falso'))['montarEditalFalso']>
let site: typeof import('./dados')
let doPainel: typeof import('./dados-do-painel')

beforeEach(async () => {
  /* A pausa depois de uma falha é do módulo: cada caso carrega o seu. */
  vi.resetModules()
  guardadas.chaves = []
  /* Depois de esvaziar os módulos: é o mesmo aparelho que o `next/headers` de mentira lê. */
  falso = (await import('../../../tests/edital-falso')).montarEditalFalso()
  falso.painel.entrar()
  falso.mudarALinha(LINHA)
  site = await import('./dados')
  doPainel = await import('./dados-do-painel')
})
afterEach(() => {
  expect(falso.painel.registro.join('\n')).not.toMatch(SEGREDOS)
  expect(falso.painel.registro.join('\n')).not.toContain(DO_ARMAZENAMENTO)
  desmontarPainelFalso()
})

describe('a do site', () => {
  it('com edital: só o lugar do site, como visitante, com nome próprio na resposta guardada', async () => {
    expect(await site.lerEditalDoSite()).toEqual({ situacao: 'com-edital', edital: doSite })
    expect(falso.ordem()).toEqual(['pergunta do site'])
    expect(JSON.stringify(guardadas.chaves)).toContain('edital-do-site')
    expect(JSON.stringify(guardadas.chaves)).not.toMatch(/noticias|eventos/)
  })

  it('sem edital é diferente de banco fora, de linha escondida e de sem rede', async () => {
    falso.mudarALinha(VAZIA)
    expect(await site.lerEditalDoSite()).toEqual({ situacao: 'sem-edital' })
    falso.provocar(() => Response.json([]))
    expect(await site.lerEditalDoSite()).toEqual({ situacao: 'indisponivel' })
    falso.provocar(() => recusaDoBanco(503, 'PGRST002'))
    expect(await site.lerEditalDoSite()).toEqual({ situacao: 'indisponivel' })
  })

  it.each([['PAINEL_PUBLICADO'], ['SITE_PUBLICADO']])(
    'com %s desligado: sem edital, sem perguntar',
    async (variavel) => {
      vi.stubEnv(variavel, 'false')
      expect(await site.lerEditalDoSite()).toEqual({ situacao: 'sem-edital' })
      expect(falso.pedidos).toEqual([])
    }
  )

  it('o banco lento: a página espera 1,5 segundo', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    falso.provocar(() => new Promise<Response>(() => {}))
    let visto: unknown
    void site.lerEditalDoSite().then((leitura) => (visto = leitura))
    await vi.advanceTimersByTimeAsync(1_499)
    expect(visto).toBeUndefined()
    await vi.advanceTimersByTimeAsync(1)
    expect(visto).toEqual({ situacao: 'indisponivel' })
  })
})

describe('a do painel', () => {
  it('os dois lugares e a versão, com a conta da pessoa', async () => {
    expect(await doPainel.lerEditalDoPainel()).toEqual({
      situacao: 'disponivel',
      noSite: doSite,
      aEspera: daEspera,
      versao: falso.versao(),
    })
    falso.mudarALinha(VAZIA)
    expect(await doPainel.lerEditalDoPainel()).toMatchObject({ noSite: null, aEspera: null })
    expect(new Set(falso.pedidos.map(({ quem }) => quem))).toEqual(new Set(['sessao']))
  })

  it.each([
    ['fora', () => recusaDoBanco(503, 'x')],
    ['sem linha nenhuma', () => Response.json([])],
  ])('com o banco %s: indisponível, e não "sem edital"', async (_, resposta) => {
    falso.provocar(resposta)
    expect(await doPainel.lerEditalDoPainel()).toEqual({ situacao: 'indisponivel' })
  })
})
