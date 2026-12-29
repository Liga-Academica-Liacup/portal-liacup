/*
 * AS DUAS TELAS DA RECUPERAÇÃO (change recuperar-a-senha, D4, D5 e D8; spec entrada-no-painel), com
 * as ações trocadas por falsas. As de verdade têm o próprio teste, e o envio sem JavaScript só se
 * prova num navegador.
 */
import { act, fireEvent, render, screen } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { LadoDoPainel } from '@/lib/utils/LadoDoPainel'
import { pedirLink, trocarSenha } from '../acoes-da-recuperacao'
import { MENSAGENS_DA_ENTRADA, MENSAGENS_DA_RECUPERACAO as MENSAGENS } from '../conteudo'
import { PEDIDO_VAZIO, TROCA_VAZIA } from '../regras'
import type { EstadoDaTroca } from '../tipos'
import { FormularioDaTroca } from './FormularioDaTroca'
import { FormularioDoPedido } from './FormularioDoPedido'

vi.mock('../acoes-da-recuperacao', () => ({ pedirLink: vi.fn(), trocarSenha: vi.fn() }))

const EMAIL = 'ana@example.com'
const CODIGO = 'codigo-inventado-para-o-teste'
const aviso = () => document.querySelector('form > [role="alert"]')
const enviar = (nome: string) =>
  act(async () => fireEvent.click(screen.getByRole('button', { name: nome })))

beforeEach(() => {
  vi.mocked(pedirLink).mockReset()
  vi.mocked(trocarSenha).mockReset()
})

describe('o pedido do link', () => {
  const email = () => screen.getByLabelText('E-mail')
  async function pedir() {
    fireEvent.change(email(), { target: { value: EMAIL } })
    await enviar('Enviar o link')
  }
  beforeEach(() => void render(<FormularioDoPedido />))

  it('diz o que digitar, e a ação recebe o e-mail', async () => {
    expect(screen.getByText('Digite o e-mail da sua conta do painel.')).toBeVisible()
    expect(email()).toHaveAttribute('autocomplete', 'username')
    vi.mocked(pedirLink).mockResolvedValue({ ...PEDIDO_VAZIO, situacao: 'pedido', email: EMAIL })
    await pedir()
    expect(vi.mocked(pedirLink).mock.calls[0]?.[1].get('email')).toBe(EMAIL)
  })

  it('a resposta toma o lugar do formulário, e o foco vai para ela', async () => {
    vi.mocked(pedirLink).mockResolvedValue({ ...PEDIDO_VAZIO, situacao: 'pedido', email: EMAIL })
    await pedir()
    expect(screen.getByText(MENSAGENS.respostaUnica)).toHaveFocus()
    expect(document.querySelector('form')).toBeNull()
    expect(document.body).not.toHaveTextContent(EMAIL)
  })

  it('indisponível: avisa, e o e-mail fica no campo', async () => {
    vi.mocked(pedirLink).mockResolvedValue({
      ...PEDIDO_VAZIO,
      situacao: 'indisponivel',
      email: EMAIL,
    })
    await pedir()
    expect(aviso()).toHaveTextContent(MENSAGENS.pedidoIndisponivel)
    expect(email()).toHaveValue(EMAIL)
  })

  it('e-mail fora da forma: o erro no campo, com o foco nele', async () => {
    const erro = MENSAGENS_DA_ENTRADA.emailInvalido
    vi.mocked(pedirLink).mockResolvedValue({ ...PEDIDO_VAZIO, email: 'sem-arroba', erro })
    await pedir()
    expect(email()).toHaveFocus()
    expect(email()).toHaveAccessibleDescription(erro)
    expect(aviso()).toBeEmptyDOMElement()
  })
})

