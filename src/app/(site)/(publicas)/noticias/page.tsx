import { notFound } from 'next/navigation'
import { LeituraDasNoticias } from '@/features/noticias/componentes/LeituraDasNoticias'
import { TopoDasNoticias } from '@/features/noticias/componentes/TopoDasNoticias'
import { categoriaDaBusca } from '@/features/noticias/regras'
import { montarMetadados } from '@/lib/utils/metadados'
import { estaNaLista } from '@/lib/utils/paginas-publicas'

/*
 * A página Notícias, endereço /noticias (change pagina-noticias, R2).
 *
 * Só aparece com o site publicado E a R2 ligada (R2_PUBLICADA exatamente `true`). Com a R2
 * desligada, o interruptor (src/proxy.ts) responde 404 a este endereço, e esta página nem
 * roda; com o site não publicado, leva à raiz, como todo endereço. Se um dia ele falhar, a
 * própria página se recusa, sem ler o banco (a segunda trava, change pagina-eventos, D7). O
 * passo a passo está no README, seção "R2_PUBLICADA".
 *
 * A rota só compõe, na ordem do protótipo: o topo e, abaixo, o filtro e os cartões. A
 * categoria vem do endereço (`?categoria=liga`); valor desconhecido é "Todas", sem erro, e
 * o canônico é sempre /noticias, pela lista única (design.md, D5).
 *
 * A página espera a leitura no servidor e chega pronta, com JavaScript ou sem (rodada 6,
 * Q13 (a) do gestor): sem <Suspense> e sem loading.tsx. Com eles, a lista chegaria por
 * streaming, e a troca do carregando pela lista dependeria de script; sem script, a página
 * ficaria no carregando. A espera é de no máximo os 5 s do tempo limite da camada.
 */
/* Título, descrição, canônico e Open Graph saem da entrada da página na lista única, por
   uma função só (PADROES-DE-CODIGO.md, seção 11). */
export const metadata = montarMetadados('/noticias')

type PropsDaPagina = {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export default async function PaginaNoticias({ searchParams }: PropsDaPagina) {
  /* Antes da trava, de propósito: ler o endereço garante que a página roda a cada pedido, e
     não na compilação, quando a trava gravaria um 404 para sempre. */
  const categoria = categoriaDaBusca((await searchParams).categoria)
  if (!estaNaLista('/noticias')) notFound()

  return (
    <>
      <TopoDasNoticias />
      <LeituraDasNoticias categoria={categoria} />
    </>
  )
}
