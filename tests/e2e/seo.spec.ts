import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'
import { ORIGEM_NAO_PUBLICADO, ORIGEM_PUBLICADO } from '../../playwright.config'
import { PAGINAS_PUBLICAS } from '../../src/lib/utils/paginas-publicas'
import { instalarDetector } from './politica'

/*
 * SEO DO LANÇAMENTO (preparar-lancamento, design.md D5 a D7; spec seo).
 *
 * As páginas vêm da lista única, e não de uma cópia aqui: entrada que sai da
 * lista some do mapa e o contador cai em um, sem ninguém editar este arquivo.
 *
 * Os dois modos saem da MESMA compilação (playwright.config.ts: a 3000 compila
 * e inicia publicada, a 3001 só inicia, não publicada). Por isso o robots.txt
 * diferente nas duas portas é também o cenário "Uma compilação, dois modos".
 *
 * O endereço oficial e os valores do JSON-LD estão escritos aqui, e não
 * importados de src/: o teste confere o código e não pode partir do mesmo valor.
 */
const ENDERECO_OFICIAL = 'https://liacup.com.br'
const MAPA_DO_SITE = `${ENDERECO_OFICIAL}/sitemap.xml`

/* Normaliza para comparar: "https://liacup.com.br" e ".../" são o mesmo endereço. */
const normalizar = (endereco: string) => new URL(endereco).href

async function canonicoDe(page: Page, endereco: string): Promise<string[]> {
  await page.goto(`${ORIGEM_PUBLICADO}${endereco}`)
  return page.evaluate(() =>
    Array.from(document.head.querySelectorAll('link[rel="canonical"]')).map(
      (link) => link.getAttribute('href') ?? ''
    )
  )
}

test('o mapa do site, publicado, lista exatamente as páginas da lista, cada uma pelo canônico dela', async ({
  page,
  request,
}, informacoes) => {
  const resposta = await request.get(`${ORIGEM_PUBLICADO}/sitemap.xml`, { maxRedirects: 0 })
  const corpo = await resposta.text()
  const tipo = resposta.headers()['content-type'] ?? 'ausente'
  const falhas: string[] = []

  if (resposta.status() !== 200) falhas.push(`/sitemap.xml respondeu ${resposta.status()}`)
  if (!/xml/.test(tipo)) falhas.push(`Content-Type ${tipo}, e não XML`)
  if (!corpo.trimStart().startsWith('<?xml'))
    falhas.push('o corpo não começa com a declaração <?xml')
  if (!corpo.includes('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"'))
    falhas.push('sem <urlset> no espaço de nomes do sitemaps.org')

  const urls = (corpo.match(/<url>/g) ?? []).length
  const locs = [...corpo.matchAll(/<loc>([^<]*)<\/loc>/g)].map((achado) => achado[1] as string)
  if (urls !== locs.length) falhas.push(`${urls} <url> e ${locs.length} <loc>`)

  const normalizados = locs.map(normalizar)
  const repetidos = normalizados.filter((loc, indice) => normalizados.indexOf(loc) !== indice)
  if (repetidos.length > 0) falhas.push(`endereços repetidos no mapa: ${repetidos.join(', ')}`)

  const conferidos: string[] = []
  const esperados: string[] = []
  for (const { endereco } of PAGINAS_PUBLICAS) {
    const canonicos = await canonicoDe(page, endereco)
    if (canonicos.length !== 1) {
      falhas.push(`${endereco}: ${canonicos.length} canônicos na página, e não 1`)
      continue
    }
    const canonico = canonicos[0] as string
    esperados.push(normalizar(canonico))
    const noMapa = locs.find((loc) => normalizar(loc) === normalizar(canonico))
    if (noMapa === undefined) {
      falhas.push(`${endereco}: o canônico "${canonico}" não está no mapa`)
      continue
    }
    if (!normalizar(canonico).startsWith(`${ENDERECO_OFICIAL}/`))
      falhas.push(`${endereco}: canônico "${canonico}" fora de ${ENDERECO_OFICIAL}`)
    conferidos.push(`${endereco} · no mapa "${noMapa}" · canônico "${canonico}"`)
  }

  const aMais = locs.filter((loc) => !esperados.includes(normalizar(loc)))
  if (aMais.length > 0) falhas.push(`endereços no mapa fora da lista: ${aMais.join(', ')}`)
  for (const proibido of ['/em-construcao', '/vitrine']) {
    if (locs.some((loc) => new URL(loc).pathname === proibido))
      falhas.push(`${proibido} aparece no mapa`)
  }

  console.log(
    `[${informacoes.project.name}] /sitemap.xml ${resposta.status()} ${tipo}` +
      ` · endereços no mapa: ${locs.length} · endereços conferidos: ${conferidos.length} de ${PAGINAS_PUBLICAS.length}` +
      ` · fora da lista: ${aMais.length}\n  ${conferidos.join('\n  ')}`
  )
  expect(falhas, `mapa do site com defeito:\n${falhas.join('\n')}`).toEqual([])
  expect(conferidos).toHaveLength(PAGINAS_PUBLICAS.length)
  expect(locs).toHaveLength(PAGINAS_PUBLICAS.length)
})

