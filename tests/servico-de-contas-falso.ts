/*
 * O SERVIÇO DE CONTAS FALSO dos testes de unidade da sessão e das ações (change entrar-no-painel).
 *
 * Responde no lugar do `fetch` com o formato do Supabase Auth: entrar, renovar, "quem sou eu", sair,
 * mandar o link, gastar o código e trocar a senha; e com o da contagem de tentativas, que diz sim até o teste mandar outra coisa. Guarda cada
 * pedido, para o teste contar, e as contas e sessões na memória. Nada sai da máquina.
 * Quem prova o serviço de verdade é tests/banco/sessao-do-painel.test.ts.
 */
type Conta = {
  id: string
  email: string
  senha: string
  app_metadata: Record<string, unknown>
  user_metadata?: Record<string, unknown>
  banned_until?: string
  deleted_at?: string
}

export const ENDERECO_FALSO = 'http://contas.teste'

const responder = (corpo: unknown, status = 200) => Response.json(corpo, { status })
/** A mensagem traz uma marca, para o teste procurar se ela vazou. */
export const MARCA_DO_SERVICO = 'mensagem-do-servico-de-contas'
const recusar = (status: number, error_code: string) =>
  responder({ error_code, msg: `${MARCA_DO_SERVICO} ${error_code}` }, status)

export function servicoDeContasFalso(contas: Conta[]) {
  const sessoes = new Map<string, { conta: Conta; renovacao: string }>()
  const pedidos: string[] = []
  const contagens: Record<string, string>[] = []
  let contar: () => Promise<Response> = async () => responder(true)
  let numero = 0
  let defeito: null | (() => Promise<Response>) = null
  let quebrados: null | ((pedido: string) => boolean) = null
  /** Os códigos de troca que ainda valem, e os e-mails para onde se mandou um link. */
  const codigos = new Map<string, Conta>()
  const enviados: string[] = []

  const abrir = (conta: Conta, validade = 3600) => {
    numero += 1
    const sessao = {
      access_token: `acesso-${numero}`,
      refresh_token: `renovacao-${numero}`,
      token_type: 'bearer',
      expires_in: validade,
      expires_at: Math.floor(Date.now() / 1000) + validade,
      user: semSenha(conta),
    }
    sessoes.set(sessao.access_token, { conta, renovacao: sessao.refresh_token })
    return sessao
  }

  const semSenha = (conta: Conta) => ({ user_metadata: {}, ...conta, senha: undefined })
  const banida = (conta: Conta) => Boolean(conta.banned_until)

  const buscar = async (alvo: unknown, opcoes: RequestInit = {}): Promise<Response> => {
    const url = new URL(alvo instanceof Request ? alvo.url : String(alvo))
    const tipo = url.searchParams.get('grant_type') ?? url.searchParams.get('scope')
    const metodo = opcoes.method === 'PUT' ? 'PUT ' : ''
    const pedido = `${metodo}${url.pathname.replace(/^\/(auth|rest)\/v1\//, '')}${tipo ? ` ${tipo}` : ''}`
    pedidos.push(pedido)
    if (url.origin !== ENDERECO_FALSO) throw new Error(`pedido fora do falso: ${url.origin}`)
    const corpo = opcoes.body ? JSON.parse(String(opcoes.body)) : {}
    if (url.pathname.endsWith('/rpc/contar_tentativa')) {
      contagens.push(corpo)
      return contar()
    }
    if (defeito && (quebrados === null || quebrados(pedido))) return defeito()

    const acesso = new Headers(opcoes.headers).get('authorization')?.replace('Bearer ', '') ?? ''
    const sessao = sessoes.get(acesso)

    if (url.pathname.endsWith('/token') && tipo === 'password') {
      const conta = contas.find((c) => c.email === corpo.email)
      /* O banimento vem antes da senha, como no serviço de verdade. */
      if (conta && banida(conta)) return recusar(400, 'user_banned')
      if (!conta || conta.senha !== corpo.password) return recusar(400, 'invalid_credentials')
      return responder(abrir(conta))
    }
    if (url.pathname.endsWith('/token')) {
      const antiga = [...sessoes].find(([, s]) => s.renovacao === corpo.refresh_token)
      if (!antiga) return recusar(400, 'refresh_token_not_found')
      sessoes.delete(antiga[0])
      if (banida(antiga[1].conta)) return recusar(400, 'user_banned')
      return responder(abrir(antiga[1].conta))
    }
    if (url.pathname.endsWith('/recover')) {
      /* Sem conta, o serviço de verdade também responde 200. */
      if (contas.some((c) => c.email === corpo.email)) enviados.push(corpo.email)
      return responder({})
    }
    if (url.pathname.endsWith('/verify')) {
      const conta = corpo.type === 'recovery' ? codigos.get(corpo.token_hash) : undefined
      if (!conta || conta.deleted_at) return recusar(403, 'otp_expired')
      if (banida(conta)) return recusar(403, 'user_banned')
      codigos.delete(corpo.token_hash)
      return responder(abrir(conta))
    }
    if (!sessao) return recusar(403, 'session_not_found')
    if (metodo === 'PUT ') {
      if (corpo.password === sessao.conta.senha) return recusar(422, 'same_password')
      sessao.conta.senha = corpo.password
      return responder(semSenha(sessao.conta))
    }
    if (url.pathname.endsWith('/user')) {
      return banida(sessao.conta) ? recusar(403, 'user_banned') : responder(semSenha(sessao.conta))
    }
    if (url.pathname.endsWith('/logout')) {
      for (const [token, { conta }] of [...sessoes]) {
        const outra = token !== acesso && conta === sessao.conta
        if (tipo === 'others' ? outra : token === acesso || (tipo === 'global' && outra))
          sessoes.delete(token)
      }
      return new Response(null, { status: 204 })
    }
    return recusar(404, 'nao_existe')
  }

  return {
    buscar,
    pedidos,
    /** O que a contagem de tentativas recebeu. */
    contagens,
    contarCom: (resposta: () => Promise<Response>) => void (contar = resposta),
    abrir,
    sessoesAbertas: () => sessoes.size,
    enviados,
    /** Cria um código de troca que vale para a conta. */
    darCodigo: (conta: Conta, codigo: string) => void codigos.set(codigo, conta),
    codigosValendo: () => codigos.size,
    /** Toda resposta passa a ser esta, até `consertar`; com `quais`, só a dos pedidos que ele aceita. */
    quebrar: (resposta: () => Promise<Response>, quais?: (pedido: string) => boolean) => {
      defeito = resposta
      quebrados = quais ?? null
    },
    consertar: () => void (defeito = null),
  }
}

/** O cookie que a biblioteca escreveria para a sessão, em pedaços de até 3180. */
export function cookiesPara(sessao: unknown, nome = '__Host-liacup-painel') {
  const texto = `base64-${Buffer.from(JSON.stringify(sessao)).toString('base64url')}`
  if (texto.length <= 3180) return [{ name: nome, value: texto }]
  return Array.from({ length: Math.ceil(texto.length / 3180) }, (_, i) => ({
    name: `${nome}.${i}`,
    value: texto.slice(i * 3180, (i + 1) * 3180),
  }))
}
