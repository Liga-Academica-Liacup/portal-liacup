/*
 * Diz se a R2 esta publicada, a partir do valor da variavel R2_PUBLICADA.
 *
 * O mesmo desenho do SITE_PUBLICADO (site-publicado.ts): so o texto exato `true` liga.
 * Sem tirar espaco e sem ignorar maiuscula: `TRUE`, ` true`, `1`, `sim`, vazio ou ausente
 * deixam a R2 desligada. Um erro de digitacao na Vercel esconde as paginas da R2, nunca as
 * expoe antes da hora. O SITE_PUBLICADO continua vencendo: com o site nao publicado, a R2
 * ligada nao mostra nada (src/proxy.ts).
 *
 * Ver openspec/changes/archive/2026-12-21-pagina-noticias/design.md, D1, e o README, secao "R2_PUBLICADA".
 */
export function r2Publicada(valor: string | undefined): boolean {
  return valor === 'true'
}
