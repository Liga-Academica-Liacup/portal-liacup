/*
 * O quadro da data do cartão de evento: o dia grande e o mês, com o ano quando não é o
 * corrente (change pagina-eventos, D3). O leitor de tela não ouve "22 AGO": recebe a data
 * por extenso, sempre com o ano, no mesmo <time>.
 *
 * Duas aparências: `cartao`, o quadro creme de /eventos, e `linha`, sem fundo e em letra
 * clara, para a linha da inicial (change inicio-com-agenda-e-noticias, D3).
 */
import type { QuandoDoEvento } from '../regras'
import estilos from './QuadroDaData.module.css'

type PropsDoQuadro = {
  quando: QuandoDoEvento
  aparencia?: 'cartao' | 'linha'
}

export function QuadroDaData({ quando, aparencia = 'cartao' }: PropsDoQuadro) {
  const classes = aparencia === 'linha' ? `${estilos.quadro} ${estilos.naLinha}` : estilos.quadro

  return (
    <time dateTime={quando.dataIso} className={classes}>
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
