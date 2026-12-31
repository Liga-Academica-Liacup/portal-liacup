import type { Metadata } from 'next'
import Link from 'next/link'
import { aparenciaDeBotao } from '@/componentes/ui/aparencia-de-botao'
import { ListaDoPainel } from '@/features/eventos/componentes/ListaDoPainel'
import { TEXTOS_DA_LISTA } from '@/features/eventos/conteudo'
import { listarEventosDoPainel } from '@/features/eventos/dados-do-painel'
import { avisoDaLista, contagemDaLista } from '@/features/eventos/regras-do-formulario'
import { exigirPapelDaDiretoria } from '@/lib/supabase/guarda-do-painel'
import { filtroDaLista } from '@/lib/utils/busca-da-lista'
import { ladoDestePedido } from '@/lib/utils/lado-do-pedido'
import { FIM_DO_TITULO } from '@/lib/utils/paginas-publicas'
import { enderecosDaSecao } from '@/lib/utils/painel-publicado'
import { TelaDoPainel } from '../../TelaDoPainel'

/*
 * A lista dos eventos no painel, com os rascunhos e os arquivados (change painel-de-eventos, D5).
 *
 * Não pergunta pelo interruptor das páginas da R2: a diretoria escreve antes de elas irem ao ar.
 *
 * O endereço só diz qual aviso é, de uma lista fechada: nenhum texto vem dele. A busca e a situação também vêm do
 * endereço, conferidas por `filtroDaLista`.
 */
export const metadata: Metadata = { title: TEXTOS_DA_LISTA.titulo + FIM_DO_TITULO }

type PropsDaPagina = {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export default async function PaginaDosEventos({ searchParams }: PropsDaPagina) {
  const { email } = await exigirPapelDaDiretoria()
  const { aviso, busca, situacao } = await searchParams
  const nome = avisoDaLista(aviso)
  const filtro = filtroDaLista({ busca, situacao })
  const lado = await ladoDestePedido()
  const lista = await listarEventosDoPainel(filtro)
  return (
    <TelaDoPainel
      conta={email}
      lado={lado}
      atual="eventos"
      titulo={TEXTOS_DA_LISTA.titulo}
      subtitulo={contagemDaLista(lista, filtro)}
      acoes={
        <Link
          href={enderecosDaSecao(lado, 'eventos').novo}
          prefetch={false}
          className={aparenciaDeBotao('primario')}
        >
          {TEXTOS_DA_LISTA.novo}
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
