/*
 * A faixa roxa do topo da página do processo seletivo, como no protótipo: o
 * selo, o título principal, a apresentação e, com as inscrições abertas, o botão
 * "Fazer inscrição"; nos outros estados, o aviso no lugar dele. Ali também fica
 * o que a página puser: o edital, quando há um (change edital-como-arquivo, D7).
 *
 * O título e a apresentação chegam por props, do conteudo.ts. O que muda com o
 * estado das inscrições está no PartesDaFaixa.tsx, e estado sem tratamento não
 * compila (change estado-das-inscricoes, D2). O círculo lilás do canto é
 * decorativo e fica atrás do texto.
 */
import type { ReactNode } from 'react'
import type { SituacaoDasInscricoes } from '../tipos'
import estilos from './FaixaDoTopo.module.css'
import { AvisoOuInscricao, SeloDaFaixa } from './PartesDaFaixa'

type PropsDaFaixaDoTopo = {
  titulo: string
  apresentacao: string
  inscricoes: SituacaoDasInscricoes
  /** Depois do aviso, ou ao lado do botão de inscrição. Padrão: nada. */
  children?: ReactNode
}

export function FaixaDoTopo(props: PropsDaFaixaDoTopo) {
  const { titulo, apresentacao, inscricoes, children = null } = props
  return (
    <section className={estilos.faixa} aria-labelledby="titulo-da-pagina">
      <div className={estilos.circulo} aria-hidden="true" />
      <div className={estilos.conteudo}>
        <SeloDaFaixa inscricoes={inscricoes} />
        <h1 id="titulo-da-pagina" className={estilos.titulo}>
          {titulo}
        </h1>
        <p className={estilos.apresentacao}>{apresentacao}</p>
        <AvisoOuInscricao inscricoes={inscricoes}>{children}</AvisoOuInscricao>
      </div>
    </section>
  )
}
