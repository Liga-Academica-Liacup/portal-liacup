/*
 * "VOLTAR PARA A ENTRADA" NÃO SE CARREGA ANTES DO TOQUE (change painel-em-subdominio, D8; spec
 * entrada-no-painel, "Voltar da troca para a entrada"): abrir a tela de entrada apaga a sessão. O
 * <Link> não escreve isso na página, e por isso o falso confere o que recebeu.
 */
import { render, screen } from '@testing-library/react'
import type { ComponentProps } from 'react'
import { expect, it, vi } from 'vitest'
import { VoltarParaEntrada } from './VoltarParaEntrada'

const recebeu = vi.fn()
vi.mock('next/link', () => ({
  default: ({ href, children, ...resto }: ComponentProps<'a'>) => {
    recebeu(resto)
    return <a href={href}>{children}</a>
  },
}))

it('leva à entrada, e só quando a pessoa toca nele', () => {
  render(<VoltarParaEntrada />)
  const link = screen.getByRole('link', { name: 'Voltar para a entrada' })
  expect(link).toHaveAttribute('href', '/painel/entrar')
  expect(recebeu.mock.calls[0]?.[0]).toHaveProperty('prefetch', false)
})
