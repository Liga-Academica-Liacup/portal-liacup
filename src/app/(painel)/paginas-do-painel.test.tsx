/*
 * AS PÁGINAS DO PAINEL (changes entrar-no-painel, D3 e D8, e recuperar-a-senha, D4 a D6), com a
 * guarda trocada por uma falsa:
 * o que ela confere tem o próprio teste (src/lib/supabase/sessao.test.ts). As telas de quem já entrou, com
 * o menu, estão em telas-com-sessao.test.tsx.
 */
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { exigirPainelNoAr, exigirPapelDaDiretoria } from '@/lib/supabase/guarda-do-painel'
import { trocarSenha } from '@/features/entrada/acoes-da-recuperacao'
import { MENSAGENS_DA_RECUPERACAO } from '@/features/entrada/conteudo'
import type { Lado } from '@/lib/utils/lado-do-pedido'
import { TODAS_AS_PAGINAS } from '@/lib/utils/paginas-publicas'
import LayoutDoPainel, { metadata as metadadosDaMoldura } from './layout'
import FalhaDaEntrada from './painel/entrar/error'
import PaginaDeEntrada, { metadata as metadadosDaEntrada } from './painel/entrar/page'
import FalhaDaTroca from './painel/nova-senha/error'
import PaginaDaTroca, { metadata as metadadosDaTroca } from './painel/nova-senha/page'
import PaginaDoPainel, { metadata as metadadosDoPainel } from './painel/page'
import FalhaDoPedido from './painel/recuperar-senha/error'
import PaginaDoPedido, { metadata as metadadosDoPedido } from './painel/recuperar-senha/page'

vi.mock('@/lib/supabase/guarda-do-painel', () => ({
  exigirPainelNoAr: vi.fn(),
  exigirPapelDaDiretoria: vi.fn(),
}))
vi.mock('@/features/entrada/acoes', () => ({ entrar: vi.fn(), sair: vi.fn() }))
vi.mock('@/features/entrada/acoes-da-recuperacao', () => ({
  pedirLink: vi.fn(),
  trocarSenha: vi.fn(),
}))
vi.mock('next/navigation', async (original) => ({
  ...(await original<object>()),
  useSearchParams: () => new URLSearchParams({ codigo: CODIGO }),
}))
/* O lado do pedido vem do `Host`, que aqui não existe. O destino de cada lado é o de verdade. */
let lado: Lado = 'painel'
vi.mock('@/lib/utils/lado-do-pedido', async (original) => ({
  ...(await original<object>()),
  ladoDestePedido: async () => lado,
}))

const RECUSA = new Error('a guarda interrompeu o pedido')
const EMAIL = 'ana@example.com'
/* A forma de um código de verdade, com um valor inventado. */
const CODIGO = 'a1'.repeat(28)

const busca = (campos: Record<string, string | string[] | undefined> = {}) => ({
  searchParams: Promise.resolve(campos),
})

/** A página dentro do layout, que diz aos links por qual endereço a pessoa chegou. */
const abrir = async (pagina: ReactNode) => render(await LayoutDoPainel({ children: pagina }))
const links = () =>
  screen.getAllByRole('link').map((a) => `${a.textContent}: ${a.getAttribute('href')}`)

beforeEach(() => {
  lado = 'painel'
  vi.mocked(exigirPainelNoAr).mockReset().mockResolvedValue()
  vi.mocked(exigirPapelDaDiretoria)
    .mockReset()
    .mockResolvedValue({ id: 'id-ana', email: EMAIL, papel: 'editor' })
})

describe('a guarda', () => {
  it.each([
    ['de entrada', () => PaginaDeEntrada(busca())],
    ['do pedido', () => PaginaDoPedido()],
    ['da troca', () => PaginaDaTroca(busca({ codigo: CODIGO }))],
  ])('interrompe a página %s com o painel fora do ar', async (_, pagina) => {
    vi.mocked(exigirPainelNoAr).mockRejectedValue(RECUSA)
    await expect(pagina()).rejects.toBe(RECUSA)
  })

  it('interrompe a página do painel para quem não pode', async () => {
    vi.mocked(exigirPapelDaDiretoria).mockRejectedValue(RECUSA)
    await expect(PaginaDoPainel(busca())).rejects.toBe(RECUSA)
  })

  it('a entrada não pergunta quem pede: ela nunca leva sozinha ao painel', async () => {
    await PaginaDeEntrada(busca())
    expect(exigirPapelDaDiretoria).not.toHaveBeenCalled()
  })
})

