// @vitest-environment node
import { expect, it, vi } from 'vitest'
import { pedidoTrazAOrigem } from './origem-do-pedido'

/* A presença da origem (change painel-de-noticias, D5). Quem compara com o endereço é o Next. */
let cabecalhos: Record<string, string>
vi.mock('next/headers', () => ({ headers: async () => new Headers(cabecalhos) }))

it.each([
  ['https://painel.liacup.com.br', true],
  ['http://painel.localhost:3000', true],
  [undefined, false],
  ['', false],
  ['null', false],
  /* Sem endereço dentro, o Next trata como falta, e deixa passar. */
  ['file://', false],
  ['qualquer coisa', false],
])('Origin %j: %j', async (origem, esperado) => {
  /* O `Referer` não conta. */
  cabecalhos = { referer: 'https://painel.liacup.com.br/noticias/nova' }
  if (origem !== undefined) cabecalhos.origin = origem
  expect(await pedidoTrazAOrigem()).toBe(esperado)
})
