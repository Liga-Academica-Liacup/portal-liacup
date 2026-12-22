/*
 * A linha de um evento na inicial (change inicio-com-agenda-e-noticias, D3; Q2 (a)): a
 * composição compacta do protótipo, creme sobre o roxo, com as regras do cartão de /eventos.
 * O dia e o mês, o título de nível 3 e "local · hora". Sem a descrição, e sem o tipo até a
 * R3. O que o evento não tem não deixa separador nem linha vazia.
 *
 * Com link de inscrição, o link é o do TÍTULO, estendido sobre a linha inteira: é o único
 * elemento interativo, e a linha se destaca no mouse, no foco e pressionada. A etiqueta
 * "Inscrição prévia" fica no lugar da do tipo. Sem link, a linha fica parada, e em
 * "Anteriores" nunca há link, como no cartão.
 */
import { Etiqueta } from '@/componentes/ui/Etiqueta'
import { CONTEUDO_DOS_EVENTOS } from '../conteudo'
import { inscricaoNoLado, linhaDoLocalEDaHora, quandoDoEvento } from '../regras'
import type { EventoPublico, LadoDaAgenda } from '../tipos'
import estilos from './LinhaDoEvento.module.css'
import { LinkDaInscricao } from './LinkDaInscricao'
import { QuadroDaData } from './QuadroDaData'

type PropsDaLinha = {
  evento: EventoPublico
  /** De que lado da agenda é o evento. */
  lado: LadoDaAgenda
}

export function LinhaDoEvento({ evento, lado }: PropsDaLinha) {
  const { titulo, local } = evento
  const inscricaoUrl = inscricaoNoLado(evento, lado)
  const quando = quandoDoEvento(evento.dataEvento)
  const localEHora = linhaDoLocalEDaHora(local, quando?.hora ?? null)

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
        {localEHora ? <p className={estilos.localEHora}>{localEHora}</p> : null}
      </div>
      {inscricaoUrl ? (
        <p className={estilos.inscricao}>
          <Etiqueta variante="destaque">{CONTEUDO_DOS_EVENTOS.inscricao}</Etiqueta>
        </p>
      ) : null}
    </article>
  )
}
