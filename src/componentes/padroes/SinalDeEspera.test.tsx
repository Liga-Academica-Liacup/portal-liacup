import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

/*
 * O CSS do sinal de espera (change pagina-eventos, D6). Ele não roda no jsdom, então as
 * regras se conferem no texto. O comportamento, nas abas e no filtro, está em
 * src/app/(site)/(publicas)/sinal-de-espera.test.tsx, a camada que conhece as features.
 */
const CSS = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), 'SinalDeEspera.module.css'),
  'utf8'
)

describe('SinalDeEspera: o CSS', () => {
  it('a marca sai do fluxo, para não mudar o tamanho da opção, e só existe na espera', () => {
    expect(CSS).toMatch(/\.sinal\[aria-busy='true'\]::after \{[^}]*position:\s*absolute/)
    expect(CSS).not.toMatch(/\.sinal::after/)
  })

  it('com movimento reduzido, a marca fica e não se move', () => {
    const reduzido = CSS.slice(CSS.indexOf('@media (prefers-reduced-motion: reduce)'))
    expect(reduzido).toMatch(/animation:\s*none/)
    expect(reduzido).not.toMatch(/display:\s*none/)
  })
})
