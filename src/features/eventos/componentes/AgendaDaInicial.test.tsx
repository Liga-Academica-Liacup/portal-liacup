import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { EventoPublico } from '../tipos'
import { AgendaDaInicial } from './AgendaDaInicial'

/* O bloco "Próximos eventos" da inicial (change inicio-com-agenda-e-noticias, D3 e D5). */
const evento = (id: string, extra: Partial<EventoPublico> = {}): EventoPublico => ({
  id,
  titulo: `Evento ${id}`,
  descricao: 'Descrição que a inicial não mostra.',
  tipo: null,
  dataFim: null,
  observacao: null,
  dataEvento: '2026-08-23T01:00:00+00:00',
  local: 'Auditório',
  inscricaoUrl: null,
  ...extra,
})
const COM_LINK = { inscricaoUrl: 'https://example.com/i' }
const INTERATIVOS = 'a, button, input, select, textarea, [tabindex]'

const abrir = (...itens: EventoPublico[]) =>
  render(
    <AgendaDaInicial
      resultado={{ situacao: 'disponivel', itens, lado: 'proximos', nenhumEvento: false }}
    />
  )
const abrirAnteriores = (...itens: EventoPublico[]) =>
  render(
    <AgendaDaInicial
      resultado={{ situacao: 'disponivel', itens, lado: 'anteriores', nenhumEvento: false }}
    />
  )
const linhas = () => screen.getAllByRole('article')

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date('2026-08-01T12:00:00-03:00'))
})
afterEach(() => {
  vi.useRealTimers()
})

