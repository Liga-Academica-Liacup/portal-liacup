// @vitest-environment node
/*
 * AS DUAS PORTAS DO EDITAL (change edital-como-arquivo, D5 e D6): a do site e a do painel, com as bibliotecas de verdade e o
 * banco falso de tests/edital-falso.ts. O banco de verdade está em tests/banco/edital-do-painel.test.ts.
 *
 * As respostas se comparam inteiras, com todos os cabeçalhos: um a mais, vindo do armazenamento, reprova.
 */
import { NextRequest } from 'next/server'
import { autoImplementMethods } from 'next/dist/server/route-modules/app-route/helpers/auto-implement-methods'
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  aparelho,
  desmontarPainelFalso,
  resultadoDe,
  SEGREDOS,
} from '../../tests/banco-da-sessao-falso'
import {
  DO_ARMAZENAMENTO,
  esvaziarAMemoriaDoEdital,
  montarEditalFalso,
  recusaDoArmazenamento,
  recusaDoBanco,
  VAZIA,
} from '../../tests/edital-falso'
import { enderecoDoEditalNoPainel, enderecoDoEditalNoSite } from '@/features/edital/enderecos'
import { proxy } from '@/proxy'
import * as portaDoPainel from './(painel)/painel/processo-seletivo/arquivo/[arquivo]/route'
import * as portaDoSite from './(site)/(publicas)/processo-seletivo/edital/[arquivo]/route'

vi.mock(
  'next/headers',
  async () => (await import('../../tests/banco-da-sessao-falso')).cabecalhosDoNext
)
vi.mock('next/cache', () => ({ unstable_cache: <T>(funcao: T) => funcao }))
vi.mock('next/server', async (original) => ({
  ...(await original<typeof import('next/server')>()),
  connection: async () => {},
  after: () => {},
}))

const nome = (final: string) => `aaaaaaaa-0000-4000-8000-0000000000${final}`
const [NO_SITE, A_ESPERA, ANTIGO, INVENTADO] = [nome('01'), nome('02'), nome('03'), nome('99')]
const MALFORMADOS = [
  'x',
  '',
  `${NO_SITE}.pdf`,
  `${NO_SITE}.rsc`,
  NO_SITE.toUpperCase(),
  `${NO_SITE}/`,
  `../editais/${NO_SITE}`,
  `${NO_SITE}?download=1`,
]
const doSite = { numero: '02/2026', arquivo: NO_SITE, tamanho: 12 }
const daEspera = { espera_numero: '03/2026', espera_arquivo: A_ESPERA, espera_tamanho: 13 }

const comEdital = (copia: string, numero: string, corpo: string) => ({
  status: 200,
  cabecalhos: {
    'cache-control': copia,
    'content-disposition': `attachment; filename="edital-liacup-${numero}.pdf"`,
    'content-type': 'application/pdf',
    'x-content-type-options': 'nosniff',
  },
  corpo,
})
const PUBLICA = 'public, max-age=0, must-revalidate, s-maxage=60'
const O_DO_SITE = comEdital(PUBLICA, '02-2026', 'o do site')
const SEM_COPIA = { 'cache-control': 'private, no-store', 'x-content-type-options': 'nosniff' }
const DESVIO = (location: string) => ({
  status: 307,
  cabecalhos: { ...SEM_COPIA, location },
  corpo: '',
})
const PARA_A_PAGINA = DESVIO('/processo-seletivo')
const NAO_EXISTE = { status: 404, cabecalhos: SEM_COPIA, corpo: '' }
const FORA = {
  status: 503,
  cabecalhos: { ...SEM_COPIA, 'content-type': 'text/plain; charset=utf-8' },
  corpo: 'Não foi possível baixar o edital agora. Tente de novo em alguns minutos.',
}

