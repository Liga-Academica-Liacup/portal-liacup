/*
 * O EDITAL NA PÁGINA DO PROCESSO SELETIVO (change edital-como-arquivo, D7): a página de verdade, com a leitura de verdade e
 * o banco falso de tests/edital-falso.ts. Nenhum cronograma publicado: as inscrições estão em ../inscricoes-nas-paginas.test.tsx. Como o bloco fica na tela é do navegador.
 */
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { desmontarPainelFalso } from '../../../../../tests/banco-da-sessao-falso'
import { DO_ARMAZENAMENTO, recusaDoBanco, VAZIA } from '../../../../../tests/edital-falso'

vi.mock(
  'next/headers',
  async () => (await import('../../../../../tests/banco-da-sessao-falso')).cabecalhosDoNext
)
vi.mock('next/cache', () => ({ unstable_cache: <T,>(funcao: T) => funcao }))
vi.mock('next/server', async (original) => ({
  ...(await original<typeof import('next/server')>()),
  connection: async () => {},
}))

const NO_SITE = 'aaaaaaaa-0000-4000-8000-000000000001'
const A_ESPERA = 'aaaaaaaa-0000-4000-8000-000000000002'
const FORA = 'Não foi possível conferir agora se há um edital para baixar.'

let falso: ReturnType<(typeof import('../../../../../tests/edital-falso'))['montarEditalFalso']>

beforeEach(async () => {
  vi.resetModules()
  falso = (await import('../../../../../tests/edital-falso')).montarEditalFalso()
  ;(await import('../../../../../tests/inscricoes-falsas')).montarInscricoesFalsas()
})
afterEach(desmontarPainelFalso)

const abrir = async () => {
  const { default: Pagina } = await import('./page')
  return render(await Pagina()).container
}
/** A faixa do topo, que é onde o edital fica. */
const faixa = () => screen.getByRole('heading', { level: 1 }).closest('section')!

const comEdital = () =>
  falso.mudarALinha({
    ...{ numero: '02/2026', arquivo: NO_SITE, tamanho: 1_258_291 },
    ...{ espera_numero: '03/2026', espera_arquivo: A_ESPERA, espera_tamanho: 13 },
  })

it('com edital: o botão pela porta pública, com o nome que diz qual é e quanto pesa, e a linha', async () => {
  comEdital()
  const pagina = await abrir()
  const botao = screen.getByRole('link', { name: 'Baixar o edital (PDF): Edital 02/2026, 1,2 MB' })
  expect(botao).toHaveTextContent('Baixar o edital (PDF)')
  expect(botao).toHaveAttribute('href', `/processo-seletivo/edital/${NO_SITE}`)
  const linha = screen.getByText('Edital 02/2026, para consulta · 1,2 MB')
  expect(botao.compareDocumentPosition(linha)).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
  /* O que está à espera não chega à página, nem escondido. */
  expect(pagina.innerHTML).not.toMatch(new RegExp(`03/2026|${A_ESPERA}`))
  expect(pagina).not.toHaveTextContent(FORA)
})

it('o bloco fica na faixa, depois do aviso das inscrições', async () => {
  comEdital()
  await abrir()
  const links = [...faixa().querySelectorAll('a')].map((a) => a.textContent)
  expect(links).toHaveLength(2)
  expect(links[1]).toBe('Baixar o edital (PDF)')
})

it('sem edital, e com o painel desligado, a página é a mesma, sem nem um elemento a mais', async () => {
  falso.mudarALinha(VAZIA)
  const semEdital = (await abrir()).innerHTML
  expect(falso.ordem()).toEqual(['pergunta do site'])
  /* O último elemento da faixa é o aviso, como antes do edital. */
  expect(faixa().lastElementChild?.lastElementChild?.tagName).toBe('P')
  expect(faixa().querySelectorAll('a')).toHaveLength(1)
  expect(semEdital).not.toMatch(/edital\/|para consulta/)

  cleanup()
  falso.pedidos.length = 0
  comEdital()
  vi.stubEnv('PAINEL_PUBLICADO', undefined)
  expect((await abrir()).innerHTML).toBe(semEdital)
  expect(falso.ordem()).toEqual([])
})

it('com o banco fora, diz que não sabe, e nunca que não há edital', async () => {
  comEdital()
  falso.provocar(() => recusaDoBanco(503, 'PGRST002'))
  const pagina = await abrir()
  expect(faixa()).toHaveTextContent(FORA)
  expect(faixa().querySelectorAll('a')).toHaveLength(1)
  expect(pagina.innerHTML).not.toContain(DO_ARMAZENAMENTO)
})
