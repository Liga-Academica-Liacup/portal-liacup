// @vitest-environment node
/*
 * A escrita com contrato e o motivo da falha (change seguranca-do-painel, D5 e D6; LB-32,
 * LB-33). O cliente é o do Supabase de verdade, com a rede trocada por uma falsa, que conta os
 * pedidos e responde o que o caso mandar: "0 pedidos" aqui é zero chamada à rede.
 *
 * O que o banco de verdade responde está em `tests/banco/ciclo-de-vida.test.ts`.
 */
import { createClient } from '@supabase/supabase-js'
import {
  afterAll,
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
  type MockInstance,
} from 'vitest'
import {
  alterarComVersao,
  arquivar,
  criar,
  mudarSituacaoDoConteudo,
  restaurar,
  type ColecaoComSituacao,
} from './ciclo-de-vida'

const ONZE = [
  'noticias',
  'eventos',
  'conteudos_educativos',
  'projetos',
  'materiais',
  'leituras',
  'faq',
  'ligantes',
  'docentes',
  'galeria_albuns',
  'galeria_fotos',
]
const ID = '0b9f6a52-7a0e-4c57-9f0e-1d2c3b4a5f60'
const VERSAO = '2031-06-10T12:00:00+00:00'
const VERSAO_NOVA = '2031-06-10T12:05:00+00:00'
const MENSAGEM_DO_BANCO = 'detalhe-interno-do-banco'
const TEXTO = 'texto-que-a-pessoa-escreveu'

const rede = {
  pedidos: [] as { metodo: string; tabela: string; corpo: unknown }[],
  /** As condições de cada pedido, na mesma ordem. */
  condicoes: [] as Record<string, string>[],
  responder: (() => Promise.reject(new Error('sem resposta'))) as () => Promise<Response>,
}
const cliente = createClient('http://banco.invalid', 'chave-de-mentira', {
  auth: { persistSession: false, autoRefreshToken: false },
  global: {
    fetch: (endereco, opcoes) => {
      const { pathname, searchParams } = new URL(String(endereco))
      rede.pedidos.push({
        metodo: String(opcoes?.method),
        tabela: pathname.split('/').at(-1) ?? '',
        corpo: JSON.parse(String(opcoes?.body)),
      })
      rede.condicoes.push(Object.fromEntries(searchParams))
      return rede.responder()
    },
  },
})

const responder = (corpo: unknown, status = 200) => {
  rede.responder = () => Promise.resolve(Response.json(corpo, { status }))
}
const erroDoBanco = (code: string, status: number) =>
  responder({ code, message: MENSAGEM_DO_BANCO, details: TEXTO, hint: null }, status)

let registro: MockInstance<typeof console.error>
const linhasDoRegistro = () => registro.mock.calls.map((argumentos) => argumentos.join(' '))
let recusasSemPedido = 0

const alterar = (colecao: string, conteudo: unknown) =>
  alterarComVersao(cliente, colecao, ID, VERSAO, conteudo as Record<string, unknown>)

async function recusaSemPedido(colecao: string, conteudo: unknown, campo: string | null) {
  const resultado = await alterar(colecao, conteudo)
  expect(rede.pedidos, 'o banco recebeu pedido').toHaveLength(0)
  expect(resultado).toEqual({ ok: false, motivo: 'invalida', campo })
  expect(registro).toHaveBeenCalledTimes(1)
  recusasSemPedido += 1
}

beforeEach(() => {
  rede.pedidos = []
  rede.condicoes = []
  responder([{ alterado_em: VERSAO_NOVA }])
  registro = vi.spyOn(console, 'error').mockImplementation(() => {})
})
afterEach(() => {
  vi.useRealTimers()
  registro.mockRestore()
})
afterAll(() => {
  process.stdout.write(`Recusas por contrato, com 0 pedidos ao banco: ${recusasSemPedido}\n`)
})

