/*
 * AS INSCRIÇÕES NA TELA DO PAINEL (change estado-das-inscricoes, D7), com as ações trocadas por falsas: o que elas fazem está
 * em ../acoes.test.ts. O envio sem JavaScript está em src/app/(painel)/telas-das-inscricoes.test.tsx.
 */
import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { Lado } from '@/lib/utils/lado-do-pedido'
import { DO_RASCUNHO, DO_SITE } from '../../../../tests/inscricoes-falsas'
import { salvarInscricoes } from '../acoes'
import { ERROS_DOS_CAMPOS, ROTULOS_DOS_CAMPOS } from '../conteudo-do-painel'
import { paraCadaCampo } from '../regras-do-cronograma'
import type { AvisoDasInscricoes } from '../regras-do-painel'
import {
  CAMPOS_DO_CRONOGRAMA,
  type CampoDoCronograma,
  type Cronograma,
  type EstadoDoCronograma,
  type LeituraDasInscricoes,
} from '../tipos'
import { SecaoDasInscricoes } from './SecaoDasInscricoes'

vi.mock('../acoes', () => ({
  salvarInscricoes: vi.fn(),
  publicarInscricoes: vi.fn(),
  tirarInscricoesDoAr: vi.fn(),
}))

const VERSAO = '2031-06-10T12:00:00.123456+00:00'
const OUTRA = '2031-06-11T09:00:00+00:00'
const FORA: LeituraDasInscricoes = { situacao: 'indisponivel' }
const lida = (
  noSite: Cronograma | null = null,
  rascunho: Cronograma | null = null,
  versao = VERSAO
): LeituraDasInscricoes => ({ situacao: 'disponivel', noSite, rascunho, versao })
type Opcoes = { lado?: Lado; aviso?: AvisoDasInscricoes | null; agora?: string }
const secao = (
  leitura: LeituraDasInscricoes,
  { lado = 'painel', aviso = null, agora = '2026-08-20T12:00' }: Opcoes = {}
) => (
  <SecaoDasInscricoes
    leitura={leitura}
    lado={lado}
    aviso={aviso && { nome: aviso, chave: crypto.randomUUID() }}
    agora={new Date(`${agora}:00-03:00`)}
  />
)
const campo = (nome: CampoDoCronograma | 'versao') =>
  document.querySelector<HTMLInputElement>(`[name="${nome}"]`)!
const noCampo = () => Object.fromEntries(CAMPOS_DO_CRONOGRAMA.map((um) => [um, campo(um).value]))
const grupo = (nome: string) => screen.getByRole('group', { name: nome })
const linksDe = (onde: HTMLElement) =>
  within(onde)
    .queryAllByRole('link')
    .map((a) => [a.textContent, a.getAttribute('href')])
const salvar = () =>
  act(async () => void fireEvent.click(screen.getByRole('button', { name: 'Salvar e revisar' })))
const responder = (resposta: Partial<EstadoDoCronograma>) =>
  vi.mocked(salvarInscricoes).mockImplementation(async (_, dados) => ({
    valores: paraCadaCampo((um) => String(dados.get(um))),
    versao: String(dados.get('versao')),
    erros: paraCadaCampo(() => null),
    aviso: null,
    ...resposta,
  }))

beforeEach(() => {
  Element.prototype.scrollIntoView = vi.fn()
  vi.mocked(salvarInscricoes).mockReset()
})

