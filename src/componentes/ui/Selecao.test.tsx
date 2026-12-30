import { render, screen } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { Selecao } from './Selecao'

const OPCOES = [
  { valor: 'manha', rotulo: 'Manhã' },
  { valor: 'tarde', rotulo: 'Tarde' },
]

describe('Selecao', () => {
  it('associa o rótulo ao select, com as opções e o nome que vai no formulário', () => {
    render(<Selecao rotulo="Turno" nome="turno" opcoes={OPCOES} valorInicial="tarde" />)
    const controle = screen.getByLabelText('Turno')
    expect(controle.tagName).toBe('SELECT')
    expect(controle).toHaveAttribute('name', 'turno')
    expect(controle).toHaveValue('tarde')
    expect(screen.getAllByRole('option').map((o) => o.textContent)).toEqual(['', 'Manhã', 'Tarde'])
  })

  it.each([undefined, '', 'noite'])('com o valor de partida %s, nada fica escolhido', (valor) => {
    render(<Selecao rotulo="Turno" opcoes={OPCOES} valorInicial={valor} />)
    expect(screen.getByLabelText('Turno')).toHaveValue('')
  })

  it('sem escolha, mostra o texto pedido, e o valor continua vazio', () => {
    render(<Selecao rotulo="Turno" opcoes={OPCOES} textoSemEscolha="Escolha" />)
    expect(screen.getByLabelText('Turno')).toHaveDisplayValue('Escolha')
    expect(screen.getByLabelText('Turno')).toHaveValue('')
  })

  it('já sai do servidor com o valor escolhido, para funcionar sem JavaScript', () => {
    const html = renderToString(<Selecao rotulo="Turno" opcoes={OPCOES} valorInicial="tarde" />)
    expect(html).toMatch(/<option value="tarde" selected="">/)
  })

  it('liga a ajuda e o erro ao select, e o marca como inválido', () => {
    render(<Selecao rotulo="Turno" opcoes={OPCOES} ajuda="O do encontro." erro="Escolha um." />)
    const controle = screen.getByLabelText('Turno')
    expect(controle).toBeInvalid()
    expect(controle).toHaveAccessibleDescription('O do encontro. Escolha um.')
  })

  it('obrigatório e desabilitado chegam ao leitor de tela', () => {
    render(<Selecao rotulo="Turno" opcoes={OPCOES} obrigatorio desabilitado />)
    const controle = screen.getByLabelText('Turno')
    expect(controle).toBeRequired()
    expect(controle).toBeDisabled()
  })
})
