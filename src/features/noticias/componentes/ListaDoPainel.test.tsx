/* A LISTA DO PAINEL (change painel-de-noticias, D6 e D7), em cada estado. */
import { act, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { ListaDoPainel as Lista, NoticiaDaLista } from '../tipos'
import { ListaDoPainel } from './ListaDoPainel'

const id = (n: number) => `0b9f6a52-7a0e-4c57-9f0e-${String(n).padStart(12, '0')}`
const noticia = (n: number, resto: Partial<NoticiaDaLista> = {}): NoticiaDaLista => ({
  id: id(n),
  titulo: `Notícia ${n}`,
  categoria: 'liga',
  fonte: null,
  temLink: false,
  situacao: 'rascunho',
  ...resto,
})
const cheia = (itens: NoticiaDaLista[], total = itens.length): Lista => ({
  situacao: 'disponivel',
  itens,
  total,
})
const AS_TRES = cheia([
  noticia(1),
  noticia(2, {
    situacao: 'publicada',
    categoria: 'paliativos',
    fonte: 'Comunicação da UnB',
    temLink: true,
  }),
  noticia(3, { situacao: 'arquivada', categoria: null }),
])
const mostrar = (lista: Lista, aviso: Parameters<typeof ListaDoPainel>[0]['aviso'] = null) =>
  render(<ListaDoPainel lista={lista} lado="painel" aviso={aviso} />)
const linhas = () => screen.getAllByRole('row').slice(1)
const celulas = (linha: HTMLElement | undefined) =>
  within(linha as HTMLElement)
    .getAllByRole('cell')
    .map((celula) => celula.textContent)

describe('a lista cheia', () => {
  it('diz os dados de cada notícia, com a situação escrita', () => {
    mostrar(AS_TRES)
    expect(screen.getAllByRole('columnheader').map((c) => c.textContent)).toEqual([
      'Título',
      'Categoria',
      'Fonte',
      'Link',
      'Situação',
    ])
    const [rascunho, publicada, arquivada] = linhas()
    const semLink = 'Sem link · card não clicável'
    expect(celulas(rascunho).slice(0, 5)).toEqual([
      'Notícia 1',
      'Notícias da liga',
      '',
      semLink,
      'Rascunho',
    ])
    expect(celulas(publicada).slice(0, 5)).toEqual([
      'Notícia 2',
      'Paliativos no geral',
      'Comunicação da UnB',
      'Com link',
      'Publicada',
    ])
    expect(celulas(arquivada).slice(0, 5)).toEqual(['Notícia 3', '', '', semLink, 'Arquivada'])
  })

  it('no cartão, cada valor traz o nome da coluna', () => {
    mostrar(AS_TRES)
    for (const linha of linhas())
      expect(
        within(linha)
          .getAllByRole('cell')
          .map((celula) => celula.getAttribute('data-rotulo'))
      ).toEqual([null, 'Categoria', 'Fonte', 'Link', 'Situação', null])
  })

  it('continua uma tabela para o leitor de tela quando o CSS a desenha em cartões', () => {
    mostrar(AS_TRES)
    const partes = document.querySelectorAll('table, thead, tbody, tr, th, td')
    expect(partes.length).toBeGreaterThan(20)
    for (const parte of partes) expect(parte).toHaveAttribute('role')
  })
})

describe('a ação de cada notícia', () => {
  it('o nome diz a ação e o título, e nunca se repete; a dica diz a ação', () => {
    mostrar(AS_TRES)
    const acoes = screen.getAllByRole('link')
    expect(acoes.map((a) => a.getAttribute('aria-label'))).toEqual([
      'Editar: Notícia 1',
      'Editar: Notícia 2',
      'Abrir: Notícia 3',
    ])
    expect(acoes.map((a) => a.getAttribute('href'))).toEqual(
      [1, 2, 3].map((n) => `/noticias/${id(n)}`)
    )
    /* A dica é a irmã do link: é assim que o CSS a mostra com o foco. */
    expect(acoes.map((a) => a.nextElementSibling?.textContent)).toEqual([
      'Editar',
      'Editar',
      'Abrir',
    ])
    for (const acao of acoes) expect(acao).not.toHaveAttribute('title')
  })

  it('é o lápis, e na arquivada o olho', () => {
    mostrar(AS_TRES)
    const icones = [...document.querySelectorAll('svg')].map((svg) => svg.dataset['icone'])
    expect(icones).toEqual(['lapis', 'lapis', 'olho'])
  })

  it('na prévia, leva ao endereço com o prefixo', () => {
    render(<ListaDoPainel lista={AS_TRES} lado="junto" aviso={null} />)
    expect(screen.getAllByRole('link')[0]).toHaveAttribute('href', `/painel/noticias/${id(1)}`)
  })
})

describe('sem a lista', () => {
  it('vazia: diz que não há nenhuma, e não que falhou', () => {
    mostrar(cheia([]))
    expect(screen.getByRole('status')).toHaveTextContent('Nenhuma notícia ainda.')
    expect(screen.queryByRole('table')).toBeNull()
    expect(screen.queryByRole('link', { name: 'Tentar de novo' })).toBeNull()
  })

  it('indisponível: diz que não carregou, oferece tentar de novo, e não diz que não há notícias', () => {
    mostrar({ situacao: 'indisponivel' })
    expect(screen.getByRole('status')).toHaveTextContent(
      'Não conseguimos carregar as notícias agora.Tente de novo em alguns minutos.'
    )
    expect(screen.getByRole('link', { name: 'Tentar de novo' })).toHaveAttribute(
      'href',
      '/noticias'
    )
    expect(document.body).not.toHaveTextContent('Nenhuma notícia')
  })
})

describe('o aviso de depois de salvar', () => {
  beforeEach(() => void vi.useFakeTimers())
  afterEach(() => {
    vi.useRealTimers()
    window.history.replaceState(null, '', '/')
  })

  it.each([
    ['rascunho-salvo', 'Rascunho salvo.'],
    ['alteracoes-salvas', 'Alterações salvas.'],
  ] as const)('%s: é anunciado, sai do endereço e não volta', (nome, frase) => {
    window.history.replaceState(null, '', `/noticias?aviso=${nome}`)
    const aviso = { nome, chave: `chave-${nome}` }
    const { unmount } = mostrar(AS_TRES, aviso)
    act(() => void vi.runAllTimers())
    expect(screen.getByRole('alert')).toHaveTextContent(frase)
    expect(window.location.search).toBe('')
    unmount()
    mostrar(AS_TRES, aviso)
    expect(screen.queryByRole('alert')).toBeNull()
  })
})
