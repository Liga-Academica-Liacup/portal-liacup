/*
 * A EDIÇÃO DEPOIS DE UM ENVIO QUE NÃO SALVOU (change painel-de-noticias, D7): o que a pessoa digitou
 * continua na tela, qualquer que seja a notícia que a página lê de novo.
 *
 * SEM JAVASCRIPT, a página roda outra vez, e o React do servidor recebe a resposta da ação (`formState`).
 * Ele só a entrega se o formulário estiver no mesmo lugar da árvore que tinha quando a tela foi aberta: por
 * isso cada caso abre a tela primeiro, e devolve a chave que o React escreveu nela.
 */
import { render, screen } from '@testing-library/react'
import type { ReactNode } from 'react'
import { renderToReadableStream } from 'react-dom/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AVISOS_DO_FORMULARIO, EXPLICACAO_DA_SITUACAO } from '@/features/noticias/conteudo'
import { lerNoticiaDoPainel } from '@/features/noticias/dados'
import { estadoDaNoticiaNova } from '@/features/noticias/regras'
import type {
  AvisoDoFormulario,
  EstadoDoFormulario,
  LeituraDaNoticia,
  SituacaoDaNoticia,
} from '@/features/noticias/tipos'
import PaginaDaEdicao, { generateMetadata } from './painel/noticias/[id]/page'

const { acao } = vi.hoisted(() => {
  /* Uma ação do Next, para o React do servidor: ela se escreve no formulário e se reconhece na volta. */
  const acao = Object.assign(async () => undefined, {
    bind: (): unknown => acao,
    $$IS_SIGNATURE_EQUAL: () => true,
    $$FORM_ACTION: (name: string) => ({ name, method: 'POST', data: new FormData() }),
  })
  return { acao }
})
vi.mock('@/features/noticias/acoes', () => ({ criarNoticia: acao, salvarNoticia: acao }))
vi.mock('@/features/entrada/acoes', () => ({ entrar: vi.fn(), sair: vi.fn() }))
vi.mock('@/features/noticias/dados', () => ({ lerNoticiaDoPainel: vi.fn() }))
vi.mock('@/lib/supabase/guarda-do-painel', () => ({
  exigirPapelDaDiretoria: async () => ({ id: 'id', email: 'ana@example.com', papel: 'editor' }),
}))
vi.mock('@/lib/utils/lado-do-pedido', async (original) => ({
  ...(await original<object>()),
  ladoDestePedido: async () => 'painel',
}))

const ID = '0b9f6a52-7a0e-4c57-9f0e-1d2c3b4a5f60'
const ABERTA = '2031-06-10T12:00:00+00:00'
const SALVOS = {
  titulo: 'O título salvo',
  categoria: 'liga',
  resumo: 'O resumo salvo',
  fonte: '',
  data_noticia: '2031-06-10',
  link_externo: '',
}
const DIGITADO = { ...SALVOS, titulo: 'O que digitei', resumo: 'Um texto longo' }
const encontrada = (situacao: SituacaoDaNoticia, versao = ABERTA): LeituraDaNoticia => ({
  situacao: 'encontrada',
  noticia: { id: ID, valores: SALVOS, situacao, versao },
  cartao: {
    id: ID,
    titulo: SALVOS.titulo,
    resumo: SALVOS.resumo,
    imagemUrl: null,
    linkExterno: null,
    dataNoticia: SALVOS.data_noticia,
    categoria: 'liga',
    fonte: null,
  },
})
const FORA: LeituraDaNoticia = { situacao: 'indisponivel' }
const resposta = (aviso: AvisoDoFormulario): EstadoDoFormulario => ({
  ...estadoDaNoticiaNova(''),
  valores: DIGITADO,
  versao: ABERTA,
  aviso,
})

