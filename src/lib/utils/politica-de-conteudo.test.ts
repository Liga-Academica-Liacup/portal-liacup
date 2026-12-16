import { describe, expect, it } from 'vitest'
import { gerarNonce, montarPoliticaDeConteudo } from './politica-de-conteudo'

/*
 * Confere a política de conteúdo (spec cabecalhos-de-seguranca, "Só roda
 * script do próprio site, autorizado a cada resposta"). Os cabeçalhos de
 * verdade, em cada rota e nos dois modos, são lidos pelo teste de ponta a
 * ponta.
 */
function diretiva(politica: string, nome: string): string | undefined {
  return politica
    .split(';')
    .map((parte) => parte.trim())
    .find((parte) => parte.startsWith(`${nome} `))
}

describe('montarPoliticaDeConteudo', () => {
  const politica = montarPoliticaDeConteudo('abc123', false)

  it('autoriza script só do próprio site e com o nonce, sem liberar o embutido', () => {
    const script = diretiva(politica, 'script-src')
    expect(script).toBe(`script-src 'self' 'nonce-abc123' 'strict-dynamic'`)
    expect(politica).not.toContain('unsafe-inline')
    expect(politica).not.toContain('unsafe-eval')
  })

  it('proíbe objeto embutido, troca do endereço base e ser embutido em outro site', () => {
    expect(diretiva(politica, 'object-src')).toBe(`object-src 'none'`)
    expect(diretiva(politica, 'base-uri')).toBe(`base-uri 'self'`)
    expect(diretiva(politica, 'frame-ancestors')).toBe(`frame-ancestors 'none'`)
  })

  it('autoriza estilo só do próprio site e com o nonce', () => {
    expect(diretiva(politica, 'style-src')).toBe(`style-src 'self' 'nonce-abc123'`)
  })

  it("acrescenta 'unsafe-eval' só em desenvolvimento", () => {
    const emDesenvolvimento = montarPoliticaDeConteudo('abc123', true)
    expect(diretiva(emDesenvolvimento, 'script-src')).toContain(`'unsafe-eval'`)
    expect(emDesenvolvimento).not.toContain('unsafe-inline')
  })
})

describe('gerarNonce', () => {
  it('dá um valor novo a cada chamada', () => {
    const valores = new Set(Array.from({ length: 50 }, () => gerarNonce()))
    expect(valores.size).toBe(50)
  })

  it('dá um valor que cabe na política sem aspas nem espaço', () => {
    expect(gerarNonce()).toMatch(/^[A-Za-z0-9+/=]+$/)
  })
})
