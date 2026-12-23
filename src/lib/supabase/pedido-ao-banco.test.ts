// @vitest-environment node
/*
 * As três regras do pedido ao banco (change banco-sempre-acordado, D1), pela porta de quem usa
 * a camada, o `lerDoBanco`: um pedido de cada vez, no máximo 5 s, e 30 s de pausa depois de uma
 * falha. Relógio falso, sem rede e sem resposta guardada: o `unstable_cache` é uma passagem
 * direta, porque fora do Next ele lança. O que se guarda está em `resposta-guardada.test.ts`.
 *
 * O estado é do módulo: cada caso importa a camada de novo.
 */
import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest'

vi.mock('next/server', () => ({ after: () => {} }))
vi.mock('next/cache', () => ({ unstable_cache: <T>(funcao: T) => funcao }))

const INDISPONIVEL = { situacao: 'indisponivel' }
const DISPONIVEL = { situacao: 'disponivel', itens: ['a'] }
const MENSAGEM_DO_BANCO = 'detalhe-interno-do-banco'

type Resposta = { data: string[] | null; error: unknown; status: number }
const boa = (status = 200): Resposta => ({ data: ['a'], error: null, status })
const erro = (): Resposta => ({ data: null, error: { message: MENSAGEM_DO_BANCO }, status: 503 })

const semTratamento: unknown[] = []
const anotar = (motivo: unknown) => void semTratamento.push(motivo)
let registro: MockInstance<typeof console.error>
let lerDoBanco: (typeof import('./leitura'))['lerDoBanco']

/** O banco de mentira: conta os pedidos, guarda os sinais e responde como o caso mandar. */
const banco = {
  pedidos: [] as string[],
  sinais: [] as AbortSignal[],
  configurado: true,
  responder: (): Promise<Resposta> => Promise.resolve(boa()),
}
const depoisDe = (milissegundos: number, resposta: () => Resposta) => () =>
  new Promise<Resposta>((passar) => setTimeout(() => passar(resposta()), milissegundos))
const mudo = () => new Promise<Resposta>(() => {})

function ler(lista = 'eventos', esperaMaxima?: number) {
  const visto: { resultado: unknown } = { resultado: 'ainda esperando' }
  void lerDoBanco({
    dominio: lista,
    lista,
    esperaMaxima,
    criarCliente: () => {
      if (!banco.configurado) throw new Error('Falta a variavel NEXT_PUBLIC_SUPABASE_URL')
      return null
    },
    consultar: (_cliente, sinal) => {
      banco.pedidos.push(lista)
      banco.sinais.push(sinal)
      return banco.responder()
    },
    montar: (linha: string) => linha,
  }).then((resultado) => (visto.resultado = resultado))
  return visto
}
const passar = (milissegundos: number) => vi.advanceTimersByTimeAsync(milissegundos)
const linhasDoRegistro = () => registro.mock.calls.map((argumentos) => argumentos.join(' '))

beforeEach(async () => {
  vi.resetModules()
  ;({ lerDoBanco } = await import('./leitura'))
  vi.useFakeTimers()
  banco.pedidos = []
  banco.sinais = []
  banco.configurado = true
  banco.responder = () => Promise.resolve(boa())
  semTratamento.length = 0
  process.on('unhandledRejection', anotar)
  registro = vi.spyOn(console, 'error').mockImplementation(() => {})
})

afterEach(async () => {
  vi.useRealTimers()
  /* A rejeição solta só é anunciada depois das microtarefas. */
  await new Promise((seguir) => setImmediate(seguir))
  process.off('unhandledRejection', anotar)
  registro.mockRestore()
  expect(semTratamento, 'promessa rejeitada sem tratamento').toEqual([])
})