let falso: ReturnType<typeof montarEditalFalso>
/* Os dois relógios andam só por aqui. Não volta entre os casos: a pausa de 30 segundos depois de uma falha é do módulo. */
let passou = 0
const passar = (ms: number) => void (passou += ms)
const contados = { iguais: 0, semSessao: 0, simuladas: [] as string[] }

beforeEach(() => {
  falso = montarEditalFalso()
  esvaziarAMemoriaDoEdital()
  passar(3_600_000)
  const [data, relogio] = [Date.now(), Math.round(performance.now())]
  vi.spyOn(Date, 'now').mockImplementation(() => data + passou)
  vi.spyOn(performance, 'now').mockImplementation(() => relogio + passou)
  falso.painel.entrar()
  const criado = new Date().toISOString()
  for (const [arquivo, texto] of [
    [NO_SITE, 'o do site'],
    [A_ESPERA, 'o da espera'],
    [ANTIGO, 'o antigo'],
  ] as const)
    falso.arquivos.set(arquivo, { bytes: Buffer.from(texto), criado })
  falso.mudarALinha({ ...doSite, ...daEspera })
})
afterEach(() => {
  const registro = falso.painel.registro.join('\n')
  expect(registro).not.toMatch(SEGREDOS)
  expect(registro).not.toContain(DO_ARMAZENAMENTO)
  expect(registro).not.toMatch(/[0-9a-f]{8}-[0-9a-f]{4}-|\d\d\/20\d\d/)
  desmontarPainelFalso()
})
afterAll(() => {
  process.stdout.write(
    `Portas do edital: ${contados.iguais} respostas iguais para o que não é o do site · ` +
      `${contados.semSessao} idas à entrada\n${contados.simuladas.join('')}`
  )
})

type Porta = typeof portaDoSite
const abrir = (porta: Porta, arquivo: string) =>
  porta.GET(new Request('http://portal.teste/'), { params: Promise.resolve({ arquivo }) })
const lerTudo = async (resposta: Response) => ({
  status: resposta.status,
  cabecalhos: Object.fromEntries(resposta.headers),
  corpo: await resposta.text(),
})
/** Pede um segundo depois do pedido anterior, para a pergunta seguinte não esperar o intervalo dela. */
const pedir = async (porta: Porta, arquivo: string) => {
  passar(1_000)
  return lerTudo(await abrir(porta, arquivo))
}
const quantos = (oQue: string) => falso.ordem().filter((um) => um === oQue).length

const peloSite = () => void (aparelho.cabecalhos.host = 'liacup.com.br')

describe('a porta do site', () => {
  beforeEach(peloSite)

  it('o edital do site: o anexo com o nome do número, e nenhum cabeçalho do armazenamento', async () => {
    expect(await pedir(portaDoSite, NO_SITE)).toEqual(O_DO_SITE)
    expect(falso.ordem()).toEqual(['pergunta do site', 'abre'])
  })

  it('lê como visitante, também com uma sessão aberta no navegador, e só o lugar do site', async () => {
    expect(aparelho.cookies.size).toBeGreaterThan(0)
    await pedir(portaDoSite, NO_SITE)
    expect(falso.pedidos.map(({ quem }) => quem)).toEqual(['visitante', 'visitante'])
    expect(falso.pedidos.map(({ cabecalhos }) => cabecalhos.get('cookie'))).toEqual([null, null])
    expect(falso.pedidos[0]!.busca.get('select')).toBe('numero,arquivo,tamanho')
    expect(falso.painel.servico.pedidos).toEqual([])
  })

  it('o antigo, o inventado, o malformado e o que está à espera: a mesma resposta', async () => {
    for (const arquivo of [ANTIGO, INVENTADO, A_ESPERA, ...MALFORMADOS]) {
      expect(await pedir(portaDoSite, arquivo), arquivo).toEqual(PARA_A_PAGINA)
      contados.iguais += 1
    }
    /* O malformado nem pergunta, e nenhum dos onze chega ao armazenamento. */
    expect(falso.ordem()).toEqual(Array(3).fill('pergunta do site'))
    falso.mudarALinha(VAZIA)
    expect(await pedir(portaDoSite, NO_SITE), 'sem edital no site').toEqual(PARA_A_PAGINA)
    expect(falso.painel.registro).toEqual([])
  })

  it.each([
    ['PAINEL_PUBLICADO', undefined],
    ['PAINEL_PUBLICADO', 'TRUE'],
    ['SITE_PUBLICADO', undefined],
  ])('com %s=%j: 404 para todos, também com o edital na memória', async (variavel, valor) => {
    await pedir(portaDoSite, NO_SITE)
    falso.pedidos.length = 0
    vi.stubEnv(variavel, valor)
    for (const arquivo of [NO_SITE, INVENTADO, `${NO_SITE}.png`])
      expect(await pedir(portaDoSite, arquivo), arquivo).toEqual(NAO_EXISTE)
    expect(falso.pedidos).toEqual([])
  })

  it('pela porta do site no endereço do painel: 404, sem perguntar', async () => {
    aparelho.cabecalhos.host = 'painel.liacup.com.br'
    expect(await pedir(portaDoSite, `${NO_SITE}.png`)).toEqual(NAO_EXISTE)
    expect(await pedir(portaDoSite, NO_SITE)).toEqual(NAO_EXISTE)
    expect(falso.pedidos).toEqual([])
  })
})