describe('o que os campos mostram', () => {
  const NADA = 'Ainda não há nada salvo nem no site.'
  const DO_SITE_MESMO = 'Você está vendo o que já está no site. Nada novo foi salvo.'
  const SALVO = 'Você está vendo o rascunho salvo. Ele ainda não está no site.'
  const ANTIGO = 'Você está vendo as datas do processo que terminou. O site não as mostra mais.'
  const SO_A_HORA = { ...paraCadaCampo(() => ''), fim_hora: '23:59' }

  it.each([
    ['nada', lida(), {}, NADA, SO_A_HORA],
    ['o do site', lida(DO_SITE), {}, DO_SITE_MESMO, DO_SITE],
    ['o rascunho', lida(DO_SITE, DO_RASCUNHO), {}, SALVO, DO_RASCUNHO],
    ['o terminado', lida(DO_SITE), { agora: '2026-09-01T00:00' }, ANTIGO, DO_SITE],
  ])(
    '%s: a linha acima deles diz qual é, e os sete vêm preenchidos',
    (_, leitura, op, linha, valores) => {
      render(secao(leitura, op))
      const frases = [NADA, DO_SITE_MESMO, SALVO, ANTIGO].filter((frase) =>
        screen.queryByText(frase)
      )
      expect(frases).toEqual([linha])
      expect(screen.getByText(linha).compareDocumentPosition(campo('inicio'))).toBe(
        Node.DOCUMENT_POSITION_FOLLOWING
      )
      expect(noCampo()).toEqual(valores)
      expect(campo('versao')).toHaveValue(VERSAO)
    }
  )

  it('cada campo tem o rótulo, o tipo do teclado e a ajuda ligada', () => {
    render(secao(lida()))
    const tipos = CAMPOS_DO_CRONOGRAMA.map((um) => {
      expect(screen.getByLabelText(ROTULOS_DOS_CAMPOS[um])).toBe(campo(um))
      expect(campo(um)).toHaveAttribute('aria-required', 'true')
      return campo(um).type
    })
    expect(tipos).toEqual(['date', 'date', 'time', 'date', 'date', 'date', 'url'])
    expect(campo('fim_hora')).toHaveAccessibleDescription(/^No horário de Brasília\./)
    expect(campo('formulario')).toHaveAccessibleDescription(/toque em Enviar/)
  })
})

describe('os cartões', () => {
  const COM_DATAS = /Inscrição por formulário14\/08 a 21\/08, até 23h59.*24\/08 a 28\/08.*31\/08/

  it.each([
    ['2026-08-13T23:59', /^No siteInscrições marcadas: abrem em 14\/08\/2026\./, true],
    ['2026-08-21T23:59', /^No siteInscrições abertas até 21\/08\/2026, 23h59\./, true],
    [
      '2026-08-22T00:00',
      /^No siteInscrições encerradas em 21\/08\/2026\. O cronograma fica até 31\/08\/2026\./,
      true,
    ],
    [
      '2026-09-01T00:00',
      /^No siteProcesso terminado: o site não mostra mais o cronograma\./,
      false,
    ],
  ])('"No site" às %s', (agora, frase, comDatas) => {
    render(secao(lida(DO_SITE), { agora }))
    expect(grupo('No site')).toHaveTextContent(frase)
    expect(COM_DATAS.test(grupo('No site').textContent ?? '')).toBe(comDatas)
    expect(linksDe(document.body)).toEqual([
      ['Tirar do ar', '/processo-seletivo/inscricoes/tirar-do-ar'],
    ])
  })

  it('sem nada no site, diz isso, e não há o que tirar do ar nem publicar', () => {
    render(secao(lida()))
    expect(grupo('No site')).toHaveTextContent('Nenhum cronograma no site.')
    expect(linksDe(document.body)).toEqual([])
    expect(screen.queryByRole('group', { name: 'Rascunho' })).toBeNull()
  })

  it('com rascunho: as datas dele e "Revisar e publicar", com os endereços da prévia', () => {
    render(secao(lida(null, DO_RASCUNHO), { lado: 'junto' }))
    expect(grupo('Rascunho')).toHaveTextContent('01/09 a 08/09, até 18h00')
    expect(linksDe(document.body)).toEqual([
      ['Revisar e publicar', '/painel/processo-seletivo/inscricoes/publicar'],
    ])
  })

  it('só o título da seção é título: o "No site" do edital não ganha um gêmeo', () => {
    render(secao(lida(DO_SITE, DO_RASCUNHO)))
    expect(screen.getAllByRole('heading').map((h) => h.textContent)).toEqual([
      'Cronograma e inscrições',
    ])
  })
})

it('com o banco fora: diz que não sabe, tenta de novo nesta tela, e não há formulário', () => {
  render(secao(FORA, { aviso: 'inscricoes-sem-confirmacao' }))
  expect(screen.getByRole('status')).toHaveTextContent(
    'Não foi possível conferir agora como estão as inscrições.'
  )
  expect(screen.getByRole('alert')).toHaveTextContent(/^Não recebemos a confirmação\./)
  expect(document.body).not.toHaveTextContent('Nenhum cronograma')
  expect(document.querySelector('form')).toBeNull()
  expect(linksDe(document.body)).toEqual([['Tentar de novo', '/processo-seletivo']])
})

