/*
 * A linha de um evento na inicial (changes inicio-com-agenda-e-noticias, D3, e
 * publicar-eventos, D1): a composição compacta do protótipo, creme sobre o roxo, com as
 * regras do cartão de /eventos. O dia e o mês, o título de nível 3, "local · horas" e a
 * etiqueta do tipo. Sem a descrição e sem a observação, que ficam em /eventos (Q1 (a)). O que
 * o evento não tem não deixa separador nem linha vazia.
 *
 * Com link de inscrição, o link é o do TÍTULO, estendido sobre a linha inteira: é o único
 * elemento interativo, e a linha se destaca no mouse, no foco e pressionada. A etiqueta
 * "Inscrição prévia" fica abaixo da do tipo. Sem link, a linha fica parada, e em
 * "Anteriores" nunca há link, como no cartão.
 */
import { Etiqueta } from '@/componentes/ui/Etiqueta'
import { CONTEUDO_DOS_EVENTOS } from '../conteudo'
import { horarioDoEvento, inscricaoNoLado, quandoDoEvento } from '../regras'
import type { EventoPublico, LadoDaAgenda } from '../tipos'
import { HorasDoEvento } from './HorasDoEvento'
import estilos from './LinhaDoEvento.module.css'
import { LinkDaInscricao } from './LinkDaInscricao'
import { QuadroDaData } from './QuadroDaData'

type PropsDaLinha = {
  evento: EventoPublico
  /** De que lado da agenda é o evento. */
  lado: LadoDaAgenda
}

export function LinhaDoEvento({ evento, lado }: PropsDaLinha) {
  const { titulo, tipo, local } = evento
  const inscricaoUrl = inscricaoNoLado(evento, lado)
  const quando = quandoDoEvento(evento.dataEvento)
  const horario = horarioDoEvento(evento)
  /* Nulo quando não há hora, e quando há um intervalo. */
  const umaHora = horario && horario.visivel === horario.porExtenso ? horario.visivel : null

  return (
    <article className={inscricaoUrl ? `${estilos.linha} ${estilos.comDestino}` : estilos.linha}>
      {quando ? <QuadroDaData quando={quando} aparencia="linha" /> : null}
      <div className={estilos.texto}>
        <h3 className={estilos.titulo}>
          {inscricaoUrl ? (
            <LinkDaInscricao
              titulo={titulo}
              endereco={inscricaoUrl}
              classes={{
                link: estilos.link,
                icone: estilos.icone,
                soParaLeitorDeTela: estilos.soParaLeitorDeTela,
              }}
            />
          ) : (
            titulo
          )}
        </h3>
        {local || horario ? (
          <p className={estilos.localEHora}>
            {/* Um texto só até o intervalo: partido em pedaços, as letras mudam de lugar por frações de pixel. */}
            {local && horario ? `${local} · ${umaHora ?? ''}` : (local ?? umaHora)}
            {horario && !umaHora ? <HorasDoEvento horario={horario} /> : null}
          </p>
        ) : null}
      </div>
      {tipo || inscricaoUrl ? (
        <div className={estilos.etiquetas}>
          {tipo ? (
            <p className={estilos.tipo}>
              <Etiqueta variante="destaque">{tipo}</Etiqueta>
            </p>
          ) : null}
          {inscricaoUrl ? (
            <p className={estilos.inscricao}>
              <Etiqueta variante="destaque">{CONTEUDO_DOS_EVENTOS.inscricao}</Etiqueta>
            </p>
          ) : null}
        </div>
      ) : null}
    </article>
  )
}