/* As linhas de um robots.txt, sem espaço nas pontas e sem linha vazia. */
const linhasDe = (corpo: string) =>
  corpo
    .split(/\r?\n/)
    .map((linha) => linha.trim())
    .filter((linha) => linha !== '')

test('robots.txt nos dois modos e sitemap.xml não publicado, sem redirecionar', async ({
  request,
}, informacoes) => {
  const falhas: string[] = []
  const conferidos: string[] = []

  /* Publicado: libera tudo e indica o mapa. */
  const publicado = await request.get(`${ORIGEM_PUBLICADO}/robots.txt`, { maxRedirects: 0 })
  const linhasPublicado = linhasDe(await publicado.text())
  const problemasPublicado = [
    publicado.status() === 200 ? null : `status ${publicado.status()}`,
    publicado.headers()['location'] === undefined ? null : 'com Location',
    /^text\/plain/.test(publicado.headers()['content-type'] ?? '')
      ? null
      : `Content-Type ${publicado.headers()['content-type']}`,
    linhasPublicado.some((l) => /^user-agent:\s*\*$/i.test(l)) ? null : 'sem User-Agent: *',
    linhasPublicado.some((l) => /^allow:\s*\/$/i.test(l)) ? null : 'sem Allow: /',
    linhasPublicado.some((l) => /^disallow:\s*\S/i.test(l))
      ? `com Disallow: ${linhasPublicado.filter((l) => /^disallow/i.test(l)).join(' | ')}`
      : null,
    linhasPublicado.some((l) => l === `Sitemap: ${MAPA_DO_SITE}`)
      ? null
      : `sem a linha "Sitemap: ${MAPA_DO_SITE}"`,
  ].filter((problema): problema is string => problema !== null)
  if (problemasPublicado.length > 0)
    falhas.push(`publicado /robots.txt: ${problemasPublicado.join('; ')}`)
  else conferidos.push(`publicado /robots.txt 200: ${linhasPublicado.join(' | ')}`)

  /* Não publicado: bloqueia tudo, sem mapa. */
  const naoPublicado = await request.get(`${ORIGEM_NAO_PUBLICADO}/robots.txt`, { maxRedirects: 0 })
  const linhasNao = linhasDe(await naoPublicado.text())
  const problemasNao = [
    naoPublicado.status() === 200 ? null : `status ${naoPublicado.status()}`,
    naoPublicado.headers()['location'] === undefined
      ? null
      : `Location ${naoPublicado.headers()['location']}`,
    linhasNao.some((l) => /^user-agent:\s*\*$/i.test(l)) ? null : 'sem User-Agent: *',
    linhasNao.some((l) => /^disallow:\s*\/$/i.test(l)) ? null : 'sem Disallow: /',
    linhasNao.some((l) => /^allow:/i.test(l)) ? 'com Allow' : null,
    linhasNao.some((l) => /^sitemap:/i.test(l)) ? 'com linha Sitemap' : null,
  ].filter((problema): problema is string => problema !== null)
  if (problemasNao.length > 0) falhas.push(`não publicado /robots.txt: ${problemasNao.join('; ')}`)
  else conferidos.push(`não publicado /robots.txt 200: ${linhasNao.join(' | ')}`)

  const mapa = await request.get(`${ORIGEM_NAO_PUBLICADO}/sitemap.xml`, { maxRedirects: 0 })
  const corpoDoMapa = await mapa.text()
  if (mapa.status() !== 404 || mapa.headers()['location'] !== undefined) {
    falhas.push(
      `não publicado /sitemap.xml: ${mapa.status()}, Location ${mapa.headers()['location'] ?? 'ausente'} (esperado 404 sem Location)`
    )
  } else if (/<loc>/.test(corpoDoMapa)) {
    falhas.push('não publicado /sitemap.xml: 404, mas o corpo traz <loc>')
  } else conferidos.push('não publicado /sitemap.xml 404, sem Location e sem <loc>')

  console.log(
    `[${informacoes.project.name}] respostas de buscador conferidas: ${conferidos.length} de 3\n  ${conferidos.join('\n  ')}`
  )
  expect(falhas, falhas.join('\n')).toEqual([])
  expect(conferidos).toHaveLength(3)
})

