// @vitest-environment node
/*
 * AS DUAS PORTAS DA FOTO (change imagem-das-noticias, D2): a do site e a do painel, com as bibliotecas de verdade,
 * as contas de `banco-da-sessao-falso.ts` e o armazenamento falso daqui. O armazenamento de verdade está em
 * tests/banco/portas-da-foto.test.ts.
 *
 * As respostas se comparam inteiras, com todos os cabeçalhos: um a mais, vindo do armazenamento, reprova.
 */
import { NextRequest } from 'next/server'
import { autoImplementMethods } from 'next/dist/server/route-modules/app-route/helpers/auto-implement-methods'
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  aparelho,
  desmontarPainelFalso,
  montarPainelFalso,
  resultadoDe,
  SEGREDOS,
} from '../../tests/banco-da-sessao-falso'
import { enderecoDaFoto } from '@/features/noticias/endereco-da-foto'
import type { Lado } from '@/lib/utils/lado-do-pedido'
import { proxy } from '@/proxy'
import * as portaDoPainel from './(painel)/painel/noticias/foto/[arquivo]/route'
import * as portaDoSite from './(site)/(publicas)/noticias/foto/[arquivo]/route'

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

const foto = (final: string) => `aaaaaaaa-0000-4000-8000-0000000000${final}`
const PUBLICADA = foto('01')
const ESCONDIDAS = { rascunho: foto('02'), arquivada: foto('03'), 'tirada do ar': foto('04') }
const INVENTADA = foto('99')
const MALFORMADAS = [
  'x',
  '',
  `${PUBLICADA}.png`,
  `${PUBLICADA}.webp`,
  `${PUBLICADA}.rsc`,
  PUBLICADA.toUpperCase(),
  `${PUBLICADA}/`,
  `../fotos-das-noticias/${PUBLICADA}`,
  `${PUBLICADA}?download=1`,
]
const DO_ARMAZENAMENTO = 'detalhe-interno-do-armazenamento'
const BYTES = 'os bytes da foto'

const COM_FOTO = (copia: string) => ({
  status: 200,
  cabecalhos: {
    'cache-control': copia,
    'content-type': 'image/webp',
    'x-content-type-options': 'nosniff',
  },
  corpo: BYTES,
})
const VAZIA = (status: number) => ({
  status,
  cabecalhos: { 'cache-control': 'private, no-store', 'x-content-type-options': 'nosniff' },
  corpo: '',
})

type Pedido = { caminho: string; quem: string; cookie: string | null; opcoes: RequestInit }
let painel: ReturnType<typeof montarPainelFalso>
let pedidos: Pedido[]
let responder: (pedido: Pedido) => Promise<Response> | Response
let cancelados: number
const contados = { iguais: 0, semPedido: 0, semSessao: 0, semContas: 0, variados: 0 }

/** A memória da porta do site (memoria-da-foto.ts): cada caso começa sem nenhuma foto nela. */
const esvaziarAMemoria = () =>
  Reflect.deleteProperty(globalThis, Symbol.for('portal-liacup.fotos-do-site'))
/** Os dois relógios andam só por aqui: o prazo da resposta é o que resta da leitura, e muda a cada milissegundo. */
let passou: number
const passar = (ms: number) => void (passou += ms)

/** Cabeçalhos que o armazenamento manda, e que nunca podem passar. O tipo é mentira, de propósito. */
const cabecalhosDele = {
  'content-type': 'text/html',
  'cache-control': 'public, max-age=31536000',
  'set-cookie': 'x=1',
  etag: `"${DO_ARMAZENAMENTO}"`,
  'sb-request-id': DO_ARMAZENAMENTO,
}
const recusa = (status: number, statusCode = `${status}`) =>
  Response.json({ statusCode, message: DO_ARMAZENAMENTO }, { status, headers: cabecalhosDele })

/** Como as regras da 0023: o visitante só abre a publicada; a diretoria, todas. */
function comoOBanco({ caminho, quem }: Pedido): Response {
  const abertas = quem === 'visitante' ? [PUBLICADA] : [PUBLICADA, ...Object.values(ESCONDIDAS)]
  return abertas.some((nome) => caminho.endsWith(`/object/fotos-das-noticias/${nome}`))
    ? new Response(BYTES, { headers: cabecalhosDele })
    : recusa(400, '404')
}

