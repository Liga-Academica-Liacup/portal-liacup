// @vitest-environment node
/*
 * A MEMÓRIA DA PORTA PÚBLICA DO EDITAL (change edital-como-arquivo, D6), sozinha: a troca no meio de uma leitura, as
 * perguntas juntas, o intervalo entre elas e os dois relógios. Pela porta, com os 10 minutos simulados, está em
 * src/app/portas-do-edital.test.ts.
 */
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import type { ArquivoAberto } from '@/lib/supabase/armazenamento'
import { abrirComMemoria } from './memoria-do-edital'
import type { Edital } from './tipos'

const MEMORIA = Symbol.for('portal-liacup.edital-do-site')
type DoServidor = { [MEMORIA]?: { bytes: { arquivo: string } | null; leitura: unknown } }
const servidor = globalThis as DoServidor

const edital = (arquivo: string): Edital => ({ arquivo, numero: `${arquivo}/2026`, tamanho: 1 })
const comBytes = (texto: string): ArquivoAberto => ({
  situacao: 'aberto',
  bytes: new Blob([texto]),
})

let doSite: Edital | null | 'indisponivel'
let perguntas: number[]
let leituras: string[]
let perguntar: () => Promise<typeof doSite>
let ler: (arquivo: string) => Promise<ArquivoAberto>
let comeco: number

const abrir = async (arquivo: string) => {
  const aberto = await abrirComMemoria(arquivo, {
    perguntar: () => {
      perguntas.push(performance.now() - comeco)
      return perguntar()
    },
    ler: () => {
      leituras.push(arquivo)
      return ler(arquivo)
    },
  })
  return aberto.situacao === 'aberto'
    ? `${await aberto.bytes.text()}, ${aberto.numero}`
    : aberto.situacao
}
/** Uma promessa que se resolve à mão. */
function aMao<T>() {
  let soltar!: (valor: T) => void
  const espera = new Promise<T>((resolver) => (soltar = resolver))
  return { espera, soltar }
}
const andar = (ms: number) => vi.advanceTimersByTimeAsync(ms)

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'performance', 'Date'] })
  delete servidor[MEMORIA]
  comeco = performance.now()
  doSite = edital('01')
  perguntas = []
  leituras = []
  perguntar = async () => doSite
  ler = async (arquivo) => comBytes(`bytes do ${arquivo}`)
})
afterEach(() => {
  vi.restoreAllMocks()
  vi.useRealTimers()
  delete servidor[MEMORIA]
})

/* A corrida: a leitura do antigo começou antes da troca e termina depois. */
it('trocado durante a leitura: o antigo não se serve nem se guarda', async () => {
  const leitura = aMao<ArquivoAberto>()
  ler = (arquivo) => (arquivo === '01' ? leitura.espera : Promise.resolve(comBytes('os do novo')))
  const doAntigo = abrir('01')
  await andar(1_000)
  doSite = edital('02')
  expect(await abrir('02')).toBe('os do novo, 02/2026')

  leitura.soltar(comBytes('os do antigo'))
  await andar(1_000)
  expect(await doAntigo).toBe('nao-encontrado')
  expect(servidor[MEMORIA]!.bytes!.arquivo).toBe('02')
  expect(await abrir('02')).toBe('os do novo, 02/2026')
  expect(leituras).toEqual(['01', '02'])
})

it('a leitura que passou do prazo pergunta de novo antes de servir', async () => {
  const leitura = aMao<ArquivoAberto>()
  ler = () => leitura.espera
  const pedido = abrir('01')
  await andar(60_000)
  doSite = null
  leitura.soltar(comBytes('tarde demais'))
  expect(await pedido).toBe('nao-encontrado')
  expect(servidor[MEMORIA]!.bytes).toBeNull()
})

it('sem confirmação do banco depois da leitura, não serve', async () => {
  const leitura = aMao<ArquivoAberto>()
  ler = () => leitura.espera
  const pedido = abrir('01')
  await andar(60_000)
  doSite = 'indisponivel'
  leitura.soltar(comBytes('sem confirmação'))
  expect(await pedido).toBe('indisponivel')
})

