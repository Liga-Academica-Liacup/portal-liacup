/*
 * Medidas comuns aos dois specs da R2 ligada (change pagina-noticias, tarefa 3.5):
 * noticias.spec.ts e noticias-estados.spec.ts.
 *
 * Não é spec: o Playwright só roda arquivos `*.spec.ts`. O limiar e as etiquetas do axe
 * vêm de ./apoio.ts, num lugar só.
 */
import AxeBuilder from '@axe-core/playwright'
import type { Page } from '@playwright/test'
import { ORIGEM_DO_BANCO_FALSO } from './banco-falso/constantes.mjs'
import { ALVO_MINIMO, FONTE_MINIMA_DE_CAMPO, TAGS_DO_AXE } from './apoio'

export type ModoDoBancoFalso = 'normal' | 'vazio' | 'categoria-vazia' | 'indisponivel' | 'lento'

export type EstadoDoBancoFalso = {
  modo: ModoDoBancoFalso
  consultas: number
  recusadas: number
  desconhecidas: number
}

export async function lerBancoFalso(): Promise<EstadoDoBancoFalso> {
  const resposta = await fetch(`${ORIGEM_DO_BANCO_FALSO}/__estado`)
  return (await resposta.json()) as EstadoDoBancoFalso
}

export async function trocarModo(modo: ModoDoBancoFalso): Promise<EstadoDoBancoFalso> {
  const resposta = await fetch(`${ORIGEM_DO_BANCO_FALSO}/__modo/${modo}`, { method: 'POST' })
  if (!resposta.ok) throw new Error(`o banco falso recusou o modo ${modo}: ${resposta.status}`)
  return (await resposta.json()) as EstadoDoBancoFalso
}

export async function violacoesDoAxe(page: Page, incluir?: string): Promise<string[]> {
  const construtor = new AxeBuilder({ page }).withTags(TAGS_DO_AXE)
  const resultado = await (incluir ? construtor.include(incluir) : construtor).analyze()
  return resultado.violations.map(
    (violacao) => `${violacao.id} (${violacao.nodes.length} elementos): ${violacao.help}`
  )
}

/* Rolagem horizontal da página inteira: o que passa da largura da janela. */
export async function rolagemHorizontal(page: Page): Promise<{ texto: string; rola: boolean }> {
  const medida = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }))
  return {
    texto: `scrollWidth ${medida.scrollWidth} / clientWidth ${medida.clientWidth}`,
    rola: medida.scrollWidth > medida.clientWidth,
  }
}

/*
 * Todo alvo visível dentro de `escopo`, com a medida. Escondido (display none, visibility
 * hidden, opacidade zero ou sem caixa) não é alvo de ninguém e não entra. Devolve quantos
 * mediu e a descrição dos que ficam abaixo do mínimo (ou campo com fonte pequena).
 */
export async function medirAlvos(
  page: Page,
  escopo = 'body'
): Promise<{ medidos: number; abaixo: string[] }> {
  return page.evaluate(
    ({ escopo, minimo, fonteMinima }) => {
      const seletor =
        'a[href], button, input, select, textarea, summary, [role="button"], [tabindex]:not([tabindex="-1"])'
      const raiz = document.querySelector(escopo)
      if (!raiz) return { medidos: 0, abaixo: [`escopo ${escopo} não encontrado`] }
      let medidos = 0
      const abaixo: string[] = []
      for (const elemento of Array.from(raiz.querySelectorAll<HTMLElement>(seletor))) {
        const visivel = elemento.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })
        const caixa = elemento.getBoundingClientRect()
        if (!visivel || caixa.width === 0 || caixa.height === 0) continue
        medidos += 1
        const nome = (elemento.getAttribute('aria-label') ?? elemento.textContent ?? '').trim()
        const descricao =
          `<${elemento.tagName.toLowerCase()}> "${nome.slice(0, 40)}" ` +
          `${Math.round(caixa.width * 100) / 100}x${Math.round(caixa.height * 100) / 100}`
        if (caixa.width < minimo || caixa.height < minimo)
          abaixo.push(`alvo abaixo de ${minimo} px: ${descricao}`)
        if (
          elemento.matches('input, select, textarea') &&
          parseFloat(getComputedStyle(elemento).fontSize) < fonteMinima
        )
          abaixo.push(`campo com fonte abaixo de ${fonteMinima} px: ${descricao}`)
      }
      return { medidos, abaixo }
    },
    { escopo, minimo: ALVO_MINIMO, fonteMinima: FONTE_MINIMA_DE_CAMPO }
  )
}

/* Quantos elementos de nível 1 de título a página tem (h1 ou role heading level 1). */
export async function titulosDeNivelUm(page: Page): Promise<number> {
  return page.getByRole('heading', { level: 1 }).count()
}
