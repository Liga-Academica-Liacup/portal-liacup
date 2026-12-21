import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { NoticiaPublica } from '../tipos'
import { CarregandoNoticias } from './CarregandoNoticias'
import { ResultadoDasNoticias } from './ResultadoDasNoticias'

/* Os estados da página (change pagina-noticias, D7), com o resultado da camada. */
const noticia = (id: string, extra: Partial<NoticiaPublica> = {}): NoticiaPublica => ({
  id,
  titulo: `Notícia ${id}`,
  resumo: null,
  imagemUrl: null,
  linkExterno: null,
  dataNoticia: '2026-08-10',
  categoria: 'liga',
  fonte: null,
  ...extra,
})

describe('ResultadoDasNoticias', () => {
  it('com notícias: o filtro e um cartão por notícia, na ordem recebida', () => {
    render(
      <ResultadoDasNoticias
        resultado={{ situacao: 'disponivel', itens: [noticia('a'), noticia('b'), noticia('c')] }}
        categoria={undefined}
      />
    )
    expect(screen.getByRole('navigation', { name: 'Filtrar notícias por categoria' })).toBeTruthy()
    expect(screen.getAllByRole('article')).toHaveLength(3)
    expect(screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)).toEqual([
      'Notícia a',
      'Notícia b',
      'Notícia c',
    ])
  })

  it('vazio, sem filtro escolhido: o texto do vazio, sem o filtro e sem cartão', () => {
    render(
      <ResultadoDasNoticias
        resultado={{ situacao: 'disponivel', itens: [] }}
        categoria={undefined}
      />
    )
    expect(screen.getByRole('status')).toHaveTextContent('Nenhuma notícia publicada ainda.')
    expect(screen.queryByRole('navigation')).toBeNull()
    expect(screen.queryByRole('article')).toBeNull()
  })

  it('categoria vazia: o texto da categoria vazia, com o filtro para escolher outra', () => {
    render(
      <ResultadoDasNoticias
        resultado={{ situacao: 'disponivel', itens: [] }}
        categoria="paliativos"
      />
    )
    expect(screen.getByRole('status')).toHaveTextContent('Nenhuma notícia nesta categoria ainda.')
    expect(screen.getByRole('navigation', { name: 'Filtrar notícias por categoria' })).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Paliativos no geral' })).toHaveAttribute(
      'aria-current',
      'page'
    )
    expect(screen.queryByRole('article')).toBeNull()
  })

  it.each([undefined, 'liga'] as const)(
    'indisponível (categoria %j): a frase neutra, sem o filtro e sem cartão',
    (categoria) => {
      const { container } = render(
        <ResultadoDasNoticias resultado={{ situacao: 'indisponivel' }} categoria={categoria} />
      )
      expect(screen.getByRole('alert')).toHaveTextContent(
        'Não conseguimos carregar as notícias agora. Tente de novo em alguns minutos.'
      )
      expect(screen.queryByRole('navigation')).toBeNull()
      expect(screen.queryByRole('article')).toBeNull()
      expect(container.textContent).toBe(
        'Não conseguimos carregar as notícias agora. Tente de novo em alguns minutos.'
      )
    }
  )
})

describe('CarregandoNoticias', () => {
  it('anuncia "Carregando as notícias." ao leitor de tela', () => {
    render(<CarregandoNoticias />)
    expect(screen.getByRole('status')).toHaveTextContent('Carregando as notícias.')
  })
})
