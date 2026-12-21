import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { LinkDoInstagram } from './LinkDoInstagram'

/* O link para o Instagram da liga com aparência de botão (pagina-noticias, rodada 5, D5). */
describe('LinkDoInstagram', () => {
  it('leva ao perfil, em nova aba, sem passar a origem, e o nome avisa a nova aba', () => {
    render(<LinkDoInstagram variante="primario">Acompanhar no Instagram</LinkDoInstagram>)
    const link = screen.getByRole('link', {
      name: 'Acompanhar no Instagram (abre em nova aba)',
    })
    expect(link).toHaveAttribute('href', 'https://www.instagram.com/liacup.unb/')
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
    expect(link.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
  })

  it('a variante vira a aparência de botão do site', () => {
    render(<LinkDoInstagram variante="secundario">Instagram</LinkDoInstagram>)
    const link = screen.getByRole('link')
    expect(link.className).toContain('botao')
    expect(link.className).toContain('secundario')
  })
})