describe('/painel/entrar', () => {
  it('mostra o título, o formulário e a volta ao site, sem a moldura do site', async () => {
    await abrir(await PaginaDeEntrada(busca()))
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Painel LIACUP')
    expect(screen.getByText('Acesso restrito à diretoria')).toBeVisible()
    expect(screen.getByRole('button', { name: 'Entrar no painel' })).toBeVisible()
    expect(screen.getByRole('link', { name: 'Voltar ao site' })).toHaveAttribute(
      'href',
      'https://liacup.com.br'
    )
    expect(screen.getByRole('link', { name: 'Esqueci minha senha' })).toHaveAttribute(
      'href',
      '/recuperar-senha'
    )
    expect(screen.getAllByRole('link')).toHaveLength(2)
    expect(screen.queryByRole('navigation')).toBeNull()
    expect(screen.queryByRole('contentinfo')).toBeNull()
  })

  it('na prévia, onde os dois lados são o mesmo endereço, a volta ao site leva à raiz dali', async () => {
    lado = 'junto'
    render(await PaginaDeEntrada(busca()))
    expect(screen.getByRole('link', { name: 'Voltar ao site' })).toHaveAttribute('href', '/')
  })

  it('se o envio não chega ao servidor, diz isso e leva o foco ao link que recarrega', () => {
    render(<FalhaDaEntrada />)
    expect(screen.getByRole('alert')).toHaveTextContent('Não foi possível entrar agora.')
    const link = screen.getByRole('link', { name: 'Entrar no painel' })
    expect(link).toHaveAttribute('href', '/entrar')
    expect(link).toHaveFocus()
  })
})

/* O aviso viaja no endereço, de uma lista fechada (D6). */
describe.each([
  ['/painel/entrar', PaginaDeEntrada, MENSAGENS_DA_RECUPERACAO.saiuMasOutros],
  ['/painel', PaginaDoPainel, MENSAGENS_DA_RECUPERACAO.trocouMasOutros],
])('o aviso dos outros aparelhos, em %s', (_, Pagina, frase) => {
  it('aparece com o valor da lista', async () => {
    render(await Pagina(busca({ aviso: 'outros-aparelhos' })))
    expect(screen.getByText(frase)).toHaveAttribute('role', 'alert')
  })

  it('sai do endereço ao ser mostrado, para não voltar ao recarregar', async () => {
    window.history.replaceState(null, '', '?aviso=outros-aparelhos')
    render(await Pagina(busca({ aviso: 'outros-aparelhos' })))
    await waitFor(() => expect(window.location.search).toBe(''))
    expect(screen.getByText(frase)).toBeVisible()
  })

  it.each([{}, { aviso: 'qualquer texto' }, { aviso: ['outros-aparelhos', 'x'] }])(
    'não aparece com %j, nem o texto do endereço',
    async (campos) => {
      render(await Pagina(busca(campos)))
      expect(document.body).not.toHaveTextContent(frase)
      expect(document.body).not.toHaveTextContent('qualquer texto')
    }
  )
})

describe('/painel/recuperar-senha', () => {
  it('mostra o título, o formulário e a volta para a entrada', async () => {
    render(await PaginaDoPedido())
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Recuperar a senha')
    expect(screen.getByRole('button', { name: 'Enviar o link' })).toBeVisible()
    expect(screen.getByRole('link', { name: 'Voltar para a entrada' })).toHaveAttribute(
      'href',
      '/entrar'
    )
  })

  it('se o envio não chega ao servidor, diz isso e leva o foco ao link que recarrega', () => {
    render(<FalhaDoPedido />)
    expect(screen.getByRole('alert')).toHaveTextContent(MENSAGENS_DA_RECUPERACAO.pedidoIndisponivel)
    const link = screen.getByRole('link', { name: 'Recuperar a senha' })
    expect(link).toHaveAttribute('href', '/recuperar-senha')
    expect(link).toHaveFocus()
  })

  /* A tela tem saída também sem internet (enderecos-do-painel, D7). */
  it('se o envio não chega ao servidor, há também a volta para a entrada, depois do que recarrega', () => {
    render(<FalhaDoPedido />)
    expect(links()).toEqual([
      'Recuperar a senha: /recuperar-senha',
      'Voltar para a entrada: /entrar',
    ])
  })
})

