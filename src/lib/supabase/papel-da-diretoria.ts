/*
 * QUEM ABRE O PAINEL (ADR-0007; change entrar-no-painel, D3): a regra, pura, sobre a conta que o
 * serviço de contas devolveu. Nunca sobre o que veio no cookie.
 *
 * O papel mora em `app_metadata`, que só a chave de serviço escreve. O `user_metadata`, que a
 * própria conta edita, não conta. São os mesmos dois papéis da migração 0014.
 */
import type { User } from '@supabase/supabase-js'

const PAPEIS_QUE_ABREM = ['administrador', 'editor'] as const

export type PapelDaDiretoria = (typeof PAPEIS_QUE_ABREM)[number]

/** Quem está no painel, com o mínimo que a tela e as ações usam. */
export type ContaDaDiretoria = {
  readonly id: string
  readonly email: string
  readonly papel: PapelDaDiretoria
}

type ContaDoServico = Pick<User, 'id' | 'email' | 'app_metadata' | 'banned_until' | 'deleted_at'>

/** Banida agora. Data que não se consegue ler conta como banida. */
function banida(ate: string | undefined, agora: number): boolean {
  if (!ate) return false
  const fim = Date.parse(ate)
  return Number.isNaN(fim) || fim > agora
}

/** Banida ou apagada: na entrada, recebe a mesma resposta da senha errada. */
export function banidaOuApagada(conta: ContaDoServico, agora = Date.now()): boolean {
  return Boolean(conta.deleted_at) || banida(conta.banned_until, agora)
}

/** A conta, se ela abre o painel; `null` se está banida, apagada ou sem o papel. */
export function contaQueAbreOPainel(
  conta: ContaDoServico,
  agora = Date.now()
): ContaDaDiretoria | null {
  const papel = PAPEIS_QUE_ABREM.find((aceito) => aceito === conta.app_metadata?.papel)
  if (!papel || banidaOuApagada(conta, agora)) return null
  return { id: conta.id, email: conta.email ?? '', papel }
}