describe('o que o contrato aceita', () => {
  it.each([
    [
      'noticias',
      {
        titulo: 'T',
        resumo: null,
        link_externo: 'https://exemplo.org/',
        data_noticia: '2028-02-29',
        categoria: 'paliativos',
        fonte: 'Diretoria de Comunicação',
        ordem: -1,
      },
    ],
    [
      'eventos',
      {
        titulo: 'T',
        descricao: null,
        data_evento: '2027-08-22T22:00:00.000Z',
        data_fim: '2027-08-23T00:00:00.000Z',
        tipo: 'Roda de conversa',
        local: 'Auditório',
        observacao: 'Aberto ao público',
        inscricao_url: null,
        ordem: 0,
      },
    ],
  ])('%s: todos os campos, num pedido só e sem mudar valor', async (colecao, conteudo) => {
    expect(await alterar(colecao, conteudo)).toEqual({ ok: true, alteradoEm: VERSAO_NOVA })
    expect(rede.pedidos).toEqual([{ metodo: 'PATCH', tabela: colecao, corpo: conteudo }])
    expect(registro).not.toHaveBeenCalled()
  })

  /* O emoji conta um no banco e dois no JavaScript. */
  it.each([
    ['noticias', 'titulo', 200],
    ['noticias', 'resumo', 500],
    ['noticias', 'fonte', 120],
    ['eventos', 'titulo', 200],
    ['eventos', 'descricao', 2_000],
    ['eventos', 'local', 200],
    ['eventos', 'tipo', 60],
    ['eventos', 'observacao', 120],
  ])('%s.%s: %i caracteres, também em emoji; um a mais não', async (colecao, campo, limite) => {
    for (const letra of ['x', '\u{1F98B}']) {
      expect((await alterar(colecao, { [campo]: letra.repeat(limite) })).ok).toBe(true)
      rede.pedidos = []
      registro.mockClear()
      await recusaSemPedido(colecao, { [campo]: letra.repeat(limite + 1) }, campo)
    }
  })

  it.each([
    ['noticias', 'link_externo'],
    ['eventos', 'inscricao_url'],
  ])('%s.%s: endereço de 2.000 caracteres; um a mais não', async (colecao, campo) => {
    const endereco = 'https://exemplo.org/'.padEnd(2_000, 'x')
    expect((await alterar(colecao, { [campo]: endereco })).ok).toBe(true)
    rede.pedidos = []
    await recusaSemPedido(colecao, { [campo]: `${endereco}x` }, campo)
  })

  it.each([
    ['noticias', 'link_externo'],
    ['eventos', 'inscricao_url'],
  ])('%s.%s: endereço com @ só no caminho', async (colecao, campo) => {
    expect((await alterar(colecao, { [campo]: 'https://exemplo.org/@perfil' })).ok).toBe(true)
    expect(rede.pedidos).toHaveLength(1)
  })
})

