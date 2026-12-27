/*
 * O FORMULÁRIO DE ENTRAR (change entrar-no-painel, D8; spec entrada-no-painel), com a ação trocada
 * por uma falsa. A ação de verdade tem o próprio teste (../acoes.test.ts), e o envio sem JavaScript
 * só se prova num navegador.
 */
import { act, fireEvent, render, screen } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { entrar } from '../acoes'
import { MENSAGENS_DA_ENTRADA as MENSAGENS } from '../conteudo'
import { ENTRADA_VAZIA } from '../regras'
import type { EstadoDaEntrada } from '../tipos'
import { FormularioDeEntrada } from './FormularioDeEntrada'

vi.mock('../acoes', () => ({ entrar: vi.fn() }))

const acao = vi.mocked(entrar)
const EMAIL = 'ana@example.com'

const email = () => screen.getByLabelText('E-mail')
const senha = () => screen.getByLabelText('Senha', { selector: 'input' })
const botao = () => screen.getByRole('button', { name: /^Entra/ })
/** A linha de erro geral: a região que existe desde o começo, mesmo vazia. */
const aviso = () => document.querySelector('form > [role="alert"]')

const recusar = (mais: Partial<EstadoDaEntrada>) =>
  acao.mockResolvedValue({ ...ENTRADA_VAZIA, email: EMAIL, ...mais })

async function enviar() {
  fireEvent.change(email(), { target: { value: EMAIL } })
  fireEvent.change(senha(), { target: { value: 'qualquer texto' } })
  await act(async () => fireEvent.click(botao()))
}

beforeEach(() => {
  acao.mockReset()
  render(<FormularioDeEntrada avisoDaChegada={null} />)
})

describe('em repouso', () => {
  it('os dois campos têm o nome que a ação lê e o que o gerenciador de senhas preenche', () => {
    const lidos = [email(), senha()].map((campo) =>
      ['name', 'type', 'autocomplete'].map((atributo) => campo.getAttribute(atributo))
    )
    expect(lidos).toEqual([
      ['email', 'email', 'username'],
      ['senha', 'password', 'current-password'],
    ])
  })

  it('a região do aviso já existe, vazia, e os balões do navegador estão desligados', () => {
    expect(aviso()).toBeEmptyDOMElement()
    expect(document.querySelector('form')).toHaveAttribute('novalidate')
  })

  it('o que o servidor escreve já tem os campos e o botão de enviar', () => {
    const html = renderToString(<FormularioDeEntrada avisoDaChegada={null} />)
    expect(html).toContain('name="email"')
    expect(html).toContain('name="senha"')
    expect(html.match(/<button/g)).toHaveLength(1)
    expect(html).toContain('type="submit"')
  })
})

describe('recusada', () => {
  it('a ação recebe os dois campos como foram digitados', async () => {
    recusar({ aviso: MENSAGENS.recusada })
    await enviar()
    const formulario = acao.mock.calls[0]?.[1]
    expect([formulario?.get('email'), formulario?.get('senha')]).toEqual([EMAIL, 'qualquer texto'])
  })

  it('o aviso aparece, o e-mail fica no campo e a senha não', async () => {
    recusar({ aviso: MENSAGENS.recusada })
    await enviar()
    expect(aviso()).toHaveTextContent(MENSAGENS.recusada)
    expect(email()).toHaveValue(EMAIL)
    expect(senha()).toHaveValue('')
    expect(document.querySelector('[aria-invalid]')).toBeNull()
  })

  it.each([
    ['o e-mail', { email: MENSAGENS.emailInvalido, senha: MENSAGENS.semSenha }, email],
    ['a senha', { email: null, senha: MENSAGENS.semSenha }, senha],
  ] as const)('com erro de campo, o foco vai para %s, com a mensagem', async (_, erros, campo) => {
    recusar({ erros })
    await enviar()
    expect(campo()).toHaveFocus()
    expect(campo()).toHaveAccessibleDescription(erros.email ?? erros.senha)
    expect(aviso()).toBeEmptyDOMElement()
  })

  it('a mesma frase duas vezes some e volta, para ser anunciada de novo', async () => {
    recusar({ aviso: MENSAGENS.recusada })
    await enviar()
    const vistos: (string | null)[] = []
    const regiao = aviso()!
    const observador = new MutationObserver(() => vistos.push(regiao.textContent))
    observador.observe(regiao, { childList: true })
    await enviar()
    observador.disconnect()
    expect(vistos).toEqual(['', `!${MENSAGENS.recusada}`])
  })
})

describe('enviando', () => {
  it('avisa, guarda o foco e não envia de novo', async () => {
    let responder: (estado: EstadoDaEntrada) => void = () => {}
    acao.mockReturnValue(new Promise((pronto) => (responder = pronto)))
    botao().focus()
    await enviar()

    expect(botao()).toHaveTextContent('Entrando')
    expect(botao()).toHaveAttribute('aria-disabled', 'true')
    expect(botao()).toHaveFocus()
    expect(screen.getByRole('status')).toHaveTextContent('Entrando')

    await act(async () => fireEvent.click(botao()))
    await act(async () => fireEvent.submit(document.querySelector('form')!))
    await act(async () => responder({ ...ENTRADA_VAZIA, aviso: MENSAGENS.limite }))
    expect(acao).toHaveBeenCalledTimes(1)
    expect(botao()).toHaveTextContent('Entrar no painel')
    expect(botao()).not.toHaveAttribute('aria-disabled')
    expect(screen.getByRole('status')).toBeEmptyDOMElement()
  })
})
