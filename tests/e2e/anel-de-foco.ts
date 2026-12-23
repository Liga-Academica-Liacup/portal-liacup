/*
 * O anel de foco do link do aviso, medido no pixel (preparar-lancamento-2,
 * design.md D1 e D2; specs pagina-inicial e pagina-processo-seletivo).
 *
 * Não é spec: o Playwright só roda arquivos `*.spec.ts`. As duas faixas que têm
 * o link, a do topo de /processo-seletivo e a da inicial, usam a mesma medida.
 *
 * As capturas são da mesma caixa, na mesma posição de rolagem, e o texto fica
 * transparente por propriedade de estilo no elemento (CSSOM), que a política de
 * conteúdo aceita. Nada aqui desliga a política nem injeta <style>.
 *
 *   A. com foco, alcançado por Tab, e o texto transparente
 *   B. sem foco e o texto transparente
 *   C. sem foco
 *
 * Letra é o que muda entre C e B. Anel é o que muda entre B e A, as duas sem
 * texto, e não entre C e uma captura com foco e texto, por dois motivos:
 *
 *   - na inicial, o anel e a letra têm a mesma cor (--color-bg): um traço em
 *     cima do miolo de uma letra não mudaria pixel nenhum, e o cruzamento
 *     sairia menor do que é;
 *   - sem texto nas duas, nenhuma diferença de suavização de letra entra na
 *     conta do anel.
 *
 * A captura B é repetida no fim: se mudar um pixel, a medida não vale.
 */
import { expect } from '@playwright/test'
import type { Locator, Page } from '@playwright/test'
import { ALVO_MINIMO } from './apoio'
import { REF, contraste, hex, nomeDaCor, razao } from './leitura-da-inicial'
import type { Rgb } from './leitura-da-inicial'

/* RP-09: o contorno de foco contra o que está atrás dele. */
const CONTRASTE_MINIMO_DO_ANEL = 3

/* Folga da captura em volta do aviso: o anel passa 4 px do texto, e cabe. */
const FOLGA_DA_CAPTURA = 12

/* A cor que o navegador desenha, camada sobre camada, num pixel de canvas. */
export async function compor(page: Page, camadas: string[]): Promise<Rgb> {
  const cor = await page.evaluate((lista) => {
    const tela = document.createElement('canvas').getContext('2d')
    if (!tela) return 'sem canvas'
    for (const camada of lista) {
      tela.fillStyle = '#010203'
      tela.fillStyle = camada
      if (tela.fillStyle === '#010203') return `cor não lida pelo canvas: ${camada}`
      tela.fillRect(0, 0, 1, 1)
    }
    return Array.from(tela.getImageData(0, 0, 1, 1).data).slice(0, 3)
  }, camadas)
  if (typeof cor === 'string') throw new Error(cor)
  return [cor[0] ?? 0, cor[1] ?? 0, cor[2] ?? 0]
}

/* Tab, do começo da página, até `alvo` ter o foco. null se o Tab não chega. */
export async function tabAte(page: Page, alvo: Locator, limite = 80): Promise<number | null> {
  await page.mouse.move(0, 0)
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur())
  for (let tecla = 1; tecla <= limite; tecla += 1) {
    await page.keyboard.press('Tab')
    if (await alvo.evaluate((elemento) => elemento === document.activeElement)) return tecla
  }
  return null
}

/*
 * O desenho do anel no estilo calculado do link focado: o contorno próprio, que
 * não pode aparecer, e o do ::after, que é contorno ou borda.
 *
 * O ::after só conta se for desenhado: com conteúdo, sem display none, visível,
 * com opacidade e com tamanho. A borda só é anel nos quatro lados: um traço
 * embaixo é sublinhado.
 */
