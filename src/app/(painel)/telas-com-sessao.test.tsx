/*
 * AS TELAS DO PAINEL COM SESSÃO (changes painel-de-noticias, D2, D6 e D7, e publicar-noticias, D3 e D7): o
 * início, as das notícias e, no que é de toda tela, as dos eventos e as do edital, com a guarda e o banco trocados por falsos. O que é
 * só dos eventos está em telas-dos-eventos.test.tsx, e o que é só do edital, em telas-do-edital.test.tsx.
 */
import { globSync, readFileSync } from 'node:fs'
import { render, screen, within } from '@testing-library/react'
import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { lerEditalDoPainel } from '@/features/edital/dados-do-painel'
import { lerEventoDoPainel, listarEventosDoPainel } from '@/features/eventos/dados-do-painel'
import { lerNoticiaDoPainel, listarNoticiasDoPainel } from '@/features/noticias/dados'
import { lerInscricoesDoPainel } from '@/features/processo-seletivo/dados-do-painel'
import { hojeEmBrasilia } from '@/lib/utils/hoje-em-brasilia'
import type { NoticiaPublica, SituacaoDaNoticia } from '@/features/noticias/tipos'
import { exigirPapelDaDiretoria } from '@/lib/supabase/guarda-do-painel'
import type { Lado } from '@/lib/utils/lado-do-pedido'
import { PASSOS_COM_CONFIRMACAO, type PassoComConfirmacao } from '@/lib/utils/painel-publicado'
import LayoutDoPainel from './layout'
import * as deArquivarEvento from './painel/eventos/[id]/arquivar/page'
import PaginaDoEvento from './painel/eventos/[id]/page'
import * as dePublicarEvento from './painel/eventos/[id]/publicar/page'
import * as deTirarEventoDoAr from './painel/eventos/[id]/tirar-do-ar/page'
import PaginaDoEventoNovo from './painel/eventos/novo/page'
import PaginaDosEventos from './painel/eventos/page'
import * as deArquivar from './painel/noticias/[id]/arquivar/page'
import PaginaDaEdicao, { generateMetadata as daEdicao } from './painel/noticias/[id]/page'
import * as dePublicar from './painel/noticias/[id]/publicar/page'
import * as deTirarDoAr from './painel/noticias/[id]/tirar-do-ar/page'
import PaginaDaNoticiaNova, { metadata as daNova } from './painel/noticias/nova/page'
import PaginaDasNoticias, { metadata as daLista } from './painel/noticias/page'
import PaginaDoPainel, { metadata as doInicio } from './painel/page'
import PaginaDeDescartarOEdital from './painel/processo-seletivo/descartar/page'
import PaginaDePublicarAsInscricoes from './painel/processo-seletivo/inscricoes/publicar/page'
import PaginaDeTirarAsInscricoesDoAr from './painel/processo-seletivo/inscricoes/tirar-do-ar/page'
import PaginaDoEdital from './painel/processo-seletivo/page'
import PaginaDePublicarOEdital from './painel/processo-seletivo/publicar/page'
import PaginaDeTirarOEditalDoAr from './painel/processo-seletivo/tirar-do-ar/page'

vi.mock('@/lib/supabase/guarda-do-painel', () => ({
  exigirPainelNoAr: vi.fn(),
  exigirPapelDaDiretoria: vi.fn(),
}))
vi.mock('@/features/entrada/acoes', () => ({ entrar: vi.fn(), sair: vi.fn() }))
vi.mock('@/features/edital/acoes', () => ({
  enviarEdital: vi.fn(),
  publicarEdital: vi.fn(),
  tirarEditalDoAr: vi.fn(),
  descartarEdital: vi.fn(),
}))
vi.mock('@/features/edital/dados-do-painel', () => ({ lerEditalDoPainel: vi.fn() }))
vi.mock('@/features/processo-seletivo/acoes', () => ({
  salvarInscricoes: vi.fn(),
  publicarInscricoes: vi.fn(),
  tirarInscricoesDoAr: vi.fn(),
}))
vi.mock('@/features/processo-seletivo/dados-do-painel', () => ({ lerInscricoesDoPainel: vi.fn() }))
vi.mock('@/features/eventos/acoes', () => ({ criarEvento: vi.fn(), salvarEvento: vi.fn() }))
vi.mock('@/features/eventos/dados-do-painel', () => ({
  listarEventosDoPainel: vi.fn(),
  lerEventoDoPainel: vi.fn(),
}))
vi.mock('@/features/noticias/acoes', () => ({ criarNoticia: vi.fn(), salvarNoticia: vi.fn() }))
vi.mock('@/features/noticias/acoes-da-situacao', () => ({
  publicarNoticia: vi.fn(),
  tirarNoticiaDoAr: vi.fn(),
  arquivarNoticia: vi.fn(),
  restaurarNoticia: vi.fn(),
}))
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
const CARTAO: NoticiaPublica = {
  id: ID,
  titulo: VALORES.titulo,
  resumo: VALORES.resumo,
  foto: null,
  linkExterno: null,
  dataNoticia: VALORES.data_noticia,
  categoria: 'liga',
  fonte: VALORES.fonte,
}
const noBanco = (situacao: SituacaoDaNoticia) =>
  vi.mocked(lerNoticiaDoPainel).mockResolvedValue({
    situacao: 'encontrada',
    noticia: { id: ID, valores: VALORES, situacao, versao: '2031-06-10T12:00:00+00:00' },
    cartao: CARTAO,
  })

