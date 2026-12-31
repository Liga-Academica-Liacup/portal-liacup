/*
 * O PEDIDO AO BANCO, com as três regras que protegem o servidor quando o banco está lento ou
 * fora (change banco-sempre-acordado, D1). Tudo por LISTA, com nome fixo: os eventos, as
 * notícias e as notícias de cada categoria.
 *
 *   1. um pedido de cada vez: quem chega enquanto ele corre espera o mesmo;
 *   2. no máximo 5 s, com cancelamento. O relógio fica DENTRO do pedido compartilhado, e por
 *      isso vale também na atualização por trás, quando ninguém mais espera;
 *   3. depois de qualquer falha, 30 s sem perguntar por aquela lista.
 *
 * O estado fica na memória do servidor: as regras valem por servidor, e a Vercel pode ter
 * mais de um. O que se guarda da resposta boa é de `resposta-guardada.ts`.
 */

/** Quanto um pedido ao banco dura, no máximo, antes de ser cancelado. */
export const MILISSEGUNDOS_DE_TEMPO_LIMITE = 5_000

/**
 * Quanto uma lista fica sem perguntar ao banco depois de uma falha. Consequência: quando o
 * banco volta, até 30 s de aviso a mais para quem não tem resposta guardada, e "Tentar de
 * novo" nesse intervalo repete o aviso.
 */
const MILISSEGUNDOS_DE_PAUSA = 30_000

type Categoria =
  | 'resposta do banco'
  | 'rede'
  | 'tempo esgotado'
  | 'configuração ausente'
  | 'em pausa'
  | 'resposta guardada'
  | 'sem sessão'

/**
 * A falha, só com a categoria e o código HTTP. O Next escreve este erro inteiro no registro
 * quando a atualização por trás falha: nada do banco pode entrar aqui, nem como `cause`.
 */
export class FalhaDeLeitura extends Error {
  constructor(
    readonly categoria: Categoria,
    readonly codigo?: number
  ) {
    super(categoria)
  }
}

/** Uma linha fixa no registro: o domínio, a categoria e o código HTTP, se houver (AS-06). */
export function registrar(dominio: string, falha: FalhaDeLeitura): void {
  const codigo = falha.codigo ? ` (${falha.codigo})` : ''
  console.error(`[${dominio}] leitura indisponivel: ${falha.categoria}${codigo}`)
}

/** O que o construtor de consulta do Supabase devolve, só com o que a leitura usa. */
type RespostaDoBanco<Linha> = {
  data: readonly Linha[] | null
  error: unknown
  status: number
}

export type Pedido<Cliente, Linha> = {
  /** O nome que aparece no registro do servidor. Dele saem também as etiquetas da resposta guardada. */
  dominio: string
  /**
   * O nome fixo da lista. Duas leituras com o mesmo nome recebem a mesma resposta, então a
   * consulta delas tem de ser a mesma. Mudou coluna, filtro, ordem ou limite da consulta, muda o
   * nome: a resposta guardada atravessa implantações, e a antiga viria no formato velho. Nunca
   * leva nada de quem visita nem valor de variável.
   */
  lista: string
  criarCliente: () => Cliente
  consultar: (cliente: Cliente, sinal: AbortSignal) => PromiseLike<RespostaDoBanco<Linha>>
}

/** As linhas de uma resposta sem erro, com o código HTTP dela. */
export type RespostaBoa<Linha> = { linhas: readonly Linha[]; status: number }

const emCurso = new Map<string, Promise<RespostaBoa<unknown>>>()
/* Em `performance.now()`, que só anda para a frente: a data, o servidor pode acertar para trás. */
const fimDaPausa = new Map<string, number>()

/**
 * Pergunta ao banco pela lista, ou se junta ao pedido que já corre. Rejeita sempre com
 * `FalhaDeLeitura`. O pedido que falha sai no registro uma vez; a pausa não escreve nada.
 */
export function pedirAoBanco<Cliente, Linha>(
  pedido: Pedido<Cliente, Linha>
): Promise<RespostaBoa<Linha>> {
  const { lista } = pedido
  const corrente = emCurso.get(lista)
  if (corrente) return corrente as Promise<RespostaBoa<Linha>>
  if (performance.now() < (fimDaPausa.get(lista) ?? 0)) {
    return Promise.reject(new FalhaDeLeitura('em pausa'))
  }

  const novo = fazerOPedido(pedido)
  emCurso.set(lista, novo)
  /* Por `then`, e não num `finally` lá dentro: a falha de configuração acontece antes do
     `set` acima, e o pedido ficaria em curso para sempre. Trata também a rejeição, para o caso
     de ninguém mais esperar. */
  const liberar = () => void emCurso.delete(lista)
  novo.then(liberar, liberar)
  return novo
}

async function fazerOPedido<Cliente, Linha>(
  pedido: Pedido<Cliente, Linha>
): Promise<RespostaBoa<Linha>> {
  try {
    return await perguntar(pedido)
  } catch (motivo) {
    const falha = motivo instanceof FalhaDeLeitura ? motivo : new FalhaDeLeitura('rede')
    fimDaPausa.set(pedido.lista, performance.now() + MILISSEGUNDOS_DE_PAUSA)
    registrar(pedido.dominio, falha)
    throw falha
  }
}

async function perguntar<Cliente, Linha>({
  criarCliente,
  consultar,
}: Pedido<Cliente, Linha>): Promise<RespostaBoa<Linha>> {
  let cliente: Cliente
  try {
    cliente = criarCliente()
  } catch {
    throw new FalhaDeLeitura('configuração ausente')
  }
  const cancelar = new AbortController()
  const { data, error, status } = await esperarNoMaximo(
    consultar(cliente, cancelar.signal),
    cancelar
  )
  if (error || !data) {
    throw status > 0 ? new FalhaDeLeitura('resposta do banco', status) : new FalhaDeLeitura('rede')
  }
  return { linhas: data, status }
}

/**
 * Espera o pedido até o tempo limite; depois, cancela e rejeita. A escrita (`ciclo-de-vida.ts`)
 * usa só isto daqui: o pedido em comum e a pausa não servem a quem grava.
 */
export function esperarNoMaximo<T>(pedido: PromiseLike<T>, cancelar: AbortController): Promise<T> {
  let relogio: ReturnType<typeof setTimeout> | undefined
  const esgotado = new Promise<never>((_, recusar) => {
    relogio = setTimeout(() => {
      cancelar.abort()
      recusar(new FalhaDeLeitura('tempo esgotado'))
    }, MILISSEGUNDOS_DE_TEMPO_LIMITE)
  })
  return Promise.race([Promise.resolve(pedido), esgotado]).finally(() => clearTimeout(relogio))
}
