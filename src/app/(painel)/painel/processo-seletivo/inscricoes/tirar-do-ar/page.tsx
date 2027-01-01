import type { Metadata } from 'next'
import { ConfirmacaoDasInscricoes } from '@/features/processo-seletivo/componentes/ConfirmacaoDasInscricoes'
import { TEXTOS_DA_CONFIRMACAO } from '@/features/processo-seletivo/conteudo-do-painel'
import { lerInscricoesDoPainel } from '@/features/processo-seletivo/dados-do-painel'
import { exigirPapelDaDiretoria } from '@/lib/supabase/guarda-do-painel'
import { ladoDestePedido } from '@/lib/utils/lado-do-pedido'
import { FIM_DO_TITULO } from '@/lib/utils/paginas-publicas'
import { TelaDoPainel } from '../../../../TelaDoPainel'

/* A confirmação de tirar do ar as inscrições (change estado-das-inscricoes, D7). Abrir não muda nada. */
const { pergunta } = TEXTOS_DA_CONFIRMACAO['tirar-do-ar']

export const metadata: Metadata = { title: pergunta + FIM_DO_TITULO }

export default async function PaginaDeTirarAsInscricoesDoAr() {
  const { email } = await exigirPapelDaDiretoria()
  const lado = await ladoDestePedido()
  const leitura = await lerInscricoesDoPainel()
  return (
    <TelaDoPainel conta={email} lado={lado} atual="processo-seletivo" titulo={pergunta}>
      <ConfirmacaoDasInscricoes passo="tirar-do-ar" leitura={leitura} lado={lado} />
    </TelaDoPainel>
  )
}
