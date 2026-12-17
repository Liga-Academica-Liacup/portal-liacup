import type { Metadata } from 'next'
import { Caprasimo, Figtree } from 'next/font/google'
import { connection } from 'next/server'
import '@/estilos/global.css'

/*
 * As fontes sao baixadas em tempo de build e servidas pelo proprio dominio.
 * Nenhuma requisicao ao Google acontece quando alguem abre a pagina — que e
 * o que o ADR-0003, secao 3, decide: num site sobre cuidados paliativos, o
 * endereco de IP de quem visita nao vai para terceiro sem necessidade.
 */
const fonteTitulo = Caprasimo({
  subsets: ['latin'],
  weight: '400',
  variable: '--fonte-titulo',
  display: 'swap',
})

const fonteCorpo = Figtree({
  subsets: ['latin'],
  weight: ['400', '600', '700'],
  variable: '--fonte-corpo',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Portal LIACUP',
  description:
    'Portal institucional da Liga Acadêmica Multiprofissional de Cuidados Paliativos da Universidade de Brasília.',
}

/*
 * Toda página é renderizada a cada pedido, e não na compilação: a política de
 * conteúdo leva um nonce novo a cada pedido (src/proxy.ts), e o Next só o
 * aplica aos scripts dele numa página montada na hora (Q1 (a) do gestor,
 * preparar-lancamento; design.md, D1; content-security-policy.md, "Forcing
 * dynamic rendering"). Página montada na compilação sairia com scripts sem
 * nonce, e o navegador os barraria.
 */
export default async function LayoutRaiz({ children }: { children: React.ReactNode }) {
  await connection()
  return (
    <html lang="pt-BR" className={`${fonteTitulo.variable} ${fonteCorpo.variable}`}>
      <body>{children}</body>
    </html>
  )
}
