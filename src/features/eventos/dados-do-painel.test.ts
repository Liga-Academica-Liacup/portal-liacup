// @vitest-environment node
/*
 * A LEITURA DOS EVENTOS NO PAINEL (change painel-de-eventos, D4 e D5), com as bibliotecas de verdade e a rede falsa.
 * O banco de verdade está em tests/banco/eventos-do-painel.test.ts.
 */
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  aparelho,
  desmontarPainelFalso,
  montarPainelFalso,
  SEGREDOS,
} from '../../../tests/banco-da-sessao-falso'
import { filtroDaLista } from '@/lib/utils/busca-da-lista'
import { lerEventoDoPainel, lerQuandoDaVersao, listarEventosDoPainel } from './dados-do-painel'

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
/* 23h00 de 10/06/2031 em Brasília. */
const AGORA = new Date('2031-06-11T02:00:00Z')
const DA_LISTA = {
  select: 'id,titulo,data_evento,local,publicado,arquivado,alterado_em',
  order: 'data_evento.desc,criado_em.desc,id.asc',
  limit: '100',
}

const linha = (extra: object = {}) => ({
  id: ID,
  titulo: 'Título',
  tipo: null,
  descricao: null,
  data_evento: '2031-06-10T22:00:00+00:00',
  data_fim: null,
  local: null,
  observacao: null,
  inscricao_url: null,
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
const pedido = () => Object.fromEntries(painel.pedidos[0]!.busca)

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
  process.stdout.write(`Eventos do painel: ${semPedido} pedidos malformados, sem ida ao banco\n`)
})

describe('a lista', () => {
  it('o pedido: só as colunas da tela, sem filtro, na ordem, até 100 e com a contagem', async () => {
    await listarEventosDoPainel()
    expect(painel.pedidos).toHaveLength(1)
    expect(painel.pedidos[0]).toMatchObject({ metodo: 'GET', tabela: 'eventos' })
    expect(pedido()).toEqual(DA_LISTA)
    expect(painel.pedidos[0]!.cabecalhos.get('prefer')).toContain('count=exact')
  })

  it('as três situações, os dois lados, a data e a versão de cada um, e só o que a tela usa', async () => {
    const versao = (n: number) => `2031-06-0${n}T12:00:00.12345${n}+00:00`
    responder([
      linha({
        id: 'a',
        autor_id: 'x',
        data_evento: '2032-01-05T03:00:00+00:00',
        alterado_em: versao(1),
      }),
      linha({ id: 'b', publicado: true, local: 'Auditório', alterado_em: versao(2) }),
      linha({
        id: 'c',
        arquivado: true,
        publicado: true,
        data_evento: '2031-06-10T02:59:00Z',
        alterado_em: versao(3),
      }),
      linha({ id: 'd', data_evento: 'infinity', alterado_em: versao(4) }),
    ])
    const lista = await listarEventosDoPainel(undefined, AGORA)
    if (lista.situacao !== 'disponivel') throw new Error('indisponível')
    expect(lista.total).toBe(4)
    expect(
      lista.itens.map(({ quando, ...item }) => ({
        ...item,
        quando: quando && [quando.dia, quando.mes, quando.hora],
      }))
    ).toStrictEqual([
      {
        id: 'a',
        titulo: 'Título',
        lado: 'proximos',
        quando: ['05', 'JAN 2032', null],
        local: null,
        situacao: 'rascunho',
        versao: versao(1),
      },
      {
        id: 'b',
        titulo: 'Título',
        lado: 'proximos',
        quando: ['10', 'JUN', '19h00'],
        local: 'Auditório',
        situacao: 'publicada',
        versao: versao(2),
      },
      {
        id: 'c',
        titulo: 'Título',
        lado: 'anteriores',
        quando: ['09', 'JUN', '23h59'],
        local: null,
        situacao: 'arquivada',
        versao: versao(3),
      },
      {
        id: 'd',
        titulo: 'Título',
        lado: 'proximos',
        quando: null,
        local: null,
        situacao: 'rascunho',
        versao: versao(4),
      },
    ])
  })

  it('com 101 no banco, vêm 100, e o total é 101; nenhum é disponível, com total 0', async () => {
    responder(
      Array.from({ length: 100 }, (_, n) => linha({ id: `n${n}` })),
      101
    )
    const lista = await listarEventosDoPainel()
    expect(lista).toMatchObject({ situacao: 'disponivel', total: 101 })
    expect(lista.situacao === 'disponivel' && lista.itens).toHaveLength(100)
    responder([])
    expect(await listarEventosDoPainel()).toEqual({ situacao: 'disponivel', itens: [], total: 0 })
  })

  it('sem a contagem do banco, a lista é indisponível', async () => {
    responder([linha()], null)
    expect(await listarEventosDoPainel()).toEqual(INDISPONIVEL)
  })

  it.each([
    [
      { busca: 'x.y', situacao: 'rascunho' },
      { titulo: 'imatch.x\\.y', arquivado: 'eq.false', publicado: 'eq.false' },
    ],
    [{ situacao: 'publicada' }, { arquivado: 'eq.false', publicado: 'eq.true' }],
    [{ situacao: 'arquivada' }, { arquivado: 'eq.true' }],
    [{ situacao: 'arquivado.eq.true' }, {}],
  ])(
    'com %j, quem procura é o banco, com a mesma ordem e o mesmo teto',
    async (digitado, filtros) => {
      responder([linha()], 120)
      expect(await listarEventosDoPainel(filtroDaLista(digitado))).toMatchObject({ total: 120 })
      expect(pedido()).toEqual({ ...DA_LISTA, ...filtros })
    }
  )
})

