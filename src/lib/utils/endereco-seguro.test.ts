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

  /* Change imagem-das-noticias, D10. O navegador apaga a tabulação e a quebra de linha do endereço. */
  it.each(['https://...', 'https://.../caminho', 'https://..:443/', 'https://..org'])(
    'só de pontos, ou com um nome vazio, descarta %j',
    (endereco) => {
      expect(enderecoSeguro(endereco)).toBeNull()
    }
  )

  it.each([
    'https://a@b.org/',
    'https://a:b@c.org/',
    'https://:b@c.org',
    'https://@b.org/',
    'https://conhecido.org@outro.example/',
    'https://conhecido.org:443@outro.example?a=b',
    'https://conhecido.org\t@outro.example/',
    'https://conhecido.org\n@outro.example/',
  ])('com usuário ou senha antes do domínio, descarta %j', (endereco) => {
    expect(enderecoSeguro(endereco)).toBeNull()
  })

  it.each([
    'https://exemplo.org/@perfil',
    'https://exemplo.org/a/b@c.org',
    'https://exemplo.org?email=a@b.org',
    'https://exemplo.org#a@b.org',
    'https://exemplo.org\\@perfil',
  ])('com @ só depois do domínio, mantém %j, que leva a exemplo.org', (endereco) => {
    expect(enderecoSeguro(endereco)).toBe(endereco)
    expect(new URL(endereco)).toMatchObject({
      hostname: 'exemplo.org',
      username: '',
      password: '',
    })
  })

  it.each([
    'https://exemplo.org',
    'https://www.exemplo.org.br/',
    'https://exemplo.org:8443/caminho/pagina.html?a=b&c=d#parte',
    'https://exemplo.org?a=b',
    'https://exemplo.org#parte',
    'https://ação.exemplo.org/notícia com espaço',
    'https://exemplo.org./',
    'https://exemplo.org ',
    'https://exemplo.org/...',
  ])('com domínio, mantém %j', (endereco) => {
    expect(enderecoSeguro(endereco)).toBe(endereco)
  })

  it('mantém o https, e o vazio continua vazio', () => {
    expect(enderecoSeguro('https://example.com/a')).toBe('https://example.com/a')
    expect(enderecoSeguro(null)).toBeNull()
  })
})
