/* A LISTA DO PAINEL (changes painel-de-noticias, D6 e D7, e publicar-noticias, D7 e D8), em cada estado. */
import { readFileSync } from 'node:fs'
import { act, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { restaurarNoticia } from '../acoes-da-situacao'
import estilosDaTabela from '@/componentes/padroes/TabelaDoPainel.module.css'
import type { FiltroDaLista } from '@/lib/utils/busca-da-lista'
import type { ListaDoPainel as Lista, NoticiaDaLista } from '../tipos'
import { ListaDoPainel } from './ListaDoPainel'

vi.mock('../acoes-da-situacao', () => ({
  publicarNoticia: vi.fn(),
  tirarNoticiaDoAr: vi.fn(),
  arquivarNoticia: vi.fn(),
  restaurarNoticia: vi.fn(),
}))

const id = (n: number) => `0b9f6a52-7a0e-4c57-9f0e-${String(n).padStart(12, '0')}`
const noticia = (n: number, resto: Partial<NoticiaDaLista> = {}): NoticiaDaLista => ({
  id: id(n),
  titulo: `Notícia ${n}`,
  categoria: 'liga',
  fonte: null,
  temLink: false,
  situacao: 'rascunho',
  versao: `2031-06-${10 + n}T12:00:00+00:00`,
  ...resto,
})
const cheia = (itens: NoticiaDaLista[], total = itens.length): Lista => ({
  situacao: 'disponivel',
  itens,
  total,
})
const AS_TRES = cheia([
  noticia(1),
  noticia(2, {
    situacao: 'publicada',
    categoria: 'paliativos',
    fonte: 'Comunicação da UnB',
    temLink: true,
  }),
  noticia(3, { situacao: 'arquivada', categoria: null }),
])
const SEM_FILTRO: FiltroDaLista = { busca: '', situacao: null }
const naTela = (
  lista: Lista,
  aviso: Parameters<typeof ListaDoPainel>[0]['aviso'] = null,
  filtro = SEM_FILTRO
) => <ListaDoPainel lista={lista} filtro={filtro} lado="painel" aviso={aviso} />
const mostrar = (...o: Parameters<typeof naTela>) => render(naTela(...o))
const linhas = () => screen.getAllByRole('row').slice(1)
const celulas = (linha: HTMLElement | undefined) =>
  within(linha as HTMLElement)
    .getAllByRole('cell')
    .map((celula) => celula.textContent)

describe('a lista cheia', () => {
  it('diz os dados de cada notícia, com a situação escrita', () => {
    mostrar(AS_TRES)
    expect(screen.getAllByRole('columnheader').map((c) => c.textContent)).toEqual([
      'Título',
      'Categoria',
      'Fonte',
      'Link',
      'Situação',
    ])
    const [rascunho, publicada, arquivada] = linhas()
    const semLink = 'Sem link · card não clicável'
    expect(celulas(rascunho).slice(0, 5)).toEqual([
      'Notícia 1',
      'Notícias da liga',
      '',
      semLink,
      'Rascunho',
    ])
    expect(celulas(publicada).slice(0, 5)).toEqual([
      'Notícia 2',
      'Paliativos no geral',
      'Comunicação da UnB',
      'Com link',
      'Publicada',
    ])
    expect(celulas(arquivada).slice(0, 5)).toEqual(['Notícia 3', '', '', semLink, 'Arquivada'])
  })

  it('no cartão, cada valor traz o nome da coluna', () => {
    mostrar(AS_TRES)
    for (const linha of linhas())
      expect(
        within(linha)
          .getAllByRole('cell')
          .map((celula) => celula.getAttribute('data-rotulo'))
      ).toEqual([null, 'Categoria', 'Fonte', 'Link', 'Situação', null])
  })

  it('"Com link" nunca quebra de linha; "Sem link", mais comprido, pode quebrar', () => {
    mostrar(cheia([noticia(1, { temLink: true }), noticia(2, { temLink: false })]))
    const css = readFileSync('src/componentes/padroes/TabelaDoPainel.module.css', 'utf8')
    const semQuebra = [...css.matchAll(/([^{}]+)\{[^{}]*white-space: nowrap;/g)]
      .flatMap(([, seletor = '']) => [...seletor.matchAll(/\.([\w-]+)/g)])
      .map(([, nome = '']) => estilosDaTabela[nome])
    const quebra = (texto: string) => !semQuebra.includes(screen.getByText(texto).className)
    expect(quebra('Com link')).toBe(false)
    expect(quebra('Sem link · card não clicável')).toBe(true)
  })

  it('continua uma tabela para o leitor de tela quando o CSS a desenha em cartões', () => {
    mostrar(AS_TRES)
    const partes = document.querySelectorAll('table, thead, tbody, tr, th, td')
    expect(partes.length).toBeGreaterThan(20)
    for (const parte of partes) expect(parte).toHaveAttribute('role')
  })
})

describe('as ações de cada notícia', () => {
  const daLinha = (linha: HTMLElement | undefined) => [
    ...(linha as HTMLElement).querySelectorAll<HTMLElement>('a, button'),
  ]
  /* Por linha: o nome falado, o desenho e para onde vai. O botão de restaurar não vai a lugar nenhum. */
  const POR_SITUACAO = [
    [
      ['Editar: Notícia 1', 'lapis', `/noticias/${id(1)}`],
      ['Publicar: Notícia 1', 'publicar', `/noticias/${id(1)}/publicar`],
      ['Arquivar: Notícia 1', 'arquivar', `/noticias/${id(1)}/arquivar`],
    ],
    [
      ['Editar: Notícia 2', 'lapis', `/noticias/${id(2)}`],
      ['Tirar do ar: Notícia 2', 'tirar-do-ar', `/noticias/${id(2)}/tirar-do-ar`],
      ['Arquivar: Notícia 2', 'arquivar', `/noticias/${id(2)}/arquivar`],
    ],
    [
      ['Abrir: Notícia 3', 'olho', `/noticias/${id(3)}`],
      ['Restaurar: Notícia 3', 'restaurar', null],
    ],
  ]

  it('são só as que valem para a situação, e o nome de cada uma diz a ação e o título', () => {
    mostrar(AS_TRES)
    const lidas = linhas().map((linha) =>
      daLinha(linha).map((acao) => [
        acao.getAttribute('aria-label'),
        acao.querySelector('svg')?.dataset['icone'],
        acao.getAttribute('href'),
      ])
    )
    expect(lidas).toEqual(POR_SITUACAO)
  })

  it('nenhum nome se repete em duas notícias, e nenhum ícone fica sem nome', () => {
    mostrar(cheia([noticia(1), noticia(2), noticia(4, { situacao: 'arquivada' }), noticia(5)]))
    const nomes = linhas()
      .flatMap(daLinha)
      .map((acao) => acao.getAttribute('aria-label') ?? '')
    expect(nomes).toHaveLength(11)
    for (const nome of nomes) expect(nome).toMatch(/^.+: Notícia \d$/)
    expect(new Set(nomes).size).toBe(nomes.length)
  })

  it('a dica diz o começo do nome falado, e é a irmã do controle: é assim que o CSS a mostra com o foco', () => {
    mostrar(AS_TRES)
    const acoes = linhas().flatMap(daLinha)
    expect(acoes).toHaveLength(8)
    for (const acao of acoes) {
      const dica = acao.nextElementSibling?.textContent
      expect(dica).toBeTruthy()
      expect(acao.getAttribute('aria-label')).toMatch(new RegExp(`^${dica}: `))
      expect(acao).not.toHaveAttribute('title')
    }
  })

  it('embaixo dos ícones fica reservada a linha da dica, do tamanho dela', () => {
    const ler = (arquivo: string) =>
      readFileSync(`src/${arquivo}.module.css`, 'utf8').replace(/\s+/g, ' ')
    const dica = ler('componentes/ui/Dica')
    const grupo = ler('componentes/padroes/AcoesDaLinha')
    const vao = 'var(--focus-ring-offset) + var(--focus-ring-width) + var(--space-1)'
    expect(dica).toMatch(/\.dica \{[^}]*top: 100%;[^}]*\}/)
    expect(dica).toContain(`padding-top: calc(${vao});`)
    expect(dica).toMatch(/\.balao \{[^}]*padding: var\(--space-1\) var\(--space-2\);/)
    expect(grupo).toContain(
      `padding-bottom: calc( ${vao} + var(--font-size-rotulo) * var(--line-height-controle) + var(--space-1) * 2 );`
    )
  })

  it('restaurar é um formulário na própria linha, com o identificador e a versão dela, e mais nada', () => {
    mostrar(AS_TRES)
    const formulario = screen.getByRole('button', { name: 'Restaurar: Notícia 3' }).closest('form')!
    expect([...new FormData(formulario)]).toEqual([
      ['id', id(3)],
      ['versao', '2031-06-13T12:00:00+00:00'],
    ])
  })

  it('sem internet ao restaurar: o aviso toma o lugar do outro, em cima da lista, e a tela vai até ele', async () => {
    const rolar = (Element.prototype.scrollIntoView = vi.fn())
    vi.mocked(restaurarNoticia).mockRejectedValue(new TypeError('Failed to fetch'))
    mostrar(AS_TRES, { nome: 'arquivada', chave: 'antes de restaurar' })
    expect(screen.getByRole('alert')).toHaveTextContent('Notícia arquivada.')
    await act(async () => screen.getByRole('button', { name: 'Restaurar: Notícia 3' }).click())
    expect(screen.getByRole('alert')).toHaveTextContent(
      /^Não recebemos a confirmação\. Confira a situação da notícia antes de tentar de novo\.$/
    )
    expect(rolar).toHaveBeenCalledTimes(1)
    const ordem = screen.getByRole('alert').compareDocumentPosition(screen.getByRole('table'))
    expect(ordem & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it('na prévia, leva aos endereços com o prefixo', () => {
    render(<ListaDoPainel lista={AS_TRES} filtro={SEM_FILTRO} lado="junto" aviso={null} />)
    expect(daLinha(linhas()[0]).map((a) => a.getAttribute('href'))).toEqual(
      ['', '/publicar', '/arquivar'].map((fim) => `/painel/noticias/${id(1)}${fim}`)
    )
  })
})

describe('a busca e o filtro', () => {
  const busca = () => screen.getByRole<HTMLFormElement>('search')
  const COM_FILTRO: FiltroDaLista = { busca: 'a & b', situacao: 'rascunho' }

  it('é um formulário comum, por GET, para a lista: funciona sem JavaScript', () => {
    mostrar(AS_TRES, null, COM_FILTRO)
    expect(busca()).toHaveAttribute('method', 'get')
    expect(busca()).toHaveAttribute('action', '/noticias')
    expect([...new FormData(busca())]).toEqual([
      ['busca', 'a & b'],
      ['situacao', 'rascunho'],
    ])
    expect(screen.getByRole('button', { name: 'Buscar' })).toHaveAttribute('type', 'submit')
  })

  it('os campos têm nome, sem ajuda nem descrição apontando para o vazio, e "Todas" é a primeira', () => {
    mostrar(AS_TRES)
    const campo = screen.getByLabelText('Buscar pelo título')
    expect(campo).not.toHaveAttribute('aria-describedby')
    expect(busca()).not.toHaveTextContent(/nome de pessoa/i)
    expect(campo).toHaveAttribute('placeholder', 'Buscar…')
    expect(campo).toHaveAttribute('maxlength', '60')
    const situacao = screen.getByLabelText<HTMLSelectElement>('Situação')
    expect([...situacao.options].map(({ value, text }) => [value, text])).toEqual([
      ['', 'Todas'],
      ['rascunho', 'Rascunho'],
      ['publicada', 'Publicada'],
      ['arquivada', 'Arquivada'],
    ])
    expect(situacao).toHaveDisplayValue('Todas')
  })

  it('sem recarregar a página, os campos acompanham o que a lista mostra', () => {
    const { rerender } = mostrar(AS_TRES, null, COM_FILTRO)
    rerender(naTela(AS_TRES))
    expect([...new FormData(busca())]).toEqual([
      ['busca', ''],
      ['situacao', ''],
    ])
  })

  it.each([
    ['a busca', { busca: 'xyz', situacao: null }],
    ['o filtro', { busca: '', situacao: 'arquivada' }],
  ] as const)('sem nada para %s: diz isso, oferece ver todas, e os campos ficam', (_, filtro) => {
    mostrar(cheia([]), null, filtro)
    expect(screen.getByRole('status')).toHaveTextContent(
      'Nenhuma notícia encontrada.Mude o texto ou a situação, ou veja todas.'
    )
    expect(document.body).not.toHaveTextContent('Nenhuma notícia ainda.')
    expect(screen.getByRole('link', { name: 'Ver todas as notícias' })).toHaveAttribute(
      'href',
      '/noticias'
    )
    expect(new FormData(busca()).get('busca')).toBe(filtro.busca)
  })

  it('com o banco fora, "Tentar de novo" repete a mesma busca', () => {
    mostrar({ situacao: 'indisponivel' }, null, COM_FILTRO)
    expect(screen.getByRole('link', { name: 'Tentar de novo' })).toHaveAttribute(
      'href',
      '/noticias?busca=a+%26+b&situacao=rascunho'
    )
    expect(document.body).not.toHaveTextContent('Nenhuma notícia')
    expect(new FormData(busca()).get('busca')).toBe('a & b')
  })
})

describe('sem a lista', () => {
  it('vazia: diz que não há nenhuma, e não que falhou', () => {
    mostrar(cheia([]))
    expect(screen.getByRole('status')).toHaveTextContent('Nenhuma notícia ainda.')
    expect(screen.queryByRole('table')).toBeNull()
    expect(screen.queryByRole('link', { name: 'Tentar de novo' })).toBeNull()
    expect(screen.queryByRole('search'), 'não há o que buscar').toBeNull()
  })

  it('indisponível: diz que não carregou, oferece tentar de novo, e não diz que não há notícias', () => {
    mostrar({ situacao: 'indisponivel' })
    expect(screen.getByRole('status')).toHaveTextContent(
      'Não conseguimos carregar as notícias agora.Tente de novo em alguns minutos.'
    )
    expect(screen.getByRole('link', { name: 'Tentar de novo' })).toHaveAttribute(
      'href',
      '/noticias'
    )
    expect(document.body).not.toHaveTextContent('Nenhuma notícia')
  })
})

describe('o aviso de depois de uma ação', () => {
  beforeEach(() => void vi.useFakeTimers())
  afterEach(() => {
    vi.useRealTimers()
    window.history.replaceState(null, '', '/')
  })

  it.each([
    ['rascunho-salvo', 'Rascunho salvo.'],
    ['alteracoes-salvas', 'Alterações salvas.'],
    ['publicada', 'Notícia publicada. Confira no site, recarregando a página.'],
    [
      'mudou-antes',
      'Esta notícia mudou depois que você a abriu, e este pedido não fez nada. Confira a situação dela antes de tentar de novo.',
    ],
  ] as const)('%s: é anunciado, sai do endereço e não volta', (nome, frase) => {
    window.history.replaceState(null, '', `/noticias?aviso=${nome}`)
    const aviso = { nome, chave: `chave-${nome}` }
    const { unmount } = mostrar(AS_TRES, aviso)
    act(() => void vi.runAllTimers())
    expect(screen.getByRole('alert')).toHaveTextContent(frase)
    expect(window.location.search).toBe('')
    unmount()
    mostrar(AS_TRES, aviso)
    expect(screen.queryByRole('alert')).toBeNull()
  })

  it('duas ações seguidas com a mesma frase: a segunda é um aviso novo, e o leitor de tela o ouve', () => {
    const { rerender } = mostrar(AS_TRES, { nome: 'restaurada', chave: 'primeira' })
    const primeiro = screen.getByRole('alert')
    rerender(naTela(AS_TRES, { nome: 'restaurada', chave: 'segunda' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Notícia restaurada como rascunho.')
    expect(screen.getByRole('alert')).not.toBe(primeiro)
  })

  /* Restaurar volta a esta mesma tela, e a linha da notícia muda: o botão usado some com o foco dentro. */
  it('depois de restaurar, o foco vai ao aviso, e não ao começo da página', () => {
    const arquivada = cheia([noticia(1, { situacao: 'arquivada' })])
    const { rerender } = mostrar(arquivada)
    const botao = screen.getByRole('button', { name: /^Restaurar/ })
    botao.focus()
    rerender(naTela(cheia([noticia(1)]), { nome: 'restaurada', chave: 'foco' }))
    expect(botao).not.toBeInTheDocument()
    expect(document.activeElement).toHaveTextContent(/^Notícia restaurada como rascunho\.$/)
    expect(document.activeElement).toHaveAttribute('tabindex', '-1')
  })

  it('o foco que está em algum lugar da tela não sai de lá', () => {
    const { rerender } = mostrar(AS_TRES)
    const campo = screen.getByLabelText('Buscar pelo título')
    campo.focus()
    rerender(naTela(AS_TRES, { nome: 'restaurada', chave: 'foco-no-campo' }))
    expect(screen.getByRole('alert')).toBeInTheDocument()
    expect(campo).toHaveFocus()
  })
})
