// @vitest-environment node
/*
 * ONDE O INTERRUPTOR RODA (change painel-de-noticias, Q12 (a); D6): o `config.matcher` do src/proxy.ts e
 * a lista do next.config.ts, que dá a política sem nonce a quem fica de fora. Toda resposta precisa de uma
 * das duas políticas. O que o interruptor decide quando roda está em proxy.test.ts e em
 * proxy-dos-dois-lados.test.ts.
 *
 * Quem compara os endereços são as funções do próprio Next. A do next.config.ts é a que o `next start`
 * usa: a de teste dele erra com maiúsculas. O contador sai impresso no fim (RP-12).
 */
import { readdirSync } from 'node:fs'
import { modifyRouteRegex } from 'next/dist/lib/redirect-status'
import { getPathMatch } from 'next/dist/shared/lib/router/utils/path-match'
import { unstable_doesMiddlewareMatch } from 'next/experimental/testing/server'
import { afterAll, describe, expect, it } from 'vitest'
import nextConfig from '../next.config'
import { config } from './proxy'

const EXTENSOES = ['png', 'jpg', 'jpeg', 'webp', 'avif', 'svg', 'ico', 'woff', 'woff2']

const ARQUIVOS_DE_PUBLIC = readdirSync('public')
  .filter((arquivo) => EXTENSOES.some((extensao) => arquivo.endsWith(`.${extensao}`)))
  .map((arquivo) => `/${arquivo}`)

const NO_PAINEL = [
  '/painel',
  '/painel/noticias/x',
  '/painel/noticias/x.png.rsc',
  ...EXTENSOES.flatMap((extensao) => [
    `/painel/x.${extensao}`,
    `/painel/noticias/x.${extensao}`,
    `/painel/noticias/x.${extensao}?_rsc=1`,
    /* Maiúsculas não abrem página nenhuma, mas o next.config.ts não as distingue. */
    `/PAINEL/noticias/x.${extensao}`,
    `/Painel/x.${extensao}`,
  ]),
]

/** O Next compara também o endereço decodificado, e é assim que estes são alcançados. */
const NO_PAINEL_CODIFICADO = [
  '/painel%2Fnoticias/x.png',
  '/painel%2fnoticias%2fx.png',
  '/p%61inel/noticias/x.png',
  '/%70%61%69%6E%65%6C/x.svg',
  '/%50AINEL/x.woff2',
]

const FORA_DO_INTERRUPTOR = [
  '/_next/static/chunks/a.js',
  '/_next/static/media/a.woff2',
  '/_next/image',
  ...ARQUIVOS_DE_PUBLIC,
  ...EXTENSOES.flatMap((extensao) => [
    `/x.${extensao}`,
    `/noticias/x.${extensao}`,
    `/painel.${extensao}`,
    `/painel-antigo/x.${extensao}`,
    `/noticias/painel/x.${extensao}`,
  ]),
]

const NO_RESTO_DO_SITE = ['/', '/sobre', '/noticias', '/sobre.rsc', '/x.html', '/robots.txt']

let conferidos = 0

const alcanca = (url: string) => unstable_doesMiddlewareMatch({ config, nextConfig: {}, url })

/** Como o Next faz a cada pedido: o endereço como veio e, se não servir, decodificado. */
const interruptorRoda = (endereco: string) =>
  alcanca(endereco) || alcanca(decodeURIComponent(endereco))

/** Como o roteador do Next monta cada regra do `headers()`. */
const comoNoRoteador = { strict: true, regexModifier: (regra: string) => modifyRouteRegex(regra) }

/** Os cabeçalhos do next.config.ts que chegam ao endereço, comparado como veio, sem a busca. */
async function levaPoliticaSemNonce(endereco: string): Promise<boolean> {
  const [caminho = ''] = endereco.split('?')
  const regras = (await nextConfig.headers?.()) ?? []
  const nomes = regras
    .filter(({ source }) => getPathMatch(source, comoNoRoteador)(caminho) !== false)
    .flatMap(({ headers }) => headers.map(({ key }) => key))
  /* Os outros cabeçalhos de segurança chegam a todos: sem eles, a pergunta não foi respondida. */
  expect(nomes, endereco).toContain('X-Content-Type-Options')
  return nomes.includes('Content-Security-Policy')
}

describe('onde o interruptor roda', () => {
  it('em tudo do painel, também com extensão de imagem ou de fonte, e só a política dele', async () => {
    for (const endereco of NO_PAINEL) {
      expect(interruptorRoda(endereco), endereco).toBe(true)
      expect(await levaPoliticaSemNonce(endereco), endereco).toBe(false)
      conferidos += 1
    }
  })

  it('no painel escrito em forma codificada', () => {
    for (const endereco of NO_PAINEL_CODIFICADO) {
      expect(interruptorRoda(endereco), endereco).toBe(true)
      conferidos += 1
    }
  })

  it('no resto do site, menos nos arquivos, com a política dele', async () => {
    for (const endereco of NO_RESTO_DO_SITE) {
      expect(interruptorRoda(endereco), endereco).toBe(true)
      expect(await levaPoliticaSemNonce(endereco), endereco).toBe(false)
      conferidos += 1
    }
  })

  it('não roda nos estilos, na imagem otimizada nem nos arquivos, que levam a política sem nonce', async () => {
    expect(ARQUIVOS_DE_PUBLIC).toContain('/logo-liacup-256.png')
    for (const endereco of FORA_DO_INTERRUPTOR) {
      expect(interruptorRoda(endereco), endereco).toBe(false)
      expect(await levaPoliticaSemNonce(endereco), endereco).toBe(true)
      conferidos += 1
    }
  })

  afterAll(() => {
    process.stdout.write(`Alcance do interruptor: ${conferidos} endereços conferidos\n`)
  })
})