describe('a troca da senha', () => {
  const senha = () => screen.getByLabelText('Senha nova')
  const responder = (mais: Partial<EstadoDaTroca>) =>
    vi.mocked(trocarSenha).mockResolvedValue({ ...TROCA_VAZIA, ...mais })
  beforeEach(() => void render(<FormularioDaTroca codigo={CODIGO} />))

  it('um campo só, com o olho, a ajuda e o que o gerenciador de senhas gera', () => {
    expect(document.querySelectorAll('input:not([type="hidden"])')).toHaveLength(1)
    expect(senha()).toHaveAttribute('autocomplete', 'new-password')
    expect(senha()).toHaveAccessibleDescription('Pelo menos 12 caracteres. Uma frase serve.')
    expect(screen.getByRole('button', { name: 'Mostrar senha' })).toBeVisible()
  })

  it('o código vai à ação, escondido, e não aparece na tela', async () => {
    responder({ situacao: 'limite' })
    fireEvent.change(senha(), { target: { value: 'uma frase comum' } })
    await enviar('Trocar a senha')
    const formulario = vi.mocked(trocarSenha).mock.calls[0]?.[1]
    expect([formulario?.get('codigo'), formulario?.get('senha')]).toEqual([
      CODIGO,
      'uma frase comum',
    ])
    expect(document.querySelector('input[name="codigo"]')).toHaveAttribute('type', 'hidden')
    expect(document.body).not.toHaveTextContent(CODIGO)
  })

  it.each([
    ['limite', MENSAGENS.limiteDaTroca, 0],
    ['indisponivel', MENSAGENS.trocaIndisponivel, 1],
  ] as const)(
    '%s: a frase, e o caminho para pedir outro link quando ela o cita',
    async (...caso) => {
      const [situacao, frase, links] = caso
      responder({ situacao })
      await enviar('Trocar a senha')
      expect(aviso()).toHaveTextContent(frase)
      expect(screen.queryAllByRole('link', { name: 'Pedir outro link' })).toHaveLength(links)
    }
  )

  it('senha curta: o erro no campo, com o foco nele, e o código continua no formulário', async () => {
    responder({ erro: MENSAGENS.senhaCurta })
    await enviar('Trocar a senha')
    expect(senha()).toHaveFocus()
    expect(senha()).toHaveAccessibleDescription(
      `Pelo menos 12 caracteres. Uma frase serve. ${MENSAGENS.senhaCurta}`
    )
    expect(document.querySelector('input[name="codigo"]')).toHaveValue(CODIGO)
  })

  it.each([
    ['vencido', MENSAGENS.linkVencido],
    ['sem-acesso', MENSAGENS_DA_ENTRADA.semAcesso],
  ] as const)('%s: sai o formulário, e o foco vai ao caminho para pedir outro', async (...caso) => {
    const [situacao, frase] = caso
    responder({ situacao })
    await enviar('Trocar a senha')
    expect(document.querySelector('form')).toBeNull()
    expect(screen.getByRole('alert')).toHaveTextContent(frase)
    const link = screen.getByRole('link', { name: 'Pedir outro link' })
    expect(link).toHaveFocus()
    expect(link).toHaveAttribute('href', '/recuperar-senha')
  })
})

it('na prévia, o caminho para pedir outro link tem o /painel', async () => {
  vi.mocked(trocarSenha).mockResolvedValue({ ...TROCA_VAZIA, situacao: 'vencido' })
  render(<FormularioDaTroca codigo={CODIGO} />, {
    wrapper: ({ children }) => <LadoDoPainel lado="junto">{children}</LadoDoPainel>,
  })
  await enviar('Trocar a senha')
  expect(screen.getByRole('link', { name: 'Pedir outro link' })).toHaveAttribute(
    'href',
    '/painel/recuperar-senha'
  )
})

it('o que o servidor escreve já tem os campos e o botão de enviar', () => {
  const troca = renderToString(<FormularioDaTroca codigo={CODIGO} />)
  for (const trecho of ['name="codigo"', 'name="senha"', 'type="submit"'])
    expect(troca).toContain(trecho)
  const pedido = renderToString(<FormularioDoPedido />)
  for (const trecho of ['name="email"', 'type="submit"']) expect(pedido).toContain(trecho)
})
