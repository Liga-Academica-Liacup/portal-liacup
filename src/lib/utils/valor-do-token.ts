/*
 * Lê o valor de um token de src/estilos/tokens.css a partir do texto do
 * arquivo. Serve a quem não desenha com CSS e por isso não pode usar
 * var(--token): a imagem de compartilhamento, que é desenhada na compilação
 * como PNG (src/app/imagem-de-compartilhamento/). Assim a cor da imagem é a
 * do token, e não uma cópia escrita à mão que se separa dele.
 *
 * Token que não existe lança erro, e o erro aparece na compilação.
 */
export function valorDoToken(textoDosTokens: string, nome: `--${string}`): string {
  const nomeEscapado = nome.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const valor = new RegExp(`(?:^|[\\s;{])${nomeEscapado}\\s*:\\s*([^;]+);`).exec(
    textoDosTokens
  )?.[1]
  if (valor === undefined) {
    throw new Error(`O token ${nome} não está em src/estilos/tokens.css.`)
  }
  return valor.trim()
}

/** O valor de um token numérico (opacidade, espessura). */
export function numeroDoToken(textoDosTokens: string, nome: `--${string}`): number {
  const valor = valorDoToken(textoDosTokens, nome)
  const numero = Number(valor)
  if (!Number.isFinite(numero)) {
    throw new Error(`O token ${nome} vale "${valor}", e não um número.`)
  }
  return numero
}
