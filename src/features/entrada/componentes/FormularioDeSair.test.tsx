/*
 * "SAIR" (change recuperar-a-senha, D6; spec entrada-no-painel, "Sair sem internet"), com a ação
 * trocada por uma falsa.
 */
import { act, fireEvent, render, screen } from '@testing-library/react'
import { Component, type ReactNode } from 'react'
import { beforeEach, expect, it, vi } from 'vitest'
import { sair } from '../acoes'
import { MENSAGENS_DA_RECUPERACAO } from '../conteudo'
import { FormularioDeSair } from './FormularioDeSair'

vi.mock('../acoes', () => ({ sair: vi.fn() }))

const chegou = vi.fn()

/** Faz o papel do Next, que recebe em volta da página o que ela não tratou. */
class EmVolta extends Component<{ children: ReactNode }, { erro: unknown }> {
  state = { erro: null }
  static getDerivedStateFromError = (erro: unknown) => ({ erro })
  componentDidCatch = chegou
  render = () => (this.state.erro ? null : this.props.children)
}

const botao = () => screen.getByRole('button', { name: 'Sair' })
const clicar = () => act(async () => fireEvent.click(botao()))

beforeEach(() => {
  vi.mocked(sair).mockReset()
  chegou.mockReset()
  render(
    <EmVolta>
      <FormularioDeSair />
    </EmVolta>
  )
})

it('em repouso, só o botão', () => {
  expect(botao()).toHaveAttribute('type', 'submit')
  expect(screen.queryByRole('alert')).toBeNull()
})

it('sem internet: diz que ainda não saiu, o botão e o foco continuam ali, e dá para repetir', async () => {
  vi.mocked(sair).mockRejectedValue(new TypeError('Failed to fetch'))
  botao().focus()
  await clicar()
  expect(screen.getByRole('alert')).toHaveTextContent(MENSAGENS_DA_RECUPERACAO.aindaNaoSaiu)
  expect(botao()).toHaveFocus()
  expect(chegou).not.toHaveBeenCalled()

  vi.mocked(sair).mockResolvedValue()
  await clicar()
  expect(sair).toHaveBeenCalledTimes(2)
  expect(screen.queryByRole('alert')).toBeNull()
})

it.each([
  ['o redirecionamento do Next', 'NEXT_REDIRECT;push;/painel/entrar;307;'],
  ['o erro do servidor', '1234567890'],
])('%s segue o caminho dele, sem dizer que a pessoa não saiu', async (_, digest) => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
  const erro = Object.assign(new Error('de outro tipo'), { digest })
  vi.mocked(sair).mockRejectedValue(erro)
  await clicar()
  expect(chegou.mock.calls[0]?.[0]).toBe(erro)
  expect(document.body).not.toHaveTextContent(MENSAGENS_DA_RECUPERACAO.aindaNaoSaiu)
})

it('dois toques seguidos chamam a ação uma vez', async () => {
  let terminar = () => {}
  vi.mocked(sair).mockReturnValue(new Promise((pronto) => (terminar = pronto)))
  await clicar()
  expect(botao()).toHaveAttribute('aria-disabled', 'true')
  await clicar()
  await act(async () => terminar())
  expect(sair).toHaveBeenCalledTimes(1)
})
