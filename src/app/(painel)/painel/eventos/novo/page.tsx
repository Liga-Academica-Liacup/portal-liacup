import type { Metadata } from 'next'
import { FormularioDoEvento } from '@/features/eventos/componentes/FormularioDoEvento'
import { TEXTOS_DA_LISTA, TEXTOS_DO_FORMULARIO } from '@/features/eventos/conteudo'
import { estadoDoEventoNovo } from '@/features/eventos/regras-do-formulario'
import { exigirPapelDaDiretoria } from '@/lib/supabase/guarda-do-painel'
import { ladoDestePedido } from '@/lib/utils/lado-do-pedido'
import { FIM_DO_TITULO } from '@/lib/utils/paginas-publicas'
import { TelaDoPainel } from '../../../TelaDoPainel'

/*
 * O evento novo (change painel-de-eventos, D6). A data vem vazia, ao contrário da notícia: a de hoje, já escrita, seria
 * gravada por engano num evento que ainda vem.
 */
export const metadata: Metadata = { title: TEXTOS_DA_LISTA.novo + FIM_DO_TITULO }

export default async function PaginaDoEventoNovo() {
  const { email } = await exigirPapelDaDiretoria()
  return (
    <TelaDoPainel
      conta={email}
      lado={await ladoDestePedido()}
      atual="eventos"
      titulo={TEXTOS_DO_FORMULARIO.tituloDoNovo}
      subtitulo={TEXTOS_DO_FORMULARIO.subtitulo}
    >
      <FormularioDoEvento estadoInicial={estadoDoEventoNovo()} />
    </TelaDoPainel>
  )
}
