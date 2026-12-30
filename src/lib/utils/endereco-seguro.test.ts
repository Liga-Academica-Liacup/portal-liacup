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

  /* Change publicar-noticias, D10: o banco aceita estes, e o cartão não levaria a lugar nenhum. */
  it.each([
    'https://',
    'https:///caminho',
    'https://?a=b',
    'https://#a.b',
    'https://semponto',
    'https://semponto/pagina.html',
    'https:// exemplo.org',
    'https://.org',
    'https://exemplo.',
    'https://\\exemplo.org',
  ])('sem domínio, descarta %j', (endereco) => {
    expect(enderecoSeguro(endereco)).toBeNull()
  })

  it.each([
    'https://exemplo.org',
    'https://www.exemplo.org.br/',
    'https://exemplo.org:8443/caminho/pagina.html?a=b&c=d#parte',
    'https://exemplo.org?a=b',
    'https://exemplo.org#parte',
    'https://ação.exemplo.org/notícia com espaço',
  ])('com domínio, mantém %j', (endereco) => {
    expect(enderecoSeguro(endereco)).toBe(endereco)
  })

  it('mantém o https, e o vazio continua vazio', () => {
    expect(enderecoSeguro('https://example.com/a')).toBe('https://example.com/a')
    expect(enderecoSeguro(null)).toBeNull()
  })
})
