import { afterAll, describe, expect, it } from 'vitest'
import { banidaOuApagada, contaQueAbreOPainel } from './papel-da-diretoria'

/* A regra de quem abre o painel (ADR-0007; change entrar-no-painel, D3). */
const AGORA = Date.parse('2026-12-24T12:00:00Z')
const conta = (mudanca: object) => ({
  id: 'id-1',
  email: 'pessoa@example.com',
  app_metadata: { papel: 'editor' },
  ...mudanca,
})

let recusas = 0

describe('contaQueAbreOPainel', () => {
  it.each(['administrador', 'editor'] as const)('%s abre', (papel) => {
    expect(contaQueAbreOPainel(conta({ app_metadata: { papel } }), AGORA)).toEqual({
      id: 'id-1',
      email: 'pessoa@example.com',
      papel,
    })
  })

  it('banimento que já acabou não conta', () => {
    const antiga = conta({ banned_until: '2026-12-24T11:59:59Z' })
    expect(contaQueAbreOPainel(antiga, AGORA)).not.toBeNull()
  })

  it.each([
    ['sem papel', { app_metadata: {} }],
    ['sem app_metadata', { app_metadata: undefined }],
    ['colaborador', { app_metadata: { papel: 'colaborador' } }],
    ['Administrador, com maiúscula', { app_metadata: { papel: 'Administrador' } }],
    ['lista com o papel dentro', { app_metadata: { papel: ['administrador'] } }],
    ['papel só em user_metadata', { app_metadata: {}, user_metadata: { papel: 'administrador' } }],
    ['banida', { banned_until: '2027-01-01T00:00:00Z' }],
    ['banida com data ilegível', { banned_until: 'para sempre' }],
    ['apagada, mesmo com papel', { deleted_at: '2026-12-01T00:00:00Z' }],
  ])('RP-12, recusa: %s', (_caso, mudanca) => {
    expect(contaQueAbreOPainel(conta(mudanca) as never, AGORA)).toBeNull()
    recusas += 1
  })

  it('só a banida e a apagada recebem a resposta da senha errada', () => {
    expect(banidaOuApagada(conta({ banned_until: '2027-01-01T00:00:00Z' }), AGORA)).toBe(true)
    expect(banidaOuApagada(conta({ deleted_at: '2026-12-01T00:00:00Z' }), AGORA)).toBe(true)
    expect(banidaOuApagada(conta({ app_metadata: {} }), AGORA)).toBe(false)
  })

  afterAll(() => {
    process.stdout.write(`Papel da diretoria: ${recusas} recusas conferidas\n`)
  })
})
