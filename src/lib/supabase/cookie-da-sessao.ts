/*
 * O COOKIE DA SESSÃO DO PAINEL (change entrar-no-painel, D2), e o cliente do serviço de contas
 * que lê e escreve nele. Só no servidor: nenhum componente de navegador importa este arquivo
 * (tests/barreiras/sessao-fora-do-navegador.test.mjs).
 *
 * Duas coisas que o `@supabase/ssr` 0.12.7 faz e aqui se corrigem:
 *   - o padrão dele é `httpOnly: false`, caminho `/` e 400 dias, e os 400 dias valem mesmo quem
 *     peça outro prazo. Por isso as opções dele são ignoradas, e as daqui se aplicam na gravação;
 *   - ele só regrava o cookie quando o token muda. Quem estende as 12 horas é `gravarEm`.
 */
import { createServerClient, type CookieMethodsServer } from '@supabase/ssr'
import { esperarNoMaximo, FalhaDeLeitura } from './pedido-ao-banco'
import type { Database } from './tipos'

/**
 * O começo `__Host-` é uma regra do navegador (change painel-em-subdominio, D5): ele só aceita o
 * cookie com `Secure`, com `Path=/` e sem `Domain`. Assim, a sessão só vai ao endereço que a criou, e
 * outro endereço do domínio, como o `www`, não consegue gravar uma falsa no lugar dela. Vale também
 * para os pedaços (`.0`, `.1`), que começam igual, e para APAGAR: sem as mesmas opções, o navegador
 * ignora a ordem.
 */
const NOME = '__Host-liacup-painel'

/** 12 horas sem uso (Q5 (a)). */
export const SEGUNDOS_DA_SESSAO = 12 * 60 * 60

/** Fora do alcance de script, só por conexão segura e só no endereço que o criou. Nunca `domain`. */
export const OPCOES_DO_COOKIE = {
  httpOnly: true,
  secure: true,
  sameSite: 'lax',
  path: '/',
  maxAge: SEGUNDOS_DA_SESSAO,
} as const

type Cookie = { readonly name: string; readonly value: string }

/** Onde se grava: `cookies()` numa ação, ou os cookies da resposta no src/proxy.ts. */
export type DestinoDoCookie = {
  set: (
    nome: string,
    valor: string,
    opcoes: Omit<typeof OPCOES_DO_COOKIE, 'maxAge'> & { maxAge: number }
  ) => unknown
}

/** O nome, os pedaços dele (`.0`, `.1`) e os auxiliares da biblioteca (`-...`). */
const ehDaSessao = (nome: string) =>
  nome === NOME || nome.startsWith(`${NOME}.`) || nome.startsWith(`${NOME}-`)

/** Os cookies da sessão entre os do pedido. */
export function cookiesDaSessao(todos: readonly Cookie[]): Cookie[] {
  return todos.filter(({ name }) => ehDaSessao(name))
}

/** Apaga cada cookie da sessão que o pedido trouxe. Sem nenhum, não escreve nada. */
export function apagarDe(destino: DestinoDoCookie, daSessao: readonly Cookie[]): void {
  for (const { name } of daSessao) destino.set(name, '', { ...OPCOES_DO_COOKIE, maxAge: 0 })
}

/** Os cookies da sessão durante um pedido: a biblioteca mexe aqui, e só `gravarEm` os entrega. */
export type Pote = {
  readonly mudou: () => boolean
  readonly conteudo: () => Cookie[]
  readonly escrever: NonNullable<CookieMethodsServer['setAll']>
  readonly gravarEm: (destino: DestinoDoCookie) => void
}

/**
 * Abre o pote com os cookies do pedido. Com `vazio`, a sessão antiga não é lida, e os pedaços
 * dela são apagados na gravação.
 */
export function abrirPote(daSessao: readonly Cookie[], { vazio = false } = {}): Pote {
  const atuais = new Map(vazio ? [] : daSessao.map(({ name, value }) => [name, value]))
  let mudou = false
  return {
    mudou: () => mudou,
    conteudo: () => [...atuais].map(([name, value]) => ({ name, value })),
    escrever: (lista) => {
      mudou = true
      for (const { name, value } of lista) {
        if (value === '') atuais.delete(name)
        else atuais.set(name, value)
      }
    },
    gravarEm: (destino) => {
      apagarDe(
        destino,
        daSessao.filter(({ name }) => !atuais.has(name))
      )
      for (const [nome, valor] of atuais) destino.set(nome, valor, OPCOES_DO_COOKIE)
    },
  }
}

type Autenticacao = ReturnType<typeof createServerClient<Database>>['auth']

/** O pedido que troca o token de renovação por um token novo. */
const ehRenovacao = (endereco: Parameters<typeof fetch>[0]) =>
  String(endereco instanceof Request ? endereco.url : endereco).includes('grant_type=refresh_token')

/** A resposta que faz a biblioteca seguir com o token que tem, sem tentar de novo. */
const semRenovar = () =>
  Response.json({ error_code: 'refresh_token_not_found', msg: '' }, { status: 400 })

/**
 * Usa o serviço de contas com a sessão do pote, por no máximo 5 s. Rejeita com `FalhaDeLeitura`
 * quando falta configuração ou o tempo acaba.
 *
 * `podeRenovar: false` é o de quem não consegue gravar cookie, como uma página: o token renovado
 * ali se perderia, e o aparelho ficaria com o antigo, já gasto, que derruba a sessão.
 */
export async function comOServicoDeContas<T>(
  pote: Pote,
  { podeRenovar }: { podeRenovar: boolean },
  usar: (contas: Autenticacao) => Promise<T>
): Promise<T> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const chavePublica = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!url || !chavePublica) throw new FalhaDeLeitura('configuração ausente')

  const cancelar = new AbortController()
  let aberto = false
  const { auth } = createServerClient<Database>(url, chavePublica, {
    cookieOptions: { name: NOME },
    cookies: { getAll: () => (aberto ? pote.conteudo() : []), setAll: pote.escrever },
    global: {
      fetch: (endereco, opcoes) =>
        !podeRenovar && ehRenovacao(endereco)
          ? Promise.resolve(semRenovar())
          : fetch(endereco, { ...opcoes, cache: 'no-store', signal: cancelar.signal }),
    },
  })

  const trabalho = async () => {
    /* Ao nascer, a biblioteca lê a sessão por conta própria e, se a renovação falha, escreve no
       registro a mensagem do Supabase. Ela lê um pote vazio; só depois ele se abre. */
    await new Promise<void>((pronto) => {
      auth.onAuthStateChange((evento) => {
        if (evento === 'INITIAL_SESSION') pronto()
      })
    })
    aberto = true
    return usar(auth)
  }
  return esperarNoMaximo(trabalho(), cancelar)
}
