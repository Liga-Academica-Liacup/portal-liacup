import { render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { lerInscricoesDoSite } from '@/features/processo-seletivo/dados'
import { ESPERA_MAXIMA_DA_INICIAL } from '@/lib/supabase/leitura'
import PaginaInicial from './page'

/*
 * A inicial e os dois blocos da R2 (change inicio-com-agenda-e-noticias, D1): a pergunta à
 * lista antes de qualquer leitura, as duas leituras em paralelo, e um bloco que não depende
 * do outro. Os `dados.ts` são falsos: nenhum banco.
 */
type Resultado = { situacao: string; itens?: unknown[]; lado: 'proximos' }
const leitura = vi.hoisted(() => ({
  pedidos: [] as unknown[],
  responder: (() => Promise.resolve({ situacao: 'indisponivel' })) as (
    nome: string
  ) => Promise<unknown>,
}))
const ler = vi.hoisted(() => (nome: string) => (opcoes: unknown) => {
  leitura.pedidos.push([nome, opcoes])
  return leitura.responder(nome)
})

vi.mock('@/features/eventos/dados', () => ({ listarEventosDaInicial: ler('eventos') }))
vi.mock('@/features/noticias/dados', () => ({ listarNoticiasPublicadas: ler('noticias') }))
vi.mock('@/features/processo-seletivo/dados', { spy: true })

const EVENTO = {
  id: 'e',
  titulo: 'Cine Paliativo',
  descricao: null,
  dataEvento: '2031-06-11T19:00:00-03:00',
  local: null,
  inscricaoUrl: null,
}
const NOTICIA = {
  id: 'n',
  titulo: 'Notícia de exemplo',
  resumo: null,
  foto: null,
  linkExterno: null,
  dataNoticia: '2026-08-10',
  categoria: 'liga',
  fonte: null,
}
const FORA: Resultado = { situacao: 'indisponivel', lado: 'proximos' }
const com = (item: unknown): Resultado => ({
  situacao: 'disponivel',
  itens: [item],
  lado: 'proximos',
})
const responderCom = (eventos: Resultado, noticias: Resultado) => {
  leitura.responder = async (nome) => (nome === 'eventos' ? eventos : noticias)
}
const titulos = () => screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)

beforeEach(() => {
  leitura.pedidos = []
  responderCom(com(EVENTO), com(NOTICIA))
})
afterEach(() => {
  vi.unstubAllEnvs()
})

describe('a inicial com a R2 desligada', () => {
  it.each([undefined, '', 'false', 'TRUE', ' true'])(
    'R2_PUBLICADA=%j: nenhuma leitura e nenhum bloco',
    async (valor) => {
      vi.stubEnv('R2_PUBLICADA', valor)
      const { container } = render(await PaginaInicial())
      expect(leitura.pedidos).toEqual([])
      expect(titulos()).toEqual(['Processo seletivo', 'Onde a Liga responde'])
      expect(container.querySelectorAll('section')).toHaveLength(4)
      expect(container.textContent).not.toMatch(/Próximos eventos|O que anda acontecendo/)
    }
  )
})

describe('a inicial com a R2 ligada', () => {
  beforeEach(() => {
    vi.stubEnv('R2_PUBLICADA', 'true')
  })

  it('pede três de cada, com a espera da inicial, e mostra os blocos na ordem do protótipo', async () => {
    render(await PaginaInicial())
    const pedido = { limite: 3, esperaMaxima: ESPERA_MAXIMA_DA_INICIAL }
    expect(ESPERA_MAXIMA_DA_INICIAL).toBe(1500)
    expect(leitura.pedidos).toEqual([
      ['eventos', pedido],
      ['noticias', pedido],
    ])
    expect(titulos()).toEqual([
      'Próximos eventos',
      'O que anda acontecendo',
      'Processo seletivo',
      'Onde a Liga responde',
    ])
  })

  it('as duas leituras correm juntas: a segunda começa sem a primeira ter voltado', async () => {
    const soltar: Array<() => void> = []
    leitura.responder = () => new Promise((resolver) => soltar.push(() => resolver(FORA)))
    const pagina = PaginaInicial()
    await Promise.resolve()
    expect(leitura.pedidos).toHaveLength(2)
    for (const responder of soltar) responder()
    render(await pagina)
    expect(screen.getAllByRole('status')).toHaveLength(2)
  })

  it.each([
    ['eventos', FORA, com(NOTICIA), 'carregar os eventos', 'Notícia de exemplo'],
    ['notícias', com(EVENTO), FORA, 'carregar as notícias', 'Cine Paliativo'],
  ])(
    'só a leitura de %s fora: o outro bloco aparece',
    async (_n, eventos, noticias, frase, item) => {
      responderCom(eventos, noticias)
      render(await PaginaInicial())
      expect(screen.getByRole('status')).toHaveTextContent(frase)
      expect(screen.getByRole('heading', { level: 3, name: item })).toBeInTheDocument()
      expect(titulos()).toHaveLength(4)
    }
  )

  it('só a leitura das inscrições fora: os eventos e as notícias aparecem', async () => {
    vi.mocked(lerInscricoesDoSite).mockResolvedValueOnce({ estado: 'indisponivel' })
    render(await PaginaInicial())
    for (const name of ['Cine Paliativo', 'Notícia de exemplo'])
      expect(screen.getByRole('heading', { level: 3, name })).toBeInTheDocument()
    expect(screen.queryByRole('status')).toBeNull()
    const faixa = screen.getByRole('region', { name: 'Processo seletivo' })
    expect(faixa).not.toHaveTextContent(/Inscrições (abertas|fechadas)/)
  })
})