beforeEach(() => {
  painel = montarPainelFalso()
  painel.entrar()
  vi.stubEnv('R2_PUBLICADA', 'true')
  pedidos = []
  cancelados = 0
  responder = comoOBanco
  esvaziarAMemoria()
  passou = 0
  const [data, relogio] = [Date.now(), performance.now()]
  vi.spyOn(Date, 'now').mockImplementation(() => data + passou)
  vi.spyOn(performance, 'now').mockImplementation(() => relogio + passou)
  const semArmazenamento = fetch
  vi.stubGlobal('fetch', async (alvo: string | URL | Request, opcoes: RequestInit = {}) => {
    const url = new URL(alvo instanceof Request ? alvo.url : String(alvo))
    if (!url.pathname.startsWith('/storage/v1/')) return semArmazenamento(alvo, opcoes)
    const cabecalhos = new Headers(opcoes.headers)
    const autorizacao = cabecalhos.get('authorization') ?? ''
    const quem = /^Bearer acesso-\d+$/.test(autorizacao) ? 'sessao' : 'visitante'
    const pedido = { caminho: url.pathname, quem, cookie: cabecalhos.get('cookie'), opcoes }
    pedidos.push(pedido)
    return Promise.race([
      Promise.resolve(responder(pedido)),
      new Promise<never>((_, recusar) =>
        opcoes.signal?.addEventListener('abort', () => {
          cancelados += 1
          recusar(new DOMException(DO_ARMAZENAMENTO, 'AbortError'))
        })
      ),
    ])
  })
})
afterEach(() => {
  const registro = painel.registro.join('\n')
  expect(registro).not.toMatch(SEGREDOS)
  expect(registro).not.toContain(DO_ARMAZENAMENTO)
  expect(registro).not.toMatch(/[0-9a-f]{8}-[0-9a-f]{4}-/)
  vi.mocked(Date.now).mockRestore()
  vi.mocked(performance.now).mockRestore()
  desmontarPainelFalso()
})
afterAll(() => {
  process.stdout.write(
    `Portas da foto: ${contados.iguais} respostas sem foto iguais · ${contados.semPedido} recusas sem ` +
      `consultar o armazenamento · ${contados.semSessao} idas à entrada · ${contados.semContas} sem o serviço de ` +
      `contas, com a sessão mantida · ${contados.variados} variações do pedido com uma leitura só\n`
  )
})

type Porta = typeof portaDoSite
const abrir = (porta: Porta, arquivo: string, pedido = new Request('http://portal.teste/')) =>
  porta.GET(pedido, { params: Promise.resolve({ arquivo }) })

const lerTudo = async (resposta: Response) => ({
  status: resposta.status,
  cabecalhos: Object.fromEntries(resposta.headers),
  corpo: await resposta.text(),
})
const pedir = async (porta: Porta, arquivo: string) => lerTudo(await abrir(porta, arquivo))

describe('a porta do site', () => {
  it('a publicada: a foto, por 60 segundos, com três cabeçalhos e nenhum do armazenamento', async () => {
    expect(await pedir(portaDoSite, PUBLICADA)).toEqual(COM_FOTO('public, max-age=60, s-maxage=60'))
    expect(pedidos).toHaveLength(1)
  })

  it('lê como visitante, também com uma sessão aberta no navegador, e não pergunta de quem ela é', async () => {
    await pedir(portaDoSite, PUBLICADA)
    expect(aparelho.cookies.size).toBeGreaterThan(0)
    expect(pedidos).toMatchObject([{ quem: 'visitante', cookie: null }])
    expect(pedidos[0]!.opcoes.cache).toBe('no-store')
    expect(painel.servico.pedidos).toEqual([])
  })

  it('rascunho, arquivada, tirada do ar, inventada e malformada: a mesma resposta, sem cópia', async () => {
    const casos = [...Object.values(ESCONDIDAS), INVENTADA, ...MALFORMADAS]
    for (const arquivo of casos) {
      expect(await pedir(portaDoSite, arquivo), arquivo).toEqual(VAZIA(404))
      contados.iguais += 1
    }
    /* Só as bem formadas chegam ao armazenamento. */
    expect(pedidos).toHaveLength(4)
    contados.semPedido += MALFORMADAS.length
    expect(painel.registro).toEqual([])
  })

  it.each([undefined, '', 'false', 'TRUE', ' true'])(
    'com R2_PUBLICADA=%j: 404, também com extensão, e nada é consultado',
    async (valor) => {
      vi.stubEnv('R2_PUBLICADA', valor)
      for (const arquivo of [PUBLICADA, `${PUBLICADA}.png`, `${PUBLICADA}.webp`, INVENTADA]) {
        expect(await pedir(portaDoSite, arquivo), arquivo).toEqual(VAZIA(404))
        contados.semPedido += 1
      }
      expect(pedidos).toEqual([])
    }
  )
})

