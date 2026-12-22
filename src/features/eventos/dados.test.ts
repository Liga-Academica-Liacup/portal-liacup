/*
 * A leitura pública dos eventos (change leitura-de-noticias-e-eventos, D1, D3 e D4), com o
 * banco falso: nenhum caso fala com a rede. Mesma forma do teste das notícias: o
 * construtor de consulta registra cada chamada e devolve `banco.resposta`; o cliente de
 * serviço falso conta a chamada e lança.
 */
import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest'
import { listarEventosAnteriores, listarEventosDaInicial, listarProximosEventos } from './dados'

type Resposta = { data: unknown; error: unknown; status: number }

const banco = vi.hoisted(() => ({
  resposta: Promise.resolve({ data: [], error: null, status: 200 }) as Promise<Resposta>,
  /* Uma resposta por consulta, na ordem; sem fila, vale `resposta`. */
  fila: [] as Promise<Resposta>[],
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
    (banco.fila.shift() ?? banco.resposta).then(cumprir, recusar)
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
  descricao: null,
  data_evento: '2031-06-11T03:30:00+00:00',
  local: 'Auditório',
  inscricao_url: inscricao,
  ...extra,
})

const MENSAGEM_DO_BANCO = 'relation "eventos" detalhe-interno-do-banco'
/** 22h de D em Brasília, que já é D+1 em UTC: a fronteira é a meia-noite de D. */
const AS_22H_DE_D = new Date('2031-06-10T22:00:00-03:00')
const MEIA_NOITE_DE_D = '2031-06-10T03:00:00.000Z'
let registro: MockInstance<typeof console.error>

beforeEach(() => {
  responder([])
  banco.fila = []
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

describe('a fronteira e a ordem de cada lista', () => {
  it('próximos: da meia-noite de hoje em Brasília em diante, do mais perto ao mais longe', async () => {
    await listarProximosEventos({ limite: 5, agora: AS_22H_DE_D })
    expect(chamadasDe('gte')).toEqual([['data_evento', MEIA_NOITE_DE_D]])
    expect(chamadasDe('lt')).toEqual([])
    expect(chamadasDe('order')).toEqual([
      ['data_evento', { ascending: true }],
      ['ordem', { ascending: true }],
      ['id', { ascending: true }],
    ])
  })

  it('anteriores: antes da meia-noite de hoje em Brasília, do mais recente ao mais antigo', async () => {
    await listarEventosAnteriores({ limite: 5, agora: AS_22H_DE_D })
    expect(chamadasDe('lt')).toEqual([['data_evento', MEIA_NOITE_DE_D]])
    expect(chamadasDe('gte')).toEqual([])
    expect(chamadasDe('order')).toEqual([
      ['data_evento', { ascending: false }],
      ['ordem', { ascending: true }],
      ['id', { ascending: true }],
    ])
  })

  it('sem `agora`, vale o relógio', async () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date('2031-06-11T00:01:00-03:00'))
    await listarProximosEventos({ limite: 5 })
    expect(chamadasDe('gte')).toEqual([['data_evento', '2031-06-11T03:00:00.000Z']])
  })
})

describe.each([
  ['listarProximosEventos', listarProximosEventos],
  ['listarEventosAnteriores', listarEventosAnteriores],
])('%s', (_nome, listar) => {
  const ler = (limite = 5) => listar({ limite, agora: AS_22H_DE_D })
  const INDISPONIVEL = { situacao: 'indisponivel' }

  it('só as colunas públicas, só publicados e não arquivados', async () => {
    await ler()
    expect(chamadasDe('from')).toEqual([['eventos']])
    expect(chamadasDe('select')).toEqual([
      ['id, titulo, descricao, data_evento, local, inscricao_url'],
    ])
    expect(chamadasDe('eq')).toEqual([
      ['publicado', true],
      ['arquivado', false],
    ])
  })

  it.each([
    [2, 2],
    [80, 50],
  ])('pedidos %i, o limite é %i', async (pedido, esperado) => {
    await ler(pedido)
    expect(chamadasDe('limit')).toEqual([[esperado]])
  })

  it.each([0, 1.5])('limite %d é erro de programação, antes do pedido', (n) => {
    expect(() => listar({ limite: n, agora: AS_22H_DE_D })).toThrow(/limite/)
    expect(banco.chamadas).toEqual([])
  })

  it('coluna a mais não sai, e a inscrição https chega inteira', async () => {
    responder([linha('https://example.com/i', { autor_id: 'x', ordem: 1, publicado: true })])
    expect(await ler()).toEqual({
      situacao: 'disponivel',
      itens: [
        {
          id: 'e',
          titulo: 'Evento',
          descricao: null,
          dataEvento: '2031-06-11T03:30:00+00:00',
          local: 'Auditório',
          inscricaoUrl: 'https://example.com/i',
        },
      ],
    })
  })

  it.each(['javascript:alert(1)', 'http://example.com/i', ''])(
    'inscrição %j sai vazia',
    async (inscricao) => {
      responder([linha(inscricao)])
      expect(await ler()).toMatchObject({ itens: [{ inscricaoUrl: null }] })
    }
  )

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
    void listar({ limite: 3, agora: AS_22H_DE_D, esperaMaxima: 1_500 }).then((r) => (resultado = r))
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
  const ESPERA = 1_500
  const boa = (...ids: string[]): Resposta => ({
    data: ids.map((id) => linha('https://example.com/i', { id })),
    error: null,
    status: 200,
  })
  const depoisDe = (milissegundos: number, resposta: Resposta) =>
    new Promise<Resposta>((passar) => setTimeout(() => passar(resposta), milissegundos))
  const ler = () => listarEventosDaInicial({ limite: 3, agora: AS_22H_DE_D, esperaMaxima: ESPERA })
  const NENHUM = { situacao: 'disponivel', itens: [], lado: 'proximos', nenhumEvento: true }
  /* Não há próximo, e não se sabe dos anteriores: não é "nenhum evento" (D5b). */
  const SEM_SABER = { ...NENHUM, nenhumEvento: false }

  it('com um futuro: só ele, e os anteriores não são lidos', async () => {
    banco.fila = [Promise.resolve(boa('futuro'))]
    expect(await ler()).toMatchObject({
      lado: 'proximos',
      itens: [{ id: 'futuro' }],
      nenhumEvento: false,
    })
    expect(chamadasDe('from')).toHaveLength(1)
    expect(chamadasDe('lt')).toEqual([])
  })

  it.each([1, 2, 3])('sem futuro e com %i anterior(es): eles, na ordem do banco', async (n) => {
    const ids = ['a', 'b', 'c'].slice(0, n)
    banco.fila = [Promise.resolve(boa()), Promise.resolve(boa(...ids))]
    const resultado = await ler()
    expect(resultado).toMatchObject({
      situacao: 'disponivel',
      lado: 'anteriores',
      nenhumEvento: false,
    })
    expect(resultado).toMatchObject({ itens: ids.map((id) => ({ id })) })
  })

  it('as duas consultas levam a mesma fronteira e o limite pedido', async () => {
    await ler()
    expect(chamadasDe('gte')).toEqual([['data_evento', MEIA_NOITE_DE_D]])
    expect(chamadasDe('lt')).toEqual([['data_evento', MEIA_NOITE_DE_D]])
    expect(chamadasDe('limit')).toEqual([[3], [3]])
  })

  it('sem `agora`, a meia-noite entre as duas leituras não muda a fronteira', async () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2031-06-10T23:59:59.900-03:00'))
    banco.fila = [depoisDe(500, boa())]
    const lendo = listarEventosDaInicial({ limite: 3, esperaMaxima: ESPERA })
    await vi.advanceTimersByTimeAsync(500)
    await lendo
    expect(chamadasDe('lt')).toEqual(chamadasDe('gte'))
  })

  it('nem futuro nem anterior: nenhum evento', async () => {
    expect(await ler()).toEqual(NENHUM)
  })

  it('os próximos falham: indisponível, e os anteriores não são lidos', async () => {
    banco.fila = [Promise.resolve({ data: null, error: {}, status: 503 })]
    expect(await ler()).toMatchObject({ situacao: 'indisponivel', nenhumEvento: false })
    expect(chamadasDe('from')).toHaveLength(1)
  })

  it('os anteriores falham: nenhum item, sem dizer falha nem que não há evento', async () => {
    banco.fila = [Promise.resolve(boa()), Promise.resolve({ data: null, error: {}, status: 503 })]
    expect(await ler()).toEqual(SEM_SABER)
  })

  it.each([
    ['cabe no que sobra', 499, 'anteriores', 1_499],
    ['passa do que sobra', 501, 'proximos', 1_500],
  ])('as duas dividem a espera: a segunda %s', async (_nome, segunda, lado, fim) => {
    vi.useFakeTimers()
    banco.fila = [depoisDe(1_000, boa())]
    let resultado: unknown = 'ainda esperando'
    void ler().then((r) => (resultado = r))
    await vi.advanceTimersByTimeAsync(999)
    banco.fila = [depoisDe(1 + segunda, boa('a'))]
    await vi.advanceTimersByTimeAsync(fim - 1_000)
    expect(resultado).toBe('ainda esperando')
    await vi.advanceTimersByTimeAsync(1)
    expect(resultado).toMatchObject({ situacao: 'disponivel', lado, nenhumEvento: false })
    expect(banco.sinal?.aborted, 'o pedido segue depois da página').toBe(false)
  })

  it('sem sobra nenhuma, a segunda ainda começa, e segue até o tempo limite dela', async () => {
    vi.useFakeTimers()
    banco.fila = [Promise.resolve(boa()), new Promise(() => {})]
    const lendo = listarEventosDaInicial({ limite: 3, agora: AS_22H_DE_D, esperaMaxima: 0 })
    await vi.advanceTimersByTimeAsync(1)
    expect(await lendo).toEqual(SEM_SABER)
    expect(chamadasDe('lt')).toHaveLength(1)
    expect(banco.sinal?.aborted).toBe(false)
    await vi.advanceTimersByTimeAsync(5_000)
    expect(banco.sinal?.aborted).toBe(true)
  })
})
