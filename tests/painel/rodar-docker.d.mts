/** Roda o Docker sem shell, só com o ambiente da lista. `codigo` é null se ele não terminou sozinho. */
export function rodarDocker(
  argumentos: readonly string[],
  entrada: string
): { codigo: number | null; saida: string; erro: string }
