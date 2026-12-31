/*
 * AS TELAS DOS EVENTOS NO PAINEL (change painel-de-eventos, D5, D6 e D9), com a guarda e o banco trocados por falsos. O que
 * é igual em toda tela com sessão, como a guarda e o menu, está em telas-com-sessao.test.tsx.
 *
 * SEM JAVASCRIPT, a página roda outra vez depois do envio, e o React do servidor recebe a resposta da ação (`formState`).
 * Ele só a entrega se o formulário estiver no mesmo lugar da árvore: por isso cada caso abre a tela primeiro, e devolve a
 * chave que o React escreveu nela, como em edicao-depois-do-envio.test.tsx.
 */
import { globSync } from 'node:fs'
import { render, screen, within } from '@testing-library/react'
import type { ReactNode } from 'react'
import { renderToReadableStream } from 'react-dom/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AVISOS_DO_FORMULARIO, EXPLICACAO_DA_SITUACAO } from '@/features/eventos/conteudo'
import { lerEventoDoPainel, listarEventosDoPainel } from '@/features/eventos/dados-do-painel'
import { estadoDevolvido } from '@/features/eventos/regras-do-formulario'
import type {
  AvisoDoFormulario,
  EstadoDoFormulario,
  EventoParaEditar,
  LeituraDoEvento,
} from '@/features/eventos/tipos'
import { exigirPapelDaDiretoria } from '@/lib/supabase/guarda-do-painel'
import type { Lado } from '@/lib/utils/lado-do-pedido'
import { PASSOS_COM_CONFIRMACAO } from '@/lib/utils/painel-publicado'
import * as deArquivar from './painel/eventos/[id]/arquivar/page'
import PaginaDaEdicao, { generateMetadata } from './painel/eventos/[id]/page'
import * as dePublicar from './painel/eventos/[id]/publicar/page'
import * as deTirarDoAr from './painel/eventos/[id]/tirar-do-ar/page'
import PaginaDoEventoNovo, { metadata as doNovo } from './painel/eventos/novo/page'
import PaginaDosEventos, { metadata as daLista } from './painel/eventos/page'

const { acao } = vi.hoisted(() => {
  /* Uma ação do Next, para o React do servidor: ela se escreve no formulário e se reconhece na volta. */
  const acao = Object.assign(async () => undefined, {
    bind: (): unknown => acao,
    $$IS_SIGNATURE_EQUAL: () => true,
    $$FORM_ACTION: (name: string) => ({ name, method: 'POST', data: new FormData() }),
  })
  return { acao }
})
vi.mock('@/features/eventos/acoes', () => ({ criarEvento: acao, salvarEvento: acao }))
vi.mock('@/features/eventos/acoes-da-situacao', () => ({
  publicarEvento: acao,
  tirarEventoDoAr: acao,
  arquivarEvento: acao,
  restaurarEvento: acao,
}))
vi.mock('@/features/entrada/acoes', () => ({ entrar: vi.fn(), sair: vi.fn() }))
vi.mock('@/features/eventos/dados-do-painel', () => ({
  listarEventosDoPainel: vi.fn(),
  lerEventoDoPainel: vi.fn(),
}))
vi.mock('@/lib/supabase/guarda-do-painel', () => ({ exigirPapelDaDiretoria: vi.fn() }))
let lado: Lado = 'painel'
vi.mock('@/lib/utils/lado-do-pedido', async (original) => ({
  ...(await original<object>()),
  ladoDestePedido: async () => lado,
}))

const ID = '0b9f6a52-7a0e-4c57-9f0e-1d2c3b4a5f60'
const ABERTA = '2031-06-10T12:00:00+00:00'
const MAIS_NOVA = '2031-06-11T09:00:00+00:00'
const SALVOS = {
  titulo: 'O título salvo',
  data: '2027-08-22',
  tipo: '',
  descricao: 'A descrição',
  local: '',
  inicio: '19:00',
  fim: '21:00',
  observacao: '',
  inscricao_url: '',
}
const encontrado = (resto: Partial<EventoParaEditar> = {}): LeituraDoEvento => ({
  situacao: 'encontrado',
  evento: {
    id: ID,
    valores: SALVOS,
    fimFora: null,
    situacao: 'rascunho',
    versao: ABERTA,
    ...resto,
  },
  cartao: {
    id: ID,
    titulo: 'O título salvo',
    tipo: null,
    descricao: 'A descrição',
    dataEvento: '2027-08-22T22:00:00+00:00',
    dataFim: '2027-08-23T00:00:00+00:00',
    local: null,
    observacao: null,
    inscricaoUrl: null,
  },
  lado: 'proximos',
})
const FORA: LeituraDoEvento = { situacao: 'indisponivel' }
const doEvento = { params: Promise.resolve({ id: ID }) }
const lista = (searchParams: Record<string, string | string[] | undefined> = {}) =>
  PaginaDosEventos({ searchParams: Promise.resolve(searchParams) })
