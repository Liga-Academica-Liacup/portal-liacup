/*
 * A LISTA DOS EVENTOS NO PAINEL (change painel-de-eventos, D5), em cada estado. O desenho e o comportamento das peças
 * comuns são conferidos também na lista das notícias.
 */
import { readFileSync } from 'node:fs'
import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { FiltroDaLista } from '@/lib/utils/busca-da-lista'
import { restaurarEvento } from '../acoes-da-situacao'
import { ladoDoEvento, quandoDoEvento } from '../regras'
import type { EventoDaLista, ListaDoPainel as Lista } from '../tipos'
import { ListaDoPainel } from './ListaDoPainel'

vi.mock('../acoes-da-situacao', () => ({
  publicarEvento: vi.fn(),
  tirarEventoDoAr: vi.fn(),
  arquivarEvento: vi.fn(),
  restaurarEvento: vi.fn(),
}))

const id = (n: number) => `0b9f6a52-7a0e-4c57-9f0e-${String(n).padStart(12, '0')}`
/* 23h00 de 22 de agosto de 2027 em Brasília: em UTC, já é o dia 23. */
const AGORA = new Date('2027-08-23T02:00:00Z')
const evento = (n: number, data: string, resto: Partial<EventoDaLista> = {}): EventoDaLista => ({
  id: id(n),
  titulo: `Evento ${n}`,
  lado: ladoDoEvento(data, AGORA),
  quando: quandoDoEvento(data, AGORA),
  local: null,
  situacao: 'rascunho',
  versao: '2027-08-01T12:00:00+00:00',
  ...resto,
})
const cheia = (itens: EventoDaLista[], total = itens.length): Lista => ({
  situacao: 'disponivel',
  itens,
  total,
})
const OS_TRES = cheia([
  evento(1, '2028-01-05T12:00:00Z', { local: 'Auditório' }),
  evento(2, '2027-08-22T22:00:00Z', { situacao: 'publicada' }),
  evento(3, '2027-08-21T22:00:00Z', { situacao: 'arquivada' }),
])
const SEM_FILTRO: FiltroDaLista = { busca: '', situacao: null }
const mostrar = (
  lista: Lista,
  aviso: Parameters<typeof ListaDoPainel>[0]['aviso'] = null,
  filtro = SEM_FILTRO,
  lado: 'painel' | 'junto' = 'painel'
) => render(<ListaDoPainel lista={lista} filtro={filtro} lado={lado} aviso={aviso} />)
const linhas = () => screen.getAllByRole('row').slice(1)
const acoes = () => linhas().map((linha) => within(linha).getAllByRole('link'))
/** Os nomes falados de todos os ícones da lista, links e botões. */
const nomes = () =>
  linhas().flatMap((linha) =>
    [...linha.querySelectorAll('a, button')].map((acao) => acao.getAttribute('aria-label'))
  )

describe('a lista cheia', () => {
  it('diz os dados de cada evento, com a situação escrita, e o de hoje às 19h00 ainda é "Próximos" às 23h00', () => {
    mostrar(OS_TRES)
    expect(screen.getAllByRole('columnheader').map((c) => c.textContent)).toEqual([
      'Evento',
      'Quando',
      'Data',
      'Local',
      'Situação',
    ])
    const lidas = linhas().map((linha) =>
      within(linha)
        .getAllByRole('cell')
        .slice(0, 5)
        .map((celula) => celula.textContent)
    )
    expect(lidas).toEqual([
      ['Evento 1', 'Próximos', '05/Jan/20285 de janeiro de 2028', 'Auditório', 'Rascunho'],
      ['Evento 2', 'Próximos', '22/Ago22 de agosto de 2027', '', 'Publicado'],
      ['Evento 3', 'Anteriores', '21/Ago21 de agosto de 2027', '', 'Arquivado'],
    ])
  })

  it('o leitor de tela ouve a data por extenso, com o ano, e não "22/Ago"', () => {
    mostrar(OS_TRES)
    const datas = [...document.querySelectorAll('time')]
    expect(datas.map((data) => data.dateTime)).toEqual(['2028-01-05', '2027-08-22', '2027-08-21'])
    for (const data of datas) {
      expect(data.querySelector('[aria-hidden="true"]')?.textContent).toMatch(/^\d\d\/[A-Z]/)
      expect(data.querySelector('span:not([aria-hidden])')?.textContent).toMatch(/ de \d{4}$/)
    }
  })

  it('no cartão, cada valor traz o nome da coluna', () => {
    mostrar(OS_TRES)
    for (const linha of linhas())
      expect(
        within(linha)
          .getAllByRole('cell')
          .map((celula) => celula.getAttribute('data-rotulo'))
      ).toEqual([null, 'Quando', 'Data', 'Local', 'Situação', null])
  })
})