describe('AgendaDaInicial: o bloco', () => {
  it('a seção se nomeia pelo título de nível 2, com o apoio e o link para /eventos', () => {
    abrir(evento('a'))
    const secao = screen.getByRole('region', { name: 'Próximos eventos' })
    expect(within(secao).getByRole('heading', { level: 2 })).toHaveTextContent('Próximos eventos')
    expect(within(secao).getByText('Agenda')).toBeInTheDocument()
    expect(within(secao).getByText(/^Roda de conversa, Cine Paliativo/)).toBeInTheDocument()
    const link = screen.getByRole('link', { name: 'Ver agenda completa' })
    expect(link).toHaveAttribute('href', '/eventos')
    expect(link.className).toContain('contorno')
  })

  it.each([
    [1, true],
    [2, true],
    [3, false],
  ])('com %i evento(s): uma lista na ordem recebida, sem espaço reservado', (quantos, centrada) => {
    abrir(...['a', 'b', 'c'].slice(0, quantos).map((id) => evento(id)))
    const itens = within(screen.getByRole('list')).getAllByRole('listitem')
    expect(itens).toHaveLength(quantos)
    expect(screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual(
      ['Evento a', 'Evento b', 'Evento c'].slice(0, quantos)
    )
    expect(screen.getByRole('list').className.includes('centrada')).toBe(centrada)
  })
})

describe('AgendaDaInicial: a linha do evento', () => {
  it('data de Brasília, por extenso para o leitor de tela, e "local · hora"; sem a descrição', () => {
    abrir(evento('a'))
    for (const texto of ['22', 'AGO', '22 de agosto de 2026', 'Auditório · 22h00'])
      expect(within(linhas()[0]!).getByText(texto)).toBeInTheDocument()
    expect(linhas()[0]!.querySelector('time')).toHaveAttribute('datetime', '2026-08-22')
    expect(screen.queryByText(/Descrição/)).toBeNull()
  })

  it.each([
    ['às 00h00, só o local', { dataEvento: '2026-08-22T03:00:00Z' }, 'Auditório'],
    ['sem local, só a hora', { local: null }, '22h00'],
  ])('%s, sem separador', (_nome, extra, texto) => {
    abrir(evento('a', extra))
    expect(within(linhas()[0]!).getByText(texto)).toBeInTheDocument()
    expect(linhas()[0]!.textContent).not.toContain('·')
  })

  it('sem local e sem hora, nenhum elemento vazio', () => {
    abrir(evento('a', { local: null, dataEvento: '2026-08-22T03:00:00Z' }))
    expect(linhas()[0]!.querySelectorAll('p')).toHaveLength(0)
    expect(Array.from(linhas()[0]!.querySelectorAll('*')).filter((e) => !e.textContent)).toEqual([])
  })

  it('o ano acompanha o mês quando não é o corrente', () => {
    abrir(evento('a', { dataEvento: '2027-01-05T19:30:00-03:00' }))
    expect(screen.getByText('JAN 2027')).toBeInTheDocument()
  })

  it('com inscrição: um só elemento interativo, em nova aba, com a etiqueta e o ícone', () => {
    abrir(evento('a', COM_LINK))
    const linha = linhas()[0]!
    const link = within(linha).getByRole('link', { name: 'Evento a (abre em nova aba)' })
    expect(link).toHaveAttribute('href', 'https://example.com/i')
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
    expect(linha.querySelectorAll(INTERATIVOS)).toHaveLength(1)
    expect(link.querySelector('svg[data-icone="externo"]')).toHaveAttribute('aria-hidden', 'true')
    expect(within(linha).getByText('Inscrição prévia')).toBeInTheDocument()
    expect(linha.className).toContain('comDestino')
  })

  it('sem inscrição: parada, sem link, sem etiqueta e sem ícone', () => {
    abrir(evento('a'))
    const linha = linhas()[0]!
    expect(linha.querySelectorAll(INTERATIVOS)).toHaveLength(0)
    expect(linha.querySelector('svg')).toBeNull()
    expect(linha.className).not.toContain('comDestino')
    expect(screen.queryByText('Inscrição prévia')).toBeNull()
  })
})

describe('AgendaDaInicial: os estados em painel (D5b)', () => {
  const abrirVazia = (nenhumEvento: boolean) =>
    render(
      <AgendaDaInicial
        resultado={{ situacao: 'disponivel', itens: [], lado: 'proximos', nenhumEvento }}
      />
    )

  it('nenhum evento: título, apoio com o @ em texto e uma ação, o Instagram, sem a agenda', () => {
    const { container } = abrirVazia(true)
    const estado = screen.getByRole('status')
    expect(within(estado).getByRole('heading', { level: 3 })).toHaveTextContent(
      /^Nosso próximo encontro está sendo preparado\.$/
    )
    expect(
      within(estado).getByText('Enquanto isso, acompanhe a Liga no Instagram @liacup.unb.')
    ).toBeInTheDocument()
    const link = screen.getByRole('link')
    expect(link).toHaveAccessibleName('Acompanhar no Instagram (abre em nova aba)')
    expect(link).toHaveAttribute('href', 'https://www.instagram.com/liacup.unb/')
    expect(link.className).toContain('contorno')
    expect(container.querySelector('[class*="painelNoEscuro"]')).not.toBeNull()
    expect(screen.getByRole('region', { name: 'Próximos eventos' })).toBeInTheDocument()
    expect(screen.queryByRole('list')).toBeNull()
  })

  it('sem próximo e sem saber dos anteriores: o mesmo painel, e a agenda completa fica', () => {
    abrirVazia(false)
    expect(screen.getByRole('status')).toHaveTextContent('Nosso próximo encontro')
    expect(screen.getAllByRole('link').map((l) => l.getAttribute('href'))).toEqual([
      '/eventos',
      'https://www.instagram.com/liacup.unb/',
    ])
  })

  it('indisponível: título, apoio e só "Tentar de novo", para a inicial; a agenda fica', () => {
    render(
      <AgendaDaInicial
        resultado={{ situacao: 'indisponivel', lado: 'proximos', nenhumEvento: false }}
      />
    )
    const estado = screen.getByRole('status')
    expect(within(estado).getByRole('heading', { level: 3 })).toHaveTextContent(
      /^Não conseguimos carregar os eventos agora\.$/
    )
    expect(within(estado).getByText('Tente de novo em alguns minutos.')).toBeInTheDocument()
    expect(screen.getAllByRole('link').map((l) => [l.textContent, l.getAttribute('href')])).toEqual(
      [
        ['Ver agenda completa', '/eventos'],
        ['Tentar de novo', '/'],
      ]
    )
    expect(screen.queryByRole('article')).toBeNull()
  })
})

describe('AgendaDaInicial: sem evento futuro, os últimos (D3b)', () => {
  const FRASE =
    'Nosso próximo encontro está sendo preparado. Enquanto isso, acompanhe a Liga no Instagram @liacup.unb.'

  it.each([1, 2, 3])('com %i: o título, a frase antes da lista e só esses eventos', (quantos) => {
    const ids = ['a', 'b', 'c'].slice(0, quantos)
    abrirAnteriores(...ids.map((id) => evento(id)))
    expect(screen.getByRole('region', { name: 'Últimos eventos' })).toBeInTheDocument()
    expect(screen.queryByText('Próximos eventos')).toBeNull()
    const lista = screen.getByRole('list')
    const frase = screen.getByText((_t, e) => e?.tagName === 'P' && e.textContent === FRASE)
    // O anel de foco se desenha no trecho do link com a pontuação, que não se separam.
    const link = within(frase).getByRole('link', {
      name: 'Instagram da LIACUP, @liacup.unb (abre em nova aba)',
    })
    expect(link).toHaveTextContent(/^@liacup\.unb$/)
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
    expect(link.parentElement?.textContent).toBe('@liacup.unb.')
    expect(frase.compareDocumentPosition(lista)).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
    expect(within(lista).getAllByRole('listitem')).toHaveLength(quantos)
    expect(screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual(
      ids.map((id) => `Evento ${id}`)
    )
  })

  it('a frase com a lista é texto corrido, e não o aviso de lista vazia', () => {
    abrirAnteriores(evento('a'))
    expect(screen.queryByRole('status')).toBeNull()
  })

  it('o foco segue a leitura: a agenda na aba dos anteriores, e o Instagram', () => {
    abrirAnteriores(evento('a', COM_LINK))
    expect(screen.getAllByRole('link').map((l) => l.getAttribute('href'))).toEqual([
      '/eventos?lista=anteriores',
      'https://www.instagram.com/liacup.unb/',
    ])
  })

  it('inscrição gravada: linha parada, sem link, sem etiqueta, sem ícone; com o ano', () => {
    abrirAnteriores(evento('a', { ...COM_LINK, dataEvento: '2025-11-05T19:30:00-03:00' }))
    const linha = linhas()[0]!
    expect(linha.querySelectorAll(INTERATIVOS)).toHaveLength(0)
    expect(linha.querySelector('svg')).toBeNull()
    expect(linha.className).not.toContain('comDestino')
    expect(screen.queryByText('Inscrição prévia')).toBeNull()
    expect(screen.getByText('NOV 2025')).toBeInTheDocument()
  })
})

/* O CSS não roda no jsdom: as regras se conferem no texto, como nos outros cartões. */
const CSS = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), 'LinhaDoEvento.module.css'),
  'utf8'
)
const regra = (seletor: string) => {
  const inicio = CSS.indexOf(`${seletor} {`)
  return inicio < 0 ? '' : CSS.slice(inicio, CSS.indexOf('}', inicio) + 1)
}

