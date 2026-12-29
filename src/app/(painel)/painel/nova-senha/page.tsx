import type { Metadata } from 'next'
import { FormularioDaTroca } from '@/features/entrada/componentes/FormularioDaTroca'
import { LinkVencido } from '@/features/entrada/componentes/LinkVencido'
import { QuadroDoPainel } from '@/features/entrada/componentes/QuadroDoPainel'
import { Titulo } from '@/features/entrada/componentes/Texto'
import { VoltarParaEntrada } from '@/features/entrada/componentes/VoltarParaEntrada'
import { TEXTOS_DA_RECUPERACAO as TEXTOS } from '@/features/entrada/conteudo'
import { codigoTemForma } from '@/features/entrada/regras'
import { exigirPainelNoAr } from '@/lib/supabase/guarda-do-painel'
import { FIM_DO_TITULO } from '@/lib/utils/paginas-publicas'

/*
 * A troca da senha, aberta pelo link do e-mail (change recuperar-a-senha, D5). Exceção com nome da
 * AS-11, como a do pedido.
 *
 * ABRIR ESTA PÁGINA NÃO GASTA O LINK, porque robôs de e-mail abrem links: ela só confere a forma
 * do código, sem perguntar a ninguém se ele vale.
 */
export const metadata: Metadata = { title: TEXTOS.tituloDaTroca + FIM_DO_TITULO }

type PropsDaPagina = {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export default async function PaginaDaTroca({ searchParams }: PropsDaPagina) {
  await exigirPainelNoAr()
  const { codigo } = await searchParams
  return (
    <QuadroDoPainel>
      <Titulo>{TEXTOS.tituloDaTroca}</Titulo>
      {codigoTemForma(codigo) ? <FormularioDaTroca codigo={codigo} /> : <LinkVencido />}
      <VoltarParaEntrada />
    </QuadroDoPainel>
  )
}
