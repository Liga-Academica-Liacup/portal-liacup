import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { render, screen, within } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { EventoPublico } from '../tipos'
import { LeituraDosEventos } from './LeituraDosEventos'
import { ResultadoDosEventos } from './ResultadoDosEventos'
import { TopoDosEventos } from './TopoDosEventos'

/* O topo com as abas, a leitura da aba e os três estados (change pagina-eventos, D1, D2, D5). */
const leitura = vi.hoisted(() => ({ pedidos: [] as unknown[] }))

vi.mock('../dados', () => {
  const ler = (nome: string) => async (opcoes: unknown) => {
    leitura.pedidos.push([nome, opcoes])
    return { situacao: 'indisponivel' }
  }
  return { listarProximosEventos: ler('proximos'), listarEventosAnteriores: ler('anteriores') }
})

const evento = (id: string): EventoPublico => ({
  id,
  titulo: `Evento ${id}`,
  descricao: null,
  tipo: null,
  dataFim: null,
  observacao: null,
  dataEvento: '2031-06-11T19:00:00-03:00',
  local: null,
  inscricaoUrl: 'https://example.com/i',
})

beforeEach(() => {
  leitura.pedidos = []
})

describe('TopoDosEventos', () => {
  it.each([
    ['proximos', 'Próximos'],
    ['anteriores', 'Anteriores'],
  ] as const)(
    'em %s: um título de nível 1, duas abas com endereço, e só "%s" é a atual',
    (lado, atual) => {
      render(<TopoDosEventos lado={lado} />)
      expect(screen.getByRole('heading', { level: 1, name: 'Agenda da Liga' })).toBeTruthy()
      const abas = screen.getByRole('navigation', { name: 'Escolher entre próximos e anteriores' })
      const links = within(abas).getAllByRole('link')
      expect(links.map((link) => [link.textContent, link.getAttribute('href')])).toEqual([
        ['Próximos', '/eventos'],
        ['Anteriores', '/eventos?lista=anteriores'],
      ])
      expect(
        links.filter((l) => l.getAttribute('aria-current') === 'page').map((l) => l.textContent)
      ).toEqual([atual])
    }
  )
})

describe('AbasDaAgenda: a largura no celular', () => {
  const css = readFileSync(
    join(dirname(fileURLToPath(import.meta.url)), 'AbasDaAgenda.module.css'),
    'utf8'
  )
  const inicio = css.indexOf('@media (max-width: 480px)')

  it('até 480 px, cada aba tem metade da largura, e a ponta direita volta a ser a da pílula', () => {
    expect(inicio).toBeGreaterThan(css.indexOf('@media (max-width: 768px)'))
    const celular = css.slice(inicio)
    expect(celular).toMatch(/\.item \{\s*flex: 1 1 0;/)
    expect(celular).toMatch(/\.opcao \{\s*flex: 1;/)
    expect(celular).toMatch(/border-start-end-radius: var\(--radius-pill\)/)
    expect(css.slice(0, inicio)).not.toMatch(/flex: 1/)
  })
})

describe('LeituraDosEventos', () => {
  it.each(['proximos', 'anteriores'] as const)('em %s, uma consulta só, até 50', async (lado) => {
    render(await LeituraDosEventos({ lado }))
    expect(leitura.pedidos).toEqual([[lado, { limite: 50 }]])
    expect(screen.getByRole('status')).toHaveTextContent('Não conseguimos carregar os eventos')
  })
})

describe('ResultadoDosEventos', () => {
  const vazio = { situacao: 'disponivel' as const, itens: [] }
  const enderecos = () => screen.getAllByRole('link').map((link) => link.getAttribute('href'))
  const INSTAGRAM = 'https://www.instagram.com/liacup.unb/'

  it('um cartão por evento, na ordem recebida; link só em próximos', () => {
    const resultado = { situacao: 'disponivel' as const, itens: [evento('a'), evento('b')] }
    const { unmount } = render(<ResultadoDosEventos resultado={resultado} lado="proximos" />)
    expect(screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)).toEqual([
      'Evento a (abre em nova aba)',
      'Evento b (abre em nova aba)',
    ])
    unmount()
    render(<ResultadoDosEventos resultado={resultado} lado="anteriores" />)
    expect(screen.getAllByRole('article')).toHaveLength(2)
    expect(screen.queryByRole('link')).toBeNull()
  })

  it('nenhum próximo: a frase da liga e o Instagram', () => {
    render(<ResultadoDosEventos resultado={vazio} lado="proximos" />)
    expect(screen.getByRole('status')).toHaveTextContent(
      'Nosso próximo encontro está sendo preparado.Enquanto isso, acompanhe a Liga no Instagram @liacup.unb.'
    )
    expect(enderecos()).toEqual([INSTAGRAM])
  })

  it('nenhum anterior: o caminho para os próximos', () => {
    render(<ResultadoDosEventos resultado={vazio} lado="anteriores" />)
    expect(screen.getByRole('status')).toHaveTextContent('Nenhum evento anterior por aqui ainda.')
    expect(screen.getByRole('link', { name: 'Ver os próximos eventos' })).toHaveAttribute(
      'href',
      '/eventos'
    )
    expect(enderecos()).toEqual(['/eventos'])
  })

  it.each([
    ['proximos', '/eventos'],
    ['anteriores', '/eventos?lista=anteriores'],
  ] as const)('indisponível em %s: "Tentar de novo" leva a %s', (lado, endereco) => {
    render(<ResultadoDosEventos resultado={{ situacao: 'indisponivel' }} lado={lado} />)
    expect(screen.getByRole('link', { name: 'Tentar de novo' })).toHaveAttribute('href', endereco)
    expect(enderecos()).toEqual([endereco, INSTAGRAM])
    expect(screen.queryByRole('article')).toBeNull()
  })
})
