import { readFileSync } from 'node:fs'
import { act, fireEvent, render, screen } from '@testing-library/react'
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

  it('o botão ocupa a largura toda, ou só a do texto quando quem usa pede', () => {
    const classe = () => screen.getByText('Arquivo').className
    const { rerender } = render(<CampoDeArquivo rotulo="Arquivo" nome="a" tipos="image/png" />)
    expect(classe()).toMatch(/larguraTotal/)
    rerender(<CampoDeArquivo rotulo="Arquivo" nome="a" tipos="image/png" largura="natural" />)
    expect(classe()).not.toMatch(/larguraTotal/)
  })

  it('avisa quem usa do arquivo escolhido, e também de quando a pessoa desiste', () => {
    const aoEscolher = vi.fn()
    render(<CampoDeArquivo rotulo="Arquivo" nome="a" tipos="image/png" aoEscolher={aoEscolher} />)
    const campo = screen.getByLabelText('Arquivo')
    fireEvent.change(campo, { target: { files: [FOTO] } })
    fireEvent.change(campo, { target: { files: [] } })
    expect(aoEscolher.mock.calls).toEqual([[FOTO], [null]])
  })

  it('o nome do arquivo aparece embaixo, troca com a escolha e some quando a pessoa desiste', () => {
    render(<CampoDeArquivo rotulo="Arquivo" nome="a" tipos="image/png" />)
    const campo = screen.getByLabelText('Arquivo')
    expect(screen.queryByText('encontro.png')).toBeNull()
    fireEvent.change(campo, { target: { files: [FOTO] } })
    expect(screen.getByText('encontro.png').tagName).toBe('P')
    fireEvent.change(campo, { target: { files: [new File(['y'], 'outra.png')] } })
    expect(screen.getByText('outra.png')).toBeInTheDocument()
    expect(screen.queryByText('encontro.png')).toBeNull()
    fireEvent.change(campo, { target: { files: [] } })
    expect(screen.queryByText('outra.png')).toBeNull()
  })

  it('o nome some também quando o formulário é limpo', async () => {
    render(
      <form aria-label="Envio">
        <CampoDeArquivo rotulo="Arquivo" nome="a" tipos="image/png" />
      </form>
    )
    const campo = screen.getByLabelText('Arquivo')
    fireEvent.change(campo, { target: { files: [FOTO] } })
    Object.defineProperty(campo, 'files', { value: [], configurable: true })
    await act(async () => {
      fireEvent.reset(screen.getByRole('form'))
      await new Promise((pronto) => setTimeout(pronto, 5))
    })
    expect(screen.queryByText('encontro.png')).toBeNull()
  })
})

/* O CSS não roda no jsdom: a regra se confere no texto dele. */
describe('CampoDeArquivo: um controle só na tela', () => {
  const css = readFileSync('src/componentes/ui/CampoDeArquivo.module.css', 'utf8')
  const [semScript = '', comScript = ''] = css.split(
    /@media \(scripting: enabled\) \{\s*@supports selector\(:has\(a\)\) \{/
  )
  const regra = (seletor: string, dentro: string) =>
    dentro.split(`${seletor} {`)[1]?.split('}')[0] ?? ''

  it('sem JavaScript, e no navegador que não conhece a regra: só o campo do navegador', () => {
    expect(regra('.botao', semScript)).toMatch(/clip-path: inset\(50%\)/)
    expect(regra('\n.escolhido', semScript)).toMatch(/display: none/)
    expect(regra('\n.arquivo', semScript)).not.toMatch(/opacity|display|clip-path/)
    /* Nada de JavaScript ligado fora do :has(): sem ele, o anel de foco não apareceria (Firefox 113 a 120). */
    expect(css.match(/scripting: enabled/g)).toHaveLength(1)
    expect(css.match(/@supports selector/g)).toHaveLength(1)
    expect(semScript.replace(/\/\*[\s\S]*?\*\//g, '')).not.toMatch(/@media|@supports|:has\(/)
    /* As duas condições só se fecham no fim do arquivo: nenhuma regra fica entre elas. */
    expect(css).toMatch(/\n {4}\}\n {2}\}\n\}\n$/)
    expect(css.match(/\n {2}\}\n/g)).toHaveLength(1)
    expect(regra('::file-selector-button', semScript)).not.toMatch(/opacity|display|width: 0/)
  })

  it('com JavaScript: só o botão; o campo continua focável, e o anel dele aparece no botão', () => {
    expect(regra('.botao', comScript)).toMatch(/clip-path: none/)
    const campo = regra('    .arquivo', comScript)
    expect(campo).toMatch(/opacity: 0/)
    expect(campo).not.toMatch(/display|visibility/)
    expect(regra('.controle:has(.arquivo:focus-visible) label', comScript)).toMatch(
      /outline: var\(--focus-ring-width\) solid var\(--color-accent-700\)/
    )
    expect(regra('.escolhido', comScript)).toMatch(/display: block/)
  })
})