describe('o que o contrato recusa, sem pedido ao banco', () => {
  it.each([
    'autor_id',
    'id',
    'criado_em',
    'alterado_em',
    'arquivado',
    'corpo',
    'imagem_url',
    'inventado',
    'constructor',
    'toJSON',
  ])('noticias: o campo %s, junto com um permitido', async (campo) => {
    await recusaSemPedido('noticias', { titulo: 'T', [campo]: 'x' }, campo)
  })

  /* Change imagem-das-noticias, D10: só `mudarSituacaoDoConteudo` a grava, com a situação de partida. */
  it.each([true, false])(
    'noticias: a marca de publicada, %j, com e sem outro campo',
    async (publicado) => {
      await recusaSemPedido('noticias', { titulo: 'T', publicado }, 'publicado')
      registro.mockClear()
      await recusaSemPedido('noticias', { publicado }, 'publicado')
    }
  )

  /* Change painel-de-eventos, D3; o mesmo das notícias. */
  it.each(['publicado', 'arquivado', 'autor_id'])(
    'eventos: %s, com e sem outro campo',
    async (campo) => {
      for (const valor of [true, false]) {
        await recusaSemPedido('eventos', { titulo: 'T', [campo]: valor }, campo)
        registro.mockClear()
        await recusaSemPedido('eventos', { [campo]: valor }, campo)
        registro.mockClear()
      }
    }
  )

  it('a chave __proto__, como o JSON.parse a cria', async () => {
    await recusaSemPedido('noticias', JSON.parse('{"titulo":"T","__proto__":{}}'), '__proto__')
  })

  it.each([
    ['noticias', 'titulo', ''],
    ['noticias', 'titulo', null],
    ['noticias', 'titulo', undefined],
    ['noticias', 'titulo', 7],
    ['noticias', 'titulo', ['T']],
    ['noticias', 'titulo', 'com \u0000 nulo'],
    ['noticias', 'titulo', 'meio emoji \ud83e'],
    ['noticias', 'fonte', ''],
    ['noticias', 'link_externo', 'http://exemplo.org'],
    ['noticias', 'link_externo', 'javascript:alert(1)'],
    ['noticias', 'link_externo', ''],
    ['noticias', 'link_externo', 'https://'],
    ['noticias', 'link_externo', 'https:///caminho'],
    ['noticias', 'link_externo', 'https://semponto'],
    ['noticias', 'link_externo', 'https://...'],
    ['noticias', 'link_externo', 'https://a@b.org/'],
    ['noticias', 'link_externo', 'https://a:b@c.org/'],
    ['noticias', 'data_noticia', '2027-02-30'],
    ['noticias', 'data_noticia', '30/01/2027'],
    ['noticias', 'data_noticia', '0000-01-01'],
    ['noticias', 'data_noticia', null],
    ['noticias', 'categoria', 'Liga'],
    ['noticias', 'categoria', null],
    ['noticias', 'ordem', 1.5],
    ['noticias', 'ordem', '1'],
    ['noticias', 'ordem', 2_147_483_648],
    ['noticias', 'ordem', Number.NaN],
    ['noticias', 'publicado', 'true'],
    ['noticias', 'publicado', null],
    ['eventos', 'descricao', ''],
    ['eventos', 'local', ''],
    ['eventos', 'inscricao_url', 'http://exemplo.org'],
    ['eventos', 'inscricao_url', 'https://?a=b'],
    ['eventos', 'inscricao_url', 'https://...'],
    ['eventos', 'inscricao_url', 'https://a@b.org/'],
    ['eventos', 'inscricao_url', 'https://a:b@c.org/'],
    /* Sem fuso, o banco leria no fuso dele; fora da forma única, não veio da regra da data. */
    ['eventos', 'data_evento', '2027-08-22T19:00:00'],
    ['eventos', 'data_evento', '2027-08-22'],
    ['eventos', 'data_evento', '2027-02-30T03:00:00.000Z'],
    ['eventos', 'data_evento', 'infinity'],
    ['eventos', 'data_evento', null],
    ['eventos', 'data_fim', ''],
    ['eventos', 'data_fim', '21:00'],
    ['eventos', 'data_fim', '2027-08-22T21:00:00'],
    ['eventos', 'data_fim', 'infinity'],
    ['eventos', 'tipo', ''],
    ['eventos', 'tipo', ' \t'],
    ['eventos', 'observacao', ''],
    ['eventos', 'observacao', ' \n'],
  ])('%s.%s = %j', async (colecao, campo, valor) => {
    await recusaSemPedido(colecao, { [campo]: valor }, campo)
  })

  it.each([[{}], [[]], [null], ['texto']])('conteúdo sem campo nenhum: %j', async (conteudo) => {
    await recusaSemPedido('noticias', conteudo, null)
  })

  it.each([...ONZE.slice(2), 'mensagens', 'constructor'])(
    'a coleção sem contrato: %s',
    async (colecao) => {
      await recusaSemPedido(colecao, { titulo: 'T' }, null)
    }
  )
})

/** A linha certa, na versão que a pessoa abriu. */
const ACHAR = { id: `eq.${ID}`, alterado_em: `eq.${VERSAO}`, select: 'alterado_em' }

