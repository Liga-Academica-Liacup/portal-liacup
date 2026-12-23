/** Tipos do domínio. Uma feature nunca importa os tipos de outra. */
import type { ResultadoDeLeitura } from '@/lib/supabase/leitura'

/**
 * O que um evento é para quem lê o site. NÃO é a linha do banco: a linha tem `publicado`,
 * `arquivado`, `autor_id`, `ordem` e as datas de criação e de alteração, que são de quem
 * edita, não de quem visita. O que não está aqui não chega à tela nem por acidente.
 */
export type EventoPublico = {
  id: string
  titulo: string
  descricao: string | null
  /** Instante do evento, como o banco devolve (`timestamptz`). */
  dataEvento: string
  local: string | null
  inscricaoUrl: string | null
}

/**
 * As duas listas da agenda: os eventos de hoje em diante e os de antes de hoje, no dia de
 * Brasília. É também a aba escolhida no endereço (change pagina-eventos, D2).
 */
export const LADOS_DA_AGENDA = ['proximos', 'anteriores'] as const

export type LadoDaAgenda = (typeof LADOS_DA_AGENDA)[number]

/**
 * O que a agenda da inicial mostra, e de que lado são os itens. `anteriores` só com pelo
 * menos um item; sem itens e indisponível são sempre `proximos` (change
 * inicio-com-agenda-e-noticias, D3b).
 */
export type EventosDaInicial = ResultadoDeLeitura<EventoPublico> & {
  lado: LadoDaAgenda
  /** A leitura respondeu, e não há evento de nenhum dos dois lados: /eventos está vazia (D5b). */
  nenhumEvento: boolean
}