describe('o envio', () => {
  it('leva os sete campos e a versão que se viu', async () => {
    responder({})
    render(secao(lida(DO_SITE)))
    fireEvent.change(campo('fim'), { target: { value: '2026-08-23' } })
    await salvar()
    const [, dados] = vi.mocked(salvarInscricoes).mock.calls[0]!
    expect(Object.fromEntries(dados)).toEqual({ ...DO_SITE, fim: '2026-08-23', versao: VERSAO })
  })

  it('com erro: cada campo diz o seu, o foco vai ao primeiro, o digitado fica, e a linha de cima sai', async () => {
    const ordem = ERROS_DOS_CAMPOS.ordem(ROTULOS_DOS_CAMPOS.inicio)
    const erros = {
      ...paraCadaCampo(() => null),
      fim: ordem,
      formulario: ERROS_DOS_CAMPOS.linkDeEditar,
    }
    responder({ erros, aviso: 'invalida' })
    render(secao(lida(DO_SITE)))
    fireEvent.change(campo('fim'), { target: { value: '2026-08-01' } })
    await salvar()
    expect(campo('fim')).toHaveFocus()
    expect(campo('fim')).toHaveValue('2026-08-01')
    expect(campo('fim')).toHaveAccessibleDescription(
      /Esta data não pode ser antes de: Início das inscrições\.$/
    )
    expect(campo('formulario')).toHaveAccessibleDescription(/endereço de editar o formulário/)
    expect(document.querySelectorAll('[aria-invalid="true"]')).toHaveLength(2)
    expect(document.body).toHaveTextContent('Confira os campos destacados antes de salvar.')
    expect(document.body).not.toHaveTextContent('Você está vendo')
  })

  it('durante o envio diz "Salvando", e o segundo toque não envia outra vez', async () => {
    const { promise, resolve: terminar } = Promise.withResolvers<EstadoDoCronograma>()
    vi.mocked(salvarInscricoes).mockReturnValue(promise)
    render(secao(lida(DO_SITE)))
    await salvar()
    const botao = screen.getByRole('button', { name: 'Salvando' })
    expect(botao).toHaveAttribute('aria-disabled', 'true')
    await act(async () => void fireEvent.click(botao))
    expect(salvarInscricoes).toHaveBeenCalledTimes(1)
    const erros = paraCadaCampo(() => null)
    await act(async () =>
      terminar({ valores: { ...DO_SITE }, versao: VERSAO, erros, aviso: 'recusada' })
    )
    expect(screen.getByRole('alert')).toHaveTextContent(/^Não foi possível fazer isso agora\./)
  })

  it('sem resposta, avisa, o digitado fica, e a linha de cima não volta', async () => {
    vi.mocked(salvarInscricoes).mockRejectedValue(new TypeError('Failed to fetch'))
    render(secao(lida(DO_SITE)))
    fireEvent.change(campo('resultado'), { target: { value: '2026-09-02' } })
    await salvar()
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Não recebemos a confirmação. Confira como está o cronograma antes de tentar de novo.'
    )
    expect(campo('resultado')).toHaveValue('2026-09-02')
    expect(document.body).not.toHaveTextContent('Você está vendo')
  })
})

describe('a página relida com o formulário aberto', () => {
  it('sem aviso, a versão e o digitado são os de quando a tela abriu', () => {
    const { rerender } = render(secao(lida(DO_SITE)))
    fireEvent.change(campo('fim'), { target: { value: '2026-08-23' } })
    rerender(secao(lida(DO_SITE, DO_RASCUNHO, OUTRA)))
    expect(campo('versao')).toHaveValue(VERSAO)
    expect(campo('fim')).toHaveValue('2026-08-23')
  })

  it('com o aviso de que mudou antes, recomeça com o que está salvo agora, também na segunda vez', () => {
    const { rerender } = render(secao(lida(DO_SITE)))
    for (const [rascunho, versao] of [
      [DO_RASCUNHO, OUTRA],
      [{ ...DO_RASCUNHO, fim: '2026-09-09' }, '2031-06-12T09:00:00+00:00'],
    ] as const) {
      rerender(secao(lida(DO_SITE, rascunho, versao), { aviso: 'inscricoes-mudou-antes' }))
      expect(campo('versao')).toHaveValue(versao)
      expect(campo('fim')).toHaveValue(rascunho.fim)
      expect(screen.getByRole('alert')).toHaveTextContent(/este pedido não fez nada/)
    }
  })
})
