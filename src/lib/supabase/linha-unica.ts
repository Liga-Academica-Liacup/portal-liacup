/*
 * GRAVAR NUMA TABELA DE UMA LINHA SÓ (changes edital-como-arquivo, D1, e estado-das-inscricoes, D4), igual no edital e nas
 * inscrições. Elas não são coleções do contrato. Quem decide o que a conta grava é o banco. Só depois da guarda.
 */
import { falhaDoBanco } from './ciclo-de-vida'
import { bancoParaGravar } from './conteudo-do-painel'
import { esperarNoMaximo } from './pedido-ao-banco'
import type { Database } from './tipos'

type Tabelas = Database['public']['Tables']
type TabelaDeUmaLinha = 'edital' | 'inscricoes'

export type Gravacao =
  | { readonly ok: true }
  | {
      readonly ok: false
      /** `indisponivel`: o banco não respondeu, e PODE ter gravado. Nos outros, nada mudou. */
      readonly motivo: 'conflito' | 'recusada' | 'invalida' | 'indisponivel'
    }

/** O que a tela diz de cada motivo. */
export const AVISO_DA_GRAVACAO = {
  conflito: 'mudou-antes',
  recusada: 'nao-feito',
  invalida: 'nao-feito',
  indisponivel: 'sem-confirmacao',
} as const satisfies Record<Extract<Gravacao, { ok: false }>['motivo'], string>

/** Grava só os campos dados, se a linha ainda está na versão dada, no mesmo comando. Nunca lança. */
export async function gravarNaVersao<Tabela extends TabelaDeUmaLinha>(
  tabela: Tabela,
  versao: string,
  campos: Omit<Tabelas[Tabela]['Update'], 'id' | 'alterado_em'>
): Promise<Gravacao> {
  const naoGravou = (motivo: Extract<Gravacao, { ok: false }>['motivo']): Gravacao => {
    console.error(`[${tabela}] escrita nao feita: ${motivo}`)
    return { ok: false, motivo }
  }
  const banco = await bancoParaGravar(tabela)
  if (!banco) return naoGravou('recusada')
  const cancelar = new AbortController()
  try {
    const { data, error } = await esperarNoMaximo(
      banco
        .from<TabelaDeUmaLinha, Tabelas[TabelaDeUmaLinha]>(tabela)
        /* Os campos já foram conferidos pelo tipo, na entrada: o construtor não sabe de qual das duas tabelas são. */
        .update(campos as never)
        .eq('id', 1)
        .eq('alterado_em', versao)
        .select('alterado_em')
        .abortSignal(cancelar.signal),
      cancelar
    )
    if (error) return naoGravou(falhaDoBanco(error.code).motivo)
    return data.length === 1 ? { ok: true } : naoGravou('conflito')
  } catch {
    return naoGravou('indisponivel')
  }
}
