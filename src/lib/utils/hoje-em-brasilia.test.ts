import { afterEach, describe, expect, it, vi } from 'vitest'
import { hojeEmBrasilia } from './hoje-em-brasilia'

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('o dia de hoje em Brasília', () => {
  it.each([
    /* 22h00 de 31 de dezembro em Brasília: em UTC, já é 1º de janeiro. */
    ['2027-01-01T01:00:00Z', '2026-12-31'],
    ['2027-01-01T02:59:59Z', '2026-12-31'],
    ['2027-01-01T03:00:00Z', '2027-01-01'],
    /* No horário de verão de 2018, Brasília estava duas horas atrás de UTC. */
    ['2018-12-01T02:00:00Z', '2018-12-01'],
  ])('%s é %s, em qualquer fuso do servidor', (instante, dia) => {
    for (const fuso of ['UTC', 'Asia/Tokyo', 'Pacific/Honolulu']) {
      vi.stubEnv('TZ', fuso)
      expect(hojeEmBrasilia(new Date(instante)), fuso).toBe(dia)
    }
  })
})
