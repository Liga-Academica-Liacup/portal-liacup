/*
 * O FORMULÁRIO DA NOTÍCIA (change painel-de-noticias, D7), com as ações trocadas por falsas: o que elas
 * fazem está em ../acoes.test.ts. Sem JavaScript, o que vale é o HTML do servidor.
 */
import { act, fireEvent, render, screen } from '@testing-library/react'
import { redirect } from 'next/navigation'
import { Component, type ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { criarNoticia, salvarNoticia } from '../acoes'
import { AVISO_SEM_CONTA } from '@/lib/utils/aviso-sem-conta'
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
const revisar = () => screen.queryByRole('button', { name: 'Revisar e publicar' })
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
    expect(naTela.map((c) => c.getAttribute('name'))).toEqual([
      ...CAMPOS_DO_FORMULARIO,
      'foto',
      'foto_descricao',
    ])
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
    expect(document.body).toHaveTextContent(
      'Esta notícia está no site. Ao salvar, a mudança vai para lá. Quem está com a página aberta só a vê depois de recarregar.'
    )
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
  const naOutraAba = () => {
    const link = screen.getByRole('link', { name: 'Abrir a versão salva (abre em nova aba)' })
    return ['href', 'target', 'rel'].map((atributo) => link.getAttribute(atributo))
  }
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
    expect(naOutraAba()).toEqual([`/noticias/${ID}`, '_blank', 'noopener noreferrer'])
    await salvar()
    expect(vi.mocked(salvarNoticia).mock.calls.map(([, f]) => f.get('versao'))).toEqual([
      VERSAO,
      VERSAO,
    ])
  })

  it('sem confirmação ao editar: diz isso, oferece a versão salva em outra aba, e o digitado fica', async () => {
    responder(salvarNoticia, 'indisponivel')
    abrirEdicao()
    digitar(DIGITADO)
    await salvar()
    expect(valores()).toEqual(DIGITADO)
    expect(screen.getByRole('alert')).toHaveTextContent(AVISOS_DO_FORMULARIO.indisponivel)
    expect(naOutraAba()).toEqual([`/noticias/${ID}`, '_blank', 'noopener noreferrer'])
  })

  it.each([
    [salvarNoticia, abrirEdicao, 'recusada'],
    [salvarNoticia, abrirEdicao, 'sem-origem'],
    [criarNoticia, abrirNova, 'sem-confirmacao'],
  ] as const)('sem versão salva a conferir, não há o link (%#)', async (acao, abrir, aviso) => {
    responder(acao, aviso)
    abrir()
    await salvar()
    expect(screen.getByRole('alert')).toHaveTextContent(AVISOS_DO_FORMULARIO[aviso])
    expect(screen.getByRole('alert').querySelector('a')).toBeNull()
  })

  /* Change painel-de-eventos, D7. */
  it.each([
    ['ao criar', criarNoticia, abrirNova],
    ['ao editar', salvarNoticia, abrirEdicao],
  ] as const)(
    'o serviço de contas sem resposta, %s: a frase, sem link, e o digitado fica',
    async (_, acao, abrir) => {
      responder(acao, 'sem-conta')
      abrir()
      digitar(DIGITADO)
      await salvar()
      expect(valores()).toEqual(DIGITADO)
      expect(screen.getByRole('alert')).toHaveTextContent(AVISO_SEM_CONTA)
      expect(screen.getByRole('alert').querySelector('a')).toBeNull()
    }
  )

  it.each([
    ['ao criar, manda olhar a lista', criarNoticia, abrirNova, 'sem-confirmacao'],
    ['ao editar, manda abrir a versão salva', salvarNoticia, abrirEdicao, 'indisponivel'],
  ] as const)('a resposta que não chega, %s, e o digitado fica', async (_, acao, abrir, aviso) => {
    vi.mocked(acao).mockRejectedValue(new TypeError('Failed to fetch'))
    abrir()
    digitar(DIGITADO)
    await salvar()
    expect(valores()).toEqual(DIGITADO)
    expect(screen.getByRole('alert')).toHaveTextContent(AVISOS_DO_FORMULARIO[aviso])
  })
})

describe('"Revisar e publicar"', () => {
  const EXPLICACAO =
    '“Revisar e publicar” salva o rascunho e mostra como ele fica no site, antes de ir ao ar.'

  it.each([
    ['na notícia nova', abrirNova],
    ['no rascunho', () => abrirEdicao('rascunho')],
  ])('%s, vem depois de "Salvar", com a frase que o explica', (_, abrir) => {
    abrir()
    const botoes = screen.getAllByRole('button')
    expect(botoes.map((b) => [b.textContent, b.getAttribute('type')])).toEqual([
      ['Salvar', 'submit'],
      ['Revisar e publicar', 'submit'],
    ])
    expect(document.body).toHaveTextContent(EXPLICACAO)
  })

  it.each(['publicada', null] as const)('não aparece com a situação %s', (situacao) => {
    render(
      <FormularioDaNoticia
        estadoInicial={daEdicao('publicada')}
        categorias={OPCOES_DE_CATEGORIA}
        noticia={{ id: ID, situacao }}
      />
    )
    expect(revisar()).toBeNull()
    expect(document.body).not.toHaveTextContent(EXPLICACAO)
  })

  it.each([
    ['ao criar', criarNoticia, abrirNova],
    ['ao editar', salvarNoticia, abrirEdicao],
  ] as const)(
    '%s, o envio diz qual botão foi usado; com "Salvar" ou Enter, nenhum',
    async (_, acao, abrir) => {
      responder(acao, 'recusada')
      abrir()
      await act(async () => void fireEvent.click(revisar()!))
      await salvar()
      /* Enter num campo de uma linha: o navegador usa o primeiro botão de envio do formulário. */
      const formulario = document.querySelector('form')!
      const primeiro = formulario.querySelector<HTMLButtonElement>('button[type="submit"]')!
      await act(async () => formulario.requestSubmit(primeiro))
      expect(vi.mocked(acao).mock.calls.map(([, f]) => f.get('destino'))).toEqual([
        'revisar-e-publicar',
        null,
        null,
      ])
    }
  )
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
