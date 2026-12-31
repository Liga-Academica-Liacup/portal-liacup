/*
 * A leitura pública dos eventos (change banco-sempre-acordado, D4), com o banco falso: nenhum
 * caso fala com a rede. Mesma forma do teste das notícias: o construtor de consulta registra cada
 * chamada e devolve `banco.resposta`, na ordem em que o caso a escreve; o cliente de serviço falso
 * conta a chamada e lança.
 *
 * O `unstable_cache` é uma passagem direta, porque fora do Next ele lança. O pedido em curso e a
 * pausa são do módulo da camada: cada caso importa tudo de novo.
 */
import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest'

/** O nome de cada lista que se guardou. */
const guardadas = vi.hoisted(() => ({ nomes: [] as string[][] }))
vi.mock('next/cache', () => ({
  unstable_cache: <T>(funcao: T, nome: string[]) => {
    guardadas.nomes.push(nome)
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
  for (const metodo of ['from', 'select', 'eq', 'gte', 'lt', 'order', 'limit', 'abortSignal']) {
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

const linha = (inscricao: string | null, extra: Record<string, unknown> = {}) => ({
  id: 'e',
  titulo: 'Evento',
  tipo: null,
  descricao: null,
  data_evento: '2031-06-11T03:30:00+00:00',
  data_fim: null,
  local: 'Auditório',
  observacao: null,
  inscricao_url: inscricao,
  ...extra,
})

const MENSAGEM_DO_BANCO = 'relation "eventos" detalhe-interno-do-banco'
/** 22h de D em Brasília, que já é D+1 em UTC: a fronteira é a meia-noite de D. */
const AS_22H_DE_D = new Date('2031-06-10T22:00:00-03:00')
let registro: MockInstance<typeof console.error>
let dados: typeof import('./dados')

const evento = (id: string, data_evento: string) => linha(null, { id, data_evento })
const ids = (resultado: { situacao: string; itens?: { id: string }[] }) => {
  expect(resultado.situacao).toBe('disponivel')
  return resultado.itens?.map((item) => item.id)
}
/** As duas listas, lidas no mesmo instante. */
const osDoisLados = async (agora: Date, limite = 50) => ({
  proximos: ids(await dados.listarProximosEventos({ limite, agora })),
  anteriores: ids(await dados.listarEventosAnteriores({ limite, agora })),
})

beforeEach(async () => {
  vi.resetModules()
  dados = await import('./dados')
  responder([])
  banco.chamadas = []
  guardadas.nomes = []
  banco.sinal = null
  banco.semConfiguracao = false
  registro = vi.spyOn(console, 'error').mockImplementation(() => {})
})

afterEach(() => {
  vi.useRealTimers()
  registro.mockRestore()
  expect(banco.servicoCriado, 'a leitura criou o cliente de serviço').toBe(0)
})

describe('uma leitura só, dividida a cada visita', () => {
  it('nenhuma data no pedido: do futuro para o passado, no máximo 100', async () => {
    await dados.listarProximosEventos({ limite: 5, agora: AS_22H_DE_D })
    await dados.listarEventosAnteriores({ limite: 5, agora: AS_22H_DE_D })
    await dados.listarEventosDaInicial({ limite: 3, agora: AS_22H_DE_D })
    const umaLeitura = banco.chamadas.slice(0, banco.chamadas.length / 3)
    expect(umaLeitura.map(([metodo]) => metodo)).not.toContain('gte')
    expect(umaLeitura.map(([metodo]) => metodo)).not.toContain('lt')
    expect(JSON.stringify(banco.chamadas)).not.toContain('2031')
    expect(umaLeitura.filter(([metodo]) => metodo === 'order')).toEqual([
      ['order', 'data_evento', { ascending: false }],
      ['order', 'ordem', { ascending: true }],
      ['order', 'id', { ascending: true }],
    ])
    expect(chamadasDe('limit')).toEqual([[100], [100], [100]])
  })

  it('as duas abas e a inicial, juntas, são 1 pedido', async () => {
    responder([evento('futuro', '2031-07-01T12:00:00+00:00')])
    await Promise.all([
      dados.listarProximosEventos({ limite: 50 }),
      dados.listarEventosAnteriores({ limite: 50 }),
      dados.listarEventosDaInicial({ limite: 3, esperaMaxima: 1_500 }),
    ])
    expect(chamadasDe('from')).toEqual([['eventos']])
  })

  it('a mesma resposta às 23h59 e às 00h01: o evento do dia muda de lista', async () => {
    responder([
      evento('amanha-0h30', '2031-06-11T03:30:00+00:00'),
      evento('hoje-22h', '2031-06-11T01:00:00+00:00'),
      evento('ontem-22h', '2031-06-10T01:00:00+00:00'),
    ])
    expect(await osDoisLados(new Date('2031-06-10T23:59:00-03:00'))).toEqual({
      proximos: ['hoje-22h', 'amanha-0h30'],
      anteriores: ['ontem-22h'],
    })
    expect(await osDoisLados(new Date('2031-06-11T00:01:00-03:00'))).toEqual({
      proximos: ['amanha-0h30'],
      anteriores: ['hoje-22h', 'ontem-22h'],
    })
  })

  it('sem `agora`, vale o relógio de cada visita', async () => {
    responder([evento('hoje-22h', '2031-06-11T01:00:00+00:00')])
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date('2031-06-10T23:59:00-03:00'))
    expect(ids(await dados.listarProximosEventos({ limite: 5 }))).toEqual(['hoje-22h'])
    vi.setSystemTime(new Date('2031-06-11T00:01:00-03:00'))
    expect(ids(await dados.listarProximosEventos({ limite: 5 }))).toEqual([])
    expect(ids(await dados.listarEventosAnteriores({ limite: 5 }))).toEqual(['hoje-22h'])
  })

  it('na mesma data, a ordem do banco fica nas duas listas', async () => {
    responder([
      evento('longe', '2031-07-01T12:00:00+00:00'),
      evento('perto-ordem-1', '2031-06-12T12:00:00+00:00'),
      evento('perto-ordem-2', '2031-06-12T12:00:00+00:00'),
      evento('passado-ordem-1', '2031-06-01T12:00:00+00:00'),
      evento('passado-ordem-2', '2031-06-01T12:00:00+00:00'),
    ])
    expect(await osDoisLados(AS_22H_DE_D)).toEqual({
      proximos: ['perto-ordem-1', 'perto-ordem-2', 'longe'],
      anteriores: ['passado-ordem-1', 'passado-ordem-2'],
    })
  })

  it('60 futuros e 40 passados: os 50 mais perto, e os 40', async () => {
    const dia = (n: number) => new Date(AS_22H_DE_D.getTime() + n * 86_400_000).toISOString()
    const futuros = Array.from({ length: 60 }, (_, n) => evento(`f${60 - n}`, dia(60 - n)))
    const passados = Array.from({ length: 40 }, (_, n) => evento(`p${n + 1}`, dia(-n - 1)))
    responder([...futuros, ...passados])
    const { proximos, anteriores } = await osDoisLados(AS_22H_DE_D, 80)
    expect(proximos).toEqual(Array.from({ length: 50 }, (_, n) => `f${n + 1}`))
    expect(anteriores).toEqual(Array.from({ length: 40 }, (_, n) => `p${n + 1}`))
    const { proximos: dois, anteriores: tres } = await osDoisLados(AS_22H_DE_D, 2)
    expect([dois, tres]).toEqual([
      ['f1', 'f2'],
      ['p1', 'p2'],
    ])
  })
})

/* A linha padrão é futura. Em anteriores, a visita é depois dela. */
describe.each([
  ['listarProximosEventos', AS_22H_DE_D],
  ['listarEventosAnteriores', new Date('2031-06-20T12:00:00-03:00')],
] as const)('%s', (nome, agora) => {
  const listar = (opcoes: Parameters<typeof dados.listarProximosEventos>[0]) => dados[nome](opcoes)
  const ler = () => listar({ limite: 5, agora })
  const INDISPONIVEL = { situacao: 'indisponivel' }

  it('só as colunas públicas, só publicados e não arquivados', async () => {
    await ler()
    expect(chamadasDe('from')).toEqual([['eventos']])
    expect(chamadasDe('select')).toEqual([
      ['id, titulo, tipo, descricao, data_evento, data_fim, local, observacao, inscricao_url'],
    ])
    expect(chamadasDe('eq')).toEqual([
      ['publicado', true],
      ['arquivado', false],
    ])
  })

  it.each([0, 1.5])('limite %d é erro de programação, antes do pedido', (n) => {
    expect(() => listar({ limite: n, agora })).toThrow(/limite/)
    expect(banco.chamadas).toEqual([])
  })

  it('coluna a mais não sai, e a inscrição https chega inteira', async () => {
    responder([
      linha('https://example.com/i', {
        autor_id: 'x',
        ordem: 1,
        publicado: true,
        alterado_em: '2031-06-01T12:00:00+00:00',
      }),
    ])
    expect(await ler()).toEqual({
      situacao: 'disponivel',
      itens: [
        {
          id: 'e',
          titulo: 'Evento',
          tipo: null,
          descricao: null,
          dataEvento: '2031-06-11T03:30:00+00:00',
          dataFim: null,
          local: 'Auditório',
          observacao: null,
          inscricaoUrl: 'https://example.com/i',
        },
      ],
    })
  })

  it('o tipo, o fim e a observação saem', async () => {
    responder([
      linha(null, {
        tipo: 'Roda de conversa',
        data_fim: '2031-06-11T05:00:00+00:00',
        observacao: 'Aberto ao público',
      }),
    ])
    expect(await ler()).toMatchObject({
      itens: [
        {
          tipo: 'Roda de conversa',
          dataFim: '2031-06-11T05:00:00+00:00',
          observacao: 'Aberto ao público',
        },
      ],
    })
  })

  it.each(['', '   ', '\n\t', '\u00a0'])(
    'o texto %j vale como vazio em cada parte',
    async (texto) => {
      responder([linha(null, { tipo: texto, descricao: texto, local: texto, observacao: texto })])
      expect(await ler()).toMatchObject({
        itens: [{ tipo: null, descricao: null, local: null, observacao: null }],
      })
    }
  )

  it.each([
    ['em outro dia', { data_fim: '2031-06-12T12:00:00+00:00' }],
    [
      'sem hora de início',
      { data_evento: '2031-06-11T03:00:00+00:00', data_fim: '2031-06-11T12:00:00+00:00' },
    ],
    ['igual ao início', { data_fim: '2031-06-11T03:30:00+00:00' }],
    ['que não é um instante', { data_fim: 'infinity' }],
  ])('o fim %s não sai, e o evento, sim', async (_caso, quando) => {
    responder([linha(null, quando)])
    expect(await ler()).toMatchObject({ itens: [{ id: 'e', dataFim: null }] })
  })

  /* Com o nome de antes, `eventos`, o código novo leria a resposta que o anterior guardou, sem os três campos. */
  it('a lista guardada tem o nome novo, e um só', async () => {
    await ler()
    expect(guardadas.nomes).toEqual([['eventos-com-tipo-fim-e-observacao']])
  })

  it.each([
    'javascript:alert(1)',
    'http://example.com/i',
    'https://',
    'https://a',
    '',
    'https://...',
    'https://a@b.org/',
    'https://a:b@c.org/',
  ])('inscrição %j sai vazia', async (inscricao) => {
    responder([linha(inscricao)])
    expect(await ler()).toMatchObject({ itens: [{ inscricaoUrl: null }] })
  })

  it('a inscrição com @ só no caminho chega inteira', async () => {
    responder([linha('https://exemplo.org/@perfil')])
    expect(await ler()).toMatchObject({
      itens: [{ inscricaoUrl: 'https://exemplo.org/@perfil' }],
    })
  })

  it('nenhum evento é disponível com nenhum item', async () => {
    expect(await ler()).toEqual({ situacao: 'disponivel', itens: [] })
  })

  it('o banco responde com erro, sem a mensagem no resultado nem no registro', async () => {
    responder(null, { message: MENSAGEM_DO_BANCO, code: 'PGRST301' }, 401)
    const resultado = await ler()
    expect(resultado).toEqual(INDISPONIVEL)
    expect(JSON.stringify(resultado)).not.toContain('detalhe-interno')
    expect(registro).toHaveBeenCalledWith('[eventos] leitura indisponivel: resposta do banco (401)')
  })

  it('o pedido não chega (rede)', async () => {
    responder(null, { message: `TypeError: fetch failed ${MENSAGEM_DO_BANCO}`, code: '' }, 0)
    expect(await ler()).toEqual(INDISPONIVEL)
    expect(registro).toHaveBeenCalledWith('[eventos] leitura indisponivel: rede')
  })

  it('o banco não responde em 5 segundos, e o pedido é cancelado', async () => {
    vi.useFakeTimers()
    banco.resposta = new Promise(() => {})
    let resultado: unknown = 'ainda esperando'
    void ler().then((r) => (resultado = r))
    await vi.advanceTimersByTimeAsync(4_999)
    expect(resultado).toBe('ainda esperando')
    await vi.advanceTimersByTimeAsync(1)
    expect(resultado).toEqual(INDISPONIVEL)
    expect(banco.sinal?.aborted).toBe(true)
  })

  it('com `esperaMaxima`, indisponível nela, e o pedido só é cancelado aos 5 segundos', async () => {
    vi.useFakeTimers()
    banco.resposta = new Promise(() => {})
    let resultado: unknown = 'ainda esperando'
    void listar({ limite: 3, agora, esperaMaxima: 1_500 }).then((r) => (resultado = r))
    await vi.advanceTimersByTimeAsync(1_499)
    expect(resultado).toBe('ainda esperando')
    await vi.advanceTimersByTimeAsync(1)
    expect(resultado).toEqual(INDISPONIVEL)
    expect(banco.sinal?.aborted).toBe(false)
    await vi.advanceTimersByTimeAsync(3_500)
    expect(banco.sinal?.aborted).toBe(true)
  })

  it('falta o endereço ou a chave pública, sem lançar', async () => {
    banco.semConfiguracao = true
    expect(await ler()).toEqual(INDISPONIVEL)
    expect(registro).toHaveBeenCalledWith('[eventos] leitura indisponivel: configuração ausente')
    for (const [texto] of registro.mock.calls) expect(String(texto)).not.toContain('NEXT_PUBLIC')
  })

  it('nunca lança, nem quando o pedido rejeita', async () => {
    banco.resposta = Promise.reject(new Error(MENSAGEM_DO_BANCO))
    await expect(ler()).resolves.toEqual(INDISPONIVEL)
  })
})

/* A agenda da inicial (change inicio-com-agenda-e-noticias, D3b): sem futuro, os últimos. */
describe('listarEventosDaInicial', () => {
  const FUTURO = evento('futuro', '2031-06-12T12:00:00+00:00')
  const PASSADOS = ['a', 'b', 'c', 'd'].map((id, n) =>
    evento(id, `2031-06-0${5 - n}T12:00:00+00:00`)
  )
  const ler = () =>
    dados.listarEventosDaInicial({ limite: 3, agora: AS_22H_DE_D, esperaMaxima: 1_500 })
  const INDISPONIVEL = { situacao: 'indisponivel', lado: 'proximos', nenhumEvento: false }

  it('com um futuro: só ele, e nenhum anterior, com 1 pedido', async () => {
    responder([FUTURO, ...PASSADOS])
    const resultado = await ler()
    expect(resultado).toMatchObject({ lado: 'proximos', nenhumEvento: false })
    expect(ids(resultado)).toEqual(['futuro'])
    expect(chamadasDe('from')).toHaveLength(1)
  })

  it.each([
    [1, ['a']],
    [2, ['a', 'b']],
    [4, ['a', 'b', 'c']],
  ])('sem futuro e com %i anterior(es): %j, com 1 pedido', async (n, esperados) => {
    responder(PASSADOS.slice(0, n))
    const resultado = await ler()
    expect(resultado).toMatchObject({ lado: 'anteriores', nenhumEvento: false })
    expect(ids(resultado)).toEqual(esperados)
    expect(chamadasDe('from')).toHaveLength(1)
  })

  it('nem futuro nem anterior: nenhum evento', async () => {
    expect(await ler()).toEqual({
      situacao: 'disponivel',
      itens: [],
      lado: 'proximos',
      nenhumEvento: true,
    })
  })

  it('a leitura falha: indisponível, sem dizer que não há evento, com 1 pedido', async () => {
    responder(null, { message: MENSAGEM_DO_BANCO }, 503)
    expect(await ler()).toEqual(INDISPONIVEL)
    expect(chamadasDe('from')).toHaveLength(1)
  })

  it('a leitura passa da espera: indisponível nela, e o pedido segue até os 5 segundos', async () => {
    vi.useFakeTimers()
    banco.resposta = new Promise(() => {})
    let resultado: unknown = 'ainda esperando'
    void ler().then((r) => (resultado = r))
    await vi.advanceTimersByTimeAsync(1_499)
    expect(resultado).toBe('ainda esperando')
    await vi.advanceTimersByTimeAsync(1)
    expect(resultado).toEqual(INDISPONIVEL)
    expect(banco.sinal?.aborted).toBe(false)
    await vi.advanceTimersByTimeAsync(3_500)
    expect(banco.sinal?.aborted).toBe(true)
  })

  it('limite inválido é erro de programação, antes do pedido', async () => {
    await expect(dados.listarEventosDaInicial({ limite: 0 })).rejects.toThrow(/limite/)
    expect(banco.chamadas).toEqual([])
  })
})
