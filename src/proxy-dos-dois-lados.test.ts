// @vitest-environment node
/*
 * O INTERRUPTOR NOS DOIS ENDEREÇOS (change painel-em-subdominio, D2 e D6): o que cada lado responde,
 * com o painel no ar e fora dele, e os cabeçalhos do painel em cada tipo de resposta. A tabela do
 * site, que não muda, está em proxy.test.ts. Os contadores saem impressos no fim (RP-12).
 */
import { NextRequest } from 'next/server'
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { proxy } from './proxy'

const SITE = 'www.liacup.com.br'
const PAINEL = 'painel.liacup.com.br'
const PREVIA = 'portal-git-branch.vercel.app'

const DO_PAINEL = ['/painel', '/painel/entrar', '/painel/x', '/painel.html', '/p%61inel']
const DO_SITE = ['/', '/sobre', '/noticias', '/vitrine', '/endereco-que-nao-existe']
const SO_DO_SITE = [
  '/sobre',
  '/vitrine',
  '/em-construcao',
  '/sitemap.xml',
  '/nao-existe',
  '/PAINEL',
]

const CABECALHOS = {
  'cache-control': 'private, no-store',
  'x-robots-tag': 'noindex, nofollow',
  'referrer-policy': 'same-origin',
  'cross-origin-opener-policy': 'same-origin',
}

const contados = { respostas: 0, cabecalhos: 0, desvios: 0 }

const pedir = (host: string, endereco: string, method = 'GET') =>
  proxy(new NextRequest(new URL(endereco, `https://${host}`), { method, headers: { host } }))

type Resposta = Awaited<ReturnType<typeof proxy>>

function decisao(resposta: Resposta): string {
  contados.respostas += 1
  const destino = resposta.headers.get('location')
  if (destino !== null) return `${resposta.status} ${destino}`
  const reescrita = resposta.headers.get('x-middleware-rewrite')
  if (reescrita !== null) return `mostra ${new URL(reescrita).pathname}`
  return resposta.headers.get('x-middleware-next') === '1' ? 'passa' : String(resposta.status)
}

function conferirCabecalhosDoPainel({ headers }: Resposta, onde: string) {
  for (const [nome, valor] of Object.entries(CABECALHOS)) {
    expect(headers.get(nome), `${nome} em ${onde}`).toBe(valor)
    contados.cabecalhos += 1
  }
  expect(headers.get('content-security-policy'), onde).toContain(`img-src 'self';`)
  contados.cabecalhos += 1
}

function conferirSemCabecalhosDoPainel({ headers }: Resposta, onde: string) {
  for (const nome of Object.keys(CABECALHOS))
    expect(headers.get(nome), `${nome} em ${onde}`).toBe(null)
  expect(headers.get('content-security-policy'), onde).toContain(`img-src 'self' data:;`)
}

function ligar(site: string | undefined, painel: string | undefined) {
  vi.stubEnv('SITE_PUBLICADO', site)
  vi.stubEnv('PAINEL_PUBLICADO', painel)
}

beforeEach(() => {
  vi.stubEnv('VERCEL_ENV', 'production')
  vi.stubEnv('R2_PUBLICADA', 'true')
  ligar('true', 'true')
})
afterEach(() => vi.unstubAllEnvs())

describe('no endereço do site', () => {
  it.each(['true', undefined])('com PAINEL_PUBLICADO=%j, o painel não existe', async (painel) => {
    ligar('true', painel)
    for (const endereco of DO_PAINEL)
      for (const metodo of ['GET', 'HEAD', 'POST']) {
        const resposta = await pedir(SITE, endereco, metodo)
        expect(decisao(resposta), endereco).toBe('mostra /_sem-pagina')
        conferirSemCabecalhosDoPainel(resposta, endereco)
      }
  })

  it('com o site não publicado, o painel ligado leva o 307 de sempre', async () => {
    ligar(undefined, 'true')
    for (const endereco of DO_PAINEL)
      expect(decisao(await pedir(SITE, endereco)), endereco).toBe(`307 https://${SITE}/`)
  })

  it('o resto do site passa, com os cabeçalhos de antes', async () => {
    for (const endereco of [...DO_SITE, '/robots.txt', '/sitemap.xml']) {
      const resposta = await pedir(SITE, endereco)
      expect(decisao(resposta), endereco).toBe('passa')
      conferirSemCabecalhosDoPainel(resposta, endereco)
    }
  })

  it('um endereço parecido com o do painel é o do site', async () => {
    for (const host of [`${PAINEL}.outro.site`, `x${PAINEL}`, 'painel.localhost'])
      expect(decisao(await pedir(host, '/painel')), host).toBe('mostra /_sem-pagina')
  })
})

