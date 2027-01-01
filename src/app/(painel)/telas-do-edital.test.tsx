/*
 * AS TELAS DO EDITAL NO PAINEL, no que é da página (change edital-como-arquivo, D8), com a guarda e o banco trocados por
 * falsos. O que é de toda tela, como a guarda e o menu, está em telas-com-sessao.test.tsx; os cartões, o formulário e as
 * confirmações, em features/edital/componentes.
 *
 * SEM JAVASCRIPT, a página roda outra vez depois do envio, e o React só entrega a resposta (`formState`) ao formulário no
 * mesmo lugar da árvore de quando a tela abriu: o motivo está em edicao-depois-do-envio.test.tsx.
 */
import { globSync } from 'node:fs'
import { render, screen } from '@testing-library/react'
import type { ReactNode } from 'react'
import { renderToReadableStream } from 'react-dom/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { lerEditalDoPainel } from '@/features/edital/dados-do-painel'
import { NOMES_DOS_AVISOS, PASSOS_DO_EDITAL } from '@/features/edital/regras'
import type { EstadoDoEnvio, LeituraDoPainel } from '@/features/edital/tipos'
import { PASSOS_DAS_INSCRICOES } from '@/features/processo-seletivo/regras-do-painel'
import * as deDescartar from './painel/processo-seletivo/descartar/page'
import * as daTela from './painel/processo-seletivo/page'
import * as dePublicar from './painel/processo-seletivo/publicar/page'
import * as deTirarDoAr from './painel/processo-seletivo/tirar-do-ar/page'

