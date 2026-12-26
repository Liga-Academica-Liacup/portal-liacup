/*
 * A PROVA DA CONTAGEM DA SUÍTE DO PAINEL (change recuperar-a-senha, D2). Cada execução sorteia um
 * sal, e o banco só conta tentativas de quem registrou a prova: aqui ela se registra no começo e se
 * apaga no fim.
 *
 * SÓ MEXE NOS RÓTULOS DA SUÍTE, que começam pelo PREFIXO_DA_PROVA. O das prévias, registrado à mão
 * no mesmo projeto, nunca: o comando de registro recusa rótulo que comece por `suite-`.
 *
 * Nenhuma mensagem do banco sai daqui: ela pode citar a linha.
 */
import { createClient } from '@supabase/supabase-js'
import {
  PREFIXO_DOS_TESTES,
  provaDaContagem,
  resumoDaProva,
  TABELA,
} from '../registrar-prova-da-contagem/funcoes.mjs'

export const PREFIXO_DA_PROVA = `${PREFIXO_DOS_TESTES}do-painel-`

/** `criar` só é passado pelo teste. */
export function abrirProvas(
  { endereco, secreta },
  { execucao, sal },
  { criar = createClient } = {}
) {
  const banco = criar(endereco, secreta, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
  const rotulo = `${PREFIXO_DA_PROVA}${execucao}`

  async function linhasDe(pedido) {
    const { data, error } = await pedido
    if (error) throw new Error('o registro da prova da contagem falhou')
    return data.length
  }

  return {
    quantas: () => linhasDe(banco.from(TABELA).select('rotulo')),
    /** As de execuções interrompidas. */
    apagarSobras: () =>
      linhasDe(banco.from(TABELA).delete().like('rotulo', `${PREFIXO_DA_PROVA}%`).select('rotulo')),
    registrar: () =>
      linhasDe(
        banco
          .from(TABELA)
          .insert({ rotulo, resumo_da_prova: resumoDaProva(provaDaContagem(sal)) })
          .select('rotulo')
      ),
    apagarDaExecucao: () =>
      linhasDe(banco.from(TABELA).delete().eq('rotulo', rotulo).select('rotulo')),
  }
}
