/*
 * QUANTO UMA AÇÃO DEMORA, com o relógio falso (change recuperar-a-senha, D1): o piso de 1 segundo e o
 * limite de 5 passam sem esperar de verdade. O relógio anda de 10 em 10 ms até a ação responder, e a
 * medida tem essa folga.
 */
import { vi } from 'vitest'

const PASSO = 10
/** Nenhuma ação passa disto: uma que nunca responde falha aqui, em vez de prender o teste. */
const LIMITE = 60_000

export async function medir<T>(acao: () => Promise<T>): Promise<{ resposta: T; duracao: number }> {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'performance'] })
  try {
    const inicio = performance.now()
    let fim: number | undefined
    const corrente = acao().finally(() => {
      fim = performance.now()
    })
    /* Quem trata a rejeição é o `await` do fim. */
    corrente.catch(() => {})
    while (fim === undefined) {
      if (performance.now() - inicio > LIMITE) throw new Error('a ação não respondeu')
      await vi.advanceTimersByTimeAsync(PASSO)
      await new Promise((pronto) => setImmediate(pronto))
    }
    return { resposta: await corrente, duracao: fim - inicio }
  } finally {
    vi.useRealTimers()
  }
}
