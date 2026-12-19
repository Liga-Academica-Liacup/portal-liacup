/*
 * Apoio do detector de violação da política de conteúdo (preparar-lancamento,
 * design.md D3; spec cabecalhos-de-seguranca, "As páginas funcionam dentro da
 * própria política").
 *
 * Não é spec: o Playwright só roda arquivos `*.spec.ts`.
 *
 * O detector escuta duas coisas, porque cada motor conta de um jeito:
 *   - o evento `securitypolicyviolation`, que o navegador dispara no documento
 *     a cada coisa barrada pela política. O ouvinte é posto pelo
 *     `addInitScript`, antes de qualquer script da página, e guarda cada
 *     violação numa lista da janela;
 *   - o console, onde o Chromium e o WebKit escrevem "Refused to ..." ou
 *     "Content Security Policy" ao barrar.
 *
 * PROIBIDA a opção do contexto do Playwright que desliga a política
 * (design.md D3): ela esconderia exatamente o que se mede. O axe e as
 * medições rodam pelo `page.evaluate` do Playwright, que fala com o motor por
 * fora da página e não depende de a política liberar script.
 */
import type { ConsoleMessage, Page } from '@playwright/test'
import { expect } from '@playwright/test'

type JanelaComDetector = { __violacoesDaPolitica?: string[] }

const TEXTO_DE_VIOLACAO_NO_CONSOLE = /content security policy|content-security-policy|refused to/i

export type Detector = {
  /** As violações desde a última leitura (evento e console), e zera o console. */
  ler: () => Promise<{ eventos: string[]; console: string[] }>
}

/* Instala o detector antes de qualquer navegação da página. */
export async function instalarDetector(page: Page): Promise<Detector> {
  await page.addInitScript(() => {
    const janela = window as unknown as JanelaComDetector
    janela.__violacoesDaPolitica = []
    document.addEventListener('securitypolicyviolation', (evento) => {
      const amostra = evento.sample ? ` "${evento.sample.slice(0, 60)}"` : ''
      janela.__violacoesDaPolitica?.push(
        `${evento.effectiveDirective} barrou ${evento.blockedURI || '(embutido)'}${amostra}`
      )
    })
  })

  let doConsole: string[] = []
  page.on('console', (mensagem: ConsoleMessage) => {
    if (TEXTO_DE_VIOLACAO_NO_CONSOLE.test(mensagem.text())) {
      doConsole.push(`console ${mensagem.type()}: ${mensagem.text().slice(0, 200)}`)
    }
  })

  return {
    async ler() {
      const eventos = await page.evaluate(
        () => (window as unknown as JanelaComDetector).__violacoesDaPolitica ?? ['detector ausente']
      )
      const lidas = doConsole
      doConsole = []
      return { eventos, console: lidas }
    },
  }
}

export type MedidaDasImagens = {
  visiveis: number
  carregadas: number
  comEstiloDaImagem: number
  estiloAplicado: number
  problemas: string[]
}

/*
 * Toda imagem visível da página chegou (complete e largura natural maior que
 * zero), depois de rolada até a janela, porque as de baixo carregam só ao
 * chegar perto. As que trazem o style="color:transparent" do next/image têm de
 * ficar com a cor transparente calculada: é a prova de que o hash liberado na
 * política (Q8 (a)) vale no motor, e não foi barrado.
 */
export async function medirImagens(page: Page): Promise<MedidaDasImagens> {
  const medida: MedidaDasImagens = {
    visiveis: 0,
    carregadas: 0,
    comEstiloDaImagem: 0,
    estiloAplicado: 0,
    problemas: [],
  }
  const imagens = page.locator('img')
  const total = await imagens.count()
  for (let indice = 0; indice < total; indice += 1) {
    const imagem = imagens.nth(indice)
    if (!(await imagem.isVisible())) continue
    medida.visiveis += 1
    const nome = (await imagem.getAttribute('alt')) ?? '(sem alt)'
    await imagem.scrollIntoViewIfNeeded()
    try {
      await expect
        .poll(
          () => imagem.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0),
          { timeout: 10_000 }
        )
        .toBe(true)
      medida.carregadas += 1
    } catch {
      medida.problemas.push(`imagem "${nome}" não carregou (complete e largura natural)`)
    }
    const estilo = await imagem.evaluate((img: HTMLImageElement) => ({
      atributo: (img.getAttribute('style') ?? '').replace(/\s+/g, ''),
      cor: window.getComputedStyle(img).color,
    }))
    if (estilo.atributo.includes('color:transparent')) {
      medida.comEstiloDaImagem += 1
      if (estilo.cor === 'rgba(0, 0, 0, 0)' || estilo.cor === 'transparent') {
        medida.estiloAplicado += 1
      } else {
        medida.problemas.push(
          `imagem "${nome}": style color:transparent não aplicado (cor calculada ${estilo.cor})`
        )
      }
    }
  }
  await page.evaluate(() => window.scrollTo(0, 0))
  return medida
}

/* Lê um valor de uma diretiva da política. */
export function diretiva(politica: string, nome: string): string[] | null {
  for (const parte of politica.split(';')) {
    const [cabeca, ...valores] = parte.trim().split(/\s+/)
    if (cabeca === nome) return valores
  }
  return null
}

/* O nonce da regra de script, ou null. */
export function nonceDaPolitica(politica: string): string | null {
  const valores = diretiva(politica, 'script-src') ?? []
  const achado = valores.map((valor) => /^'nonce-([^']+)'$/.exec(valor)).find(Boolean)
  return achado?.[1] ?? null
}
