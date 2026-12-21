import { afterAll, describe, expect, it } from 'vitest'
import { r2Publicada } from './r2-publicada'

/*
 * O interruptor da R2 (change pagina-noticias, D1; spec publicacao-do-site, cenário
 * "Valores parecidos não ligam a R2"): os sete valores do cenário e o `true`, mais o
 * `True`, como no SITE_PUBLICADO. Cada caso conferido até o fim entra no contador (RP-12).
 */
const NAO_LIGAM: ReadonlyArray<{ nome: string; valor: string | undefined }> = [
  { nome: 'ausente', valor: undefined },
  { nome: 'vazio', valor: '' },
  { nome: 'TRUE', valor: 'TRUE' },
  { nome: 'True', valor: 'True' },
  { nome: '1', valor: '1' },
  { nome: 'sim', valor: 'sim' },
  { nome: 'false', valor: 'false' },
  { nome: '" true" (com espaço)', valor: ' true' },
]

let casosConferidos = 0

describe('r2Publicada', () => {
  it('o texto exato `true` liga a R2', () => {
    expect(r2Publicada('true')).toBe(true)
    casosConferidos += 1
  })

  it.each(NAO_LIGAM)('$nome não liga a R2', ({ valor }) => {
    expect(r2Publicada(valor)).toBe(false)
    casosConferidos += 1
  })

  afterAll(() => {
    process.stdout.write(`Valores de R2_PUBLICADA conferidos: ${casosConferidos}\n`)
  })
})
