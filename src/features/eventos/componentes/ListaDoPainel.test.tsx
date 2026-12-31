/*
 * A LISTA DOS EVENTOS NO PAINEL (change painel-de-eventos, D5), em cada estado. O desenho e o comportamento das peças
 * comuns são conferidos também na lista das notícias.
 */
import { act, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { FiltroDaLista } from '@/lib/utils/busca-da-lista'
import { ladoDoEvento, quandoDoEvento } from '../regras'
import type { EventoDaLista, ListaDoPainel as Lista } from '../tipos'
import { ListaDoPainel } from './ListaDoPainel'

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
const nomes = () => acoes().flatMap((links) => links.map((a) => a.getAttribute('aria-label')))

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

describe('a ação de cada evento', () => {
  it('é uma só: "Editar" ou, no arquivado, "Abrir", com o desenho, a dica e o endereço', () => {
    mostrar(OS_TRES)
    expect(
      acoes().map((links) =>
        links.map((a) => [
          a.getAttribute('aria-label'),
          a.querySelector('svg')?.dataset['icone'],
          a.nextElementSibling?.textContent,
          a.getAttribute('href'),
        ])
      )
    ).toEqual([
      [['Editar: Evento 1, 5 de janeiro de 2028, 09h00', 'lapis', 'Editar', `/eventos/${id(1)}`]],
      [['Editar: Evento 2, 22 de agosto de 2027, 19h00', 'lapis', 'Editar', `/eventos/${id(2)}`]],
      [['Abrir: Evento 3, 21 de agosto de 2027, 19h00', 'olho', 'Abrir', `/eventos/${id(3)}`]],
    ])
    expect(within(screen.getByRole('table')).queryAllByRole('button')).toEqual([])
  })

  it('o mesmo encontro, repetido com o mesmo título, tem um nome para cada data e hora', () => {
    const titulo = 'Roda de conversa'
    mostrar(
      cheia([
        evento(1, '2027-09-20T22:00:00Z', { titulo }),
        evento(2, '2027-09-20T13:00:00Z', { titulo }),
        evento(3, '2027-09-19T03:00:00Z', { titulo }),
        evento(4, 'infinity', { titulo }),
      ])
    )
    expect(nomes()).toEqual([
      'Editar: Roda de conversa, 20 de setembro de 2027, 19h00',
      'Editar: Roda de conversa, 20 de setembro de 2027, 10h00',
      'Editar: Roda de conversa, 19 de setembro de 2027',
      'Editar: Roda de conversa',
    ])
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
