/*
 * As horas de um evento, no cartão de /eventos e na linha da inicial (change publicar-eventos, D1): "19h00", ou
 * "19h00 – 21h00" quando há um fim certo. O intervalo nunca se parte: sem lugar ao lado do local, vai inteiro para a
 * linha de baixo. O leitor de tela ouve "das 19h00 às 21h00", e não o travessão.
 */
import type { HorarioDoEvento } from '../regras'
import estilos from './HorasDoEvento.module.css'
import doQuadro from './QuadroDaData.module.css'

export function HorasDoEvento({ horario }: { horario: HorarioDoEvento }) {
  const { visivel, porExtenso } = horario
  if (visivel === porExtenso) return visivel
  return (
    <>
      <span aria-hidden="true" className={estilos.intervalo}>
        {visivel}
      </span>
      <span className={doQuadro.soParaLeitorDeTela}>{porExtenso}</span>
    </>
  )
}
