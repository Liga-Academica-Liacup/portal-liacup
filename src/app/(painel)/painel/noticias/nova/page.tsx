import type { Metadata } from 'next'
import { FormularioDaNoticia } from '@/features/noticias/componentes/FormularioDaNoticia'
import { TEXTOS_DA_LISTA, TEXTOS_DO_FORMULARIO } from '@/features/noticias/conteudo'
import { OPCOES_DE_CATEGORIA } from '@/features/noticias/opcoes-de-categoria'
import { estadoDaNoticiaNova } from '@/features/noticias/regras'
import { exigirPapelDaDiretoria } from '@/lib/supabase/guarda-do-painel'
import { hojeEmBrasilia } from '@/lib/utils/hoje-em-brasilia'
import { ladoDestePedido } from '@/lib/utils/lado-do-pedido'
import { FIM_DO_TITULO } from '@/lib/utils/paginas-publicas'
import { TelaDoPainel } from '../../../TelaDoPainel'

/*
 * A notícia nova (change painel-de-noticias, D7). A data vem preenchida com o dia de hoje em Brasília,
 * calculado aqui, no servidor.
 */
export const metadata: Metadata = { title: TEXTOS_DA_LISTA.nova + FIM_DO_TITULO }

export default async function PaginaDaNoticiaNova() {
  const { email } = await exigirPapelDaDiretoria()
  return (
    <TelaDoPainel
      conta={email}
      lado={await ladoDestePedido()}
      atual="noticias"
      titulo={TEXTOS_DO_FORMULARIO.tituloDaNova}
      subtitulo={TEXTOS_DO_FORMULARIO.subtitulo}
    >
      <FormularioDaNoticia
        estadoInicial={estadoDaNoticiaNova(hojeEmBrasilia())}
        categorias={OPCOES_DE_CATEGORIA}
      />
    </TelaDoPainel>
  )
}
