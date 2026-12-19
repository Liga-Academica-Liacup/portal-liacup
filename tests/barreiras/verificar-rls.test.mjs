/*
 * @vitest-environment node
 *
 * O mascaramento do scripts/verificar-rls.mjs (change papeis-da-diretoria-no-banco, D3,
 * tarefa 2.4). O script não é rodado: ele chama a CLI do Supabase.
 *
 * Nenhum segredo falso está escrito inteiro aqui: cada um é montado na hora.
 */
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { mascarar } from '../../scripts/verificar-rls/funcoes.mjs'

const junto = (...pedacos) => pedacos.join('')
const SEGREDOS = [
  ['chave secreta nova', junto('sb_se', 'cret_', 'Ab1_-'.repeat(6)), '<TOKEN-OCULTO>'],
  [
    'JWT',
    junto('ey', 'J', 'a'.repeat(20), '.', 'b'.repeat(20), '.', 'c'.repeat(20)),
    '<TOKEN-OCULTO>',
  ],
  ['token pessoal', junto('sb', 'p_', 'd'.repeat(40)), '<TOKEN-OCULTO>'],
  ['cadeia de conexão', junto('postgres', 'ql://', 'u:senha', '@db.invalid/x'), '<CONEXAO-OCULTA>'],
]

describe('o mascaramento do verificar-rls', () => {
  for (const [nome, segredo, marca] of SEGREDOS) {
    it(`esconde: ${nome}`, () => {
      expect(mascarar(`antes ${segredo} depois`)).toBe(`antes ${marca} depois`)
    })
  }
  it('deixa igual o texto sem segredo, e devolve vazio para o que não é texto', () => {
    expect([mascarar('verificadas: 13'), mascarar(undefined)]).toEqual(['verificadas: 13', ''])
  })
  it('o script usa esta função, e não uma cópia dele', () => {
    const script = readFileSync(new URL('../../scripts/verificar-rls.mjs', import.meta.url), 'utf8')
    expect(script).toContain("import { mascarar } from './verificar-rls/funcoes.mjs'")
    expect(script).not.toMatch(/(?:const|function)\s+mascarar\b/)
  })
})
