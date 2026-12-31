/*
 * O QUE SE MEDE EM CADA TELA DO PAINEL (change entrar-no-painel, 4.2). Não é teste.
 *
 * Os limiares são os das páginas públicas, dos mesmos arquivos. Toda medida soma quanto mediu.
 */
import AxeBuilder from '@axe-core/playwright'
import { expect, type Locator, type Page } from '@playwright/test'
import { ALVO_MINIMO, FONTE_MINIMA_DE_CAMPO, TAGS_DO_AXE } from '../e2e/apoio'
import { esperarAssentar, medir } from '../e2e/refluxo'

/** As sete larguras, 320 px, e a janela de 1280 com o zoom de 200%, que é a de 640 × 450. */
export const JANELAS = [
  ...[360, 390, 430, 480, 768, 1024, 1280].map((width) => ({ width, height: 900 })),
  { width: 320, height: 900 },
  { width: 640, height: 450 },
]

/** RP-09: o contorno de foco contra o que está atrás dele. */
const CONTRASTE_DO_FOCO = 3
const CLICAVEIS =
  'a[href], button, input:not([type="hidden"]), select, textarea, summary, [tabindex]:not([tabindex="-1"])'

/**
 * QUEM A PESSOA VÊ NO LUGAR DE UM CONTROLE (Emenda 1 da imagem-das-noticias). O campo de arquivo recebe o foco e fica
 * transparente: quem se vê, recebe o ponteiro e mostra o anel é o rótulo dele. Ler o anel no campo daria um verde
 * falso, porque ele o tem, e ninguém o vê. Todo outro controle é ele mesmo, e o campo de arquivo à vista também.
 */
export async function quemSeVe(controle: Locator): Promise<Locator> {
  const transparente = await controle.evaluate(
    (elemento) => elemento.matches('[type="file"]') && getComputedStyle(elemento).opacity === '0'
  )
  if (!transparente) return controle
  const rotulo = controle.page().locator(`label[for="${await controle.getAttribute('id')}"]`)
  await expect(rotulo, 'o rótulo do campo transparente').toHaveCount(1)
  await expect(rotulo).toBeVisible()
  return rotulo
}

