// @vitest-environment node
/*
 * A SEGUNDA TRAVA DA R2 (change pagina-eventos, D7; spec publicacao-do-site, cenário "A
 * segunda trava"): /noticias e /eventos chamadas direto, sem passar pelo interruptor
 * (src/proxy.ts), que no e2e responde primeiro.
 *
 * Cada página é desenhada por inteiro, com os componentes assíncronos: só chamar a função
 * da página não chegaria à leitura, e "não leu" passaria sem trava nenhuma. Por isso o caso
 * com a R2 ligada vem junto e exige uma leitura (RP-12).
 */
import { prerender } from 'react-dom/static'
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import PaginaEventos from './eventos/page'
import PaginaNoticias from './noticias/page'

const leitura = vi.hoisted(() => ({ chamadas: [] as string[] }))

vi.mock('@/features/noticias/dados', () => ({
  listarNoticiasPublicadas: async () => {
    leitura.chamadas.push('noticias')
    return { situacao: 'disponivel', itens: [] }
  },
}))

vi.mock('@/features/eventos/dados', () => {
  const ler = (nome: string) => async () => {
    leitura.chamadas.push(nome)
    return { situacao: 'disponivel', itens: [] }
  }
  return { listarProximosEventos: ler('proximos'), listarEventosAnteriores: ler('anteriores') }
})

type Busca = Record<string, string>
type Pagina = (props: { searchParams: Promise<Busca> }) => Promise<React.ReactElement>

const abrir = async (pagina: Pagina, busca: Busca = {}) =>
  prerender(await pagina({ searchParams: Promise.resolve(busca) }))

const PAGINAS: ReadonlyArray<[string, Pagina, Busca, string]> = [
  ['/noticias', PaginaNoticias, {}, 'noticias'],
  ['/eventos', PaginaEventos, {}, 'proximos'],
  ['/eventos?lista=anteriores', PaginaEventos, { lista: 'anteriores' }, 'anteriores'],
]
let recusas = 0

beforeEach(() => {
  leitura.chamadas = []
})
afterEach(() => {
  vi.unstubAllEnvs()
})

describe.each(PAGINAS)('a segunda trava de %s', (_endereco, pagina, busca, lida) => {
  it.each([undefined, '', 'false', 'TRUE', ' true'])(
    'com R2_PUBLICADA=%j, não encontrada, e a leitura não é chamada',
    async (valor) => {
      vi.stubEnv('R2_PUBLICADA', valor)
      const falha = await abrir(pagina, busca).then(
        () => 'a página abriu',
        (erro: { digest?: string }) => erro.digest
      )
      expect({ falha, leituras: leitura.chamadas }).toEqual({
        falha: 'NEXT_HTTP_ERROR_FALLBACK;404',
        leituras: [],
      })
      recusas += 1
    }
  )

  it('com a R2 ligada, a página abre e lê uma vez', async () => {
    vi.stubEnv('R2_PUBLICADA', 'true')
    await abrir(pagina, busca)
    expect(leitura.chamadas).toEqual([lida])
  })
})

afterAll(() => {
  process.stdout.write(`Recusas da segunda trava, sem leitura do banco: ${recusas} de 15\n`)
})
