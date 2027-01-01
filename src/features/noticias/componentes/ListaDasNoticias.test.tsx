import { readFileSync } from 'node:fs'
import { fireEvent, render, screen } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { CategoriaDaNoticia, NoticiaPublica } from '../tipos'
import { ResultadoDasNoticias } from './ResultadoDasNoticias'

/*
 * "MOSTRAR MAIS" (change imagem-das-noticias, Emenda 1), pela página inteira. O jsdom não aplica o CSS: aqui, "à
 * vista" é o item sem a classe `escondida`, e o que ela faz se confere no texto do CSS.
 */
const itens = (quantas: number): NoticiaPublica[] =>
  Array.from({ length: quantas }, (_, i) => ({
    id: `n${i + 1}`,
    titulo: `Notícia ${i + 1}`,
    resumo: null,
    foto: { arquivo: `f${i + 1}`, descricao: `Foto ${i + 1}` },
    linkExterno: i % 2 ? null : 'https://example.com/a',
    dataNoticia: '2026-08-10',
    categoria: 'liga',
    fonte: null,
  }))
const pagina = (quantas: number, categoria?: CategoriaDaNoticia) => (
  <ResultadoDasNoticias
    resultado={{ situacao: 'disponivel', itens: itens(quantas) }}
    categoria={categoria}
  />
)

const todos = () => [...document.querySelectorAll('ul[class*="grade"] > li')]
const aVista = () => todos().filter((item) => !item.className.includes('escondida')).length
const botao = () => screen.queryByRole('button', { name: 'Mostrar mais' })
const aviso = () => screen.getByRole('status')
const rolar = vi.fn()

beforeEach(() => {
  rolar.mockReset()
  Element.prototype.scrollIntoView = rolar
})
afterEach(() => {
  Reflect.deleteProperty(Element.prototype, 'scrollIntoView')
  document.head.querySelectorAll('[data-do-teste]').forEach((folha) => folha.remove())
})

describe('Mostrar mais', () => {
  it.each([1, 11, 12])('com %i notícias, todas à vista, sem botão e sem aviso', (quantas) => {
    render(pagina(quantas))
    expect(aVista()).toBe(quantas)
    expect(botao()).toBeNull()
    expect(screen.queryByRole('status')).toBeNull()
  })

  it('com 50: todas no HTML, 12 à vista, e mais 12 por vez até o botão sumir', () => {
    render(pagina(50))
    const passos = [aVista()]
    const avisos: (string | null)[] = []
    while (botao()) {
      fireEvent.click(botao()!)
      passos.push(aVista())
      avisos.push(aviso().textContent)
    }
    expect(todos()).toHaveLength(50)
    expect(passos).toEqual([12, 24, 36, 48, 50])
    expect(avisos).toEqual([24, 36, 48, 50].map((n) => `Mostrando ${n} notícias.`))
  })

  it('o foco vai ao título da primeira nova, sem a rolagem dele, e o cartão fica à vista', () => {
    render(pagina(30))
    for (const primeira of [13, 25]) {
      fireEvent.click(botao()!)
      expect(document.activeElement?.tagName).toBe('H2')
      expect(document.activeElement).toHaveTextContent(new RegExp(`^Notícia ${primeira}\\b`))
      expect(rolar).toHaveBeenLastCalledWith({ block: 'nearest' })
      expect(rolar.mock.contexts.at(-1)).toBe(todos()[primeira - 1])
    }
  })

  /* O jsdom não mede nada: as posições depois da rolagem do cartão são ditas aqui. */
  it.each([
    ['embaixo da janela', { top: innerHeight - 10, bottom: innerHeight + 38 }, true],
    ['coberto pelo cabeçalho fixo', { top: 40, bottom: 88 }, true],
    ['inteiro à vista', { top: 200, bottom: 248 }, false],
  ])('janela baixa, com o título %s: ele só vai ao meio se precisa', (_onde, lugar, vaiAoMeio) => {
    render(
      <>
        <header />
        {pagina(30)}
      </>
    )
    const caixa = vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (
      this: Element
    ) {
      return (this.tagName === 'HEADER' ? { top: 0, bottom: 64 } : lugar) as DOMRect
    })
    fireEvent.click(botao()!)
    caixa.mockRestore()
    expect(rolar.mock.calls).toEqual([
      [{ block: 'nearest' }],
      ...(vaiAoMeio ? [[{ block: 'center' }]] : []),
    ])
    expect(document.activeElement).toBe(todos()[12]!.querySelector('h2'))
    if (vaiAoMeio) expect(rolar.mock.contexts.at(-1)).toBe(document.activeElement)
  })

  it('trocar de categoria volta a 12', () => {
    const { rerender } = render(pagina(30))
    fireEvent.click(botao()!)
    expect(aVista()).toBe(24)
    rerender(pagina(30, 'liga'))
    expect(aVista()).toBe(12)
    expect(aviso()).toBeEmptyDOMElement()
  })

  it('só a primeira foto é pedida já: as escondidas esperam', () => {
    render(pagina(50))
    const fotos = [...document.querySelectorAll('img')].map((foto) => foto.getAttribute('loading'))
    expect(fotos).toEqual(['eager', ...Array.from({ length: 49 }, () => 'lazy')])
  })

  it('é um botão, e nada vai ao endereço', () => {
    render(pagina(50))
    expect(botao()).toHaveAttribute('type', 'button')
    fireEvent.click(botao()!)
    expect(location.search + location.hash).toBe('')
  })
})

