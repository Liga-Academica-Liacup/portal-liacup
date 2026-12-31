/*
 * A leitura pública das notícias (change leitura-de-noticias-e-eventos, D1 a D3), com o
 * banco falso: nenhum caso fala com a rede.
 *
 * O banco falso troca o módulo dos clientes. O construtor de consulta registra cada
 * chamada e, quando é aguardado, devolve `banco.resposta`. O cliente de serviço falso
 * conta a chamada e lança: a leitura que o criar fica vermelha.
 *
 * O `unstable_cache` é uma passagem direta, porque fora do Next ele lança. O pedido em curso e a
 * pausa são do módulo da camada: cada caso importa tudo de novo.
 */
import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest'

const guardadas = vi.hoisted(() => ({ nomes: [] as string[] }))
vi.mock('next/cache', () => ({
  unstable_cache: <T>(funcao: T, [nome]: string[]) => {
    guardadas.nomes.push(nome!)
    return funcao
  },
}))

type Resposta = { data: unknown; error: unknown; status: number }

const banco = vi.hoisted(() => ({
  resposta: Promise.resolve({ data: [], error: null, status: 200 }) as Promise<Resposta>,
  chamadas: [] as [string, ...unknown[]][],
  sinal: null as AbortSignal | null,
  semConfiguracao: false,
  servicoCriado: 0,
}))

vi.mock('@/lib/supabase/servidor', () => {
  const consulta: Record<string, unknown> = {}
  for (const metodo of ['from', 'select', 'eq', 'order', 'limit', 'abortSignal']) {
    consulta[metodo] = (...argumentos: unknown[]) => {
      banco.chamadas.push([metodo, ...argumentos])
      if (metodo === 'abortSignal') banco.sinal = argumentos[0] as AbortSignal
      return consulta
    }
  }
  consulta.then = (cumprir: (r: Resposta) => unknown, recusar: (e: unknown) => unknown) =>
    banco.resposta.then(cumprir, recusar)
  const cliente = () => {
    if (banco.semConfiguracao) throw new Error('Falta a variavel NEXT_PUBLIC_SUPABASE_URL')
    return consulta
  }
  return {
    criarClienteDeLeituraPublica: cliente,
    criarClienteDeServidor: cliente,
    criarClienteDeServico: () => {
      banco.servicoCriado += 1
      throw new Error('A leitura pública criou o cliente de serviço.')
    },
  }
})

const responder = (data: unknown, error: unknown = null, status = 200) => {
  banco.resposta = Promise.resolve({ data, error, status })
}
const chamadasDe = (metodo: string) =>
  banco.chamadas.filter(([nome]) => nome === metodo).map(([, ...argumentos]) => argumentos)

const linha = (endereco: string | null, extra: Record<string, unknown> = {}) => ({
  id: 'a',
  titulo: 'Título',
  resumo: null,
  foto_arquivo: null,
  foto_descricao: null,
  link_externo: endereco,
  data_noticia: '2026-08-01',
  categoria: 'liga',
  fonte: null,
  ...extra,
})

const FOTO = 'aaaaaaaa-0000-4000-8000-000000000001'
const MENSAGEM_DO_BANCO = 'relation "noticias" detalhe-interno-do-banco'
let registro: MockInstance<typeof console.error>
let listarNoticiasPublicadas: (typeof import('./dados'))['listarNoticiasPublicadas']

beforeEach(async () => {
  vi.resetModules()
  ;({ listarNoticiasPublicadas } = await import('./dados'))
  responder([])
  banco.chamadas = []
  banco.sinal = null
  banco.semConfiguracao = false
  registro = vi.spyOn(console, 'error').mockImplementation(() => {})
})

afterEach(() => {
  vi.useRealTimers()
  registro.mockRestore()
  expect(banco.servicoCriado, 'a leitura criou o cliente de serviço').toBe(0)
})

