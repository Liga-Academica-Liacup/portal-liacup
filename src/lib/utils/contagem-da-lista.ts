import { estaFiltrando, type FiltroDaLista } from './busca-da-lista'

/** Quantos itens uma lista do painel mostra, em todas as seções. Os que passam disso só entram na contagem. */
export const TETO_DA_LISTA_DO_PAINEL = 100

/** As frases da contagem, que são de cada seção. */
export type TextosDaContagem = {
  readonly quantas: (total: number) => string
  /** No lugar de `quantas`, com busca ou filtro. */
  readonly encontradas: (total: number) => string
  /** Quais aparecem, quando há mais do que coube. */
  readonly quaisVieram: string
  readonly escrevaMais: string
}

/** O que se conta de uma lista do painel: quantos vieram e quantos existem. */
export type ListaContada =
  | {
      readonly situacao: 'disponivel'
      readonly itens: readonly unknown[]
      readonly total: number
    }
  | { readonly situacao: 'indisponivel' }

/**
 * A linha embaixo do título de uma lista do painel: quantos existem e, se não vieram todos, que há mais. Com
 * busca ou filtro, ela diz quantos foram encontrados e, se não couberam, manda escrever mais do título.
 */
export function contarALista(
  { quantas, encontradas, quaisVieram, escrevaMais }: TextosDaContagem,
  lista: ListaContada,
  filtro?: FiltroDaLista
): string | undefined {
  if (lista.situacao === 'indisponivel') return undefined
  const filtrando = filtro !== undefined && estaFiltrando(filtro)
  const total = filtrando ? encontradas(lista.total) : quantas(lista.total)
  if (lista.total <= lista.itens.length) return total
  return `${total} · ${quaisVieram}${filtrando ? ` ${escrevaMais}` : ''}`
}