it('a pergunta respondida depois da troca, mas começada antes, vale só 60 segundos do começo', async () => {
  const lenta = aMao<Edital>()
  perguntar = () => lenta.espera
  const pedido = abrir('01')
  await andar(4_000)
  lenta.soltar(edital('01'))
  expect(await pedido).toBe('bytes do 01, 01/2026')
  perguntar = async () => doSite
  await andar(55_999)
  await abrir('01')
  expect(perguntas).toEqual([0])
  await andar(1)
  await abrir('01')
  expect(perguntas).toEqual([0, 60_000])
})

it('vinte pedidos juntos: uma pergunta e uma leitura', async () => {
  const todos = await Promise.all(Array.from({ length: 20 }, () => abrir('01')))
  expect(new Set(todos)).toEqual(new Set(['bytes do 01, 01/2026']))
  expect([perguntas.length, leituras.length]).toEqual([1, 1])
})

it('endereços inventados, um atrás do outro: uma pergunta por segundo, e a do botão novo espera no máximo isso', async () => {
  for (let n = 0; n < 200; n += 1) {
    void abrir(`inventado-${n}`)
    await andar(50)
  }
  expect(perguntas).toEqual(Array.from({ length: 11 }, (_, segundo) => segundo * 1_000))
  expect(leituras).toEqual([])
  doSite = edital('02')
  const novo = abrir('02')
  await andar(1_000)
  expect(await novo).toBe('bytes do 02, 02/2026')
})

it('um arquivo só na memória, e os bytes saem quando o edital muda ou acaba', async () => {
  await abrir('01')
  doSite = edital('02')
  await andar(1_000)
  await abrir('02')
  expect(servidor[MEMORIA]!.bytes!.arquivo).toBe('02')
  doSite = null
  await andar(60_000)
  expect(await abrir('02')).toBe('nao-encontrado')
  expect(servidor[MEMORIA]!.bytes).toBeNull()
})

it.each(['nao-encontrado', 'indisponivel'] as const)(
  'a leitura %s não se guarda, e a seguinte tenta de novo',
  async (situacao) => {
    ler = async () => ({ situacao })
    expect(await Promise.all([abrir('01'), abrir('01')])).toEqual([situacao, situacao])
    expect(leituras).toHaveLength(1)
    ler = async () => comBytes('voltou')
    const depois = abrir('01')
    await andar(1_000)
    expect(await depois).toBe('voltou, 01/2026')
    /* Sem o arquivo, ele saiu do site: pergunta de novo já. */
    expect(perguntas).toHaveLength(situacao === 'nao-encontrado' ? 2 : 1)
  }
)

it('a pergunta e a leitura que rejeitam não prendem as seguintes', async () => {
  perguntar = () => Promise.reject(new Error('sem rede'))
  await expect(abrir('01')).rejects.toThrow('sem rede')
  perguntar = async () => doSite
  ler = () => Promise.reject(new Error('sem rede'))
  const segunda = expect(abrir('01')).rejects.toThrow('sem rede')
  await andar(1_000)
  await segunda
  expect(servidor[MEMORIA]!.leitura).toBeNull()
  ler = async () => comBytes('voltou')
  expect(await abrir('01')).toBe('voltou, 01/2026')
})

/* Suspenso, o servidor pode acordar com um relógio parado; e a data pode ser acertada para trás. */
it.each(['Date', 'performance'] as const)('só com %s andando, o prazo vale', async (queAnda) => {
  await abrir('01')
  const [data, relogio] = [Date.now(), performance.now()]
  vi.spyOn(Date, 'now').mockReturnValue(queAnda === 'Date' ? data + 60_000 : data - 1e9)
  vi.spyOn(performance, 'now').mockReturnValue(
    queAnda === 'performance' ? relogio + 60_000 : relogio
  )
  await abrir('01')
  expect(perguntas).toHaveLength(2)
})

it('a memória é do servidor: outra cópia do módulo lê a mesma', async () => {
  await abrir('01')
  vi.resetModules()
  const outra = await import('./memoria-do-edital')
  expect(outra.abrirComMemoria).not.toBe(abrirComMemoria)
  const naoPode = () => Promise.reject(new Error('foi buscar de novo'))
  const aberto = await outra.abrirComMemoria('01', { perguntar: naoPode, ler: naoPode })
  expect(aberto.situacao).toBe('aberto')
})
