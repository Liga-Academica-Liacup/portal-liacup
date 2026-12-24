import { afterEach, describe, expect, it, vi } from 'vitest'
import { conferirAlteracao } from '@/lib/supabase/contrato-de-escrita'
import {
  ROTULO_DA_CATEGORIA,
  categoriaDaBusca,
  ehCategoriaDaNoticia,
  enderecoDaCategoria,
  formatarDataDaNoticia,
  linhaDaDataEFonte,
} from './regras'

/* A regra pura das notícias (change pagina-noticias, D5 e D6). */
afterEach(() => {
  vi.unstubAllEnvs()
})

describe('a data do cartão', () => {
  it.each([
    ['2026-08-10', '10 ago 2026'],
    ['2026-08-02', '02 ago 2026'],
    ['2026-01-01', '01 jan 2026'],
    ['2026-12-31', '31 dez 2026'],
  ])('%s vira %s', (data, esperado) => {
    expect(formatarDataDaNoticia(data)).toBe(esperado)
  })

  it.each(['America/Sao_Paulo', 'Pacific/Honolulu', 'Asia/Tokyo', 'UTC'])(
    'não muda de dia no fuso %s',
    (fuso) => {
      vi.stubEnv('TZ', fuso)
      expect(formatarDataDaNoticia('2026-08-10')).toBe('10 ago 2026')
    }
  )

  it.each(['', '10/08/2026', '2026-13-01', '2026-8-1'])(
    '%j fora do formato volta como veio',
    (d) => {
      expect(formatarDataDaNoticia(d)).toBe(d)
    }
  )

  it('com fonte, "data · fonte"; sem fonte, só a data', () => {
    expect(linhaDaDataEFonte('2026-08-10', 'Diretoria de Comunicação')).toBe(
      '10 ago 2026 · Diretoria de Comunicação'
    )
    expect(linhaDaDataEFonte('2026-08-10', null)).toBe('10 ago 2026')
  })
})

describe('a categoria', () => {
  it('os rótulos provisórios da Q3 (b)', () => {
    expect(ROTULO_DA_CATEGORIA).toEqual({
      liga: 'Notícias da liga',
      paliativos: 'Paliativos no geral',
    })
  })

  it.each([
    ['liga', 'liga'],
    ['paliativos', 'paliativos'],
    ['Liga', undefined],
    ['outra', undefined],
    ['', undefined],
    [undefined, undefined],
  ] as const)('?categoria=%j escolhe %j', (valor, esperado) => {
    expect(categoriaDaBusca(valor)).toBe(esperado)
  })

  it('categoria repetida no endereço é "Todas"', () => {
    expect(categoriaDaBusca(['liga', 'paliativos'])).toBeUndefined()
  })

  it('só os dois códigos são categoria', () => {
    expect(ehCategoriaDaNoticia('liga')).toBe(true)
    expect(ehCategoriaDaNoticia(' liga')).toBe(false)
    expect(ehCategoriaDaNoticia(null)).toBe(false)
  })
})

/* O endereço de cada opção do filtro, e do "Tentar de novo" (rodada 5, D5). */
describe('o endereço da categoria', () => {
  it.each([
    [undefined, '/noticias'],
    ['liga', '/noticias?categoria=liga'],
    ['paliativos', '/noticias?categoria=paliativos'],
  ] as const)('%j leva a %s', (categoria, endereco) => {
    expect(enderecoDaCategoria(categoria)).toBe(endereco)
  })
})

/* O contrato da escrita repete os códigos, porque `lib` não importa de `features`. */
it('o contrato da escrita aceita as categorias da página, e nenhuma outra', () => {
  const codigos = Object.keys(ROTULO_DA_CATEGORIA)
  expect(codigos).toHaveLength(2)
  expect(
    [...codigos, 'outra'].filter((categoria) => conferirAlteracao('noticias', { categoria }).aceito)
  ).toEqual(codigos)
})