const edicao = (leitura: LeituraDoEvento) => {
  vi.mocked(lerEventoDoPainel).mockResolvedValue(leitura)
  return PaginaDaEdicao(doEvento)
}
const campo = (nome: string) => document.querySelector<HTMLInputElement>(`[name="${nome}"]`)
const nosCampos = () =>
  Object.fromEntries(Object.keys(SALVOS).map((nome) => [nome, campo(nome)?.value]))

beforeEach(() => {
  document.body.innerHTML = ''
  lado = 'painel'
  vi.mocked(exigirPapelDaDiretoria)
    .mockReset()
    .mockResolvedValue({ id: 'id-ana', email: 'ana@example.com', papel: 'editor' })
  vi.mocked(listarEventosDoPainel)
    .mockReset()
    .mockResolvedValue({ situacao: 'disponivel', itens: [], total: 0 })
  vi.mocked(lerEventoDoPainel).mockReset()
})

it('nenhuma página usa o destino que só vale nas ações de salvar', async () => {
  await lista()
  await PaginaDoEventoNovo()
  await edicao(encontrado())
  await generateMetadata(doEvento)
  expect(vi.mocked(exigirPapelDaDiretoria).mock.calls).toEqual([[], [], [], []])
})

describe('a lista', () => {
  it('abre com as páginas da R2 desligadas', async () => {
    vi.stubEnv('R2_PUBLICADA', undefined)
    render(await lista())
    vi.unstubAllEnvs()
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Eventos')
    expect(screen.getByText('0 itens nesta seção')).toBeVisible()
  })

  it('pede ao banco o que o endereço traz, conferido, e diz quantos foram encontrados', async () => {
    render(await lista({ busca: '  Cine ', situacao: 'rascunho' }))
    render(await lista({ situacao: 'excluida' }))
    expect(vi.mocked(listarEventosDoPainel).mock.calls).toEqual([
      [{ busca: 'Cine', situacao: 'rascunho' }],
      [{ busca: '', situacao: null }],
    ])
    expect(screen.getByText('0 itens encontrados')).toBeVisible()
  })

  it.each([
    ['painel', '/eventos/novo'],
    ['junto', '/painel/eventos/novo'],
  ] as const)(
    'no lado %s, "Novo evento" leva a %s, também sem evento nenhum',
    async (qual, href) => {
      lado = qual
      render(await lista())
      expect(screen.getByText('Nenhum evento ainda.')).toBeVisible()
      expect(screen.getByRole('link', { name: 'Novo evento' })).toHaveAttribute('href', href)
    }
  )

  it('mostra o aviso que o endereço nomeia, e nenhum outro', async () => {
    const { unmount } = render(await lista({ aviso: 'rascunho-salvo' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Rascunho salvo.')
    unmount()
    for (const aviso of ['excluida', '<b>oi</b>', ['rascunho-salvo', 'x']])
      render(await lista({ aviso }))
    expect(screen.queryByRole('alert')).toBeNull()
    expect(document.body).not.toHaveTextContent('oi</b>')
  })
})

describe('a edição', () => {
  it.each(['rascunho', 'publicada'] as const)(
    'de um evento em %s traz os campos',
    async (situacao) => {
      render(await edicao(encontrado({ situacao })))
      expect(nosCampos()).toEqual(SALVOS)
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Editar Eventos')
    }
  )

  it('do que não existe é a página de não encontrada', async () => {
    await expect(edicao({ situacao: 'nao-encontrado' })).rejects.toMatchObject({
      digest: 'NEXT_HTTP_ERROR_FALLBACK;404',
    })
    expect(await generateMetadata(doEvento)).toEqual({})
  })

  it('com o banco fora diz isso, sem formulário, e tenta de novo no mesmo evento', async () => {
    render(await edicao(FORA))
    expect(screen.getByRole('status')).toHaveTextContent('Não conseguimos carregar os eventos')
    expect(screen.getByRole('main').querySelector('form')).toBeNull()
    expect(screen.getByRole('link', { name: 'Tentar de novo' })).toHaveAttribute(
      'href',
      `/eventos/${ID}`
    )
  })
})

describe('o arquivado', () => {
  const lido = () =>
    [...document.querySelectorAll('dl > div')].map((par) => [
      par.querySelector('dt')?.textContent,
      par.querySelector('dd')?.textContent,
    ])
  const abrir = async (resto: Partial<EventoParaEditar> = {}) =>
    render(await edicao(encontrado({ situacao: 'arquivada', ...resto })))

  it('só se lê: o conteúdo, o motivo e a volta à lista, sem campo e sem "Salvar"', async () => {
    await abrir()
    expect(lido()).toEqual([
      ['Título', 'O título salvo'],
      ['Data', '22 de agosto de 2027'],
      ['Descrição', 'A descrição'],
      ['Hora de início', '19h00'],
      ['Hora de fim', '21h00'],
    ])
    const principal = screen.getByRole('main')
    expect(principal.querySelector('form, input, textarea, select')).toBeNull()
    expect(screen.queryByRole('button', { name: 'Salvar' })).toBeNull()
    expect(principal).toHaveTextContent('Este evento está arquivado. Aqui, ele só pode ser lido.')
    expect(within(principal).getByRole('heading', { level: 1 })).toHaveTextContent(
      'Evento arquivado'
    )
    expect(within(principal).getByRole('link', { name: 'Voltar à lista' })).toHaveAttribute(
      'href',
      '/eventos'
    )
  })

  it('sem hora, diz "Sem hora informada", e o fim em outro dia aparece com o dia', async () => {
    const { unmount } = await abrir({ valores: { ...SALVOS, inicio: '', fim: '' } })
    expect(lido()).toContainEqual(['Hora de início', 'Sem hora informada'])
    expect(lido().map(([nome]) => nome)).not.toContain('Hora de fim')
    unmount()
    await abrir({
      valores: { ...SALVOS, fim: '' },
      fimFora: { motivo: 'outro-dia', gravado: { dia: '23 de agosto de 2027', hora: '12h00' } },
    })
    expect(lido()).toContainEqual(['Hora de fim', '23 de agosto de 2027, às 12h00'])
  })

  it('com um fim gravado que não é um instante, diz que ele existe', async () => {
    await abrir({
      valores: { ...SALVOS, fim: '' },
      fimFora: { motivo: 'outro-dia', gravado: null },
    })
    expect(lido()).toContainEqual([
      'Hora de fim',
      'Há um fim gravado que esta tela não consegue mostrar.',
    ])
  })
})

describe('a confirmação', () => {
  const PAGINAS = { publicar: dePublicar, 'tirar-do-ar': deTirarDoAr, arquivar: deArquivar }

  it.each([
    ['publicar', 'rascunho', 'Publicar este evento?', 'Publicar'],
    ['tirar-do-ar', 'publicada', 'Tirar este evento do ar?', 'Tirar do ar'],
    ['arquivar', 'publicada', 'Arquivar este evento?', 'Arquivar'],
  ] as const)(
    'de %s: a pergunta, na tela e na aba, o cartão e o botão',
    async (passo, situacao, pergunta, botao) => {
      vi.mocked(lerEventoDoPainel).mockResolvedValue(encontrado({ situacao }))
      render(await PAGINAS[passo].default(doEvento))
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(pergunta)
      const principal = within(screen.getByRole('main'))
      expect(principal.getByRole('article')).toHaveTextContent('A descrição')
      expect(principal.getByRole('button', { name: botao })).toBeVisible()
      expect(principal.getByRole('link', { name: 'Cancelar' })).toHaveAttribute('href', '/eventos')
      expect(await PAGINAS[passo].generateMetadata(doEvento)).toEqual({
        title: `${pergunta} · LIACUP`,
      })
      /* Só o identificador: com uma data, a página e a aba fariam dois pedidos. */
      expect(vi.mocked(lerEventoDoPainel).mock.calls).toEqual([[ID], [ID]])
    }
  )

  it('embaixo de um evento, só os passos com confirmação são rota: outro nome é página não encontrada', () => {
    const embaixo = globSync('src/app/(painel)/painel/eventos/*/**/{page,route}.{ts,tsx}')
      .map((arquivo) => arquivo.replaceAll('\\', '/').split('/eventos/')[1] ?? '')
      .filter((caminho) => caminho.split('/').length > 2)
    expect(embaixo.sort()).toEqual(
      PASSOS_COM_CONFIRMACAO.map((passo) => `[id]/${passo}/page.tsx`).sort()
    )
  })

  it.each(PASSOS_COM_CONFIRMACAO)(
    'de %s, do que não existe, é a página de não encontrada',
    async (passo) => {
      vi.mocked(lerEventoDoPainel).mockResolvedValue({ situacao: 'nao-encontrado' })
      await expect(PAGINAS[passo].default(doEvento)).rejects.toMatchObject({
        digest: 'NEXT_HTTP_ERROR_FALLBACK;404',
      })
      expect(await PAGINAS[passo].generateMetadata(doEvento)).toEqual({})
    }
  )

  it.each(PASSOS_COM_CONFIRMACAO)('de %s, o título da aba para na guarda', async (passo) => {
    const recusa = new Error('a guarda interrompeu o pedido')
    vi.mocked(exigirPapelDaDiretoria).mockRejectedValue(recusa)
    await expect(PAGINAS[passo].generateMetadata(doEvento)).rejects.toBe(recusa)
    expect(lerEventoDoPainel).not.toHaveBeenCalled()
  })

  it('com o banco fora diz isso, sem botão, e tenta de novo no mesmo passo', async () => {
    vi.mocked(lerEventoDoPainel).mockResolvedValue(FORA)
    lado = 'junto'
    render(await deTirarDoAr.default(doEvento))
    expect(screen.getByRole('status')).toHaveTextContent('Não conseguimos carregar os eventos')
    expect(screen.getByRole('main').querySelector('form')).toBeNull()
    expect(screen.getByRole('link', { name: 'Tentar de novo' })).toHaveAttribute(
      'href',
      `/painel/eventos/${ID}/tirar-do-ar`
    )
  })
})

describe('o título da aba', () => {
  it('cada tela tem o próprio, e nenhuma libera a indexação', async () => {
    vi.mocked(lerEventoDoPainel).mockResolvedValue(encontrado())
    const todos = [daLista, doNovo, await generateMetadata(doEvento)]
    expect(todos).toEqual([
      { title: 'Eventos · LIACUP' },
      { title: 'Novo evento · LIACUP' },
      { title: 'Editar Eventos · LIACUP' },
    ])
    vi.mocked(lerEventoDoPainel).mockResolvedValue(encontrado({ situacao: 'arquivada' }))
    expect(await generateMetadata(doEvento)).toEqual({ title: 'Evento arquivado · LIACUP' })
  })

  it('na edição, para na guarda, sem ler o banco', async () => {
    const recusa = new Error('a guarda interrompeu o pedido')
    vi.mocked(exigirPapelDaDiretoria).mockRejectedValue(recusa)
    await expect(generateMetadata(doEvento)).rejects.toBe(recusa)
    expect(lerEventoDoPainel).not.toHaveBeenCalled()
  })
})

describe('sem JavaScript, depois de um envio que não salvou', () => {
  const DIGITADO = { ...SALVOS, titulo: 'O que digitei', fim: '' }
  const FIM_FORA = {
    motivo: 'outro-dia',
    gravado: { dia: '23 de agosto de 2027', hora: '12h00' },
  } as const
  const servir = async (
    tela: ReactNode,
    formState?: [EstadoDoFormulario, string, string, number]
  ) => {
    const opcoes = formState ? { formState: formState as never } : {}
    document.body.innerHTML = await new Response(await renderToReadableStream(tela, opcoes)).text()
  }
  const enviar = async (aviso: AvisoDoFormulario, relido: LeituraDoEvento, comFim = false) => {
    const aberto = encontrado(
      comFim ? { valores: { ...SALVOS, fim: '' }, fimFora: FIM_FORA } : undefined
    )
    await servir(await edicao(aberto))
    const chave = campo('$ACTION_KEY')?.value
    expect(chave, 'a chave que o React escreve no formulário').toBeTruthy()
    const enviado = new FormData()
    for (const [nome, valor] of Object.entries(DIGITADO)) enviado.set(nome, valor)
    if (comFim) enviado.set('ha_fim_gravado', 'sim')
    const resposta = estadoDevolvido(enviado, { aviso, versao: ABERTA })
    await servir(await edicao(relido), [resposta, chave ?? '', 'acao', 0])
  }

  it.each([
    ['o banco caiu inteiro', 'indisponivel', FORA, null],
    [
      'outra pessoa arquivou',
      'conflito',
      encontrado({ situacao: 'arquivada', versao: MAIS_NOVA }),
      null,
    ],
    ['outra pessoa salvou', 'conflito', encontrado({ versao: MAIS_NOVA }), 'rascunho'],
  ] as const)('%s: o digitado, o aviso e a versão aberta ficam', async (_, aviso, relido, qual) => {
    await enviar(aviso, relido)
    expect(nosCampos()).toEqual(DIGITADO)
    expect(document.body).toHaveTextContent(AVISOS_DO_FORMULARIO[aviso])
    expect(campo('versao')).toHaveValue(ABERTA)
    const ditas = Object.entries(EXPLICACAO_DA_SITUACAO).filter(([, frase]) =>
      document.body.textContent?.includes(frase)
    )
    expect(ditas.map(([situacao]) => situacao)).toEqual(qual ? [qual] : [])
    const { title } = await generateMetadata(doEvento)
    expect(title).toBe(`${document.querySelector('h1')?.textContent} · LIACUP`)
  })

  it('a caixa do fim gravado vem da resposta, e não do evento que a página releu', async () => {
    await enviar('conflito', encontrado({ versao: MAIS_NOVA }), true)
    expect(campo('apagar_fim_gravado')).not.toBeChecked()
    expect(campo('ha_fim_gravado')).toHaveValue('sim')
    expect(campo('fim')).toBeInvalid()
  })
})
