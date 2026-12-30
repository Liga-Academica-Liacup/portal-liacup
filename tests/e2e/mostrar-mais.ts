/*
 * "MOSTRAR MAIS" EM /NOTICIAS (Emenda 1 da imagem-das-noticias; spec pagina-noticias, "A lista aparece de 12 em 12").
 * Não é spec: declara-os o noticias-estados.spec.ts, que pode trocar o modo do banco falso, nos dois motores. O modo
 * `muitas-noticias` tem 30 publicadas: 18 da liga e 12 de paliativos.
 *
 * O que a pessoa vê é o que tem caixa na tela, e não uma classe. Os textos e os números estão escritos aqui, e não
 * lidos de src/.
 */
import { expect, type Browser, type BrowserContext, type Page, type Route } from '@playwright/test'
import { contorno, JANELAS, Medicao } from '../painel/medir-tela'
import { ALVO_MINIMO } from './apoio'
import { lerBancoFalso } from './r2-ligada'

const BOTAO = 'Mostrar mais'
const TOTAL = 30
const POR_VEZ = 12
const DA_LIGA = 18
const DE_PALIATIVOS = 12
/** As que têm foto entre as escondidas ao abrir: da 13ª à 30ª, sem as múltiplas de cinco. */
const FOTOS_ESCONDIDAS = 14
const DA_FOTO = /\/noticias\/foto\/[\da-f-]{36}$/

const botao = (page: Page) => page.getByRole('button', { name: BOTAO, exact: true })
const cartoes = (page: Page) => page.locator('main article')
const aVista = (page: Page) => cartoes(page).filter({ visible: true })
const filtrar = (page: Page, nome: string) =>
  page
    .getByRole('navigation', { name: 'Filtrar notícias por categoria' })
    .getByRole('link', { name: nome, exact: true })
    .click()

/** O lugar de cada cartão que se vê, contado do alto da página. */
const lugares = (page: Page) =>
  cartoes(page).evaluateAll((artigos) =>
    artigos.flatMap((artigo) => {
      const { x, y, width, height } = artigo.getBoundingClientRect()
      return width
        ? [[x + scrollX, y + scrollY, width, height].map((v) => v.toFixed(1)).join(' ')]
        : []
    })
  )

/** O JavaScript assumiu a lista: a marca que o React põe no botão. */
const assumiu = (page: Page) =>
  botao(page).evaluate((elemento) =>
    Object.keys(elemento).some((nome) => nome.startsWith('__reactProps$'))
  )

/** Soma, desde o começo da página, o que o Chromium chama de salto. No WebKit, `null`. */
const contarSaltos = (page: Page) =>
  page.addInitScript(() => {
    const janela = window as unknown as { salto: number | null }
    janela.salto = null
    if (!PerformanceObserver.supportedEntryTypes.includes('layout-shift')) return
    janela.salto = 0
    new PerformanceObserver((lista) => {
      for (const entrada of lista.getEntries()) {
        const { value, hadRecentInput } = entrada as unknown as Record<string, number>
        /* O que muda logo depois de um toque não é salto: é o que a pessoa pediu. */
        if (!hadRecentInput) janela.salto = (janela.salto ?? 0) + (value ?? 0)
      }
    }).observe({ type: 'layout-shift', buffered: true })
  })
const salto = (page: Page) =>
  page.evaluate(() => (window as unknown as { salto: number | null }).salto)

/**
 * Onde está o foco: a posição do cartão, a etiqueta, se o cartão está na janela, e quanto do título com o foco se
 * vê, de 0 a 1, sem contar o que fica fora da janela ou embaixo do cabeçalho do site, que é preso no alto.
 */
const foco = (page: Page) =>
  page.evaluate(() => {
    const comFoco = document.activeElement
    const cartao = comFoco?.closest('article')
    const { top, bottom } = cartao?.getBoundingClientRect() ?? new DOMRect()
    const titulo = comFoco?.getBoundingClientRect() ?? new DOMRect()
    let linhas = 0
    for (let y = titulo.top + 1; y < titulo.bottom; y += 2)
      if (cartao?.contains(document.elementFromPoint(titulo.left + 5, y))) linhas += 1
    return {
      posicao: cartao ? [...document.querySelectorAll('main article')].indexOf(cartao) + 1 : 0,
      etiqueta: comFoco?.tagName ?? '',
      naJanela: Boolean(cartao) && top >= -0.5 && (bottom <= innerHeight + 0.5 || top <= 0.5),
      tituloSeVe: titulo.height ? linhas / Math.ceil((titulo.height - 1) / 2) : 0,
    }
  })

