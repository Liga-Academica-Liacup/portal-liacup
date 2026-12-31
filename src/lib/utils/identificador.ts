/*
 * O IDENTIFICADOR de um conteúdo (change painel-de-noticias, D4 e D6): o código que o banco dá a cada
 * linha, como "0b9f6a52-7a0e-4c57-9f0e-1d2c3b4a5f60".
 *
 * Ele volta do navegador, no endereço ou num campo escondido, e quem pede pode escrever qualquer coisa
 * no lugar. Conferir a forma antes evita uma pergunta inútil ao banco e um endereço montado com texto
 * alheio. Não diz se o conteúdo existe: isso é do banco.
 */
const FORMA = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/

/** Diz se o valor tem a forma do identificador, em minúsculas, como o banco escreve. */
export function ehIdentificador(valor: unknown): valor is string {
  return typeof valor === 'string' && FORMA.test(valor)
}