describe('o pedido ao banco', () => {
  it('só as colunas do cartão, com categoria e fonte, sem corpo nem autoria', async () => {
    await listarNoticiasPublicadas({ limite: 5 })
    expect(chamadasDe('from')).toEqual([['noticias']])
    expect(chamadasDe('select')).toEqual([
      [
        'id, titulo, resumo, foto_arquivo, foto_descricao, link_externo, data_noticia, categoria, fonte',
      ],
    ])
  })

  /* Os nomes de antes da foto guardam o formato velho, e atravessam a implantação. */
  it('o nome de cada lista guardada é novo, e um para cada consulta', async () => {
    guardadas.nomes = []
    await listarNoticiasPublicadas({ limite: 5 })
    await listarNoticiasPublicadas({ limite: 5, categoria: 'liga' })
    await listarNoticiasPublicadas({ limite: 5, categoria: 'paliativos' })
    expect(guardadas.nomes).toEqual([
      'noticias-com-foto',
      'noticias-com-foto-liga',
      'noticias-com-foto-paliativos',
    ])
  })

  it('só publicadas e não arquivadas', async () => {
    await listarNoticiasPublicadas({ limite: 5 })
    expect(chamadasDe('eq')).toEqual([
      ['publicado', true],
      ['arquivado', false],
    ])
  })

  it('da data mais nova, depois pela ordem, depois pelo identificador', async () => {
    await listarNoticiasPublicadas({ limite: 5 })
    expect(chamadasDe('order')).toEqual([
      ['data_noticia', { ascending: false }],
      ['ordem', { ascending: true }],
      ['id', { ascending: true }],
    ])
  })

  /* A resposta falsa traz 60, mais que o teto: quem corta é a camada, e não só o banco. */
  it.each([
    [2, 2],
    [50, 50],
    [80, 50],
  ])('pedidas %i, vêm %i, e o pedido ao banco é sempre de 50', async (pedido, esperado) => {
    responder(Array.from({ length: 60 }, (_, n) => linha(null, { id: `n${n}` })))
    const resultado = await listarNoticiasPublicadas({ limite: pedido })
    expect(chamadasDe('limit')).toEqual([[50]])
    expect(resultado).toMatchObject({
      itens: Array.from({ length: esperado }, (_, n) => ({ id: `n${n}` })),
    })
  })

  it('a leitura da inicial (3) e a da página (50), juntas, são 1 pedido', async () => {
    responder(['a', 'b', 'c', 'd'].map((id) => linha(null, { id })))
    const [daInicial, daPagina] = await Promise.all([
      listarNoticiasPublicadas({ limite: 3, esperaMaxima: 1_500 }),
      listarNoticiasPublicadas({ limite: 50 }),
    ])
    expect(chamadasDe('from')).toHaveLength(1)
    expect(daInicial).toMatchObject({ itens: [{ id: 'a' }, { id: 'b' }, { id: 'c' }] })
    expect(daPagina).toMatchObject({ itens: [{}, {}, {}, { id: 'd' }] })
  })

  it('todas e cada categoria, juntas, são um pedido cada', async () => {
    await Promise.all([
      listarNoticiasPublicadas({ limite: 50 }),
      listarNoticiasPublicadas({ limite: 50, categoria: 'liga' }),
      listarNoticiasPublicadas({ limite: 50, categoria: 'paliativos' }),
      listarNoticiasPublicadas({ limite: 50, categoria: 'liga' }),
    ])
    expect(chamadasDe('from')).toHaveLength(3)
    expect(chamadasDe('eq').filter(([coluna]) => coluna === 'categoria')).toEqual([
      ['categoria', 'liga'],
      ['categoria', 'paliativos'],
    ])
  })

  it.each([0, -1, 1.5, Number.NaN])('limite %d é erro de programação, antes do pedido', (n) => {
    expect(() => listarNoticiasPublicadas({ limite: n })).toThrow(/limite/)
    expect(banco.chamadas).toEqual([])
  })
})

