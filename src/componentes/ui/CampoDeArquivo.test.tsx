import { readFileSync } from 'node:fs'
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { CampoDeArquivo } from './CampoDeArquivo'

const FOTO = new File(['x'], 'encontro.png', { type: 'image/png' })

describe('CampoDeArquivo', () => {
  it('é o campo do navegador, com o rótulo, o nome e os tipos da lista de arquivos', () => {
    render(<CampoDeArquivo rotulo="Escolher arquivo" nome="arquivo" tipos="image/png" />)
    const campo = screen.getByLabelText('Escolher arquivo')
    expect(campo.tagName).toBe('INPUT')
    expect(campo).toHaveAttribute('type', 'file')
    expect(campo).toHaveAttribute('name', 'arquivo')
    expect(campo).toHaveAttribute('accept', 'image/png')
    expect(campo).toBeVisible()
  })

  it('liga a ajuda e o erro ao campo, anuncia o erro e o marca como inválido', () => {
    render(
      <CampoDeArquivo
        rotulo="Arquivo"
        nome="a"
        tipos="image/png"
        ajuda="Só PNG."
        erro="Não abre."
      />
    )
    const campo = screen.getByLabelText('Arquivo')
    expect(campo).toBeInvalid()
    expect(campo).toHaveAccessibleDescription('Só PNG. Não abre.')
    expect(screen.getByRole('alert')).toHaveTextContent('Não abre.')
  })

  it('avisa quem usa do arquivo escolhido, e também de quando a pessoa desiste', () => {
    const aoEscolher = vi.fn()
    render(<CampoDeArquivo rotulo="Arquivo" nome="a" tipos="image/png" aoEscolher={aoEscolher} />)
    const campo = screen.getByLabelText('Arquivo')
    fireEvent.change(campo, { target: { files: [FOTO] } })
    fireEvent.change(campo, { target: { files: [] } })
    expect(aoEscolher.mock.calls).toEqual([[FOTO], [null]])
  })

  it('o botão do navegador some sem `display: none`, que no Safari esconde o nome do arquivo', () => {
    const css = readFileSync('src/componentes/ui/CampoDeArquivo.module.css', 'utf8')
    const [, botao = ''] = css.split('::file-selector-button {')
    expect(botao).toMatch(/width: 0;/)
    expect(botao).not.toMatch(/display:/)
  })
})
