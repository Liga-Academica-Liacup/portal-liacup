import { hojeEmBrasilia } from './hoje-em-brasilia'

/* `h23` vai de 00 a 23. Sem dizer isso, a meia-noite pode sair como 24. */
const relogioDeBrasilia = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/Sao_Paulo',
  hourCycle: 'h23',
  hour: '2-digit',
  minute: '2-digit',
})

/**
 * O dia e a hora de agora em Brasília, "2026-12-31T23:59". Dois destes se comparam como texto. Chame no servidor: a hora do
 * aparelho de quem visita pode estar errada.
 */
export function agoraEmBrasilia(agora: Date = new Date()): string {
  return `${hojeEmBrasilia(agora)}T${relogioDeBrasilia.format(agora)}`
}
