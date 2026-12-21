import { afterAll, describe, expect, it } from 'vitest'
import { inicioDoDiaEmBrasilia } from './regras'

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
