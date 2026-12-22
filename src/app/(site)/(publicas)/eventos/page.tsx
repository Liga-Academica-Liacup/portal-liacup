import { notFound } from 'next/navigation'
import { LeituraDosEventos } from '@/features/eventos/componentes/LeituraDosEventos'
import { TopoDosEventos } from '@/features/eventos/componentes/TopoDosEventos'
import { ladoDaBusca } from '@/features/eventos/regras'
import { montarMetadados } from '@/lib/utils/metadados'
import { estaNaLista } from '@/lib/utils/paginas-publicas'

/*
 * A página Eventos, endereço /eventos (change pagina-eventos, R2).
 *
 * Só aparece com o site publicado E a R2 ligada (R2_PUBLICADA exatamente `true`). Com a R2
 * desligada, o interruptor (src/proxy.ts) responde 404 antes de a página rodar; se um dia
 * ele falhar, a própria página se recusa, sem ler o banco (a segunda trava, D7). O passo a
 * passo está no README, seção "R2_PUBLICADA".
 *
 * A rota só compõe: o topo, com as abas, e a leitura da aba escolhida. A aba vem do
 * endereço (`?lista=anteriores`); valor desconhecido é "Próximos", sem erro, e o canônico é
 * sempre /eventos, pela lista única (D2).
 *
 * A página espera a leitura no servidor e chega pronta, com JavaScript ou sem, como
 * /noticias: sem <Suspense> e sem loading.tsx, que fariam a lista depender de script. A
 * espera é de no máximo os 5 s do tempo limite da camada.
 */
/* Título, descrição, canônico e Open Graph saem da entrada da página na lista única, por
   uma função só (PADROES-DE-CODIGO.md, seção 11). */
export const metadata = montarMetadados('/eventos')

type PropsDaPagina = {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export default async function PaginaEventos({ searchParams }: PropsDaPagina) {
  /* Antes da trava, de propósito: ler o endereço garante que a página roda a cada pedido, e
     não na compilação, quando a trava gravaria um 404 para sempre. */
  const lado = ladoDaBusca((await searchParams).lista)
  if (!estaNaLista('/eventos')) notFound()

  return (
    <>
      <TopoDosEventos lado={lado} />
      <LeituraDosEventos lado={lado} />
    </>
  )
}
