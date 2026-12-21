/** Tipos do dominio. Uma feature nunca importa os tipos de outra. */

/**
 * Os dois codigos de categoria que o banco aceita (migracao 0017, change pagina-noticias,
 * D3). O rotulo que a pagina mostra fica em `regras.ts`: trocar o rotulo nao pede migracao.
 */
export const CATEGORIAS_DA_NOTICIA = ['liga', 'paliativos'] as const

export type CategoriaDaNoticia = (typeof CATEGORIAS_DA_NOTICIA)[number]

/**
 * O que uma noticia e para quem le o site. NAO e a linha do banco: a linha tem
 * `arquivado`, `autor_id` e `ordem`, que sao de quem edita, nao de quem visita.
 * O tipo do dominio e menor de proposito — o que nao esta aqui nao chega a tela
 * nem por acidente.
 */
export type NoticiaPublica = {
  id: string
  titulo: string
  resumo: string | null
  imagemUrl: string | null
  linkExterno: string | null
  dataNoticia: string
  /** Nulo so se o banco tiver um codigo que esta versao do site ainda nao conhece. */
  categoria: CategoriaDaNoticia | null
  /** Quem assina ou de onde veio, opcional (Q5 (b)). */
  fonte: string | null
}
