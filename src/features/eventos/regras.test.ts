import { afterAll, afterEach, describe, expect, it, vi } from 'vitest'
import {
  enderecoDoLado,
  inicioDoDiaEmBrasilia,
  ladoDaBusca,
  quandoDoEvento,
  separarPeloDia,
} from './regras'

/*
 * A fronteira entre próximos e anteriores (change leitura-de-noticias-e-eventos, D4,
 * Q2 (a)): a meia-noite de hoje em Brasília, pela base de fusos, sem −3 fixo. O evento do
 * dia fica em próximos até a meia-noite. Cada caso conferido entra no contador (RP-12).
 */
const CASOS: ReadonlyArray<{ nome: string; agora: string; inicio: string }> = [
  {
    nome: '23h59 de D: o dia ainda é D',
    agora: '2031-06-10T23:59:00-03:00',
    inicio: '2031-06-10T03:00:00.000Z',
  },
  {
    nome: '00h01 de D+1: o dia já é D+1',
    agora: '2031-06-11T00:01:00-03:00',
    inicio: '2031-06-11T03:00:00.000Z',
  },
  {
    nome: '22h de D, que já é D+1 em UTC: o dia ainda é D',
    agora: '2031-06-10T22:00:00-03:00',
    inicio: '2031-06-10T03:00:00.000Z',
  },
  {
    nome: 'a meia-noite exata é o início do próprio dia',
    agora: '2031-06-11T00:00:00-03:00',
    inicio: '2031-06-11T03:00:00.000Z',
  },
  {
    nome: 'meio-dia de D',
    agora: '2031-06-10T12:00:00-03:00',
    inicio: '2031-06-10T03:00:00.000Z',
  },
  {
    nome: 'com horário de verão (dezembro de 2018, UTC−2)',
    agora: '2018-12-01T12:00:00-02:00',
    inicio: '2018-12-01T02:00:00.000Z',
  },
  {
    nome: 'no dia em que o horário de verão começou à meia-noite (04/11/2018)',
    agora: '2018-11-04T15:00:00-02:00',
    inicio: '2018-11-04T03:00:00.000Z',
  },
  {
    nome: 'no dia em que o horário de verão acabou (17/02/2019)',
    agora: '2019-02-17T15:00:00-03:00',
    inicio: '2019-02-17T03:00:00.000Z',
  },
]

let casosConferidos = 0

describe('inicioDoDiaEmBrasilia', () => {
  it.each(CASOS)('$nome', ({ agora, inicio }) => {
    expect(inicioDoDiaEmBrasilia(new Date(agora)).toISOString()).toBe(inicio)
    casosConferidos += 1
  })

  it('não altera o instante recebido', () => {
    const agora = new Date('2031-06-10T22:00:00-03:00')
    inicioDoDiaEmBrasilia(agora)
    expect(agora.toISOString()).toBe('2031-06-11T01:00:00.000Z')
    casosConferidos += 1
  })

  afterAll(() => {
    process.stdout.write(`Instantes da fronteira de Brasília conferidos: ${casosConferidos}\n`)
  })
})

/* A divisão da lista guardada, a cada visita (change banco-sempre-acordado, D4). */
describe('separarPeloDia', () => {
  const evento = (id: string, dataEvento: string) => ({
    id,
    titulo: id,
    descricao: null,
    dataEvento,
    local: null,
    inscricaoUrl: null,
  })
  const separar = (...datas: string[]) => {
    const eventos = datas.map((data) => evento(data, data))
    const lados = separarPeloDia(eventos, new Date('2031-06-10T22:00:00-03:00'))
    return [lados.proximos.map(({ id }) => id), lados.anteriores.map(({ id }) => id)]
  }

  it('compara instantes, e não o texto da data', () => {
    /* A meia-noite de Brasília em três fusos, e um milésimo antes dela em outros dois. */
    const naHora = ['2031-06-10T03:00:00+00:00', '2031-06-10T00:00:00-03:00', '2031-06-10 05:00+02']
    const antes = ['2031-06-10T02:59:59.999+00:00', '2031-06-10T11:59:59.999+09:00']
    expect(separar(...naHora, ...antes)).toEqual([naHora, antes])
  })

  it('data que não é um instante não derruba nem desarruma as outras', () => {
    const [proximos, anteriores] = separar(
      'infinity',
      'sem-data',
      '2031-07-02T12:00:00+00:00',
      '2031-07-01T12:00:00+00:00',
      '2031-06-01T12:00:00+00:00',
      '-infinity'
    )
    expect(proximos).toEqual([
      '2031-07-01T12:00:00+00:00',
      '2031-07-02T12:00:00+00:00',
      'infinity',
      'sem-data',
    ])
    expect(anteriores).toEqual(['2031-06-01T12:00:00+00:00', '-infinity'])
  })

  it('não altera a lista recebida, que é a mesma da visita seguinte', () => {
    const lista = [evento('b', '2031-07-02T12:00:00Z'), evento('a', '2031-07-01T12:00:00Z')]
    separarPeloDia(lista, new Date('2031-06-10T12:00:00Z'))
    expect(lista.map(({ id }) => id)).toEqual(['b', 'a'])
  })
})

