import { expect, it } from 'vitest'
import { situacaoDoConteudo } from './situacao-do-conteudo'

it.each([
  [false, false, 'rascunho'],
  [true, false, 'publicada'],
  [true, true, 'arquivada'],
  [false, true, 'arquivada'],
])('publicado %j e arquivado %j: %s', (publicado, arquivado, situacao) => {
  expect(situacaoDoConteudo({ publicado, arquivado })).toBe(situacao)
})