/* O CSS não roda no jsdom: a regra se confere no texto, e a rolagem, no navegador. */
describe('o local com uma palavra maior que a coluna', () => {
  it.each([
    ['de 200 letras sem espaço', 'L'.repeat(200), true],
    ['de 16, depois de palavras comuns', `Sala ${'L'.repeat(16)}`, true],
    ['de 15, a maior que cabe', 'L'.repeat(15), false],
    ['comum, com muitas palavras', 'Auditório da Faculdade de Ciências da Saúde, bloco B', false],
    ['vazio', null, false],
  ])('%s: só quebra a palavra onde precisa', (_, local, quebra) => {
    mostrar(cheia([evento(1, '2027-09-20T22:00:00Z', { local })]))
    const celula = linhas()[0]!.querySelector('[data-rotulo="Local"]')!
    expect(celula.className.includes('palavraComprida')).toBe(quebra)
    expect(celula.textContent).toBe(local ?? '')
  })

  it('a palavra quebra dentro da coluna, e nenhuma outra célula muda', () => {
    const css = readFileSync('src/componentes/padroes/TabelaDoPainel.module.css', 'utf8')
    expect(css).toMatch(/\.palavraComprida \{\s*overflow-wrap: anywhere;\s*\}/)
  })
})

describe('as ações de cada evento', () => {
  it('são só as da situação dele, com o desenho, a dica e o destino', () => {
    mostrar(OS_TRES)
    const lidas = linhas().map((linha) =>
      [...linha.querySelectorAll('a, button')].map((acao) => [
        acao.getAttribute('aria-label'),
        acao.querySelector('svg')?.dataset['icone'],
        acao.nextElementSibling?.textContent,
        acao.getAttribute('href'),
      ])
    )
    const [um, dois, tres] = [
      'Evento 1, 5 de janeiro de 2028, 09h00',
      'Evento 2, 22 de agosto de 2027, 19h00',
      'Evento 3, 21 de agosto de 2027, 19h00',
    ]
    expect(lidas).toEqual([
      [
        [`Editar: ${um}`, 'lapis', 'Editar', `/eventos/${id(1)}`],
        [`Publicar: ${um}`, 'publicar', 'Publicar', `/eventos/${id(1)}/publicar`],
        [`Arquivar: ${um}`, 'arquivar', 'Arquivar', `/eventos/${id(1)}/arquivar`],
      ],
      [
        [`Editar: ${dois}`, 'lapis', 'Editar', `/eventos/${id(2)}`],
        [`Tirar do ar: ${dois}`, 'tirar-do-ar', 'Tirar do ar', `/eventos/${id(2)}/tirar-do-ar`],
        [`Arquivar: ${dois}`, 'arquivar', 'Arquivar', `/eventos/${id(2)}/arquivar`],
      ],
      [
        [`Abrir: ${tres}`, 'olho', 'Abrir', `/eventos/${id(3)}`],
        [`Restaurar: ${tres}`, 'restaurar', 'Restaurar', null],
      ],
    ])
  })

  it('"Restaurar" leva o identificador e a versão que a lista mostrou, e sem resposta a lista avisa', async () => {
    Element.prototype.scrollIntoView = vi.fn()
    vi.mocked(restaurarEvento).mockRejectedValue(new TypeError('Failed to fetch'))
    mostrar(OS_TRES)
    const botao = screen.getByRole('button', { name: /^Restaurar/ })
    await act(async () => void fireEvent.click(botao))
    expect([...vi.mocked(restaurarEvento).mock.calls[0]![0]]).toEqual([
      ['id', id(3)],
      ['versao', '2027-08-01T12:00:00+00:00'],
    ])
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Não recebemos a confirmação. Confira a situação do evento antes de tentar de novo.'
    )
  })

  it('o mesmo encontro, repetido com o mesmo título, tem um nome para cada data e hora', () => {
    const titulo = 'Roda de conversa'
    mostrar(
      cheia([
        evento(1, '2027-09-20T22:00:00Z', { titulo }),
        evento(2, '2027-09-20T13:00:00Z', { titulo }),
        evento(3, '2027-09-19T03:00:00Z', { titulo }),
        evento(4, 'infinity', { titulo }),
        evento(5, '2026-09-20T22:00:00Z', { titulo, situacao: 'arquivada' }),
        evento(6, '2026-09-20T13:00:00Z', { titulo, situacao: 'arquivada' }),
      ])
    )
    expect(nomes().filter((nome) => nome?.startsWith('Editar'))).toEqual([
      'Editar: Roda de conversa, 20 de setembro de 2027, 19h00',
      'Editar: Roda de conversa, 20 de setembro de 2027, 10h00',
      'Editar: Roda de conversa, 19 de setembro de 2027',
      'Editar: Roda de conversa',
    ])
    expect(nomes()).toHaveLength(16)
    expect(new Set(nomes()).size).toBe(16)
  })

  it('na prévia, leva ao endereço com o prefixo', () => {
    mostrar(OS_TRES, null, SEM_FILTRO, 'junto')
    expect(acoes()[0]?.[0]).toHaveAttribute('href', `/painel/eventos/${id(1)}`)
    expect(screen.getByRole('search')).toHaveAttribute('action', '/painel/eventos')
  })
})

