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
import { filtroDaLista } from '@/lib/utils/busca-da-lista'
import { TETO_DA_LISTA_DO_PAINEL } from '@/lib/utils/contagem-da-lista'
import { TEXTOS_DA_LISTA } from './conteudo'
import { listarNoticiasDoPainel, lerNoticiaDoPainel } from './dados'
import { estadoDaEdicao } from './regras'
import { FOTO_VAZIA } from './regras-da-foto'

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
  foto_arquivo: null,
  foto_descricao: null,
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
let tamanhoDoMaior = 0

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
  process.stdout.write(
    `Leitura do painel: ${semPedido} identificadores recusados sem pedido, e a maior busca com ${tamanhoDoMaior} caracteres\n`
  )
})

describe('a lista', () => {
  it('o pedido: só as colunas da tela, sem filtro, na ordem, até 100 e com a contagem', async () => {
    await listarNoticiasDoPainel()
    expect(painel.pedidos).toHaveLength(1)
    const [pedido] = painel.pedidos
    expect(pedido).toMatchObject({ metodo: 'GET', tabela: 'noticias' })
    expect(Object.fromEntries(pedido!.busca)).toEqual({
      select: 'id,titulo,categoria,fonte,link_externo,publicado,arquivado,alterado_em',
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
    const comum = {
      titulo: 'Título',
      categoria: 'liga',
      fonte: null,
      temLink: false,
      versao: VERSAO,
    }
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

  /* Change imagem-das-noticias, D10: a mesma regra do cartão do site. */
  it.each([
    ['https://', false],
    ['https://...', false],
    ['https://a@b.org/', false],
    ['http://exemplo.org', false],
    ['https://exemplo.org/@perfil', true],
  ])('o link %j: "Com link" é %j, como no site', async (link_externo, temLink) => {
    responder([linha({ link_externo })])
    expect(await listarNoticiasDoPainel()).toMatchObject({ itens: [{ temLink }] })
    expect(await lerNoticiaDoPainel(ID)).toMatchObject({
      cartao: { linkExterno: temLink ? link_externo : null },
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

/* Change publicar-noticias, D7. O que o banco acha está em tests/banco/noticias-do-painel.test.ts. */
describe('a busca e o filtro', () => {
  const pedir = async (pedido: Parameters<typeof filtroDaLista>[0]) => {
    responder([linha()], 120)
    const lista = await listarNoticiasDoPainel(filtroDaLista(pedido))
    return { lista, busca: Object.fromEntries(painel.pedidos[0]!.busca) }
  }
  const SEMPRE = {
    select: 'id,titulo,categoria,fonte,link_externo,publicado,arquivado,alterado_em',
    order: 'data_noticia.desc,criado_em.desc,id.asc',
    limit: '100',
  }

  it('quem procura é o banco, só no título, com a mesma ordem, o mesmo teto e a contagem', async () => {
    const { lista, busca } = await pedir({ busca: 'x.y', situacao: 'rascunho' })
    expect(busca).toEqual({
      ...SEMPRE,
      titulo: 'imatch.x\\.y',
      arquivado: 'eq.false',
      publicado: 'eq.false',
    })
    expect(painel.pedidos[0]!.cabecalhos.get('prefer')).toContain('count=exact')
    expect(lista).toMatchObject({ situacao: 'disponivel', total: 120 })
  })

  it.each([
    ['publicada', { arquivado: 'eq.false', publicado: 'eq.true' }],
    /* Também a arquivada antiga, ainda marcada como publicada. */
    ['arquivada', { arquivado: 'eq.true' }],
  ])('só a situação %s', async (situacao, marcas) => {
    expect((await pedir({ situacao })).busca).toEqual({ ...SEMPRE, ...marcas })
  })

  it.each(['outra', 'arquivado.eq.true', ['rascunho', 'publicada']])(
    'a situação %j, fora da lista fechada, não chega ao banco',
    async (situacao) => {
      expect((await pedir({ situacao })).busca).toEqual(SEMPRE)
    }
  )

  it('o texto digitado não vira outro filtro nem outro parâmetro', async () => {
    const digitado = 'x&publicado=eq.true,or=(id.neq.0)'
    const { busca } = await pedir({ busca: digitado })
    expect(Object.keys(busca).sort()).toEqual([...Object.keys(SEMPRE), 'titulo'].sort())
    expect(busca.titulo?.startsWith('imatch.')).toBe(true)
  })

  it('60 vogais cabem num endereço bem menor que os 8 KB que um servidor aceita', async () => {
    await pedir({ busca: 'ã'.repeat(61), situacao: 'rascunho' })
    const tamanho = painel.pedidos[0]!.busca.toString().length
    tamanhoDoMaior = tamanho
    expect(tamanho).toBeGreaterThan(4_000)
    expect(tamanho).toBeLessThan(6_000)
  })

  it('a falha com busca é indisponível, e nunca "nada encontrado"', async () => {
    painel.bancoResponde(async () => Response.json({ code: 'PGRST002' }, { status: 503 }))
    expect(await listarNoticiasDoPainel(filtroDaLista({ busca: 'x' }))).toEqual(INDISPONIVEL)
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
      cartao: {
        id: ID,
        titulo: 'Título',
        resumo: null,
        foto: null,
        linkExterno: null,
        dataNoticia: '2031-06-10',
        categoria: 'liga',
        fonte: null,
      },
    })
    expect(Object.fromEntries(painel.pedidos[0]!.busca)).toEqual({
      select:
        'id,titulo,resumo,foto_arquivo,foto_descricao,link_externo,data_noticia,categoria,fonte,publicado,arquivado,alterado_em',
      id: `eq.${ID}`,
      limit: '1',
    })
  })

  /* Change imagem-das-noticias, D5. */
  it('com foto: o identificador dela e a descrição, para a prévia e para o formulário', async () => {
    responder([linha({ foto_arquivo: ID, foto_descricao: 'Uma roda' })])
    const lida = await lerNoticiaDoPainel(ID)
    const foto = { arquivo: ID, descricao: 'Uma roda' }
    expect(lida).toMatchObject({ noticia: { foto }, cartao: { foto } })
    if (lida.situacao !== 'encontrada') return
    expect(estadoDaEdicao(lida.noticia).foto).toEqual({ ...FOTO_VAZIA, descricao: 'Uma roda' })
  })

  /* O formulário mostra o que está salvo; o cartão, o que o site mostraria (publicar-noticias, D3). */
  it('o cartão segue as regras da leitura pública', async () => {
    responder([linha({ link_externo: 'https://', categoria: 'outra' })])
    expect(await lerNoticiaDoPainel(ID)).toMatchObject({
      noticia: { valores: { link_externo: 'https://' } },
      cartao: { linkExterno: null, categoria: null },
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
