/*
 * A SESSÃO DO PAINEL, para a guarda e para as ações de entrar e de sair (change
 * entrar-no-painel, D2 a D4). Só no servidor.
 *
 * A confiança vem de perguntar ao serviço de contas a cada pedido, nunca do cookie. A mensagem
 * dele não sai daqui: quem chama recebe uma situação de lista fechada, e o registro também.
 */
import {
  isAuthApiError,
  isAuthSessionMissingError,
  isAuthWeakPasswordError,
} from '@supabase/supabase-js'
import { cookies } from 'next/headers'
import { abrirPote, apagarDe, comOServicoDeContas, cookiesDaSessao } from './cookie-da-sessao'
import { banidaOuApagada, contaQueAbreOPainel, type ContaDaDiretoria } from './papel-da-diretoria'
import { FalhaDeLeitura, registrar } from './pedido-ao-banco'

/** O que se soube de quem pede. */
export type QuemPede =
  | { readonly situacao: 'pode'; readonly conta: ContaDaDiretoria }
  /** Sem cookie, ou com uma sessão que o serviço de contas não reconhece. */
  | { readonly situacao: 'sem-sessao' }
  /** Conta de verdade, mas banida, apagada ou sem o papel. */
  | { readonly situacao: 'sem-acesso' }
  | { readonly situacao: 'indisponivel' }

/** O que aconteceu na tentativa de entrar. Só `entrou` deixa sessão aberta. */
export type ResultadoDaEntrada =
  | { readonly situacao: 'entrou'; readonly conta: ContaDaDiretoria }
  /** Senha errada, e-mail sem conta, conta banida ou apagada: não se distingue. */
  | { readonly situacao: 'recusada' }
  /** E-mail e senha certos, numa conta sem papel. */
  | { readonly situacao: 'sem-acesso' }
  | { readonly situacao: 'indisponivel' }

/* Os códigos com que o serviço recusa a pessoa. O 401 fica fora: é o da chave pública errada, e
   dizer "senha incorreta" a todos esconderia o defeito. */
const RECUSAS: readonly number[] = [400, 403, 404, 422]

/** Se o serviço de contas recusou a pessoa, e não falhou. */
export const recusou = (erro: unknown) =>
  isAuthSessionMissingError(erro) || (isAuthApiError(erro) && RECUSAS.includes(erro.status))

/** Registra a falha, só com a categoria e o código HTTP. */
export function indisponivel(motivo: unknown): { readonly situacao: 'indisponivel' } {
  if (motivo instanceof FalhaDeLeitura) registrar('painel', motivo)
  else if (isAuthApiError(motivo) || isAuthWeakPasswordError(motivo))
    registrar('painel', new FalhaDeLeitura('resposta do banco', motivo.status))
  else registrar('painel', new FalhaDeLeitura('rede'))
  return { situacao: 'indisponivel' }
}

/** Pergunta ao serviço de contas de quem é a sessão deste pedido. Nunca rejeita. */
export async function perguntarQuemPede(): Promise<QuemPede> {
  const daSessao = cookiesDaSessao((await cookies()).getAll())
  if (daSessao.length === 0) return { situacao: 'sem-sessao' }
  try {
    const { data, error } = await comOServicoDeContas(
      abrirPote(daSessao),
      { podeRenovar: false },
      (contas) => contas.getUser()
    )
    /* Só o `semRenovar` responde isto aqui: o token venceu, e o src/proxy.ts, que o renovaria antes,
       não conseguiu falar com o serviço (e já registrou). Recusado, ele teria apagado o cookie. */
    if (error?.code === 'refresh_token_not_found') return { situacao: 'indisponivel' }
    if (error) return recusou(error) ? { situacao: 'sem-sessao' } : indisponivel(error)
    const conta = contaQueAbreOPainel(data.user)
    return conta ? { situacao: 'pode', conta } : { situacao: 'sem-acesso' }
  } catch (motivo) {
    return indisponivel(motivo)
  }
}

/**
 * Confere o e-mail e a senha e, se a conta abre o painel, cria a sessão. Só numa ação ou rota:
 * página não grava cookie. A conta sem papel é desconectada na hora, e nada dela é gravado.
 * Nunca rejeita. Não confere a forma dos campos nem o limite de tentativas: isso vem antes.
 */
export async function criarSessao(email: string, senha: string): Promise<ResultadoDaEntrada> {
  const destino = await cookies()
  const pote = abrirPote(cookiesDaSessao(destino.getAll()), { vazio: true })
  try {
    const resultado = await comOServicoDeContas(
      pote,
      { podeRenovar: false },
      async (contas): Promise<ResultadoDaEntrada> => {
        const { data, error } = await contas.signInWithPassword({ email, password: senha })
        if (error) return recusou(error) ? { situacao: 'recusada' } : indisponivel(error)
        const conta = contaQueAbreOPainel(data.user)
        if (conta) return { situacao: 'entrou', conta }
        await contas.signOut({ scope: 'local' })
        return { situacao: banidaOuApagada(data.user) ? 'recusada' : 'sem-acesso' }
      }
    )
    if (resultado.situacao === 'entrou') pote.gravarEm(destino)
    return resultado
  } catch (motivo) {
    return indisponivel(motivo)
  }
}

/**
 * Encerra as sessões da conta em todos os aparelhos e apaga o cookie deste. Só numa ação ou rota.
 * O cookie é apagado mesmo se o serviço não responder; nesse caso devolve `false`, porque os
 * outros aparelhos continuam abertos. Nunca rejeita.
 */
export async function encerrarSessoesDaConta(): Promise<boolean> {
  const destino = await cookies()
  const daSessao = cookiesDaSessao(destino.getAll())
  if (daSessao.length === 0) return true
  try {
    const { error } = await comOServicoDeContas(
      abrirPote(daSessao),
      { podeRenovar: true },
      (contas) => contas.signOut({ scope: 'global' })
    )
    if (error && !recusou(error)) indisponivel(error)
    return !error || recusou(error)
  } catch (motivo) {
    indisponivel(motivo)
    return false
  } finally {
    apagarDe(destino, daSessao)
  }
}

/**
 * Apaga o cookie da sessão deste aparelho, sem falar com o serviço de contas. Numa página não
 * faz nada, porque o Next não deixa: lá quem apaga é o src/proxy.ts, ao abrir a entrada.
 */
export async function apagarCookieDaSessao(): Promise<void> {
  const destino = await cookies()
  const daSessao = cookiesDaSessao(destino.getAll())
  try {
    apagarDe(destino, daSessao)
  } catch {
    /* Página: ver acima. */
  }
}
