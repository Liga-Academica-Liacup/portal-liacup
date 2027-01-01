import type { Metadata } from 'next'
import { lerEditalDoPainel } from '@/features/edital/dados-do-painel'
import type { LeituraDoPainel } from '@/features/edital/tipos'
import { ConfirmacaoDasInscricoes } from '@/features/processo-seletivo/componentes/ConfirmacaoDasInscricoes'
import { TEXTOS_DA_CONFIRMACAO } from '@/features/processo-seletivo/conteudo-do-painel'
import { lerInscricoesDoPainel } from '@/features/processo-seletivo/dados-do-painel'
import type { EditalNoSite } from '@/features/processo-seletivo/tipos'
import { exigirPapelDaDiretoria } from '@/lib/supabase/guarda-do-painel'
import { ladoDestePedido } from '@/lib/utils/lado-do-pedido'
import { FIM_DO_TITULO } from '@/lib/utils/paginas-publicas'
import { TelaDoPainel } from '../../../../TelaDoPainel'

/* A confirmação de publicar as inscrições (change estado-das-inscricoes, D7). Abrir não muda nada. A tela diz também qual
   edital está no site, que é de outra feature: quem o passa é esta rota. */
const { pergunta } = TEXTOS_DA_CONFIRMACAO.publicar

export const metadata: Metadata = { title: pergunta + FIM_DO_TITULO }

function editalNoSite(leitura: LeituraDoPainel): EditalNoSite {
  if (leitura.situacao === 'indisponivel') return { situacao: 'indisponivel' }
  return leitura.noSite
    ? { situacao: 'com-edital', numero: leitura.noSite.numero }
    : { situacao: 'sem-edital' }
}

export default async function PaginaDePublicarAsInscricoes() {
  const { email } = await exigirPapelDaDiretoria()
  const lado = await ladoDestePedido()
  const [inscricoes, edital] = await Promise.all([lerInscricoesDoPainel(), lerEditalDoPainel()])
  return (
    <TelaDoPainel conta={email} lado={lado} atual="processo-seletivo" titulo={pergunta}>
      <ConfirmacaoDasInscricoes
        passo="publicar"
        leitura={inscricoes}
        edital={editalNoSite(edital)}
        agora={new Date()}
        lado={lado}
      />
    </TelaDoPainel>
  )
}
