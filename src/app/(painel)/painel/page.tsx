import type { Metadata } from 'next'
import { Botao } from '@/componentes/ui/Botao'
import { sair } from '@/features/entrada/acoes'
import { QuadroDoPainel } from '@/features/entrada/componentes/QuadroDoPainel'
import { TEXTOS_DA_ENTRADA } from '@/features/entrada/conteudo'
import { exigirPapelDaDiretoria } from '@/lib/supabase/guarda-do-painel'
import estilos from './page.module.css'

/*
 * A primeira página do painel, a mínima: de quem é a conta e "Sair" (change entrar-no-painel, D8).
 * As próximas changes da R3 põem o conteúdo.
 *
 * Um <Link> daqui para a tela de entrada precisaria de `prefetch={false}`: abri-la apaga a sessão.
 */
export const metadata: Metadata = { title: TEXTOS_DA_ENTRADA.titulo }

export default async function PaginaDoPainel() {
  const { email } = await exigirPapelDaDiretoria()
  return (
    <QuadroDoPainel>
      <p className={estilos.conta}>
        {TEXTOS_DA_ENTRADA.entrouComo} <strong>{email}</strong>
      </p>
      <form action={sair} className={estilos.sair}>
        <Botao type="submit" variante="secundario">
          {TEXTOS_DA_ENTRADA.sair}
        </Botao>
      </form>
    </QuadroDoPainel>
  )
}
