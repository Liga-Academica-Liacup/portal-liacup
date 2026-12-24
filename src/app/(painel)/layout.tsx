import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { ICONES_DA_ABA } from '@/lib/utils/metadados'
import estilos from './layout.module.css'

/*
 * A moldura do painel: o fundo roxo com o conteúdo no centro, sem o cabeçalho e o rodapé do site
 * (change entrar-no-painel, D8).
 *
 * ELA NÃO PROTEGE NADA. Cada página começa pela própria guarda (README desta pasta).
 *
 * Os metadados valem para toda página do painel: nenhuma se indexa, e nenhuma herda a descrição do
 * portal. O src/proxy.ts repete a proibição de indexar no cabeçalho da resposta.
 */
export const metadata: Metadata = {
  description: null,
  robots: { index: false, follow: false },
  icons: ICONES_DA_ABA,
}

export default function LayoutDoPainel({ children }: { children: ReactNode }) {
  return <main className={estilos.moldura}>{children}</main>
}
