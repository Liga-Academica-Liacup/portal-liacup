/* A CONFIRMAÇÃO DE PUBLICAR, TIRAR DO AR E ARQUIVAR UM EVENTO (change publicar-eventos, D4 e D9), em cada situação. */
import { act, fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { AcaoDaSituacao } from '@/lib/utils/acoes-da-situacao'
import type { PassoComConfirmacao } from '@/lib/utils/painel-publicado'
import type { SituacaoDoConteudo } from '@/lib/utils/situacao-do-conteudo'
import * as acoes from '../acoes-da-situacao'
import type { EventoPublico, LadoDaAgenda } from '../tipos'
import { CartaoDoEvento } from './CartaoDoEvento'
import { ConfirmacaoDoPasso } from './ConfirmacaoDoPasso'
import { FormularioDaAcao } from './FormularioDaAcao'

vi.mock('../acoes-da-situacao', () => ({
  publicarEvento: vi.fn(),
  tirarEventoDoAr: vi.fn(),
  arquivarEvento: vi.fn(),
  restaurarEvento: vi.fn(),
}))

const ID = '0b9f6a52-7a0e-4c57-9f0e-1d2c3b4a5f60'
const VERSAO = '2031-06-10T12:00:00.123456+00:00'
const CARTAO: EventoPublico = {
  id: ID,
  titulo: 'Um título de evento',
  tipo: 'Roda de conversa',
  descricao: 'A descrição',
  dataEvento: '2031-06-10T22:00:00+00:00',
  dataFim: '2031-06-11T00:00:00+00:00',
  local: 'Auditório',
  observacao: 'Aberto ao público',
  inscricaoUrl: 'https://example.com/i',
}
const abrir = (
  passo: PassoComConfirmacao,
  situacao: SituacaoDoConteudo,
  { lado = 'proximos' as LadoDaAgenda, inscricaoUrl = CARTAO.inscricaoUrl } = {}
) =>
  render(
    <ConfirmacaoDoPasso
      passo={passo}
      enderecoDaLista="/eventos"
      leitura={{
        situacao: 'encontrado',
        cartao: { ...CARTAO, inscricaoUrl },
        lado,
        evento: {
          id: ID,
          situacao,
          versao: VERSAO,
          fimFora: null,
          valores: {
            titulo: CARTAO.titulo,
            data: '2031-06-10',
            tipo: 'Roda de conversa',
            descricao: 'A descrição',
            local: 'Auditório',
            inicio: '19:00',
            fim: '21:00',
            observacao: 'Aberto ao público',
            inscricao_url: inscricaoUrl ?? '',
          },
        },
      }}
    />
  )
const frasesAntesDoCartao = (container: HTMLElement) => {
  const cartao = screen.getByRole('article')
  return [...container.querySelectorAll('p')]
    .filter((p) => !cartao.contains(p))
    .map((p) => p.textContent)
}

const PUBLICAR =
  'Ele passa a aparecer no site, para qualquer pessoa, como neste cartão. Depois, dá para tirar do ar.'
const TIRAR =
  'Ele sai do site e volta a ser rascunho. Quem está com a página aberta ainda o vê até recarregar, e cópias já feitas, como as de buscadores, não mudam.'
const ARQUIVAR_NO_AR =
  'Ele sai do site e fica guardado nos arquivados. Quem está com a página aberta ainda o vê até recarregar. Dá para restaurar, e ele volta como rascunho.'
const ARQUIVAR = 'Ele fica guardado nos arquivados. Dá para restaurar, e ele volta como rascunho.'
const JA_PASSOU = 'O dia deste evento já passou. No site, ele aparece em “Anteriores”.'
const SEM_LINK = 'O link de inscrição não aparece lá.'

beforeEach(() => {
  Element.prototype.scrollIntoView = vi.fn()
  for (const acao of Object.values(acoes)) vi.mocked(acao).mockReset()
})

describe.each([
  ['publicar', 'rascunho', 'Você vai publicar', PUBLICAR, 'Publicar'],
  ['tirar-do-ar', 'publicada', 'Você vai tirar do ar', TIRAR, 'Tirar do ar'],
  ['arquivar', 'publicada', 'Você vai arquivar', ARQUIVAR_NO_AR, 'Arquivar'],
  ['arquivar', 'rascunho', 'Você vai arquivar', ARQUIVAR, 'Arquivar'],
] as const)('%s, de %s', (passo, situacao, voceVai, efeito, botao) => {
  it('na ordem: o título em negrito, o efeito, o cartão, "Cancelar" e o botão', () => {
    const { container } = abrir(passo, situacao)
    const frase = screen.getByText(voceVai, { exact: false, selector: 'p' })
    expect(frase.querySelector('strong')).toHaveTextContent(CARTAO.titulo)
    const naTela = [...container.querySelectorAll('*')]
    const lugares = [
      frase,
      screen.getByText(efeito),
      screen.getByRole('article'),
      screen.getByRole('link', { name: 'Cancelar' }),
      screen.getByRole('button', { name: botao }),
    ].map((parte) => naTela.indexOf(parte))
    expect(lugares).toEqual([...lugares].sort((a, b) => a - b))
    expect(frasesAntesDoCartao(container)).toEqual([`${voceVai} ${CARTAO.titulo}`, efeito])
    expect(screen.getAllByRole('button')).toHaveLength(1)
  })

  it('"Cancelar" é um link para a lista, e o botão leva só o identificador e a versão desta tela', () => {
    abrir(passo, situacao)
    expect(screen.getByRole('link', { name: 'Cancelar' })).toHaveAttribute('href', '/eventos')
    expect([...new FormData(screen.getByRole('button').closest('form')!)]).toEqual([
      ['id', ID],
      ['versao', VERSAO],
    ])
  })

  it.each(['proximos', 'anteriores'] as const)(
    'em "%s", o cartão é o mesmo do site, marca por marca',
    (lado) => {
      const noSite = render(<CartaoDoEvento evento={CARTAO} lado={lado} />)
      const doSite = noSite.container.innerHTML
      noSite.unmount()
      abrir(passo, situacao, { lado })
      const cartao = screen.getByRole('article')
      expect(cartao.outerHTML).toBe(doSite)
      expect(cartao.querySelectorAll('a')).toHaveLength(lado === 'proximos' ? 1 : 0)
      expect(cartao.textContent?.includes('Inscrição prévia')).toBe(lado === 'proximos')
    }
  )
})

describe('o evento que já passou', () => {
  it.each([
    ['com link gravado', CARTAO.inscricaoUrl, [JA_PASSOU, SEM_LINK]],
    ['sem link', null, [JA_PASSOU]],
  ])('publicar, %s: cada frase num parágrafo, depois do efeito', (_, inscricaoUrl, novas) => {
    const { container } = abrir('publicar', 'rascunho', { lado: 'anteriores', inscricaoUrl })
    expect(frasesAntesDoCartao(container).slice(1)).toEqual([PUBLICAR, ...novas])
  })

  it.each([
    ['tirar-do-ar', 'publicada', TIRAR],
    ['arquivar', 'publicada', ARQUIVAR_NO_AR],
    ['arquivar', 'rascunho', ARQUIVAR],
  ] as const)('%s, de %s: só o cartão muda', (passo, situacao, efeito) => {
    const { container } = abrir(passo, situacao, { lado: 'anteriores' })
    expect(frasesAntesDoCartao(container).slice(1)).toEqual([efeito])
  })
})

it.each([
  ['publicar', 'publicada', 'Publicado'],
  ['publicar', 'arquivada', 'Arquivado'],
  ['tirar-do-ar', 'rascunho', 'Rascunho'],
  ['tirar-do-ar', 'arquivada', 'Arquivado'],
  ['arquivar', 'arquivada', 'Arquivado'],
] as const)(
  '%s não vale de %s: a situação de agora e só a volta à lista',
  (passo, situacao, rotulo) => {
    const { container } = abrir(passo, situacao, { lado: 'anteriores' })
    expect(container.textContent).toBe(
      `Este passo não vale para ele agora. A situação deste evento é: ${rotulo}Voltar à lista`
    )
    expect(container.querySelector('form, button, article')).toBeNull()
    expect(screen.getByRole('link')).toHaveAttribute('href', '/eventos')
  }
)

const QUATRO: [AcaoDaSituacao, string, keyof typeof acoes][] = [
  ['publicar', 'Publicar', 'publicarEvento'],
  ['tirar-do-ar', 'Tirar do ar', 'tirarEventoDoAr'],
  ['arquivar', 'Arquivar', 'arquivarEvento'],
  ['restaurar', 'Restaurar', 'restaurarEvento'],
]
it.each(QUATRO)('o botão de %s chama a própria ação, e só ela', async (acao, rotulo, funcao) => {
  const evento = { id: ID, titulo: 'O título', versao: VERSAO }
  render(<FormularioDaAcao acao={acao} evento={evento} forma="botao" />)
  await act(async () => void fireEvent.click(screen.getByRole('button', { name: rotulo })))
  const chamadas = Object.entries(acoes).filter(([, f]) => vi.mocked(f).mock.calls.length > 0)
  expect(chamadas.map(([nome]) => nome)).toEqual([funcao])
})

it('sem internet, o aviso é o dos eventos, acima dos botões', async () => {
  vi.mocked(acoes.publicarEvento).mockRejectedValue(new TypeError('Failed to fetch'))
  abrir('publicar', 'rascunho')
  await act(async () => void fireEvent.click(screen.getByRole('button')))
  expect(screen.getByRole('alert')).toHaveTextContent(
    'Não recebemos a confirmação. Confira a situação do evento antes de tentar de novo.'
  )
})
