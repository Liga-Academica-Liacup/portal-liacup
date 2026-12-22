/*
 * Os eventos do banco falso, no modo normal, e a data que cada um deve mostrar, para
 * os specs de /eventos e da inicial. Não é spec. A conta da data não é a do site
 * (src/features/eventos/regras.ts), que é o que os specs conferem.
 */
export const ABRE_EM_NOVA_ABA = '(abre em nova aba)'
export const INSCRICAO = 'Inscrição prévia'
export const DESCRICAO = '[EXEMPLO] Descrição do evento.'
export const LOCAL = '[EXEMPLO] Local a definir'
export const LINK_DA_INSCRICAO = 'https://exemplo.invalid/inscricao-de-exemplo'
const MESES = [
  'janeiro',
  'fevereiro',
  'março',
  'abril',
  'maio',
  'junho',
  'julho',
  'agosto',
  'setembro',
  'outubro',
  'novembro',
  'dezembro',
]

export type EventoEsperado = {
  titulo: string
  /** Dias a partir de hoje em Brasília. */
  dias: number
  hora: string | null
  descricao: string | null
  local: string | null
  link: string | null
}

export const PROXIMOS: readonly EventoEsperado[] = [
  {
    titulo: '[EXEMPLO] Evento de hoje, sem horário informado',
    dias: 0,
    hora: null,
    descricao: DESCRICAO,
    local: LOCAL,
    link: null,
  },
  {
    titulo: '[EXEMPLO] Evento futuro, para a lista de próximos',
    dias: 30,
    hora: '19h00',
    descricao: DESCRICAO,
    local: LOCAL,
    link: LINK_DA_INSCRICAO,
  },
  {
    titulo: '[EXEMPLO] Evento de outro ano, sem descrição e sem local',
    dias: 400,
    hora: '09h00',
    descricao: null,
    local: null,
    link: null,
  },
]

/* Em "Anteriores" nunca há link: o de ontem tem inscrição gravada, que não pode aparecer. */
export const ANTERIORES: readonly EventoEsperado[] = [
  {
    titulo: '[EXEMPLO] Evento de ontem à noite, com inscrição gravada',
    dias: -1,
    hora: '22h00',
    descricao: DESCRICAO,
    local: LOCAL,
    link: null,
  },
  {
    titulo: '[EXEMPLO] Evento já realizado, para a lista de passados',
    dias: -30,
    hora: '19h00',
    descricao: DESCRICAO,
    local: LOCAL,
    link: null,
  },
]

export const hojeEmBrasilia = () =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date())

/* O dia, o mês com o ano só quando não é o corrente, a data por extenso e a do <time>. */
export function quandoEsperado(hoje: string, dias: number) {
  const data = new Date(Date.parse(`${hoje}T00:00:00Z`) + dias * 86_400_000)
  const iso = data.toISOString().slice(0, 10)
  const [ano, mes, dia] = iso.split('-') as [string, string, string]
  const nome = MESES[Number(mes) - 1] as string
  const abreviado = nome.slice(0, 3).toUpperCase()
  return {
    dia,
    mes: ano === hoje.slice(0, 4) ? abreviado : `${abreviado} ${ano}`,
    porExtenso: `${dia === '01' ? '1º' : Number(dia)} de ${nome} de ${ano}`,
    iso,
  }
}
