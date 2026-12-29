/*
 * O AVISO DO ENDEREÇO, UMA VEZ SÓ (change painel-em-subdominio, D8; spec entrada-no-painel, "O aviso
 * ao recarregar"). O Next de verdade, com o botão de voltar, só se prova num navegador.
 */
import { act, fireEvent, render, screen } from '@testing-library/react'
import { StrictMode } from 'react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { AvisoDaChegada } from './AvisoDaChegada'

const FRASE = 'Os outros aparelhos podem continuar abertos.'
/** Mostra a página que o servidor respondeu com essa chave, e deixa o endereço ser trocado. */
const abrir = (chave: string) => {
  const tela = render(<AvisoDaChegada aviso={FRASE} chave={chave} />, { wrapper: StrictMode })
  act(() => void vi.runAllTimers())
  return tela
}
const irPara = (endereco: string) => window.history.replaceState(null, '', endereco)
const agora = () => window.location.pathname + window.location.search + window.location.hash

beforeEach(() => void vi.useFakeTimers())
afterEach(() => {
  vi.useRealTimers()
  irPara('/')
})

it.each([
  ['/?aviso=outros-aparelhos', '/'],
  ['/entrar?a=1&aviso=outros-aparelhos&b=2#fim', '/entrar?a=1&b=2#fim'],
  ['/painel?aviso=outros-aparelhos', '/painel'],
  ['/painel/entrar?a=1&aviso=outros-aparelhos&b=2#fim', '/painel/entrar?a=1&b=2#fim'],
])('em %s, sai do endereço, e o texto fica na tela e é anunciado', (endereco, limpo) => {
  const passos = window.history.length
  irPara(endereco)
  const { rerender } = abrir(endereco)
  expect(agora()).toBe(limpo)
  expect(window.history.length).toBe(passos)
  rerender(<AvisoDaChegada aviso={FRASE} chave={endereco} />)
  expect(screen.getByRole('alert')).toHaveTextContent(FRASE)
})

it('a página guardada, aberta de novo pelo botão de voltar, não o repete', () => {
  irPara('/painel?aviso=outros-aparelhos')
  abrir('guardada').unmount()
  abrir('guardada')
  expect(screen.queryByRole('alert')).toBeNull()
  expect(agora()).toBe('/painel')
})

/** O navegador mostra a página: devolvida congelada (`persisted`), ou aberta agora. */
const mostrarPagina = (persisted: boolean) =>
  fireEvent(window, new PageTransitionEvent('pageshow', { persisted }))

it('a página que o navegador devolve congelada perde o aviso; a aberta agora, não', () => {
  abrir('congelada')
  mostrarPagina(false)
  expect(screen.getByRole('alert')).toHaveTextContent(FRASE)
  mostrarPagina(true)
  expect(screen.queryByRole('alert')).toBeNull()
})

it('ao sair da tela, deixa de ouvir o navegador', () => {
  const ouvir = vi.spyOn(window, 'addEventListener')
  const parar = vi.spyOn(window, 'removeEventListener')
  const doAviso = (espiao: typeof ouvir | typeof parar) =>
    espiao.mock.calls.filter(([nome]) => nome === 'pageshow').map(([, ouvinte]) => ouvinte)
  abrir('desmontada').unmount()
  expect(doAviso(ouvir).length).toBeGreaterThan(0)
  expect(doAviso(parar)).toEqual(doAviso(ouvir))
  vi.restoreAllMocks()
})

it('uma resposta nova do servidor o mostra outra vez', () => {
  abrir('primeira').unmount()
  abrir('segunda')
  expect(screen.getByRole('alert')).toHaveTextContent(FRASE)
})
