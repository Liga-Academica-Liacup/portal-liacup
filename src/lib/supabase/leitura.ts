/*
 * A LEITURA PÚBLICA, comum a todas as coleções (change leitura-de-noticias-e-eventos, D1).
 *
 * Mora em `lib/supabase/` porque vale para notícias e eventos, e uma feature nunca importa
 * de outra. Quem chama continua sendo `features/<dominio>/dados.ts`, o único lugar que
 * fala com o banco: daqui sai só a forma do resultado, o limite e o tempo limite.
 *
 * TRÊS GARANTIAS, cada uma marcada no ponto em que é cumprida:
 *   1. a leitura nunca lança: todo caminho de falha vira `indisponivel`;
 *   2. `indisponivel` é diferente de "nenhum item": a página decide o que mostrar;
 *   3. nem o resultado nem o registro do servidor levam a mensagem do banco, o conteúdo
 *      da resposta ou valor de variável (AS-06).
 */

/**
 * O resultado de uma leitura pública. `disponivel` com `itens: []` é "nenhum item";
 * `indisponivel` é "o banco não respondeu como devia". O aviso na tela é da
 * `banco-sempre-acordado`.
 */
export type ResultadoDeLeitura<T> =
  { situacao: 'disponivel'; itens: T[] } | { situacao: 'indisponivel' }

/** Quanto a leitura espera o banco antes de dizer `indisponivel`. */
export const MILISSEGUNDOS_DE_TEMPO_LIMITE = 5_000

/** O máximo de itens de uma leitura, peça quem pedir. */
export const TETO_DE_ITENS = 50

/**
 * O limite que vai ao banco: o pedido, até o teto. Menor que 1 ou não inteiro é erro de
 * programação, e lança antes de qualquer pedido; a página passa uma constante, e o teste
 * dela pega.
 */
export function limiteDaLeitura(limite: number): number {
  if (!Number.isInteger(limite) || limite < 1) {
    throw new RangeError(`O limite da leitura precisa ser um inteiro de 1 a ${TETO_DE_ITENS}.`)
  }
  return Math.min(limite, TETO_DE_ITENS)
}

/** O que o construtor de consulta do Supabase devolve, só com o que a leitura usa. */
type RespostaDoBanco<Linha> = {
  data: readonly Linha[] | null
  error: unknown
  status: number
}

type Categoria = 'resposta do banco' | 'rede' | 'tempo esgotado' | 'configuração ausente'

class FalhaDeLeitura extends Error {
  constructor(
    readonly categoria: Categoria,
    readonly codigo?: number
  ) {
    super(categoria)
  }
}

/* GARANTIA 3: uma linha fixa, com o domínio, a categoria e o código HTTP, se houver. */
function registrar(dominio: string, falha: FalhaDeLeitura): void {
  const codigo = falha.codigo ? ` (${falha.codigo})` : ''
  console.error(`[${dominio}] leitura indisponivel: ${falha.categoria}${codigo}`)
}

function esperarNoMaximo<T>(pedido: PromiseLike<T>, cancelar: AbortController): Promise<T> {
  let relogio: ReturnType<typeof setTimeout> | undefined
  const esgotado = new Promise<never>((_, recusar) => {
    relogio = setTimeout(() => {
      cancelar.abort()
      recusar(new FalhaDeLeitura('tempo esgotado'))
    }, MILISSEGUNDOS_DE_TEMPO_LIMITE)
  })
  return Promise.race([Promise.resolve(pedido), esgotado]).finally(() => clearTimeout(relogio))
}

/**
 * Faz uma leitura e devolve o resultado comum. `criarCliente` roda aqui dentro, para a
 * falta do endereço ou da chave virar `indisponivel`; `consultar` recebe o sinal que
 * cancela o pedido quando o tempo limite acaba; `montar` copia campo a campo só o que é
 * público, então coluna a mais que o banco mande não sai.
 */
export async function lerDoBanco<Cliente, Linha, Item>(leitura: {
  dominio: string
  criarCliente: () => Cliente
  consultar: (cliente: Cliente, sinal: AbortSignal) => PromiseLike<RespostaDoBanco<Linha>>
  montar: (linha: Linha) => Item
}): Promise<ResultadoDeLeitura<Item>> {
  /* GARANTIA 1: tudo abaixo está dentro do try. */
  try {
    let cliente: Cliente
    try {
      cliente = leitura.criarCliente()
    } catch {
      throw new FalhaDeLeitura('configuração ausente')
    }
    const cancelar = new AbortController()
    const resposta = await esperarNoMaximo(
      leitura.consultar(cliente, cancelar.signal),
      cancelar
    ).catch((falha: unknown) => {
      throw falha instanceof FalhaDeLeitura ? falha : new FalhaDeLeitura('rede')
    })
    if (resposta.error || !resposta.data) {
      throw resposta.status > 0
        ? new FalhaDeLeitura('resposta do banco', resposta.status)
        : new FalhaDeLeitura('rede')
    }
    /* GARANTIA 2: a resposta boa, mesmo sem linha, é `disponivel`. */
    return { situacao: 'disponivel', itens: resposta.data.map(leitura.montar) }
  } catch (falha) {
    registrar(
      leitura.dominio,
      falha instanceof FalhaDeLeitura ? falha : new FalhaDeLeitura('resposta do banco')
    )
    return { situacao: 'indisponivel' }
  }
}
