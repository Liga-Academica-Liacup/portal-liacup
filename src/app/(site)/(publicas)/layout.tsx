import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { Cabecalho } from '@/componentes/layout/Cabecalho'
import { RodapePublico } from '@/componentes/layout/RodapePublico'
import { ICONES_DA_ABA } from '@/lib/utils/metadados'

/*
 * A moldura das páginas públicas: cabeçalho, conteúdo e rodapé.
 *
 * Vale para as páginas deste grupo, (publicas), e não para /em-construcao, que
 * fica fora dele de propósito: a página "Portal em construção" é a que a
 * produção mostra até o lançamento, e ela não muda (design.md da layout-e-hero,
 * D1). Grupo de rotas, a pasta com parênteses, não muda endereço: a raiz
 * continua sendo /, e o interruptor (src/proxy.ts) continua igual.
 *
 * Página nova do site entra aqui dentro, numa pasta com o endereço dela, e na
 * lista única de páginas públicas (src/lib/utils/paginas-publicas.json), na
 * mesma change. O passo a passo está no README.
 */

/*
 * O ícone da aba é a logo da liga. A lista e a origem dos arquivos moram na
 * função de metadados (ICONES_DA_ABA), que a página de não encontrada também
 * usa. Fica neste layout, e não no src/app/ raiz, porque a página em
 * construção da produção não muda até o lançamento.
 */
export const metadata: Metadata = { icons: ICONES_DA_ABA }

export default function LayoutDasPaginasPublicas({ children }: { children: ReactNode }) {
  return (
    <>
      <Cabecalho />
      <main>{children}</main>
      <RodapePublico />
    </>
  )
}
