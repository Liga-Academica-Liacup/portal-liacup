import type { Metadata } from 'next'
import Link from 'next/link'
import { aparenciaDeBotao } from '@/componentes/ui/aparencia-de-botao'
import { FormularioDoPedido } from '@/features/entrada/componentes/FormularioDoPedido'
import { QuadroDoPainel } from '@/features/entrada/componentes/QuadroDoPainel'
import { Titulo } from '@/features/entrada/componentes/Texto'
import { TEXTOS_DA_RECUPERACAO as TEXTOS } from '@/features/entrada/conteudo'
import { exigirPainelNoAr } from '@/lib/supabase/guarda-do-painel'
import { FIM_DO_TITULO } from '@/lib/utils/paginas-publicas'
import { ENDERECO_DA_ENTRADA } from '@/lib/utils/painel-publicado'

/*
 * O pedido do link de troca de senha (change recuperar-a-senha, D4). Exceção com nome da AS-11:
 * quem esqueceu a senha não tem sessão, então a guarda daqui só confere se o painel está no ar.
 */
export const metadata: Metadata = { title: TEXTOS.tituloDoPedido + FIM_DO_TITULO }

export default async function PaginaDoPedido() {
  await exigirPainelNoAr()
  return (
    <QuadroDoPainel>
      <Titulo>{TEXTOS.tituloDoPedido}</Titulo>
      <FormularioDoPedido />
      <Link href={ENDERECO_DA_ENTRADA} prefetch={false} className={aparenciaDeBotao('fantasma')}>
        {TEXTOS.voltarParaEntrada}
      </Link>
    </QuadroDoPainel>
  )
}
