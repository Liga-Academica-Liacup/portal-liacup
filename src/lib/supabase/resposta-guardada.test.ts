// @vitest-environment node
/*
 * O que se guarda da leitura (change banco-sempre-acordado, D2 e D3), com o `unstable_cache` e o
 * `fetch` DE VERDADE do Next, e o cliente de verdade do Supabase. De mentira são só a rede, o
 * relógio e o lugar onde o Next guarda, que aqui é um mapa na memória.
 *
 * Cada `visitar` é uma visita a uma página: abre o contexto que o Next abre, e diz quando
 * terminou o que ficou para depois da resposta (`porTras`).
 */
import { inspect } from 'node:util'
import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest'
import { createPatchedFetcher } from 'next/dist/server/lib/patch-fetch'
import { workAsyncStorage } from 'next/dist/server/app-render/work-async-storage.external'
import { workUnitAsyncStorage } from 'next/dist/server/app-render/work-unit-async-storage.external'

/* O Next só cria os contextos dele se achar o `AsyncLocalStorage` no global. */
await vi.hoisted(async () => {
  const { AsyncLocalStorage } = await import('node:async_hooks')
  Object.assign(globalThis, { AsyncLocalStorage })
})
vi.mock('next/server', () => ({ after: () => {} }))

const ENDERECO = 'http://banco.invalid'
const CHAVE = 'chave-de-mentira'
const MENSAGEM_DO_BANCO = 'detalhe-interno-do-banco'
const DO_VISITANTE = 'texto-de-quem-visita'
const INDISPONIVEL = { situacao: 'indisponivel' }
const com = (...itens: string[]) => ({ situacao: 'disponivel', itens })
const DEZ_MINUTOS = 600_000

/* ---------- o lugar onde o Next guarda, na memória ---------- */

const guardado = {
  entradas: new Map<string, { value: unknown; desde: number; validade: number }>(),
  /** O texto inteiro de cada chave, antes de o Next o resumir. */
  chaves: [] as string[],
}
const lugarDoNext = {
  generateSimpleCacheKey: async (chave: string) => {
    guardado.chaves.push(chave)
    return chave
  },
  generateCacheKey: async (endereco: string) => endereco,
  lock: async () => () => {},
  get: async (chave: string) => {
    const entrada = guardado.entradas.get(chave)
    if (!entrada) return null
    return {
      value: entrada.value,
      isStale: Date.now() - entrada.desde > entrada.validade * 1_000,
    }
  },
  set: async (chave: string, value: { revalidate: number }) => {
    guardado.entradas.set(chave, { value, desde: Date.now(), validade: value.revalidate })
  },
}

/* ---------- a rede ---------- */

const rede = {
  sinais: [] as (AbortSignal | null | undefined)[],
  responder: (): Promise<Response> => Promise.resolve(linhas('a')),
}
const linhas = (id: string, status = 200) => new Response(JSON.stringify([{ id }]), { status })
const erro503 = async () => new Response(`{"message":"${MENSAGEM_DO_BANCO}"}`, { status: 503 })
const semRede = async () => {
  throw new TypeError(`fetch failed ${MENSAGEM_DO_BANCO}`)
}
/** Não responde nunca, e só acaba se for cancelado, como a rede de verdade. */
const mudo = () =>
  new Promise<Response>((_, recusar) => {
    rede.sinais.at(-1)?.addEventListener('abort', () => recusar(new DOMException('', 'AbortError')))
  })

/* ---------- a visita ---------- */

let lerDoBanco: (typeof import('./leitura'))['lerDoBanco']
let criarCliente: (typeof import('./servidor'))['criarClienteDeLeituraPublica']
let registro: MockInstance<typeof console.error>
const semTratamento: unknown[] = []
const anotar = (motivo: unknown) => void semTratamento.push(motivo)

type Contexto = Parameters<typeof workAsyncStorage.run>[0]
type ContextoDoPedido = Parameters<typeof workUnitAsyncStorage.run>[0]

