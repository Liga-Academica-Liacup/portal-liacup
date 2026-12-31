import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { EventoPublico } from '../tipos'
import { CartaoDoEvento } from './CartaoDoEvento'

const evento = (extra: Partial<EventoPublico> = {}): EventoPublico => ({
  id: 'a',
  titulo: 'Cine Paliativo',
  descricao: 'Sessão comentada.',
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

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date('2026-12-21T12:00:00-03:00'))
})
afterEach(() => {
  vi.useRealTimers()
})

describe('CartaoDoEvento', () => {
  it('mostra a data e a hora de Brasília, o título de nível 2, a descrição e o local', () => {
    render(<CartaoDoEvento evento={evento()} lado="proximos" />)
    expect(screen.getByRole('heading', { level: 2, name: 'Cine Paliativo' })).toBeTruthy()
    for (const texto of ['22', 'AGO', '22h00', 'Sessão comentada.', 'Auditório'])
      expect(screen.getByText(texto)).toBeInTheDocument()
  })

  it('o leitor de tela recebe a data por extenso, com o ano, num <time>, e não "22 AGO"', () => {
    const { container } = render(<CartaoDoEvento evento={evento()} lado="proximos" />)
    const tempo = container.querySelector('time')
    expect(tempo).toHaveAttribute('datetime', '2026-08-22')
    const ditos = Array.from(tempo?.children ?? []).filter(
      (parte) => parte.getAttribute('aria-hidden') !== 'true'
    )
    expect(ditos.map((parte) => parte.textContent)).toEqual(['22 de agosto de 2026'])
  })

  it('às 00h00 de Brasília, nenhuma hora', () => {
    render(
      <CartaoDoEvento evento={evento({ dataEvento: '2026-08-22T03:00:00Z' })} lado="proximos" />
    )
    expect(screen.queryByText(/\d\dh\d\d/)).toBeNull()
  })

  it('sem descrição, sem local e sem hora, nenhum elemento vazio', () => {
    const { container } = render(
      <CartaoDoEvento
        evento={evento({ descricao: null, local: null, dataEvento: '2026-08-22T03:00:00Z' })}
        lado="proximos"
      />
    )
    expect(container.querySelectorAll('p')).toHaveLength(0)
    const vazios = Array.from(container.querySelectorAll('*')).filter((e) => !e.textContent)
    expect(vazios).toEqual([])
  })

  it('próximo com inscrição: o título é o único link, em nova aba, e diz "Inscrição prévia"', () => {
    render(<CartaoDoEvento evento={evento(COM_LINK)} lado="proximos" />)
    const cartao = screen.getByRole('article')
    const link = within(screen.getByRole('heading', { level: 2 })).getByRole('link', {
      name: 'Cine Paliativo (abre em nova aba)',
    })
    expect(link).toHaveAttribute('href', 'https://example.com/i')
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
    expect(cartao.querySelectorAll(INTERATIVOS)).toHaveLength(1)
    expect(cartao.className).toContain('comDestino')
    expect(screen.getByText('Inscrição prévia')).toBeInTheDocument()
    /* O ícone de link externo, decorativo: o nome acessível, acima, não muda. */
    expect(link.querySelector('svg[data-icone="externo"]')).toHaveAttribute('aria-hidden', 'true')
  })

  it.each([
    ['próximo sem inscrição', evento(), 'proximos'],
    ['anterior com inscrição gravada (Q4 (a))', evento(COM_LINK), 'anteriores'],
  ] as const)('%s: sem link, sem "Inscrição prévia" e parado', (_nome, dado, lado) => {
    render(<CartaoDoEvento evento={dado} lado={lado} />)
    const cartao = screen.getByRole('article')
    expect(cartao.querySelectorAll(INTERATIVOS)).toHaveLength(0)
    expect(cartao.className).not.toContain('comDestino')
    expect(screen.queryByText('Inscrição prévia')).toBeNull()
    expect(cartao.querySelector('svg')).toBeNull()
  })
})

/* O CSS não roda no jsdom: as regras se conferem no texto, como no cartão de notícia. */
const CSS = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), 'CartaoDoEvento.module.css'),
  'utf8'
)
const regra = (seletor: string) => {
  const inicio = CSS.indexOf(`${seletor} {`)
  return inicio < 0 ? '' : CSS.slice(inicio, CSS.indexOf('}', inicio) + 1)
}

describe('CartaoDoEvento: o destaque', () => {
  it.each([':hover', ':focus-visible', ':active'])(
    'no %s: sobe, clareia o fundo e escurece o texto',
    (estado) => {
      const bloco = regra(`.comDestino:has(.link${estado})`)
      expect(bloco).toMatch(/translateY\(var\(--elevacao-destaque-do-cartao\)\)/)
      expect(bloco).toMatch(/background:\s*var\(--color-fundo-do-cartao-em-destaque\)/)
      expect(bloco).toMatch(/--cor-do-texto-de-apoio:\s*var\(--color-neutral-800\)/)
    }
  )

  it('com movimento reduzido, não sobe nem anima', () => {
    const reduzido = CSS.slice(CSS.indexOf('@media (prefers-reduced-motion: reduce)'))
    expect(reduzido).toMatch(/transition:\s*none/)
    expect(reduzido).toMatch(/transform:\s*none/)
  })

  it('a camada do link cobre o cartão, e o anel de foco vai nela', () => {
    expect(regra('.link::after')).toMatch(/inset:\s*0/)
    expect(regra('.link:focus-visible::after')).toMatch(/outline:\s*var\(--focus-ring-width\)/)
  })
})