const pagina = (leitura: LeituraDaNoticia) => {
  vi.mocked(lerNoticiaDoPainel).mockResolvedValue(leitura)
  return PaginaDaEdicao({ params: Promise.resolve({ id: ID }) })
}
/** O que o servidor manda ao navegador, posto na tela. */
const servir = async (
  tela: ReactNode,
  formState?: [EstadoDoFormulario, string, string, number]
) => {
  const opcoes = formState ? { formState: formState as never } : {}
  document.body.innerHTML = await new Response(await renderToReadableStream(tela, opcoes)).text()
}
const campo = (nome: string) => document.querySelector<HTMLInputElement>(`[name="${nome}"]`)
const digitadoNaTela = () =>
  Object.fromEntries(Object.keys(SALVOS).map((nome) => [nome, campo(nome)?.value]))

beforeEach(() => {
  document.body.innerHTML = ''
})

describe('sem JavaScript', () => {
  const enviar = async (aviso: AvisoDoFormulario, relida: LeituraDaNoticia) => {
    await servir(await pagina(encontrada('rascunho')))
    const chave = campo('$ACTION_KEY')?.value
    expect(chave, 'a chave que o React escreve no formulário').toBeTruthy()
    await servir(await pagina(relida), [resposta(aviso), chave ?? '', 'acao', 0])
  }

  it.each([
    ['o banco caiu inteiro', 'indisponivel', FORA, null],
    [
      'outra pessoa arquivou antes',
      'conflito',
      encontrada('arquivada', '2031-06-11T09:00:00Z'),
      null,
    ],
    [
      'outra pessoa salvou antes',
      'conflito',
      encontrada('rascunho', '2031-06-11T09:00:00Z'),
      'rascunho',
    ],
    ['outra pessoa publicou antes', 'conflito', encontrada('publicada'), 'publicada'],
    ['o banco caiu só ao salvar', 'indisponivel', encontrada('rascunho'), 'rascunho'],
  ] as const)(
    '%s: o digitado, o aviso e a versão aberta ficam',
    async (_, aviso, relida, situacao) => {
      await enviar(aviso, relida)
      expect(digitadoNaTela()).toEqual(DIGITADO)
      expect(document.body).toHaveTextContent(AVISOS_DO_FORMULARIO[aviso])
      expect(campo('id')).toHaveValue(ID)
      expect(campo('versao')).toHaveValue(ABERTA)
      expect(document.body).not.toHaveTextContent('Não conseguimos carregar')
      /* O cartão só diz a situação que se leu, e nunca a que não deixa editar. */
      const ditas = Object.entries(EXPLICACAO_DA_SITUACAO).filter(([, frase]) =>
        document.body.textContent?.includes(frase)
      )
      expect(ditas.map(([qual]) => qual)).toEqual(situacao ? [situacao] : [])
      /* O título da aba é o da tela, também com o que se leu depois do envio. */
      const { title } = await generateMetadata({ params: Promise.resolve({ id: ID }) })
      expect(title).toBe(`${document.querySelector('h1')?.textContent} · LIACUP`)
    }
  )

  it.each([
    ['com o banco fora', FORA, 'Não conseguimos carregar'],
    ['arquivada', encontrada('arquivada'), EXPLICACAO_DA_SITUACAO.arquivada],
  ] as const)('sem envio, %s: nenhum formulário', async (_, leitura, frase) => {
    await servir(await pagina(leitura))
    expect(document.body).toHaveTextContent(frase)
    expect(document.querySelector('main form')).toBeNull()
  })
})

it.each([
  ['o banco fora', FORA],
  ['a notícia arquivada', encontrada('arquivada')],
] as const)(
  'com JavaScript, a página redesenhada com %s não tira o formulário',
  async (_, relida) => {
    const { rerender } = render(await pagina(encontrada('rascunho')))
    const titulo = screen.getByLabelText<HTMLInputElement>('Título')
    titulo.value = 'Ainda escrevendo'
    rerender(await pagina(relida))
    expect(screen.getByLabelText('Título')).toBe(titulo)
    expect(titulo).toHaveValue('Ainda escrevendo')
    expect(campo('versao')).toHaveValue(ABERTA)
  }
)
