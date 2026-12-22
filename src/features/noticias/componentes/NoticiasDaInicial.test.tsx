import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { NoticiaPublica } from '../tipos'
import { CartaoDaNoticia } from './CartaoDaNoticia'
import { NoticiasDaInicial } from './NoticiasDaInicial'

/* O bloco das notícias da inicial (change inicio-com-agenda-e-noticias, D4 e D5). */
const noticia = (id: string): NoticiaPublica => ({
  id,
  titulo: `Notícia ${id}`,
  resumo: null,
  imagemUrl: null,
  linkExterno: null,
  dataNoticia: '2026-08-10',
  categoria: 'liga',
  fonte: null,
})

describe('NoticiasDaInicial', () => {
  it.each([1, 2, 3])('com %i notícia(s): os cartões na ordem recebida, em nível 3', (quantas) => {
    const itens = ['a', 'b', 'c'].slice(0, quantas).map(noticia)
    render(<NoticiasDaInicial resultado={{ situacao: 'disponivel', itens }} />)
    const secao = screen.getByRole('region', { name: 'O que anda acontecendo' })
    expect(within(secao).getByText('Notícias')).toBeInTheDocument()
    expect(within(screen.getByRole('list')).getAllByRole('listitem')).toHaveLength(quantas)
    expect(screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual(
      itens.map((item) => item.titulo)
    )
    expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(1)
    const todas = screen.getByRole('link', { name: 'Todas as notícias' })
    expect(todas).toHaveAttribute('href', '/noticias')
    expect(todas.className).toContain('secundario')
  })

  it('vazio: o painel com o Instagram, e nenhum link para a página vazia', () => {
    const { container } = render(
      <NoticiasDaInicial resultado={{ situacao: 'disponivel', itens: [] }} />
    )
    const estado = screen.getByRole('status')
    expect(within(estado).getByRole('heading', { level: 3 })).toHaveTextContent(
      /^Nenhuma notícia publicada ainda\.$/
    )
    expect(
      within(estado).getByText(
        'As notícias da Liga vão aparecer aqui. Enquanto isso, acompanhe a Liga no Instagram @liacup.unb.'
      )
    ).toBeInTheDocument()
    expect(screen.getByRole('link')).toHaveAccessibleName(
      'Acompanhar no Instagram (abre em nova aba)'
    )
    expect(container.querySelector('[class*="painel"]')).not.toBeNull()
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('O que anda acontecendo')
  })

  it('indisponível: o painel com só "Tentar de novo", para a inicial; "Todas as notícias" fica', () => {
    render(<NoticiasDaInicial resultado={{ situacao: 'indisponivel' }} />)
    expect(screen.getByRole('status')).toHaveTextContent(
      'Não conseguimos carregar as notícias agora.'
    )
    expect(screen.getByText('Tente de novo em alguns minutos.')).toBeInTheDocument()
    expect(screen.getAllByRole('link').map((l) => [l.textContent, l.getAttribute('href')])).toEqual(
      [
        ['Todas as notícias', '/noticias'],
        ['Tentar de novo', '/'],
      ]
    )
    expect(screen.queryByRole('article')).toBeNull()
  })
})

describe('CartaoDaNoticia: o nível do título', () => {
  it('é 2 por padrão e 3 quando pedido, com a mesma classe', () => {
    const { container } = render(<CartaoDaNoticia noticia={noticia('a')} />)
    const padrao = container.innerHTML
    expect(screen.getByRole('heading', { level: 2 })).toBeInTheDocument()
    const nivel3 = render(<CartaoDaNoticia noticia={noticia('a')} nivelDoTitulo={3} />)
    expect(nivel3.container.innerHTML).toBe(padrao.replaceAll('h2', 'h3'))
  })
})
