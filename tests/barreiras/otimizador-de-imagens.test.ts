// @vitest-environment node
/*
 * O REDIMENSIONADOR DE IMAGENS DO NEXT SÓ ACEITA OS ARQUIVOS DO SITE (change imagem-das-noticias, D2; M3 do
 * relatório).
 *
 * Para quem não programa: o Next tem uma ferramenta, em /_next/image, que diminui uma imagem e guarda o resultado
 * por 4 horas. Sem uma lista do que ela aceita, qualquer visitante pediria por ela a foto de uma notícia, e ela
 * continuaria a entregá-la depois de a notícia sair do ar.
 *
 * Quem confere o endereço é a função do próprio Next, com a configuração do site. O teste lê também cada <Image>
 * de `src/`: imagem nova fora da lista apareceria quebrada.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { imageConfigDefault } from 'next/dist/shared/lib/image-config'
import { ImageOptimizerCache } from 'next/dist/server/image-optimizer'
import { afterAll, expect, it } from 'vitest'
import nextConfig from '../../next.config'

const ACEITAS = ['/logo-liacup-256.png', '/icone-email-gmail.png']
const ID = 'aaaaaaaa-0000-4000-8000-000000000001'
const FOTOS = [`/noticias/foto/${ID}`, `/painel/noticias/foto/${ID}`]

const RECUSADAS = [
  ...FOTOS.flatMap((foto) => [
    foto,
    `${foto}?x=1`,
    `${foto}.png`,
    `/logo-liacup-256.png/..${foto}`,
    foto.replace('foto', 'f%6Fto'),
    `http://localhost:3000${foto}`,
    `https://liacup.com.br${foto}`,
    `https://painel.liacup.com.br${foto}`,
    `//liacup.com.br${foto}`,
  ]),
  '/logo-liacup-256.png?x=1',
  '/icone-da-aba-32.png',
  '/imagem-de-compartilhamento',
  'https://exemplo.supabase.co/storage/v1/object/public/fotos-das-noticias/x',
]

type Parametros = Parameters<typeof ImageOptimizerCache.validateParams>
let recusadas = 0

/** A frase da recusa do Next, ou "aceita". */
function pedir(url: string, images = nextConfig.images): string {
  const resposta = ImageOptimizerCache.validateParams(
    { headers: {} } as Parametros[0],
    { url, w: '256', q: '75' },
    { images: { ...imageConfigDefault, ...images } } as Parametros[2],
    false
  )
  return 'errorMessage' in resposta ? resposta.errorMessage : 'aceita'
}

it('a lista tem só os dois arquivos do site, sem busca e sem curinga', () => {
  expect(nextConfig.images).toEqual({
    localPatterns: ACEITAS.map((pathname) => ({ pathname, search: '' })),
  })
  for (const arquivo of ACEITAS) {
    expect(existsSync(`public${arquivo}`), arquivo).toBe(true)
    expect(pedir(arquivo), arquivo).toBe('aceita')
  }
})

it('a foto de uma notícia é recusada, em todas as formas de escrever o endereço dela', () => {
  for (const endereco of RECUSADAS) {
    expect(pedir(endereco), endereco).not.toBe('aceita')
    recusadas += 1
  }
  /* RP-12: sem a lista, as duas portas eram aceitas. */
  for (const foto of FOTOS) expect(pedir(foto, {}), foto).toBe('aceita')
})

it('todo <Image> de src/ usa um dos dois arquivos, escrito por extenso', () => {
  const usos = readdirSync('src', { recursive: true, encoding: 'utf8' })
    .filter((arquivo) => /(?<!\.test)\.tsx?$/.test(arquivo))
    .map((arquivo) => readFileSync(`src/${arquivo}`, 'utf8'))
    .filter((texto) => /from 'next\/(?:legacy\/)?image'/.test(texto))
    .flatMap((texto) => texto.match(/<Image\b[^>]*/g) ?? ['importa e não usa <Image'])
  const fontes = usos.map((uso) => /\bsrc="([^"]+)"/.exec(uso)?.[1] ?? uso)
  expect(fontes.length).toBeGreaterThanOrEqual(8)
  expect(fontes.filter((fonte) => !ACEITAS.includes(fonte))).toEqual([])
})

afterAll(() => {
  process.stdout.write(`Otimizador de imagens: ${recusadas} endereços recusados\n`)
})
