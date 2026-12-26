// @vitest-environment node
/*
 * O QUE O SITE MANDA À CONTAGEM (change recuperar-a-senha, D2 e Q4), nos três tipos. O que o banco
 * faz com isso está em tests/politicas/, e o que a ação faz com a resposta, em acoes.test.ts.
 */
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { provaDaContagem } from '@/lib/utils/prova-da-contagem'
import { ENDERECO_FALSO, servicoDeContasFalso } from '../../../tests/servico-de-contas-falso'
import { contarTentativa } from './dados'
import type { Tentativa } from './tipos'

const SAL = 'sal-de-mentira'
const [email, endereco] = ['ana@example.com', '203.0.113.7']
const TENTATIVAS: Tentativa[] = [
  { tipo: 'entrar', email, endereco },
  { tipo: 'recuperar', email, endereco },
  { tipo: 'trocar', endereco },
]

let servico: ReturnType<typeof servicoDeContasFalso>
let registro: string[]

beforeEach(() => {
  servico = servicoDeContasFalso([])
  registro = []
  vi.stubGlobal('fetch', servico.buscar)
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', ENDERECO_FALSO)
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY', 'chave-de-mentira')
  vi.stubEnv('SAL_DO_RESUMO_DE_ORIGEM', SAL)
  for (const nivel of ['error', 'warn', 'log', 'info', 'debug'] as const)
    vi.spyOn(console, nivel).mockImplementation((...partes) => {
      registro.push(partes.map(String).join(' '))
    })
})
afterEach(() => {
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
})

it('toda chamada leva a mesma prova; trocar não leva e-mail', async () => {
  for (const tentativa of TENTATIVAS) expect(await contarTentativa(tentativa)).toBe('pode')
  const comEmail = ['email_resumido', 'endereco_resumido', 'prova', 'tipo']
  expect(servico.contagens.map((corpo) => Object.keys(corpo).sort())).toEqual([
    comEmail,
    comEmail,
    comEmail.slice(1),
  ])
  expect(servico.contagens.map(({ tipo }) => tipo)).toEqual(['entrar', 'recuperar', 'trocar'])
  for (const { prova } of servico.contagens) expect(prova).toBe(provaDaContagem(SAL))
})

it('nenhum resumo se repete: um tipo não gasta o limite do outro, e nenhum é a prova', async () => {
  for (const tentativa of TENTATIVAS) await contarTentativa(tentativa)
  const resumos = servico.contagens.flatMap((corpo) =>
    [corpo.email_resumido, corpo.endereco_resumido].filter(Boolean)
  )
  expect(resumos).toHaveLength(5)
  expect(new Set([...resumos, provaDaContagem(SAL)]).size).toBe(6)
  expect(JSON.stringify(servico.contagens)).not.toMatch(/ana@|203\.0/)
})

it('prova não registrada: indisponível, e o registro diz só o código', async () => {
  servico.contarCom(async () =>
    Response.json({ code: '42501', message: 'tentativa sem a prova do site' }, { status: 401 })
  )
  for (const tentativa of TENTATIVAS) expect(await contarTentativa(tentativa)).toBe('indisponivel')
  expect(registro).toHaveLength(3)
  expect(new Set(registro)).toEqual(
    new Set([expect.stringMatching(/^\[painel\] leitura indisponivel: resposta do banco.*401/)])
  )
  expect(registro.join('\n')).not.toContain(provaDaContagem(SAL))
})

it('sem o sal: indisponível, sem nenhum pedido', async () => {
  vi.stubEnv('SAL_DO_RESUMO_DE_ORIGEM', '')
  for (const tentativa of TENTATIVAS) expect(await contarTentativa(tentativa)).toBe('indisponivel')
  expect(servico.pedidos).toEqual([])
})
