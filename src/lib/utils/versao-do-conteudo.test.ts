import { expect, it } from 'vitest'
import { ehVersao } from './versao-do-conteudo'

it('a versão tem a forma da data do banco', () => {
  for (const certa of ['2031-06-10T12:00:00+00:00', '2031-06-10T12:00:00.123456+00:00'])
    expect(ehVersao(certa), certa).toBe(true)
  for (const outra of ['', 'now', 'infinity', '2031-06-10', '2031-06-10T12:00:00', null, 7])
    expect(ehVersao(outra), String(outra)).toBe(false)
})