describe('a memória da porta do site', () => {
  beforeEach(peloSite)

  it('em 10 minutos de pedidos, uma leitura do arquivo e uma pergunta por minuto', async () => {
    for (let segundo = 0; segundo < 600; segundo += 1)
      expect((await pedir(portaDoSite, NO_SITE)).status).toBe(200)
    expect([quantos('abre'), quantos('pergunta do site')]).toEqual([1, 10])
    contados.simuladas.push('  10 min, 600 pedidos do mesmo: 1 leitura, 10 perguntas\n')
  })

  it('em 10 minutos com dez endereços inventados por segundo, uma leitura e uma pergunta por segundo', async () => {
    for (let segundo = 0; segundo < 600; segundo += 1) {
      passar(1_000)
      const inventados = Array.from({ length: 10 }, () => abrir(portaDoSite, crypto.randomUUID()))
      const [certo, ...outros] = await Promise.all([abrir(portaDoSite, NO_SITE), ...inventados])
      expect(certo.status).toBe(200)
      expect(new Set(outros.map(({ status }) => status))).toEqual(new Set([307]))
    }
    expect([quantos('abre'), quantos('pergunta do site')]).toEqual([1, 600])
    contados.simuladas.push('  10 min, 6.000 inventados e 600 do mesmo: 1 leitura, 600 perguntas\n')
  })

  it('logo depois de publicar, o botão novo já baixa o novo, e o antigo deixa de abrir', async () => {
    await pedir(portaDoSite, NO_SITE)
    falso.mudarALinha({ ...VAZIA, numero: '03/2026', arquivo: A_ESPERA, tamanho: 11 })
    expect(await pedir(portaDoSite, A_ESPERA)).toEqual(comEdital(PUBLICA, '03-2026', 'o da espera'))
    expect(await pedir(portaDoSite, NO_SITE)).toEqual(PARA_A_PAGINA)
  })

  it('tirado do ar: abre por menos de 60 segundos, e aos 60 deixa de abrir', async () => {
    await pedir(portaDoSite, NO_SITE)
    falso.mudarALinha(VAZIA)
    passar(58_999)
    expect((await lerTudo(await abrir(portaDoSite, NO_SITE))).status).toBe(200)
    passar(1_001)
    expect(await lerTudo(await abrir(portaDoSite, NO_SITE))).toEqual(PARA_A_PAGINA)
  })

  it('com o banco fora: o do minuto ainda abre, depois 503, e na volta abre de novo sem reler', async () => {
    await pedir(portaDoSite, NO_SITE)
    falso.provocar(({ oQue }) =>
      oQue === 'pergunta do site' ? recusaDoBanco(503, 'x') : undefined
    )
    expect(await pedir(portaDoSite, NO_SITE)).toEqual(O_DO_SITE)
    passar(60_000)
    expect(await pedir(portaDoSite, NO_SITE)).toEqual(FORA)
    falso.provocar(() => undefined)
    passar(30_000)
    expect(await pedir(portaDoSite, NO_SITE)).toEqual(O_DO_SITE)
    expect(quantos('abre')).toBe(1)
  })
})