describe('arquivar e restaurar nas nove coleções que não são a das notícias nem a dos eventos', () => {
  it.each(ONZE.slice(2))('%s: o pedido só leva `arquivado`', async (colecao) => {
    expect((await arquivar(cliente, colecao, ID, VERSAO)).ok).toBe(true)
    expect((await restaurar(cliente, colecao, ID, VERSAO)).ok).toBe(true)
    expect(rede.pedidos).toEqual([
      { metodo: 'PATCH', tabela: colecao, corpo: { arquivado: true } },
      { metodo: 'PATCH', tabela: colecao, corpo: { arquivado: false } },
    ])
  })

  /* As notícias e os eventos têm a função deles (changes publicar-noticias, D1, e publicar-eventos, D2). */
  it.each(['noticias', 'eventos', 'mensagens', 'constructor', 'inventada'])(
    '%s não é uma das nove',
    async (colecao) => {
      for (const mudar of [arquivar, restaurar]) {
        expect(await mudar(cliente, colecao, ID, VERSAO)).toEqual({
          ok: false,
          motivo: 'invalida',
          campo: null,
        })
      }
      expect(rede.pedidos).toHaveLength(0)
    }
  )
})

/* Changes publicar-noticias, D1, e publicar-eventos, D2. A prova com o banco está em tests/banco/ciclo-de-vida.test.ts. */
describe.each([
  ['da notícia', 'noticias'],
  ['do evento', 'eventos'],
] as const)('mudar a situação %s', (_nome, colecao) => {
  it.each([
    ['publicar', { arquivado: 'eq.false', publicado: 'eq.false' }, { publicado: true }],
    ['tirar-do-ar', { arquivado: 'eq.false', publicado: 'eq.true' }, { publicado: false }],
    ['arquivar', { arquivado: 'eq.false' }, { arquivado: true, publicado: false }],
    ['restaurar', { arquivado: 'eq.true' }, { arquivado: false, publicado: false }],
  ] as const)('%s: a versão e a situação vão no pedido que grava', async (acao, de, corpo) => {
    expect(await mudarSituacaoDoConteudo(cliente, colecao, acao, ID, VERSAO)).toEqual({
      ok: true,
      alteradoEm: VERSAO_NOVA,
    })
    expect(rede.pedidos).toEqual([{ metodo: 'PATCH', tabela: colecao, corpo }])
    expect(rede.condicoes).toEqual([{ ...ACHAR, ...de }])
  })

  it('nenhuma linha bate: conflito, com uma linha fixa no registro', async () => {
    responder([])
    expect(await mudarSituacaoDoConteudo(cliente, colecao, 'publicar', ID, VERSAO)).toMatchObject({
      ok: false,
      motivo: 'conflito',
    })
    expect(linhasDoRegistro()).toEqual([`[${colecao}] escrita nao feita: conflito`])
  })
})

describe('mudar a situação, e salvar', () => {
  /* O tipo já recusa: isto é para quem chega de fora dele. */
  it.each([...ONZE.slice(2), 'mensagens', 'constructor', 'inventada'])(
    '%s não se publica: recusada, sem pedido ao banco',
    async (colecao) => {
      for (const acao of ['publicar', 'tirar-do-ar', 'arquivar', 'restaurar'] as const)
        expect(
          await mudarSituacaoDoConteudo(cliente, colecao as ColecaoComSituacao, acao, ID, VERSAO)
        ).toEqual({ ok: false, motivo: 'invalida', campo: null })
      expect(rede.pedidos).toHaveLength(0)
    }
  )

  it('salvar uma notícia ou um evento pede que não esteja arquivado, no comando que grava', async () => {
    await alterar('noticias', { titulo: 'T' })
    await alterar('eventos', { titulo: 'T' })
    const deFora = { ...ACHAR, arquivado: 'eq.false' }
    expect(rede.condicoes).toEqual([deFora, deFora])
  })
})

