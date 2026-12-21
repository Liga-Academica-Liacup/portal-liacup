import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { FiltroDeCategorias } from './FiltroDeCategorias'

/* O filtro por links, com endereço próprio (change pagina-noticias, D5). */
describe('FiltroDeCategorias', () => {
  const links = () => within(screen.getByRole('navigation')).getAllByRole('link')

  it('três links, cada um com o endereço da opção', () => {
    render(<FiltroDeCategorias escolhida={undefined} />)
    expect(links().map((link) => [link.textContent, link.getAttribute('href')])).toEqual([
      ['Todas', '/noticias'],
      ['Notícias da liga', '/noticias?categoria=liga'],
      ['Paliativos no geral', '/noticias?categoria=paliativos'],
    ])
  })

  it.each([
    [undefined, 'Todas'],
    ['liga', 'Notícias da liga'],
    ['paliativos', 'Paliativos no geral'],
  ] as const)('com %j escolhida, só "%s" é anunciada como a atual', (escolhida, rotulo) => {
    render(<FiltroDeCategorias escolhida={escolhida} />)
    const atuais = links().filter((link) => link.getAttribute('aria-current') === 'page')
    expect(atuais.map((link) => link.textContent)).toEqual([rotulo])
  })

  it('a navegação do filtro tem nome próprio, diferente da navegação principal', () => {
    render(<FiltroDeCategorias escolhida={undefined} />)
    expect(screen.getByRole('navigation', { name: 'Filtrar notícias por categoria' })).toBeTruthy()
  })
})