describe('a porta do painel', () => {
  const pelaPrevia = () => {
    vi.stubEnv('VERCEL_ENV', 'preview')
    aparelho.cabecalhos.host = 'previa.vercel.app'
  }

  it('os dois arquivos da linha, com a conta da pessoa, sem cópia e sempre lidos de novo', async () => {
    for (let vez = 0; vez < 2; vez += 1) {
      expect(await pedir(portaDoPainel, NO_SITE)).toEqual(
        comEdital('private, no-store', '02-2026', 'o do site')
      )
      expect(await pedir(portaDoPainel, A_ESPERA)).toEqual(
        comEdital('private, no-store', '03-2026', 'o da espera')
      )
    }
    expect(quantos('abre')).toBe(4)
    expect(new Set(falso.pedidos.map(({ quem }) => quem))).toEqual(new Set(['sessao']))
  })

  it('outro arquivo, também um que a conta abriria no armazenamento: a tela do edital', async () => {
    for (const arquivo of [ANTIGO, INVENTADO, ...MALFORMADOS])
      expect(await pedir(portaDoPainel, arquivo), arquivo).toEqual(DESVIO('/processo-seletivo'))
    expect(quantos('abre')).toBe(0)
    pelaPrevia()
    expect(await pedir(portaDoPainel, ANTIGO)).toEqual(DESVIO('/painel/processo-seletivo'))
  })

  it.each<[string, () => void]>([
    ['sem sessão', () => aparelho.cookies.clear()],
    ['com a conta sem o papel', () => void (falso.painel.ana.app_metadata = { papel: 'outro' })],
    [
      'com o serviço de contas fora',
      () => falso.painel.servico.quebrar(async () => new Response('x', { status: 503 })),
    ],
  ])('%s: a entrada, igual para o que existe e o que não existe', async (_caso, preparar) => {
    for (const arquivo of [NO_SITE, A_ESPERA, INVENTADO, 'x']) {
      falso.painel.entrar()
      preparar()
      expect(await resultadoDe(abrir(portaDoPainel, arquivo)), arquivo).toBe('/entrar')
      contados.semSessao += 1
    }
    expect(falso.pedidos).toEqual([])
  })

  it('com o painel desligado, ou pelo endereço do site: 404, sem perguntar nada', async () => {
    vi.stubEnv('PAINEL_PUBLICADO', 'false')
    expect(await resultadoDe(abrir(portaDoPainel, NO_SITE))).toBe('404')
    vi.stubEnv('PAINEL_PUBLICADO', 'true')
    aparelho.cabecalhos.host = 'liacup.com.br'
    expect(await resultadoDe(abrir(portaDoPainel, NO_SITE))).toBe('404')
    expect(falso.pedidos).toEqual([])
  })
})