describe('a busca e o filtro', () => {
  it('é um formulário comum, por GET, com as situações no gênero dos eventos e o que foi pedido nos campos', () => {
    mostrar(OS_TRES, null, { busca: 'a & b', situacao: 'rascunho' })
    const busca = screen.getByRole<HTMLFormElement>('search')
    expect(busca).toHaveAttribute('method', 'get')
    expect(busca).toHaveAttribute('action', '/eventos')
    expect([...new FormData(busca)]).toEqual([
      ['busca', 'a & b'],
      ['situacao', 'rascunho'],
    ])
    expect(screen.getByLabelText('Buscar pelo título')).toHaveAttribute('maxlength', '60')
    const situacao = screen.getByLabelText<HTMLSelectElement>('Situação')
    expect([...situacao.options].map(({ text }) => text)).toEqual([
      'Todas',
      'Rascunho',
      'Publicado',
      'Arquivado',
    ])
  })

  it.each([
    ['a busca', { busca: 'xyz', situacao: null }],
    ['o filtro', { busca: '', situacao: 'arquivada' }],
  ] as const)('sem nada para %s: diz isso, e não que não há eventos', (_, filtro) => {
    mostrar(cheia([]), null, filtro)
    expect(screen.getByRole('status')).toHaveTextContent(
      'Nenhum evento encontrado.Mude o texto ou a situação, ou veja todos.'
    )
    expect(document.body).not.toHaveTextContent('Nenhum evento ainda.')
    expect(screen.getByRole('link', { name: 'Ver todos os eventos' })).toHaveAttribute(
      'href',
      '/eventos'
    )
    expect(screen.getByLabelText('Buscar pelo título')).toHaveValue(filtro.busca)
  })
})

describe('sem a lista', () => {
  it('vazia: diz que não há nenhum, e não há o que buscar', () => {
    mostrar(cheia([]))
    expect(screen.getByRole('status')).toHaveTextContent('Nenhum evento ainda.')
    expect(screen.queryByRole('table')).toBeNull()
    expect(screen.queryByRole('search')).toBeNull()
    expect(screen.queryByRole('link', { name: 'Tentar de novo' })).toBeNull()
  })

  it.each([
    [SEM_FILTRO, '/eventos'],
    [{ busca: 'cine', situacao: 'rascunho' }, '/eventos?busca=cine&situacao=rascunho'],
  ] as const)('com o banco fora: tenta de novo no mesmo lugar, e nunca diz "nenhum"', (f, href) => {
    mostrar({ situacao: 'indisponivel' }, null, f)
    expect(screen.getByRole('status')).toHaveTextContent(
      'Não conseguimos carregar os eventos agora.Tente de novo em alguns minutos.'
    )
    expect(screen.getByRole('link', { name: 'Tentar de novo' })).toHaveAttribute('href', href)
    expect(document.body).not.toHaveTextContent(/nenhum evento/i)
  })
})

describe('o aviso de depois de salvar', () => {
  beforeEach(() => void vi.useFakeTimers())
  afterEach(() => {
    vi.useRealTimers()
    window.history.replaceState(null, '', '/')
  })

  it.each([
    ['rascunho-salvo', 'Rascunho salvo.'],
    ['alteracoes-salvas', 'Alterações salvas.'],
  ] as const)('%s: é anunciado, e sai do endereço', (nome, frase) => {
    window.history.replaceState(null, '', `/eventos?aviso=${nome}`)
    mostrar(OS_TRES, { nome, chave: `eventos-${nome}` })
    act(() => void vi.runAllTimers())
    expect(screen.getByRole('alert')).toHaveTextContent(frase)
    expect(window.location.search).toBe('')
  })
})