type Organizacao = Record<string, unknown>

async function lerJsonLd(page: Page): Promise<{ blocos: number; dados: Organizacao[] }> {
  const textos = await page
    .locator('script[type="application/ld+json"]')
    .evaluateAll((scripts) => scripts.map((script) => script.textContent ?? ''))
  return { blocos: textos.length, dados: textos.map((texto) => JSON.parse(texto) as Organizacao) }
}

/* Os valores da spec seo, "Os dados da inicial". */
const DADOS_ESPERADOS: readonly [string, (dados: Organizacao) => unknown, unknown][] = [
  ['@context', (d) => d['@context'], 'https://schema.org'],
  ['@type', (d) => d['@type'], 'Organization'],
  ['name', (d) => d['name'], 'Liga Acadêmica Multiprofissional de Cuidados Paliativos'],
  ['alternateName', (d) => d['alternateName'], 'LIACUP'],
  ['url', (d) => normalizar(String(d['url'])), normalizar(ENDERECO_OFICIAL)],
  ['email', (d) => d['email'], 'liacup.unb@gmail.com'],
  [
    'sameAs contém o Instagram',
    (d) => ([] as unknown[]).concat(d['sameAs']).includes('https://www.instagram.com/liacup.unb/'),
    true,
  ],
  [
    'parentOrganization.@type',
    (d) => (d['parentOrganization'] as Organizacao | undefined)?.['@type'],
    'CollegeOrUniversity',
  ],
  [
    'parentOrganization.name',
    (d) => (d['parentOrganization'] as Organizacao | undefined)?.['name'],
    'Universidade de Brasília',
  ],
]

test('JSON-LD de organização só na inicial publicada, com os valores da spec e sem violação da política', async ({
  page,
}, informacoes) => {
  const detector = await instalarDetector(page)
  const falhas: string[] = []
  const contagem: string[] = []
  let camposConferidos = 0

  for (const { endereco } of PAGINAS_PUBLICAS) {
    await page.goto(`${ORIGEM_PUBLICADO}${endereco}`, { waitUntil: 'networkidle' })
    const { blocos, dados } = await lerJsonLd(page)
    contagem.push(`${endereco} ${blocos}`)
    const esperado = endereco === '/' ? 1 : 0
    if (blocos !== esperado)
      falhas.push(`${endereco}: ${blocos} blocos de JSON-LD, e não ${esperado}`)
    if (endereco === '/' && dados[0]) {
      for (const [campo, ler, valor] of DADOS_ESPERADOS) {
        const lido = ler(dados[0])
        if (lido !== valor)
          falhas.push(
            `/: campo "${campo}" com ${JSON.stringify(lido)}, esperado ${JSON.stringify(valor)}`
          )
        else camposConferidos += 1
      }
    }
    const { eventos, console: doConsole } = await detector.ler()
    falhas.push(...[...eventos, ...doConsole].map((linha) => `${endereco}: violação ${linha}`))
  }

  await page.goto(`${ORIGEM_NAO_PUBLICADO}/`, { waitUntil: 'networkidle' })
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Portal em construção')
  const raiz = await lerJsonLd(page)
  contagem.push(`raiz não publicada ${raiz.blocos}`)
  if (raiz.blocos !== 0)
    falhas.push(`raiz não publicada: ${raiz.blocos} blocos de JSON-LD, e não 0`)

  console.log(
    `[${informacoes.project.name}] blocos de JSON-LD por página: ${contagem.join(' · ')}` +
      ` · campos da inicial conferidos: ${camposConferidos} de ${DADOS_ESPERADOS.length}`
  )
  expect(falhas, falhas.join('\n')).toEqual([])
  expect(camposConferidos).toBe(DADOS_ESPERADOS.length)
})

