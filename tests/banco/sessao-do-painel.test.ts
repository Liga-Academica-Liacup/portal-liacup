/*
 * A SESSÃO DO PAINEL CONTRA O SERVIÇO DE CONTAS DE VERDADE, no projeto de teste (change
 * entrar-no-painel, 2.2; D3, "Conta apagada"). O serviço falso dos testes de unidade responde o
 * que se supõe; aqui se vê o que ele responde de fato.
 *
 * As contas nascem e morrem aqui, com senha sorteada na hora. O `cookies()` do Next é imitado.
 */
import { randomBytes } from 'node:crypto'
import { NextRequest } from 'next/server'
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { exigirPapelDaDiretoria } from '@/lib/supabase/guarda-do-painel'
import { cuidarDaSessao } from '@/lib/supabase/renovar-sessao'
import { criarSessao, encerrarSessoesDaConta } from '@/lib/supabase/sessao'
import { exigir } from '../politicas/ambiente'
import { clienteDeServico } from '../politicas/clientes'

let aparelho = new Map<string, string>()

vi.mock('next/headers', () => ({
  cookies: async () => ({
    getAll: () => [...aparelho].map(([name, value]) => ({ name, value })),
    set: (nome: string, valor: string, { maxAge }: { maxAge: number }) => {
      if (maxAge === 0) aparelho.delete(nome)
      else aparelho.set(nome, valor)
    },
  }),
}))
vi.mock('next/server', async (original) => ({
  ...(await original<typeof import('next/server')>()),
  connection: async () => {},
}))

const admin = () => clienteDeServico().auth.admin
const criadas: string[] = []
let recusas = 0

async function novaConta(papel?: string) {
  const email = `painel.${randomBytes(6).toString('hex')}@example.com`
  const senha = randomBytes(18).toString('base64url')
  const { data, error } = await admin().createUser({
    email,
    password: senha,
    email_confirm: true,
    app_metadata: papel ? { papel } : {},
  })
  if (error) throw new Error('não foi possível criar a conta de teste')
  criadas.push(data.user.id)
  return { id: data.user.id, email, senha }
}

const guarda = () =>
  exigirPapelDaDiretoria().then(
    ({ id }) => id,
    (erro: { digest?: string }) => {
      const destino = erro.digest?.split(';')[2]
      if (destino !== '/painel/entrar') throw erro
      recusas += 1
      return 'recusada'
    }
  )

/** Espera que a mudança tenha acontecido: sem isto, a recusa poderia vir de outra causa. */
async function mudar(pedido: PromiseLike<{ error: unknown }>) {
  expect((await pedido).error).toBeNull()
}

beforeEach(() => {
  aparelho = new Map()
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', exigir('SUPABASE_TESTE_URL'))
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY', exigir('SUPABASE_TESTE_ANON_KEY'))
  vi.stubEnv('SITE_PUBLICADO', 'true')
  vi.stubEnv('PAINEL_PUBLICADO', 'true')
})
afterEach(() => {
  vi.unstubAllEnvs()
})
afterAll(async () => {
  for (const id of criadas) await admin().deleteUser(id)
  let sobraram = 0
  for (const id of criadas) if ((await admin().getUserById(id)).data.user) sobraram += 1
  process.stdout.write(
    `Sessão do painel no banco: ${criadas.length} contas criadas, ${sobraram} sobraram, ` +
      `${recusas} recusas da guarda\n`
  )
  expect(sobraram).toBe(0)
})

