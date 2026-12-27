/*
 * A CREDENCIAL DE DEMONSTRAÇÃO, lida do protótipo na hora (LB-22). Quem lê nunca a mostra: nem na
 * falha, nem na saída, nem num arquivo.
 *
 * Usam este arquivo: tests/barreiras/credencial-do-prototipo.test.mjs, que a procura no repositório,
 * tests/painel/credencial-do-prototipo.painel.ts, que tenta entrar com ela, e
 * scripts/testar-painel.mjs, que a mascara na saída.
 */
export const PROTOTIPO = 'prototipo/Portal-LIACUP.html'
const CAMPOS = ['email', 'senha']

/** O e-mail e a senha do bloco LOGIN_DEMO do protótipo, ou lista vazia se um deles não aparece. */
export function lerCredencialDoPrototipo(texto) {
  const bloco = /LOGIN_DEMO\s*=\s*\{([^}]*)\}/.exec(texto)?.[1] ?? ''
  /* O código da página mora dentro de um texto JSON: a aspa pode vir com barra antes. */
  const valores = CAMPOS.map(
    (campo) => new RegExp(`\\b${campo}\\s*:\\s*\\\\?(["'])(.*?)\\\\?\\1`).exec(bloco)?.[2] ?? ''
  )
  return valores.every((valor) => valor.length >= 6) ? valores : []
}
