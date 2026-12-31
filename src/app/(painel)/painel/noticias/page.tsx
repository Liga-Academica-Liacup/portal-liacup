import type { Metadata } from 'next'
import Link from 'next/link'
import { aparenciaDeBotao } from '@/componentes/ui/aparencia-de-botao'
import { ListaDoPainel } from '@/features/noticias/componentes/ListaDoPainel'
import { TEXTOS_DA_LISTA } from '@/features/noticias/conteudo'
import { listarNoticiasDoPainel } from '@/features/noticias/dados'
import { avisoDaLista, contagemDaLista } from '@/features/noticias/regras'
import { exigirPapelDaDiretoria } from '@/lib/supabase/guarda-do-painel'
import { filtroDaLista } from '@/lib/utils/busca-da-lista'
import { ladoDestePedido } from '@/lib/utils/lado-do-pedido'
import { FIM_DO_TITULO } from '@/lib/utils/paginas-publicas'
import { enderecosDoPainel } from '@/lib/utils/painel-publicado'
import { TelaDoPainel } from '../../TelaDoPainel'

/*
 * A lista das notícias no painel, com os rascunhos e as arquivadas (change painel-de-noticias, D7).
 *
 * Não pergunta pelo interruptor das páginas da R2: a diretoria escreve antes de elas irem ao ar.
 *
 * O aviso é de depois de salvar ou de mudar a situação. O endereço só diz qual aviso é, de uma lista fechada:
 * nenhum texto vem dele (D6). A busca e a situação também vêm do endereço, conferidas por `filtroDaLista`
 * (change publicar-noticias, D7).
 */
export const metadata: Metadata = { title: TEXTOS_DA_LISTA.titulo + FIM_DO_TITULO }

type PropsDaPagina = {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export default async function PaginaDasNoticias({ searchParams }: PropsDaPagina) {
  const { email } = await exigirPapelDaDiretoria()
  const { aviso, busca, situacao } = await searchParams
  const nome = avisoDaLista(aviso)
  const filtro = filtroDaLista({ busca, situacao })
  const lado = await ladoDestePedido()
  const lista = await listarNoticiasDoPainel(filtro)
  return (
    <TelaDoPainel
      conta={email}
      lado={lado}
      atual="noticias"
      titulo={TEXTOS_DA_LISTA.titulo}
      subtitulo={contagemDaLista(lista, filtro)}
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
        filtro={filtro}
        lado={lado}
        aviso={nome ? { nome, chave: crypto.randomUUID() } : null}
      />
    </TelaDoPainel>
  )
}