/** De 12 em 12, até o fim, e a troca de categoria. */
export async function deDozeEmDoze(page: Page, origem: string, como: 'toque' | 'teclado') {
  const pedidas = new Set<string>()
  const outros: string[] = []
  page.on('request', (pedido) => {
    const { pathname } = new URL(pedido.url())
    if (DA_FOTO.test(pathname)) pedidas.add(pathname)
    else outros.push(pathname)
  })
  await contarSaltos(page)
  const antes = (await lerBancoFalso()).porTabela.noticias
  await page.goto(`${origem}/noticias`, { waitUntil: 'networkidle' })
  await expect(cartoes(page), 'todas no HTML').toHaveCount(TOTAL)
  await expect(aVista(page)).toHaveCount(POR_VEZ)
  await expect(botao(page)).toBeVisible()
  await expect.poll(() => assumiu(page), { message: 'o JavaScript não assumiu' }).toBe(true)
  const status = page.getByRole('main').getByRole('status')
  await expect(status, 'o aviso existe antes do toque, e vazio').toHaveCount(1)
  await expect(status).toBeEmpty()

  /* Nenhuma foto das escondidas, nem com a pessoa no fim da lista. */
  await botao(page).scrollIntoViewIfNeeded()
  await page.waitForLoadState('networkidle')
  const fotosDe = (de: number, ate: number) =>
    cartoes(page).evaluateAll(
      (artigos, [primeira, ultima]) =>
        artigos
          .slice(primeira, ultima)
          .flatMap((artigo) => artigo.querySelector('img')?.getAttribute('src') ?? []),
      [de, ate] as const
    )
  const escondidas = await fotosDe(POR_VEZ, TOTAL)
  expect(escondidas).toHaveLength(FOTOS_ESCONDIDAS)
  expect(
    escondidas.filter((foto) => pedidas.has(foto)),
    'fotos escondidas pedidas'
  ).toEqual([])
  expect(pedidas.size, 'nenhuma foto foi pedida: nada se provou').toBeGreaterThan(0)
  const caixa = await botao(page).boundingBox()
  expect(Math.min(caixa?.width ?? 0, caixa?.height ?? 0)).toBeGreaterThanOrEqual(ALVO_MINIMO)
  const aoAbrir = { fotos: pedidas.size, salto: await salto(page) }
  if (aoAbrir.salto !== null) expect(aoAbrir.salto, 'salto ao abrir').toBe(0)

  const outrosAntes = outros.length
  const rolagens: number[] = []
  let quantas = POR_VEZ
  while (quantas < TOTAL) {
    const primeiraNova = quantas + 1
    const eram = await lugares(page)
    const rolagem = await page.evaluate(() => scrollY)
    if (como === 'teclado') {
      await botao(page).focus()
      await page.keyboard.press('Enter')
    } else await botao(page).click()
    quantas = Math.min(quantas + POR_VEZ, TOTAL)
    await expect(aVista(page)).toHaveCount(quantas)
    await expect
      .poll(() => foco(page), { message: 'o foco na primeira nova, à vista' })
      .toEqual({ posicao: primeiraNova, etiqueta: 'H2', naJanela: true, tituloSeVe: 1 })
    await expect(status).toHaveText(`Mostrando ${quantas} notícias.`)
    expect((await lugares(page)).slice(0, eram.length), 'as de antes mudaram de lugar').toEqual(
      eram
    )
    const agora = await page.evaluate(() => scrollY)
    expect(agora, 'a tela voltou para cima').toBeGreaterThanOrEqual(rolagem)
    rolagens.push(Math.round(agora - rolagem))
    if (como === 'teclado') {
      const { desenhado, contraste } = await contorno(page.locator('main article h2:focus'))
      expect(desenhado && contraste >= 3, 'o anel no título').toBe(true)
    }
    /* A revelada que está perto é pedida. */
    const [foto = ''] = await fotosDe(primeiraNova - 1, primeiraNova)
    if (foto) await expect.poll(() => pedidas.has(foto), { message: 'a foto revelada' }).toBe(true)
  }
  await expect(botao(page), 'o botão some no fim').toHaveCount(0)
  expect(await cartoes(page).locator('h2').allInnerTexts()).toEqual(
    Array.from({ length: TOTAL }, (_, i) =>
      expect.stringContaining(`Notícia ${String(i + 1).padStart(2, '0')} de 30`)
    )
  )
  await page.waitForLoadState('networkidle')
  expect(new URL(page.url()).pathname + new URL(page.url()).search).toBe('/noticias')
  /* Ao rolar, o Next adianta as páginas dos links do rodapé. A lista não se pede de novo. */
  expect(
    outros.slice(outrosAntes).filter((caminho) => caminho.startsWith('/noticias')),
    'a lista foi pedida de novo'
  ).toEqual([])
  const leituras = (await lerBancoFalso()).porTabela.noticias - antes
  expect(leituras, 'leituras do banco').toBe(1)
  const noFim = await salto(page)
  if (noFim !== null) expect(noFim, 'salto no fim').toBe(0)

  /* Trocar de categoria volta a 12; com 12 exatas, não há botão nem aviso. */
  await filtrar(page, 'Notícias da liga')
  await expect(cartoes(page)).toHaveCount(DA_LIGA)
  await expect(aVista(page)).toHaveCount(POR_VEZ)
  await expect(botao(page)).toBeVisible()
  await expect(status).toBeEmpty()
  await botao(page).click()
  await expect(aVista(page)).toHaveCount(DA_LIGA)
  await expect(botao(page)).toHaveCount(0)
  await filtrar(page, 'Paliativos no geral')
  await expect(cartoes(page)).toHaveCount(DE_PALIATIVOS)
  await expect(aVista(page)).toHaveCount(DE_PALIATIVOS)
  await expect(botao(page), '12 exatas, sem botão').toHaveCount(0)
  await expect(status).toHaveCount(0)
  await filtrar(page, 'Todas')
  await expect(cartoes(page)).toHaveCount(TOTAL)
  await expect(aVista(page), 'a volta a "Todas"').toHaveCount(POR_VEZ)
  return (
    `à vista 12, 24, 30 · fotos ao abrir ${aoAbrir.fotos}, das ${FOTOS_ESCONDIDAS} escondidas 0 · leituras do banco ` +
    `${leituras} · salto ${noFim ?? 'não contado neste motor'} · rolou ${rolagens.join(' e ')} px · ` +
    `botão ${caixa?.width.toFixed(0)} × ${caixa?.height.toFixed(0)} px`
  )
}