const listaCom = (searchParams: Record<string, string | string[] | undefined>) =>
  PaginaDasNoticias({ searchParams: Promise.resolve(searchParams) })
const lista = (aviso?: string | string[]) => listaCom({ aviso })
const daNoticia = { params: Promise.resolve({ id: ID }) }
const edicao = () => PaginaDaEdicao(daNoticia)
const CONFIRMACOES: Readonly<Record<PassoComConfirmacao, typeof dePublicar>> = {
  publicar: dePublicar,
  'tirar-do-ar': deTirarDoAr,
  arquivar: deArquivar,
}
const DOS_EVENTOS: typeof CONFIRMACOES = {
  publicar: dePublicarEvento,
  'tirar-do-ar': deTirarEventoDoAr,
  arquivar: deArquivarEvento,
}
const confirmacao = (passo: PassoComConfirmacao) => CONFIRMACOES[passo].default(daNoticia)
const daConfirmacao = (passo: PassoComConfirmacao) =>
  CONFIRMACOES[passo].generateMetadata(daNoticia)
type Destino = 'Início' | 'Notícias' | 'Eventos' | 'Processo seletivo'
const TELAS: [string, () => Promise<ReactNode>, Destino][] = [
  ['o início', () => PaginaDoPainel({ searchParams: Promise.resolve({}) }), 'Início'],
  ['a lista', () => lista(), 'Notícias'],
  ['a notícia nova', () => PaginaDaNoticiaNova(), 'Notícias'],
  ['a edição', edicao, 'Notícias'],
  ...PASSOS_COM_CONFIRMACAO.map((passo): (typeof TELAS)[number] => [
    `a confirmação de ${passo}`,
    () => confirmacao(passo),
    'Notícias',
  ]),
  ['a lista dos eventos', () => PaginaDosEventos({ searchParams: Promise.resolve({}) }), 'Eventos'],
  ['o evento novo', () => PaginaDoEventoNovo(), 'Eventos'],
  ['a edição de um evento', () => PaginaDoEvento(daNoticia), 'Eventos'],
  ...PASSOS_COM_CONFIRMACAO.map((passo): (typeof TELAS)[number] => [
    `a confirmação de ${passo} um evento`,
    () => DOS_EVENTOS[passo].default(daNoticia),
    'Eventos',
  ]),
  ['o edital', () => PaginaDoEdital({ searchParams: Promise.resolve({}) }), 'Processo seletivo'],
  ['a confirmação de publicar o edital', () => PaginaDePublicarOEdital(), 'Processo seletivo'],
  ['a de tirar o edital do ar', () => PaginaDeTirarOEditalDoAr(), 'Processo seletivo'],
  ['a de descartar o edital', () => PaginaDeDescartarOEdital(), 'Processo seletivo'],
  ['a de publicar as inscrições', () => PaginaDePublicarAsInscricoes(), 'Processo seletivo'],
  ['a de tirar as inscrições do ar', () => PaginaDeTirarAsInscricoesDoAr(), 'Processo seletivo'],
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
  vi.mocked(listarEventosDoPainel)
    .mockReset()
    .mockResolvedValue({ situacao: 'disponivel', itens: [], total: 0 })
  vi.mocked(lerEventoDoPainel).mockReset().mockResolvedValue({ situacao: 'indisponivel' })
  vi.mocked(lerEditalDoPainel).mockReset().mockResolvedValue({ situacao: 'indisponivel' })
  vi.mocked(lerInscricoesDoPainel).mockReset().mockResolvedValue({ situacao: 'indisponivel' })
  noBanco('rascunho')
})