const { acao } = vi.hoisted(() => {
  /* Uma ação do Next, para o React do servidor: ela se escreve no formulário e se reconhece na volta. */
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
/* As inscrições, embaixo do edital, estão em telas-das-inscricoes.test.tsx. */
vi.mock('@/features/processo-seletivo/acoes', () => ({
  salvarInscricoes: acao,
  publicarInscricoes: acao,
  tirarInscricoesDoAr: acao,
}))
vi.mock('@/features/processo-seletivo/dados-do-painel', () => ({
  lerInscricoesDoPainel: async () => ({
    ...{ situacao: 'disponivel', noSite: null, rascunho: null },
    versao: '2031-06-10T12:00:00+00:00',
  }),
}))
vi.mock('@/features/entrada/acoes', () => ({ entrar: vi.fn(), sair: vi.fn() }))
vi.mock('@/features/edital/dados-do-painel', () => ({ lerEditalDoPainel: vi.fn() }))
vi.mock('@/lib/supabase/guarda-do-painel', () => ({
  exigirPapelDaDiretoria: async () => ({ id: 'id', email: 'ana@example.com', papel: 'editor' }),
}))
vi.mock('@/lib/utils/lado-do-pedido', async (original) => ({
  ...(await original<object>()),
  ladoDestePedido: async () => 'painel',
}))

const ABERTA = '2031-06-10T12:00:00+00:00'
const lida = (versao = ABERTA): LeituraDoPainel => ({
  situacao: 'disponivel',
  noSite: { numero: '02/2026', arquivo: 'aaaa', tamanho: 1_258_291 },
  aEspera: { numero: '03/2026', arquivo: 'bbbb', tamanho: 921_600 },
  versao,
})
const FORA: LeituraDoPainel = { situacao: 'indisponivel' }

const tela = (aviso?: string | string[]) =>
  daTela.default({ searchParams: Promise.resolve({ aviso }) })
const CONFIRMACOES = {
  publicar: dePublicar,
  'tirar-do-ar': deTirarDoAr,
  descartar: deDescartar,
}

beforeEach(() => {
  document.body.innerHTML = ''
  vi.mocked(lerEditalDoPainel).mockReset().mockResolvedValue(lida())
})

it('a tela tem o título e a linha dela, e o título da aba é o mesmo', async () => {
  render(await tela())
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Processo seletivo')
  expect(
    screen.getByText('O edital, o cronograma e as inscrições que o site mostra.')
  ).toBeVisible()
  expect(daTela.metadata).toEqual({ title: 'Processo seletivo · LIACUP' })
})

it('mostra o aviso que o endereço nomeia, e nunca um texto do endereço', async () => {
  for (const nome of NOMES_DOS_AVISOS) {
    const { unmount } = render(await tela(nome))
    expect(screen.getByRole('alert'), nome).toHaveTextContent(/\.$/)
    unmount()
  }
  for (const aviso of [undefined, 'rascunho-salvo', '<b>oi</b>', ['publicado', 'x']]) {
    const { unmount } = render(await tela(aviso))
    expect(screen.queryByRole('alert')).toBeNull()
    expect(document.body).not.toHaveTextContent('oi</b>')
    unmount()
  }
})

it.each([
  ['publicar', 'Publicar este edital?', 'Publicar'],
  ['tirar-do-ar', 'Tirar este edital do ar?', 'Tirar do ar'],
  ['descartar', 'Descartar este edital?', 'Descartar'],
] as const)('a de %s: a pergunta, na tela e na aba, e o botão', async (passo, pergunta, botao) => {
  render(await CONFIRMACOES[passo].default())
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(pergunta)
  expect(screen.getByRole('main').querySelector('form button')).toHaveTextContent(botao)
  expect(CONFIRMACOES[passo].metadata).toEqual({ title: `${pergunta} · LIACUP` })
})

it('embaixo da tela, só os três passos, a porta do arquivo e os dois das inscrições são rota', () => {
  const embaixo = globSync('src/app/(painel)/painel/processo-seletivo/**/{page,route}.{ts,tsx}')
  expect(
    embaixo.map((um) => um.replaceAll('\\', '/').split('/processo-seletivo/')[1]).sort()
  ).toEqual(
    [
      'page.tsx',
      'arquivo/[arquivo]/route.ts',
      ...PASSOS_DO_EDITAL.map((p) => `${p}/page.tsx`),
      ...PASSOS_DAS_INSCRICOES.map((p) => `inscricoes/${p}/page.tsx`),
    ].sort()
  )
  /* No endereço do site, nenhum passo existe. */
  const noSite = globSync('src/app/(site)/**/processo-seletivo/**/{page,route}.{ts,tsx}')
  expect(noSite).toHaveLength(2)
})

describe('sem JavaScript', () => {
  const campo = (nome: string) => document.querySelector<HTMLInputElement>(`[name="${nome}"]`)
  const servir = async (pagina: ReactNode, formState?: [EstadoDoEnvio, string, string, number]) => {
    const opcoes = formState ? { formState: formState as never } : {}
    document.body.innerHTML = await new Response(
      await renderToReadableStream(pagina, opcoes)
    ).text()
  }
  const enviar = async (resposta: Partial<EstadoDoEnvio>, relida: LeituraDoPainel) => {
    /* O endereço continua com o aviso de antes. */
    await servir(await tela('publicado'))
    expect(document.body).toHaveTextContent('Edital publicado.')
    expect(document.body).not.toHaveTextContent('Escolha o PDF do edital.')
    const chave = campo('$ACTION_KEY')?.value
    expect(chave, 'a chave que o React escreve no formulário').toBeTruthy()
    vi.mocked(lerEditalDoPainel).mockResolvedValue(relida)
    const erros = { numero: null, arquivo: null }
    const estado = { numero: '3/2026', versao: ABERTA, erros, aviso: 'invalida' as const }
    await servir(await tela('publicado'), [{ ...estado, ...resposta }, chave ?? '', 'acao', 0])
    expect(campo('numero')).toHaveValue('3/2026')
    expect(campo('versao')).toHaveValue(ABERTA)
    expect(document.body).not.toHaveTextContent('Edital publicado.')
  }

  it('com erro no número: o digitado e a versão aberta ficam, e o arquivo se pede de novo', async () => {
    const erros = { numero: 'Informe o número assim: 02/2026.', arquivo: null }
    await enviar({ erros }, lida('2031-06-11T09:00:00+00:00'))
    expect(campo('numero')).toHaveAttribute('aria-invalid', 'true')
    expect(document.body).toHaveTextContent('Confira os campos destacados antes de enviar.')
    expect(screen.getByText('Escolha o PDF do edital.').tagName).toBe('STRONG')
  })

  it('com erro no arquivo, quem pede outro é o erro, uma vez só', async () => {
    await enviar({ erros: { numero: null, arquivo: 'Escolha o PDF do edital.' } }, lida())
    expect(document.body.textContent?.split('Escolha o PDF do edital.')).toHaveLength(2)
    expect(campo('arquivo')).toHaveAttribute('aria-invalid', 'true')
  })

  it('com o banco fora na volta: o formulário fica, e "No site" diz que não sabe', async () => {
    await enviar({ aviso: 'recusada' }, FORA)
    expect(document.body).toHaveTextContent('Não foi possível conferir agora se há um edital')
    expect(document.body).not.toHaveTextContent('Nenhum edital no site.')
  })
})
