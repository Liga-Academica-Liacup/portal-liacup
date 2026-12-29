// @vitest-environment node
/*
 * DE QUE LADO ESTÁ O PEDIDO (change painel-em-subdominio, D1): a tabela inteira, uma linha por caso,
 * e os endereços parecidos. O contador sai impresso no fim (RP-12).
 */
import { afterAll, afterEach, describe, expect, it, vi } from 'vitest'
import { enderecoDaVoltaAoSite, ladoDestePedido, ladoPeloHost, type Lado } from './lado-do-pedido'

let cabecalhos: Record<string, string> = {}
vi.mock('next/headers', () => ({ headers: async () => new Headers(cabecalhos) }))

const PAINEL = 'painel.liacup.com.br'
const NA_MAQUINA = 'painel.localhost:3000'
const SITES = ['liacup.com.br', 'www.liacup.com.br', 'localhost:3000', 'x.vercel.app', '', null]
const PARECIDOS = [
  'painel.liacup.com.br.outro.site',
  'xpainel.liacup.com.br',
  'painel.liacup.com.br.',
  'painel.liacup.com.br:porta',
  'painel.liacup.com.br, liacup.com.br',
  'painel.liacup.com.br@outro.site',
  'painel-liacup.com.br',
  'painel.localhost.outro.site',
  'xpainel.localhost',
]
/** Os valores da VERCEL_ENV que não são o da prévia, e a falta dela. */
const SEPARADOS = [undefined, '', 'production', 'development', 'Preview', ' preview', 'outro']

type Linha = [ambiente: string | undefined, host: string | null, lado: Lado]
const TABELA: Linha[] = [
  /* Linha 1: na prévia, qualquer Host. */
  ...[PAINEL, NA_MAQUINA, ...SITES, ...PARECIDOS].map((h): Linha => ['preview', h, 'junto']),
  /* Linha 2: em qualquer outro caso, o endereço do painel. Maiúsculas e a porta não contam. */
  ...SEPARADOS.flatMap((a) =>
    [PAINEL, `${PAINEL}:443`, 'Painel.LIACUP.com.br'].map((h): Linha => [a, h, 'painel'])
  ),
  /* Linha 3: o endereço da máquina, só sem a variável. */
  ...['painel.localhost', NA_MAQUINA, 'PAINEL.localhost'].map((h): Linha => [
    undefined,
    h,
    'painel',
  ]),
  ...SEPARADOS.slice(1).map((a): Linha => [a, NA_MAQUINA, 'site']),
  /* Linha 4: o resto, ausente ou parecido. */
  ...SEPARADOS.flatMap((a) => [...SITES, ...PARECIDOS].map((h): Linha => [a, h, 'site'])),
]

let conferidos = 0

afterEach(() => {
  cabecalhos = {}
  vi.unstubAllEnvs()
})

describe('o lado do pedido', () => {
  it.each(TABELA)('VERCEL_ENV=%j, Host=%j: %s', (ambiente, host, lado) => {
    vi.stubEnv('VERCEL_ENV', ambiente)
    expect(ladoPeloHost(host)).toBe(lado)
    conferidos += 1
  })

  it('lê o Host e a variável a cada pedido, e não uma vez só', async () => {
    vi.stubEnv('VERCEL_ENV', 'production')
    cabecalhos = { host: PAINEL }
    expect(await ladoDestePedido()).toBe('painel')
    cabecalhos = { host: 'www.liacup.com.br' }
    expect(await ladoDestePedido()).toBe('site')
    vi.stubEnv('VERCEL_ENV', 'preview')
    expect(await ladoDestePedido()).toBe('junto')
    vi.stubEnv('VERCEL_ENV', undefined)
    expect(await ladoDestePedido()).toBe('site')
  })

  it('o x-forwarded-host não conta, nem sozinho', async () => {
    for (const host of ['liacup.com.br', undefined]) {
      cabecalhos = {
        'x-forwarded-host': PAINEL,
        forwarded: `host=${PAINEL}`,
        ...(host && { host }),
      }
      expect(await ladoDestePedido()).toBe('site')
    }
  })

  it('"Voltar ao site": na prévia, a raiz dali; no resto, o endereço oficial', () => {
    expect(enderecoDaVoltaAoSite('junto')).toBe('/')
    for (const lado of ['painel', 'site'] as const)
      expect(enderecoDaVoltaAoSite(lado)).toBe('https://liacup.com.br')
  })

  afterAll(() => {
    process.stdout.write(`Lado do pedido: ${conferidos} de ${TABELA.length} linhas conferidas\n`)
  })
})
