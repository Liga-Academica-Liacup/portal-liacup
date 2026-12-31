// @vitest-environment node
/*
 * A MEMÓRIA CURTA DA PORTA PÚBLICA (change imagem-das-noticias, D15), sozinha: o teto, o que sai dela, as leituras
 * que falham e os dois relógios. Pela porta, com o armazenamento falso, está em src/app/portas-da-foto.test.ts; no
 * site compilado, em tests/e2e/noticias-estados.spec.ts.
 */
import { afterAll, afterEach, beforeEach, expect, it, vi } from 'vitest'
import { TETO_DE_ITENS } from '@/lib/supabase/leitura'
import { abrirComMemoria, FOTOS_NO_MAXIMO } from './memoria-da-foto'
import type { LeituraDaFoto } from './tipos'

const MEMORIA = Symbol.for('portal-liacup.fotos-do-site')
type DoServidor = { [MEMORIA]?: Record<'guardadas' | 'emLeitura', Map<string, unknown>> }
const servidor = globalThis as DoServidor
const quantas = () => ({
  guardadas: servidor[MEMORIA]?.guardadas.size,
  emLeitura: servidor[MEMORIA]?.emLeitura.size,
})

let leituras: string[]
let feitas = 0
const aberta = (texto = 'os bytes') =>
  ({ situacao: 'aberta', foto: new Blob([texto]) }) as const satisfies LeituraDaFoto
const abrir = (arquivo: string, ler: () => Promise<LeituraDaFoto> = async () => aberta(arquivo)) =>
  abrirComMemoria(arquivo, () => {
    leituras.push(arquivo)
    feitas += 1
    return ler()
  })

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'performance', 'Date'] })
  delete servidor[MEMORIA]
  leituras = []
})
afterEach(() => {
  vi.restoreAllMocks()
  vi.useRealTimers()
  delete servidor[MEMORIA]
})
afterAll(() => {
  process.stdout.write(`A memória da foto: ${feitas} leituras contadas\n`)
})

it('cabem todas as fotos da lista do site, com folga de 10', () => {
  expect(FOTOS_NO_MAXIMO).toBeGreaterThanOrEqual(TETO_DE_ITENS + 10)
})

it.each([50, 60])('%i fotos em rodízio, 10 voltas: uma leitura de cada', async (fotos) => {
  for (let volta = 0; volta < 10; volta += 1)
    for (let n = 0; n < fotos; n += 1) await abrir(`foto-${n}`)
  expect(leituras).toHaveLength(fotos)
})

it('no máximo 60 fotos, e sai a mais antiga', async () => {
  const nomes = Array.from({ length: 61 }, (_, n) => `foto-${n}`)
  for (const nome of nomes.slice(0, 60)) await abrir(nome)
  expect(leituras).toHaveLength(60)

  await abrir(nomes[60]!)
  expect(quantas().guardadas).toBe(60)
  leituras = []
  for (const nome of nomes.slice(1)) await abrir(nome)
  expect(leituras).toEqual([])
  await abrir(nomes[0]!)
  expect(leituras).toEqual([nomes[0]])
})

it('lida de novo no fim do prazo, a foto passa a ser a mais nova', async () => {
  await abrir('primeira')
  await vi.advanceTimersByTimeAsync(59_500)
  for (let n = 0; n < 59; n += 1) await abrir(`foto-${n}`)
  await abrir('primeira')
  await abrir('a mais')
  leituras = []
  await abrir('primeira')
  expect(leituras).toEqual([])
  expect(quantas().guardadas).toBe(60)
})

it('os bytes saem no fim do prazo, sem nenhum pedido novo', async () => {
  await abrir('foto', async () => {
    /* A leitura demora 4 segundos: os 60 contam do começo dela. */
    vi.advanceTimersByTime(4_000)
    return aberta()
  })
  await vi.advanceTimersByTimeAsync(55_999)
  expect(quantas().guardadas).toBe(1)
  await vi.advanceTimersByTimeAsync(1)
  expect(quantas().guardadas).toBe(0)
})

it('o alarme da primeira leitura não apaga a segunda', async () => {
  await abrir('foto')
  await vi.advanceTimersByTimeAsync(59_500)
  await abrir('foto')
  await vi.advanceTimersByTimeAsync(1_000)
  expect(quantas().guardadas).toBe(1)
  expect(leituras).toHaveLength(2)
})

it('o alarme não segura o servidor aberto', async () => {
  vi.useRealTimers()
  const marcados = vi.spyOn(globalThis, 'setTimeout')
  await abrir('foto')
  const alarmes = marcados.mock.results.map(({ value }) => value as NodeJS.Timeout)
  expect(alarmes.map((alarme) => alarme.hasRef())).toEqual([false])
  alarmes.forEach(clearTimeout)
})

it('a leitura que rejeita chega a quem esperava, não se guarda nem prende a seguinte', async () => {
  const falha = () => Promise.reject(new Error('sem rede'))
  const juntas = await Promise.allSettled([abrir('foto', falha), abrir('foto', falha)])
  expect(juntas.map(({ status }) => status)).toEqual(['rejected', 'rejected'])
  expect(leituras).toHaveLength(1)
  expect(quantas()).toEqual({ guardadas: 0, emLeitura: 0 })
  expect(await abrir('foto')).toMatchObject({ leitura: { situacao: 'aberta' }, segundos: 60 })
})

it.each(['nao-encontrada', 'indisponivel'] as const)(
  '%s não se guarda, também para os pedidos juntos',
  async (situacao) => {
    const fechada = async () => ({ situacao })
    for (const lida of await Promise.all([abrir('foto', fechada), abrir('foto', fechada)]))
      expect(lida.leitura).toEqual({ situacao })
    expect(leituras).toHaveLength(1)
    expect(quantas()).toEqual({ guardadas: 0, emLeitura: 0 })
    expect((await abrir('foto')).leitura.situacao).toBe('aberta')
  }
)

it('a leitura que passou do prazo inteiro é entregue sem cópia, e não se guarda', async () => {
  const lida = await abrir('foto', async () => {
    vi.advanceTimersByTime(59_500)
    return aberta()
  })
  expect(lida).toMatchObject({ leitura: { situacao: 'aberta' }, segundos: 0 })
  expect(quantas().guardadas).toBe(0)
})

/* Suspenso, o servidor pode acordar com um relógio parado; e a data pode ser acertada para trás. */
it.each([
  ['a data para', () => vi.spyOn(Date, 'now').mockReturnValue(Date.now()), 'performance'],
  ['a data volta', () => vi.spyOn(Date, 'now').mockReturnValue(Date.now() - 1e9), 'performance'],
  ['o outro para', () => vi.spyOn(performance, 'now').mockReturnValue(performance.now()), 'Date'],
])('quando %s, o prazo vale pelo relógio que anda', async (_, prender, queAnda) => {
  await abrir('foto')
  prender()
  /* Sem o alarme: suspenso, ele também não toca. */
  const depois = queAnda === 'Date' ? Date.now() + 59_500 : performance.now() + 59_500
  vi.spyOn(queAnda === 'Date' ? Date : performance, 'now').mockReturnValue(depois)
  await abrir('foto')
  expect(leituras).toHaveLength(2)
})

it('a memória é do servidor: outra cópia do módulo lê a mesma', async () => {
  vi.resetModules()
  const outra = await import('./memoria-da-foto')
  expect(outra.abrirComMemoria).not.toBe(abrirComMemoria)
  await abrir('foto')
  const lida = await outra.abrirComMemoria('foto', () => Promise.reject(new Error('leu de novo')))
  expect(lida.leitura.situacao).toBe('aberta')
})