function visitar(pagina = '/noticias') {
  const visto = { resultado: 'ainda esperando' as unknown, porTras: 'ainda correndo' as string }
  const contexto = {
    route: pagina,
    incrementalCache: lugarDoNext,
    pendingRevalidates: undefined as Record<string, Promise<unknown>> | undefined,
  }
  const pedido = {
    type: 'request',
    phase: 'render',
    url: { pathname: pagina, search: `?busca=${DO_VISITANTE}` },
  }
  const leitura = workAsyncStorage.run(contexto as unknown as Contexto, () =>
    workUnitAsyncStorage.run(pedido as unknown as ContextoDoPedido, () =>
      lerDoBanco({
        dominio: 'noticias',
        lista: 'noticias',
        criarCliente,
        consultar: (supabase, sinal) =>
          supabase.from('noticias').select('id').limit(1).abortSignal(sinal),
        montar: (linha) => linha.id,
      })
    )
  )
  void leitura.then(async (resultado) => {
    visto.resultado = resultado
    await Promise.allSettled(Object.values(contexto.pendingRevalidates ?? {}))
    visto.porTras = 'terminou'
  })
  return visto
}

const passar = (milissegundos: number) => vi.advanceTimersByTimeAsync(milissegundos)
/** Só a data anda: a validade vence, e a pausa e os relógios da camada não se mexem. */
const vencer = () => vi.setSystemTime(Date.now() + DEZ_MINUTOS)
/** O registro como o servidor o escreve: o erro inteiro, com as propriedades e a causa. */
const textoDoRegistro = () =>
  registro.mock.calls
    .flat()
    .map((parte) => (typeof parte === 'string' ? parte : inspect(parte, { depth: 10 })))
    .join('\n')

/** Uma visita com o banco bom, que deixa "a" guardada, já vencida. */
async function guardarEVencer() {
  rede.responder = async () => linhas('a')
  const primeira = visitar()
  await passar(10)
  expect(primeira).toEqual({ resultado: com('a'), porTras: 'terminou' })
  vencer()
  rede.sinais = []
}

beforeEach(async () => {
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', ENDERECO)
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY', CHAVE)
  vi.resetModules()
  ;({ lerDoBanco } = await import('./leitura'))
  ;({ criarClienteDeLeituraPublica: criarCliente } = await import('./servidor'))
  vi.useFakeTimers()
  guardado.entradas.clear()
  guardado.chaves = []
  rede.sinais = []
  const daRede = (_endereco: unknown, opcoes?: RequestInit) => {
    rede.sinais.push(opcoes?.signal)
    return rede.responder()
  }
  vi.stubGlobal(
    'fetch',
    createPatchedFetcher(daRede as typeof fetch, { workAsyncStorage, workUnitAsyncStorage })
  )
  semTratamento.length = 0
  process.on('unhandledRejection', anotar)
  registro = vi.spyOn(console, 'error').mockImplementation(() => {})
})

afterEach(async () => {
  vi.useRealTimers()
  await new Promise((seguir) => setImmediate(seguir))
  process.off('unhandledRejection', anotar)
  registro.mockRestore()
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
  expect(semTratamento, 'promessa rejeitada sem tratamento').toEqual([])
})

describe('o que se guarda', () => {
  it('a resposta 200, por 5 minutos', async () => {
    visitar()
    await passar(10)
    rede.responder = async () => linhas('b')
    vi.setSystemTime(Date.now() + 299_000)
    const dentro = visitar()
    await passar(10)
    expect(dentro.resultado).toEqual(com('a'))
    expect(rede.sinais).toHaveLength(1)

    vi.setSystemTime(Date.now() + 2_000)
    const vencida = visitar()
    await passar(10)
    expect(vencida.resultado, 'a guardada sai na hora').toEqual(com('a'))
    const renovada = visitar()
    await passar(10)
    expect(renovada.resultado).toEqual(com('b'))
    expect(rede.sinais).toHaveLength(2)
  })

  it('a 203 serve à página e não é guardada, nem para quem dividiu o pedido', async () => {
    rede.responder = async () => linhas('a', 203)
    const juntas = [visitar(), visitar('/'), visitar()]
    await passar(10)
    expect(juntas.map((visita) => visita.resultado)).toEqual([com('a'), com('a'), com('a')])
    expect(rede.sinais).toHaveLength(1)
    expect(guardado.entradas.size).toBe(0)
    rede.responder = async () => linhas('b', 203)
    const seguinte = visitar()
    await passar(10)
    expect(seguinte.resultado).toEqual(com('b'))
    expect(textoDoRegistro()).toBe('')
  })

  it('a falha não é guardada', async () => {
    rede.responder = erro503
    const visita = visitar()
    await passar(10)
    expect(visita.resultado).toEqual(INDISPONIVEL)
    expect(guardado.entradas.size).toBe(0)
  })
})

