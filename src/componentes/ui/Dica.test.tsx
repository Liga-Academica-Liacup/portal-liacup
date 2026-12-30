/* Aparecer com o mouse e com o foco é do CSS: quem prova é o navegador, em tests/painel. */
import { render, screen } from '@testing-library/react'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, it } from 'vitest'
import { Dica } from './Dica'

it('escreve o texto ao lado do controle, e o leitor de tela não o ouve duas vezes', () => {
  render(
    <Dica texto="Editar">
      <button aria-label="Editar: uma notícia" />
    </Dica>
  )
  expect(screen.getByRole('button')).toHaveAccessibleName('Editar: uma notícia')
  expect(screen.getByRole('button')).not.toHaveAccessibleDescription()
  expect(screen.getByText('Editar').closest('[aria-hidden="true"]')).not.toBeNull()
})

it('tem a regra do foco pelo teclado e a do mouse', () => {
  const css = readFileSync(join(process.cwd(), 'src/componentes/ui/Dica.module.css'), 'utf8')
  expect(css).toMatch(/\.comDica :focus-visible ~ \.dica \{\s*visibility: visible/)
  expect(css).toMatch(/\.comDica:hover \.dica \{\s*visibility: visible/)
})
