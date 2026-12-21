/*
 * Regra pura dos eventos, sem banco e sem React (Seção 4 dos padrões).
 *
 * O "passado" de um evento é calculado na hora da leitura, a partir de `data_evento`, e
 * nunca por uma marca gravada (comentário da migração 0002). A fronteira é o dia de hoje
 * em Brasília (change leitura-de-noticias-e-eventos, D4, Q2 (a)): o evento do dia fica em
 * próximos até a meia-noite de Brasília, porque a diretoria grava muito evento sem
 * horário.
 */

const FUSO_DE_BRASILIA = 'America/Sao_Paulo'

const relogioDeBrasilia = new Intl.DateTimeFormat('en-US', {
  timeZone: FUSO_DE_BRASILIA,
  hourCycle: 'h23',
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
  hour: 'numeric',
  minute: 'numeric',
  second: 'numeric',
})

/** O relógio de parede de Brasília no instante dado, lido como se fosse UTC. */
function paredeEmBrasilia(instante: number): number {
  const partes: Record<string, number> = {}
  for (const { type, value } of relogioDeBrasilia.formatToParts(instante)) {
    partes[type] = Number(value)
  }
  const { year = 0, month = 1, day = 1, hour = 0, minute = 0, second = 0 } = partes
  return Date.UTC(year, month - 1, day, hour, minute, second)
}

const DIA_EM_MILISSEGUNDOS = 86_400_000
const diaDaParede = (parede: number) => Math.floor(parede / DIA_EM_MILISSEGUNDOS)

/**
 * O instante da meia-noite de hoje em Brasília, para o `agora` dado.
 *
 * O deslocamento vem da base de fusos do Node, e não de um −3 fixo, para valer também se
 * o horário de verão voltar. No dia em que a meia-noite não existe (o relógio pula de
 * 23h59 para 01h00), o dia começa no primeiro instante que existe.
 */
export function inicioDoDiaEmBrasilia(agora: Date): Date {
  const hoje = diaDaParede(paredeEmBrasilia(agora.getTime()))
  const meiaNoiteNaParede = hoje * DIA_EM_MILISSEGUNDOS
  const deslocamento = (instante: number) => paredeEmBrasilia(instante) - instante

  /* Dois palpites, com o deslocamento de antes e o de depois da meia-noite; vale o
     menor que já cai em hoje. */
  const primeiro = meiaNoiteNaParede - deslocamento(meiaNoiteNaParede)
  const segundo = meiaNoiteNaParede - deslocamento(primeiro)
  const candidatos = [primeiro, segundo].filter(
    (instante) => diaDaParede(paredeEmBrasilia(instante)) === hoje
  )
  return new Date(candidatos.length > 0 ? Math.min(...candidatos) : primeiro)
}