describe('LinhaDoEvento: a etiqueta', () => {
  it('tem a largura do texto: o invólucro é flex, e não grade, que estica o item', () => {
    expect(regra('.inscricao')).toMatch(/display:\s*flex/)
  })
})

describe('LinhaDoEvento: o destaque', () => {
  it.each([':hover', ':focus-visible', ':active'])('no %s: sobe e clareia o fundo', (estado) => {
    const bloco = regra(`.comDestino:has(.link${estado})`)
    expect(bloco).toMatch(/translateY\(var\(--elevacao-destaque-do-cartao\)\)/)
    expect(bloco).toMatch(/background:\s*var\(--color-fundo-pressionado-sobre-escuro\)/)
  })

  it('o hover só onde há hover, e com movimento reduzido não sobe nem anima', () => {
    expect(CSS.indexOf('@media (hover: hover)')).toBeLessThan(CSS.indexOf('.link:hover'))
    expect(CSS.indexOf('@media (hover: hover)')).toBeGreaterThan(-1)
    const reduzido = CSS.slice(CSS.indexOf('@media (prefers-reduced-motion: reduce)'))
    expect(reduzido).toMatch(/transition:\s*none/)
    expect(reduzido).toMatch(/transform:\s*none/)
  })

  it('a camada do link cobre a linha, e o anel de foco, creme, vai nela', () => {
    expect(regra('.link::after')).toMatch(/inset:\s*0/)
    expect(regra('.link:focus-visible::after')).toMatch(
      /outline:\s*var\(--focus-ring-width\) solid var\(--color-bg\)/
    )
  })
})
