import { expect, it } from 'vitest'
import { ehIdentificador } from './identificador'

/* A forma do identificador (change painel-de-noticias, D4 e D6). */
const ID = '0b9f6a52-7a0e-4c57-9f0e-1d2c3b4a5f60'

it('o que o banco escreve passa', () => {
  expect(ehIdentificador(ID)).toBe(true)
})

it.each([
  '',
  'nova',
  ID.toUpperCase(),
  ID.replaceAll('-', ''),
  `${ID} `,
  `${ID}\n`,
  `${ID}/../../entrar`,
  `{${ID}}`,
  `//${ID}`,
  '../entrar',
  null,
  undefined,
  7,
  [[ID]],
])('%j não passa', (valor) => {
  expect(ehIdentificador(valor)).toBe(false)
})