describe('um evento', () => {
  it('o pedido: aquele, com a versão, e o que o formulário mostra', async () => {
    responder([
      linha({
        tipo: 'Roda',
        descricao: 'D',
        data_fim: '2031-06-11T00:00:00+00:00',
        local: 'L',
        observacao: 'O',
        inscricao_url: 'https://exemplo.org/',
        publicado: true,
        autor_id: 'x',
      }),
    ])
    /* Estrito: no cartão, nem a versão, nem a situação, nem a autoria. */
    expect(await lerEventoDoPainel(ID, AGORA)).toStrictEqual({
      situacao: 'encontrado',
      lado: 'proximos',
      cartao: {
        id: ID,
        titulo: 'Título',
        tipo: 'Roda',
        descricao: 'D',
        dataEvento: '2031-06-10T22:00:00+00:00',
        dataFim: '2031-06-11T00:00:00+00:00',
        local: 'L',
        observacao: 'O',
        inscricaoUrl: 'https://exemplo.org/',
      },
      evento: {
        id: ID,
        valores: {
          titulo: 'Título',
          data: '2031-06-10',
          tipo: 'Roda',
          descricao: 'D',
          local: 'L',
          inicio: '19:00',
          fim: '21:00',
          observacao: 'O',
          inscricao_url: 'https://exemplo.org/',
        },
        fimFora: null,
        situacao: 'publicada',
        versao: VERSAO,
      },
    })
    expect(pedido()).toEqual({
      select:
        'id,titulo,tipo,descricao,data_evento,data_fim,local,observacao,inscricao_url,publicado,arquivado,alterado_em',
      id: `eq.${ID}`,
      limit: '1',
    })
  })

  it('sem hora e sem os opcionais, os campos vêm vazios, e não com 00:00', async () => {
    responder([linha({ data_evento: '2031-06-10T03:00:00+00:00', arquivado: true })])
    const vazios = {
      tipo: '',
      descricao: '',
      local: '',
      inicio: '',
      fim: '',
      observacao: '',
      inscricao_url: '',
    }
    expect(await lerEventoDoPainel(ID)).toMatchObject({
      evento: { valores: { data: '2031-06-10', ...vazios }, situacao: 'arquivada' },
    })
  })

  it('o fim em outro dia é dito, e não vai ao campo', async () => {
    responder([linha({ data_fim: '2031-06-12T15:00:00+00:00' })])
    expect(await lerEventoDoPainel(ID)).toMatchObject({
      evento: {
        valores: { inicio: '19:00', fim: '' },
        fimFora: { motivo: 'outro-dia', gravado: { dia: '12 de junho de 2031', hora: '12h00' } },
      },
    })
  })

  it('o cartão da confirmação passa pelas mesmas conferências do site', async () => {
    responder([
      linha({
        tipo: ' ',
        observacao: ' ',
        data_fim: '2031-06-12T15:00:00+00:00',
        inscricao_url: 'https://conhecido@outro.example/',
      }),
    ])
    expect(await lerEventoDoPainel(ID)).toMatchObject({
      cartao: { tipo: null, observacao: null, dataFim: null, inscricaoUrl: null },
    })
  })

  it.each([
    ['2031-06-10T03:00:00+00:00', 'proximos'],
    ['2031-06-10T02:59:59+00:00', 'anteriores'],
    ['2031-06-11T03:00:00+00:00', 'proximos'],
  ])('às 23h00 de 10/06 em Brasília, o de %s está em %s', async (data_evento, lado) => {
    responder([linha({ data_evento })])
    expect(await lerEventoDoPainel(ID, AGORA)).toMatchObject({ lado })
  })

  it('o que não existe', async () => {
    responder([])
    expect(await lerEventoDoPainel(ID)).toEqual({ situacao: 'nao-encontrado' })
  })

  it.each(['', 'novo', `${ID}x`, `${ID},id.neq.x`, '../entrar'])(
    'o identificador %j: não encontrado, sem pedido',
    async (id) => {
      expect(await lerEventoDoPainel(id)).toEqual({ situacao: 'nao-encontrado' })
      expect(await lerQuandoDaVersao(id, VERSAO)).toEqual({ situacao: 'mudou' })
      expect(painel.pedidos).toEqual([])
      semPedido += 2
    }
  )
})

