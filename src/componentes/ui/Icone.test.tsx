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

  it('e escondido de leitor de tela, porque o texto do link ja diz tudo', () => {
    const { container } = render(<Icone nome="email" />)
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
  })

  it('fica fora da ordem de tabulacao', () => {
    const { container } = render(<Icone nome="email" />)
    expect(container.querySelector('svg')).toHaveAttribute('focusable', 'false')
  })
})