/** Fechada e aberta até o fim: axe, rolagem, alvos e, no computador e no celular, o Tab em cada parada. */
export async function medirAsTelas(page: Page, origem: string, janelas: typeof JANELAS) {
  const medicao = new Medicao(page, '/noticias com 30')
  for (const estado of ['fechada', 'aberta'] as const) {
    await page.goto(`${origem}/noticias`, { waitUntil: 'networkidle' })
    if (estado === 'aberta') {
      await expect.poll(() => assumiu(page)).toBe(true)
      /* Pelo teclado: depois de um toque, o anel só voltaria com o Tab, e o WebKit não para em link. */
      while (await botao(page).isVisible()) await botao(page).press('Enter')
    }
    await expect(aVista(page)).toHaveCount(estado === 'aberta' ? TOTAL : POR_VEZ)
    for (const janela of janelas) {
      await page.setViewportSize(janela)
      /* Do alto, como nas outras páginas: rolada, o cabeçalho preso cobre o que passa por baixo dele. */
      await page.evaluate(() => scrollTo(0, 0))
      await medicao.tela(`${estado} em ${janela.width}`)
    }
    for (const width of [390, 1280]) {
      await page.setViewportSize({ width, height: 900 })
      await medicao.foco(`${estado} em ${width}`)
    }
  }
  expect(medicao.falhas.join('\n')).toBe('')
  expect(medicao.estados).toHaveLength(2 * janelas.length)
  return medicao.registro()
}

/**
 * Nas janelas baixas, como a do computador com o zoom de 200%, e na estreita: o título com o foco fica inteiro à vista,
 * fora do cabeçalho preso (WCAG 2.4.11), também onde o cartão é mais alto que a janela.
 */
export async function nasJanelasPequenas(page: Page, origem: string) {
  const vistos: string[] = []
  for (const janela of [
    { width: 683, height: 320 },
    { width: 640, height: 400 },
    { width: 640, height: 450 },
    { width: 320, height: 568 },
  ]) {
    await page.setViewportSize(janela)
    await page.goto(`${origem}/noticias`, { waitUntil: 'networkidle' })
    await expect.poll(() => assumiu(page)).toBe(true)
    for (const posicao of [13, 25]) {
      const onde = `${janela.width} × ${janela.height}, a ${posicao}ª`
      await botao(page).click()
      await expect.poll(async () => (await foco(page)).posicao, { message: onde }).toBe(posicao)
      const { tituloSeVe } = await foco(page)
      expect(tituloSeVe, `${onde}: o título com o foco não está inteiro à vista`).toBe(1)
      vistos.push(`${onde}: ${Math.round(tituloSeVe * 100)}%`)
    }
  }
  expect(vistos).toHaveLength(8)
  return `do título com o foco se vê: ${vistos.join(' · ')}`
}

