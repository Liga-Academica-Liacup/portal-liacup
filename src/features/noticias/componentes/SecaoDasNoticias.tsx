/*
 * A moldura de baixo da página de Notícias, com o recuo e a largura do protótipo: onde
 * entram o filtro e os cartões, ou o texto de um estado (vazio, sem resultado, indisponível).
 * Um <div>, e não uma seção com nome: o título da página já diz onde se está.
 */
import type { ReactNode } from 'react'
import estilos from './SecaoDasNoticias.module.css'

export function SecaoDasNoticias({ children }: { children: ReactNode }) {
  return (
    <div className={estilos.secao}>
      <div className={estilos.conteudo}>{children}</div>
    </div>
  )
}