export class Medicao {
  readonly falhas: string[] = []
  readonly estados: string[] = []
  readonly #soma = {
    regras: 0,
    textos: 0,
    pares: 0,
    alvos: 0,
    campos: 0,
    focos: 0,
    linksSemTecla: 0,
  }
  #menorAlvo = Infinity

  constructor(
    private readonly page: Page,
    private readonly onde: string
  ) {}

  /**
   * Rolagem, texto cortado, sobreposição, axe, alvos e fonte dos campos. `noSite` são os pares que já
   * se cruzam na mesma página do site: só eles não falham aqui. `escopo` é onde se procura texto cortado e
   * sobreposto: com o menu do celular aberto, ele cobre a página de propósito.
   */
  async tela(estado: string, noSite: readonly string[] = [], escopo = 'body') {
    const falhou = (oQue: string) => this.falhas.push(`${this.onde}, ${estado}: ${oQue}`)
    await esperarAssentar(this.page)
    /* Na troca de página, o título pode chegar depois da tela. Sem título, a medida fica vermelha. */
    await expect(this.page, `${this.onde}, ${estado}: o título da página`).toHaveTitle(/\S/)
    const medida = await medir(this.page, escopo)
    if (medida.scrollWidth > medida.clientWidth)
      falhou(
        `rolagem horizontal, ${medida.scrollWidth} em ${medida.clientWidth} px, por ${medida.passamDaJanela.join(' | ')}`
      )
    for (const corte of medida.cortes) falhou(`texto cortado: ${corte}`)
    for (const { par, descricao } of medida.sobreposicoes)
      if (!noSite.includes(par)) falhou(`sobreposição: ${descricao}`)

    const { violations, passes } = await new AxeBuilder({ page: this.page })
      .withTags(TAGS_DO_AXE)
      .analyze()
    for (const { id, nodes } of violations)
      falhou(`axe ${id} em ${nodes.map(({ target }) => target.join(' ')).join(', ')}`)

    for (const alvo of await this.page.locator(CLICAVEIS).filter({ visible: true }).all()) {
      const { nome, largura, altura, fonte } = await alvo.evaluate((elemento) => {
        /* Do campo de arquivo transparente, também o rótulo, que é quem recebe o toque: vale o menor. */
        const caixas = [elemento]
        if (elemento.matches('[type="file"]') && getComputedStyle(elemento).opacity === '0')
          caixas.push(...((elemento as HTMLInputElement).labels ?? []))
        const medidas = caixas.map((caixa) => caixa.getBoundingClientRect())
        return {
          nome: elemento.getAttribute('name') ?? elemento.textContent ?? '',
          largura: Math.min(...medidas.map(({ width }) => width)),
          altura: Math.min(...medidas.map(({ height }) => height)),
          fonte: elemento.matches('input, select, textarea')
            ? parseFloat(getComputedStyle(elemento).fontSize)
            : null,
        }
      })
      this.#soma.alvos += 1
      this.#menorAlvo = Math.min(this.#menorAlvo, largura, altura)
      if (largura < ALVO_MINIMO || altura < ALVO_MINIMO)
        falhou(`alvo "${nome}" de ${largura} × ${altura} px`)
      if (fonte === null) continue
      this.#soma.campos += 1
      if (fonte < FONTE_MINIMA_DE_CAMPO) falhou(`campo "${nome}" com fonte de ${fonte} px`)
    }
    this.#soma.regras += passes.length
    this.#soma.textos += medida.textos
    this.#soma.pares += medida.pares
    this.estados.push(estado)
    if (medida.textos === 0 || passes.length === 0) falhou('nada foi medido')
  }

  /**
   * Só pelo Tab: chega a todo clicável, na ordem, com contorno que se vê e que o ponteiro não dá. No menu
   * aberto do celular, `escopo`, o Tab dá a volta: parte-se do último controle dele. No WebKit do
   * Playwright nenhuma tecla para em link (tests/e2e/anel-de-foco.ts): nele, o link recebe o foco por `focus()`, os
   * outros controles pelo Tab, e o registro conta os dois.
   */
  async foco(estado: string, escopo?: string) {
    const falhou = (oQue: string) => this.falhas.push(`${this.onde}, ${estado}: ${oQue}`)
    const onde = escopo ? this.page.locator(escopo) : this.page
    const alvos = await onde.locator(CLICAVEIS).filter({ visible: true }).all()
    if (alvos.length === 0) return falhou('nenhum alvo para o Tab')
    await this.page.mouse.move(0, 0)
    /* Só tirar o foco não basta: o Tab seguiria de onde ele estava. */
    await this.page.evaluate(() => {
      document.body.tabIndex = -1
      document.body.focus()
      document.body.removeAttribute('tabindex')
    })
    if (escopo) await alvos.at(-1)?.focus()
    const noWebKit = this.page.context().browser()?.browserType().name() === 'webkit'
    for (const [i, alvo] of alvos.entries()) {
      const semTecla = noWebKit && (await alvo.evaluate((elemento) => elemento.matches('a')))
      if (semTecla) {
        await alvo.focus()
        this.#soma.linksSemTecla += 1
      } else await this.page.keyboard.press('Tab')
      /* O campo de data tem uma parada para o dia, o mês, o ano e o calendário; o de hora, para a hora, os minutos,
         a metade do dia e o relógio. */
      const anterior = alvos[i - 1]
      for (let parada = 0; anterior && parada < 4; parada += 1) {
        const naData = await anterior.evaluate(
          (elemento) =>
            elemento.matches('[type="date"], [type="time"]') && elemento === document.activeElement
        )
        if (!naData) break
        await this.page.keyboard.press('Tab')
      }
      const nome = (await alvo.getAttribute('name')) ?? (await alvo.textContent())
      if (!(await alvo.evaluate((elemento) => elemento === document.activeElement))) {
        falhou(`o Tab ${i + 1} não chegou a "${nome}"`)
        return
      }
      const comFoco = await contorno(await quemSeVe(alvo))
      this.#soma.focos += 1
      if (!comFoco.desenhado) falhou(`"${nome}" com foco não tem contorno`)
      if (comFoco.contraste < CONTRASTE_DO_FOCO)
        falhou(`o contorno de "${nome}" tem contraste ${comFoco.contraste.toFixed(2)}:1`)
    }
    await this.page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur())
    for (const alvo of alvos) {
      const visto = await quemSeVe(alvo)
      await visto.hover()
      if ((await contorno(visto)).desenhado)
        falhou(`"${await visto.textContent()}" com o ponteiro tem o contorno do foco`)
    }
    await this.page.mouse.move(0, 0)
  }

  registro() {
    const { regras, textos, pares, alvos, campos, focos, linksSemTecla } = this.#soma
    return (
      `${this.onde}: estados ${this.estados.length} (${this.estados.join(', ')}) · ` +
      `regras do axe ${regras} · textos ${textos} · pares ${pares} · alvos ${alvos}, o menor lado ` +
      `${Math.round(this.#menorAlvo * 10) / 10} px · campos ${campos} · focos ${focos}` +
      `${linksSemTecla > 0 ? `, ${linksSemTecla} deles links, sem o Tab` : ''} · ` +
      `falhas ${this.falhas.length}`
    )
  }
}

/**
 * O contorno do elemento e o contraste dele com o fundo de trás, que é o do elemento de fora.
 *
 * NO CARTÃO DA NOTÍCIA, o link é o título, e o contorno é da camada dele (`::after`), em volta do cartão
 * inteiro: atrás dele está quem contém o cartão. É o que a confirmação mostra (change publicar-noticias).
 */
