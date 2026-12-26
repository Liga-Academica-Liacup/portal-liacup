/*
 * A RECUPERAÇÃO DA SENHA NO SERVIÇO DE CONTAS (change recuperar-a-senha, D4 e D5). Só no servidor.
 *
 * Como em `sessao.ts`, nada do que o serviço diz sai daqui: quem chama recebe uma situação de lista
 * fechada, e o registro, só a categoria. O código do link e a senha nunca vão ao registro.
 */
import { isAuthApiError } from '@supabase/supabase-js'
import { cookies } from 'next/headers'
import { abrirPote, comOServicoDeContas, cookiesDaSessao, type Pote } from './cookie-da-sessao'
import { banidaOuApagada, contaQueAbreOPainel } from './papel-da-diretoria'
import { esperarNoMaximo, FalhaDeLeitura } from './pedido-ao-banco'
import { criarClienteSemSessao } from './servidor'
import { indisponivel, recusou } from './sessao'

/** O que aconteceu na troca. Só `trocou` deixa sessão aberta. */
export type ResultadoDaTroca =
  | { readonly situacao: 'trocou'; readonly outrosEncerrados: boolean }
  /** Vencido, usado, inventado, ou de conta banida ou apagada: não se distingue. */
  | { readonly situacao: 'vencido' }
  | { readonly situacao: 'sem-acesso' }
  | { readonly situacao: 'indisponivel' }

/**
 * Pede ao serviço de contas que mande o link. Chame depois da resposta, com `after`. Nunca rejeita,
 * e não devolve nada: o que aconteceu diria se a conta existe.
 *
 * O cliente não é o da sessão: aquele usa o fluxo `pkce`, que gravaria um cookie no aparelho. O
 * endereço do link vem do modelo do e-mail e da configuração do serviço, e nunca daqui.
 */
export async function mandarLinkDeTroca(email: string): Promise<void> {
  try {
    const cancelar = new AbortController()
    const { auth } = clienteOuFalha(cancelar.signal)
    const { error } = await esperarNoMaximo(auth.resetPasswordForEmail(email), cancelar)
    if (error) indisponivel(error)
  } catch (motivo) {
    indisponivel(motivo)
  }
}

function clienteOuFalha(sinal: AbortSignal) {
  try {
    return criarClienteSemSessao(sinal)
  } catch {
    throw new FalhaDeLeitura('configuração ausente')
  }
}

/**
 * Gasta o código, troca a senha, encerra os outros aparelhos e abre a sessão neste. Só numa ação ou
 * rota. Nunca rejeita. Não confere a forma do código e da senha nem o limite: isso vem antes.
 *
 * Cada passo tem o próprio prazo. Se fosse um só, a demora em encerrar os outros aparelhos diria
 * que a senha não mudou, com ela já trocada. O cookie só é gravado no fim.
 */
export async function trocarSenhaPeloLink(
  codigo: string,
  senha: string
): Promise<ResultadoDaTroca> {
  const destino = await cookies()
  /* A sessão antiga deste aparelho não é lida, e os pedaços dela somem na gravação. */
  const pote = abrirPote(cookiesDaSessao(destino.getAll()), { vazio: true })
  const conta = await gastarOCodigo(pote, codigo)
  if (conta !== 'pode') return { situacao: conta }

  const senhaNova = await gravarASenha(pote, senha)
  if (senhaNova !== 'trocou') {
    await encerrar(pote, 'local')
    return { situacao: senhaNova }
  }
  const outrosEncerrados = await encerrar(pote, 'others')
  pote.gravarEm(destino)
  return { situacao: 'trocou', outrosEncerrados }
}

/** Troca o código por uma sessão, que fica só no pote, e confere se a conta abre o painel. */
async function gastarOCodigo(pote: Pote, codigo: string) {
  try {
    const { data, error } = await comOServicoDeContas(pote, { podeRenovar: false }, (contas) =>
      contas.verifyOtp({ type: 'recovery', token_hash: codigo })
    )
    if (error) return recusou(error) ? 'vencido' : indisponivel(error).situacao
    if (data.user && contaQueAbreOPainel(data.user)) return 'pode'
    await encerrar(pote, 'local')
    return !data.user || banidaOuApagada(data.user) ? 'vencido' : 'sem-acesso'
  } catch (motivo) {
    return indisponivel(motivo).situacao
  }
}

async function gravarASenha(pote: Pote, senha: string) {
  try {
    const { error } = await comOServicoDeContas(pote, { podeRenovar: false }, (contas) =>
      contas.updateUser({ password: senha })
    )
    /* A senha de sempre: o código já se gastou, e o resultado é o de uma troca (D5). */
    if (!error || (isAuthApiError(error) && error.code === 'same_password')) return 'trocou'
    /* Banida ou apagada entre os dois passos. */
    if (isAuthApiError(error) && [403, 404].includes(error.status)) return 'vencido'
    return indisponivel(error).situacao
  } catch (motivo) {
    return indisponivel(motivo).situacao
  }
}

/** Encerra esta sessão (`local`) ou as outras da conta (`others`), e diz se o serviço confirmou. */
async function encerrar(pote: Pote, quais: 'local' | 'others'): Promise<boolean> {
  try {
    const { error } = await comOServicoDeContas(pote, { podeRenovar: false }, (contas) =>
      contas.signOut({ scope: quais })
    )
    if (error) indisponivel(error)
    return !error
  } catch (motivo) {
    indisponivel(motivo)
    return false
  }
}
