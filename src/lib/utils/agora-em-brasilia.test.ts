import { afterEach, describe, expect, it, vi } from 'vitest'
import { agoraEmBrasilia } from './agora-em-brasilia'

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('o dia e a hora de agora em Brasília', () => {
  it.each([
    /* 21h30 em Brasília: em UTC, já é o dia seguinte. */
    ['2026-08-14T00:30:00Z', '2026-08-13T21:30'],
    ['2026-08-29T02:59:59.999Z', '2026-08-28T23:59'],
    /* A meia-noite é 00 do dia que começa, e nunca 24. */
    ['2026-08-29T03:00:00Z', '2026-08-29T00:00'],
    ['2027-01-01T02:59:00Z', '2026-12-31T23:59'],
    ['2028-02-29T15:05:00Z', '2028-02-29T12:05'],
  ])('%s é %s, em qualquer fuso do servidor', (instante, esperado) => {
    for (const fuso of ['UTC', 'Asia/Tokyo', 'Pacific/Honolulu']) {
      vi.stubEnv('TZ', fuso)
      expect(agoraEmBrasilia(new Date(instante)), fuso).toBe(esperado)
    }
  })
})