describe.each(TELAS)('%s', (_, tela, atual) => {
  it('para na guarda, sem ler o banco nem mostrar nada', async () => {
    vi.mocked(exigirPapelDaDiretoria).mockRejectedValue(RECUSA)
    await expect(tela()).rejects.toBe(RECUSA)
    expect(listarNoticiasDoPainel).not.toHaveBeenCalled()
    expect(lerNoticiaDoPainel).not.toHaveBeenCalled()
    expect(listarEventosDoPainel).not.toHaveBeenCalled()
    expect(lerEventoDoPainel).not.toHaveBeenCalled()
    expect(lerEditalDoPainel).not.toHaveBeenCalled()
    expect(lerInscricoesDoPainel).not.toHaveBeenCalled()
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
    [
      'painel',
      [
        ...['Início: /', 'Notícias: /noticias', 'Eventos: /eventos'],
        'Processo seletivo: /processo-seletivo',
      ],
    ],
    [
      'junto',
      [
        ...['Início: /painel', 'Notícias: /painel/noticias', 'Eventos: /painel/eventos'],
        'Processo seletivo: /painel/processo-seletivo',
      ],
    ],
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
    .filter((arquivo) => /<TelaDoPainel|telaDaConfirmacao\(/.test(readFileSync(arquivo, 'utf8')))
    .map(enderecoDe)
  expect(comMoldura.length).toBeGreaterThan(6)
  /* O início é o começo de todo endereço daqui: ele só responde por si. */
  const foraDoMenu = comMoldura.filter(
    (pagina) =>
      !destinos.some((d) => pagina === d || (d !== '/painel' && pagina.startsWith(`${d}/`)))
  )
  expect(foraDoMenu).toEqual([])
})

describe('a lista', () => {
  it('pede ao banco o que o endereço traz, conferido, e diz quantas foram encontradas', async () => {
    await abrir(await listaCom({ busca: '  Encontro ', situacao: 'rascunho' }))
    expect(vi.mocked(listarNoticiasDoPainel).mock.calls).toEqual([
      [{ busca: 'Encontro', situacao: 'rascunho' }],
    ])
    expect(screen.getByLabelText('Buscar pelo título')).toHaveValue('Encontro')
    expect(screen.getByLabelText('Situação')).toHaveValue('rascunho')
    expect(screen.getByText('0 itens encontrados')).toBeVisible()
  })

  it('situação desconhecida no endereço é todas, e a contagem é a da seção', async () => {
    await abrir(await listaCom({ situacao: 'excluida' }))
    expect(vi.mocked(listarNoticiasDoPainel).mock.calls).toEqual([[{ busca: '', situacao: null }]])
    expect(screen.getByText('0 itens nesta seção')).toBeVisible()
  })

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

  /* Pela porta do painel: a do site não abre a foto de um rascunho nem a de uma arquivada. */
  it.each([
    ['rascunho', 'painel', '/noticias/foto/a'],
    ['rascunho', 'junto', '/painel/noticias/foto/a'],
    ['arquivada', 'junto', '/painel/noticias/foto/a'],
  ] as const)(
    'a foto da %s, no lado %s, vem pela porta do painel',
    async (qual, onde, endereco) => {
      lado = onde
      const foto = { arquivo: 'a', descricao: 'Uma roda.' }
      const noticia = { id: ID, valores: VALORES, situacao: qual, versao: 'v', foto }
      vi.mocked(lerNoticiaDoPainel).mockResolvedValue({
        situacao: 'encontrada',
        noticia,
        cartao: { ...CARTAO, foto },
      })
      await abrir(await edicao())
      expect(screen.getByRole('img', { name: 'Uma roda.' })).toHaveAttribute('src', endereco)
    }
  )

  it('do que não existe é a página de não encontrada', async () => {
    vi.mocked(lerNoticiaDoPainel).mockResolvedValue({ situacao: 'nao-encontrada' })
    await expect(edicao()).rejects.toMatchObject({ digest: 'NEXT_HTTP_ERROR_FALLBACK;404' })
    expect(await daEdicao(daNoticia)).toEqual({})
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

describe('a confirmação', () => {
  it.each([
    ['publicar', 'rascunho', 'Publicar esta notícia?', 'Publicar'],
    ['tirar-do-ar', 'publicada', 'Tirar esta notícia do ar?', 'Tirar do ar'],
    ['arquivar', 'publicada', 'Arquivar esta notícia?', 'Arquivar'],
  ] as const)('de %s: a pergunta, o cartão e o botão', async (passo, situacao, pergunta, botao) => {
    noBanco(situacao)
    await abrir(await confirmacao(passo))
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(pergunta)
    const principal = within(screen.getByRole('main'))
    expect(principal.getByRole('article')).toHaveTextContent(VALORES.resumo)
    expect(principal.getByRole('button', { name: botao })).toBeVisible()
    expect(principal.getByRole('link', { name: 'Cancelar' })).toHaveAttribute('href', '/noticias')
    expect((await daConfirmacao(passo)).title).toBe(`${pergunta} · LIACUP`)
  })

  /* Uma pasta com nome variável (`[passo]`) responderia a qualquer nome, antes da página não encontrada. */
  it('embaixo de uma notícia, só os passos com confirmação são rota: cada um a sua pasta', () => {
    const embaixo = globSync('src/app/(painel)/painel/noticias/*/**/{page,route}.{ts,tsx}')
      .map((arquivo) => arquivo.replaceAll('\\', '/').split('/noticias/')[1] ?? '')
      .filter((caminho) => caminho.split('/').length > 2)
    expect(embaixo.sort()).toEqual(
      [
        ...PASSOS_COM_CONFIRMACAO.map((passo) => `[id]/${passo}/page.tsx`),
        /* A porta da foto (change imagem-das-noticias, D2). */
        'foto/[arquivo]/route.ts',
      ].sort()
    )
  })

  it.each(PASSOS_COM_CONFIRMACAO)(
    'de %s, do que não existe, é a página de não encontrada',
    async (passo) => {
      vi.mocked(lerNoticiaDoPainel).mockResolvedValue({ situacao: 'nao-encontrada' })
      await expect(confirmacao(passo)).rejects.toMatchObject({
        digest: 'NEXT_HTTP_ERROR_FALLBACK;404',
      })
      expect(await daConfirmacao(passo)).toEqual({})
    }
  )

  it('com o banco fora diz isso, sem botão, e tenta de novo no mesmo passo', async () => {
    vi.mocked(lerNoticiaDoPainel).mockResolvedValue({ situacao: 'indisponivel' })
    lado = 'junto'
    await abrir(await confirmacao('tirar-do-ar'))
    expect(screen.getByRole('status')).toHaveTextContent('Não conseguimos carregar')
    expect(screen.getByRole('main').querySelector('form')).toBeNull()
    expect(screen.getByRole('link', { name: 'Tentar de novo' })).toHaveAttribute(
      'href',
      `/painel/noticias/${ID}/tirar-do-ar`
    )
  })
})

describe('o título da aba', () => {
  it('cada tela tem o próprio, e nenhuma libera a indexação', async () => {
    const todos: Metadata[] = [doInicio, daLista, daNova]
    todos.push(await daEdicao(daNoticia), await daConfirmacao('publicar'))
    for (const metadados of todos) expect(Object.keys(metadados)).toEqual(['title'])
    expect(new Set(todos.map(({ title }) => title)).size).toBe(todos.length)
  })

  it.each([
    ['rascunho', 'Editar Notícias'],
    ['publicada', 'Editar Notícias'],
    ['arquivada', 'Notícia arquivada'],
  ] as const)('da %s é o mesmo da tela', async (situacao, titulo) => {
    noBanco(situacao)
    expect((await daEdicao(daNoticia)).title).toBe(`${titulo} · LIACUP`)
    await abrir(await edicao())
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(titulo)
  })

  it.each<[string, () => Promise<Metadata>]>([
    ['a edição', () => daEdicao(daNoticia)],
    ...PASSOS_COM_CONFIRMACAO.map((passo): [string, () => Promise<Metadata>] => [
      `a confirmação de ${passo}`,
      () => daConfirmacao(passo),
    ]),
  ])('em %s, para na guarda, sem ler o banco', async (_, titulo) => {
    vi.mocked(exigirPapelDaDiretoria).mockRejectedValue(RECUSA)
    await expect(titulo()).rejects.toBe(RECUSA)
    expect(lerNoticiaDoPainel).not.toHaveBeenCalled()
  })
})
