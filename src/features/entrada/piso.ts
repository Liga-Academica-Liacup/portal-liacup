/*
 * O PISO DO TEMPO (change recuperar-a-senha, D1; AS-12). O serviço de contas demora mais a recusar
 * a senha de quem tem conta do que a de quem não tem. Toda resposta que consultou alguém sai depois
 * do mesmo tempo mínimo, e a demora deixa de dizer quem tem conta.
 *
 * LIMITE: com o serviço mais lento que o piso, a diferença volta a aparecer.
 */

/** Maior que as medianas medidas no serviço de contas, de até 269,5 ms (design, D1). */
export const PISO_EM_MILISSEGUNDOS = 1_000

/** Espera até completar o piso, contado de `inicio`, lido em `performance.now()`. */
export async function cumprirOPiso(inicio: number): Promise<void> {
  /* Em laço: o relógio do Node pode acordar uma fração de milissegundo antes. */
  for (;;) {
    const falta = inicio + PISO_EM_MILISSEGUNDOS - performance.now()
    if (falta <= 0) return
    await new Promise((pronto) => setTimeout(pronto, Math.ceil(falta)))
  }
}