/* A aba, a data e a hora do cartão (change pagina-eventos, D2 e D3). */
describe('a aba do endereço', () => {
  it.each([
    [undefined, 'proximos'],
    ['anteriores', 'anteriores'],
    ['proximos', 'proximos'],
    ['Anteriores', 'proximos'],
    ['outra', 'proximos'],
    ['', 'proximos'],
    [['anteriores', 'anteriores'], 'proximos'],
  ] as const)('?lista=%j é %s', (valor, lado) => {
    expect(ladoDaBusca(valor)).toBe(lado)
  })

  it('cada aba tem o próprio endereço', () => {
    expect(enderecoDoLado('proximos')).toBe('/eventos')
    expect(enderecoDoLado('anteriores')).toBe('/eventos?lista=anteriores')
  })
})

const AGORA = new Date('2026-12-21T12:00:00-03:00')

describe('a data e a hora do cartão, em Brasília', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  /* 22h de 22/08 em Brasília já é dia 23 em UTC. */
  it.each(['America/Sao_Paulo', 'UTC', 'Asia/Tokyo', 'Pacific/Honolulu'])(
    'não muda com o fuso do servidor em %s',
    (fuso) => {
      vi.stubEnv('TZ', fuso)
      expect(quandoDoEvento('2026-08-23T01:00:00+00:00', AGORA)).toEqual({
        dia: '22',
        mes: 'AGO',
        hora: '22h00',
        porExtenso: '22 de agosto de 2026',
        dataIso: '2026-08-22',
      })
    }
  )

  it('às 00h00 em ponto, sem hora; um minuto depois, com hora', () => {
    expect(quandoDoEvento('2026-08-22T03:00:00+00:00', AGORA)).toMatchObject({
      dia: '22',
      hora: null,
    })
    expect(quandoDoEvento('2026-08-22T03:01:00+00:00', AGORA)?.hora).toBe('00h01')
  })

  it('meia-noite universal é 21h00 da véspera em Brasília', () => {
    expect(quandoDoEvento('2026-08-22T00:00:00+00:00', AGORA)).toMatchObject({
      dia: '21',
      hora: '21h00',
    })
  })

  it('o ano acompanha o mês só quando não é o corrente', () => {
    expect(quandoDoEvento('2027-01-05T19:30:00-03:00', AGORA)).toMatchObject({
      dia: '05',
      mes: 'JAN 2027',
      hora: '19h30',
    })
    expect(quandoDoEvento('2025-12-31T19:00:00-03:00', AGORA)?.mes).toBe('DEZ 2025')
  })

  it('o ano corrente é o de Brasília: às 22h de 31/12, ainda é o ano velho', () => {
    const viradaEmUtc = new Date('2027-01-01T01:00:00Z')
    expect(quandoDoEvento('2026-12-31T19:00:00-03:00', viradaEmUtc)?.mes).toBe('DEZ')
    expect(quandoDoEvento('2027-01-01T19:00:00-03:00', viradaEmUtc)?.mes).toBe('JAN 2027')
  })

  it('o dia 1 por extenso é "1º"', () => {
    expect(quandoDoEvento('2026-03-01T19:00:00-03:00', AGORA)).toMatchObject({
      dia: '01',
      porExtenso: '1º de março de 2026',
    })
  })

  it('data que não é um instante devolve nulo, sem lançar', () => {
    expect(quandoDoEvento('infinity', AGORA)).toBeNull()
  })
})