/* D15. No site compilado, com o endereço decodificado pelo Next: tests/e2e/noticias-estados.spec.ts. */
describe('a memória curta da porta do site', () => {
  const porMais = (segundos: number) =>
    COM_FOTO(`public, max-age=${segundos}, s-maxage=${segundos}`)
  const tirarDoAr = () => void (responder = () => recusa(400, '404'))

  it('N variações do mesmo pedido: uma leitura só', async () => {
    const endereco = `http://portal.teste/noticias/foto/${PUBLICADA}`
    const pedidosVariados = Array.from({ length: 8 }, (_, n) => [
      new Request(`${endereco}?x=${n}`),
      /* O Next entrega à rota o identificador já decodificado. */
      new Request(endereco.replace('a'.repeat(n + 1), '%61'.repeat(n + 1))),
      new Request(endereco, { headers: { Accept: `image/x-${n}` } }),
      new Request(endereco, { headers: { 'Accept-Encoding': `x-${n}` } }),
      new Request(endereco, { headers: { Authorization: `Bearer ${n}` } }),
    ]).flat()
    for (const pedido of pedidosVariados) {
      expect(await lerTudo(await abrir(portaDoSite, PUBLICADA, pedido))).toEqual(porMais(60))
      contados.variados += 1
    }
    expect(pedidosVariados).toHaveLength(40)
    expect(pedidos).toHaveLength(1)
  })

  it('o prazo é o que resta da leitura, em segundos inteiros, e com zero lê de novo', async () => {
    for (const [ms, resta] of [
      [0, 60],
      [1, 59],
      [10_399, 49],
      [48_600, 1],
    ] as const) {
      passar(ms)
      expect(await pedir(portaDoSite, PUBLICADA)).toEqual(porMais(resta))
      expect(passou + resta * 1000).toBeLessThanOrEqual(60_000)
    }
    expect(passou).toBe(59_000)
    expect(pedidos).toHaveLength(1)
    passar(1)
    expect(await pedir(portaDoSite, PUBLICADA)).toEqual(porMais(60))
    expect(pedidos).toHaveLength(2)
  })

  it('os 60 segundos contam do começo da leitura, e não do fim', async () => {
    responder = (pedido) => {
      passar(4_000)
      return comoOBanco(pedido)
    }
    expect(await pedir(portaDoSite, PUBLICADA)).toEqual(porMais(56))
  })

  it('tirada do ar: deixa de abrir dentro do prazo, e publicada de novo abre na hora', async () => {
    await pedir(portaDoSite, PUBLICADA)
    tirarDoAr()
    passar(59_000)
    expect(await pedir(portaDoSite, PUBLICADA)).toEqual(porMais(1))
    passar(1)
    expect(await pedir(portaDoSite, PUBLICADA)).toEqual(VAZIA(404))
    responder = comoOBanco
    expect(await pedir(portaDoSite, PUBLICADA)).toEqual(porMais(60))
  })

  it('a foto do rascunho, aberta no painel, não passa a abrir no site', async () => {
    const { rascunho } = ESCONDIDAS
    expect(await pedir(portaDoPainel, rascunho)).toEqual(COM_FOTO('private, no-store'))
    expect(await pedir(portaDoSite, rascunho)).toEqual(VAZIA(404))
    expect(pedidos.map(({ quem }) => quem)).toEqual(['sessao', 'visitante'])
  })

  it('a porta do painel lê sempre de novo, também a foto que o site guardou', async () => {
    await pedir(portaDoSite, PUBLICADA)
    for (let vez = 0; vez < 2; vez += 1)
      expect(await pedir(portaDoPainel, PUBLICADA)).toEqual(COM_FOTO('private, no-store'))
    expect(pedidos.map(({ quem }) => quem)).toEqual(['visitante', 'sessao', 'sessao'])
  })

  it('com a R2 desligada, a foto guardada também não abre', async () => {
    await pedir(portaDoSite, PUBLICADA)
    vi.stubEnv('R2_PUBLICADA', 'false')
    expect(await pedir(portaDoSite, PUBLICADA)).toEqual(VAZIA(404))
  })

  it('oito pedidos juntos: uma leitura, e a foto inteira para cada um', async () => {
    const juntos = await Promise.all(Array.from({ length: 8 }, () => abrir(portaDoSite, PUBLICADA)))
    /* Quem estraga os bytes que recebeu, ou desiste no meio, não muda os dos outros. */
    const [estragada, cancelada, ...outros] = juntos
    new Uint8Array(await estragada!.arrayBuffer()).fill(0)
    await cancelada!.body!.cancel()
    for (const resposta of [...outros, await abrir(portaDoSite, PUBLICADA)])
      expect(await lerTudo(resposta)).toEqual(porMais(60))
    expect(pedidos).toHaveLength(1)
  })

  it('oito pedidos juntos numa falha: uma leitura, e o seguinte tenta de novo', async () => {
    responder = () => recusa(503)
    const juntos = await Promise.all(Array.from({ length: 8 }, () => pedir(portaDoSite, PUBLICADA)))
    expect(juntos).toEqual(Array(8).fill(VAZIA(503)))
    expect(pedidos).toHaveLength(1)
    responder = comoOBanco
    expect(await pedir(portaDoSite, PUBLICADA)).toEqual(porMais(60))
  })
})

