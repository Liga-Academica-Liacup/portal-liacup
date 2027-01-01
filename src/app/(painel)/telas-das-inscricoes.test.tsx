/*
 * AS TELAS DAS INSCRIÇÕES NO PAINEL, no que é da rota (change estado-das-inscricoes, D7), com a guarda e o banco trocados por
 * falsos: o que uma parte diz da outra, os avisos do endereço e o envio sem JavaScript. O que é de toda tela está em
 * telas-com-sessao.test.tsx; o formulário, os cartões e as confirmações, em features/processo-seletivo/componentes.
 */
import { render, screen } from '@testing-library/react'
import type { ReactNode } from 'react'
import { renderToReadableStream } from 'react-dom/server'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { DO_RASCUNHO, DO_SITE } from '../../../tests/inscricoes-falsas'
import { lerEditalDoPainel } from '@/features/edital/dados-do-painel'
import { lerInscricoesDoPainel } from '@/features/processo-seletivo/dados-do-painel'
import { paraCadaCampo } from '@/features/processo-seletivo/regras-do-cronograma'
import { NOMES_DOS_AVISOS } from '@/features/processo-seletivo/regras-do-painel'
import type { EstadoDoCronograma } from '@/features/processo-seletivo/tipos'
import * as dePublicar from './painel/processo-seletivo/inscricoes/publicar/page'
import * as deTirarDoAr from './painel/processo-seletivo/inscricoes/tirar-do-ar/page'
import * as daTela from './painel/processo-seletivo/page'
import * as dePublicarOEdital from './painel/processo-seletivo/publicar/page'

const { acao } = vi.hoisted(() => {
  /* Uma ação do Next, para o React do servidor, como em telas-do-edital.test.tsx. */
  const acao = Object.assign(async () => undefined, {
    bind: (): unknown => acao,
    $$IS_SIGNATURE_EQUAL: () => true,
    $$FORM_ACTION: (name: string) => ({ name, method: 'POST', data: new FormData() }),
  })
  return { acao }
})
vi.mock('@/features/edital/acoes', () => ({
  enviarEdital: acao,
  publicarEdital: acao,
  tirarEditalDoAr: acao,
  descartarEdital: acao,
}))
vi.mock('@/features/processo-seletivo/acoes', () => ({
  salvarInscricoes: acao,
  publicarInscricoes: acao,
  tirarInscricoesDoAr: acao,
}))
vi.mock('@/features/entrada/acoes', () => ({ entrar: vi.fn(), sair: vi.fn() }))
vi.mock('@/features/edital/dados-do-painel', () => ({ lerEditalDoPainel: vi.fn() }))
vi.mock('@/features/processo-seletivo/dados-do-painel', () => ({ lerInscricoesDoPainel: vi.fn() }))
vi.mock('@/lib/supabase/guarda-do-painel', () => ({
  exigirPapelDaDiretoria: async () => ({ id: 'id', email: 'ana@example.com', papel: 'editor' }),
}))
vi.mock('@/lib/utils/lado-do-pedido', async (original) => ({
  ...(await original<object>()),
  ladoDestePedido: async () => 'painel',
}))

const ABERTA = '2031-06-10T12:00:00+00:00'
const FORA = { situacao: 'indisponivel' } as const
const lidas = (versao = ABERTA) =>
  ({ situacao: 'disponivel', noSite: DO_SITE, rascunho: DO_RASCUNHO, versao }) as const
const EDITAL = { numero: '02/2026', arquivo: 'aaaa', tamanho: 1_258_291 }
const tela = (aviso?: string) => daTela.default({ searchParams: Promise.resolve({ aviso }) })

beforeEach(() => {
  document.body.innerHTML = ''
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date('2026-08-20T12:00:00-03:00'))
  vi.mocked(lerInscricoesDoPainel).mockReset().mockResolvedValue(lidas())
  vi.mocked(lerEditalDoPainel)
    .mockReset()
    .mockResolvedValue({ situacao: 'disponivel', noSite: EDITAL, aEspera: EDITAL, versao: ABERTA })
})
afterEach(() => void vi.useRealTimers())

it('a seção vem depois do edital, e a falha de uma leitura não esconde a outra', async () => {
  const titulos = () => screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)
  const aberta = render(await tela())
  expect(titulos()).toEqual(['Enviar um edital', 'No site', 'À espera', 'Cronograma e inscrições'])
  aberta.unmount()

  vi.mocked(lerInscricoesDoPainel).mockResolvedValue(FORA)
  const semElas = render(await tela())
  expect(screen.getByRole('button', { name: 'Enviar e revisar' })).toBeVisible()
  expect(screen.queryByRole('button', { name: 'Salvar e revisar' })).toBeNull()
  semElas.unmount()

  vi.mocked(lerInscricoesDoPainel).mockResolvedValue(lidas())
  vi.mocked(lerEditalDoPainel).mockResolvedValue(FORA)
  render(await tela())
  expect(screen.queryByRole('button', { name: 'Enviar e revisar' })).toBeNull()
  expect(screen.getByRole('button', { name: 'Salvar e revisar' })).toBeVisible()
})

