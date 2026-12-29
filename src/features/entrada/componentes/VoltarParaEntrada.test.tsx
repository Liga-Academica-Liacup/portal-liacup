/*
 * "VOLTAR PARA A ENTRADA" NÃO SE CARREGA ANTES DO TOQUE (change painel-em-subdominio, D8; spec
 * entrada-no-painel, "Voltar da troca para a entrada"): abrir a tela de entrada apaga a sessão. O
 * <Link> não escreve isso na página, e por isso o falso confere o que recebeu.
 */
import { render, screen } from '@testing-library/react'
import type { ComponentProps } from 'react'
import { beforeEach, expect, it, vi } from 'vitest'
import { LadoDoPainel } from '@/lib/utils/LadoDoPainel'
import { VoltarParaEntrada } from './VoltarParaEntrada'

const recebeu = vi.fn()
vi.mock('next/link', () => ({
  default: ({ href, children, ...resto }: ComponentProps<'a'>) => {
    recebeu(resto)
    return <a href={href}>{children}</a>
  },
}))

beforeEach(() => void recebeu.mockClear())

it('leva à entrada, e só quando a pessoa toca nele', () => {
  render(<VoltarParaEntrada />)
  const link = screen.getByRole('link', { name: 'Voltar para a entrada' })
  expect(link).toHaveAttribute('href', '/entrar')
  expect(recebeu.mock.calls[0]?.[0]).toHaveProperty('prefetch', false)
})

/* Change enderecos-do-painel, D3: o lado vem do layout.tsx do painel. */
it.each([
  ['painel', '/entrar'],
  ['junto', '/painel/entrar'],
] as const)('com o lado %s, leva a %s', (lado, endereco) => {
  render(<VoltarParaEntrada />, {
    wrapper: ({ children }) => <LadoDoPainel lado={lado}>{children}</LadoDoPainel>,
  })
  expect(screen.getByRole('link')).toHaveAttribute('href', endereco)
  expect(recebeu.mock.calls[0]?.[0]).toHaveProperty('prefetch', false)
})
