import type { MetadataRoute } from 'next'
import { enderecoAbsoluto } from '@/lib/utils/metadados'
import { sitePublicado } from '@/lib/utils/site-publicado'

/*
 * O /robots.txt: o que os robôs de busca podem ler (preparar-lancamento, Q3 (a)
 * do gestor; design.md, D5).
 *
 *   site NÃO publicado   bloqueia tudo (Disallow: /), sem mapa do site: a
 *                        produção mostra só a página em construção, e nada
 *                        dela deve entrar no buscador.
 *   site publicado       libera tudo (Allow: /) e indica o mapa do site.
 *
 * Ligar o SITE_PUBLICADO troca a resposta sozinho, sem compilar de novo: o
 * arquivo é montado a cada pedido (force-dynamic), e não na compilação, porque
 * o modo do interruptor é lido quando o servidor responde.
 */
export const dynamic = 'force-dynamic'

export default function robots(): MetadataRoute.Robots {
  if (!sitePublicado(process.env.SITE_PUBLICADO)) {
    return { rules: { userAgent: '*', disallow: '/' } }
  }
  return {
    rules: { userAgent: '*', allow: '/' },
    sitemap: enderecoAbsoluto('/sitemap.xml'),
  }
}