it('cada aviso do endereço aparece uma vez, dentro da seção, e o do edital não entra nela', async () => {
  for (const nome of [...NOMES_DOS_AVISOS, 'publicado', 'inscricoes-outro']) {
    const { unmount } = render(await tela(nome))
    const secao = screen.getByRole('region', { name: 'Cronograma e inscrições' })
    const avisos = screen.queryAllByRole('alert')
    const daqui = (NOMES_DOS_AVISOS as readonly string[]).includes(nome)
    expect(avisos, nome).toHaveLength(nome === 'inscricoes-outro' ? 0 : 1)
    expect(
      avisos.filter((um) => secao.contains(um)),
      nome
    ).toHaveLength(daqui ? 1 : 0)
    unmount()
  }
})

it.each([
  [dePublicar, 'Publicar este cronograma?', 'Publicar'],
  [deTirarDoAr, 'Tirar o cronograma do ar?', 'Tirar do ar'],
] as const)(
  'a confirmação: a pergunta, na tela e na aba, e o botão',
  async (pagina, pergunta, botao) => {
    render(await pagina.default())
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(pergunta)
    expect(screen.getByRole('main').querySelector('form button')).toHaveTextContent(botao)
    expect(pagina.metadata).toEqual({ title: `${pergunta} · LIACUP` })
  }
)

it('a de publicar diz qual edital está no site, e não o que está à espera', async () => {
  const frases: (string | undefined)[] = []
  for (const leitura of [
    { situacao: 'disponivel', noSite: EDITAL, aEspera: null, versao: ABERTA },
    { situacao: 'disponivel', noSite: null, aEspera: EDITAL, versao: ABERTA },
    FORA,
  ] as const) {
    vi.mocked(lerEditalDoPainel).mockResolvedValue(leitura)
    const { container, unmount } = render(await dePublicar.default())
    frases.push(
      /O edital que está no site é o 02\/2026|Não há edital no site|se há um edital no site/.exec(
        container.textContent ?? ''
      )?.[0]
    )
    unmount()
  }
  expect(frases).toEqual([
    'O edital que está no site é o 02/2026',
    'Não há edital no site',
    'se há um edital no site',
  ])
})

it('a do edital diz o estado do que está no site, e não o do rascunho, e publica com a leitura fora', async () => {
  const { container, unmount } = render(await dePublicarOEdital.default())
  expect(container).toHaveTextContent('A página está com as inscrições abertas até 21/08/2026.')
  expect(container).not.toHaveTextContent('para consulta')
  unmount()
  vi.mocked(lerInscricoesDoPainel).mockResolvedValue(FORA)
  render(await dePublicarOEdital.default())
  expect(document.body).toHaveTextContent(
    'Não foi possível conferir agora como estão as inscrições.'
  )
  expect(screen.getByRole('button', { name: 'Publicar' })).toBeVisible()
})

it('sem JavaScript: o erro volta com o digitado e a versão aberta, também com o banco fora na volta', async () => {
  const servir = async (pagina: ReactNode, formState?: unknown) => {
    const opcoes = formState ? { formState: formState as never } : {}
    document.body.innerHTML = await new Response(
      await renderToReadableStream(pagina, opcoes)
    ).text()
  }
  const daSecao = (seletor: string) =>
    document.querySelector<HTMLInputElement>(`section[aria-labelledby] ${seletor}`)
  const valores = { ...DO_SITE, fim: '2026-08-01' }
  const estado: EstadoDoCronograma = {
    valores,
    versao: ABERTA,
    erros: { ...paraCadaCampo(() => null), fim: 'Esta data não pode ser antes de: X.' },
    aviso: 'invalida',
  }
  for (const relida of [lidas('2031-06-11T09:00:00+00:00'), FORA]) {
    vi.mocked(lerInscricoesDoPainel).mockResolvedValue(lidas())
    await servir(await tela('inscricoes-publicado'))
    expect(document.body).toHaveTextContent('Cronograma publicado.')
    const chave = daSecao('[name="$ACTION_KEY"]')?.value
    expect(chave, 'a chave que o React escreve no formulário').toBeTruthy()

    vi.mocked(lerInscricoesDoPainel).mockResolvedValue(relida)
    await servir(await tela('inscricoes-publicado'), [estado, chave, 'acao', 0])
    expect(daSecao('[name="fim"]')).toHaveValue('2026-08-01')
    expect(daSecao('[name="fim"]')).toHaveAttribute('aria-invalid', 'true')
    expect(daSecao('[name="versao"]')).toHaveValue(ABERTA)
    expect(document.body).toHaveTextContent('Confira os campos destacados antes de salvar.')
    expect(document.body).not.toHaveTextContent(/Cronograma publicado\.|Você está vendo/)
  }
  expect(document.body).toHaveTextContent('Não foi possível conferir agora como estão')
})
