import type { MetadataRoute } from 'next'
import { notFound } from 'next/navigation'
import { enderecoAbsoluto } from '@/lib/utils/metadados'
import { paginasNoAr } from '@/lib/utils/paginas-publicas'
import { sitePublicado } from '@/lib/utils/site-publicado'

/*
 * O /sitemap.xml: a lista das páginas do site para os buscadores
 * (preparar-lancamento, Q3 (a) do gestor; design.md, D5).
 *
 * Sai da lista única de páginas públicas (src/lib/utils/paginas-publicas.json),
 * cada uma pelo endereço absoluto que é também o canônico dela. Página nova na
 * lista entra no mapa sozinha; página tirada da lista some dele. Só as páginas no ar
 * (paginasNoAr): com a R2 desligada, /noticias e /eventos ficam fora (pagina-noticias, D1). A página em
 * construção e a vitrine não estão na lista, e por isso não aparecem.
 *
 * Com o site NÃO publicado, responde 404 (não encontrado), sem redirecionar.
 * Ligar o SITE_PUBLICADO troca a resposta sozinho: o mapa é montado a cada
 * pedido (force-dynamic), e não na compilação.
 */
export const dynamic = 'force-dynamic'

export default function sitemap(): MetadataRoute.Sitemap {
  if (!sitePublicado(process.env.SITE_PUBLICADO)) notFound()
  return paginasNoAr().map((pagina) => ({ url: enderecoAbsoluto(pagina.endereco) }))
}
