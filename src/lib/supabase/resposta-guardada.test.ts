// @vitest-environment node
/*
 * O que se guarda da leitura (change banco-sempre-acordado, D2 e D3), com o `unstable_cache` e o
 * `fetch` DE VERDADE do Next, e o cliente de verdade do Supabase. De mentira são só a rede, o
 * relógio e o lugar onde o Next guarda, que aqui é um mapa na memória.
 *
 * Cada `visitar` é uma visita a uma página: abre o contexto que o Next abre, e diz quando
 * terminou o que ficou para depois da resposta (`porTras`).
 *
 * Cada `mudar` é uma ação do painel (change publicar-noticias, D5): quem lê as etiquetas pendentes e as
 * entrega é o Next de verdade (`executeRevalidates`), e o mapa as entende como o lugar dele em disco. O
 * site compilado, com o Next inteiro, foi medido à parte.
 */
import { inspect } from 'node:util'
import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest'
import { createPatchedFetcher } from 'next/dist/server/lib/patch-fetch'
import { withExecuteRevalidates } from 'next/dist/server/revalidation-utils'
import { workAsyncStorage } from 'next/dist/server/app-render/work-async-storage.external'
import { workUnitAsyncStorage } from 'next/dist/server/app-render/work-unit-async-storage.external'

