/*
 * O SALTO DA FOTO DE UMA NOTÍCIA (change imagem-das-noticias, 4.2; spec pagina-noticias, "A foto chega depois").
 * Não é spec: o site e o painel medem com a mesma régua, em e2e/ e em painel/.
 *
 * A foto fica presa no caminho até a página estar pronta. Mede-se o lugar e o tamanho de tudo que está na tela,
 * solta-se a foto, que chega ou falha, e mede-se de novo: nada pode ter mudado. Serve nos dois motores. No Chromium,
 * soma-se também o que o próprio navegador chama de salto (`layout-shift`), que é a conta do Lighthouse.
 */
import { expect, type Page, type Route } from '@playwright/test'

/** O endereço da foto, nas duas portas e também na prévia. */
const DA_FOTO = /\/noticias\/foto\/[\da-f-]{36}$/

export type DestinoDaFoto = 'chega' | 'falha'

type Caixa = { quem: string; onde: string }

/** O lugar de cada elemento visível, contado do alto da página: a rolagem não muda nada. */
const lerCaixas = (page: Page) =>
  page.evaluate(() => {
    /* As borboletas voam sem parar, com foto ou sem ela, e não empurram nada. */
    const voando = document
      .getAnimations()
      .filter(({ effect }) => effect?.getTiming().iterations === Infinity)
      .flatMap(({ effect }) => (effect as KeyframeEffect).target ?? [])
    return [...document.querySelectorAll('body *')].flatMap((elemento): Caixa[] => {
      if (voando.some((alvo) => alvo.contains(elemento))) return []
      const { x, y, width, height } = elemento.getBoundingClientRect()
      if (width === 0 || height === 0) return []
      /* O texto que fica atrás da foto sai da tela quando ela chega, de propósito. Ele não ocupa lugar. */
      if (
        elemento.matches('span[aria-hidden="true"]') &&
        elemento.parentElement?.querySelector('img')
      )
        return []
      const numeros = [x + scrollX, y + scrollY, width, height].map((valor) => valor.toFixed(2))
      const texto = elemento.textContent?.trim().slice(0, 30) ?? ''
      return [{ quem: `${elemento.tagName.toLowerCase()} "${texto}"`, onde: numeros.join(' ') }]
    })
  })

/** Onde a foto está: a caixa reservada para ela, com a largura e a altura. */
export const lugarDaFoto = (page: Page) => page.locator('main img[src*="/noticias/foto/"]').first()

export type Salto = {
  /** Quantos elementos foram comparados. */
  caixas: number
  /** Os que mudaram de lugar ou de tamanho. */
  mudaram: string[]
  /** A soma do Chromium depois de a foto ser solta. `null` no WebKit, que não a conta. */
  doNavegador: number | null
}

/**
 * Abre o endereço com a foto presa, mede, solta e mede de novo. `semReserva` tira da página, só no navegador, a
 * altura que o CSS guarda para a foto: é a prova de que a régua enxerga o salto.
 */
export async function medirOSalto(
  page: Page,
  endereco: string,
  destino: DestinoDaFoto,
  { semReserva = false } = {}
): Promise<Salto> {
  const presas: Route[] = []
  const prender = (rota: Route) => {
    presas.push(rota)
  }
  await page.route(DA_FOTO, prender)
  try {
    /* A foto presa segura o `load`: por isso só se espera o documento. */
    await page.goto(endereco, { waitUntil: 'domcontentloaded' })
    const foto = lugarDaFoto(page)
    await foto.scrollIntoViewIfNeeded()
    await expect.poll(() => presas.length, { message: 'a foto não foi pedida' }).toBeGreaterThan(0)
    /* No WebKit, as fontes só se dizem prontas depois do `load`, que a foto segura. */
    await page.evaluate(() =>
      Promise.race([
        document.fonts.ready.then(() => undefined),
        new Promise<void>((pronto) => setTimeout(pronto, 1_000)),
      ])
    )
    if (semReserva)
      await foto.evaluate((img: HTMLImageElement) => {
        img.style.height = 'auto'
        const lugar = img.parentElement?.parentElement
        if (lugar) Object.assign(lugar.style, { height: 'auto', aspectRatio: 'auto' })
      })
    /* Tudo parado antes de medir: duas leituras iguais seguidas. */
    let antes = await lerCaixas(page)
    await expect
      .poll(async () => {
        const anterior = JSON.stringify(antes)
        antes = await lerCaixas(page)
        return JSON.stringify(antes) === anterior
      })
      .toBe(true)
    await page.evaluate(() => {
      const janela = window as unknown as { saltos?: number }
      if (!PerformanceObserver.supportedEntryTypes.includes('layout-shift')) return
      janela.saltos = 0
      new PerformanceObserver((lista) => {
        for (const salto of lista.getEntries())
          janela.saltos = (janela.saltos ?? 0) + (salto as unknown as { value: number }).value
      }).observe({ type: 'layout-shift' })
    })

    for (const rota of presas.splice(0))
      if (destino === 'chega') await rota.continue()
      else await rota.abort()
    await expect
      .poll(
        () =>
          foto.evaluate((img: HTMLImageElement) =>
            img.complete ? (img.naturalWidth > 0 ? 'chega' : 'falha') : 'presa'
          ),
        { message: 'o que aconteceu com a foto' }
      )
      .toBe(destino)
    /* A descrição no lugar da foto só aparece um segundo depois. */
    if (destino === 'falha') await esperarADescricao(page)
    await page.evaluate(
      () => new Promise<void>((pronto) => requestAnimationFrame(() => setTimeout(pronto, 100)))
    )

    const depois = await lerCaixas(page)
    const mudaram = antes.flatMap(({ quem, onde }, i) =>
      depois[i]?.onde === onde ? [] : [`${quem}: ${onde} → ${depois[i]?.onde ?? 'sumiu'}`]
    )
    if (depois.length !== antes.length)
      mudaram.push(`${antes.length} elementos antes, e ${depois.length} depois`)
    const doNavegador = await page.evaluate(
      () => (window as unknown as { saltos?: number }).saltos ?? null
    )
    return { caixas: antes.length, mudaram, doNavegador }
  } finally {
    await page.unroute(DA_FOTO, prender)
  }
}

/** Com a foto que não carrega, espera a descrição escrita no lugar dela. */
export async function esperarADescricao(page: Page) {
  const descricao = lugarDaFoto(page).locator('xpath=preceding-sibling::span')
  await expect(descricao).toBeVisible()
  await expect(descricao).not.toBeEmpty()
}

/** Faz toda foto falhar, daqui em diante. Devolve quantas falharam até agora. */
export async function derrubarFotos(page: Page): Promise<() => number> {
  let quantas = 0
  await page.route(DA_FOTO, (rota) => {
    quantas += 1
    return rota.abort()
  })
  return () => quantas
}

/** As faltas de um salto, para o relatório do teste. Sem nada medido, também é falta. */
export function faltasDoSalto(onde: string, { caixas, mudaram, doNavegador }: Salto): string[] {
  const faltas = mudaram.slice(0, 5).map((mudou) => `${onde}: ${mudou}`)
  if (doNavegador !== null && doNavegador > 0)
    faltas.push(`${onde}: o navegador contou um salto de ${doNavegador}`)
  if (caixas === 0) faltas.push(`${onde}: nada foi medido`)
  return faltas
}
