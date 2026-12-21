import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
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

/*
 * Rodada 4 (Q8, Gabriel): o cartão inteiro clicável pelo link do título estendido, o
 * movimento do protótipo no hover e o mesmo destaque no foco de teclado. O CSS não roda no
 * jsdom, então as regras se conferem no texto do CSS Module, ao lado do DOM.
 */
const CSS = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), 'CartaoDaNoticia.module.css'),
  'utf8'
)

function regra(seletor: string, dentro = CSS): string {
  const inicio = dentro.indexOf(`${seletor} {`)
  if (inicio < 0) return ''
  return dentro.slice(inicio, dentro.indexOf('}', inicio) + 1)
}

function blocoDaMidia(consulta: string): string {
  const inicio = CSS.indexOf(`@media ${consulta}`)
  if (inicio < 0) return ''
  let profundidade = 0
  for (let i = CSS.indexOf('{', inicio); i < CSS.length; i += 1) {
    if (CSS[i] === '{') profundidade += 1
    if (CSS[i] === '}') profundidade -= 1
    if (profundidade === 0) return CSS.slice(inicio, i + 1)
  }
  return ''
}

describe('CartaoDaNoticia: o cartão inteiro clicável (Q8)', () => {
  it('com link, o link do título é o único elemento interativo, e o cartão leva a variante com destino', () => {
    render(<CartaoDaNoticia noticia={noticia({ linkExterno: 'https://example.com/a' })} />)
    const cartao = screen.getByRole('article')
    expect(cartao.className).toContain('comDestino')
    expect(cartao.querySelectorAll('a, button, input, select, textarea, [tabindex]')).toHaveLength(
      1
    )
    expect(within(cartao).getByRole('link').className).toContain('link')
  })

  it('sem link, o cartão não leva a variante com destino nem nenhum elemento interativo', () => {
    render(<CartaoDaNoticia noticia={noticia()} />)
    const cartao = screen.getByRole('article')
    expect(cartao.className).not.toContain('comDestino')
    expect(cartao.querySelectorAll('a, button, input, select, textarea, [tabindex]')).toHaveLength(
      0
    )
  })

  it('o link se estende sobre o cartão: o artigo é a referência e o ::after do link o cobre inteiro', () => {
    expect(regra('.cartao')).toMatch(/position:\s*relative/)
    const camada = regra('.link::after')
    expect(camada).toMatch(/position:\s*absolute/)
    expect(camada).toMatch(/inset:\s*0/)
    expect(camada).toMatch(/content:\s*''/)
    expect(camada).toMatch(/border-radius:\s*var\(--radius-xl\)/)
    /* Só o link tem a camada: o cartão sem destino não tem ::after nenhum. */
    expect(CSS.match(/::after/g)).toHaveLength(2)
    expect(CSS).not.toMatch(/\.cartao::after|\.titulo::after/)
  })

  it('o anel de foco vai para a camada do link, em volta do cartão inteiro, e não fica no título', () => {
    expect(regra('.link:focus-visible')).toMatch(/outline:\s*none/)
    const anel = regra('.link:focus-visible::after')
    expect(anel).toMatch(/outline:\s*var\(--focus-ring-width\) solid var\(--color-accent-700\)/)
    expect(anel).toMatch(/outline-offset:\s*var\(--focus-ring-offset\)/)
  })

  it('o movimento do protótipo, por token, só no cartão com destino: no hover e no foco de teclado', () => {
    expect(regra('.comDestino')).toMatch(
      /transition:\s*transform var\(--duracao-destaque-do-cartao\) var\(--curva-destaque-do-cartao\),\s*box-shadow var\(--duracao-destaque-do-cartao\) var\(--curva-destaque-do-cartao\)/
    )
    const destaque =
      /translateY\(var\(--elevacao-destaque-do-cartao\)\)[\s\S]*box-shadow:\s*var\(--shadow-lg\)/
    expect(blocoDaMidia('(hover: hover)')).toMatch(/\.comDestino:has\(\.link:hover\)\s*\{/)
    expect(regra('.comDestino:has(.link:hover)', blocoDaMidia('(hover: hover)'))).toMatch(destaque)
    expect(regra('.comDestino:has(.link:focus-visible)')).toMatch(destaque)
  })

  it('com movimento reduzido, sem transform nem transição; a sombra fica', () => {
    const reduzido = blocoDaMidia('(prefers-reduced-motion: reduce)')
    expect(reduzido).toMatch(/transition:\s*none/)
    expect(reduzido).toMatch(/transform:\s*none/)
    expect(reduzido).not.toMatch(/box-shadow:\s*none/)
  })
})
