/* A CONFIRMAÇÃO DE PUBLICAR, TIRAR DO AR E DESCARTAR O EDITAL (change edital-como-arquivo, D8), em cada estado. */
import { act, fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { Lado } from '@/lib/utils/lado-do-pedido'
import * as acoes from '../acoes'
import type { PassoDoEdital } from '../regras'
import type { Edital, InscricoesAgora } from '../tipos'
import { ConfirmacaoDoEdital } from './ConfirmacaoDoEdital'
import { EditalNaFaixa } from './EditalNaFaixa'

vi.mock('../acoes', () => ({
  enviarEdital: vi.fn(),
  publicarEdital: vi.fn(),
  tirarEditalDoAr: vi.fn(),
  descartarEdital: vi.fn(),
}))

const VERSAO = '2031-06-10T12:00:00.123456+00:00'
const NO_SITE = { numero: '02/2026', arquivo: 'aaaa', tamanho: 1_258_291 }
const A_ESPERA = { numero: '03/2026', arquivo: 'bbbb', tamanho: 921_600 }
/** Só a de publicar recebe como estão as inscrições. */
const daRota = (passo: PassoDoEdital, inscricoes: InscricoesAgora = { estado: 'fechado' }) =>
  passo === 'publicar' ? { passo, inscricoes } : { passo }
const abrir = (
  passo: PassoDoEdital,
  noSite: Edital | null,
  aEspera: Edital | null,
  lado: Lado = 'painel',
  inscricoes?: InscricoesAgora
) =>
  render(
    <ConfirmacaoDoEdital
      {...daRota(passo, inscricoes)}
      lado={lado}
      leitura={{ situacao: 'disponivel', noSite, aEspera, versao: VERSAO }}
    />
  )
const controles = () =>
  [...document.querySelectorAll('a, button')].map((c) => [c.textContent, c.getAttribute('href')])

beforeEach(() => {
  Element.prototype.scrollIntoView = vi.fn()
  for (const acao of Object.values(acoes)) vi.mocked(acao).mockReset()
})

describe('publicar', () => {
  it('sem outro no site: a frase, a amostra que baixa o que está à espera, as inscrições e os botões', () => {
    const { container } = abrir('publicar', null, A_ESPERA)
    expect(container).toHaveTextContent('Você vai publicar Edital 03/2026')
    expect(container.querySelector('strong')).toHaveTextContent(/^Edital 03\/2026$/)
    expect(container).toHaveTextContent('Toque no botão para conferir o arquivo:')
    expect(container).toHaveTextContent('Este passo não abre inscrição.')
    expect(container).not.toHaveTextContent('no lugar')
    expect(controles()).toEqual([
      ['Baixar o edital (PDF)', '/processo-seletivo/arquivo/bbbb'],
      ['Cancelar', '/processo-seletivo'],
      ['Publicar', null],
    ])
  })

  it('com outro no site: diz qual sai, que ele é apagado, e o link para guardar uma cópia', () => {
    const { container } = abrir('publicar', NO_SITE, A_ESPERA, 'junto')
    expect(container).toHaveTextContent(
      'Ele entra no lugar do Edital 02/2026, que é apagado do portal. Guarde uma cópia, se precisar dele.'
    )
    expect(controles()).toEqual([
      ['Baixar o edital (PDF)', '/painel/processo-seletivo/arquivo/bbbb'],
      ['Baixar o Edital 02/2026', '/painel/processo-seletivo/arquivo/aaaa'],
      ['Cancelar', '/painel/processo-seletivo'],
      ['Publicar', null],
    ])
  })

  const datas = { inicio: '2026-08-14', fim: '2026-08-21' }
  it.each([
    [{ estado: 'fechado' }, 'A página continua dizendo que as inscrições estão fechadas.'],
    [{ estado: 'marcado', datas }, 'As inscrições abrem sozinhas em 14/08/2026.'],
    [{ estado: 'aberto', datas }, 'A página está com as inscrições abertas até 21/08/2026.'],
    [{ estado: 'encerrado', datas }, 'As inscrições terminaram em 21/08/2026.'],
    [{ estado: 'indisponivel' }, 'Não foi possível conferir agora como estão as inscrições.'],
  ] satisfies [InscricoesAgora, string][])(
    'com as inscrições em %j: diz só isso, deixa publicar, e a amostra é a do momento',
    (inscricoes, frase) => {
      const { container } = abrir('publicar', null, A_ESPERA, 'painel', inscricoes)
      expect(container).toHaveTextContent(frase)
      expect(
        container.textContent?.match(/inscrições (?=estão fech|abrem|abertas|terminaram)/g) ?? []
      ).toHaveLength(inscricoes.estado === 'indisponivel' ? 0 : 1)
      expect(screen.getByRole('button', { name: 'Publicar' })).toBeVisible()
      expect(container).toHaveTextContent(
        inscricoes.estado === 'aberto'
          ? 'Edital 03/2026 · 900 KB'
          : 'Edital 03/2026, para consulta · 900 KB'
      )
    }
  )

  it('a amostra é o botão e a linha do site, marca por marca, menos a porta', () => {
    const doSite = render(<EditalNaFaixa leitura={{ situacao: 'com-edital', edital: A_ESPERA }} />)
    const esperado = doSite.container.firstElementChild!.innerHTML
    doSite.unmount()
    const { container } = abrir('publicar', null, A_ESPERA)
    const amostra = container.querySelector('[aria-label]')!.parentElement!
    expect(esperado).toContain('/processo-seletivo/edital/bbbb')
    expect(amostra.outerHTML).toBe(esperado.replace('/edital/', '/arquivo/'))
  })
})

it('tirar do ar: o que está no site, o limite do endereço antigo, e o download antes de tudo', () => {
  const { container } = abrir('tirar-do-ar', NO_SITE, A_ESPERA)
  expect(container).toHaveTextContent('Você vai tirar do ar Edital 02/2026')
  expect(container).toHaveTextContent('Não há volta: guarde uma cópia, se precisar dele.')
  expect(container).toHaveTextContent('ainda pode abrir por cerca de 2 minutos.')
  expect(container).not.toHaveTextContent('03/2026')
  expect(controles()).toEqual([
    ['Baixar o PDF', '/processo-seletivo/arquivo/aaaa'],
    ['Cancelar', '/processo-seletivo'],
    ['Tirar do ar', null],
  ])
})

it('descartar: o que está à espera, e o site não muda', () => {
  const { container } = abrir('descartar', NO_SITE, A_ESPERA)
  expect(container).toHaveTextContent('Você vai descartar Edital 03/2026')
  expect(container).toHaveTextContent('Ele não chegou ao site, e o site não muda.')
  expect(container).not.toHaveTextContent('02/2026')
  expect(controles()).toEqual([
    ['Cancelar', '/processo-seletivo'],
    ['Descartar', null],
  ])
})

it.each([
  ['publicar', NO_SITE, null],
  ['descartar', NO_SITE, null],
  ['tirar-do-ar', null, A_ESPERA],
] as const)('%s não vale agora: a frase e só a volta, sem botão', (passo, noSite, aEspera) => {
  const { container } = abrir(passo, noSite, aEspera)
  expect(container).toHaveTextContent('Este passo não vale agora. Confira como está o edital.')
  expect(container.querySelector('form, button')).toBeNull()
  expect(controles()).toEqual([['Processo seletivo', '/processo-seletivo']])
})

it.each(['publicar', 'tirar-do-ar', 'descartar'] as const)(
  'com o banco fora, %s diz isso, sem botão, e tenta de novo no mesmo passo',
  (passo) => {
    render(
      <ConfirmacaoDoEdital
        {...daRota(passo)}
        lado="painel"
        leitura={{ situacao: 'indisponivel' }}
      />
    )
    expect(screen.getByRole('status')).toHaveTextContent('Não foi possível conferir agora')
    expect(document.querySelector('form')).toBeNull()
    expect(controles()).toEqual([['Tentar de novo', `/processo-seletivo/${passo}`]])
  }
)

it.each([
  ['publicar', 'publicarEdital'],
  ['tirar-do-ar', 'tirarEditalDoAr'],
  ['descartar', 'descartarEdital'],
] as const)(
  'o botão de %s chama a própria ação, com a versão e mais nada; sem resposta, avisa',
  async (passo, funcao) => {
    vi.mocked(acoes[funcao]).mockRejectedValue(new TypeError('Failed to fetch'))
    abrir(passo, NO_SITE, A_ESPERA)
    await act(async () => void fireEvent.click(screen.getByRole('button')))
    const chamadas = Object.entries(acoes).filter(([, f]) => vi.mocked(f).mock.calls.length > 0)
    expect(chamadas.map(([nome]) => nome)).toEqual([funcao])
    const [enviado] = vi.mocked(acoes[funcao]).mock.calls[0]!
    expect([...enviado]).toEqual([['versao', VERSAO]])
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Não recebemos a confirmação. Confira a situação do edital antes de tentar de novo.'
    )
  }
)
