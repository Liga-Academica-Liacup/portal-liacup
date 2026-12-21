import { Suspense } from 'react'
import { CarregandoNoticias } from '@/features/noticias/componentes/CarregandoNoticias'
import { LeituraDasNoticias } from '@/features/noticias/componentes/LeituraDasNoticias'
import { TopoDasNoticias } from '@/features/noticias/componentes/TopoDasNoticias'
import { categoriaDaBusca } from '@/features/noticias/regras'
import { montarMetadados } from '@/lib/utils/metadados'

/*
 * A página Notícias, endereço /noticias (change pagina-noticias, R2).
 *
 * Só aparece com o site publicado E a R2 ligada (R2_PUBLICADA exatamente `true`). Com a R2
 * desligada, o interruptor (src/proxy.ts) responde 404 a este endereço, e esta página nem
 * roda; com o site não publicado, leva à raiz, como todo endereço. O passo a passo está no
 * README, seção "R2_PUBLICADA".
 *
 * A rota só compõe, na ordem do protótipo: o topo e, abaixo, o filtro e os cartões. A
 * categoria vem do endereço (`?categoria=liga`); valor desconhecido é "Todas", sem erro, e
 * o canônico é sempre /noticias, pela lista única (design.md, D5).
 */
/* Título, descrição, canônico e Open Graph saem da entrada da página na lista única, por
   uma função só (PADROES-DE-CODIGO.md, seção 11). */
export const metadata = montarMetadados('/noticias')

type PropsDaPagina = {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export default async function PaginaNoticias({ searchParams }: PropsDaPagina) {
  const categoria = categoriaDaBusca((await searchParams).categoria)

  return (
    <>
      <TopoDasNoticias />
      {/* A chave troca o carregando a cada filtro escolhido. O carregando mostra o filtro
          com a categoria do endereço, no mesmo lugar da lista (rodada 5, D8). */}
      <Suspense key={categoria ?? 'todas'} fallback={<CarregandoNoticias categoria={categoria} />}>
        <LeituraDasNoticias categoria={categoria} />
      </Suspense>
    </>
  )
}
