import { describe, expect, it } from 'vitest'
import { DO_RASCUNHO, DO_SITE } from '../../../tests/inscricoes-falsas'
import { AVISOS_DAS_INSCRICOES } from './conteudo-do-painel'
import { paraCadaCampo } from './regras-do-cronograma'
import {
  avisoDoEndereco,
  cronogramaDoPasso,
  estadoInicialDoCronograma,
  NOMES_DOS_AVISOS,
  oQueOsCamposMostram,
} from './regras-do-painel'

const OS_DOIS = { noSite: DO_SITE, rascunho: DO_RASCUNHO }
const SO_NO_SITE = { noSite: DO_SITE, rascunho: null }
const NADA = { noSite: null, rascunho: null }

it('o formulário vem com o rascunho; sem ele, com o do site; sem nada, só com a hora', () => {
  expect(estadoInicialDoCronograma(OS_DOIS, 'v')).toEqual({
    valores: DO_RASCUNHO,
    versao: 'v',
    erros: paraCadaCampo(() => null),
    aviso: null,
  })
  expect(estadoInicialDoCronograma(SO_NO_SITE, 'v').valores).toEqual(DO_SITE)
  const vazio = { ...paraCadaCampo(() => ''), fim_hora: '23:59' }
  expect(estadoInicialDoCronograma(NADA, 'v').valores).toEqual(vazio)
})

it('a linha acima dos campos diz o que eles mostram', () => {
  const noDiaDoResultado = new Date('2026-08-31T23:59:00-03:00')
  const noDiaSeguinte = new Date('2026-09-01T00:00:00-03:00')
  expect(oQueOsCamposMostram(OS_DOIS, noDiaSeguinte)).toBe('rascunho')
  expect(oQueOsCamposMostram(SO_NO_SITE, noDiaDoResultado)).toBe('no-site')
  expect(oQueOsCamposMostram(SO_NO_SITE, noDiaSeguinte)).toBe('terminado')
  expect(oQueOsCamposMostram(NADA, noDiaSeguinte)).toBe('nada')
})

it('publicar age sobre o rascunho, e tirar do ar, sobre o que está no site', () => {
  expect(cronogramaDoPasso('publicar', OS_DOIS)).toBe(DO_RASCUNHO)
  expect(cronogramaDoPasso('publicar', SO_NO_SITE)).toBeNull()
  expect(cronogramaDoPasso('tirar-do-ar', OS_DOIS)).toBe(DO_SITE)
  expect(cronogramaDoPasso('tirar-do-ar', { ...OS_DOIS, noSite: null })).toBeNull()
})

describe('os avisos do endereço', () => {
  it('são os sete, todos com o começo só das inscrições, e cada um tem frase', () => {
    expect(NOMES_DOS_AVISOS).toHaveLength(7)
    for (const nome of NOMES_DOS_AVISOS) {
      expect(nome).toMatch(/^inscricoes-/)
      expect(avisoDoEndereco(nome)).toBe(nome)
      expect(AVISOS_DAS_INSCRICOES[nome]).not.toBe('')
    }
  })
  it('os do edital, e qualquer outro valor, não são daqui', () => {
    for (const valor of [
      'publicado',
      'nao-vale',
      'toString',
      '',
      undefined,
      ['inscricoes-publicado'],
    ])
      expect(avisoDoEndereco(valor), String(valor)).toBeNull()
  })
})
