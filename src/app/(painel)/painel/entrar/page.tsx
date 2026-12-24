import type { Metadata } from 'next'
import Link from 'next/link'
import { aparenciaDeBotao } from '@/componentes/ui/aparencia-de-botao'
import { FormularioDeEntrada } from '@/features/entrada/componentes/FormularioDeEntrada'
import { QuadroDoPainel } from '@/features/entrada/componentes/QuadroDoPainel'
import { TEXTOS_DA_ENTRADA } from '@/features/entrada/conteudo'
import { exigirPainelNoAr } from '@/lib/supabase/guarda-do-painel'
import { FIM_DO_TITULO } from '@/lib/utils/paginas-publicas'

/*
 * A tela de entrada do painel (change entrar-no-painel, D3 e D8). É a exceção com nome da AS-11:
 * quem entra ainda não tem sessão, então a guarda daqui só confere se o painel está no ar.
 *
 * Ela nunca leva sozinha ao painel, nem para quem já entrou. É ao abri-la que o src/proxy.ts apaga
 * o cookie de quem foi recusado; se ela mandasse de volta, os dois ficariam se chamando.
 *
 * A caixa com a credencial de demonstração do protótipo não entra.
 */
export const metadata: Metadata = { title: TEXTOS_DA_ENTRADA.entrar + FIM_DO_TITULO }

export default async function PaginaDeEntrada() {
  await exigirPainelNoAr()
  return (
    <QuadroDoPainel>
      <FormularioDeEntrada />
      <Link href="/" className={aparenciaDeBotao('fantasma')}>
        {TEXTOS_DA_ENTRADA.voltar}
      </Link>
    </QuadroDoPainel>
  )
}
