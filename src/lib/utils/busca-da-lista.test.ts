import { describe, expect, it } from 'vitest'
import { estaFiltrando, filtroDaLista, padraoDaBusca } from './busca-da-lista'

/* Change publicar-noticias, D7. O que o banco acha com cada padrão está em
   tests/banco/noticias-do-painel.test.ts. */
describe('a busca e o filtro da lista', () => {
  const SEM_FILTRO = { busca: '', situacao: null }

  it('nada pedido, ou pedido repetido: a lista inteira', () => {
    for (const pedido of [{}, { busca: '', situacao: '' }, { busca: ['a', 'b'], situacao: ['x'] }])
      expect(filtroDaLista(pedido)).toEqual(SEM_FILTRO)
    expect(estaFiltrando(SEM_FILTRO)).toBe(false)
  })

  it.each(['rascunho', 'publicada', 'arquivada'] as const)('a situação %s', (situacao) => {
    const filtro = filtroDaLista({ situacao })
    expect(filtro).toEqual({ busca: '', situacao })
    expect(estaFiltrando(filtro)).toBe(true)
  })

  it.each(['Rascunho', 'todas', 'toString', 'rascunho,arquivado.eq.true', ['rascunho']])(
    'a situação %j é "Todas"',
    (situacao) => {
      expect(filtroDaLista({ situacao }).situacao).toBeNull()
    }
  )

  it.each([
    ['os espaços das pontas saem', '  um título \n', 'um título'],
    ['a letra e o acento separados se juntam', 'Noti\u0301cia', 'Not\u00edcia'],
    ['o caractere nulo anula a busca', 'a\0b', ''],
    ['só espaços é sem busca', '   ', ''],
    ['corta em 60', 'x'.repeat(61), 'x'.repeat(60)],
    ['corta por caractere inteiro', '\u{1F98B}'.repeat(61), '\u{1F98B}'.repeat(60)],
    ['o acento separado não gasta dois dos 60', 'a\u0301'.repeat(60), '\u00e1'.repeat(60)],
  ])('%s', (_caso, digitado, busca) => {
    const filtro = filtroDaLista({ busca: digitado })
    expect(filtro).toEqual({ busca, situacao: null })
    expect(estaFiltrando(filtro)).toBe(busca !== '')
  })

  it('a letra com acento em português vira o conjunto das formas, com a marca separada opcional', () => {
    const doI = '[iíIÍ][\u0300-\u036f]?'
    for (const letra of 'iíIÍ') expect(padraoDaBusca(letra)).toBe(doI)
    expect(padraoDaBusca('ç')).toBe('[cçCÇ][\u0300-\u036f]?')
    expect(padraoDaBusca('b7 ñ')).toBe('b7 ñ')
  })

  it('todo sinal leva a barra, e letra e número nunca', () => {
    const ascii = Array.from({ length: 95 }, (_, n) => String.fromCharCode(32 + n))
    const sinais = ascii.filter((caractere) => !/[ \w]|_/.test(caractere)).concat('_')
    expect(sinais).toHaveLength(32)
    for (const sinal of sinais) expect(padraoDaBusca(sinal)).toBe(`\\${sinal}`)
    const outros = ascii.filter((caractere) => !sinais.includes(caractere))
    for (const outro of outros) expect(padraoDaBusca(outro), outro).not.toContain('\\')
    expect(padraoDaBusca('\\d')).toBe('\\\\d')
  })
})