/* Largura e altura de um PNG, lidas do cabeçalho IHDR. */
function medidasDoPng(bytes: Buffer): { largura: number; altura: number } | null {
  const assinatura = '89504e470d0a1a0a'
  if (bytes.subarray(0, 8).toString('hex') !== assinatura) return null
  return { largura: bytes.readUInt32BE(16), altura: bytes.readUInt32BE(20) }
}

test('imagem de compartilhamento nas páginas da lista, 1200 x 630 PNG, e nenhuma na raiz não publicada', async ({
  page,
  request,
}, informacoes) => {
  const falhas: string[] = []
  const conferidas: string[] = []
  const imagensPedidas = new Map<string, string>()

  for (const { endereco } of PAGINAS_PUBLICAS) {
    await page.goto(`${ORIGEM_PUBLICADO}${endereco}`)
    const og = await page.evaluate(() => {
      const valores = (propriedade: string) =>
        Array.from(document.head.querySelectorAll(`meta[property="${propriedade}"]`)).map(
          (meta) => meta.getAttribute('content') ?? ''
        )
      return {
        imagem: valores('og:image'),
        largura: valores('og:image:width'),
        altura: valores('og:image:height'),
        alt: valores('og:image:alt'),
      }
    })
    const problemas: string[] = []
    if (og.imagem.length !== 1) problemas.push(`${og.imagem.length} og:image, e não 1`)
    const imagem = og.imagem[0] ?? ''
    if (!imagem.startsWith(`${ENDERECO_OFICIAL}/`))
      problemas.push(`og:image "${imagem}" não absoluto em ${ENDERECO_OFICIAL}`)
    if (og.largura.join() !== '1200') problemas.push(`og:image:width ${JSON.stringify(og.largura)}`)
    if (og.altura.join() !== '630') problemas.push(`og:image:height ${JSON.stringify(og.altura)}`)
    if (og.alt.length !== 1 || (og.alt[0] ?? '').trim() === '')
      problemas.push(`og:image:alt ${JSON.stringify(og.alt)}`)

    if (problemas.length === 0) {
      /* O endereço é o da produção; pede-se o mesmo caminho ao servidor local. */
      const caminho = new URL(imagem).pathname + new URL(imagem).search
      if (!imagensPedidas.has(caminho)) {
        const resposta = await request.get(`${ORIGEM_PUBLICADO}${caminho}`, { maxRedirects: 0 })
        const tipo = resposta.headers()['content-type'] ?? 'ausente'
        const medidas = medidasDoPng(await resposta.body())
        imagensPedidas.set(
          caminho,
          resposta.status() === 200 &&
            tipo === 'image/png' &&
            medidas?.largura === 1200 &&
            medidas.altura === 630
            ? 'ok'
            : `${caminho}: ${resposta.status()} ${tipo} ${medidas ? `${medidas.largura}x${medidas.altura}` : 'não é PNG'} (esperado 200 image/png 1200x630)`
        )
      }
      const resultado = imagensPedidas.get(caminho) as string
      if (resultado !== 'ok') problemas.push(resultado)
    }
    if (problemas.length > 0) falhas.push(...problemas.map((p) => `${endereco}: ${p}`))
    else conferidas.push(`${endereco} · ${imagem} · 1200x630 · alt "${og.alt[0]}"`)
  }

  await page.goto(`${ORIGEM_NAO_PUBLICADO}/`)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Portal em construção')
  const naRaiz = await page
    .locator('meta[property^="og:image"], meta[name^="twitter:image"]')
    .count()
  if (naRaiz !== 0)
    falhas.push(`raiz não publicada: ${naRaiz} meta de imagem de compartilhamento, e não 0`)

  console.log(
    `[${informacoes.project.name}] páginas com imagem de compartilhamento conferida: ${conferidas.length} de ${PAGINAS_PUBLICAS.length}` +
      ` · arquivos pedidos: ${imagensPedidas.size} · meta de imagem na raiz não publicada: ${naRaiz}\n  ${conferidas.join('\n  ')}`
  )
  expect(falhas, falhas.join('\n')).toEqual([])
  expect(conferidas).toHaveLength(PAGINAS_PUBLICAS.length)
})