describe('o motivo da falha', () => {
  const FALHAS: [string, () => void, string][] = [
    ['nenhuma linha com aquela versão', () => responder([]), 'conflito'],
    ['permissão negada', () => erroDoBanco('42501', 403), 'recusada'],
    ['sessão vencida', () => erroDoBanco('PGRST303', 401), 'recusada'],
    ['sessão que não vale', () => erroDoBanco('PGRST301', 401), 'recusada'],
    ['restrição da tabela', () => erroDoBanco('23514', 400), 'invalida'],
    ['valor obrigatório em falta', () => erroDoBanco('23502', 400), 'invalida'],
    ['erro de outro tipo', () => erroDoBanco('57014', 500), 'indisponivel'],
    [
      'chave do servidor errada',
      () => responder({ message: MENSAGEM_DO_BANCO }, 401),
      'indisponivel',
    ],
    ['serviço fora', () => responder({ message: MENSAGEM_DO_BANCO }, 503), 'indisponivel'],
    [
      'rede',
      () => {
        rede.responder = () => Promise.reject(new TypeError(MENSAGEM_DO_BANCO))
      },
      'indisponivel',
    ],
  ]

  it.each(FALHAS)('%s', async (_nome, preparar, motivo) => {
    preparar()
    const resultado = await alterar('noticias', { titulo: TEXTO })
    expect(resultado).toMatchObject({ ok: false, motivo })
    expect(JSON.stringify(resultado), 'a mensagem do banco saiu').not.toContain(MENSAGEM_DO_BANCO)
    /* A linha inteira, fixa: nem a mensagem, nem o conteúdo, nem o identificador cabem nela. */
    expect(linhasDoRegistro()).toEqual([`[noticias] escrita nao feita: ${motivo}`])
  })

  it('o conflito devolve o que a pessoa tentou salvar', async () => {
    responder([])
    expect(await alterar('noticias', { titulo: TEXTO })).toEqual({
      ok: false,
      motivo: 'conflito',
      conteudoTentado: { titulo: TEXTO },
    })
  })

  it('o banco que não responde: em 5 segundos, indisponível', async () => {
    vi.useFakeTimers()
    rede.responder = () => new Promise(() => {})
    const visto: { resultado: unknown } = { resultado: 'esperando' }
    void alterar('noticias', { titulo: TEXTO }).then((r) => (visto.resultado = r))
    await vi.advanceTimersByTimeAsync(4_999)
    expect(visto.resultado).toBe('esperando')
    await vi.advanceTimersByTimeAsync(1)
    expect(visto.resultado).toEqual({ ok: false, motivo: 'indisponivel' })
  })

  it('o nome de coleção que não existe não vai para o registro', async () => {
    await alterar(TEXTO, { titulo: 'T' })
    await arquivar(cliente, TEXTO, ID, VERSAO)
    expect(linhasDoRegistro()).toEqual([
      '[colecao desconhecida] escrita nao feita: invalida',
      '[colecao desconhecida] escrita nao feita: invalida',
    ])
  })

  it('o nome do campo recusado sai no resultado, e não no registro', async () => {
    await alterar('noticias', { [TEXTO]: 'x' })
    expect(linhasDoRegistro()).toEqual(['[noticias] escrita nao feita: invalida'])
  })
})

