/*
 * A cor que a tela mostra, lida de uma captura (change inicio-com-agenda-e-noticias, tarefa
 * 3.7): os pares novos dos painéis têm fundo translúcido sobre outro fundo, e aqui se mede o que
 * foi desenhado, e não a conta do estilo. Não é spec.
 */
import type { Locator, Page } from '@playwright/test'
import type { Rgb } from './leitura-da-inicial'
import { contraste } from './leitura-da-inicial'

type Caixa = { x: number; y: number; width: number; height: number }

/** As cores da caixa, da mais comum à mais rara, e as da coluna do meio, de cima para baixo. */
async function lerPixels(page: Page, { x, y, width, height }: Caixa) {
  const clip = {
    x: Math.floor(x),
    y: Math.floor(y),
    width: Math.max(1, Math.ceil(width)),
    height: Math.max(1, Math.ceil(height)),
  }
  const captura = await page.screenshot({ clip })
  const branca = await page.context().newPage()
  try {
    const lido = await branca.evaluate(async (imagem) => {
      const bytes = Uint8Array.from(atob(imagem), (letra) => letra.charCodeAt(0))
      const mapa = await createImageBitmap(new Blob([bytes], { type: 'image/png' }))
      const quadro = document.createElement('canvas')
      quadro.width = mapa.width
      quadro.height = mapa.height
      const tela = quadro.getContext('2d')
      if (!tela) throw new Error('sem canvas')
      tela.drawImage(mapa, 0, 0)
      const { data } = tela.getImageData(0, 0, mapa.width, mapa.height)
      const cor = (pixel: number) =>
        Array.from(data.subarray(pixel * 4, pixel * 4 + 3)) as [number, number, number]
      const quantas = new Map<string, number>()
      for (let pixel = 0; pixel < mapa.width * mapa.height; pixel += 1) {
        const chave = cor(pixel).join()
        quantas.set(chave, (quantas.get(chave) ?? 0) + 1)
      }
      const meio = Math.floor(mapa.width / 2)
      return {
        cores: [...quantas]
          .sort((a, b) => b[1] - a[1])
          .map(([chave]) => chave.split(',').map(Number) as [number, number, number]),
        coluna: Array.from({ length: mapa.height }, (_, linha) => cor(linha * mapa.width + meio)),
      }
    }, captura.toString('base64'))
    return { ...lido, topo: clip.y }
  } finally {
    await branca.close()
  }
}

const maisContrastante = (cores: readonly Rgb[], fundo: Rgb): Rgb =>
  cores.reduce((a, b) => (contraste(b, fundo) > contraste(a, fundo) ? b : a), fundo)

/**
 * A letra e o fundo do primeiro texto do elemento. O fundo é a cor mais comum; a letra, a que
 * mais se afasta dele: com a suavização, nunca mais contraste do que a cor cheia dá.
 */
export async function corDoTexto(page: Page, alvo: Locator) {
  const caixa = await alvo.evaluate((elemento) => {
    const caminho = document.createTreeWalker(elemento, NodeFilter.SHOW_TEXT)
    let no = caminho.nextNode()
    while (no && !no.textContent?.trim()) no = caminho.nextNode()
    if (!no) throw new Error('elemento sem texto')
    const trecho = document.createRange()
    trecho.selectNodeContents(no)
    const { x, y, width, height } = trecho.getBoundingClientRect()
    return { x, y, width, height }
  })
  const { cores } = await lerPixels(page, caixa)
  const fundo = cores[0]
  if (!fundo) throw new Error('captura sem pixels')
  return { letra: maisContrastante(cores, fundo), fundo }
}

/* O anel fica de 2 a 4 px fora do botão, e a borda, no primeiro pixel dele. */
const FORA = 10
const ANEL_ATE = 1

/** No meio da beira de cima do botão: o fundo de fora, o anel e a borda. */
export async function coresDaBeira(page: Page, botao: Locator) {
  const caixa = await botao.boundingBox()
  if (!caixa) throw new Error('botão sem caixa')
  const { coluna, topo } = await lerPixels(page, {
    x: caixa.x,
    y: caixa.y - FORA,
    width: caixa.width,
    height: FORA + 8,
  })
  const beira = Math.round(caixa.y) - topo
  const fora = coluna[0]
  if (!fora || coluna.length < beira + 2) throw new Error('captura menor que a beira do botão')
  return {
    fora,
    anel: maisContrastante(coluna.slice(0, beira - ANEL_ATE), fora),
    borda: maisContrastante(coluna.slice(beira, beira + 2), fora),
  }
}
