import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { LadoDoPainel } from '@/lib/utils/LadoDoPainel'
import { ladoDestePedido } from '@/lib/utils/lado-do-pedido'
import { ICONES_DA_ABA } from '@/lib/utils/metadados'
import estilos from './layout.module.css'

/*
 * A moldura do painel: o fundo roxo com o conteúdo no centro, sem o cabeçalho e o rodapé do site
 * (change entrar-no-painel, D8).
 *
 * ELA NÃO PROTEGE NADA. Cada página começa pela própria guarda (README desta pasta). O lado do pedido
 * ela só lê, e entrega aos links dos componentes de cliente (change enderecos-do-painel, D3).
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
  return (
    <LadoDoPainel lado={await ladoDestePedido()}>
      <main className={estilos.moldura}>{children}</main>
    </LadoDoPainel>
  )
}
