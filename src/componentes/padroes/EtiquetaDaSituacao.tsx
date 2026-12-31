/*
 * O QUE É
 * A situação de um conteúdo do painel, escrita (changes painel-de-noticias, D7, e painel-de-eventos, D2): a cor
 * da etiqueta só ajuda. Cada seção passa os rótulos no gênero dela: "Publicada" ou "Publicado".
 */
import { Etiqueta } from '@/componentes/ui/Etiqueta'
import type { SituacaoDoConteudo } from '@/lib/utils/situacao-do-conteudo'

/** O nome de cada situação, na ordem em que o filtro da lista as oferece. */
export type RotulosDaSituacao = Readonly<Record<SituacaoDoConteudo, string>>

const COR_DA_SITUACAO = {
  rascunho: 'destaque',
  publicada: 'apoio',
  arquivada: 'neutra',
} as const satisfies RotulosDaSituacao

type PropsDaEtiqueta = { situacao: SituacaoDoConteudo; rotulos: RotulosDaSituacao }

export function EtiquetaDaSituacao({ situacao, rotulos }: PropsDaEtiqueta) {
  return <Etiqueta variante={COR_DA_SITUACAO[situacao]}>{rotulos[situacao]}</Etiqueta>
}
