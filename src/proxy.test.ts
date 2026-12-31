// @vitest-environment node
/*
 * A TABELA DO INTERRUPTOR, com a R2 (change pagina-noticias, D1; spec publicacao-do-site).
 *
 * Chama o `proxy` de verdade com um pedido montado aqui, nos quatro estados de
 * SITE_PUBLICADO e R2_PUBLICADA, e nos do PAINEL_PUBLICADO (change entrar-no-painel, D1), e lê o que ele decidiu: passar, mostrar outro caminho
 * (reescrita, com o caminho no cabeçalho `x-middleware-rewrite`) ou redirecionar (307).
 * Nenhum servidor sobe. O contador sai impresso no fim (RP-12).
 */
import { NextRequest } from 'next/server'
import { afterAll, afterEach, describe, expect, it, vi } from 'vitest'
import { proxy } from './proxy'

type Decisao =
  'passa' | '307 para /' | 'mostra /em-construcao' | 'sem página (404)' | `mostra /painel${string}`

/** Por onde o pedido chega: sem isto, o do site (change painel-em-subdominio). */
let host = 'localhost:3000'

const pedir = (endereco: string) =>
  proxy(new NextRequest(new URL(endereco, 'http://localhost:3000'), { headers: { host } }))

async function decisaoPara(endereco: string): Promise<Decisao> {
  const resposta = await pedir(endereco)
  if (resposta.status === 307) {
    expect(resposta.headers.get('location')).toBe('http://localhost:3000/')
    return '307 para /'
  }
  const reescrita = resposta.headers.get('x-middleware-rewrite')
  if (reescrita !== null) {
    const caminho = new URL(reescrita).pathname
    if (caminho === '/em-construcao') return 'mostra /em-construcao'
    if (caminho === '/_sem-pagina') return 'sem página (404)'
    if (/^\/painel(\/|$)/.test(caminho)) return `mostra ${caminho as `/painel${string}`}`
    throw new Error(`reescrita inesperada para ${caminho}`)
  }
  expect(resposta.headers.get('x-middleware-next')).toBe('1')
  return 'passa'
}

const ENDERECOS_DA_R2 = [
  '/noticias',
  '/noticias/qualquer',
  '/noticias.html',
  '/noticias.rsc',
  '/noticias/',
  '/noticias?categoria=liga',
  '/noti%63ias',
  '/eventos',
  '/eventos/x',
  '/eventos.html',
  '/eventos.rsc',
  '/eventos?lista=anteriores',
]

type Linha = {
  site: string | undefined
  r2: string | undefined
  endereco: string
  esperado: Decisao
}

const TABELA: Linha[] = [
  // Site publicado, R2 desligada (ausente, `false` e valor parecido): a R2 responde 404.
  ...[undefined, 'false', 'TRUE'].flatMap((r2) =>
    ENDERECOS_DA_R2.map((endereco) => ({
      site: 'true',
      r2,
      endereco,
      esperado: 'sem página (404)' as const,
    }))
  ),
  // Site publicado, R2 ligada: a R2 passa.
  ...ENDERECOS_DA_R2.map((endereco) => ({
    site: 'true',
    r2: 'true',
    endereco,
    esperado: 'passa' as const,
  })),
  // Site não publicado: o 307 de hoje, com a R2 ligada ou desligada.
  ...[undefined, 'true'].flatMap((r2) =>
    ['/noticias', '/noticias/qualquer', '/noticias.html', '/eventos', '/eventos/x'].map(
      (endereco) => ({
        site: undefined,
        r2,
        endereco,
        esperado: '307 para /' as const,
      })
    )
  ),
  // O resto da tabela de hoje não muda com a R2.
  ...[undefined, 'true'].flatMap((r2) => [
    { site: 'true', r2, endereco: '/', esperado: 'passa' as const },
    { site: 'true', r2, endereco: '/sobre', esperado: 'passa' as const },
    { site: 'true', r2, endereco: '/noticias-antigas', esperado: 'passa' as const },
    { site: 'true', r2, endereco: '/em-construcao', esperado: 'sem página (404)' as const },
    { site: undefined, r2, endereco: '/', esperado: 'mostra /em-construcao' as const },
    { site: undefined, r2, endereco: '/em-construcao', esperado: 'passa' as const },
    { site: undefined, r2, endereco: '/robots.txt', esperado: 'passa' as const },
    { site: undefined, r2, endereco: '/sobre', esperado: '307 para /' as const },
  ]),
]

let linhasConferidas = 0

afterEach(() => {
  host = 'localhost:3000'
  vi.unstubAllEnvs()
})

describe('o interruptor, com a R2', () => {
  it.each(TABELA)(
    'SITE_PUBLICADO=$site, R2_PUBLICADA=$r2, $endereco: $esperado',
    async ({ site, r2, endereco, esperado }) => {
      if (site === undefined) vi.stubEnv('SITE_PUBLICADO', undefined)
      else vi.stubEnv('SITE_PUBLICADO', site)
      if (r2 === undefined) vi.stubEnv('R2_PUBLICADA', undefined)
      else vi.stubEnv('R2_PUBLICADA', r2)
      expect(await decisaoPara(endereco)).toBe(esperado)
      linhasConferidas += 1
    }
  )

  afterAll(() => {
    process.stdout.write(
      `Linhas da tabela do interruptor conferidas: ${linhasConferidas} de ${TABELA.length}\n`
    )
  })
})