/** O JavaScript fica preso no caminho até a tela estar parada. Quando assume, nenhum cartão muda de lugar. */
export async function quandoOJavaScriptAssume(page: Page, origem: string) {
  await contarSaltos(page)
  const { soltar } = await prenderOJavaScript(page)
  await page.goto(`${origem}/noticias`, { waitUntil: 'commit' })
  await expect(aVista(page)).toHaveCount(POR_VEZ)
  await expect(botao(page), 'o botão tem o lugar dele desde o começo').toBeVisible()
  expect(await assumiu(page), 'o JavaScript já tinha chegado').toBe(false)
  await page.evaluate(() =>
    Promise.race([
      document.fonts.ready.then(() => undefined),
      new Promise<void>((pronto) => setTimeout(pronto, 1_000)),
    ])
  )
  const ler = async () => [
    ...(await lugares(page)),
    JSON.stringify(await botao(page).boundingBox()),
    String(await page.evaluate(() => document.documentElement.scrollHeight)),
  ]
  const eram = await ler()
  await soltar()
  await expect.poll(() => assumiu(page), { message: 'o JavaScript não assumiu' }).toBe(true)
  expect(await ler()).toEqual(eram)
  const contado = await salto(page)
  if (contado !== null) expect(contado).toBe(0)
  return `lugares comparados ${eram.length} · mudaram 0 · salto ${contado ?? 'não contado neste motor'}`
}

const DO_JAVASCRIPT = /\/_next\/static\/.+\.js(\?|$)/
async function prenderOJavaScript(page: Page) {
  const presos: Route[] = []
  let solto = false
  await page.route(DO_JAVASCRIPT, (rota) => {
    if (solto) return rota.continue()
    presos.push(rota)
    return undefined
  })
  return {
    soltar: async () => {
      solto = true
      expect(presos.length, 'nenhum arquivo de JavaScript foi preso').toBeGreaterThan(0)
      await Promise.all(presos.splice(0).map((rota) => rota.continue()))
    },
  }
}

/** Ligado, mas sem chegar: 12 no começo, e todas aos 10 segundos. */
export async function seOJavaScriptNaoChega(contexto: BrowserContext, origem: string) {
  const casos = ['recusado', 'só muito depois'] as const
  const tempos = await Promise.all(
    casos.map(async (caso) => {
      const page = await contexto.newPage()
      let recusados = 0
      const preso = caso === 'recusado' ? null : await prenderOJavaScript(page)
      if (!preso)
        await page.route(DO_JAVASCRIPT, (rota) => {
          recusados += 1
          return rota.abort()
        })
      await page.goto(`${origem}/noticias`, { waitUntil: 'commit' })
      await expect(aVista(page), caso).toHaveCount(POR_VEZ)
      const comeco = performance.now()
      await expect(aVista(page), caso).toHaveCount(TOTAL, { timeout: 15_000 })
      const segundos = (performance.now() - comeco) / 1000
      expect(segundos, `${caso}: cedo demais`).toBeGreaterThan(7)
      expect(segundos, `${caso}: tarde demais`).toBeLessThan(11.5)
      await expect(botao(page), `${caso}: o botão que não faz nada`).toBeHidden()
      if (preso) {
        /* Chegou quando a pessoa já lia a lista inteira: ela não encolhe. */
        const eram = await lugares(page)
        await preso.soltar()
        await expect
          .poll(() =>
            page
              .getByRole('main')
              .getByRole('list')
              .last()
              .evaluate((lista) => Object.keys(lista).some((n) => n.startsWith('__reactProps$')))
          )
          .toBe(true)
        await page.waitForTimeout(300)
        expect(await lugares(page)).toEqual(eram)
      } else expect(recusados).toBeGreaterThan(0)
      await page.close()
      return `${caso}, todas em ${segundos.toFixed(1)} s`
    })
  )
  return tempos.join(' · ')
}

/** Todas, e nenhum botão. */
export async function semJavaScript(browser: Browser, origem: string) {
  const contexto = await browser.newContext({ javaScriptEnabled: false })
  try {
    const page = await contexto.newPage()
    for (const width of [390, 1280]) {
      await page.setViewportSize({ width, height: 900 })
      await page.goto(`${origem}/noticias`, { waitUntil: 'load' })
      await expect(aVista(page), `em ${width}`).toHaveCount(TOTAL)
      await expect(botao(page), `em ${width}`).toHaveCount(0)
      await expect(page.locator('button', { hasText: BOTAO })).toBeHidden()
    }
    return 'à vista 30 em 390 e em 1280 · botões 0'
  } finally {
    await contexto.close()
  }
}
