import type { MetadataRoute } from 'next'
import { ladoDestePedido } from '@/lib/utils/lado-do-pedido'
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
 *   endereço do painel   libera tudo, sem mapa: o buscador precisa ler a página
 *                        para ver nela a ordem de não indexar (change
 *                        painel-em-subdominio, D6). Com o painel fora do ar, o
 *                        src/proxy.ts leva ao site antes de chegar aqui.
 *
 * Ligar o SITE_PUBLICADO troca a resposta sozinho, sem compilar de novo: o
 * arquivo é montado a cada pedido (force-dynamic), e não na compilação, porque
 * o modo do interruptor é lido quando o servidor responde.
 */
export const dynamic = 'force-dynamic'

export default async function robots(): Promise<MetadataRoute.Robots> {
  if (!sitePublicado(process.env.SITE_PUBLICADO)) {
    return { rules: { userAgent: '*', disallow: '/' } }
  }
  if ((await ladoDestePedido()) === 'painel') {
    return { rules: { userAgent: '*', allow: '/' } }
  }
  return {
    rules: { userAgent: '*', allow: '/' },
    sitemap: enderecoAbsoluto('/sitemap.xml'),
  }
}
