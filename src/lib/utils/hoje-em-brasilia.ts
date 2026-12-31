const calendarioDeBrasilia = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/Sao_Paulo',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})

/**
 * O dia de hoje em Brasília, "2026-12-31", para preencher a data de um conteúdo novo. Chame no servidor. O
 * dia do servidor é o de UTC, que às 21h00 de Brasília já é o seguinte.
 */
export function hojeEmBrasilia(agora: Date = new Date()): string {
  const partes = new Map(
    calendarioDeBrasilia.formatToParts(agora).map(({ type, value }) => [type, value])
  )
  return `${partes.get('year')}-${partes.get('month')}-${partes.get('day')}`
}
