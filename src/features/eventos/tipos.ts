/** Tipos do domínio. Uma feature nunca importa os tipos de outra. */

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