/* O painel: cada endereço nas formas do cenário "O endereço direto", e os parecidos, que não são dele. */
const ENDERECOS_DO_PAINEL = [
  '/painel',
  '/painel/',
  '/painel?x=1',
  '/painel/entrar',
  '/painel/entrar/x',
  '/painel/noticias/1',
  '/painel.html',
  '/painel.rsc',
  '/painel.segments/_tree.segment.rsc',
  '/painel/entrar.rsc',
  '/p%61inel',
  '/%70%61%69%6E%65%6C',
  '/%70%61%69%6e%65%6c/entrar',
  '/painel%2Fentrar',
  '/painel%2ehtml',
  '/p%61inel/%zz',
]
const PARECIDOS = ['/', '/sobre', '/painel-antigo', '/painelx', '/noticias/painel', '/PAINEL']
const VALORES_QUE_NAO_LIGAM = [undefined, '', 'TRUE', 'True', '1', 'sim', 'false', ' true']

describe('o interruptor do painel', () => {
  let conferidos = 0
  const proibicoes = (resposta: Awaited<ReturnType<typeof proxy>>) => [
    resposta.headers.get('cache-control'),
    resposta.headers.get('x-robots-tag'),
  ]

  it.each(VALORES_QUE_NAO_LIGAM)('publicado, com PAINEL_PUBLICADO=%j: 404', async (valor) => {
    vi.stubEnv('SITE_PUBLICADO', 'true')
    vi.stubEnv('PAINEL_PUBLICADO', valor)
    for (const endereco of ENDERECOS_DO_PAINEL) {
      expect(await decisaoPara(endereco), endereco).toBe('sem página (404)')
      /* As duas proibições só existem com o painel no ar: aqui, denunciariam o endereço. */
      expect(proibicoes(await pedir(endereco)), endereco).toEqual([null, null])
      conferidos += 1
    }
  })

  it('publicado e ligado: mostra a página de dentro, sem poder ser guardado nem indexado', async () => {
    host = 'painel.liacup.com.br'
    vi.stubEnv('SITE_PUBLICADO', 'true')
    vi.stubEnv('PAINEL_PUBLICADO', 'true')
    const curtos = [
      ['/', '/painel'],
      ['/?x=1', '/painel'],
      ['/entrar', '/painel/entrar'],
      ['/entrar.rsc', '/painel/entrar.rsc'],
      ['/%65ntrar', '/painel/%65ntrar'],
      ['/noticias/1', '/painel/noticias/1'],
      /* A R2 está desligada: ela só vale para as páginas do site (change painel-de-eventos). */
      ['/eventos', '/painel/eventos'],
      ['/eventos/novo', '/painel/eventos/novo'],
      ['/eventos/1', '/painel/eventos/1'],
      ['/recuperar-senha', '/painel/recuperar-senha'],
      ['/nova-senha?codigo=x', '/painel/nova-senha'],
    ]
    /* Escrito com /painel, o endereço ganha outro na frente, e ali não há página (Q1 (a)). */
    const comPrefixo = ENDERECOS_DO_PAINEL.map((e) => [e, `/painel${e.split('?')[0]}`])
    for (const [endereco = '', deDentro] of [...curtos, ...comPrefixo]) {
      expect(await decisaoPara(endereco), endereco).toBe(`mostra ${deDentro}`)
      expect(proibicoes(await pedir(endereco)), endereco).toEqual([
        'private, no-store',
        'noindex, nofollow',
      ])
      conferidos += 1
    }
  })

  it.each([undefined, 'false', 'TRUE'])(
    'site não publicado (%j): 307 para /, com o painel ligado ou não',
    async (site) => {
      vi.stubEnv('SITE_PUBLICADO', site)
      for (const painel of ['true', undefined]) {
        vi.stubEnv('PAINEL_PUBLICADO', painel)
        for (const endereco of ENDERECOS_DO_PAINEL) {
          expect(await decisaoPara(endereco), endereco).toBe('307 para /')
          expect(proibicoes(await pedir(endereco)), endereco).toEqual([null, null])
          conferidos += 1
        }
      }
    }
  )

  it('endereço parecido não é do painel, com ele ligado ou não', async () => {
    vi.stubEnv('SITE_PUBLICADO', 'true')
    vi.stubEnv('R2_PUBLICADA', 'true')
    for (const painel of ['true', undefined]) {
      vi.stubEnv('PAINEL_PUBLICADO', painel)
      for (const endereco of PARECIDOS) {
        expect(await decisaoPara(endereco), endereco).toBe('passa')
        expect(proibicoes(await pedir(endereco)), endereco).toEqual([null, null])
        conferidos += 1
      }
    }
  })

  afterAll(() => {
    process.stdout.write(
      `Interruptor do painel: ${ENDERECOS_DO_PAINEL.length} endereços, ` +
        `${VALORES_QUE_NAO_LIGAM.length + 1} valores, ${conferidos} decisões conferidas\n`
    )
  })
})

/* O download do edital só existe com o painel no ar (change edital-como-arquivo, D5). A página não muda. */
describe('o interruptor, na porta pública do edital', () => {
  const PORTAS = [
    '/processo-seletivo/edital/x',
    '/processo-seletivo/edital/x.rsc',
    '/processo-seletivo/%65dital/x',
    '/processo-seletivo%2Fedital/x',
  ]
  it.each<[string | undefined, string | undefined, Decisao]>([
    ['true', 'true', 'passa'],
    ['true', undefined, 'sem página (404)'],
    ['true', 'TRUE', 'sem página (404)'],
    [undefined, 'true', '307 para /'],
  ])('SITE_PUBLICADO=%j e PAINEL_PUBLICADO=%j: %s', async (site, painel, esperado) => {
    vi.stubEnv('SITE_PUBLICADO', site)
    vi.stubEnv('PAINEL_PUBLICADO', painel)
    for (const endereco of PORTAS) expect(await decisaoPara(endereco), endereco).toBe(esperado)
    const daPagina = site ? 'passa' : '307 para /'
    expect(await decisaoPara('/processo-seletivo')).toBe(daPagina)
  })
})
