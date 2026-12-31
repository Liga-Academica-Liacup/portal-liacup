/*
 * O TIPO, AS HORAS E A OBSERVAÇÃO DE UM EVENTO, MEDIDOS (change publicar-eventos, 4.2; specs pagina-eventos e
 * pagina-inicial). Não é teste: usam-no a suíte do painel, na confirmação, e a de ponta a ponta, em /eventos e na inicial.
 */
import type { Locator } from '@playwright/test'
import { CONTRASTE_MINIMO, cores } from './painel/medir-tela'

/** Os maiores textos que o banco aceita, sem nenhum espaço e com a letra mais larga. */
export const SEM_ESPACO = {
  local: 'W'.repeat(200),
  tipo: 'W'.repeat(60),
  observacao: 'W'.repeat(120),
  descricao: 'W'.repeat(2000),
}

/** Em quantas linhas está o texto, e quanto dele passa da caixa de fora. */
const linhasDe = (alvo: Locator, caixa: string) =>
  alvo.evaluate((elemento, seletor) => {
    const trecho = document.createRange()
    trecho.selectNodeContents(elemento)
    const partes = [...trecho.getClientRects()].filter(({ width }) => width > 0)
    const fora = elemento.closest(seletor)?.getBoundingClientRect()
    if (!fora || partes.length === 0) throw new Error('o texto não está na tela')
    return {
      linhas: new Set(partes.map(({ top }) => Math.round(top))).size,
      passa: Math.max(
        ...partes.map(({ left, right }) => Math.max(right - fora.right, fora.left - left))
      ),
    }
  }, caixa)

/**
 * Se algum canto do texto passa da curva da etiqueta, linha a linha (Q8 da publicar-eventos). Só a caixa não basta: o texto
 * cabe nela e some na curva, e nem o axe nem a rolagem acusam. O raio é o que se vê: nunca maior que metade do menor lado.
 */
export async function medirCurvas(cartao: Locator, onde: string) {
  const lidas = await cartao.locator('span[class*="_etiqueta"]').evaluateAll((etiquetas) =>
    etiquetas.map((etiqueta) => {
      const trecho = document.createRange()
      trecho.selectNodeContents(etiqueta)
      const partes = [...trecho.getClientRects()].filter(({ width }) => width > 0)
      const caixa = etiqueta.getBoundingClientRect()
      const raio = Math.min(
        parseFloat(getComputedStyle(etiqueta).borderTopLeftRadius),
        caixa.width / 2,
        caixa.height / 2
      )
      const passa = partes.flatMap(({ left, right, top, bottom }) =>
        [left - caixa.left, caixa.right - right].flatMap((x) =>
          [top - caixa.top, caixa.bottom - bottom].map((y) =>
            x < raio && y < raio ? Math.hypot(raio - x, raio - y) - raio : Math.max(-x, -y)
          )
        )
      )
      return {
        texto: (etiqueta.textContent ?? '').slice(0, 20),
        linhas: new Set(partes.map(({ top }) => Math.round(top))).size,
        passa: Math.max(...passa),
      }
    })
  )
  return {
    medidas: lidas.length,
    quebradas: lidas.filter(({ linhas }) => linhas > 1).length,
    falhas: lidas
      .filter(({ passa }) => !(passa <= 0))
      .map(
        ({ texto, linhas, passa }) =>
          `${onde}: a etiqueta "${texto}", em ${linhas} linhas, passa ${passa.toFixed(1)} px da curva`
      ),
  }
}

/** Confere as partes de um cartão ou de uma linha, e diz o que mediu. As falhas saem na lista. */
export async function medirPartes(
  cartao: Locator,
  onde: string,
  { intervalo, textos }: { intervalo: string; textos: readonly string[] }
) {
  const falhas: string[] = []
  const contrastes: string[] = []
  const horas = await linhasDe(cartao.getByText(intervalo, { exact: true }), 'article')
  if (horas.linhas !== 1) falhas.push(`${onde}: "${intervalo}" em ${horas.linhas} linhas`)
  if (horas.passa > 1) falhas.push(`${onde}: "${intervalo}" passa ${horas.passa} px do cartão`)
  for (const texto of textos) {
    const alvo = cartao.getByText(texto, { exact: true })
    const { passa } = await linhasDe(alvo, 'article')
    if (passa > 1) falhas.push(`${onde}: "${texto.slice(0, 20)}" passa ${passa} px do cartão`)
    const { cor, superficie, contraste } = await cores(alvo)
    contrastes.push(`${cor} sobre ${superficie} ${contraste.toFixed(2)}:1`)
    if (contraste < CONTRASTE_MINIMO)
      falhas.push(`${onde}: "${texto.slice(0, 20)}" com ${contraste.toFixed(2)}:1`)
  }
  return { falhas, contrastes }
}
