import { readFileSync } from 'node:fs'
import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { Campo } from './Campo'

describe('Campo', () => {
  it('associa o rotulo ao controle', () => {
    render(<Campo rotulo="Seu nome" />)
    const controle = screen.getByLabelText('Seu nome')
    expect(controle).toBeInTheDocument()
    expect(controle.tagName).toBe('INPUT')
  })

  it('liga o texto de ajuda ao controle', () => {
    render(<Campo rotulo="E-mail" ajuda="Usamos so para responder voce." />)
    const controle = screen.getByLabelText('E-mail')
    const ajuda = screen.getByText('Usamos so para responder voce.')
    expect(controle.getAttribute('aria-describedby')).toContain(ajuda.id)
  })

  it('anuncia o erro e marca o controle como invalido', () => {
    render(<Campo rotulo="E-mail" erro="Informe um e-mail valido." />)
    const controle = screen.getByLabelText('E-mail')
    const erro = screen.getByRole('alert')
    expect(controle).toHaveAttribute('aria-invalid', 'true')
    expect(controle.getAttribute('aria-describedby')).toContain(erro.id)
    expect(erro).toHaveAttribute('aria-live', 'polite')
  })

  it('o erro nao depende so de cor: tem texto e icone', () => {
    render(<Campo rotulo="E-mail" erro="Informe um e-mail valido." />)
    const erro = screen.getByRole('alert')
    expect(erro).toHaveTextContent('Informe um e-mail valido.')
    expect(erro.querySelector('[aria-hidden="true"]')).toBeInTheDocument()
  })

  it('nao marca como invalido quando nao ha erro', () => {
    render(<Campo rotulo="Seu nome" />)
    expect(screen.getByLabelText('Seu nome')).not.toHaveAttribute('aria-invalid')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('junta ajuda e erro no mesmo aria-describedby', () => {
    render(<Campo rotulo="E-mail" ajuda="Sem espacos." erro="Invalido." />)
    const descritoPor = screen.getByLabelText('E-mail').getAttribute('aria-describedby') ?? ''
    expect(descritoPor.split(' ')).toHaveLength(2)
  })

  it('dois campos com o mesmo rotulo nao colidem', () => {
    render(
      <>
        <Campo rotulo="Nome" />
        <Campo rotulo="Nome" />
      </>
    )
    const campos = screen.getAllByLabelText('Nome')
    expect(campos).toHaveLength(2)
    expect(campos[0]?.id).not.toBe(campos[1]?.id)
  })

  it('mantem o rotulo para leitor de tela quando escondido da tela', () => {
    render(<Campo rotulo="Buscar" rotuloEscondido />)
    expect(screen.getByLabelText('Buscar')).toBeInTheDocument()
    expect(screen.getByText('Buscar').className).toContain('rotuloEscondido')
  })

  it('desenha textarea quando o tipo pede', () => {
    render(<Campo rotulo="Mensagem" tipo="textarea" />)
    expect(screen.getByLabelText('Mensagem').tagName).toBe('TEXTAREA')
  })

  it('desenha input de e-mail quando o tipo pede', () => {
    render(<Campo rotulo="E-mail" tipo="email" />)
    expect(screen.getByLabelText('E-mail')).toHaveAttribute('type', 'email')
  })

  it('desabilitado: perceptivel programaticamente e fora da ordem de tabulacao', () => {
    render(<Campo rotulo="Nome" desabilitado />)
    const controle = screen.getByLabelText('Nome')
    expect(controle).toBeDisabled()
    controle.focus()
    expect(controle).not.toHaveFocus()
  })

  it('erro e desabilitado ao mesmo tempo: o erro continua visivel', () => {
    render(<Campo rotulo="Nome" erro="Campo obrigatorio." desabilitado />)
    expect(screen.getByLabelText('Nome')).toBeDisabled()
    expect(screen.getByRole('alert')).toHaveTextContent('Campo obrigatorio.')
  })

  it('e alcancavel por Tab quando habilitado', () => {
    render(<Campo rotulo="Nome" />)
    const controle = screen.getByLabelText('Nome')
    controle.focus()
    expect(controle).toHaveFocus()
  })

  it('com tamanho maximo, o navegador para de digitar nele; sem, nao ha limite', () => {
    const { rerender } = render(<Campo rotulo="Busca" tamanhoMaximo={60} />)
    expect(screen.getByLabelText('Busca')).toHaveAttribute('maxlength', '60')
    rerender(<Campo rotulo="Busca" />)
    expect(screen.getByLabelText('Busca')).not.toHaveAttribute('maxlength')
  })

  it('avisa quem o usa quando o valor muda', () => {
    const aoMudar = vi.fn()
    render(<Campo rotulo="Nome" valor="" aoMudar={aoMudar} />)
    fireEvent.change(screen.getByLabelText('Nome'), { target: { value: 'Ana' } })
    expect(aoMudar).toHaveBeenCalledWith('Ana')
  })

  it('comeca com o valor inicial e diz ao navegador o que preencher', () => {
    render(<Campo rotulo="E-mail" valorInicial="ana@example.com" preenchimento="username" />)
    const controle = screen.getByLabelText('E-mail')
    expect(controle).toHaveValue('ana@example.com')
    expect(controle).toHaveAttribute('autocomplete', 'username')
    fireEvent.change(controle, { target: { value: 'bia@example.com' } })
    expect(controle).toHaveValue('bia@example.com')
  })

  it.each([
    ['data', 'date', '2026-12-31'],
    ['hora', 'time', '19:00'],
    ['link', 'url', 'https://example.com'],
  ] as const)(
    'o tipo %s usa o campo do navegador, com o valor de partida',
    (tipo, tipoNativo, valor) => {
      render(<Campo rotulo="Campo" tipo={tipo} nome="campo" valorInicial={valor} />)
      const controle = screen.getByLabelText('Campo')
      expect(controle).toHaveAttribute('type', tipoNativo)
      expect(controle).toHaveValue(valor)
    }
  )

  it('o obrigatório chega ao leitor de tela, sem o balão do navegador', () => {
    render(<Campo rotulo="Título" obrigatorio />)
    expect(screen.getByLabelText('Título')).toHaveAttribute('aria-required', 'true')
    expect(screen.getByLabelText('Título')).not.toHaveAttribute('required')
  })
})

/* O tipo `senha` (change recuperar-a-senha, D7; spec entrada-no-painel, "Mostrar a
   senha" e "O campo de senha"). */
describe('Campo de senha', () => {
  const senha = (mais: { erro?: string; desabilitado?: boolean } = {}) => (
    <Campo
      rotulo="Senha"
      tipo="senha"
      rotulosDaSenha={{ mostrar: 'Mostrar senha', ocultar: 'Ocultar senha' }}
      preenchimento="current-password"
      {...mais}
    />
  )
  const caixa = () => screen.getByLabelText('Senha', { selector: 'input' })

  it('nasce escondida, e o botao mostra e esconde sem perder o que se digitou', () => {
    render(senha())
    expect(caixa()).toHaveAttribute('type', 'password')
    fireEvent.change(caixa(), { target: { value: 'qualquer texto' } })

    fireEvent.click(screen.getByRole('button', { name: 'Mostrar senha' }))
    expect(caixa()).toHaveAttribute('type', 'text')
    expect(caixa()).toHaveValue('qualquer texto')

    fireEvent.click(screen.getByRole('button', { name: 'Ocultar senha' }))
    expect(caixa()).toHaveAttribute('type', 'password')
    expect(caixa()).toHaveValue('qualquer texto')
  })

  it('o estado vai no nome do botao, e nao tambem no aria-pressed', () => {
    render(senha())
    expect(screen.getByRole('button')).toHaveAccessibleName('Mostrar senha')
    fireEvent.click(screen.getByRole('button'))
    expect(screen.getByRole('button')).toHaveAccessibleName('Ocultar senha')
    expect(screen.getByRole('button')).not.toHaveAttribute('aria-pressed')
  })

  it('olho aberto com a senha escondida, e riscado com ela a mostra', () => {
    render(senha())
    const desenho = () => screen.getByRole('button').querySelector('svg')
    expect(desenho()).toHaveAttribute('data-icone', 'olho')
    fireEvent.click(screen.getByRole('button'))
    expect(desenho()).toHaveAttribute('data-icone', 'olho-riscado')
  })

  it('o mouse e o toque nao tiram o foco da caixa; pelo teclado, ele fica no botao', () => {
    render(senha())
    const botao = screen.getByRole('button')
    caixa().focus()
    /* O navegador so move o foco para o botao se ninguem cancelar o mousedown. */
    if (fireEvent.mouseDown(botao)) botao.focus()
    fireEvent.click(botao)
    expect(caixa()).toHaveFocus()

    botao.focus()
    fireEvent.click(botao)
    expect(botao).toHaveFocus()
  })

  it('o cursor volta para onde estava, mesmo com o navegador zerando-o ao medir a caixa', () => {
    render(senha())
    fireEvent.change(caixa(), { target: { value: 'qualquer texto' } })
    const controle = caixa() as HTMLInputElement
    controle.setSelectionRange(3, 8, 'backward')
    /* O que o Chromium faz, e o jsdom não: a primeira medida depois da troca zera o cursor. */
    const medir = vi.spyOn(controle, 'getBoundingClientRect').mockImplementation(() => {
      controle.setSelectionRange(0, 0)
      return new DOMRect()
    })
    fireEvent.click(screen.getByRole('button'))
    expect(medir).toHaveBeenCalled()
    expect([controle.selectionStart, controle.selectionEnd]).toEqual([3, 8])
    expect(controle.selectionDirection).toBe('backward')
  })

  it('mostrar nao envia o formulario', () => {
    const aoEnviar = vi.fn((evento: { preventDefault: () => void }) => evento.preventDefault())
    render(<form onSubmit={aoEnviar}>{senha()}</form>)
    fireEvent.click(screen.getByRole('button'))
    expect(aoEnviar).not.toHaveBeenCalled()
  })

  it('sem JavaScript, a caixa vai sozinha: o botao nao faria nada', () => {
    const html = renderToString(senha())
    expect(html).toContain('type="password"')
    expect(html).not.toContain('<button')
  })

  it('o gerenciador de senhas a reconhece, e colar nao e impedido', () => {
    render(senha())
    expect(caixa()).toHaveAttribute('autocomplete', 'current-password')
    expect(fireEvent.paste(caixa())).toBe(true)
  })

  it('a mostra, a revisao ortografica e as maiusculas automaticas continuam desligadas', () => {
    render(senha())
    fireEvent.click(screen.getByRole('button'))
    expect(caixa()).toHaveAttribute('spellcheck', 'false')
    expect(caixa()).toHaveAttribute('autocapitalize', 'none')
  })

  it('o erro e lido junto com a caixa, como nos outros tipos', () => {
    render(senha({ erro: 'Digite a senha.' }))
    expect(caixa()).toHaveAttribute('aria-invalid', 'true')
    expect(caixa()).toHaveAccessibleDescription('Digite a senha.')
  })

  it('desabilitada, a caixa e o botao ficam desabilitados', () => {
    render(senha({ desabilitado: true }))
    expect(caixa()).toBeDisabled()
    expect(screen.getByRole('button')).toBeDisabled()
  })
})

/* O CSS nao roda no jsdom: a regra se confere no texto, e a medida, no navegador. */
it('no erro de duas linhas, o icone fica na altura da primeira', () => {
  const css = readFileSync('src/componentes/ui/Campo.module.css', 'utf8')
  expect(css).toMatch(/\.erro \{[^}]*align-items: flex-start;/)
})