export function contorno(alvo: Locator) {
  return alvo.evaluate((elemento) => {
    const tela = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
    if (!tela) throw new Error('sem canvas para ler a cor')
    /* O navegador compõe cada cor sobre a anterior, em qualquer notação. */
    const luz = (camadas: string[]) => {
      for (const camada of camadas) {
        tela.fillStyle = camada
        tela.fillRect(0, 0, 1, 1)
      }
      const [r = 0, g = 0, b = 0] = Array.from(tela.getImageData(0, 0, 1, 1).data, (valor) => {
        const v = valor / 255
        return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
      })
      return 0.2126 * r + 0.7152 * g + 0.0722 * b
    }
    const proprio = getComputedStyle(elemento)
    const daCamada = getComputedStyle(elemento, '::after')
    const naCamada =
      proprio.outlineStyle === 'none' &&
      daCamada.outlineStyle !== 'none' &&
      daCamada.position === 'absolute'
    const { outlineStyle, outlineWidth, outlineColor } = naCamada ? daCamada : proprio
    const contornado = naCamada ? (elemento as HTMLElement).offsetParent : elemento
    const fundos: string[] = []
    for (let no = contornado?.parentElement; no; no = no.parentElement)
      fundos.unshift(getComputedStyle(no).backgroundColor)
    const [a, b] = [luz(['white', ...fundos]), luz(['white', ...fundos, outlineColor])]
    return {
      desenhado: outlineStyle !== 'none' && parseFloat(outlineWidth) >= 2,
      contraste: (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05),
    }
  })
}

/** O contraste mínimo do texto e do ícone que diz algo (RP-09). */
export const CONTRASTE_MINIMO = 4.5

/** A cor do texto, ou do traço, de um elemento, a da superfície atrás dele e o contraste entre elas. */
export function cores(alvo: Locator) {
  return alvo.evaluate((elemento) => {
    const tela = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
    if (!tela) throw new Error('sem canvas para ler a cor')
    /* O navegador compõe cada cor sobre a anterior, em qualquer notação. */
    const compor = (camadas: string[]) => {
      for (const camada of camadas) {
        tela.fillStyle = camada
        tela.fillRect(0, 0, 1, 1)
      }
      return Array.from(tela.getImageData(0, 0, 1, 1).data).slice(0, 3)
    }
    const luz = (rgb: number[]) => {
      const [r = 0, g = 0, b = 0] = rgb.map((valor) => {
        const v = valor / 255
        return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
      })
      return 0.2126 * r + 0.7152 * g + 0.0722 * b
    }
    const emHexadecimal = (rgb: number[]) =>
      `#${rgb.map((valor) => valor.toString(16).padStart(2, '0')).join('')}`
    const fundos: string[] = []
    for (let no: Element | null = elemento; no; no = no.parentElement)
      fundos.unshift(getComputedStyle(no).backgroundColor)
    const superficie = compor(['white', ...fundos])
    const cor = compor(['white', ...fundos, getComputedStyle(elemento).color])
    const [a, b] = [luz(superficie), luz(cor)]
    return {
      cor: emHexadecimal(cor),
      superficie: emHexadecimal(superficie),
      contraste: (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05),
    }
  })
}

/**
 * Com a dica à vista: em quantos textos e em quantos outros controles ela encosta, de quantos, e se ela
 * aparece inteira: dentro da janela, e sem nada por cima nem uma caixa que a corte (change
 * publicar-noticias, 4.2).
 */
export function dicaSobreOVizinho(link: Locator) {
  return link.evaluate((elemento, clicaveis) => {
    const balao = elemento.nextElementSibling?.firstElementChild
    if (!balao) throw new Error('o ícone não tem dica')
    balao.scrollIntoView({ block: 'nearest' })
    const dica = balao.getBoundingClientRect()
    const textos = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
    const cobertos: string[] = []
    let lidos = 0
    for (let no = textos.nextNode(); no; no = textos.nextNode()) {
      const dono = no.parentElement
      if (!no.textContent?.trim() || !dono || balao.contains(dono)) continue
      if (!dono.checkVisibility({ visibilityProperty: true, opacityProperty: true })) continue
      const trecho = document.createRange()
      trecho.selectNodeContents(no)
      for (const { left, right, top, bottom, width, height } of trecho.getClientRects()) {
        if (width <= 1 || height <= 1) continue
        lidos += 1
        if (left < dica.right && right > dica.left && top < dica.bottom && bottom > dica.top)
          cobertos.push(no.textContent.trim().slice(0, 40))
      }
    }
    let controles = 0
    for (const outro of document.querySelectorAll(clicaveis)) {
      if (outro === elemento) continue
      if (!outro.checkVisibility({ visibilityProperty: true, opacityProperty: true })) continue
      const { left, right, top, bottom, width } = outro.getBoundingClientRect()
      if (width <= 1) continue
      controles += 1
      if (left < dica.right && right > dica.left && top < dica.bottom && bottom > dica.top)
        cobertos.push(`o controle "${outro.getAttribute('aria-label') ?? outro.textContent}"`)
    }
    const meio = (dica.top + dica.bottom) / 2
    const inteira = [dica.left + 2, (dica.left + dica.right) / 2, dica.right - 2].every(
      (x) => document.elementFromPoint(x, meio) === balao
    )
    return {
      visivel: getComputedStyle(balao).visibility === 'visible' && dica.width > 0,
      cabe: dica.left >= 0 && dica.right <= document.documentElement.clientWidth,
      inteira,
      lidos,
      controles,
      cobertos,
    }
  }, CLICAVEIS)
}
