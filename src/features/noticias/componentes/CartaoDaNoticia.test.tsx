import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { NoticiaPublica } from '../tipos'
import { CartaoDaNoticia } from './CartaoDaNoticia'

const noticia = (extra: Partial<NoticiaPublica> = {}): NoticiaPublica => ({
  id: 'a',
  titulo: 'Liga abre inscrições para o Cine Paliativo',
  resumo: 'Sessão comentada seguida de roda de conversa.',
  imagemUrl: null,
  linkExterno: null,
  dataNoticia: '2026-08-10',
  categoria: 'liga',
  fonte: 'Diretoria de Comunicação',
  ...extra,
})

describe('CartaoDaNoticia', () => {
  it('com link externo, o título de nível 2 é o link, que abre em nova aba sem passar a origem', () => {
    render(<CartaoDaNoticia noticia={noticia({ linkExterno: 'https://example.com/a' })} />)
    const titulo = screen.getByRole('heading', { level: 2 })
    const link = within(titulo).getByRole('link', {
      name: 'Liga abre inscrições para o Cine Paliativo (abre em nova aba)',
    })
    expect(link).toHaveAttribute('href', 'https://example.com/a')
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
    const icone = link.querySelector('svg')
    expect(icone).toHaveAttribute('aria-hidden', 'true')
  })

  it('sem link externo, o título é texto, sem link e sem ícone', () => {
    render(<CartaoDaNoticia noticia={noticia()} />)
    const titulo = screen.getByRole('heading', {
      level: 2,
      name: 'Liga abre inscrições para o Cine Paliativo',
    })
    expect(within(titulo).queryByRole('link')).toBeNull()
    expect(titulo.querySelector('svg')).toBeNull()
  })

  it('mostra a etiqueta da categoria, o resumo e "data · fonte"', () => {
    render(<CartaoDaNoticia noticia={noticia({ categoria: 'paliativos' })} />)
    expect(screen.getByText('Paliativos no geral')).toBeInTheDocument()
    expect(screen.getByText('Sessão comentada seguida de roda de conversa.')).toBeInTheDocument()
    expect(screen.getByText('10 ago 2026 · Diretoria de Comunicação')).toBeInTheDocument()
  })

  it('sem fonte, só a data; sem resumo, sem parágrafo vazio; categoria desconhecida, sem etiqueta', () => {
    const { container } = render(
      <CartaoDaNoticia noticia={noticia({ fonte: null, resumo: null, categoria: null })} />
    )
    expect(screen.getByText('10 ago 2026')).toBeInTheDocument()
    expect(screen.queryByText('Notícias da liga')).toBeNull()
    expect(container.querySelectorAll('p')).toHaveLength(1)
  })

  it('é um artigo, sem área de imagem (Q6 (a))', () => {
    const { container } = render(
      <CartaoDaNoticia noticia={noticia({ imagemUrl: 'https://example.com/i.png' })} />
    )
    expect(screen.getByRole('article')).toBeInTheDocument()
    expect(container.querySelector('img')).toBeNull()
  })
})
