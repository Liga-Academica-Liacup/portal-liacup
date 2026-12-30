import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { LadoDoPainel } from '@/lib/utils/LadoDoPainel'
import { ladoDestePedido } from '@/lib/utils/lado-do-pedido'
import { ICONES_DA_ABA } from '@/lib/utils/metadados'

/*
 * O que toda página do painel tem em comum, e que não se vê: por qual endereço a pessoa chegou, que
 * os links dos componentes de cliente leem (change enderecos-do-painel, D3), e os metadados.
 *
 * ELE NÃO PROTEGE NADA, e por isso não mostra a conta nem o menu (change painel-de-noticias, D2).
 * Cada página começa pela própria guarda (README desta pasta) e desenha o próprio fundo, com o <main>:
 * as de antes da sessão, pelo QuadroDoPainel; as de quem entrou, pela TelaDoPainel.
 *
 * Os metadados valem para toda página do painel: nenhuma se indexa, e nenhuma herda a descrição do
 * portal. O src/proxy.ts repete a proibição de indexar no cabeçalho da resposta.
 */
export const metadata: Metadata = {
  description: null,
  robots: { index: false, follow: false },
  icons: ICONES_DA_ABA,
}

export default async function LayoutDoPainel({ children }: { children: ReactNode }) {
  return <LadoDoPainel lado={await ladoDestePedido()}>{children}</LadoDoPainel>
}
