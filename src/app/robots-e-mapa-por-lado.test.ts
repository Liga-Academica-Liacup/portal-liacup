// @vitest-environment node
/*
 * O robots.txt e o mapa do site em cada endereço (change painel-em-subdominio, D6; spec seo).
 */
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import robots from './robots'
import sitemap from './sitemap'

let host: string
vi.mock('next/headers', () => ({ headers: async () => new Headers({ host }) }))

const DO_SITE = {
  rules: { userAgent: '*', allow: '/' },
  sitemap: 'https://liacup.com.br/sitemap.xml',
}
const FECHADO = { rules: { userAgent: '*', disallow: '/' } }

beforeEach(() => {
  host = 'painel.liacup.com.br'
  vi.stubEnv('VERCEL_ENV', 'production')
  vi.stubEnv('SITE_PUBLICADO', 'true')
  vi.stubEnv('PAINEL_PUBLICADO', 'true')
})
afterEach(() => vi.unstubAllEnvs())

it('no painel: tudo pode ser lido, sem a linha do mapa, e o mapa é 404', async () => {
  expect(await robots()).toEqual({ rules: { userAgent: '*', allow: '/' } })
  await expect(sitemap()).rejects.toMatchObject({ digest: 'NEXT_HTTP_ERROR_FALLBACK;404' })
})

it.each([
  ['no site', 'www.liacup.com.br', 'production'],
  ['na prévia', 'x.vercel.app', 'preview'],
])('%s: os de antes, com o painel ligado ou não', async (_caso, endereco, ambiente) => {
  host = endereco
  vi.stubEnv('VERCEL_ENV', ambiente)
  for (const painel of ['true', undefined]) {
    vi.stubEnv('PAINEL_PUBLICADO', painel)
    expect(await robots()).toEqual(DO_SITE)
    const mapa = await sitemap()
    expect(mapa.length).toBeGreaterThan(0)
    expect(JSON.stringify(mapa)).not.toContain('painel')
  }
})

it('com o site não publicado: fechado nos dois endereços, e sem mapa', async () => {
  vi.stubEnv('SITE_PUBLICADO', undefined)
  for (const endereco of ['www.liacup.com.br', 'painel.liacup.com.br']) {
    host = endereco
    expect(await robots()).toEqual(FECHADO)
    await expect(sitemap()).rejects.toMatchObject({ digest: 'NEXT_HTTP_ERROR_FALLBACK;404' })
  }
})
