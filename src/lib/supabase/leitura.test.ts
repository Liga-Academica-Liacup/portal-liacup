// @vitest-environment node
/*
 * A leitura pública contra o banco lento, mudo ou fora (change inicio-com-agenda-e-noticias,
 * D2): uma tentativa só, e a espera menor que o tempo limite. Relógio falso em tudo, e nenhum
 * caso fala com a rede: no primeiro grupo o `fetch` é falso e o cliente é o de verdade.
 *
 * O `unstable_cache` é uma passagem direta, porque fora do Next ele lança; o que se guarda está
 * em `resposta-guardada.test.ts`, e a pausa e o pedido único, em `pedido-ao-banco.test.ts`. O
 * estado é do módulo: cada caso importa a camada de novo (change banco-sempre-acordado, D1).
 */
import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest'
import { ESPERA_MAXIMA_DA_INICIAL } from './leitura'
import { criarClienteDeLeituraPublica } from './servidor'

const depois = vi.hoisted(() => ({ after: vi.fn<(tarefa: unknown) => void>() }))
vi.mock('next/server', () => ({ after: depois.after }))
vi.mock('next/cache', () => ({ unstable_cache: <T>(funcao: T) => funcao }))

const INDISPONIVEL = { situacao: 'indisponivel' }
const MENSAGEM_DO_BANCO = 'detalhe-interno-do-banco'
const semTratamento: unknown[] = []
const anotar = (motivo: unknown) => void semTratamento.push(motivo)
let registro: MockInstance<typeof console.error>
let lerDoBanco: (typeof import('./leitura'))['lerDoBanco']

beforeEach(async () => {
  vi.resetModules()
  ;({ lerDoBanco } = await import('./leitura'))
  vi.useFakeTimers()
  depois.after.mockReset()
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
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
  expect(semTratamento, 'promessa rejeitada sem tratamento').toEqual([])
})

const linhasDoRegistro = () => registro.mock.calls.map((argumentos) => argumentos.join(' '))

/** Guarda o resultado quando ele chega, para o teste olhar entre um avanço e outro. */
function acompanhar<T>(leitura: Promise<T>) {
  const visto: { resultado: T | 'ainda esperando' } = { resultado: 'ainda esperando' }
  void leitura.then((resultado) => (visto.resultado = resultado))
  return visto
}

describe('uma tentativa só, com o cliente de verdade', () => {
  const ler = () =>
    lerDoBanco({
      dominio: 'noticias',
      lista: 'noticias',
      criarCliente: criarClienteDeLeituraPublica,
      consultar: (supabase, sinal) =>
        supabase.from('noticias').select('id').limit(1).abortSignal(sinal),
      montar: (linha) => linha.id,
    })

  beforeEach(() => {
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'http://banco.invalid')
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY', 'chave-de-mentira')
  })

  const erro503 = async () => new Response(`{"message":"${MENSAGEM_DO_BANCO}"}`, { status: 503 })
  const semRede = async () => {
    throw new TypeError(`fetch failed ${MENSAGEM_DO_BANCO}`)
  }

  it.each([
    ['no 503', erro503, 'resposta do banco (503)'],
    ['na falha de rede', semRede, 'rede'],
  ])('%s, um pedido, e indisponível sem esperar', async (_nome, responder, categoria) => {
    const pedidos = vi.fn(responder)
    vi.stubGlobal('fetch', pedidos)
    const visto = acompanhar(ler())
    await vi.advanceTimersByTimeAsync(10)
    const logo = visto.resultado
    await vi.advanceTimersByTimeAsync(20_000)
    expect({ pedidos: pedidos.mock.calls.length, logo }).toEqual({ pedidos: 1, logo: INDISPONIVEL })
    expect(linhasDoRegistro()).toEqual([`[noticias] leitura indisponivel: ${categoria}`])
  })

  it('a falha não fica guardada: passada a pausa, a leitura seguinte pergunta de novo', async () => {
    const pedidos = vi.fn(erro503)
    vi.stubGlobal('fetch', pedidos)
    const primeira = acompanhar(ler())
    await vi.advanceTimersByTimeAsync(10)
    expect(primeira.resultado).toEqual(INDISPONIVEL)
    pedidos.mockImplementation(async () => new Response('[{"id":"a"}]', { status: 200 }))
    await vi.advanceTimersByTimeAsync(30_000)
    const segunda = acompanhar(ler())
    await vi.advanceTimersByTimeAsync(10)
    expect(segunda.resultado).toEqual({ situacao: 'disponivel', itens: ['a'] })
  })
})

