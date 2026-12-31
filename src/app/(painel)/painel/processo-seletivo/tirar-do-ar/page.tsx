import type { Metadata } from 'next'
import { ConfirmacaoDoEdital } from '@/features/edital/componentes/ConfirmacaoDoEdital'
import { TEXTOS_DA_CONFIRMACAO } from '@/features/edital/conteudo'
import { lerEditalDoPainel } from '@/features/edital/dados-do-painel'
import { exigirPapelDaDiretoria } from '@/lib/supabase/guarda-do-painel'
import { ladoDestePedido } from '@/lib/utils/lado-do-pedido'
import { FIM_DO_TITULO } from '@/lib/utils/paginas-publicas'
import { TelaDoPainel } from '../../../TelaDoPainel'

/* A confirmação de tirar do ar o edital (change edital-como-arquivo, D8). Abrir não muda nada. */
const { pergunta } = TEXTOS_DA_CONFIRMACAO['tirar-do-ar']

export const metadata: Metadata = { title: pergunta + FIM_DO_TITULO }

export default async function PaginaDeTirarOEditalDoAr() {
  const { email } = await exigirPapelDaDiretoria()
  const lado = await ladoDestePedido()
  const leitura = await lerEditalDoPainel()
  return (
    <TelaDoPainel conta={email} lado={lado} atual="processo-seletivo" titulo={pergunta}>
      <ConfirmacaoDoEdital passo="tirar-do-ar" leitura={leitura} lado={lado} />
    </TelaDoPainel>
  )
}