describe('a resposta guardada e vencida, com o banco ruim por trás', () => {
  it.each([
    ['com erro', erro503],
    ['fora', semRede],
    ['em 203', async () => linhas('b', 203)],
  ])('banco %s: a guardada continua, agora e depois', async (_nome, responder) => {
    await guardarEVencer()
    rede.responder = responder
    const agora = visitar()
    await passar(10)
    expect(agora).toEqual({ resultado: com('a'), porTras: 'terminou' })
    await passar(40_000)
    const depois = visitar()
    await passar(10)
    expect(depois.resultado).toEqual(com('a'))
    expect(rede.sinais, 'as duas perguntaram').toHaveLength(2)
    expect(guardado.entradas.size).toBe(1)
  })

  it('banco mudo: a página sai na hora, e o pedido por trás é cancelado aos 5 s', async () => {
    await guardarEVencer()
    rede.responder = mudo
    const visita = visitar()
    await passar(10)
    expect(visita).toEqual({ resultado: com('a'), porTras: 'ainda correndo' })
    expect(rede.sinais).toHaveLength(1)
    await passar(4_980)
    expect(rede.sinais[0]?.aborted, 'antes dos 5 s').toBe(false)
    await passar(20)
    expect(rede.sinais[0]?.aborted, 'depois dos 5 s').toBe(true)
    expect(visita.porTras).toBe('terminou')
  })

  it('20 visitas juntas, e mais uma na pausa: 1 pedido, e todas com a guardada', async () => {
    await guardarEVencer()
    rede.responder = erro503
    const visitas = Array.from({ length: 20 }, () => visitar())
    await passar(10)
    visitas.push(visitar())
    await passar(10)
    expect(visitas.map((visita) => visita.resultado)).toEqual(Array(21).fill(com('a')))
    expect(rede.sinais).toHaveLength(1)
  })
})

describe('o que vai ao registro e à chave (AS-06)', () => {
  it.each([
    ['erro do banco', erro503, 'resposta do banco (503)'],
    ['rede', semRede, 'rede'],
  ])('falha por trás, %s: a categoria, e nada do banco', async (_nome, responder, categoria) => {
    await guardarEVencer()
    rede.responder = responder
    visitar()
    await passar(10)
    const texto = textoDoRegistro()
    const daCamada = `[noticias] leitura indisponivel: ${categoria}`
    expect(texto.split('\n').filter((linha) => linha.startsWith('[noticias]'))).toEqual([daCamada])
    expect(texto, 'a linha do próprio Next').toContain('revalidating cache with key')
    for (const proibido of [MENSAGEM_DO_BANCO, 'banco.invalid', CHAVE, DO_VISITANTE]) {
      expect(texto).not.toContain(proibido)
    }
  })

  it('a 203 por trás: as linhas dela não vão ao registro', async () => {
    await guardarEVencer()
    rede.responder = async () => linhas('conteudo-da-203', 203)
    visitar()
    await passar(10)
    expect(textoDoRegistro()).toContain('revalidating cache with key')
    expect(textoDoRegistro()).not.toContain('conteudo-da-203')
  })

  it('a chave é a mesma em toda visita, sem nada de quem visita, endereço ou chave', async () => {
    visitar('/noticias')
    await passar(10)
    visitar('/')
    await passar(10)
    expect(guardado.chaves).toHaveLength(2)
    expect(new Set(guardado.chaves).size).toBe(1)
    const [chave = ''] = guardado.chaves
    expect(chave).toMatch(/-noticias-\[\]$/)
    for (const proibido of [DO_VISITANTE, 'banco.invalid', CHAVE, 'process.env', 'SUPABASE']) {
      expect(chave).not.toContain(proibido)
    }
  })

  it('o cache que falha não passa calado, e a leitura não lança', async () => {
    const original = lugarDoNext.get
    lugarDoNext.get = async () => {
      throw new Error(MENSAGEM_DO_BANCO)
    }
    try {
      const visita = visitar()
      await passar(10)
      expect(visita.resultado).toEqual(INDISPONIVEL)
      expect(textoDoRegistro()).toBe('[noticias] leitura indisponivel: resposta guardada')
    } finally {
      lugarDoNext.get = original
    }
  })
})
