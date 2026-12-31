/*
 * A SITUAÇÃO de um conteúdo do painel, igual nas notícias e nos eventos (change painel-de-eventos, D2). O nome que
 * a pessoa lê, "Publicada" ou "Publicado", é de cada seção.
 */

/** Onde o conteúdo está. Só `publicada` aparece no site. */
export type SituacaoDoConteudo = 'rascunho' | 'publicada' | 'arquivada'

/** A arquivada não aparece no site, mesmo que continue marcada como publicada. */
export function situacaoDoConteudo(linha: {
  publicado: boolean
  arquivado: boolean
}): SituacaoDoConteudo {
  if (linha.arquivado) return 'arquivada'
  return linha.publicado ? 'publicada' : 'rascunho'
}

/** As marcas de cada situação no banco. A arquivada pode estar com qualquer valor em `publicado`. */
export const MARCAS_DA_SITUACAO: Readonly<
  Record<SituacaoDoConteudo, { arquivado: boolean; publicado?: boolean }>
> = {
  rascunho: { arquivado: false, publicado: false },
  publicada: { arquivado: false, publicado: true },
  arquivada: { arquivado: true },
}
