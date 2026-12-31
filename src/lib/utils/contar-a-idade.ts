/**
 * Conta o tempo a partir de agora, em milissegundos, pelos dois relógios, e vale o que andou mais: a data pode ser
 * acertada para trás, e o outro pode parar enquanto a Vercel suspende o servidor. É o que as memórias das portas
 * públicas usam (a da foto e a do edital).
 */
export function contarAIdade(): () => number {
  const [data, relogio] = [Date.now(), performance.now()]
  return () => Math.max(Date.now() - data, performance.now() - relogio)
}
