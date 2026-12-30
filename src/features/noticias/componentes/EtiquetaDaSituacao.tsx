/*
 * A situação de uma notícia, escrita (change painel-de-noticias, D7): a cor da etiqueta só ajuda.
 */
import { Etiqueta } from '@/componentes/ui/Etiqueta'
import { ROTULO_DA_SITUACAO } from '../conteudo'
import type { SituacaoDaNoticia } from '../tipos'

const COR_DA_SITUACAO = {
  rascunho: 'destaque',
  publicada: 'apoio',
  arquivada: 'neutra',
} as const satisfies Record<SituacaoDaNoticia, string>

export function EtiquetaDaSituacao({ situacao }: { situacao: SituacaoDaNoticia }) {
  return <Etiqueta variante={COR_DA_SITUACAO[situacao]}>{ROTULO_DA_SITUACAO[situacao]}</Etiqueta>
}
