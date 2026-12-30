/*
 * Teste de unidade do componente de icone.
 * A secao 7 dos padroes exige teste para todo componente de ui/.
 */
import { describe, expect, it } from 'vitest'
import { render } from '@testing-library/react'
import { Icone } from './Icone'

describe('Icone', () => {
  it('desenha a variante pedida', () => {
    const { container } = render(<Icone nome="instagram" />)
    expect(container.querySelector('svg')).toHaveAttribute('data-icone', 'instagram')
  })

  it('desenha desenhos diferentes para nomes diferentes', () => {
    const instagram = render(<Icone nome="instagram" />).container.innerHTML
    const email = render(<Icone nome="email" />).container.innerHTML
    expect(instagram).not.toEqual(email)
  })

  it('desenha a seta, diferente dos outros', () => {
    const seta = render(<Icone nome="seta" />).container
    expect(seta.querySelector('svg')).toHaveAttribute('data-icone', 'seta')
    expect(seta.innerHTML).not.toEqual(render(<Icone nome="email" />).container.innerHTML)
  })

  it('desenha o de link externo, diferente dos outros', () => {
    const externo = render(<Icone nome="externo" />).container
    expect(externo.querySelector('svg')).toHaveAttribute('data-icone', 'externo')
    expect(externo.innerHTML).not.toEqual(render(<Icone nome="seta" />).container.innerHTML)
  })

  it('desenha o olho e o olho riscado, diferentes um do outro', () => {
    const olho = render(<Icone nome="olho" />).container
    const riscado = render(<Icone nome="olho-riscado" />).container
    expect(olho.querySelector('svg')).toHaveAttribute('data-icone', 'olho')
    expect(riscado.querySelector('svg')).toHaveAttribute('data-icone', 'olho-riscado')
    expect(riscado.querySelectorAll('path')).toHaveLength(olho.querySelectorAll('path').length + 1)
  })

  it('desenha o lápis, no traço dos outros e diferente deles', () => {
    const lapis = render(<Icone nome="lapis" />).container
    expect(lapis.querySelector('svg')).toHaveAttribute('data-icone', 'lapis')
    expect(lapis.querySelector('svg')).toHaveAttribute('viewBox', '0 0 24 24')
    for (const traco of lapis.querySelectorAll('path'))
      expect(traco).toHaveAttribute('stroke', 'currentColor')
    expect(lapis.innerHTML).not.toEqual(render(<Icone nome="olho" />).container.innerHTML)
  })

  it('desenha as quatro ações do painel, no traço dos outros e diferentes entre si', () => {
    const nomes = ['publicar', 'tirar-do-ar', 'arquivar', 'restaurar', 'lapis', 'olho'] as const
    const desenhos = nomes.map((nome) => {
      const svg = render(<Icone nome={nome} />).container.querySelector('svg')
      expect(svg).toHaveAttribute('data-icone', nome)
      expect(svg).toHaveAttribute('viewBox', '0 0 24 24')
      for (const traco of svg?.children ?? [])
        expect(traco).toHaveAttribute('stroke', 'currentColor')
      return svg?.innerHTML
    })
    expect(new Set(desenhos).size).toBe(nomes.length)
  })

  it('tirar do ar é o globo de publicar, o mesmo, mais um risco', () => {
    const FORMA = ['cx', 'cy', 'r', 'rx', 'ry', 'd']
    const formas = (nome: 'publicar' | 'tirar-do-ar' | 'olho-riscado') =>
      [...render(<Icone nome={nome} />).container.querySelectorAll('circle, ellipse, path')].map(
        (linha) => [linha.tagName, ...FORMA.map((medida) => linha.getAttribute(medida))].join(' ')
      )
    const globo = formas('publicar')
    const risco = formas('olho-riscado').at(-1)
    expect(globo.map((forma) => forma.split(' ')[0])).toEqual(['circle', 'ellipse', 'path'])
    expect(formas('tirar-do-ar')).toEqual([...globo, risco])
  })

  it('no riscado, as linhas do globo se abrem em volta do risco, e o risco é inteiro', () => {
    const { container } = render(<Icone nome="tirar-do-ar" />)
    const linhas = [...container.querySelectorAll('circle, ellipse, path')]
    expect(linhas.map((linha) => linha.hasAttribute('stroke-dasharray'))).toEqual([
      ...[true, true, true],
      false,
    ])
  })

  it('só publicar e tirar do ar usam o globo', () => {
    const outros = ['externo', 'arquivar', 'restaurar', 'lapis', 'olho', 'seta'] as const
    for (const nome of outros)
      expect(render(<Icone nome={nome} />).container.querySelector('ellipse'), nome).toBeNull()
  })

  it('e escondido de leitor de tela, porque o texto do link ja diz tudo', () => {
    const { container } = render(<Icone nome="email" />)
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
  })

  it('fica fora da ordem de tabulacao', () => {
    const { container } = render(<Icone nome="email" />)
    expect(container.querySelector('svg')).toHaveAttribute('focusable', 'false')
  })
})
