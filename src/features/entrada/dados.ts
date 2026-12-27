/*
 * A CONTAGEM DE TENTATIVAS, no banco (changes entrar-no-painel, D5, e recuperar-a-senha, D2;
 * migração 0020). Só no servidor.
 *
 * O banco recebe resumos feitos com o sal secreto (SAL_DO_RESUMO_DE_ORIGEM), nunca o e-mail nem o
 * endereço. Cada tipo tem o próprio prefixo: tentar entrar não gasta as tentativas de recuperar.
 * Em toda chamada vai a prova de que é o site quem conta, e sem ela registrada o banco recusa.
 *
 * SEM O SAL, SEM O BANCO OU COM RESPOSTA ESTRANHA, A RESPOSTA É `indisponivel`, e ninguém segue.
 * Deixar passar tiraria o limite em silêncio.
 */
import { esperarNoMaximo, FalhaDeLeitura, registrar } from '@/lib/supabase/pedido-ao-banco'
import { criarClienteDeServidor } from '@/lib/supabase/servidor'
import { provaDaContagem } from '@/lib/utils/prova-da-contagem'
import { resumirOrigem } from '@/lib/utils/resumo-de-origem'
import type { RespostaDaContagem, Tentativa } from './tipos'

/** Conta a tentativa e diz se ela pode seguir. Nunca rejeita. */
export async function contarTentativa(tentativa: Tentativa): Promise<RespostaDaContagem> {
  try {
    return await perguntar(tentativa)
  } catch (motivo) {
    registrar('painel', motivo instanceof FalhaDeLeitura ? motivo : new FalhaDeLeitura('rede'))
    return 'indisponivel'
  }
}

async function perguntar(tentativa: Tentativa) {
  const { cliente, argumentos } = preparar(tentativa)
  const cancelar = new AbortController()
  const { data, error, status } = await esperarNoMaximo(
    cliente.rpc('contar_tentativa', argumentos).abortSignal(cancelar.signal),
    cancelar
  )
  if (error)
    throw status > 0 ? new FalhaDeLeitura('resposta do banco', status) : new FalhaDeLeitura('rede')
  if (data === true) return 'pode'
  if (data === false) return 'limite'
  throw new FalhaDeLeitura('resposta do banco', status)
}

/** O cliente e o que o banco recebe. O que falta de configuração lança aqui, antes do pedido. */
function preparar(tentativa: Tentativa) {
  const { tipo, endereco } = tentativa
  try {
    return {
      argumentos: {
        prova: provaDaContagem(),
        tipo,
        endereco_resumido: resumirOrigem(`${tipo}:endereco:${endereco}`),
        ...(tentativa.tipo === 'trocar'
          ? {}
          : { email_resumido: resumirOrigem(`${tipo}:email:${tentativa.email}`) }),
      },
      cliente: criarClienteDeServidor(),
    }
  } catch {
    throw new FalhaDeLeitura('configuração ausente')
  }
}
