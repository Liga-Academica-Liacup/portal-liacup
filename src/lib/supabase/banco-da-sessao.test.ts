// @vitest-environment node
/*
 * O banco com a sessão de quem pede (change painel-de-noticias, D4): o pedido leva o token da pessoa;
 * sem sessão, não há pedido; e o token não é renovado nem aparece em lugar nenhum.
 */
import { afterAll, afterEach, beforeEach, expect, it, vi } from 'vitest'
import {
  aparelho,
  desmontarPainelFalso,
  montarPainelFalso,
  SEGREDOS,
} from '../../../tests/banco-da-sessao-falso'
import { abrirBancoDaSessao } from './banco-da-sessao'

vi.mock(
  'next/headers',
  async () => (await import('../../../tests/banco-da-sessao-falso')).cabecalhosDoNext
)

let painel: ReturnType<typeof montarPainelFalso>
let recusas = 0

beforeEach(() => {
  painel = montarPainelFalso()
})
afterEach(() => {
  expect(painel.registro.join('\n')).not.toMatch(SEGREDOS)
  /* Uma página não grava cookie: este cliente nunca tenta. */
  expect(aparelho.gravacoes).toBe(0)
  desmontarPainelFalso()
})
afterAll(() => {
  process.stdout.write(`Banco da sessão: ${recusas} recusas sem nenhum pedido ao banco\n`)
})

const ler = async () => (await abrirBancoDaSessao()).from('noticias').select('id')

it('o pedido vai com o token da pessoa, e sem falar com o serviço de contas', async () => {
  painel.entrar()
  await ler()
  expect(painel.pedidos).toMatchObject([{ tabela: 'noticias', quem: 'sessao' }])
  expect(painel.servico.pedidos).toEqual([])
})

it('com o token no fim, usa o que tem: não o renova', async () => {
  painel.entrar(60)
  await ler()
  expect(painel.pedidos).toMatchObject([{ quem: 'sessao' }])
  expect(painel.servico.pedidos).toEqual([])
})

it('o banco fora não é perguntado de novo pela biblioteca', async () => {
  painel.entrar()
  painel.bancoResponde(async () => Response.json({}, { status: 503 }))
  await ler()
  expect(painel.pedidos).toHaveLength(1)
})

/* Change imagem-das-noticias: a biblioteca não aceita um sinal ao enviar nem ao apagar arquivo. */
it('o sinal de quem abre vale para todo pedido, e o da consulta vence', async () => {
  painel.entrar()
  const sinais: unknown[] = []
  vi.stubGlobal('fetch', async (_: unknown, opcoes: RequestInit) => {
    sinais.push(opcoes.signal)
    return Response.json([])
  })
  const doCliente = new AbortController().signal
  const daConsulta = new AbortController().signal
  const banco = await abrirBancoDaSessao(doCliente)
  await banco.storage.from('x').remove(['a'])
  await banco.storage.from('x').upload('a', Buffer.from('a'))
  await banco.from('noticias').select('id').abortSignal(daConsulta)
  expect(sinais).toHaveLength(3)
  expect(sinais[0]).toBe(doCliente)
  expect(sinais[1]).toBe(doCliente)
  expect(sinais[2]).toBe(daConsulta)
})

it.each([
  ['sem cookie', () => {}],
  ['com o token vencido', () => painel.entrar(-10)],
  ['com um cookie inventado', () => void aparelho.cookies.set('__Host-liacup-painel', 'inventado')],
])('%s: recusa, e não pede como visitante', async (_caso, preparar) => {
  preparar()
  await expect(abrirBancoDaSessao()).rejects.toMatchObject({ categoria: 'sem sessão' })
  expect(painel.pedidos).toEqual([])
  expect(painel.servico.pedidos).toEqual([])
  recusas += 1
})

it.each(['NEXT_PUBLIC_SUPABASE_URL', 'NEXT_PUBLIC_SUPABASE_ANON_KEY'])(
  'sem %s: recusa, e nada é pedido',
  async (nome) => {
    painel.entrar()
    vi.stubEnv(nome, '')
    await expect(abrirBancoDaSessao()).rejects.toMatchObject({ categoria: 'configuração ausente' })
    expect(painel.pedidos).toEqual([])
    recusas += 1
  }
)
