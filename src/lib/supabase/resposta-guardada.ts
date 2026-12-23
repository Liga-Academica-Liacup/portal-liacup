/*
 * A RESPOSTA GUARDADA de cada lista (change banco-sempre-acordado, D2). É o único arquivo que
 * usa o `unstable_cache`: se o Next o retirar, a troca é aqui.
 *
 * Não é o cache do `fetch` porque, ao atualizar por trás, o Next descarta o cancelamento
 * daquele pedido, e com o banco mudo ele ficaria aberto sem limite.
 *
 * O que o `unstable_cache` faz, e que decide a forma deste arquivo:
 *   - guarda tudo o que a função devolve, e nada quando ela lança. Por isso a falha não é
 *     guardada, e a última resposta boa continua valendo enquanto a atualização falhar;
 *   - usa como chave o nome da lista e o TEXTO da função. Por isso ela não tem valor nenhum
 *     escrito dentro, e nada de quem visita entra na chave;
 *   - quando a atualização por trás falha, escreve a chave e o erro no registro. Por isso o
 *     erro não leva linha nem mensagem do banco (AS-06).
 */
import { unstable_cache } from 'next/cache'
import type { RespostaBoa } from './pedido-ao-banco'

/**
 * SEGUNDOS até a resposta guardada ser buscada de novo. Cinco minutos: num site
 * institucional, conteúdo de alguns minutos atrás é indistinguível de estar em dia.
 */
export const SEGUNDOS_DE_REVALIDACAO = 300

/** Só o sucesso completo é guardado. O `unstable_cache` não confere: quem confere é daqui. */
const SUCESSO_COMPLETO = 200

/** O erro neutro que impede de guardar uma resposta com itens e outro código de sucesso. */
class RespostaQueNaoSeGuarda extends Error {
  constructor() {
    super('resposta servida, e não guardada')
  }
}

/**
 * As linhas guardadas da lista ou, sem elas, as que `pedir` trouxer. Vencida a validade, as
 * guardadas saem na hora e `pedir` roda por trás. Rejeita com a falha de `pedir`.
 */
export async function lerComRespostaGuardada<Linha>(
  lista: string,
  pedir: () => Promise<RespostaBoa<Linha>>
): Promise<readonly Linha[]> {
  /* As linhas que não se guardam chegam a quem chamou por aqui, e nunca pelo erro. É um por
     chamada: quem se junta a um pedido em curso também as recebe. */
  const porFora: { linhas?: readonly Linha[] } = {}
  try {
    return await unstable_cache(
      async () => {
        const { linhas, status } = await pedir()
        if (status === SUCESSO_COMPLETO) return linhas
        porFora.linhas = linhas
        throw new RespostaQueNaoSeGuarda()
      },
      [lista],
      { revalidate: SEGUNDOS_DE_REVALIDACAO }
    )()
  } catch (falha) {
    if (porFora.linhas) return porFora.linhas
    throw falha
  }
}
