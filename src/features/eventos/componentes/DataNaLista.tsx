/*
 * A data de um evento na lista do painel, como no protótipo: "22/Ago", com o ano só se não for o corrente,
 * "22/Jan/2027" (change painel-de-eventos, D5). O leitor de tela recebe a data por extenso, sempre com o ano, como no
 * QuadroDaData.
 */
import type { QuandoDoEvento } from '../regras'
import doQuadro from './QuadroDaData.module.css'

/** "JAN 2027", o mês do site, vira "Jan/2027". */
const comoNoPrototipo = (mes: string) =>
  mes.charAt(0) + mes.slice(1).toLowerCase().replace(' ', '/')

export function DataNaLista({ quando }: { quando: QuandoDoEvento }) {
  return (
    <time dateTime={quando.dataIso}>
      <span aria-hidden="true">{`${quando.dia}/${comoNoPrototipo(quando.mes)}`}</span>
      <span className={doQuadro.soParaLeitorDeTela}>{quando.porExtenso}</span>
    </time>
  )
}
