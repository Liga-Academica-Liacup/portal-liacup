/*
 * AS TELAS DO PAINEL COM SESSÃO (change painel-de-noticias, D2, D6 e D7): o início e as três das notícias,
 * com a guarda e o banco trocados por falsos.
 */
import { globSync, readFileSync } from 'node:fs'
import { render, screen, within } from '@testing-library/react'
import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { lerNoticiaDoPainel, listarNoticiasDoPainel } from '@/features/noticias/dados'
import { hojeEmBrasilia } from '@/features/noticias/regras'
import type { SituacaoDaNoticia } from '@/features/noticias/tipos'
import { exigirPapelDaDiretoria } from '@/lib/supabase/guarda-do-painel'
import type { Lado } from '@/lib/utils/lado-do-pedido'
import LayoutDoPainel from './layout'
import PaginaDaEdicao, { metadata as daEdicao } from './painel/noticias/[id]/page'
import PaginaDaNoticiaNova, { metadata as daNova } from './painel/noticias/nova/page'
import PaginaDasNoticias, { metadata as daLista } from './painel/noticias/page'
import PaginaDoPainel, { metadata as doInicio } from './painel/page'

vi.mock('@/lib/supabase/guarda-do-painel', () => ({
  exigirPainelNoAr: vi.fn(),
  exigirPapelDaDiretoria: vi.fn(),
}))
vi.mock('@/features/entrada/acoes', () => ({ entrar: vi.fn(), sair: vi.fn() }))
vi.mock('@/features/noticias/acoes', () => ({ criarNoticia: vi.fn(), salvarNoticia: vi.fn() }))
vi.mock('@/features/noticias/dados', () => ({
  listarNoticiasDoPainel: vi.fn(),
  lerNoticiaDoPainel: vi.fn(),
}))
let lado: Lado = 'painel'
vi.mock('@/lib/utils/lado-do-pedido', async (original) => ({
  ...(await original<object>()),
  ladoDestePedido: async () => lado,
}))

/* No computador, o CSS deixa o menu à vista, mesmo sem ninguém o abrir. O jsdom não lê o
   .module.css; a repetição só dá mais peso que a regra dele, que esconde. */
const comoNoComputador = document.createElement('style')
comoNoComputador.textContent = 'header[popover][popover][popover][popover] { display: flex }'
document.head.append(comoNoComputador)

const EMAIL = 'ana@example.com'
const ID = '0b9f6a52-7a0e-4c57-9f0e-1d2c3b4a5f60'
const RECUSA = new Error('a guarda interrompeu o pedido')
const VALORES = {
  titulo: 'O título salvo',
  categoria: 'liga',
  resumo: 'O resumo',
  data_noticia: '2031-06-10',
  fonte: 'Um setor',
  link_externo: '',
}
const noBanco = (situacao: SituacaoDaNoticia) =>
  vi.mocked(lerNoticiaDoPainel).mockResolvedValue({
    situacao: 'encontrada',
    noticia: { id: ID, valores: VALORES, situacao, versao: '2031-06-10T12:00:00+00:00' },
  })

const lista = (aviso?: string | string[]) =>
  PaginaDasNoticias({ searchParams: Promise.resolve({ aviso }) })
const edicao = () => PaginaDaEdicao({ params: Promise.resolve({ id: ID }) })
const TELAS: [string, () => Promise<ReactNode>, 'Início' | 'Notícias'][] = [
  ['o início', () => PaginaDoPainel({ searchParams: Promise.resolve({}) }), 'Início'],
  ['a lista', () => lista(), 'Notícias'],
  ['a notícia nova', () => PaginaDaNoticiaNova(), 'Notícias'],
  ['a edição', edicao, 'Notícias'],
]
const abrir = async (pagina: ReactNode) => render(await LayoutDoPainel({ children: pagina }))

beforeEach(() => {
  lado = 'painel'
  vi.mocked(exigirPapelDaDiretoria)
    .mockReset()
    .mockResolvedValue({ id: 'id-ana', email: EMAIL, papel: 'editor' })
  vi.mocked(listarNoticiasDoPainel)
    .mockReset()
    .mockResolvedValue({ situacao: 'disponivel', itens: [], total: 0 })
  vi.mocked(lerNoticiaDoPainel).mockReset()
  noBanco('rascunho')
})

describe.each(TELAS)('%s', (_, tela, atual) => {
  it('para na guarda, sem ler o banco nem mostrar nada', async () => {
    vi.mocked(exigirPapelDaDiretoria).mockRejectedValue(RECUSA)
    await expect(tela()).rejects.toBe(RECUSA)
    expect(listarNoticiasDoPainel).not.toHaveBeenCalled()
    expect(lerNoticiaDoPainel).not.toHaveBeenCalled()
  })

  it('tem um <main> e um <h1>, e no menu a conta, "Voltar ao site" e "Sair"', async () => {
    await abrir(await tela())
    expect(screen.getAllByRole('main')).toHaveLength(1)
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    const menu = within(screen.getByRole('banner'))
    expect(menu.getByText(EMAIL)).toBeVisible()
    expect(menu.getByRole('link', { name: 'Voltar ao site' })).toHaveAttribute(
      'href',
      'https://liacup.com.br'
    )
    const sair = screen.getAllByRole('button', { name: 'Sair' })
    expect(sair).toHaveLength(1)
    expect(sair[0]?.closest('form')).not.toBeNull()
    expect(sair[0]?.closest('header')).not.toBeNull()
  })

  it('marca no menu, e só ali, a tela em que a pessoa está', async () => {
    await abrir(await tela())
    const marcados = document.querySelectorAll('[aria-current]')
    expect([...marcados].map((a) => [a.textContent, a.getAttribute('aria-current')])).toEqual([
      [atual, 'page'],
    ])
  })

  it.each([
    ['painel', ['Início: /', 'Notícias: /noticias']],
    ['junto', ['Início: /painel', 'Notícias: /painel/noticias']],
  ] as const)('com o lado %s, o menu tem só as telas que existem', async (qual, esperados) => {
    lado = qual
    await abrir(await tela())
    const destinos = within(screen.getByRole('navigation')).getAllByRole('link')
    expect(destinos.map((a) => `${a.textContent}: ${a.getAttribute('href')}`)).toEqual(esperados)
  })
})

