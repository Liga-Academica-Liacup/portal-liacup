/*
 * O foco e a tela no campo recusado (Emenda 1 da imagem-das-noticias; spec painel-de-noticias).
 *
 * POR QUE NÃO BASTA O `focus()`: cada navegador rola do seu jeito. O do iPhone parava com o campo cortado e a frase do
 * erro fora da janela, e a pessoa não via por que não salvou. Aqui a tela só se move se o campo ou o erro não couber
 * inteiro, e de uma vez, sem animação.
 */
export function levarAoErro(campo: HTMLElement) {
  campo.focus({ preventScroll: true })
  /* O erro é o último texto ligado ao campo: MolduraDoCampo, `ligarAoControle`. */
  const idDoErro = campo.getAttribute('aria-describedby')?.split(' ').at(-1) ?? ''
  const doCampo = campo.getBoundingClientRect()
  const doErro = (document.getElementById(idDoErro) ?? campo).getBoundingClientRect()
  const [cima, baixo] = [Math.min(doCampo.top, doErro.top), Math.max(doCampo.bottom, doErro.bottom)]
  if (cima >= 0 && baixo <= innerHeight) return
  /* Os dois no meio da janela; se não couberem juntos, só o erro. */
  const meio = baixo - cima <= innerHeight ? (cima + baixo) / 2 : (doErro.top + doErro.bottom) / 2
  scrollBy({ top: meio - innerHeight / 2, behavior: 'instant' })
}