export async function lerDesenhoDoAnel(link: Locator) {
  return link.evaluate((elemento) => {
    const traco = (estilo: string, largura: string, cor: string) => ({
      estilo,
      largura: parseFloat(largura) || 0,
      cor,
      aparece:
        estilo !== 'none' &&
        estilo !== 'hidden' &&
        parseFloat(largura) > 0 &&
        cor !== 'transparent' &&
        !/[,/]\s*0\)$/.test(cor.startsWith('rgb(') ? '' : cor),
    })
    const proprio = getComputedStyle(elemento)
    const depois = getComputedStyle(elemento, '::after')
    const existe =
      depois.content !== 'none' &&
      depois.content !== 'normal' &&
      depois.display !== 'none' &&
      depois.visibility === 'visible' &&
      parseFloat(depois.opacity) > 0 &&
      parseFloat(depois.width) !== 0 &&
      parseFloat(depois.height) !== 0
    const contorno = traco(depois.outlineStyle, depois.outlineWidth, depois.outlineColor)
    const lados = [
      traco(depois.borderTopStyle, depois.borderTopWidth, depois.borderTopColor),
      traco(depois.borderRightStyle, depois.borderRightWidth, depois.borderRightColor),
      traco(depois.borderBottomStyle, depois.borderBottomWidth, depois.borderBottomColor),
      traco(depois.borderLeftStyle, depois.borderLeftWidth, depois.borderLeftColor),
    ] as const
    const borda = { ...lados[0], aparece: lados.every((lado) => lado.aparece) }
    return {
      focoVisivel: elemento.matches(':focus-visible'),
      proprio: traco(proprio.outlineStyle, proprio.outlineWidth, proprio.outlineColor),
      deslocamentoDoProprio: proprio.outlineOffset,
      conteudo: depois.content,
      desenho:
        existe && contorno.aparece
          ? { origem: 'contorno do ::after', ...contorno }
          : existe && borda.aparece
            ? { origem: 'borda do ::after', ...borda }
            : null,
    }
  })
}

/* O que não pode mudar de lugar com o foco: cada linha de texto da faixa, e as caixas. */
const geometriaDe = (secao: Locator) =>
  secao.evaluate((raiz) => {
    const caixas: string[] = []
    const guardar = (nome: string, caixa: DOMRect) =>
      caixas.push(`${nome} ${[caixa.x, caixa.y, caixa.width, caixa.height].join(' ')}`)
    guardar('seção', raiz.getBoundingClientRect())
    const caminho = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT)
    for (let no = caminho.nextNode(); no; no = caminho.nextNode()) {
      const trecho = document.createRange()
      trecho.selectNodeContents(no)
      for (const caixa of Array.from(trecho.getClientRects()))
        guardar(`"${(no.textContent ?? '').slice(0, 20)}"`, caixa)
    }
    return caixas
  })

/* O texto de toda a faixa transparente, sublinhado incluído, ou de volta ao que era. */
const textoTransparente = (secao: Locator, transparente: boolean) =>
  secao.evaluate((raiz, some) => {
    for (const elemento of raiz.querySelectorAll<HTMLElement>('*'))
      for (const propriedade of ['-webkit-text-fill-color', 'text-decoration-color'])
        if (some) elemento.style.setProperty(propriedade, 'transparent', 'important')
        else elemento.style.removeProperty(propriedade)
  }, transparente)

/*
 * Pinta a faixa inteira de novo. Ao esconder o texto, o navegador repinta só a
 * caixa de cada linha, e a suavização que passa da caixa fica na tela: medidos
 * até 49 pixels, contados como anel ou como instáveis. Trocar o fundo e
 * voltar, com um quadro em cada, repinta tudo.
 */