describe('a porta do painel', () => {
  it.each(Object.entries({ publicada: PUBLICADA, ...ESCONDIDAS }))(
    'a %s: a foto, com a conta da pessoa e sem cópia',
    async (_situacao, arquivo) => {
      expect(await pedir(portaDoPainel, arquivo)).toEqual(COM_FOTO('private, no-store'))
      expect(pedidos).toMatchObject([{ quem: 'sessao', cookie: null }])
    }
  )

  it('a inventada e a malformada: a mesma resposta', async () => {
    for (const arquivo of [INVENTADA, ...MALFORMADAS]) {
      expect(await pedir(portaDoPainel, arquivo), arquivo).toEqual(VAZIA(404))
      contados.iguais += 1
    }
    expect(pedidos).toHaveLength(1)
  })

  it.each([
    ['sem sessão', () => aparelho.cookies.clear()],
    ['com a conta sem o papel', () => void (painel.ana.app_metadata = { papel: 'outro' })],
  ])('%s: a entrada, sem dizer se a foto existe, nos dois lados', async (_caso, preparar) => {
    for (const [ambiente, entrada] of [
      ['production', '/entrar'],
      ['preview', '/painel/entrar'],
    ] as const) {
      vi.stubEnv('VERCEL_ENV', ambiente)
      for (const arquivo of [PUBLICADA, ESCONDIDAS.rascunho, INVENTADA, 'x']) {
        painel.entrar()
        preparar()
        expect(await resultadoDe(abrir(portaDoPainel, arquivo)), arquivo).toBe(entrada)
        contados.semSessao += 1
      }
    }
    expect(pedidos).toEqual([])
  })

  /* A resposta inteira, com os cabeçalhos do Next, se lê no site compilado: aqui, o 404 é o erro que ele converte. */
  it.each<[string, () => Promise<Response>]>([
    ['fora do ar', async () => new Response('x', { status: 503 })],
    ['com o limite de pedidos cheio', async () => Response.json({ code: 429 }, { status: 429 })],
    ['sem rede', () => Promise.reject(new TypeError(DO_ARMAZENAMENTO))],
  ])(
    'o serviço de contas %s: 404, a foto nem é pedida, e a sessão fica, com o token válido ou vencido',
    async (_caso, falha) => {
      for (const ambiente of ['production', 'preview'])
        for (const validade of [3600, -10])
          for (const arquivo of [PUBLICADA, INVENTADA, 'x']) {
            vi.stubEnv('VERCEL_ENV', ambiente)
            painel.entrar(validade)
            const antes = [...aparelho.cookies]
            painel.servico.quebrar(falha)
            expect(await resultadoDe(abrir(portaDoPainel, arquivo)), arquivo).toBe('404')
            expect([...aparelho.cookies]).toEqual(antes)
            contados.semContas += 1
          }
      expect(aparelho.gravacoes).toBe(0)
      expect(pedidos).toEqual([])
      /* De volta o serviço, a mesma sessão abre a foto. */
      painel.entrar()
      painel.servico.consertar()
      expect(await pedir(portaDoPainel, PUBLICADA)).toEqual(COM_FOTO('private, no-store'))
    }
  )

  it('com o painel desligado, ou pelo endereço do site: 404, sem perguntar nada', async () => {
    vi.stubEnv('PAINEL_PUBLICADO', 'false')
    expect(await resultadoDe(abrir(portaDoPainel, PUBLICADA))).toBe('404')
    vi.stubEnv('PAINEL_PUBLICADO', 'true')
    aparelho.cabecalhos.host = 'liacup.com.br'
    expect(await resultadoDe(abrir(portaDoPainel, PUBLICADA))).toBe('404')
    expect(pedidos).toEqual([])
    expect(painel.servico.pedidos).toEqual([])
  })
})