describe('a espera menor que o tempo limite', () => {
  type Resposta = { data: string[] | null; error: unknown; status: number }

  /** Um banco que responde `resposta` (ou lança) depois de `em` milissegundos, ou nunca. */
  function banco(em: number | null, resposta: () => Resposta, lista = 'eventos') {
    const visto: { sinal?: AbortSignal } = {}
    const ler = (esperaMaxima?: number) =>
      lerDoBanco({
        dominio: 'eventos',
        lista,
        criarCliente: () => null,
        consultar: (_cliente, sinal) => {
          visto.sinal = sinal
          return new Promise<Resposta>((cumprir, recusar) => {
            if (em === null) return
            setTimeout(() => {
              try {
                cumprir(resposta())
              } catch (falha) {
                recusar(falha)
              }
            }, em)
          })
        },
        montar: (linha: string) => linha,
        esperaMaxima,
      })
    return { ler, visto }
  }
  const itens = () => ({ data: ['a'], error: null, status: 200 })
  /** Roda o que foi entregue ao `after`, como o Next faz depois da resposta. */
  const rodarODepois = () => (depois.after.mock.calls[0]?.[0] as () => Promise<unknown>)()

  it('a da inicial é de 1,5 s', () => {
    expect(ESPERA_MAXIMA_DA_INICIAL).toBe(1_500)
  })

  it('banco em 3 s: indisponível em 1,5 s, sem cancelar, e o resto termina no after', async () => {
    const { ler, visto } = banco(3_000, itens)
    const leitura = acompanhar(ler(1_500))
    await vi.advanceTimersByTimeAsync(1_499)
    expect(leitura.resultado).toBe('ainda esperando')
    expect(depois.after).not.toHaveBeenCalled()
    await vi.advanceTimersByTimeAsync(1)
    expect(leitura.resultado).toEqual(INDISPONIVEL)
    expect(visto.sinal?.aborted).toBe(false)
    expect(depois.after).toHaveBeenCalledTimes(1)

    const resto = acompanhar(rodarODepois())
    await vi.advanceTimersByTimeAsync(1_499)
    expect(resto.resultado).toBe('ainda esperando')
    await vi.advanceTimersByTimeAsync(1)
    expect(resto.resultado, 'o after não devolve nada').toBeUndefined()
    await vi.advanceTimersByTimeAsync(10_000)
    expect(visto.sinal?.aborted).toBe(false)
    expect(linhasDoRegistro()).toEqual([])
  })

  it('banco mudo: cancelado aos 5 s do início, com uma linha fixa e sem erro solto', async () => {
    const { ler, visto } = banco(null, itens)
    const leitura = acompanhar(ler(1_500))
    await vi.advanceTimersByTimeAsync(1_500)
    expect(leitura.resultado).toEqual(INDISPONIVEL)
    const resto = acompanhar(rodarODepois())
    await vi.advanceTimersByTimeAsync(3_499)
    expect(visto.sinal?.aborted).toBe(false)
    await vi.advanceTimersByTimeAsync(1)
    expect(visto.sinal?.aborted).toBe(true)
    expect(resto.resultado).toBeUndefined()
    expect(linhasDoRegistro()).toEqual(['[eventos] leitura indisponivel: tempo esgotado'])
  })

  const erroDoBanco = () => ({ data: null, error: { message: MENSAGEM_DO_BANCO }, status: 500 })
  const rejeicao = () => {
    throw new Error(MENSAGEM_DO_BANCO)
  }
  it.each([
    ['responde com erro', erroDoBanco, 'resposta do banco (500)'],
    ['rejeita', rejeicao, 'rede'],
  ])('o banco %s depois da espera: só a linha fixa', async (_nome, resposta, categoria) => {
    const leitura = acompanhar(banco(3_000, resposta).ler(1_500))
    await vi.advanceTimersByTimeAsync(1_500)
    const resto = acompanhar(rodarODepois())
    await vi.advanceTimersByTimeAsync(1_500)
    expect(leitura.resultado).toEqual(INDISPONIVEL)
    expect(resto.resultado).toBeUndefined()
    expect(linhasDoRegistro()).toEqual([`[eventos] leitura indisponivel: ${categoria}`])
  })

  it('o after de verdade lança fora de um pedido, e a leitura não', async () => {
    const { after } = await vi.importActual<typeof import('next/server')>('next/server')
    expect(() => after(() => {})).toThrow(/outside a request scope/)
    depois.after.mockImplementation((tarefa) => after(tarefa as () => void))
    const { ler, visto } = banco(null, itens)
    const leitura = acompanhar(ler(1_500))
    await vi.advanceTimersByTimeAsync(1_500)
    expect(leitura.resultado).toEqual(INDISPONIVEL)
    expect(depois.after).toHaveBeenCalledTimes(1)
    await vi.advanceTimersByTimeAsync(3_500)
    expect(visto.sinal?.aborted).toBe(true)
    expect(linhasDoRegistro()).toEqual(['[eventos] leitura indisponivel: tempo esgotado'])
  })

  it('banco em 1 s: os itens chegam, sem after e sem relógio esquecido', async () => {
    const leitura = acompanhar(banco(1_000, itens).ler(1_500))
    await vi.advanceTimersByTimeAsync(1_000)
    expect(leitura.resultado).toEqual({ situacao: 'disponivel', itens: ['a'] })
    expect(vi.getTimerCount()).toBe(0)
    expect(depois.after).not.toHaveBeenCalled()
  })

  it('sem espera pedida: os itens em 3 s, e o mudo só cai aos 5 s, sem after', async () => {
    const lento = acompanhar(banco(3_000, itens, 'noticias').ler())
    const { ler, visto } = banco(null, itens)
    const mudo = acompanhar(ler())
    await vi.advanceTimersByTimeAsync(3_000)
    expect(lento.resultado).toEqual({ situacao: 'disponivel', itens: ['a'] })
    await vi.advanceTimersByTimeAsync(1_999)
    expect(mudo.resultado).toBe('ainda esperando')
    await vi.advanceTimersByTimeAsync(1)
    expect(mudo.resultado).toEqual(INDISPONIVEL)
    expect(visto.sinal?.aborted).toBe(true)
    expect(depois.after).not.toHaveBeenCalled()
  })
})