describe('o início e o fim da versão aberta', () => {
  it.each([true, false])(
    'com publicado %s: o pedido leva a versão, e a resposta diz se está no site',
    async (publicado) => {
      const quando = { data_evento: '2031-06-10T22:00:00+00:00', data_fim: null }
      responder([{ ...quando, publicado }])
      expect(await lerQuandoDaVersao(ID, VERSAO)).toStrictEqual({
        situacao: 'encontrado',
        quando,
        publicado,
      })
      expect(pedido()).toEqual({
        select: 'data_evento,data_fim,publicado',
        id: `eq.${ID}`,
        alterado_em: `eq.${VERSAO}`,
        arquivado: 'eq.false',
        limit: '1',
      })
    }
  )

  it('nenhuma linha naquela versão: mudou', async () => {
    responder([])
    expect(await lerQuandoDaVersao(ID, VERSAO)).toEqual({ situacao: 'mudou' })
  })

  it.each(['', 'agora', `${VERSAO},id.neq.x`])('a versão %j: mudou, sem pedido', async (versao) => {
    expect(await lerQuandoDaVersao(ID, versao)).toEqual({ situacao: 'mudou' })
    expect(painel.pedidos).toEqual([])
    semPedido += 1
  })
})

describe.each([
  ['a lista', () => listarEventosDoPainel()],
  ['a lista com busca', () => listarEventosDoPainel(filtroDaLista({ busca: 'x' }))],
  ['um evento', () => lerEventoDoPainel(ID)],
  ['o início e o fim da versão', () => lerQuandoDaVersao(ID, VERSAO)],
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
    expect(painel.registro).toEqual([`[eventos] leitura indisponivel: ${categoria}`])
  })

  it('sem sessão: nada é pedido', async () => {
    aparelho.cookies.clear()
    expect(await ler()).toEqual(INDISPONIVEL)
    expect(painel.pedidos).toEqual([])
  })
})
