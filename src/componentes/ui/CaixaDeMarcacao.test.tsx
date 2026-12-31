import { readFileSync } from 'node:fs'
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { CaixaDeMarcacao } from './CaixaDeMarcacao'

const noFormulario = () => [...new FormData(document.querySelector('form')!)]

describe('CaixaDeMarcacao', () => {
  it('desmarcada não vai no formulário; marcada pelo rótulo, vai com o valor', () => {
    const aoMudar = vi.fn()
    render(
      <form>
        <CaixaDeMarcacao rotulo="Tirar" nome="tirar" valor="sim" aoMudar={aoMudar} />
      </form>
    )
    expect(noFormulario()).toEqual([])
    fireEvent.click(screen.getByText('Tirar'))
    expect(screen.getByRole('checkbox', { name: 'Tirar' })).toBeChecked()
    expect(noFormulario()).toEqual([['tirar', 'sim']])
    expect(aoMudar).toHaveBeenCalledWith(true)
  })

  it('pode já vir marcada, e a ajuda é anunciada com ela', () => {
    render(
      <CaixaDeMarcacao rotulo="Tirar" nome="t" valor="sim" ajuda="Só ao salvar." marcadaNoInicio />
    )
    expect(screen.getByRole('checkbox')).toBeChecked()
    expect(screen.getByRole('checkbox')).toHaveAccessibleDescription('Só ao salvar.')
  })

  it('o alvo de toque é a caixa inteira', () => {
    const css = readFileSync('src/componentes/ui/CaixaDeMarcacao.module.css', 'utf8')
    const [, caixa = ''] = css.split('.caixa {')
    expect(caixa).toMatch(/width: var\(--alvo-de-toque\);\s*height: var\(--alvo-de-toque\);/)
  })
})
