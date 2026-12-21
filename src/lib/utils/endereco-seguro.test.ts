import { describe, expect, it } from 'vitest'
import { enderecoSeguro } from './endereco-seguro'

/*
 * A regra que saiu de features/noticias/regras.ts (change leitura-de-noticias-e-eventos,
 * D5): comum às notícias e aos eventos, com os mesmos casos de antes (LB-19).
 */
describe('enderecoSeguro', () => {
  it.each([
    'javascript:alert(1)',
    'http://example.com/a',
    ' https://example.com/a',
    '//example.com/a',
    'data:text/html,a',
    '',
  ])('descarta %j', (endereco) => {
    expect(enderecoSeguro(endereco)).toBeNull()
  })

  it('mantém o https, e o vazio continua vazio', () => {
    expect(enderecoSeguro('https://example.com/a')).toBe('https://example.com/a')
    expect(enderecoSeguro(null)).toBeNull()
  })
})
