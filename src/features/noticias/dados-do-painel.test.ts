// @vitest-environment node
/*
 * A LEITURA DO PAINEL (change painel-de-noticias, D4), com as bibliotecas de verdade e a rede falsa. A
 * leitura pública está em dados.test.ts, e o banco de verdade, em tests/banco/noticias-do-painel.test.ts.
 */
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  aparelho,
  desmontarPainelFalso,
  montarPainelFalso,
  SEGREDOS,
} from '../../../tests/banco-da-sessao-falso'
import { TEXTOS_DA_LISTA } from './conteudo'
import { listarNoticiasDoPainel, lerNoticiaDoPainel, TETO_DA_LISTA_DO_PAINEL } from './dados'

const guardada = vi.hoisted(() => ({ usos: 0 }))
vi.mock('next/cache', () => ({
  unstable_cache: <T>(funcao: T) => {
    guardada.usos += 1
    return funcao
  },
}))
vi.mock(
  'next/headers',
  async () => (await import('../../../tests/banco-da-sessao-falso')).cabecalhosDoNext
)

const ID = '0b9f6a52-7a0e-4c57-9f0e-1d2c3b4a5f60'
const VERSAO = '2031-06-10T12:00:00.123456+00:00'
const MENSAGEM_DO_BANCO = 'detalhe-interno-do-banco'
const INDISPONIVEL = { situacao: 'indisponivel' }

it('a frase de que há mais diz quantas a lista mostra', () => {
  expect(TEXTOS_DA_LISTA.soAsMaisNovas).toBe(`Mostrando as ${TETO_DA_LISTA_DO_PAINEL} mais novas.`)
})

const linha = (extra: object = {}) => ({
  id: ID,
  titulo: 'Título',
  categoria: 'liga',
  resumo: 'Resumo',
  data_noticia: '2031-06-10',
  fonte: null,
  link_externo: null,
  publicado: false,
  arquivado: false,
  alterado_em: VERSAO,
  ...extra,
})

let painel: ReturnType<typeof montarPainelFalso>
let semPedido = 0

/** O banco responde estas linhas, e diz que existem `total`. */
const responder = (linhas: object[], total: number | null = linhas.length) =>
  painel.bancoResponde(async () =>
    Response.json(linhas, {
      headers: total === null ? {} : { 'content-range': `0-${linhas.length}/${total}` },
    })
  )

beforeEach(() => {
  painel = montarPainelFalso()
  painel.entrar()
  guardada.usos = 0
})
afterEach(() => {
  /* Em todo caso: só com a sessão, nunca pela resposta guardada, e sem nada escapar ao registro. */
  expect(painel.pedidos.filter(({ quem }) => quem !== 'sessao')).toEqual([])
  expect(guardada.usos, 'a leitura do painel usou a resposta guardada').toBe(0)
  expect(aparelho.gravacoes).toBe(0)
  expect(painel.registro.join('\n')).not.toMatch(SEGREDOS)
  expect(painel.registro.join('\n')).not.toContain(MENSAGEM_DO_BANCO)
  desmontarPainelFalso()
})
afterAll(() => {
  process.stdout.write(`Leitura do painel: ${semPedido} identificadores recusados sem pedido\n`)
})

describe('a lista', () => {
  it('o pedido: só as colunas da tela, sem filtro, na ordem, até 100 e com a contagem', async () => {
    await listarNoticiasDoPainel()
    expect(painel.pedidos).toHaveLength(1)
    const [pedido] = painel.pedidos
    expect(pedido).toMatchObject({ metodo: 'GET', tabela: 'noticias' })
    expect(Object.fromEntries(pedido!.busca)).toEqual({
      select: 'id,titulo,categoria,fonte,link_externo,publicado,arquivado',
      order: 'data_noticia.desc,criado_em.desc,id.asc',
      limit: '100',
    })
    expect(pedido!.cabecalhos.get('prefer')).toContain('count=exact')
  })

  it('as três situações, e só o que a tela mostra', async () => {
    responder([
      linha({ id: 'a', autor_id: 'x' }),
      linha({ id: 'b', publicado: true, link_externo: 'https://exemplo.org', fonte: 'UnB' }),
      linha({ id: 'c', publicado: true, arquivado: true, categoria: 'outra' }),
      linha({ id: 'd', arquivado: true }),
    ])
    const comum = { titulo: 'Título', categoria: 'liga', fonte: null, temLink: false }
    expect(await listarNoticiasDoPainel()).toEqual({
      situacao: 'disponivel',
      total: 4,
      itens: [
        { ...comum, id: 'a', situacao: 'rascunho' },
        { ...comum, id: 'b', situacao: 'publicada', temLink: true, fonte: 'UnB' },
        { ...comum, id: 'c', situacao: 'arquivada', categoria: null },
        { ...comum, id: 'd', situacao: 'arquivada' },
      ],
    })
  })

  it('com 101 no banco, vêm 100, e o total é 101', async () => {
    responder(
      Array.from({ length: 100 }, (_, n) => linha({ id: `n${n}` })),
      101
    )
    const lista = await listarNoticiasDoPainel()
    expect(lista).toMatchObject({ situacao: 'disponivel', total: 101 })
    expect(lista.situacao === 'disponivel' && lista.itens).toHaveLength(100)
  })

  it('nenhuma notícia é disponível, com total 0', async () => {
    responder([])
    expect(await listarNoticiasDoPainel()).toEqual({
      situacao: 'disponivel',
      itens: [],
      total: 0,
    })
  })

  it('duas pessoas ao mesmo tempo são dois pedidos: uma não recebe a resposta da outra', async () => {
    await Promise.all([listarNoticiasDoPainel(), listarNoticiasDoPainel()])
    expect(painel.pedidos).toHaveLength(2)
  })
})