it('todo destino do menu tem uma página, e toda página com a moldura está no menu ou embaixo de um item', async () => {
  lado = 'junto'
  await abrir(await PaginaDoPainel({ searchParams: Promise.resolve({}) }))
  const enderecoDe = (arquivo: string) =>
    arquivo.replaceAll('\\', '/').slice('src/app/(painel)'.length, -'/page.tsx'.length)
  const arquivos = globSync('src/app/(painel)/**/page.tsx')
  const paginas = arquivos.map(enderecoDe)
  expect(paginas.length).toBeGreaterThan(6)
  const destinos = within(screen.getByRole('navigation'))
    .getAllByRole('link')
    .map((a) => a.getAttribute('href') ?? '')
  for (const destino of destinos) expect(paginas).toContain(destino)

  const comMoldura = arquivos
    .filter((arquivo) => readFileSync(arquivo, 'utf8').includes('<TelaDoPainel'))
    .map(enderecoDe)
  expect(comMoldura.length).toBeGreaterThan(3)
  /* O início é o começo de todo endereço daqui: ele só responde por si. */
  const foraDoMenu = comMoldura.filter(
    (pagina) =>
      !destinos.some((d) => pagina === d || (d !== '/painel' && pagina.startsWith(`${d}/`)))
  )
  expect(foraDoMenu).toEqual([])
})

describe('a lista', () => {
  it('oferece "Nova notícia", e mostra o aviso que o endereço nomeia', async () => {
    await abrir(await lista('rascunho-salvo'))
    expect(screen.getByRole('link', { name: 'Nova notícia' })).toHaveAttribute(
      'href',
      '/noticias/nova'
    )
    expect(screen.getByRole('alert')).toHaveTextContent('Rascunho salvo.')
  })

  it.each([undefined, 'outros-aparelhos', '<b>oi</b>', ['rascunho-salvo', 'x']])(
    'com o aviso %j, não mostra nenhum, nem o texto do endereço',
    async (aviso) => {
      await abrir(await lista(aviso))
      expect(screen.queryByRole('alert')).toBeNull()
      expect(document.body).not.toHaveTextContent('oi</b>')
    }
  )
})

it('a notícia nova vem com o dia de hoje em Brasília', async () => {
  await abrir(await PaginaDaNoticiaNova())
  expect(screen.getByLabelText('Data')).toHaveValue(hojeEmBrasilia())
})

describe('a edição', () => {
  it.each(['rascunho', 'publicada'] as const)(
    'da %s traz o formulário preenchido',
    async (qual) => {
      noBanco(qual)
      await abrir(await edicao())
      expect(screen.getByLabelText('Título')).toHaveValue(VALORES.titulo)
      expect(screen.getByRole('button', { name: 'Salvar' })).toBeVisible()
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Editar Notícias')
    }
  )

  it('da arquivada só se lê: sem campo, sem "Salvar", com o motivo e a volta à lista', async () => {
    noBanco('arquivada')
    await abrir(await edicao())
    const principal = within(screen.getByRole('main'))
    expect(principal.getByText(VALORES.titulo)).toBeVisible()
    expect(principal.getByText('10 jun 2031')).toBeVisible()
    expect(
      principal.getByText('Esta notícia está arquivada. Aqui, ela só pode ser lida.')
    ).toBeVisible()
    expect(screen.getByRole('main').querySelector('form, input, textarea, select')).toBeNull()
    expect(screen.queryByRole('button', { name: 'Salvar' })).toBeNull()
    expect(principal.getByRole('heading', { level: 1 })).toHaveTextContent('Notícia arquivada')
    expect(principal.getByRole('link', { name: 'Voltar à lista' })).toHaveAttribute(
      'href',
      '/noticias'
    )
    const nomes = [...document.querySelectorAll('dt')].map((dt) => dt.textContent)
    expect(nomes).toEqual(['Título', 'Categoria', 'Resumo', 'Fonte', 'Data'])
  })

  it('do que não existe é a página de não encontrada', async () => {
    vi.mocked(lerNoticiaDoPainel).mockResolvedValue({ situacao: 'nao-encontrada' })
    await expect(edicao()).rejects.toMatchObject({ digest: 'NEXT_HTTP_ERROR_FALLBACK;404' })
  })

  it('com o banco fora diz isso, e tenta de novo na mesma notícia', async () => {
    vi.mocked(lerNoticiaDoPainel).mockResolvedValue({ situacao: 'indisponivel' })
    await abrir(await edicao())
    expect(screen.getByRole('status')).toHaveTextContent('Não conseguimos carregar')
    expect(screen.getByRole('link', { name: 'Tentar de novo' })).toHaveAttribute(
      'href',
      `/noticias/${ID}`
    )
  })
})

it('cada tela tem o próprio título na aba, e nenhuma libera a indexação', () => {
  const todos = [doInicio, daLista, daNova, daEdicao]
  for (const metadados of todos) expect(Object.keys(metadados)).toEqual(['title'])
  expect(new Set(todos.map(({ title }) => title)).size).toBe(todos.length)
})