describe('a sessão do painel, no serviço de contas de verdade', () => {
  it.each(['administrador', 'editor'])('%s entra, e a guarda a deixa passar', async (papel) => {
    const conta = await novaConta(papel)
    expect(await criarSessao(conta.email, conta.senha)).toMatchObject({ situacao: 'entrou' })
    expect(await guarda()).toBe(conta.id)
  })

  it('senha errada, e-mail sem conta, banida e apagada: a mesma resposta', async () => {
    const [certa, banida, apagada] = [
      await novaConta('editor'),
      await novaConta('editor'),
      await novaConta('editor'),
    ]
    await mudar(admin().updateUserById(banida.id, { ban_duration: '24h' }))
    await mudar(admin().deleteUser(apagada.id, true))
    const respostas = [
      await criarSessao(certa.email, 'senha-errada'),
      await criarSessao('ninguem.no.painel@example.com', 'senha-errada'),
      await criarSessao(banida.email, banida.senha),
      await criarSessao(apagada.email, apagada.senha),
    ]
    for (const resposta of respostas) expect(resposta).toEqual({ situacao: 'recusada' })
    expect(aparelho.size).toBe(0)
  })

  it.each([undefined, 'colaborador'])('papel %s: sem acesso, e nenhum cookie', async (papel) => {
    const conta = await novaConta(papel)
    expect(await criarSessao(conta.email, conta.senha)).toEqual({ situacao: 'sem-acesso' })
    expect(aparelho.size).toBe(0)
  })

  it.each([
    ['banida', (id: string) => admin().updateUserById(id, { ban_duration: '24h' })],
    ['sem o papel', (id: string) => admin().updateUserById(id, { app_metadata: { papel: null } })],
    ['apagada', (id: string) => admin().deleteUser(id, true)],
  ] as const)('conta %s com a sessão aberta: recusada no pedido seguinte', async (_c, muda) => {
    const conta = await novaConta('administrador')
    await criarSessao(conta.email, conta.senha)
    expect(await guarda()).toBe(conta.id)
    await mudar(muda(conta.id))
    expect(await guarda()).toBe('recusada')
  })

  it('apagada com o papel devolvido: a recusa se mantém (D3)', async () => {
    const conta = await novaConta('administrador')
    await criarSessao(conta.email, conta.senha)
    const antes = new Map(aparelho)
    await mudar(admin().deleteUser(conta.id, true))
    const devolvido = await admin().updateUserById(conta.id, {
      app_metadata: { papel: 'administrador' },
    })
    expect(devolvido.error).toBeNull()
    expect(devolvido.data.user?.app_metadata.papel).toBe('administrador')
    aparelho = antes
    expect(await guarda()).toBe('recusada')
  })

  it('sair encerra o outro aparelho também', async () => {
    const conta = await novaConta('editor')
    await criarSessao(conta.email, conta.senha)
    const outro = aparelho
    aparelho = new Map()
    await criarSessao(conta.email, conta.senha)
    expect(await encerrarSessoesDaConta()).toBe(true)
    expect(aparelho.size).toBe(0)
    aparelho = outro
    expect(await guarda()).toBe('recusada')
  })

  it('o token vencido é renovado no proxy, e o novo vale', async () => {
    const conta = await novaConta('editor')
    await criarSessao(conta.email, conta.senha)
    const [nome, valor] = [...aparelho][0]!
    const sessao = JSON.parse(Buffer.from(valor.slice('base64-'.length), 'base64url').toString())
    sessao.expires_at = 1
    aparelho.set(nome, `base64-${Buffer.from(JSON.stringify(sessao)).toString('base64url')}`)
    expect(await guarda()).toBe('recusada')

    aparelho.set(nome, `base64-${Buffer.from(JSON.stringify(sessao)).toString('base64url')}`)
    const pedido = new NextRequest('http://localhost:3000/painel', {
      headers: { cookie: [...aparelho].map(([n, v]) => `${n}=${v}`).join('; ') },
    })
    await cuidarDaSessao(pedido)
    aparelho = new Map(pedido.cookies.getAll().map((c) => [c.name, c.value]))
    const nova = JSON.parse(
      Buffer.from(aparelho.get(nome)!.slice('base64-'.length), 'base64url').toString()
    )
    /* Comparados aqui, e não por `expect`, para um token nunca sair na mensagem de falha. */
    expect(nova.refresh_token !== sessao.refresh_token).toBe(true)
    expect(await guarda()).toBe(conta.id)
  })
})
