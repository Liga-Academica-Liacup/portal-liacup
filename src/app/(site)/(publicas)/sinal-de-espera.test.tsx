import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AbasDaAgenda } from '@/features/eventos/componentes/AbasDaAgenda'
import { FiltroDeCategorias } from '@/features/noticias/componentes/FiltroDeCategorias'

/*
 * O sinal na troca de aba e de filtro (change pagina-eventos, D6), nos dois componentes que
 * o usam. Mora em src/app/ porque é a camada que conhece as duas features. O `next/link`
 * falso diz qual link está em espera, pelo endereço, como o de verdade: o useLinkStatus só
 * responde dentro do link clicado.
 */
const navegacao = vi.hoisted(() => ({ emEspera: null as string | null }))

vi.mock('next/link', async () => {
  const { createContext, createElement, useContext } = await import('react')
  const Espera = createContext({ pending: false })
  return {
    default: ({ href, ...resto }: { href: string }) =>
      createElement(
        Espera.Provider,
        { value: { pending: navegacao.emEspera === href } },
        createElement('a', { href, ...resto })
      ),
    useLinkStatus: () => useContext(Espera),
  }
})

beforeEach(() => {
  navegacao.emEspera = null
})

const ocupados = (raiz: HTMLElement) =>
  Array.from(raiz.querySelectorAll('[aria-busy]')).map((elemento) => [
    elemento.closest('a')?.textContent,
    elemento.getAttribute('aria-busy'),
  ])

describe.each([
  {
    nome: 'aba de Eventos',
    opcoes: () => <AbasDaAgenda escolhida="proximos" />,
    endereco: '/eventos?lista=anteriores',
    rotulo: 'Anteriores',
  },
  {
    nome: 'filtro de Notícias',
    opcoes: () => <FiltroDeCategorias escolhida={undefined} />,
    endereco: '/noticias?categoria=liga',
    rotulo: 'Notícias da liga',
  },
])('o sinal de espera: $nome', ({ opcoes, endereco, rotulo }) => {
  it('parado, nada é dito ocupado', () => {
    const { container } = render(opcoes())
    expect(ocupados(container)).toEqual([])
  })

  it('na espera, só a opção escolhida é dita ocupada, com o mesmo nome, e a atual não muda', () => {
    const { container, rerender } = render(opcoes())
    const atual = container.querySelector('[aria-current="page"]')?.textContent
    navegacao.emEspera = endereco
    rerender(opcoes())
    expect(ocupados(container)).toEqual([[rotulo, 'true']])
    expect(screen.getByRole('link', { name: rotulo })).not.toHaveAttribute('aria-current')
    expect(container.querySelector('[aria-current="page"]')?.textContent).toBe(atual)
  })
})