describe('/painel/nova-senha', () => {
  /* A tela tem saída em todo estado (painel-em-subdominio, D8). */
  const esperarAVolta = () =>
    expect(screen.getByRole('link', { name: 'Voltar para a entrada' })).toHaveAttribute(
      'href',
      '/entrar'
    )

  it.each(['sem-acesso', 'vencido'] as const)(
    'depois do envio, com %s, a volta continua',
    async (situacao) => {
      vi.mocked(trocarSenha).mockResolvedValue({ situacao, erro: null })
      render(await PaginaDaTroca(busca({ codigo: CODIGO })))
      await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Trocar a senha' })))
      expect(document.querySelector('form')).toBeNull()
      esperarAVolta()
    }
  )

  it('com um código, mostra o formulário', async () => {
    render(await PaginaDaTroca(busca({ codigo: CODIGO })))
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Criar uma senha nova')
    expect(document.querySelector('input[name="codigo"]')).toHaveValue(CODIGO)
    esperarAVolta()
    expect(document.body).not.toHaveTextContent(CODIGO)
  })

  it.each([{}, { codigo: '' }, { codigo: 'com espaço' }, { codigo: [CODIGO, CODIGO] }])(
    'com %j, mostra o link vencido e como pedir outro',
    async (campos) => {
      render(await PaginaDaTroca(busca(campos)))
      esperarAVolta()
      expect(screen.getByRole('alert')).toHaveTextContent(MENSAGENS_DA_RECUPERACAO.linkVencido)
      expect(screen.getByRole('link', { name: 'Pedir outro link' })).toBeVisible()
      expect(document.querySelector('form')).toBeNull()
    }
  )

  it('se o envio não chega ao servidor, o link que recarrega leva o código de volta', () => {
    render(<FalhaDaTroca />)
    expect(screen.getByRole('alert')).toHaveTextContent(MENSAGENS_DA_RECUPERACAO.trocaIndisponivel)
    const link = screen.getByRole('link', { name: 'Criar uma senha nova' })
    expect(link).toHaveAttribute('href', `/nova-senha?codigo=${CODIGO}`)
    expect(link).toHaveFocus()
    expect(screen.getByRole('link', { name: 'Pedir outro link' })).toBeVisible()
    esperarAVolta()
  })
})

describe('/painel', () => {
  it('mostra de quem é a conta e, no menu, o botão de sair, dentro de um formulário', async () => {
    render(await PaginaDoPainel(busca()))
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Painel LIACUP')
    expect(screen.getByText(/^Você entrou como/)).toHaveTextContent(`Você entrou como ${EMAIL}`)
    /* O jsdom esconde o menu, como o navegador no celular: telas-com-sessao.test.tsx o olha à vista. */
    const sair = screen.getByRole('button', { name: 'Sair', hidden: true })
    expect(sair).toHaveAttribute('type', 'submit')
    expect(sair.closest('form')).not.toBeNull()
  })
})

/*
 * OS LINKS DE CADA TELA, NOS DOIS LADOS (change enderecos-do-painel, D3): todos os endereços do painel,
 * sem o prefixo em painel.liacup.com.br, e com ele na prévia.
 */
describe.each([
  ['painel', '', 'https://liacup.com.br'],
  ['junto', '/painel', '/'],
] as const)('os links, com o lado %s', (qual, prefixo, site) => {
  const entrada = `Voltar para a entrada: ${prefixo}/entrar`
  const outro = `Pedir outro link: ${prefixo}/recuperar-senha`

  it.each<[string, () => ReactNode | Promise<ReactNode>, string[]]>([
    [
      'a entrada',
      () => PaginaDeEntrada(busca()),
      [`Esqueci minha senha: ${prefixo}/recuperar-senha`, `Voltar ao site: ${site}`],
    ],
    ['o pedido', () => PaginaDoPedido(), [entrada]],
    ['a troca', () => PaginaDaTroca(busca({ codigo: CODIGO })), [entrada]],
    ['a troca com o link vencido', () => PaginaDaTroca(busca()), [outro, entrada]],
    ['a falha da entrada', () => <FalhaDaEntrada />, [`Entrar no painel: ${prefixo}/entrar`]],
    [
      'a falha do pedido',
      () => <FalhaDoPedido />,
      [`Recuperar a senha: ${prefixo}/recuperar-senha`, entrada],
    ],
    [
      'a falha da troca',
      () => <FalhaDaTroca />,
      [`Criar uma senha nova: ${prefixo}/nova-senha?codigo=${CODIGO}`, outro, entrada],
    ],
  ])('%s', async (_, tela, esperados) => {
    lado = qual
    await abrir(await tela())
    expect(links()).toEqual(esperados)
    /* O fundo e o <main> são de cada tela, e não do layout (painel-de-noticias, D2). */
    expect(screen.getAllByRole('main')).toHaveLength(1)
    expect(screen.queryByRole('navigation')).toBeNull()
  })
})

describe('fora do buscador e do menu', () => {
  it('a moldura proíbe a indexação, e nenhuma das páginas a libera', () => {
    expect(metadadosDaMoldura.robots).toEqual({ index: false, follow: false })
    const todos = [metadadosDaEntrada, metadadosDoPedido, metadadosDaTroca, metadadosDoPainel]
    for (const metadados of todos) expect(Object.keys(metadados)).toEqual(['title'])
    expect(new Set(todos.map(({ title }) => title)).size).toBe(todos.length)
  })

  it('nenhum endereço do painel está na lista de páginas públicas', () => {
    expect(TODAS_AS_PAGINAS.length).toBeGreaterThan(0)
    expect(TODAS_AS_PAGINAS.filter(({ endereco }) => endereco.startsWith('/painel'))).toEqual([])
  })
})
