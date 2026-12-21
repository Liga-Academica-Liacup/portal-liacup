import { render, screen, within } from '@testing-library/react'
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

  it('vazio, sem filtro escolhido: o título de nível 2, a frase, o Instagram, sem o filtro e sem cartão', () => {
    render(
      <ResultadoDasNoticias
        resultado={{ situacao: 'disponivel', itens: [] }}
        categoria={undefined}
      />
    )
    const regiao = screen.getByRole('status')
    expect(within(regiao).getByRole('heading', { level: 2 })).toHaveTextContent(
      'Nenhuma notícia publicada ainda.'
    )
    expect(regiao).toHaveTextContent('acompanhe a Liga no Instagram @liacup.unb.')
    expect(screen.getAllByRole('link').map((link) => link.getAttribute('href'))).toEqual([
      'https://www.instagram.com/liacup.unb/',
    ])
    expect(
      screen.getByRole('link', { name: 'Acompanhar no Instagram (abre em nova aba)' })
    ).toHaveAttribute('rel', 'noopener noreferrer')
    expect(screen.queryByRole('navigation')).toBeNull()
    expect(screen.queryByRole('article')).toBeNull()
  })

  it('categoria vazia: o título, a frase, o filtro, e "Ver todas as notícias" para /noticias', () => {
    render(
      <ResultadoDasNoticias
        resultado={{ situacao: 'disponivel', itens: [] }}
        categoria="paliativos"
      />
    )
    expect(within(screen.getByRole('status')).getByRole('heading', { level: 2 })).toHaveTextContent(
      'Nenhuma notícia nesta categoria ainda.'
    )
    expect(screen.getByRole('navigation', { name: 'Filtrar notícias por categoria' })).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Paliativos no geral' })).toHaveAttribute(
      'aria-current',
      'page'
    )
    const verTodas = screen.getByRole('link', { name: 'Ver todas as notícias' })
    expect(verTodas).toHaveAttribute('href', '/noticias')
    expect(verTodas.className).toContain('secundario')
    expect(screen.queryByRole('article')).toBeNull()
  })

  it.each([
    [undefined, '/noticias'],
    ['liga', '/noticias?categoria=liga'],
  ] as const)(
    'indisponível (categoria %j): a frase da Q4 em título e apoio, "Tentar de novo" para %s e o Instagram, sem filtro',
    (categoria, endereco) => {
      render(
        <ResultadoDasNoticias resultado={{ situacao: 'indisponivel' }} categoria={categoria} />
      )
      const regiao = screen.getByRole('status')
      expect(within(regiao).getByRole('heading', { level: 2 })).toHaveTextContent(
        'Não conseguimos carregar as notícias agora.'
      )
      expect(regiao).toHaveTextContent(
        'Não conseguimos carregar as notícias agora.Tente de novo em alguns minutos.'
      )
      expect(screen.queryByRole('alert')).toBeNull()
      const tentar = screen.getByRole('link', { name: 'Tentar de novo' })
      expect(tentar).toHaveAttribute('href', endereco)
      expect(tentar).not.toHaveAttribute('target')
      expect(tentar.className).toContain('primario')
      expect(
        screen.getByRole('link', { name: 'Acompanhar no Instagram (abre em nova aba)' }).className
      ).toContain('secundario')
      expect(screen.queryByRole('navigation')).toBeNull()
      expect(screen.queryByRole('article')).toBeNull()
    }
  )
})

describe('CarregandoNoticias', () => {
  it('anuncia "Carregando as notícias." ao leitor de tela, e só isso', () => {
    render(<CarregandoNoticias categoria={undefined} />)
    expect(screen.getByRole('status')).toHaveTextContent(/^Carregando as notícias\.$/)
    expect(screen.queryByRole('heading')).toBeNull()
    expect(screen.queryByRole('article')).toBeNull()
  })

  it('o filtro fica na tela, com a categoria do endereço como a atual', () => {
    render(<CarregandoNoticias categoria="liga" />)
    const filtro = screen.getByRole('navigation', { name: 'Filtrar notícias por categoria' })
    expect(within(filtro).getByRole('link', { name: 'Notícias da liga' })).toHaveAttribute(
      'aria-current',
      'page'
    )
  })

  it('três cartões fantasma na grade real, com a classe do cartão real, escondidos do leitor de tela', () => {
    const { container } = render(<CarregandoNoticias categoria={undefined} />)
    const fantasmas = container.querySelectorAll('[data-fantasma="noticia"]')
    expect(fantasmas).toHaveLength(3)
    for (const fantasma of Array.from(fantasmas)) {
      expect(fantasma.className).toContain('cartao')
      expect(fantasma.className).not.toContain('comDestino')
      expect(fantasma.closest('[aria-hidden="true"]')).not.toBeNull()
      expect(fantasma.textContent).toBe('')
    }
    const grade = fantasmas[0]?.parentElement?.parentElement
    expect(grade?.className).toContain('grade')
  })
})
