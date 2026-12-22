import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { FraseComInstagram } from './FraseComInstagram'

/* A frase com o @ da liga como link (change inicio-com-agenda-e-noticias, D5b). */
describe('FraseComInstagram', () => {
  it.each([
    ['no fim, com o ponto', 'Acompanhe @liacup.unb.', '@liacup.unb.'],
    ['no meio, com vírgula', 'Em @liacup.unb, sempre.', '@liacup.unb,'],
    ['no meio, sem pontuação', 'Siga @liacup.unb hoje.', '@liacup.unb'],
  ])('%s: o texto não muda, e a pontuação não se separa do link', (_nome, texto, trecho) => {
    const { container } = render(<FraseComInstagram texto={texto} fundo="claro" />)
    expect(container.textContent).toBe(texto)
    const link = screen.getByRole('link', {
      name: 'Instagram da LIACUP, @liacup.unb (abre em nova aba)',
    })
    expect(link).toHaveTextContent(/^@liacup\.unb$/)
    expect(link).toHaveAttribute('href', 'https://www.instagram.com/liacup.unb/')
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
    expect(link.parentElement?.textContent).toBe(trecho)
  })

  it('frase sem o @: só o texto, sem link', () => {
    const { container } = render(<FraseComInstagram texto="Volte logo." fundo="claro" />)
    expect(container.innerHTML).toBe('Volte logo.')
  })

  it('cada fundo tem as próprias cores', () => {
    const trecho = (fundo: 'claro' | 'escuro') =>
      render(<FraseComInstagram texto="@liacup.unb" fundo={fundo} />).container.innerHTML
    expect(trecho('claro')).not.toContain('noEscuro')
    expect(trecho('escuro')).toContain('noEscuro')
  })
})
