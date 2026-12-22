/*
 * O quadro da data do cartão de evento: o dia grande e o mês, com o ano quando não é o
 * corrente (change pagina-eventos, D3). O leitor de tela não ouve "22 AGO": recebe a data
 * por extenso, sempre com o ano, no mesmo <time>.
 */
import type { QuandoDoEvento } from '../regras'
import estilos from './QuadroDaData.module.css'

type PropsDoQuadro = {
  quando: QuandoDoEvento
}

export function QuadroDaData({ quando }: PropsDoQuadro) {
  return (
    <time dateTime={quando.dataIso} className={estilos.quadro}>
      <span aria-hidden="true" className={estilos.dia}>
        {quando.dia}
      </span>
      <span aria-hidden="true" className={estilos.mes}>
        {quando.mes}
      </span>
      <span className={estilos.soParaLeitorDeTela}>{quando.porExtenso}</span>
    </time>
  )
}
