/* Como o banco escreve a data da última alteração: "2026-12-29T12:00:00.123456+00:00". */
const FORMA_DA_VERSAO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,6})?(?:Z|[+-]\d{2}:\d{2})$/

/** Diz se o valor tem a forma da marca de versão que a tela recebeu. */
export function ehVersao(valor: unknown): valor is string {
  return typeof valor === 'string' && FORMA_DA_VERSAO.test(valor)
}
