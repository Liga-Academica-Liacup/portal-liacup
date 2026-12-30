/*
 * O FORMULÁRIO DA NOTÍCIA (change painel-de-noticias, D7), com as ações trocadas por falsas: o que elas
 * fazem está em ../acoes.test.ts. Sem JavaScript, o que vale é o HTML do servidor.
 */
import { act, fireEvent, render, screen } from '@testing-library/react'
import { redirect } from 'next/navigation'
import { Component, type ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { criarNoticia, salvarNoticia } from '../acoes'
import { AVISOS_DO_FORMULARIO } from '../conteudo'
import { OPCOES_DE_CATEGORIA } from '../opcoes-de-categoria'
import { estadoDaEdicao, estadoDaNoticiaNova } from '../regras'
import { CAMPOS_DO_FORMULARIO, type AvisoDoFormulario, type EstadoDoFormulario } from '../tipos'
import { FormularioDaNoticia } from './FormularioDaNoticia'

vi.mock('../acoes', () => ({ criarNoticia: vi.fn(), salvarNoticia: vi.fn() }))

const ID = '0b9f6a52-7a0e-4c57-9f0e-1d2c3b4a5f60'
const VERSAO = '2031-06-10T12:00:00.123456+00:00'
const SALVOS = {
  titulo: 'O título salvo',
  categoria: 'paliativos',
  resumo: 'O resumo salvo',
  data_noticia: '2031-06-10',
  fonte: 'Um setor',
  link_externo: 'https://example.com/',
}
const nova = estadoDaNoticiaNova('2026-12-29')
const daEdicao = (situacao: 'rascunho' | 'publicada') =>
  estadoDaEdicao({ id: ID, valores: SALVOS, situacao, versao: VERSAO })

const abrirNova = () =>
  render(<FormularioDaNoticia estadoInicial={nova} categorias={OPCOES_DE_CATEGORIA} />)
const abrirEdicao = (situacao: 'rascunho' | 'publicada' = 'rascunho') =>
  render(
    <FormularioDaNoticia
      estadoInicial={daEdicao(situacao)}
      categorias={OPCOES_DE_CATEGORIA}
      noticia={{ id: ID, situacao }}
    />
  )
const campo = (nome: string) => document.querySelector<HTMLInputElement>(`[name="${nome}"]`)!
const valores = () =>
  Object.fromEntries(Object.keys(SALVOS).map((nome) => [nome, campo(nome).value]))
const digitar = (oQue: Partial<typeof SALVOS>) => {
  for (const [nome, value] of Object.entries(oQue))
    fireEvent.change(campo(nome), { target: { value } })
}
const salvar = () =>
  act(async () => void fireEvent.click(screen.getByRole('button', { name: 'Salvar' })))
/** A ação devolve o que foi digitado, como a de verdade. */
const responder = (
  acao: typeof criarNoticia,
  aviso: AvisoDoFormulario,
  erros: Partial<EstadoDoFormulario['erros']> = {}
) =>
  vi.mocked(acao).mockImplementation(async (_, formulario) => ({
    valores: Object.fromEntries(
      Object.keys(SALVOS).map((nome) => [nome, String(formulario.get(nome))])
    ) as typeof SALVOS,
    versao: String(formulario.get('versao') ?? ''),
    erros: { ...nova.erros, ...erros },
    aviso,
  }))

beforeEach(() => {
  vi.mocked(criarNoticia).mockReset()
  vi.mocked(salvarNoticia).mockReset()
})

describe('o que o formulário mostra', () => {
  it('novo: os seis campos, na ordem da tela, com o que é opcional no rótulo, a data de hoje e o que acontece ao salvar', () => {
    abrirNova()
    for (const [rotulo, nome] of [
      ['Título', 'titulo'],
      ['Categoria', 'categoria'],
      ['Resumo', 'resumo'],
      ['Fonte (opcional)', 'fonte'],
      ['Data', 'data_noticia'],
      ['Link de redirecionamento (URL) (opcional)', 'link_externo'],
    ] as const)
      expect(screen.getByLabelText(rotulo)).toHaveAttribute('name', nome)
    const naTela = [...document.querySelectorAll('input, select, textarea')]
    expect(naTela.map((c) => c.getAttribute('name'))).toEqual(CAMPOS_DO_FORMULARIO)
    expect(campo('categoria')).toHaveDisplayValue('Escolha')
    expect(valores()).toEqual({ ...nova.valores, data_noticia: '2026-12-29' })
    expect(screen.getByRole('heading')).toHaveTextContent('Criando um novo item')
    expect(document.body).toHaveTextContent('a notícia fica como rascunho')
    expect(document.querySelectorAll('input[type="hidden"]')).toHaveLength(0)
    expect(screen.getByRole('link', { name: 'Cancelar' })).toHaveAttribute('href', '/noticias')
  })

  it('a edição: os valores salvos, com o identificador e a versão escondidos', () => {
    abrirEdicao()
    expect(valores()).toEqual(SALVOS)
    expect(campo('id')).toHaveValue(ID)
    expect(campo('versao')).toHaveValue(VERSAO)
    expect(screen.getByRole('heading')).toHaveTextContent('Editando um item existente')
  })

  it('a publicada diz que está no site, e a que é rascunho, não', () => {
    const { unmount } = abrirEdicao('publicada')
    expect(document.body).toHaveTextContent('Esta notícia está no site.')
    expect(document.body).not.toHaveTextContent('fica como rascunho')
    unmount()
    abrirEdicao('rascunho')
    expect(document.body).toHaveTextContent('fica como rascunho')
    expect(document.body).not.toHaveTextContent('está no site')
  })

  it('a fonte traz o aviso ligado ao campo, antes de a pessoa digitar', () => {
    abrirNova()
    expect(screen.getByLabelText('Fonte (opcional)')).toHaveAccessibleDescription(
      'Setor ou veículo, como Comunicação da UnB. Nunca o nome de uma pessoa.'
    )
  })

  it('os quatro obrigatórios chegam ao leitor de tela', () => {
    abrirNova()
    const obrigatorios = [...document.querySelectorAll('[aria-required="true"]')]
    expect(obrigatorios.map((c) => c.getAttribute('name'))).toEqual([
      'titulo',
      'categoria',
      'resumo',
      'data_noticia',
    ])
  })
})

describe('quando não salva', () => {
  const DIGITADO = {
    ...SALVOS,
    titulo: 'Digitei',
    categoria: 'liga',
    resumo: 'Isto',
    fonte: 'Setor',
  }

  it('com erro: cada campo diz o seu, o foco vai ao primeiro errado, e o digitado fica', async () => {
    responder(criarNoticia, 'invalida', { resumo: 'Campo obrigatório.', fonte: 'Use até 120.' })
    abrirNova()
    digitar(DIGITADO)
    await salvar()
    expect(valores()).toEqual(DIGITADO)
    expect(campo('resumo')).toHaveFocus()
    expect(campo('resumo')).toBeInvalid()
    expect(campo('resumo')).toHaveAccessibleDescription(/Campo obrigatório\./)
    expect(campo('fonte')).toBeInvalid()
    expect(campo('titulo')).toBeValid()
    expect(document.body).toHaveTextContent(AVISOS_DO_FORMULARIO.invalida)
  })

  it('no conflito: o digitado fica, há o link para a versão salva, e a versão é a que se abriu', async () => {
    responder(salvarNoticia, 'conflito')
    abrirEdicao()
    digitar(DIGITADO)
    await salvar()
    expect(valores()).toEqual(DIGITADO)
    expect(campo('versao')).toHaveValue(VERSAO)
    expect(screen.getByRole('alert')).toHaveTextContent(AVISOS_DO_FORMULARIO.conflito)
    expect(screen.getByRole('link', { name: 'Abrir a versão salva' })).toHaveAttribute(
      'href',
      `/noticias/${ID}`
    )
    await salvar()
    expect(vi.mocked(salvarNoticia).mock.calls.map(([, f]) => f.get('versao'))).toEqual([
      VERSAO,
      VERSAO,
    ])
  })

  it('com o banco fora: diz isso, sem o link da versão salva, e o digitado fica', async () => {
    responder(salvarNoticia, 'indisponivel')
    abrirEdicao()
    digitar(DIGITADO)
    await salvar()
    expect(valores()).toEqual(DIGITADO)
    expect(screen.getByRole('alert')).toHaveTextContent(AVISOS_DO_FORMULARIO.indisponivel)
    expect(screen.queryByRole('link', { name: 'Abrir a versão salva' })).toBeNull()
  })

  it.each([
    ['ao criar, manda olhar a lista', criarNoticia, abrirNova, 'sem-confirmacao'],
    ['ao editar, manda tentar de novo', salvarNoticia, abrirEdicao, 'indisponivel'],
  ] as const)('a resposta que não chega, %s, e o digitado fica', async (_, acao, abrir, aviso) => {
    vi.mocked(acao).mockRejectedValue(new TypeError('Failed to fetch'))
    abrir()
    digitar(DIGITADO)
    await salvar()
    expect(valores()).toEqual(DIGITADO)
    expect(screen.getByRole('alert')).toHaveTextContent(AVISOS_DO_FORMULARIO[aviso])
  })
})

/* Sem JavaScript, a página roda de novo depois do envio, e lê a versão que a outra pessoa salvou. */
it('a versão escondida é a do estado, e não a da notícia que a página acabou de reler', () => {
  const { rerender } = abrirEdicao()
  rerender(
    <FormularioDaNoticia
      estadoInicial={{ ...daEdicao('rascunho'), versao: '2031-06-11T09:00:00+00:00' }}
      categorias={OPCOES_DE_CATEGORIA}
      noticia={{ id: ID, situacao: 'rascunho' }}
    />
  )
  expect(campo('versao')).toHaveValue(VERSAO)
})

describe('durante o envio', () => {
  it('o botão diz "Salvando", o foco fica nele, e o segundo envio é barrado', async () => {
    const { promise, resolve: terminar } = Promise.withResolvers<EstadoDoFormulario>()
    vi.mocked(criarNoticia).mockReturnValue(promise)
    abrirNova()
    screen.getByRole('button', { name: 'Salvar' }).focus()
    await salvar()
    const botao = screen.getByRole('button', { name: 'Salvando' })
    expect(botao).toHaveAttribute('aria-disabled', 'true')
    expect(botao).toHaveFocus()
    expect(screen.getByRole('status')).toHaveTextContent('Salvando')
    await act(async () => void fireEvent.click(botao))
    expect(criarNoticia).toHaveBeenCalledTimes(1)
    await act(async () => terminar({ ...nova, aviso: 'recusada' }))
    expect(screen.getByRole('button', { name: 'Salvar' })).not.toHaveAttribute('aria-disabled')
  })

  it('o desvio para a lista segue o caminho dele, e não vira aviso', async () => {
    class Desvio extends Component<{ children: ReactNode }> {
      override state = { digest: '' }
      static getDerivedStateFromError = ({ digest }: { digest: string }) => ({ digest })
      override render = () => this.state.digest || this.props.children
    }
    vi.spyOn(console, 'error').mockImplementation(() => {})
    vi.mocked(criarNoticia).mockImplementation(async () => redirect('/noticias'))
    render(
      <Desvio>
        <FormularioDaNoticia estadoInicial={nova} categorias={OPCOES_DE_CATEGORIA} />
      </Desvio>
    )
    await salvar()
    expect(document.body).toHaveTextContent(/^NEXT_REDIRECT;.*\/noticias;/)
    vi.restoreAllMocks()
  })
})