const repintar = (secao: Locator) =>
  secao.evaluate(async (raiz) => {
    const quadro = () => new Promise((pronto) => requestAnimationFrame(pronto))
    const elementos = [raiz as HTMLElement, ...raiz.querySelectorAll<HTMLElement>('div')]
    const comFundo = elementos.filter((elemento) =>
      /^rgb\(/.test(getComputedStyle(elemento).backgroundColor)
    )
    if (comFundo.length === 0) throw new Error('faixa sem fundo opaco para repintar')
    for (const elemento of comFundo) elemento.style.setProperty('background-color', 'black')
    await quadro()
    await quadro()
    for (const elemento of comFundo) elemento.style.removeProperty('background-color')
    await quadro()
    await quadro()
  })

type Caixa = { x: number; y: number; width: number; height: number }

/*
 * As quatro capturas comparadas pixel a pixel, numa página em branco, pelo
 * canvas. Na escala da tela, e não reduzidas: o iPhone desenha 3 pixels por px,
 * e reduzir misturaria o anel com a letra do lado. A caixa do anel volta em px.
 */
async function compararCapturas(
  page: Page,
  capturas: Buffer[],
  textoDoLink: Caixa,
  larguraEmPx: number
) {
  const branca = await page.context().newPage()
  try {
    return await branca.evaluate(
      async ({ imagens, linkEmPx, larguraEmPx }) => {
        const lidas = await Promise.all(
          imagens.map(async (imagem) => {
            const bytes = Uint8Array.from(atob(imagem), (letra) => letra.charCodeAt(0))
            const mapa = await createImageBitmap(new Blob([bytes], { type: 'image/png' }))
            const quadro = document.createElement('canvas')
            quadro.width = mapa.width
            quadro.height = mapa.height
            const tela = quadro.getContext('2d')
            if (!tela) throw new Error('sem canvas')
            tela.drawImage(mapa, 0, 0)
            return tela.getImageData(0, 0, mapa.width, mapa.height)
          })
        )
        const [anelSemTexto, semTexto, semFoco, semTextoDeNovo] = lidas
        if (!anelSemTexto || !semTexto || !semFoco || !semTextoDeNovo)
          throw new Error(`${lidas.length} capturas, e não 4`)
        const { width, height } = semFoco
        const escala = width / larguraEmPx
        const link = {
          x: linkEmPx.x * escala,
          y: linkEmPx.y * escala,
          width: linkEmPx.width * escala,
          height: linkEmPx.height * escala,
        }
        if (lidas.some((lida) => lida.width !== width || lida.height !== height))
          throw new Error('capturas de tamanhos diferentes')
        const cor = (imagem: ImageData, pixel: number) =>
          Array.from(imagem.data.subarray(pixel * 4, pixel * 4 + 3)).join(',')
        const maisComuns = (mapa: Map<string, number>) =>
          [...mapa].sort((uma, outra) => outra[1] - uma[1])

        let letras = 0
        let instaveis = 0
        let emComumNoLink = 0
        let emComumNasVizinhas = 0
        const doAnel: number[] = []
        const coresDoAnel = new Map<string, number>()
        const caixa = { esquerda: width, topo: height, direita: -1, baixo: -1 }
        for (let pixel = 0; pixel < width * height; pixel += 1) {
          const x = pixel % width
          const y = Math.floor(pixel / width)
          const ehLetra = cor(semFoco, pixel) !== cor(semTexto, pixel)
          const ehAnel = cor(semTexto, pixel) !== cor(anelSemTexto, pixel)
          if (cor(semTexto, pixel) !== cor(semTextoDeNovo, pixel)) instaveis += 1
          if (ehLetra) letras += 1
          if (!ehAnel) continue
          doAnel.push(pixel)
          const corDoPixel = cor(anelSemTexto, pixel)
          coresDoAnel.set(corDoPixel, (coresDoAnel.get(corDoPixel) ?? 0) + 1)
          caixa.esquerda = Math.min(caixa.esquerda, x)
          caixa.topo = Math.min(caixa.topo, y)
          caixa.direita = Math.max(caixa.direita, x + 1)
          caixa.baixo = Math.max(caixa.baixo, y + 1)
          if (!ehLetra) continue
          const noLink =
            x + 1 > link.x && x < link.x + link.width && y + 1 > link.y && y < link.y + link.height
          if (noLink) emComumNoLink += 1
          else emComumNasVizinhas += 1
        }
        /* O miolo do traço: a cor que mais se repete. O resto é a suavização da borda dele. */
        const corDoAnel = maisComuns(coresDoAnel)[0]?.[0] ?? null
        const fundos = new Map<string, number>()
        for (const pixel of doAnel) {
          if (cor(anelSemTexto, pixel) !== corDoAnel) continue
          const fundo = cor(semTexto, pixel)
          fundos.set(fundo, (fundos.get(fundo) ?? 0) + 1)
        }
        return {
          pixels: width * height,
          letras,
          anel: doAnel.length,
          emComum: emComumNoLink + emComumNasVizinhas,
          emComumNoLink,
          emComumNasVizinhas,
          instaveis,
          escala,
          caixa: {
            esquerda: caixa.esquerda / escala,
            topo: caixa.topo / escala,
            direita: caixa.direita / escala,
            baixo: caixa.baixo / escala,
          },
          corDoAnel: corDoAnel?.split(',').map(Number) ?? null,
          fundos: maisComuns(fundos).map(([fundo, quantos]) => ({
            cor: fundo.split(',').map(Number),
            quantos,
          })),
        }
      },
      {
        imagens: capturas.map((captura) => captura.toString('base64')),
        linkEmPx: textoDoLink,
        larguraEmPx,
      }
    )
  } finally {
    await branca.close()
  }
}

const comoRgb = (cor: number[]): Rgb => [cor[0] ?? 0, cor[1] ?? 0, cor[2] ?? 0]
const px = (valor: number) => String(Math.round(valor * 100) / 100).replace('.', ',')

/*
 * Como o link recebe o foco. 'Tab' é a regra, e o que o Chromium mede. 'focus()'
 * é só para o WebKit: nele, nem Tab nem Option+Tab param em link (medido em
 * 18/12/2026, no WebKit do Playwright, em 390 e 1280 px: os dois passam só por
 * botão e summary). O foco pelo focus() também dá :focus-visible, e isso é
 * conferido.
 */
export type ModoDoFoco = 'Tab' | 'focus()'

/*
 * O foco no link, o aviso no meio da janela, e as caixas medidas. null
 * se o Tab não chega ao link.
 */
async function focarEPreparar(page: Page, link: Locator, modo: ModoDoFoco = 'Tab') {
  await expect(link, 'o link do aviso na faixa').toHaveCount(1)
  await page.evaluate(() => document.fonts.ready)

  let foco = 'pelo focus(), sem tecla'
  if (modo === 'Tab') {
    const teclas = await tabAte(page, link)
    if (teclas === null) return null
    foco = `na tecla ${teclas}`
  } else await link.focus()
  /* O Tab rola a página o mínimo: daqui em diante, o link no meio, e a rolagem parada. */
  await link.evaluate((elemento) =>
    elemento.scrollIntoView({ block: 'center', behavior: 'instant' })
  )
  const lido = await link.evaluate((elemento) => {
    const medidas = (caixa: DOMRect | undefined) => ({
      x: caixa?.x ?? 0,
      y: caixa?.y ?? 0,
      width: caixa?.width ?? 0,
      height: caixa?.height ?? 0,
    })
    const trecho = document.createRange()
    trecho.selectNodeContents(elemento)
    let superficie: Element | null = elemento.parentElement
    while (superficie && !/^rgb\(/.test(getComputedStyle(superficie).backgroundColor))
      superficie = superficie.parentElement
    const circulo = superficie?.querySelector(':scope > [aria-hidden="true"]')
    return {
      link: medidas(elemento.getBoundingClientRect()),
      paragrafo: medidas(elemento.closest('p')?.getBoundingClientRect()),
      texto: medidas(trecho.getBoundingClientRect()),
      superficie: superficie ? getComputedStyle(superficie).backgroundColor : '',
      circulo: circulo ? getComputedStyle(circulo).backgroundColor : '',
      janela: { largura: document.documentElement.clientWidth, altura: window.innerHeight },
    }
  })
  const esquerda = Math.max(
    0,
    Math.floor(Math.min(lido.link.x, lido.paragrafo.x)) - FOLGA_DA_CAPTURA
  )
  const topo = Math.floor(Math.min(lido.link.y, lido.paragrafo.y)) - FOLGA_DA_CAPTURA
  const direita = Math.min(
    lido.janela.largura,
    Math.ceil(Math.max(lido.link.x + lido.link.width, lido.paragrafo.x + lido.paragrafo.width)) +
      FOLGA_DA_CAPTURA
  )
  const baixo =
    Math.ceil(Math.max(lido.link.y + lido.link.height, lido.paragrafo.y + lido.paragrafo.height)) +
    FOLGA_DA_CAPTURA
  if (topo < 0 || baixo > lido.janela.altura) throw new Error('o aviso não cabe inteiro na janela')
  const clip = { x: esquerda, y: topo, width: direita - esquerda, height: baixo - topo }

  return { ...lido, foco, clip }
}

/*
 * Mede o anel do `link` dentro da `secao`, com a página recém-aberta. Devolve o
 * registro para imprimir e os defeitos, e não faz `expect` do resultado: quem
 * chama imprime antes de reprovar, para a contagem aparecer também no vermelho.
 * `semCirculo` é da frase sem eventos da inicial, que não tem o círculo da faixa.
 */
export async function medirAnelDoLink(
  page: Page,
  secao: Locator,
  link: Locator,
  modo: ModoDoFoco = 'Tab',
  { semCirculo = false, tokenDoAnel = REF.faixa.tokenDoAnel } = {}
): Promise<{ registro: string; falhas: string[] }> {
  const falhas: string[] = []
  const lido = await focarEPreparar(page, link, modo)
  if (!lido) return { registro: 'o Tab não chega ao link', falhas: ['o Tab não chega'] }
  if (!lido.superficie || (!lido.circulo && !semCirculo))
    throw new Error('faixa sem o fundo opaco ou sem o círculo')
  const { clip, foco } = lido
  const focado = await link.evaluate((elemento) => elemento.matches(':focus-visible'))
  if (!focado) falhas.push('focado, sem :focus-visible')

  const rolagens: number[] = []
  const capturar = async () => {
    await repintar(secao)
    rolagens.push(await page.evaluate(() => window.scrollY))
    return page.screenshot({ clip, animations: 'disabled', caret: 'initial', scale: 'device' })
  }
  const geometriaComFoco = await geometriaDe(secao)
  await textoTransparente(secao, true)
  const anelSemTexto = await capturar()
  await link.evaluate((elemento) => (elemento as HTMLElement).blur())
  const semTexto = await capturar()
  await textoTransparente(secao, false)
  const semFoco = await capturar()
  await textoTransparente(secao, true)
  const semTextoDeNovo = await capturar()
  await textoTransparente(secao, false)
  const geometriaSemFoco = await geometriaDe(secao)

  const textoDoLink = { ...lido.texto, x: lido.texto.x - clip.x, y: lido.texto.y - clip.y }
  const pixels = await compararCapturas(
    page,
    [anelSemTexto, semTexto, semFoco, semTextoDeNovo],
    textoDoLink,
    clip.width
  )

  /* A medida vale: capturas paradas, e os dois conjuntos com pixel. */
  if (new Set(rolagens).size !== 1)
    falhas.push(`a página rolou entre as capturas: ${rolagens.join(', ')}`)
  if (pixels.instaveis > 0)
    falhas.push(
      `duas capturas sem foco e sem texto diferem em ${pixels.instaveis} pixels: medida instável`
    )
  if (pixels.letras === 0) falhas.push('nenhum pixel de letra medido')
  if (pixels.anel === 0) falhas.push('nenhum pixel de anel: o foco não desenha nada')

  if (pixels.emComum > 0)
    falhas.push(
      `o anel cruza letra em ${pixels.emComum} pixels (${pixels.emComumNoLink} no texto do link, ${pixels.emComumNasVizinhas} em volta)`
    )
  /* O anel contorna o texto do link inteiro, e não um pedaço dele. */
  const contorna =
    pixels.caixa.esquerda <= textoDoLink.x &&
    pixels.caixa.direita >= textoDoLink.x + textoDoLink.width &&
    pixels.caixa.topo <= textoDoLink.y &&
    pixels.caixa.baixo >= textoDoLink.y + textoDoLink.height
  if (pixels.anel > 0 && !contorna) falhas.push('o anel não contorna o texto inteiro do link')

  /* A cor e o contraste. */
  const corCerta = await compor(page, [
    await page.evaluate(
      (nome) => getComputedStyle(document.documentElement).getPropertyValue(nome).trim(),
      tokenDoAnel
    ),
  ])
  const superficie = await compor(page, [lido.superficie])
  const circulo = await compor(page, [lido.superficie, lido.circulo || lido.superficie])
  let contrastes = 'não medidos, sem anel'
  if (pixels.corDoAnel) {
    const corDoAnel = comoRgb(pixels.corDoAnel)
    const nome = nomeDaCor(corDoAnel, tokenDoAnel)
    if (hex(corDoAnel) !== hex(corCerta))
      falhas.push(`o anel é ${nome}, e não ${tokenDoAnel} ${hex(corCerta)}`)
    const contra = [
      { onde: 'a superfície', cor: superficie },
      { onde: 'o círculo', cor: circulo },
      ...pixels.fundos.map((fundo) => ({
        onde: `o fundo de ${fundo.quantos} pixels do anel`,
        cor: comoRgb(fundo.cor),
      })),
    ].map((par) => ({ ...par, valor: contraste(corDoAnel, par.cor) }))
    for (const par of contra)
      if (par.valor < CONTRASTE_MINIMO_DO_ANEL)
        falhas.push(
          `anel ${nome} contra ${par.onde} ${nomeDaCor(par.cor)}: ${razao(par.valor)}, abaixo de 3:1`
        )
    const pior = Math.min(...contra.slice(2).map((par) => par.valor))
    const noCirculo = pixels.fundos.find((fundo) => hex(comoRgb(fundo.cor)) === hex(circulo))
    contrastes =
      `${nome} contra a superfície ${nomeDaCor(superficie)} ${razao(contra[0]?.valor ?? 0)}` +
      ` e contra o círculo ${nomeDaCor(circulo)} ${razao(contra[1]?.valor ?? 0)} (mín. 3:1)` +
      ` · no pixel, o pior é ${razao(pior)}, com ${noCirculo?.quantos ?? 0} pixels do anel sobre o círculo`
  }

  if (lido.link.width < ALVO_MINIMO || lido.link.height < ALVO_MINIMO)
    falhas.push(
      `alvo de ${px(lido.link.width)} × ${px(lido.link.height)} px, abaixo de ${ALVO_MINIMO}`
    )
  const moveram = geometriaSemFoco.filter((caixa, indice) => caixa !== geometriaComFoco[indice])
  if (moveram.length > 0 || geometriaSemFoco.length !== geometriaComFoco.length)
    falhas.push(`o foco move o texto em volta: ${moveram.join(' · ')}`)

  return {
    falhas,
    registro:
      `pixels do anel: ${pixels.anel} · de letra: ${pixels.letras} · em comum: ${pixels.emComum}` +
      ` (${pixels.emComumNoLink} no texto do link, ${pixels.emComumNasVizinhas} em volta)` +
      ` · comparados: ${pixels.pixels} (${pixels.escala} por px) · instáveis: ${pixels.instaveis}\n  ` +
      `anel ${px(pixels.caixa.direita - pixels.caixa.esquerda)} × ${px(pixels.caixa.baixo - pixels.caixa.topo)} px` +
      ` em volta do texto de ${px(textoDoLink.width)} × ${px(textoDoLink.height)} px` +
      ` · alvo ${px(lido.link.width)} × ${px(lido.link.height)} px` +
      ` · caixas conferidas paradas: ${geometriaSemFoco.length - moveram.length} de ${geometriaSemFoco.length}` +
      ` · foco ${foco}\n  contraste: ${contrastes}`,
  }
}

/*
 * O anel no modo de cores forçadas do sistema (D1), que troca as cores e apaga
 * toda sombra: um anel só, o do ::after. O contorno próprio do link precisa ser
 * none, e não só transparente, porque nesse modo a cor dele é trocada e um
 * contorno transparente volta a aparecer, com os 44 px de altura.
 *
 * O texto não pode ficar transparente aqui, porque a cor dele também é forçada.
 * O anel é o que muda com o foco, e a letra aparece como fundo diferente da
 * superfície debaixo do traço.
 */
export async function medirAnelEmCoresForcadas(
  page: Page,
  link: Locator
): Promise<{ registro: string; falhas: string[] }> {
  const falhas: string[] = []
  if (!(await page.evaluate(() => matchMedia('(forced-colors: active)').matches)))
    throw new Error('o modo de cores forçadas não está ligado')
  const lido = await focarEPreparar(page, link)
  if (!lido) return { registro: 'o Tab não chega ao link', falhas: ['o Tab não chega'] }

  const desenho = await lerDesenhoDoAnel(link)
  if (!desenho.focoVisivel) falhas.push('focado, sem :focus-visible')
  if (desenho.proprio.estilo !== 'none')
    falhas.push(
      `o contorno do próprio link é ${desenho.proprio.estilo} ${desenho.proprio.largura} px ${desenho.proprio.cor}, e não none`
    )
  if (!desenho.desenho) falhas.push('o ::after não desenha anel, nem contorno nem borda')

  const capturar = () =>
    page.screenshot({ clip: lido.clip, animations: 'disabled', caret: 'initial', scale: 'device' })
  const comFoco = await capturar()
  await link.evaluate((elemento) => (elemento as HTMLElement).blur())
  const semFoco = await capturar()
  const semFocoDeNovo = await capturar()
  const texto = { ...lido.texto, x: lido.texto.x - lido.clip.x, y: lido.texto.y - lido.clip.y }
  const pixels = await compararCapturas(
    page,
    [comFoco, semFoco, semFoco, semFocoDeNovo],
    texto,
    lido.clip.width
  )

  if (pixels.instaveis > 0)
    falhas.push(`duas capturas sem foco diferem em ${pixels.instaveis} pixels: medida instável`)
  if (pixels.anel === 0) falhas.push('nenhum pixel de anel: o foco não desenha nada')
  const altura = pixels.caixa.baixo - pixels.caixa.topo
  if (pixels.anel > 0 && altura >= ALVO_MINIMO)
    falhas.push(`o desenho do foco tem ${altura} px de altura, a do alvo, e não a da linha`)

  let contrastes = 'não medido, sem anel'
  const fundo = pixels.fundos[0]
  if (pixels.corDoAnel && fundo) {
    const corDoAnel = comoRgb(pixels.corDoAnel)
    const valor = contraste(corDoAnel, comoRgb(fundo.cor))
    if (valor < CONTRASTE_MINIMO_DO_ANEL)
      falhas.push(
        `anel ${hex(corDoAnel)} contra ${hex(comoRgb(fundo.cor))}: ${razao(valor)}, abaixo de 3:1`
      )
    const sobreOutraCor = pixels.fundos.slice(1).reduce((soma, outro) => soma + outro.quantos, 0)
    if (sobreOutraCor > 0)
      falhas.push(`${sobreOutraCor} pixels do anel sobre letra ou outra cor que não a superfície`)
    contrastes =
      `${hex(corDoAnel)} contra ${hex(comoRgb(fundo.cor))} ${razao(valor)} (mín. 3:1)` +
      ` · pixels do traço sobre outra cor: ${sobreOutraCor}`
  }
  return {
    falhas,
    registro:
      `pixels do anel: ${pixels.anel} · anel ${px(pixels.caixa.direita - pixels.caixa.esquerda)} × ${px(altura)} px` +
      ` · instáveis: ${pixels.instaveis} · contorno próprio: ${desenho.proprio.estilo}` +
      ` · desenho: ${desenho.desenho ? `${desenho.desenho.origem}, ${desenho.desenho.largura} px` : 'nenhum'}` +
      ` · contraste: ${contrastes}`,
  }
}