describe('um pedido de cada vez, por lista', () => {
  it.each([
    ['em 3 s', depoisDe(3_000, boa), DISPONIVEL, 0],
    ['com erro', depoisDe(100, erro), INDISPONIVEL, 1],
    ['mudo', mudo, INDISPONIVEL, 1],
  ])('banco %s: 20 leituras juntas, 1 pedido', async (_nome, responder, resultado, linhas) => {
    banco.responder = responder
    const leituras = Array.from({ length: 20 }, () => ler())
    await passar(5_000)
    expect(banco.pedidos).toHaveLength(1)
    expect(leituras.map((leitura) => leitura.resultado)).toEqual(Array(20).fill(resultado))
    expect(linhasDoRegistro()).toHaveLength(linhas)
  })

  it('quem chega no meio espera o mesmo pedido, e o seguinte faz outro', async () => {
    banco.responder = depoisDe(3_000, boa)
    ler()
    await passar(2_000)
    const segunda = ler()
    await passar(1_000)
    expect(segunda.resultado).toEqual(DISPONIVEL)
    expect(banco.pedidos).toHaveLength(1)
    ler()
    expect(banco.pedidos).toHaveLength(2)
  })

  it('listas diferentes não se misturam', async () => {
    banco.responder = depoisDe(1_000, boa)
    ler('eventos')
    ler('noticias')
    ler('noticias-liga')
    await passar(1_000)
    expect(banco.pedidos).toEqual(['eventos', 'noticias', 'noticias-liga'])
  })

  it('a espera é de cada um, contada da própria chegada', async () => {
    banco.responder = mudo
    const primeira = ler('eventos', 1_500)
    await passar(1_000)
    const segunda = ler('eventos', 1_500)
    const semEspera = ler('eventos')
    await passar(500)
    expect([primeira.resultado, segunda.resultado]).toEqual([INDISPONIVEL, 'ainda esperando'])
    await passar(999)
    expect(segunda.resultado).toBe('ainda esperando')
    await passar(1)
    expect(segunda.resultado).toEqual(INDISPONIVEL)
    await passar(2_499)
    expect(semEspera.resultado).toBe('ainda esperando')
    expect(banco.sinais[0]?.aborted).toBe(false)
    await passar(1)
    expect(semEspera.resultado).toEqual(INDISPONIVEL)
    expect(banco.sinais[0]?.aborted).toBe(true)
    expect(banco.pedidos).toHaveLength(1)
  })

  it('a resposta 203 chega a todos os que dividem o pedido', async () => {
    banco.responder = depoisDe(1_000, () => boa(203))
    const leituras = Array.from({ length: 20 }, () => ler())
    await passar(1_000)
    expect(banco.pedidos).toHaveLength(1)
    expect(leituras.map((leitura) => leitura.resultado)).toEqual(Array(20).fill(DISPONIVEL))
    expect(linhasDoRegistro()).toEqual([])
  })
})

describe('30 s de pausa depois de uma falha', () => {
  const semConfiguracao = () => void (banco.configurado = false)
  const rejeitar = () => Promise.reject(new Error(MENSAGEM_DO_BANCO))

  it.each([
    ['resposta do banco (503)', () => void (banco.responder = async () => erro()), 0],
    ['rede', () => void (banco.responder = rejeitar), 0],
    ['tempo esgotado', () => void (banco.responder = mudo), 5_000],
    ['configuração ausente', semConfiguracao, 0],
  ])('%s: ninguém pergunta por 30 s, e depois sim', async (categoria, quebrar, demora) => {
    quebrar()
    const primeira = ler()
    await passar(demora)
    expect(primeira.resultado).toEqual(INDISPONIVEL)

    /* O banco volta logo, e ainda assim ninguém pergunta até a pausa acabar. */
    banco.configurado = true
    banco.responder = async () => boa()
    banco.pedidos = []
    await passar(29_999)
    const naPausa = ler()
    await passar(0)
    expect(naPausa.resultado).toEqual(INDISPONIVEL)
    expect(banco.pedidos).toEqual([])

    await passar(1)
    const depois = ler()
    await passar(0)
    expect(depois.resultado).toEqual(DISPONIVEL)
    expect(banco.pedidos).toHaveLength(1)
    expect(linhasDoRegistro()).toEqual([`[eventos] leitura indisponivel: ${categoria}`])
  })

  it.each([
    ['para trás', -86_400_000],
    ['para a frente', 86_400_000],
  ])('acertar a data do servidor %s não muda a pausa', async (_nome, salto) => {
    banco.responder = async () => erro()
    ler()
    await passar(10_000)
    vi.setSystemTime(Date.now() + salto)
    ler()
    await passar(19_999)
    ler()
    expect(banco.pedidos).toHaveLength(1)
    await passar(1)
    ler()
    expect(banco.pedidos).toHaveLength(2)
  })

  it('a falha de uma lista não pausa a outra', async () => {
    banco.responder = async () => erro()
    ler('eventos')
    await passar(0)
    ler('noticias')
    ler('eventos')
    expect(banco.pedidos).toEqual(['eventos', 'noticias'])
  })

  it('a falha de novo, depois da pausa, começa outra pausa', async () => {
    banco.responder = async () => erro()
    ler()
    await passar(30_000)
    ler()
    await passar(29_999)
    ler()
    expect(banco.pedidos).toHaveLength(2)
    expect(linhasDoRegistro()).toHaveLength(2)
  })

  it('a resposta boa não pausa nada', async () => {
    ler()
    await passar(0)
    ler()
    expect(banco.pedidos).toHaveLength(2)
  })
})