describe('no endereço do painel, no ar', () => {
  it('a raiz leva a /painel, sem a busca', async () => {
    for (const endereco of ['/', '/?x=1']) {
      const resposta = await pedir(PAINEL, endereco)
      expect(decisao(resposta)).toBe(`307 https://${PAINEL}/painel`)
      conferirCabecalhosDoPainel(resposta, `o desvio de ${endereco}`)
    }
  })

  it('o painel e o robots.txt passam', async () => {
    for (const endereco of [...DO_PAINEL, '/robots.txt']) {
      const resposta = await pedir(PAINEL, endereco)
      expect(decisao(resposta), endereco).toBe('passa')
      conferirCabecalhosDoPainel(resposta, endereco)
    }
  })

  it('o resto é não encontrado', async () => {
    for (const endereco of SO_DO_SITE) {
      const resposta = await pedir(PAINEL, endereco)
      expect(decisao(resposta), endereco).toBe('mostra /_sem-pagina')
      conferirCabecalhosDoPainel(resposta, `a 404 de ${endereco}`)
    }
  })
})

describe('no endereço do painel, fora do ar', () => {
  const FORA_DO_AR = [
    ['true', undefined],
    ['true', 'TRUE'],
    [undefined, 'true'],
    [undefined, undefined],
  ] as const

  it.each(FORA_DO_AR)(
    'SITE_PUBLICADO=%j e PAINEL_PUBLICADO=%j: abrir qualquer endereço leva à raiz do site',
    async (site, painel) => {
      ligar(site, painel)
      const respostas = new Set<string>()
      for (const endereco of [
        ...DO_PAINEL,
        ...DO_SITE,
        '/robots.txt',
        '/painel/nova-senha?codigo=x',
      ])
        for (const metodo of ['GET', 'HEAD']) {
          const resposta = await pedir(PAINEL, endereco, metodo)
          expect(decisao(resposta), endereco).toBe('307 https://liacup.com.br/')
          conferirCabecalhosDoPainel(resposta, `o desvio de ${endereco}`)
          const inteira = [...resposta.headers].map((par) => par.join(': ')).join('\n')
          const semNonce = inteira.replace(/'nonce-[^']+'/g, '')
          expect(`${semNonce}\n${await resposta.text()}`).not.toMatch(/painel|codigo|sobre|_sem/i)
          respostas.add(semNonce)
          contados.desvios += 1
        }
      /* Seja qual for o endereço pedido, a resposta é a mesma. */
      expect(respostas.size).toBe(1)
    }
  )

  it.each(FORA_DO_AR)(
    'SITE_PUBLICADO=%j e PAINEL_PUBLICADO=%j: um envio recebe 404, sem desvio e sem corpo',
    async (site, painel) => {
      ligar(site, painel)
      for (const endereco of ['/', '/painel', '/painel/entrar', '/sobre'])
        for (const metodo of ['POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS']) {
          const resposta = await pedir(PAINEL, endereco, metodo)
          expect(decisao(resposta), `${metodo} ${endereco}`).toBe('404')
          expect(await resposta.text()).toBe('')
          conferirCabecalhosDoPainel(resposta, `${metodo} ${endereco}`)
        }
    }
  )
})

describe('na prévia, os dois juntos', () => {
  beforeEach(() => vi.stubEnv('VERCEL_ENV', 'preview'))

  it('no ar: as páginas do site e o painel passam, e só o painel leva os cabeçalhos dele', async () => {
    for (const host of [PREVIA, PAINEL]) {
      for (const endereco of [...DO_SITE, '/robots.txt', '/sitemap.xml']) {
        const resposta = await pedir(host, endereco)
        expect(decisao(resposta), endereco).toBe('passa')
        conferirSemCabecalhosDoPainel(resposta, endereco)
      }
      for (const endereco of DO_PAINEL) {
        const resposta = await pedir(host, endereco)
        expect(decisao(resposta), endereco).toBe('passa')
        conferirCabecalhosDoPainel(resposta, endereco)
      }
    }
  })

  it('com o painel desligado, ou o site não publicado, vale a tabela do site', async () => {
    ligar('true', undefined)
    for (const endereco of DO_PAINEL) {
      const resposta = await pedir(PREVIA, endereco)
      expect(decisao(resposta), endereco).toBe('mostra /_sem-pagina')
      conferirSemCabecalhosDoPainel(resposta, endereco)
    }
    ligar(undefined, 'true')
    for (const endereco of DO_PAINEL)
      expect(decisao(await pedir(PREVIA, endereco)), endereco).toBe(`307 https://${PREVIA}/`)
  })
})

it('a separação é lida a cada pedido, e não na compilação', async () => {
  expect(decisao(await pedir(PREVIA, '/painel'))).toBe('mostra /_sem-pagina')
  vi.stubEnv('VERCEL_ENV', 'preview')
  expect(decisao(await pedir(PREVIA, '/painel'))).toBe('passa')
  for (const valor of [undefined, '', 'outro']) {
    vi.stubEnv('VERCEL_ENV', valor)
    expect(decisao(await pedir(PREVIA, '/painel')), String(valor)).toBe('mostra /_sem-pagina')
  }
})

afterAll(() => {
  process.stdout.write(
    `Os dois lados do interruptor: ${contados.respostas} respostas, ${contados.cabecalhos} ` +
      `cabeçalhos do painel e ${contados.desvios} desvios sem nada do painel conferidos\n`
  )
})
