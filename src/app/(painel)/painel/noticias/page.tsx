import type { Metadata } from 'next'
import Link from 'next/link'
import { aparenciaDeBotao } from '@/componentes/ui/aparencia-de-botao'
import { ListaDoPainel } from '@/features/noticias/componentes/ListaDoPainel'
import { TEXTOS_DA_LISTA } from '@/features/noticias/conteudo'
import { listarNoticiasDoPainel } from '@/features/noticias/dados'
import { avisoDaLista, contagemDaLista } from '@/features/noticias/regras'
import { exigirPapelDaDiretoria } from '@/lib/supabase/guarda-do-painel'
import { ladoDestePedido } from '@/lib/utils/lado-do-pedido'
import { FIM_DO_TITULO } from '@/lib/utils/paginas-publicas'
import { enderecosDoPainel } from '@/lib/utils/painel-publicado'
import { TelaDoPainel } from '../../TelaDoPainel'

/*
 * A lista das notícias no painel, com os rascunhos e as arquivadas (change painel-de-noticias, D7).
 *
 * Não pergunta pelo interruptor das páginas da R2: a diretoria escreve antes de elas irem ao ar.
 *
 * O aviso é de depois de salvar. O endereço só diz qual aviso é, de uma lista fechada: nenhum texto vem
 * dele (D6).
 */
export const metadata: Metadata = { title: TEXTOS_DA_LISTA.titulo + FIM_DO_TITULO }

type PropsDaPagina = {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export default async function PaginaDasNoticias({ searchParams }: PropsDaPagina) {
  const { email } = await exigirPapelDaDiretoria()
  const nome = avisoDaLista((await searchParams).aviso)
  const lado = await ladoDestePedido()
  const lista = await listarNoticiasDoPainel()
  return (
    <TelaDoPainel
      conta={email}
      lado={lado}
      atual="noticias"
      titulo={TEXTOS_DA_LISTA.titulo}
      subtitulo={contagemDaLista(lista)}
      acoes={
        <Link
          href={enderecosDoPainel(lado).noticiaNova}
          prefetch={false}
          className={aparenciaDeBotao('primario')}
        >
          {TEXTOS_DA_LISTA.nova}
        </Link>
      }
    >
      <ListaDoPainel
        lista={lista}
        lado={lado}
        aviso={nome ? { nome, chave: crypto.randomUUID() } : null}
      />
    </TelaDoPainel>
  )
}
