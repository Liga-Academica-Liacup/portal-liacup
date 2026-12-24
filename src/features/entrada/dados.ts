/*
 * A CONTAGEM DE TENTATIVAS, no banco (change entrar-no-painel, D5; migração 0019). Só no servidor.
 *
 * O banco recebe resumos feitos com o sal secreto (SAL_DO_RESUMO_DE_ORIGEM), nunca o e-mail nem o
 * endereço. Cada tipo tem o próprio prefixo: tentar entrar não gasta as tentativas de recuperar.
 *
 * SEM O SAL, SEM O BANCO OU COM RESPOSTA ESTRANHA, A RESPOSTA É `indisponivel`, e ninguém segue.
 * Deixar passar tiraria o limite em silêncio.
 */
import { esperarNoMaximo, FalhaDeLeitura, registrar } from '@/lib/supabase/pedido-ao-banco'
import { criarClienteDeServidor } from '@/lib/supabase/servidor'
import { resumirOrigem } from '@/lib/utils/resumo-de-origem'
import type { RespostaDaContagem, TipoDeTentativa } from './tipos'

/** Conta a tentativa e diz se ela pode seguir. Nunca rejeita. */
export async function contarTentativa(
  tipo: TipoDeTentativa,
  email: string,
  endereco: string
): Promise<RespostaDaContagem> {
  try {
    return await perguntar(tipo, email, endereco)
  } catch (motivo) {
    registrar('painel', motivo instanceof FalhaDeLeitura ? motivo : new FalhaDeLeitura('rede'))
    return 'indisponivel'
  }
}

async function perguntar(tipo: TipoDeTentativa, email: string, endereco: string) {
  const { cliente, resumos } = preparar(tipo, email, endereco)
  const cancelar = new AbortController()
  const { data, error, status } = await esperarNoMaximo(
    cliente.rpc('contar_tentativa', { tipo, ...resumos }).abortSignal(cancelar.signal),
    cancelar
  )
  if (error)
    throw status > 0 ? new FalhaDeLeitura('resposta do banco', status) : new FalhaDeLeitura('rede')
  if (data === true) return 'pode'
  if (data === false) return 'limite'
  throw new FalhaDeLeitura('resposta do banco', status)
}

/** O cliente e os resumos. O que falta de configuração lança aqui, antes de qualquer pedido. */
function preparar(tipo: TipoDeTentativa, email: string, endereco: string) {
  try {
    return {
      resumos: {
        email_resumido: resumirOrigem(`${tipo}:email:${email}`),
        endereco_resumido: resumirOrigem(`${tipo}:endereco:${endereco}`),
      },
      cliente: criarClienteDeServidor(),
    }
  } catch {
    throw new FalhaDeLeitura('configuração ausente')
  }
}
