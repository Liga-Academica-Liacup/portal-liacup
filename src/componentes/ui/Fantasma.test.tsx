import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Fantasma } from './Fantasma'

/* O traço de um conteúdo que ainda vai chegar (change pagina-noticias, rodada 5, D7). */
describe('Fantasma', () => {
  it('é um bloco vazio, sem texto, com a forma pedida e a classe de quem usa', () => {
    const { container } = render(<Fantasma forma="pilula" className="medida" />)
    const traco = container.firstElementChild as HTMLElement
    expect(traco.textContent).toBe('')
    expect(traco.className).toContain('fantasma')
    expect(traco.className).toContain('pilula')
    expect(traco.className).toContain('medida')
  })

  it('a forma padrão é o traço', () => {
    const { container } = render(<Fantasma />)
    expect(container.firstElementChild?.className).toContain('traco')
  })

  const CSS = readFileSync(
    join(dirname(fileURLToPath(import.meta.url)), 'Fantasma.module.css'),
    'utf8'
  )

  it('o brilho é lento, por token, e para com movimento reduzido', () => {
    expect(CSS).toMatch(/animation:\s*[^;]*var\(--duracao-brilho-do-fantasma\)/)
    const reduzido = CSS.slice(CSS.indexOf('@media (prefers-reduced-motion: reduce)'))
    expect(reduzido).toMatch(/animation:\s*none/)
  })
})
