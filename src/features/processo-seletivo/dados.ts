/*
 * Os arquivos `dados….ts` desta pasta são os únicos desta feature que falam com o banco (Princípio IX, zona Z1 do lint).
 * Aqui, a leitura PÚBLICA das inscrições, para a inicial e /processo-seletivo (change estado-das-inscricoes, D3). A do
 * painel está em dados-do-painel.ts.
 *
 * GUARDA-SE A LINHA, E NUNCA O ESTADO: a conta roda a cada visita, fora do que se guarda. Por isso a página fecha no prazo
 * mesmo com a resposta guardada velha, ou com o banco fora.
 */
import { ESPERA_MAXIMA_DA_INICIAL, lerDoBanco } from '@/lib/supabase/leitura'
import { FalhaDeLeitura, registrar } from '@/lib/supabase/pedido-ao-banco'
import { criarClienteDeLeituraPublica } from '@/lib/supabase/servidor'
import { painelNoAr } from '@/lib/utils/painel-publicado'
import { INSCRICOES_FECHADAS, situacaoDasInscricoes } from './regras-das-inscricoes'
import { cronogramaDoLugar } from './regras-do-cronograma'
import type { SituacaoDasInscricoes } from './tipos'

/** O nome no registro, e a etiqueta da resposta guardada. */
export const DOMINIO = 'inscricoes'

const INDISPONIVEL = { estado: 'indisponivel' } as const

/** As inscrições agora. Com o painel desligado, fechadas, sem perguntar ao banco. Espera até 1,5 segundo. Nunca lança. */
export async function lerInscricoesDoSite(): Promise<SituacaoDasInscricoes> {
  if (!painelNoAr()) return INSCRICOES_FECHADAS
  const leitura = await lerDoBanco({
    dominio: DOMINIO,
    lista: 'inscricoes-do-site',
    criarCliente: criarClienteDeLeituraPublica,
    consultar: (supabase, sinal) =>
      supabase
        .from('inscricoes')
        .select('inicio, fim, fim_hora, entrevistas_inicio, entrevistas_fim, resultado, formulario')
        .limit(1)
        .abortSignal(sinal),
    esperaMaxima: ESPERA_MAXIMA_DA_INICIAL,
    montar: cronogramaDoLugar,
  })
  if (leitura.situacao === 'indisponivel') return INDISPONIVEL
  const [cronograma] = leitura.itens
  /* A linha existe sempre: sem ela, o banco recusou, e não é "nada publicado". */
  if (cronograma === undefined || cronograma === 'nao-confere') {
    registrar(DOMINIO, new FalhaDeLeitura('resposta do banco'))
    return INDISPONIVEL
  }
  /* A hora, só depois da espera. */
  return situacaoDasInscricoes(cronograma, new Date())
}
