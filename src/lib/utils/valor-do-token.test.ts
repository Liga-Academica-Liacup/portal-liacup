import { describe, expect, it } from 'vitest'
import { numeroDoToken, valorDoToken } from './valor-do-token'

const TOKENS = `:root {
  --color-accent-100: lilas-claro;
  --color-accent-1000: preto;
  --x-color-bg: outro;
  --color-bg: creme;
  --opacidade: 0.9; /* comentário */
  --texto: abc;
}`

describe('valorDoToken', () => {
  it('lê o valor do token pelo nome exato', () => {
    expect(valorDoToken(TOKENS, '--color-accent-100')).toBe('lilas-claro')
    expect(valorDoToken(TOKENS, '--color-bg')).toBe('creme')
  })

  it('lança erro nomeando o token que não existe', () => {
    expect(() => valorDoToken(TOKENS, '--color-accent-10')).toThrow('--color-accent-10')
  })
})

describe('numeroDoToken', () => {
  it('lê o número do token', () => {
    expect(numeroDoToken(TOKENS, '--opacidade')).toBe(0.9)
  })

  it('lança erro quando o valor não é número', () => {
    expect(() => numeroDoToken(TOKENS, '--texto')).toThrow('"abc"')
  })
})