describe.each<[string, Porta]>([
  ['do site', portaDoSite],
  ['do painel', portaDoPainel],
])('a porta %s', (_nome, porta) => {
  it.each<[string, () => Promise<Response> | Response]>([
    ['fora do ar', () => recusa(503)],
    ['recusa a chave', () => recusa(403)],
    ['responde o que não se entende', () => new Response(DO_ARMAZENAMENTO, { status: 502 })],
    ['não é alcançado', () => Promise.reject(new TypeError(DO_ARMAZENAMENTO))],
  ])('o armazenamento %s: 503 vazio, sem cópia, e uma linha fixa', async (_caso, resposta) => {
    responder = resposta
    expect(await pedir(porta, PUBLICADA)).toEqual(VAZIA(503))
    expect(painel.registro).toEqual(['[noticias] foto nao aberta'])
    /* O pedido seguinte tenta de novo. */
    responder = comoOBanco
    expect((await pedir(porta, PUBLICADA)).status).toBe(200)
  })

  it('o armazenamento que não responde: em 5 segundos, e o pedido é cancelado', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    responder = () => new Promise(() => {})
    let visto: Response | undefined
    void abrir(porta, PUBLICADA).then((resposta) => (visto = resposta))
    await vi.waitUntil(() => pedidos.length === 1)
    await vi.advanceTimersByTimeAsync(4_900)
    expect(visto).toBeUndefined()
    await vi.advanceTimersByTimeAsync(100)
    expect(await lerTudo(visto!)).toEqual(VAZIA(503))
    expect(cancelados).toBe(1)
  })

  it('só exporta o GET, e roda a cada pedido; o HEAD é o mesmo GET, e o resto é recusado', async () => {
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
    /* O OPTIONS é do Next: diz os métodos, igual para todo endereço, e não chega à rota. */
    expect(await lerTudo(todos.OPTIONS!())).toEqual({
      status: 204,
      cabecalhos: { allow: 'GET, HEAD, OPTIONS' },
      corpo: '',
    })
  })
})

describe('o endereço da foto', () => {
  it.each<[Lado, string, string, string]>([
    ['site', 'liacup.com.br', `/noticias/foto/${PUBLICADA}`, 'passa'],
    [
      'painel',
      'painel.liacup.com.br',
      `/noticias/foto/${PUBLICADA}`,
      `/painel/noticias/foto/${PUBLICADA}`,
    ],
    ['junto', 'previa.vercel.app', `/painel/noticias/foto/${PUBLICADA}`, 'passa'],
  ])('no lado %s, em %s: %s', async (lado, host, endereco, chegaA) => {
    if (lado === 'junto') vi.stubEnv('VERCEL_ENV', 'preview')
    expect(enderecoDaFoto(lado, PUBLICADA)).toBe(endereco)
    aparelho.cookies.clear()
    const pedido = new NextRequest(`https://${host}${endereco}`, { headers: { host } })
    const mostra = (await proxy(pedido)).headers.get('x-middleware-rewrite')
    expect(mostra ? new URL(mostra).pathname : 'passa').toBe(chegaA)
  })
})
