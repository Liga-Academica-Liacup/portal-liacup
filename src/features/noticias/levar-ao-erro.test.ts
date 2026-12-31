import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { levarAoErro } from './levar-ao-erro'

const rolar = vi.fn()
const lugar = (elemento: Element, top: number, bottom: number) =>
  vi.spyOn(elemento, 'getBoundingClientRect').mockReturnValue({ top, bottom } as DOMRect)

function montar(doCampo: [number, number], doErro: [number, number]) {
  document.body.innerHTML =
    '<input aria-describedby="ajuda erro"><p id="ajuda">Ajuda</p><p id="erro">Erro</p>'
  const campo = document.querySelector('input')!
  lugar(campo, ...doCampo)
  lugar(document.getElementById('erro')!, ...doErro)
  return campo
}

beforeEach(() => {
  vi.stubGlobal('innerHeight', 720)
  vi.stubGlobal('scrollBy', rolar.mockClear())
})
afterEach(() => vi.unstubAllGlobals())

it('com o campo e o erro inteiros na janela, só o foco muda', () => {
  const campo = montar([600, 644], [690, 720])
  levarAoErro(campo)
  expect(campo).toHaveFocus()
  expect(rolar).not.toHaveBeenCalled()
})

it.each([
  ['o erro abaixo da janela', [690, 780], [826, 845], 407.5],
  ['só o erro cortado', [600, 644], [710, 730], 305],
  ['o campo acima da janela', [-40, 4], [20, 40], -360],
] as const)('%s: os dois vão ao meio, de uma vez', (_, doCampo, doErro, top) => {
  const campo = montar([...doCampo], [...doErro])
  const foco = vi.spyOn(campo, 'focus')
  levarAoErro(campo)
  expect(foco).toHaveBeenCalledExactlyOnceWith({ preventScroll: true })
  expect(rolar).toHaveBeenCalledExactlyOnceWith({ top, behavior: 'instant' })
})

it('sem lugar para os dois, vale o erro', () => {
  vi.stubGlobal('innerHeight', 120)
  levarAoErro(montar([0, 90], [140, 160]))
  expect(rolar).toHaveBeenCalledExactlyOnceWith({ top: 90, behavior: 'instant' })
})

it('sem erro ligado, vale o campo', () => {
  document.body.innerHTML = '<input>'
  const campo = document.querySelector('input')!
  lugar(campo, 700, 744)
  levarAoErro(campo)
  expect(rolar).toHaveBeenCalledExactlyOnceWith({ top: 362, behavior: 'instant' })
})