describe.each<[string, Porta, string]>([
  ['do site', portaDoSite, 'pergunta do site'],
  ['do painel', portaDoPainel, 'lê a linha'],
])('a porta %s', (qual, porta, pergunta) => {
  beforeEach(() => {
    if (qual === 'do site') peloSite()
  })

  it.each<[string, string, () => Promise<Response> | Response]>([
    ['o banco fora', pergunta, () => recusaDoBanco(503, 'PGRST002')],
    ['o banco sem linha nenhuma', pergunta, () => Response.json([])],
    ['o banco sem rede', pergunta, () => Promise.reject(new TypeError(DO_ARMAZENAMENTO))],
    ['o armazenamento fora', 'abre', () => recusaDoArmazenamento(503)],
    ['o armazenamento que recusa a chave', 'abre', () => recusaDoArmazenamento(403)],
    ['o armazenamento sem rede', 'abre', () => Promise.reject(new TypeError(DO_ARMAZENAMENTO))],
  ])('%s: 503 com a frase, sem cópia, e o seguinte tenta de novo', async (_, onde, resposta) => {
    falso.provocar(({ oQue }) => (oQue === onde ? resposta() : undefined))
    expect(await pedir(porta, NO_SITE)).toEqual(FORA)
    falso.provocar(() => undefined)
    passar(30_000)
    expect((await pedir(porta, NO_SITE)).status).toBe(200)
  })

  it.each([[pergunta], ['abre']])('sem resposta (%s): em 5 segundos, e cancela', async (onde) => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    falso.provocar(({ oQue }) => (oQue === onde ? new Promise<Response>(() => {}) : undefined))
    let visto: Response | undefined
    void abrir(porta, NO_SITE).then((resposta) => (visto = resposta))
    await vi.waitUntil(() => falso.ordem().includes(onde as never))
    await vi.advanceTimersByTimeAsync(4_900)
    expect(visto).toBeUndefined()
    await vi.advanceTimersByTimeAsync(100)
    expect(await lerTudo(visto!)).toEqual(FORA)
    expect(falso.cancelados).toBe(1)
  })

  it('o arquivo que some entre a linha e a leitura: como o que não é o de lá', async () => {
    falso.arquivos.delete(NO_SITE)
    expect(await pedir(porta, NO_SITE)).toEqual(PARA_A_PAGINA)
  })

  it('só exporta o GET, e roda a cada pedido; o HEAD é o mesmo GET, e o resto é recusado', () => {
    const { dynamic, ...metodos } = porta
    expect(dynamic).toBe('force-dynamic')
    expect(Object.keys(metodos)).toEqual(['GET'])
    /* Como o Next completa os métodos que a rota não escreve. */
    const todos = autoImplementMethods({ GET: porta.GET as never }) as unknown as Record<
      string,
      () => Response
    >
    expect(todos.HEAD).toBe(porta.GET)
    for (const metodo of ['POST', 'PUT', 'PATCH', 'DELETE'])
      expect(todos[metodo]!().status, metodo).toBe(405)
  })
})

describe('os endereços, pelo interruptor', () => {
  const SITE = enderecoDoEditalNoSite(NO_SITE)
  it.each([
    ['site', 'liacup.com.br', SITE, 'passa'],
    ['junto', 'previa.vercel.app', SITE, 'passa'],
    ['painel', 'painel.liacup.com.br', enderecoDoEditalNoPainel('painel', NO_SITE), 'a porta'],
    ['junto', 'previa.vercel.app', enderecoDoEditalNoPainel('junto', NO_SITE), 'passa'],
    /* Cada porta só existe no lado dela. */
    ['painel', 'painel.liacup.com.br', SITE, `/painel${SITE}`],
    ['site', 'liacup.com.br', `/painel/processo-seletivo/arquivo/${NO_SITE}`, '/_sem-pagina'],
  ])('no lado %s, em %s, %s: %s', async (lado, host, endereco, chegaA) => {
    if (lado === 'junto') vi.stubEnv('VERCEL_ENV', 'preview')
    aparelho.cookies.clear()
    const pedido = new NextRequest(`https://${host}${endereco}`, { headers: { host } })
    const mostra = (await proxy(pedido)).headers.get('x-middleware-rewrite')
    const esperado = chegaA === 'a porta' ? `/painel/processo-seletivo/arquivo/${NO_SITE}` : chegaA
    expect(mostra ? new URL(mostra).pathname : 'passa').toBe(esperado)
  })
})