/* O Next só cria os contextos dele se achar o `AsyncLocalStorage` no global. */
await vi.hoisted(async () => {
  const { AsyncLocalStorage } = await import('node:async_hooks')
  Object.assign(globalThis, { AsyncLocalStorage })
})
const depois = vi.hoisted(() => ({ tarefas: [] as (() => Promise<void>)[] }))
vi.mock('next/server', () => ({
  after: (tarefa: () => Promise<void>) => void depois.tarefas.push(tarefa),
}))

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
  etiquetas: new Map<string, { vencida?: number; expirada?: number }>(),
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
  get: async (chave: string, { tags }: { tags: string[] }) => {
    const entrada = guardado.entradas.get(chave)
    if (!entrada) return null
    const { value, desde, validade } = entrada
    const marcas = tags.map((etiqueta) => guardado.etiquetas.get(etiqueta) ?? {})
    if (marcas.some(({ expirada = 0 }) => expirada <= Date.now() && expirada > desde)) return null
    const vencida = marcas.some((marca) => (marca.vencida ?? 0) > desde)
    return { value, isStale: vencida || Date.now() - desde > validade * 1_000 }
  },
  revalidateTag: async (etiquetas: string[], prazo?: { expire?: number }) => {
    for (const etiqueta of etiquetas) {
      const marca = { ...guardado.etiquetas.get(etiqueta) }
      if (prazo) marca.vencida = Date.now()
      marca.expirada = Date.now() + (prazo?.expire ?? 0) * 1_000
      guardado.etiquetas.set(etiqueta, marca)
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
let guardada: typeof import('./resposta-guardada')
let registro: MockInstance<typeof console.error>
const semTratamento: unknown[] = []
const anotar = (motivo: unknown) => void semTratamento.push(motivo)

type Contexto = Parameters<typeof workAsyncStorage.run>[0]
type ContextoDoPedido = Parameters<typeof workUnitAsyncStorage.run>[0]

function visitar(pagina = '/noticias', { dominio = 'noticias', lista = 'noticias' } = {}) {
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
        dominio,
        lista,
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

/** Uma ação do painel. O que ela deixou para o `after` roda depois, e `depoisDela` diz quando acabou. */
async function mudar(
  expirar: (dominio: string) => void,
  { dominio = 'noticias', cacheSomeDepois = false } = {}
) {
  const visto = { depoisDela: 'ainda correndo' }
  const contexto = {
    route: '/painel/noticias',
    page: '/(painel)/painel/noticias/page',
    incrementalCache: lugarDoNext,
    cacheLifeProfiles: { max: { stale: 300, revalidate: 2_592_000, expire: 31_536_000 } },
  } as unknown as Contexto
  const pedido = { type: 'request', phase: 'action' }
  const noContexto = (tarefa: () => Promise<void>) =>
    workAsyncStorage.run(contexto, () =>
      workUnitAsyncStorage.run(pedido as unknown as ContextoDoPedido, () =>
        withExecuteRevalidates(contexto, tarefa)
      )
    )
  await noContexto(async () => expirar(dominio))
  pedido.phase = 'after'
  if (cacheSomeDepois) Object.assign(contexto, { incrementalCache: undefined })
  void noContexto(async () => {
    await Promise.all(depois.tarefas.splice(0).map((tarefa) => tarefa()))
  }).then(() => (visto.depoisDela = 'terminou'))
  await passar(10)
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
  guardada = await import('./resposta-guardada')
  vi.useFakeTimers()
  guardado.entradas.clear()
  guardado.etiquetas.clear()
  guardado.chaves = []
  depois.tarefas = []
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

/* Change publicar-noticias, D5. */
describe('depois de uma mudança no painel', () => {
  const banco = (id: string) => () => Promise.resolve(linhas(id))
  /** Uma visita com o banco bom, que deixa "a" guardada e em dia. */
  async function guardar() {
    rede.responder = banco('a')
    visitar()
    await passar(10)
    rede.sinais = []
  }
  /** O que a visita vê, já com o que ela deixou por trás. */
  async function ver(...argumentos: Parameters<typeof visitar>) {
    const visita = visitar(...argumentos)
    await passar(10)
    return visita.resultado
  }

  it('confirmada: a primeira visita já vê a nova, em todas as listas do domínio', async () => {
    await guardar()
    const daLiga = { lista: 'noticias-liga' }
    expect(await ver('/noticias', daLiga)).toEqual(com('a'))
    rede.responder = banco('b')
    await mudar(guardada.expirarRespostas)
    expect(await ver()).toEqual(com('b'))
    expect(await ver('/noticias', daLiga)).toEqual(com('b'))
  })

  it('a resposta guardada dos eventos continua valendo', async () => {
    const eventos = { dominio: 'eventos', lista: 'eventos' }
    rede.responder = banco('a')
    expect(await ver('/eventos', eventos)).toEqual(com('a'))
    rede.responder = banco('b')
    await mudar(guardada.expirarRespostas)
    await passar(10_000)
    expect(await ver('/eventos', eventos)).toEqual(com('a'))
    expect(rede.sinais).toHaveLength(1)
  })

  /* A leitura mais lenta possível: responde a versão antiga no último instante dos 5 segundos. */
  it('uma leitura começada antes dela: a antiga sai na segunda expiração', async () => {
    const antiga = linhas('a')
    rede.responder = () => new Promise((responder) => setTimeout(() => responder(antiga), 4_990))
    const lenta = visitar()
    await passar(5)
    const mudanca = await mudar(guardada.expirarRespostas)
    rede.responder = banco('b')
    await passar(4_990)
    expect(lenta.resultado).toEqual(com('a'))
    expect(await ver(), 'a lenta guardou a antiga depois da mudança').toEqual(com('a'))
    expect(mudanca.depoisDela).toBe('ainda correndo')
    await passar(1_000)
    expect(mudanca.depoisDela).toBe('terminou')
    expect(await ver()).toEqual(com('b'))
  })

  it('a segunda expiração espera mais que o máximo de uma leitura', () => {
    expect(guardada.MILISSEGUNDOS_ATE_REPETIR).toBe(6_000)
  })

  it('confirmada, com o banco fora em seguida: indisponível, e não a versão de antes', async () => {
    await guardar()
    await mudar(guardada.expirarRespostas)
    rede.responder = semRede
    expect(await ver()).toEqual(INDISPONIVEL)
  })

  it('sem confirmação, com o banco fora: a guardada continua, agora e depois', async () => {
    await guardar()
    rede.responder = semRede
    await mudar(guardada.renovarRespostasPorTras)
    expect(await ver()).toEqual(com('a'))
    await passar(40_000)
    expect(await ver()).toEqual(com('a'))
    expect(rede.sinais, 'as duas perguntaram').toHaveLength(2)
  })

  it('sem confirmação, com o banco de volta: a segunda visita vê a mudança', async () => {
    await guardar()
    rede.responder = banco('b')
    await mudar(guardada.renovarRespostasPorTras)
    expect(await ver()).toEqual(com('a'))
    expect(await ver()).toEqual(com('b'))
  })

  /* As duas etiquetas: com uma só, o 'max' do Next apagaria a expiração, e a versão tirada voltaria. */
  it('confirmada, sem visita, e depois outra sem confirmação: a versão de antes não volta', async () => {
    await guardar()
    rede.responder = banco('b')
    await mudar(guardada.expirarRespostas)
    await passar(7_000)
    await mudar(guardada.renovarRespostasPorTras)
    expect(await ver()).toEqual(com('b'))
  })

  it('a sem confirmação e, sem visita, outra confirmada: a primeira visita já vê a nova', async () => {
    await guardar()
    rede.responder = banco('b')
    await mudar(guardada.renovarRespostasPorTras)
    await mudar(guardada.expirarRespostas)
    expect(await ver()).toEqual(com('b'))
  })

  it('sem confirmação, com uma leitura começada antes: a antiga também se renova', async () => {
    const antiga = linhas('a')
    rede.responder = () => new Promise((responder) => setTimeout(() => responder(antiga), 4_990))
    const lenta = visitar()
    await passar(5)
    const mudanca = await mudar(guardada.renovarRespostasPorTras)
    rede.responder = banco('b')
    await passar(4_990)
    expect(lenta.resultado).toEqual(com('a'))
    expect(await ver(), 'a lenta guardou a antiga depois da mudança').toEqual(com('a'))
    expect(await ver(), 'e ela ainda vale').toEqual(com('a'))
    await passar(1_000)
    expect(mudanca.depoisDela).toBe('terminou')
    expect(await ver(), 'a guardada sai na hora, e a nova vem por trás').toEqual(com('a'))
    expect(await ver()).toEqual(com('b'))
  })

  /* Change imagem-das-noticias, D10. Sem o lugar onde guarda, o Next lança dentro do `after`. */
  it.each(['expirarRespostas', 'renovarRespostasPorTras'] as const)(
    '%s: a segunda vez falha, e sai uma linha fixa no registro, sem a mensagem do Next',
    async (nome) => {
      const mudanca = await mudar(guardada[nome], { cacheSomeDepois: true })
      expect(textoDoRegistro(), 'a primeira vez não falhou').toBe('')
      await passar(6_000)
      expect(textoDoRegistro()).toBe('[noticias] resposta guardada nao expirada: segunda vez')
      expect(mudanca.depoisDela).toBe('terminou')
    }
  )

  it('fora de uma ação, nada lança: sai uma linha fixa no registro', () => {
    guardada.expirarRespostas('noticias')
    guardada.renovarRespostasPorTras('noticias')
    const linha = '[noticias] resposta guardada nao expirada'
    expect(textoDoRegistro()).toBe(`${linha}\n${linha}`)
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
