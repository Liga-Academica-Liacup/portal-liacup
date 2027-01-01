/*
 * A CONTA DO ESTADO E AS DATAS PARA MOSTRAR (change estado-das-inscricoes, D2 e D6). A hora é sempre dada, e nunca a do dia
 * em que o teste roda. Em 2026, Brasília está três horas atrás de UTC.
 */
import { afterEach, describe, expect, it, vi } from 'vitest'
import { DO_SITE } from '../../../tests/inscricoes-falsas'
import { CONTEUDO_DO_PROCESSO_SELETIVO } from './conteudo'
import {
  datasDasEtapas,
  fimNoSelo,
  fimPorExtenso,
  situacaoDasInscricoes,
} from './regras-das-inscricoes'
import type { Cronograma } from './tipos'

afterEach(() => {
  vi.unstubAllEnvs()
})

const { formulario, ...DATAS } = DO_SITE
const em = (horaDeBrasilia: string) => new Date(`${horaDeBrasilia}-03:00`)
const estadoEm = (hora: string, mudanca: Partial<Cronograma> = {}) =>
  situacaoDasInscricoes({ ...DO_SITE, ...mudanca }, em(hora)).estado

describe('o estado', () => {
  it.each([
    ['2026-08-13T23:59:59', 'marcado'],
    /* 21h30 de 13/08 em Brasília já é 14/08 em UTC. */
    ['2026-08-13T21:30:00', 'marcado'],
    ['2026-08-14T00:00:00', 'aberto'],
    ['2026-08-20T21:00:00', 'aberto'],
    ['2026-08-21T21:00:00', 'aberto'],
    /* "Até 23h59" vale o minuto inteiro. */
    ['2026-08-21T23:59:00', 'aberto'],
    ['2026-08-21T23:59:59.999', 'aberto'],
    ['2026-08-22T00:00:00', 'encerrado'],
    ['2026-08-31T00:00:00', 'encerrado'],
    ['2026-08-31T23:59:59.999', 'encerrado'],
    ['2026-09-01T00:00:00', 'fechado'],
  ])('%s: %s, em qualquer fuso do servidor', (hora, estado) => {
    for (const fuso of ['UTC', 'Asia/Tokyo', 'Pacific/Honolulu']) {
      vi.stubEnv('TZ', fuso)
      expect(estadoEm(hora), fuso).toBe(estado)
    }
  })

  it('com a hora do fim às 18h00, e às 00h00', () => {
    expect(estadoEm('2026-08-21T18:00:59', { fim_hora: '18:00' })).toBe('aberto')
    expect(estadoEm('2026-08-21T18:01:00', { fim_hora: '18:00' })).toBe('encerrado')
    expect(estadoEm('2026-08-21T00:00:59', { fim_hora: '00:00' })).toBe('aberto')
    expect(estadoEm('2026-08-21T00:01:00', { fim_hora: '00:00' })).toBe('encerrado')
  })

  it('na virada do ano, e em 29/02', () => {
    const virada = {
      ...{ inicio: '2026-12-31', fim: '2026-12-31', entrevistas_inicio: '2027-01-04' },
      ...{ entrevistas_fim: '2027-01-05', resultado: '2027-01-08' },
    }
    expect(estadoEm('2026-12-31T00:00:00', virada)).toBe('aberto')
    expect(estadoEm('2026-12-31T23:59:59', virada)).toBe('aberto')
    expect(estadoEm('2027-01-01T00:00:00', virada)).toBe('encerrado')
    expect(estadoEm('2027-01-09T00:00:00', virada)).toBe('fechado')
    const bissexto = {
      ...{ inicio: '2028-02-28', fim: '2028-02-29', entrevistas_inicio: '2028-03-01' },
      ...{ entrevistas_fim: '2028-03-01', resultado: '2028-03-02' },
    }
    expect(estadoEm('2028-02-29T23:59:59', bissexto)).toBe('aberto')
    expect(estadoEm('2028-03-01T00:00:00', bissexto)).toBe('encerrado')
  })

  it('o link só sai com as inscrições abertas; fora disso, nem escondido', () => {
    const ver = (hora: string) => situacaoDasInscricoes(DO_SITE, em(hora))
    expect(ver('2026-08-14T00:00:00')).toEqual({ estado: 'aberto', datas: DATAS, formulario })
    for (const hora of ['2026-08-01T12:00:00', '2026-08-25T12:00:00', '2026-10-01T12:00:00'])
      expect(JSON.stringify(ver(hora)), hora).not.toContain('forms.gle')
    expect(ver('2026-08-01T12:00:00')).toEqual({ estado: 'marcado', datas: DATAS })
    expect(ver('2026-08-25T12:00:00')).toEqual({ estado: 'encerrado', datas: DATAS })
  })

  it('sem nada publicado, e depois do resultado, é o mesmo selo e o mesmo aviso de sempre', () => {
    const fechadas = CONTEUDO_DO_PROCESSO_SELETIVO.inscricoes
    expect(situacaoDasInscricoes(null, em('2026-08-15T12:00:00'))).toBe(fechadas)
    expect(situacaoDasInscricoes(DO_SITE, em('2026-09-01T12:00:00'))).toBe(fechadas)
  })
})

describe('a data de cada etapa', () => {
  it('no mesmo ano, sem o ano, e a hora do fim sempre', () => {
    expect(datasDasEtapas(DATAS)).toEqual({
      inscricoes: '14/08 a 21/08, até 23h59',
      entrevistas: '24/08 a 28/08',
      resultado: '31/08',
    })
  })
  it('um dia só aparece uma vez', () => {
    const umDia = { ...DATAS, inicio: '2026-08-21', entrevistas_fim: '2026-08-24' }
    expect(datasDasEtapas(umDia)).toMatchObject({
      inscricoes: '21/08, até 23h59',
      entrevistas: '24/08',
    })
  })
  it('com dois anos, todas levam o ano', () => {
    const virada = {
      ...{ inicio: '2026-12-14', fim: '2027-01-08', fim_hora: '23:59' },
      ...{ entrevistas_inicio: '2027-01-11', entrevistas_fim: '2027-01-15' },
      resultado: '2027-01-18',
    }
    expect(datasDasEtapas(virada)).toEqual({
      inscricoes: '14/12/2026 a 08/01/2027, até 23h59',
      entrevistas: '11/01/2027 a 15/01/2027',
      resultado: '18/01/2027',
    })
  })
  it('cada etapa com data é a certa, e as outras duas ficam sem', () => {
    const marcos = CONTEUDO_DO_PROCESSO_SELETIVO.etapas.map(({ nome, marco }) => [nome, marco])
    expect(marcos).toEqual([
      ['Inscrição por formulário', 'inscricoes'],
      ['Análise do produto', undefined],
      ['Entrevista online via Meet', 'entrevistas'],
      ['Resultado', 'resultado'],
      ['Integração', undefined],
    ])
  })
})

it('o último dia, no selo e na frase da inicial: a hora só aparece se não for 23h59', () => {
  const as18 = { fim: '2026-08-28', fim_hora: '18:00' }
  const noFimDoDia = { ...as18, fim_hora: '23:59' }
  expect([fimNoSelo(noFimDoDia), fimNoSelo(as18)]).toEqual(['28/08', '28/08, 18h00'])
  expect([fimPorExtenso(noFimDoDia), fimPorExtenso(as18)]).toEqual([
    '28 de agosto',
    '28 de agosto, às 18h00',
  ])
})
