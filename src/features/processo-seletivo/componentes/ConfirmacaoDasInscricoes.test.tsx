/* A CONFIRMAÇÃO DE PUBLICAR E DE TIRAR DO AR AS INSCRIÇÕES (change estado-das-inscricoes, D7), em cada estado. */
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { Lado } from '@/lib/utils/lado-do-pedido'
import { DO_RASCUNHO, DO_SITE } from '../../../../tests/inscricoes-falsas'
import * as acoes from '../acoes'
import type { PassoDasInscricoes } from '../regras-do-painel'
import type { Cronograma, EditalNoSite, LeituraDasInscricoes } from '../tipos'
import { ConfirmacaoDasInscricoes } from './ConfirmacaoDasInscricoes'

vi.mock('../acoes', () => ({
  salvarInscricoes: vi.fn(),
  publicarInscricoes: vi.fn(),
  tirarInscricoesDoAr: vi.fn(),
}))

const VERSAO = '2031-06-10T12:00:00.123456+00:00'
const lida = (noSite: Cronograma | null, rascunho: Cronograma | null): LeituraDasInscricoes => ({
  ...{ situacao: 'disponivel', noSite, rascunho },
  versao: VERSAO,
})
type Opcoes = { agora?: string; edital?: EditalNoSite; lado?: Lado }
const abrir = (
  passo: PassoDasInscricoes,
  leitura: LeituraDasInscricoes,
  { agora = '2026-09-02T12:00', edital = { situacao: 'sem-edital' }, lado = 'painel' }: Opcoes = {}
) =>
  render(
    <ConfirmacaoDasInscricoes
      {...(passo === 'publicar'
        ? { passo, edital, agora: new Date(`${agora}:00-03:00`) }
        : { passo })}
      leitura={leitura}
      lado={lado}
    />
  ).container
const controles = () =>
  [...document.querySelectorAll('a, button')].map((c) => [c.textContent, c.getAttribute('href')])

beforeEach(() => {
  Element.prototype.scrollIntoView = vi.fn()
  for (const acao of Object.values(acoes)) vi.mocked(acao).mockReset()
})

describe('publicar', () => {
  const EFEITOS = {
    aberto: 'As inscrições ficam abertas e fecham sozinhas em 08/09/2026, às 18h00.',
    marcado: 'As inscrições abrem sozinhas em 01/09/2026 e fecham em 08/09/2026, às 18h00.',
    encerrado: 'O prazo já passou: a página mostra só o cronograma, com as inscrições fechadas.',
  }
  it.each([
    ['2026-08-31T23:59', 'marcado', 'Inscrições fechadasAs inscrições abrem em 01/09/2026.'],
    ['2026-09-01T00:00', 'aberto', 'Inscrições abertas até 08/09, 18h00Fazer inscrição'],
    ['2026-09-08T18:00', 'aberto', 'Inscrições abertas até 08/09, 18h00Fazer inscrição'],
    ['2026-09-08T18:01', 'encerrado', 'Inscrições fechadasAs inscrições terminaram em 08/09/2026.'],
    ['2026-09-15T23:59', 'encerrado', 'Inscrições fechadasAs inscrições terminaram em 08/09/2026.'],
  ] as const)(
    'às %s, %s: só esse efeito, e a amostra é a do rascunho nessa hora',
    (agora, estado, faixa) => {
      /* O que está no site é outro: nada dele aparece. */
      const tela = abrir('publicar', lida(DO_SITE, DO_RASCUNHO), { agora })
      const ditos = Object.values(EFEITOS).filter((um) => tela.textContent?.includes(um))
      expect(ditos).toEqual([EFEITOS[estado]])
      expect(tela).toHaveTextContent(faixa)
      expect(
        [...tela.querySelectorAll('li')].map((li) => li.firstElementChild?.textContent)
      ).toEqual([
        '01/09 a 08/09, até 18h00 · Inscrição por formulário',
        '10/09 a 11/09 · Entrevista online via Meet',
        '15/09 · Resultado',
      ])
      expect(tela).toHaveTextContent(/^Você vai publicar o cronograma e as inscrições/)
      expect(tela).not.toHaveTextContent(/14\/08|21\/08/)
      expect(tela).toHaveTextContent('feche também o formulário no Google')
      expect(screen.getByRole('button', { name: 'Publicar' })).toBeVisible()
    }
  )

  it('o teste do formulário abre o do rascunho em nova aba, e a ordem é a de quem lê', () => {
    abrir('publicar', lida(null, DO_RASCUNHO), { agora: '2026-08-01T12:00', lado: 'junto' })
    expect(controles()).toEqual([
      ['@liacup.unb', 'https://www.instagram.com/liacup.unb/'],
      ['Testar o formulário (abre em nova aba)', DO_RASCUNHO.formulario],
      ['Cancelar', '/painel/processo-seletivo'],
      ['Publicar', null],
    ])
  })

  const TOQUE =
    'Toque em "Fazer inscrição" para conferir se é o formulário certo e se ele aceita respostas.'
  const ABRA = 'Abra e confira se é o formulário certo e se ele aceita respostas.'
  it.each([
    ['marcado', '2026-08-31T23:59', 'Testar o formulário (abre em nova aba)', ABRA],
    [
      'aberto',
      '2026-09-08T18:00',
      'Fazer inscrição: formulário do Google (abre em nova aba)',
      TOQUE,
    ],
    ['encerrado', '2026-09-08T18:01', 'Testar o formulário (abre em nova aba)', ABRA],
  ])('%s: um link só para o formulário, em nova aba, com a frase dele', (_, agora, nome, frase) => {
    const tela = abrir('publicar', lida(DO_SITE, DO_RASCUNHO), { agora })
    const doFormulario = [...tela.querySelectorAll('a')].filter((a) =>
      /forms/.test(a.getAttribute('href') ?? '')
    )
    expect(doFormulario).toEqual([screen.getByRole('link', { name: nome })])
    expect(doFormulario[0]).toHaveAttribute('href', DO_RASCUNHO.formulario)
    expect(doFormulario[0]).toHaveAttribute('target', '_blank')
    expect(doFormulario[0]).toHaveAttribute('rel', 'noopener noreferrer')
    expect([TOQUE, ABRA].filter((uma) => tela.textContent?.includes(uma))).toEqual([frase])
  })

  it.each([
    ['marcado', '2026-08-31T23:59', ['selo', 'aviso', 'datas', 'etapas', 'teste']],
    ['aberto', '2026-09-08T18:00', ['selo', 'botão', 'toque', 'datas', 'etapas']],
    ['encerrado', '2026-09-08T18:01', ['selo', 'aviso', 'datas', 'etapas', 'teste']],
  ])('%s: a frase das datas vem logo antes das etapas', (_, agora, ordem) => {
    const lido = abrir('publicar', lida(null, DO_RASCUNHO), { agora }).textContent ?? ''
    const PARTES = {
      selo: /Inscrições (fechadas|abertas até)/,
      aviso: /As inscrições (abrem|terminaram) em/,
      botão: /18h00Fazer inscrição/,
      toque: /Toque em "Fazer inscrição"/,
      datas: /As datas aparecem assim:/,
      etapas: /Como funciona/,
      teste: /Testar o formulário/,
    }
    const achadas = Object.entries(PARTES)
      .map(([nome, parte]) => ({ nome, onde: lido.search(parte) }))
      .filter(({ onde }) => onde >= 0)
      .sort((a, b) => a.onde - b.onde)
    expect(achadas.map(({ nome }) => nome)).toEqual(ordem)
  })

  it('diz qual edital está no site, avisa quando não há, e diz quando não sabe; nunca impede', () => {
    const FRASES = [
      'O edital que está no site é o 02/2026. Confira se é o deste processo.',
      'Não há edital no site. Você pode publicar assim, mas quem visita não terá o que ler antes de se inscrever.',
      'Não foi possível conferir agora se há um edital no site.',
    ]
    const editais: EditalNoSite[] = [
      { situacao: 'com-edital', numero: '02/2026' },
      { situacao: 'sem-edital' },
      { situacao: 'indisponivel' },
    ]
    for (const [i, edital] of editais.entries()) {
      const tela = abrir('publicar', lida(null, DO_RASCUNHO), { edital })
      expect(FRASES.filter((frase) => tela.textContent?.includes(frase))).toEqual([FRASES[i]])
      expect(screen.getByRole('button', { name: 'Publicar' })).toBeVisible()
      cleanup()
    }
  })

  it('com o resultado já passado, diz por quê, sem botão', () => {
    const tela = abrir('publicar', lida(null, DO_RASCUNHO), { agora: '2026-09-16T00:00' })
    expect(tela).toHaveTextContent(
      'O dia do resultado já passou. Confira as datas antes de publicar.'
    )
    expect(controles()).toEqual([['Processo seletivo', '/processo-seletivo']])
  })
})

