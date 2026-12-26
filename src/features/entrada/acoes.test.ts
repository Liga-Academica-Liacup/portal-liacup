// @vitest-environment node
/*
 * AS AÇÕES DE ENTRAR E DE SAIR (change entrar-no-painel, D4; spec entrada-no-painel), com a
 * biblioteca de verdade e o serviço de contas falso no lugar da rede.
 */
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MILISSEGUNDOS_DE_TEMPO_LIMITE } from '@/lib/supabase/pedido-ao-banco'
import {
  cookiesPara,
  ENDERECO_FALSO,
  MARCA_DO_SERVICO,
  servicoDeContasFalso,
} from '../../../tests/servico-de-contas-falso'
import { provaDaContagem } from '@/lib/utils/prova-da-contagem'
import { entrar, sair } from './acoes'
import { MENSAGENS_DA_ENTRADA } from './conteudo'
import { ENTRADA_VAZIA } from './regras'

const aparelho = new Map<string, string>()
let cabecalhos: Record<string, string>

vi.mock('next/headers', () => ({
  headers: async () => new Headers(cabecalhos),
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

const conta = (nome: string, resto: object = {}) => ({
  id: `id-${nome}`,
  email: `${nome}@example.com`,
  senha: `senha-de-${nome}`,
  app_metadata: { papel: 'editor' },
  ...resto,
})

let servico: ReturnType<typeof servicoDeContasFalso>
let registro: string[]
let semPergunta = 0

beforeEach(() => {
  servico = servicoDeContasFalso([
    conta('ana'),
    conta('sem', { app_metadata: {} }),
    conta('ban', { banned_until: '2099-01-01T00:00:00Z' }),
    conta('apa', { deleted_at: '2026-01-01T00:00:00Z' }),
  ])
  aparelho.clear()
  registro = []
  cabecalhos = { 'x-vercel-forwarded-for': '203.0.113.7' }
  vi.stubGlobal('fetch', servico.buscar)
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', ENDERECO_FALSO)
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY', 'chave-de-mentira')
  vi.stubEnv('SAL_DO_RESUMO_DE_ORIGEM', 'sal-de-mentira')
  vi.stubEnv('SITE_PUBLICADO', 'true')
  vi.stubEnv('PAINEL_PUBLICADO', 'true')
  for (const nivel of ['error', 'warn', 'log', 'info', 'debug'] as const)
    vi.spyOn(console, nivel).mockImplementation((...partes) => {
      registro.push(partes.map(String).join(' '))
    })
})

afterEach(() => {
  /* Em nenhum caso o registro traz a mensagem do serviço, um e-mail, uma senha ou um endereço. */
  expect(registro.join('\n')).not.toMatch(
    new RegExp(`${MARCA_DO_SERVICO}|@example|senha-|sal-de|203\\.0`)
  )
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
})

/** O estado que a ação devolve, '404', ou o endereço para onde ela leva. */
async function resultado(acao: Promise<unknown>) {
  try {
    return await acao
  } catch (erro) {
    const digest = String((erro as { digest?: string }).digest)
    if (digest.startsWith('NEXT_HTTP_ERROR_FALLBACK;404')) return '404'
    if (digest.startsWith('NEXT_REDIRECT')) return digest.split(';')[2]
    throw erro
  }
}

function tentar(email: string, senha: string, extras: Record<string, string> = {}) {
  const formulario = new FormData()
  for (const [nome, valor] of Object.entries({ email, senha, ...extras }))
    formulario.set(nome, valor)
  return resultado(entrar(ENTRADA_VAZIA, formulario))
}
const recusa = (email: string, aviso: string) => ({
  email,
  erros: { email: null, senha: null },
  aviso,
})

describe('entrar', () => {
  it('certa: conta a tentativa, pergunta e leva ao painel, sempre ao mesmo endereço', async () => {
    const extras = { destino: 'https://outro.site', next: '/sobre', redirectTo: '//outro.site' }
    expect(await tentar(' Ana@Example.com ', 'senha-de-ana', extras)).toBe('/painel')
    expect(servico.pedidos).toEqual(['rpc/contar_tentativa', 'token password'])
    expect(aparelho.size).toBe(1)
    expect(registro).toEqual([])
  })

  it('as quatro recusas têm a mesma resposta, e nenhuma deixa sessão', async () => {
    const respostas = []
    for (const [email, senha] of [
      ['ana@example.com', 'senha-errada'],
      ['ninguem@example.com', 'senha-errada'],
      ['ban@example.com', 'senha-de-ban'],
      ['apa@example.com', 'senha-de-apa'],
    ] as const) {
      const resposta = await tentar(email, senha)
      /* O e-mail devolvido é o que a própria pessoa digitou; o resto tem de ser igual. */
      expect(resposta).toEqual(recusa(email, MENSAGENS_DA_ENTRADA.recusada))
      respostas.push(JSON.stringify(resposta).replace(email, ''))
    }
    expect(respostas).toHaveLength(4)
    expect(new Set(respostas).size).toBe(1)
    expect(respostas[0]).not.toContain(MARCA_DO_SERVICO)
    expect(aparelho.size).toBe(0)
    expect(servico.sessoesAbertas()).toBe(0)
    expect(registro).toEqual([])
  })

  it('conta certa sem papel: a frase dela, desconectada na hora', async () => {
    expect(await tentar('sem@example.com', 'senha-de-sem')).toEqual(
      recusa('sem@example.com', MENSAGENS_DA_ENTRADA.semAcesso)
    )
    expect(servico.pedidos.at(-1)).toBe('logout local')
    expect(servico.sessoesAbertas()).toBe(0)
    expect(aparelho.size).toBe(0)
  })

  it.each([
    ['e-mail malformado', 'ana', 'senha-x', 'email', MENSAGENS_DA_ENTRADA.emailInvalido],
    ['senha vazia', 'ana@example.com', '', 'senha', MENSAGENS_DA_ENTRADA.semSenha],
    ['senha enorme', 'ana@example.com', 'x'.repeat(73), 'senha', MENSAGENS_DA_ENTRADA.recusada],
  ])('%s: erro no campo, sem contar nem perguntar', async (_caso, email, senha, campo, erro) => {
    expect(await tentar(email, senha)).toMatchObject({
      email,
      aviso: null,
      erros: { [campo]: erro },
    })
    expect(servico.pedidos).toEqual([])
    semPergunta += 1
  })

  it('limite atingido: recusa mesmo a senha certa, sem perguntar ao serviço', async () => {
    servico.contarCom(async () => Response.json(false))
    for (const email of ['ana@example.com', 'ninguem@example.com'])
      expect(await tentar(email, 'senha-de-ana')).toEqual(
        recusa(email, MENSAGENS_DA_ENTRADA.limite)
      )
    expect(servico.pedidos).toEqual(['rpc/contar_tentativa', 'rpc/contar_tentativa'])
    semPergunta += 2
  })

  it('sem o sal, ninguém entra, e nada é pedido', async () => {
    vi.stubEnv('SAL_DO_RESUMO_DE_ORIGEM', '')
    expect(await tentar('ana@example.com', 'senha-de-ana')).toEqual(
      recusa('ana@example.com', MENSAGENS_DA_ENTRADA.indisponivel)
    )
    expect(servico.pedidos).toEqual([])
    expect(registro).toEqual(['[painel] leitura indisponivel: configuração ausente'])
    semPergunta += 1
  })

  it.each([
    ['erro do banco', async () => Response.json({ message: MARCA_DO_SERVICO }, { status: 500 })],
    ['função que não existe', async () => Response.json({ code: 'PGRST202' }, { status: 404 })],
    ['sem rede', async () => Promise.reject(new Error(MARCA_DO_SERVICO))],
    ['resposta vazia', async () => Response.json(null)],
    ['resposta que não é sim nem não', async () => Response.json('true')],
  ])('contagem com %s: ninguém entra', async (_caso, resposta) => {
    servico.contarCom(resposta)
    expect(await tentar('ana@example.com', 'senha-de-ana')).toEqual(
      recusa('ana@example.com', MENSAGENS_DA_ENTRADA.indisponivel)
    )
    expect(servico.pedidos).toEqual(['rpc/contar_tentativa'])
    expect(registro).toHaveLength(1)
    semPergunta += 1
  })

  it('contagem que não responde: para em 5 segundos, e ninguém entra', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    servico.contarCom(() => new Promise(() => {}))
    const resposta = tentar('ana@example.com', 'senha-de-ana')
    await vi.advanceTimersByTimeAsync(MILISSEGUNDOS_DE_TEMPO_LIMITE)
    expect(await resposta).toMatchObject({ aviso: MENSAGENS_DA_ENTRADA.indisponivel })
    expect(servico.pedidos).toEqual(['rpc/contar_tentativa'])
    semPergunta += 1
  })

  it('serviço de contas fora: a frase de indisponível, sem detalhe', async () => {
    servico.quebrar(async () => Response.json({ msg: MARCA_DO_SERVICO }, { status: 503 }))
    expect(await tentar('ana@example.com', 'senha-de-ana')).toEqual(
      recusa('ana@example.com', MENSAGENS_DA_ENTRADA.indisponivel)
    )
    expect(registro).toHaveLength(1)
  })

  it('a contagem recebe só resumos, iguais para a mesma pessoa', async () => {
    await tentar('ana@example.com', 'errada')
    await tentar(' ANA@example.com', 'errada')
    cabecalhos = { 'x-vercel-forwarded-for': '198.51.100.9' }
    await tentar('ana@example.com', 'errada')
    /* O que o visitante escreve não muda o endereço. */
    cabecalhos['x-forwarded-for'] = '192.0.2.1'
    await tentar('ana@example.com', 'errada')
    const [a, b, c, d] = servico.contagens
    expect(a).toEqual({
      prova: provaDaContagem('sal-de-mentira'),
      tipo: 'entrar',
      email_resumido: expect.stringMatching(/^[A-Za-z0-9_-]{43}$/),
      endereco_resumido: expect.stringMatching(/^[A-Za-z0-9_-]{43}$/),
    })
    expect(b).toEqual(a)
    expect(c?.email_resumido).toBe(a?.email_resumido)
    expect(c?.endereco_resumido).not.toBe(a?.endereco_resumido)
    expect(d).toEqual(c)
  })
})

describe('sair', () => {
  const comSessao = () => {
    for (const { name, value } of cookiesPara(servico.abrir(conta('ana'))))
      aparelho.set(name, value)
  }

  it('encerra a sessão, apaga o cookie e leva à entrada', async () => {
    comSessao()
    expect(await resultado(sair())).toBe('/painel/entrar')
    expect(servico.pedidos).toEqual(['user', 'logout global'])
    expect(servico.sessoesAbertas()).toBe(0)
    expect(aparelho.size).toBe(0)
  })

  it('sem sessão, só leva à entrada; com o serviço fora, apaga o cookie do mesmo jeito', async () => {
    expect(await resultado(sair())).toBe('/painel/entrar')
    expect(servico.pedidos).toEqual([])
    comSessao()
    servico.quebrar(async () => new Response('x', { status: 503 }))
    expect(await resultado(sair())).toBe('/painel/entrar')
    expect(aparelho.size).toBe(0)
  })
})

it.each([
  ['true', undefined],
  ['true', 'TRUE'],
  [undefined, 'true'],
])('SITE_PUBLICADO=%j e PAINEL_PUBLICADO=%j: 404 nas duas, sem nenhum pedido', async (s, p) => {
  vi.stubEnv('SITE_PUBLICADO', s)
  vi.stubEnv('PAINEL_PUBLICADO', p)
  expect(await tentar('ana@example.com', 'senha-de-ana')).toBe('404')
  expect(await resultado(sair())).toBe('404')
  expect(servico.pedidos).toEqual([])
  expect(aparelho.size).toBe(0)
  semPergunta += 2
})

afterAll(() => {
  process.stdout.write(
    `Ações da entrada: 4 recusas iguais · ${semPergunta} pedidos barrados sem consultar o serviço de contas\n`
  )
})