describe('o que sai', () => {
  it('coluna a mais que o banco mande não sai', async () => {
    responder([
      linha('https://example.com/a', {
        autor_id: 'x',
        corpo: 'texto',
        ordem: 1,
        imagem_url: 'https://example.com/a.png',
      }),
    ])
    expect(await listarNoticiasPublicadas({ limite: 5 })).toEqual({
      situacao: 'disponivel',
      itens: [
        {
          id: 'a',
          titulo: 'Título',
          resumo: null,
          foto: null,
          linkExterno: 'https://example.com/a',
          dataNoticia: '2026-08-01',
          categoria: 'liga',
          fonte: null,
        },
      ],
    })
  })

  it.each([
    'javascript:alert(1)',
    'http://example.com/a',
    ' https://example.com/a',
    '//example.com/a',
    'data:text/html,a',
    '',
    'https://',
    'https:///caminho',
    'https://semponto',
    'https://...',
    'https://a@b.org/',
    'https://a:b@c.org/',
  ])('devolve a notícia sem o endereço %j', async (endereco) => {
    responder([linha(endereco)])
    const resultado = await listarNoticiasPublicadas({ limite: 5 })
    expect(resultado).toMatchObject({
      situacao: 'disponivel',
      itens: [{ linkExterno: null }],
    })
  })

  it('o endereço com @ só no caminho chega inteiro', async () => {
    responder([linha('https://exemplo.org/@perfil')])
    expect(await listarNoticiasPublicadas({ limite: 5 })).toMatchObject({
      itens: [{ linkExterno: 'https://exemplo.org/@perfil' }],
    })
  })

  /* Change imagem-das-noticias, D8: nunca um endereço, que depende do lado. */
  it('com foto, o identificador e a descrição dela', async () => {
    responder([linha(null, { foto_arquivo: FOTO, foto_descricao: 'Uma roda' })])
    expect(await listarNoticiasPublicadas({ limite: 5 })).toMatchObject({
      itens: [{ foto: { arquivo: FOTO, descricao: 'Uma roda' } }],
    })
  })

  it.each([
    [null, 'Uma roda'],
    [FOTO, null],
    [FOTO, ''],
    [`${FOTO}.png`, 'Uma roda'],
    ['https://example.com/i.png', 'Uma roda'],
    ['../../entrar', 'Uma roda'],
  ])('com a foto %j e a descrição %j, vem sem as duas', async (arquivo, descricao) => {
    responder([linha(null, { foto_arquivo: arquivo, foto_descricao: descricao })])
    expect(await listarNoticiasPublicadas({ limite: 5 })).toMatchObject({ itens: [{ foto: null }] })
  })

  it('nenhuma notícia é disponível com nenhum item, e não indisponível', async () => {
    responder([])
    expect(await listarNoticiasPublicadas({ limite: 5 })).toEqual({
      situacao: 'disponivel',
      itens: [],
    })
  })
})