describe('uma notícia', () => {
  it('o pedido: aquela, com a versão, e o que o formulário mostra', async () => {
    responder([linha({ resumo: null, publicado: true, autor_id: 'x' })])
    expect(await lerNoticiaDoPainel(ID)).toEqual({
      situacao: 'encontrada',
      noticia: {
        id: ID,
        valores: {
          titulo: 'Título',
          categoria: 'liga',
          resumo: '',
          data_noticia: '2031-06-10',
          fonte: '',
          link_externo: '',
        },
        situacao: 'publicada',
        versao: VERSAO,
      },
    })
    expect(Object.fromEntries(painel.pedidos[0]!.busca)).toEqual({
      select:
        'id,titulo,categoria,resumo,data_noticia,fonte,link_externo,publicado,arquivado,alterado_em',
      id: `eq.${ID}`,
      limit: '1',
    })
  })

  it('a que não existe', async () => {
    responder([])
    expect(await lerNoticiaDoPainel(ID)).toEqual({ situacao: 'nao-encontrada' })
  })

  it.each(['', 'nova', `${ID}x`, `${ID},id.neq.x`, '../entrar', '1; drop table noticias'])(
    'o identificador %j: não encontrada, sem pedido',
    async (id) => {
      expect(await lerNoticiaDoPainel(id)).toEqual({ situacao: 'nao-encontrada' })
      expect(painel.pedidos).toEqual([])
      semPedido += 1
    }
  )
})

describe.each([
  ['a lista', () => listarNoticiasDoPainel()],
  ['uma notícia', () => lerNoticiaDoPainel(ID)],
])('%s: a falha é indisponível, e nunca vazio', (_nome, ler) => {
  it.each([
    [
      'erro do banco',
      async () => Response.json({ message: MENSAGEM_DO_BANCO, code: 'PGRST002' }, { status: 503 }),
      'resposta do banco (503)',
    ],
    ['sem rede', async () => Promise.reject(new TypeError(MENSAGEM_DO_BANCO)), 'rede'],
  ])('%s', async (_caso, resposta, categoria) => {
    painel.bancoResponde(resposta)
    expect(await ler()).toEqual(INDISPONIVEL)
    expect(painel.registro).toEqual([`[noticias] leitura indisponivel: ${categoria}`])
  })

  it('sem sessão: nada é pedido', async () => {
    aparelho.cookies.clear()
    expect(await ler()).toEqual(INDISPONIVEL)
    expect(painel.pedidos).toEqual([])
  })

  it('o banco que não responde: em 5 segundos', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    painel.bancoResponde(() => new Promise(() => {}))
    let visto: unknown = 'esperando'
    void ler().then((resultado) => (visto = resultado))
    await vi.waitUntil(() => painel.pedidos.length === 1)
    await vi.advanceTimersByTimeAsync(4_000)
    expect(visto).toBe('esperando')
    await vi.advanceTimersByTimeAsync(1_000)
    expect(visto).toEqual(INDISPONIVEL)
    expect(painel.registro).toEqual(['[noticias] leitura indisponivel: tempo esgotado'])
  })
})

it('sem a contagem do banco, a lista é indisponível', async () => {
  responder([linha()], null)
  expect(await listarNoticiasDoPainel()).toEqual(INDISPONIVEL)
})