describe('sem JavaScript, e enquanto ele não chega', () => {
  const css = readFileSync('src/features/noticias/componentes/ListaDasNoticias.module.css', 'utf8')
  const [sempre = '', comScript = ''] = css.split('@media (scripting: enabled) {')

  it('as 50 estão no HTML do servidor', () => {
    expect(renderToString(pagina(50)).match(/<article/g)).toHaveLength(50)
  })

  it('só o CSS de JavaScript ligado esconde: fora dele, todas aparecem, e o botão não', () => {
    expect(sempre).not.toMatch(/\.escondida/)
    expect(sempre).toMatch(/\.mais \{\s*display: none;/)
    expect(comScript).toMatch(/\.escondida \{\s*display: var\(--escondida, none\);/)
  })

  it('se ele não carrega, 10 segundos depois aparecem todas e o botão sai', () => {
    expect(comScript).toMatch(/\.esperando \{[^}]*animation: soltar calc\([^;]* \* 10\) step-end/)
    expect(comScript, 'sem ele, o Safari não solta').toMatch(/from \{\s*--escondida: none;/)
    expect(comScript).toMatch(/to \{\s*--escondida: flex;\s*--mais: none;/)
    expect(renderToString(pagina(50))).toMatch(/class="[^"]*esperando/)
  })

  /* A classe da lista no HTML do servidor: é ela que liga a animação de 10 segundos. */
  const classeNoServidor = (quantas: number) =>
    renderToString(pagina(quantas)).match(/<div class="([^"]*)"><ul [^>]*class="[^"]*grade/)?.[1]

  it.each([1, 11, 12])('com %i, nada está escondido, e a espera nem começa', (quantas) => {
    expect(classeNoServidor(quantas)).toMatch(/lista/)
    expect(classeNoServidor(quantas)).not.toMatch(/esperando|pronta/)
  })

  it.each([13, 50])('com %i, a espera começa com a página', (quantas) => {
    expect(classeNoServidor(quantas)).toMatch(/esperando/)
  })

  it.each([
    ['com as outras escondidas, assume e desliga a espera', 'none', /pronta/],
    ['com todas já à vista, deixa como está', 'flex', /esperando/],
  ])('quando ele chega %s', (_caso, display, classe) => {
    const folha = document.createElement('style')
    folha.dataset.doTeste = ''
    folha.textContent = `[class*="escondida"] { display: ${display} }`
    document.head.append(folha)
    render(pagina(50))
    expect(document.querySelector('ul[class*="grade"]')!.parentElement!.className).toMatch(classe)
  })
})
