/*
 * O PAINEL SEM REDE, para os testes de unidade das notícias do painel (change painel-de-noticias): o
 * aparelho de quem pede, com os cookies e os cabeçalhos, e o banco falso, que anota cada pedido. As
 * contas são as de `servico-de-contas-falso.ts`, e as bibliotecas são as de verdade.
 *
 * Quem prova o banco de verdade é tests/banco/noticias-do-painel.test.ts.
 */
import { vi } from 'vitest'
import {
  cookiesPara,
  ENDERECO_FALSO,
  MARCA_DO_SERVICO,
  servicoDeContasFalso,
} from './servico-de-contas-falso'

export const aparelho = {
  cookies: new Map<string, string>(),
  cabecalhos: {} as Record<string, string>,
  /** Quantas vezes se tentou gravar ou apagar um cookie. */
  gravacoes: 0,
}

/** O que entra no lugar de `next/headers`. */
export const cabecalhosDoNext = {
  headers: async () => new Headers(aparelho.cabecalhos),
  cookies: async () => ({
    getAll: () => [...aparelho.cookies].map(([name, value]) => ({ name, value })),
    set: (nome: string, valor: string, { maxAge }: { maxAge: number }) => {
      aparelho.gravacoes += 1
      if (maxAge === 0) aparelho.cookies.delete(nome)
      else aparelho.cookies.set(nome, valor)
    },
  }),
}

export type PedidoAoBanco = {
  metodo: string
  tabela: string
  busca: URLSearchParams
  corpo: Record<string, unknown> | null
  /** `sessao` se o pedido leva o token da pessoa. Qualquer outra credencial é defeito. */
  quem: 'sessao' | 'outra credencial'
  cabecalhos: Headers
}

const CHAVE_PUBLICA = 'chave-publica-de-mentira'

/** O que nunca pode aparecer em registro nem em resposta. */
export const SEGREDOS = new RegExp(
  `${MARCA_DO_SERVICO}|${CHAVE_PUBLICA}|acesso-\\d|renovacao-\\d|@example|base64-`
)

/** Liga tudo antes de cada teste. A Ana é da diretoria, e o pedido chega da tela do painel. */
export function montarPainelFalso() {
  const ana = {
    id: 'id-ana',
    email: 'ana@example.com',
    senha: 'senha-de-ana',
    app_metadata: { papel: 'editor' },
  }
  const servico = servicoDeContasFalso([ana])
  const pedidos: PedidoAoBanco[] = []
  const registro: string[] = []
  let responder: () => Promise<Response> = async () => Response.json([])

  const buscar = async (alvo: Parameters<typeof fetch>[0], opcoes: RequestInit = {}) => {
    const url = new URL(alvo instanceof Request ? alvo.url : String(alvo))
    if (!url.pathname.startsWith('/rest/v1/')) return servico.buscar(alvo, opcoes)
    const cabecalhos = new Headers(opcoes.headers)
    const autorizacao = cabecalhos.get('authorization') ?? ''
    pedidos.push({
      metodo: opcoes.method ?? 'GET',
      tabela: url.pathname.slice('/rest/v1/'.length),
      busca: url.searchParams,
      corpo: opcoes.body ? JSON.parse(String(opcoes.body)) : null,
      quem: /^Bearer acesso-\d+$/.test(autorizacao) ? 'sessao' : 'outra credencial',
      cabecalhos,
    })
    return responder()
  }

  aparelho.cookies.clear()
  aparelho.gravacoes = 0
  aparelho.cabecalhos = {
    host: 'painel.liacup.com.br',
    origin: 'https://painel.liacup.com.br',
  }
  vi.stubGlobal('fetch', buscar)
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', ENDERECO_FALSO)
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY', CHAVE_PUBLICA)
  vi.stubEnv('SITE_PUBLICADO', 'true')
  vi.stubEnv('PAINEL_PUBLICADO', 'true')
  for (const nivel of ['error', 'warn', 'log', 'info', 'debug'] as const)
    vi.spyOn(console, nivel).mockImplementation((...partes) => {
      registro.push(partes.map(String).join(' '))
    })

  return {
    ana,
    servico,
    pedidos,
    registro,
    /** O banco passa a responder isto. */
    bancoResponde: (resposta: () => Promise<Response>) => void (responder = resposta),
    /** A Ana entra, com um token que vale por tantos segundos. */
    entrar: (validade?: number) => {
      for (const { name, value } of cookiesPara(servico.abrir(ana, validade)))
        aparelho.cookies.set(name, value)
    },
  }
}

export function desmontarPainelFalso(): void {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
}

/** O que a ação devolve, '404', ou o endereço para onde ela leva. */
export async function resultadoDe<T>(acao: Promise<T>): Promise<T | string | undefined> {
  try {
    return await acao
  } catch (erro) {
    const digest = String((erro as { digest?: string }).digest)
    if (digest.startsWith('NEXT_HTTP_ERROR_FALLBACK;404')) return '404'
    if (digest.startsWith('NEXT_REDIRECT')) return digest.split(';')[2]
    throw erro
  }
}