describe('o banco indisponível', () => {
  const INDISPONIVEL = { situacao: 'indisponivel' }

  it('o banco responde com erro', async () => {
    responder(null, { message: MENSAGEM_DO_BANCO, code: 'PGRST002' }, 503)
    const resultado = await listarNoticiasPublicadas({ limite: 5 })
    expect(resultado).toEqual(INDISPONIVEL)
    expect(JSON.stringify(resultado)).not.toContain('detalhe-interno')
    expect(registro).toHaveBeenCalledWith(
      '[noticias] leitura indisponivel: resposta do banco (503)'
    )
  })

  it('o pedido não chega (rede)', async () => {
    responder(null, { message: `TypeError: fetch failed ${MENSAGEM_DO_BANCO}`, code: '' }, 0)
    expect(await listarNoticiasPublicadas({ limite: 5 })).toEqual(INDISPONIVEL)
    expect(registro).toHaveBeenCalledWith('[noticias] leitura indisponivel: rede')
  })

  it('o banco não responde em 5 segundos, e o pedido é cancelado', async () => {
    vi.useFakeTimers()
    banco.resposta = new Promise(() => {})
    let resultado: unknown = 'ainda esperando'
    void listarNoticiasPublicadas({ limite: 5 }).then((r) => (resultado = r))
    await vi.advanceTimersByTimeAsync(4_999)
    expect(resultado).toBe('ainda esperando')
    expect(banco.sinal?.aborted).toBe(false)
    await vi.advanceTimersByTimeAsync(1)
    expect(resultado).toEqual(INDISPONIVEL)
    expect(banco.sinal?.aborted).toBe(true)
    expect(registro).toHaveBeenCalledWith('[noticias] leitura indisponivel: tempo esgotado')
  })

  it('com `esperaMaxima`, indisponível nela, e o pedido só é cancelado aos 5 segundos', async () => {
    vi.useFakeTimers()
    banco.resposta = new Promise(() => {})
    let resultado: unknown = 'ainda esperando'
    void listarNoticiasPublicadas({ limite: 3, esperaMaxima: 1_500 }).then((r) => (resultado = r))
    await vi.advanceTimersByTimeAsync(1_499)
    expect(resultado).toBe('ainda esperando')
    await vi.advanceTimersByTimeAsync(1)
    expect(resultado).toEqual(INDISPONIVEL)
    expect(banco.sinal?.aborted).toBe(false)
    await vi.advanceTimersByTimeAsync(3_500)
    expect(banco.sinal?.aborted).toBe(true)
  })

  it('falta o endereço ou a chave pública', async () => {
    banco.semConfiguracao = true
    expect(await listarNoticiasPublicadas({ limite: 5 })).toEqual(INDISPONIVEL)
    expect(registro).toHaveBeenCalledWith('[noticias] leitura indisponivel: configuração ausente')
  })

  it('nunca lança, nem quando o pedido rejeita', async () => {
    banco.resposta = Promise.reject(new Error(MENSAGEM_DO_BANCO))
    await expect(listarNoticiasPublicadas({ limite: 5 })).resolves.toEqual(INDISPONIVEL)
  })

  it('o registro do servidor não leva a mensagem do banco nem valor de configuração', async () => {
    banco.semConfiguracao = true
    await listarNoticiasPublicadas({ limite: 5 })
    banco.semConfiguracao = false
    responder(null, { message: MENSAGEM_DO_BANCO, code: 'PGRST002' }, 503)
    /* Outra lista: a primeira está na pausa. */
    await listarNoticiasPublicadas({ limite: 5, categoria: 'liga' })
    const linhas = registro.mock.calls.map((argumentos) => argumentos.join(' '))
    expect(linhas).toHaveLength(2)
    for (const texto of linhas) {
      expect(texto).not.toContain('detalhe-interno')
      expect(texto).not.toContain('NEXT_PUBLIC')
    }
  })
})

/*
 * A categoria e a fonte (change pagina-noticias, D4). Com a categoria pedida, o filtro vai
 * na consulta ao banco, depois dos dois filtros de publicação, e o limite vale dentro dela.
 */
describe('a categoria e a fonte', () => {
  it.each(['liga', 'paliativos'] as const)(
    'com a categoria %s, o filtro vai ao banco, com o mesmo teto e a mesma ordem',
    async (categoria) => {
      await listarNoticiasPublicadas({ limite: 2, categoria })
      expect(chamadasDe('eq')).toEqual([
        ['publicado', true],
        ['arquivado', false],
        ['categoria', categoria],
      ])
      expect(chamadasDe('limit')).toEqual([[50]])
      expect(chamadasDe('order')).toHaveLength(3)
    }
  )

  it('sem categoria, nenhum filtro de categoria', async () => {
    await listarNoticiasPublicadas({ limite: 5 })
    expect(chamadasDe('eq').map(([coluna]) => coluna)).not.toContain('categoria')
  })

  it('cada notícia sai com a categoria e a fonte', async () => {
    responder([
      linha(null, { id: 'a', categoria: 'liga', fonte: 'Diretoria de Comunicação' }),
      linha(null, { id: 'b', categoria: 'paliativos', fonte: null }),
    ])
    const resultado = await listarNoticiasPublicadas({ limite: 5 })
    expect(resultado).toMatchObject({
      situacao: 'disponivel',
      itens: [
        { id: 'a', categoria: 'liga', fonte: 'Diretoria de Comunicação' },
        { id: 'b', categoria: 'paliativos', fonte: null },
      ],
    })
  })

  it('código de categoria que o site não conhece sai como nulo, e a notícia continua', async () => {
    responder([linha(null, { categoria: 'outra' })])
    expect(await listarNoticiasPublicadas({ limite: 5 })).toMatchObject({
      situacao: 'disponivel',
      itens: [{ id: 'a', categoria: null }],
    })
  })

  it('categoria pedida sem notícia é disponível com nenhum item, e não indisponível', async () => {
    responder([])
    expect(await listarNoticiasPublicadas({ limite: 5, categoria: 'paliativos' })).toEqual({
      situacao: 'disponivel',
      itens: [],
    })
  })
})