/* Change painel-de-noticias, D3; spec escrita-de-conteudo, "Criar passa pela mesma conferência". */
describe('criar', () => {
  const NOTICIA = { titulo: TEXTO, categoria: 'liga', resumo: 'R', data_noticia: '2031-06-10' }
  const EVENTO = { titulo: TEXTO, data_evento: '2031-06-10T22:00:00.000Z' }

  it('num pedido só, com os campos do contrato, e devolve o identificador do banco', async () => {
    responder([{ id: ID }], 201)
    expect(await criar(cliente, 'noticias', NOTICIA)).toEqual({ ok: true, id: ID })
    expect(rede.pedidos).toEqual([{ metodo: 'POST', tabela: 'noticias', corpo: NOTICIA }])
    expect(registro).not.toHaveBeenCalled()
  })

  it.each<[string, string, Record<string, unknown>, string[]]>([
    ['falta o título', 'noticias', { categoria: 'liga' }, ['titulo']],
    ['faltam os dois obrigatórios', 'noticias', { resumo: 'R' }, ['titulo', 'categoria']],
    ['nada veio', 'noticias', {}, ['titulo', 'categoria']],
    ['o identificador', 'noticias', { ...NOTICIA, id: ID }, ['id']],
    ['a autoria', 'noticias', { ...NOTICIA, autor_id: ID }, ['autor_id']],
    ['a data de criação', 'noticias', { ...NOTICIA, criado_em: VERSAO }, ['criado_em']],
    ['a situação de arquivada', 'noticias', { ...NOTICIA, arquivado: false }, ['arquivado']],
    ['a marca de publicada', 'noticias', { ...NOTICIA, publicado: true }, ['publicado']],
    ['a marca de não publicada', 'noticias', { ...NOTICIA, publicado: false }, ['publicado']],
    ['o evento já publicado', 'eventos', { ...EVENTO, publicado: true }, ['publicado']],
    ['a marca de não publicado', 'eventos', { ...EVENTO, publicado: false }, ['publicado']],
    ['o evento já arquivado', 'eventos', { ...EVENTO, arquivado: true }, ['arquivado']],
    ['o evento sem data', 'eventos', { titulo: 'T' }, ['data_evento']],
    ['dois errados', 'noticias', { ...NOTICIA, titulo: '', fonte: '' }, ['titulo', 'fonte']],
    ['coleção sem contrato', 'projetos', { titulo: 'T' }, []],
    ['coleção que não existe', TEXTO, { titulo: 'T' }, []],
  ])('%s: recusada, sem pedido, com cada campo', async (_caso, colecao, conteudo, campos) => {
    expect(await criar(cliente, colecao, conteudo)).toEqual({
      ok: false,
      motivo: 'invalida',
      campos,
    })
    expect(rede.pedidos, 'o banco recebeu pedido').toHaveLength(0)
    expect(linhasDoRegistro().join()).not.toContain(TEXTO)
    recusasSemPedido += 1
  })

  it.each([
    ['permissão negada', () => erroDoBanco('42501', 403), 'recusada'],
    ['sessão vencida', () => erroDoBanco('PGRST303', 401), 'recusada'],
    ['restrição da tabela', () => erroDoBanco('23514', 400), 'invalida'],
    ['serviço fora', () => responder({ message: MENSAGEM_DO_BANCO }, 503), 'indisponivel'],
    ['resposta sem a linha criada', () => responder([], 201), 'indisponivel'],
    [
      'rede',
      () => {
        rede.responder = () => Promise.reject(new TypeError(MENSAGEM_DO_BANCO))
      },
      'indisponivel',
    ],
  ])('%s: o motivo, sem a mensagem do banco', async (_caso, preparar, motivo) => {
    preparar()
    const resultado = await criar(cliente, 'noticias', NOTICIA)
    expect(resultado).toEqual({
      ok: false,
      motivo,
      ...(motivo === 'invalida' ? { campos: [] } : {}),
    })
    expect(linhasDoRegistro()).toEqual([`[noticias] escrita nao feita: ${motivo}`])
    expect(rede.pedidos, 'criar não se repete sozinho').toHaveLength(1)
  })

  it('o banco que não responde: em 5 segundos, indisponível', async () => {
    vi.useFakeTimers()
    rede.responder = () => new Promise(() => {})
    const visto: { resultado: unknown } = { resultado: 'esperando' }
    void criar(cliente, 'noticias', NOTICIA).then((r) => (visto.resultado = r))
    await vi.advanceTimersByTimeAsync(4_999)
    expect(visto.resultado).toBe('esperando')
    await vi.advanceTimersByTimeAsync(1)
    expect(visto.resultado).toEqual({ ok: false, motivo: 'indisponivel' })
  })
})