it('tirar do ar: o que sai, a outra saída e os botões', () => {
  const tela = abrir('tirar-do-ar', lida(DO_SITE, DO_RASCUNHO))
  expect(tela).toHaveTextContent(/^Você vai tirar do ar o cronograma e as inscrições/)
  expect(tela).toHaveTextContent('as datas e o link saem do portal.')
  expect(tela).toHaveTextContent('Para encerrar antes e manter o cronograma, cancele')
  expect(controles()).toEqual([
    ['Cancelar', '/processo-seletivo'],
    ['Tirar do ar', null],
  ])
})

it.each([
  ['publicar', lida(DO_SITE, null)],
  ['tirar-do-ar', lida(null, DO_RASCUNHO)],
] as const)('%s não vale agora: a frase e só a volta, sem botão', (passo, leitura) => {
  const tela = abrir(passo, leitura)
  expect(tela).toHaveTextContent('Este passo não vale agora. Confira como está o cronograma.')
  expect(tela.querySelector('form, button')).toBeNull()
  expect(controles()).toEqual([['Processo seletivo', '/processo-seletivo']])
})

it.each(['publicar', 'tirar-do-ar'] as const)(
  'com o banco fora, %s diz isso, sem botão, e tenta de novo no mesmo passo',
  (passo) => {
    abrir(passo, { situacao: 'indisponivel' })
    expect(screen.getByRole('status')).toHaveTextContent('Não foi possível conferir agora')
    expect(controles()).toEqual([['Tentar de novo', `/processo-seletivo/inscricoes/${passo}`]])
  }
)

it.each([
  ['publicar', 'publicarInscricoes'],
  ['tirar-do-ar', 'tirarInscricoesDoAr'],
] as const)(
  'o botão de %s chama a própria ação, com a versão e mais nada; sem resposta, avisa',
  async (passo, funcao) => {
    vi.mocked(acoes[funcao]).mockRejectedValue(new TypeError('Failed to fetch'))
    abrir(passo, lida(DO_SITE, DO_RASCUNHO))
    await act(async () => void fireEvent.click(screen.getByRole('button')))
    const chamadas = Object.entries(acoes).filter(([, f]) => vi.mocked(f).mock.calls.length > 0)
    expect(chamadas.map(([nome]) => nome)).toEqual([funcao])
    const [enviado] = vi.mocked(acoes[funcao]).mock.calls[0]!
    expect([...enviado]).toEqual([['versao', VERSAO]])
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Não recebemos a confirmação. Confira como está o cronograma antes de tentar de novo.'
    )
  }
)
