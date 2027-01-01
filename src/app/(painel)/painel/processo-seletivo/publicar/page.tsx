import type { Metadata } from 'next'
import { ConfirmacaoDoEdital } from '@/features/edital/componentes/ConfirmacaoDoEdital'
import { TEXTOS_DA_CONFIRMACAO } from '@/features/edital/conteudo'
import { lerEditalDoPainel } from '@/features/edital/dados-do-painel'
import { lerInscricoesDoPainel } from '@/features/processo-seletivo/dados-do-painel'
import { situacaoNoSite } from '@/features/processo-seletivo/regras-do-painel'
import { exigirPapelDaDiretoria } from '@/lib/supabase/guarda-do-painel'
import { ladoDestePedido } from '@/lib/utils/lado-do-pedido'
import { FIM_DO_TITULO } from '@/lib/utils/paginas-publicas'
import { TelaDoPainel } from '../../../TelaDoPainel'

/* A confirmação de publicar o edital (change edital-como-arquivo, D8). Abrir não muda nada. A tela
   diz também como estão as inscrições no site agora (change estado-das-inscricoes, D7). */
const { pergunta } = TEXTOS_DA_CONFIRMACAO.publicar

export const metadata: Metadata = { title: pergunta + FIM_DO_TITULO }

export default async function PaginaDePublicarOEdital() {
  const { email } = await exigirPapelDaDiretoria()
  const lado = await ladoDestePedido()
  const [edital, inscricoes] = await Promise.all([lerEditalDoPainel(), lerInscricoesDoPainel()])
  return (
    <TelaDoPainel conta={email} lado={lado} atual="processo-seletivo" titulo={pergunta}>
      <ConfirmacaoDoEdital
        passo="publicar"
        leitura={edital}
        inscricoes={situacaoNoSite(inscricoes, new Date())}
        lado={lado}
      />
    </TelaDoPainel>
  )
}
