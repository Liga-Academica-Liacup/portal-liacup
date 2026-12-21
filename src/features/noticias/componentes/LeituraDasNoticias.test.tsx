import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { LeituraDasNoticias } from './LeituraDasNoticias'

/* Quem busca: pede até o teto à camada, com a categoria escolhida, e entrega o resultado. */
const leitura = vi.hoisted(() => ({
  pedidos: [] as unknown[],
  resultado: { situacao: 'indisponivel' } as unknown,
}))

vi.mock('../dados', () => ({
  listarNoticiasPublicadas: async (pedido: unknown) => {
    leitura.pedidos.push(pedido)
    return leitura.resultado
  },
}))

beforeEach(() => {
  leitura.pedidos = []
})

describe('LeituraDasNoticias', () => {
  it.each([undefined, 'liga', 'paliativos'] as const)(
    'pede até 50 notícias, com a categoria %j',
    async (categoria) => {
      leitura.resultado = { situacao: 'disponivel', itens: [] }
      render(await LeituraDasNoticias({ categoria }))
      expect(leitura.pedidos).toEqual([{ limite: 50, categoria }])
    }
  )

  it('o banco indisponível chega à tela como a frase neutra', async () => {
    leitura.resultado = { situacao: 'indisponivel' }
    render(await LeituraDasNoticias({ categoria: undefined }))
    expect(screen.getByRole('status')).toHaveTextContent('Não conseguimos carregar as notícias')
  })
})
