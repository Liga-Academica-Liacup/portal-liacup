/*
 * O cartão de um evento (changes pagina-eventos, D4, e publicar-eventos, D1): o quadro da
 * data, a etiqueta do tipo, o título de nível 2, a descrição, o local, as horas e a
 * observação, nas duas abas. O que o evento não tem não deixa linha vazia. É também o cartão
 * da confirmação do painel.
 *
 * Em "Próximos", com link de inscrição, o link é o do TÍTULO, estendido sobre o cartão
 * inteiro, como no CartaoDaNoticia: abre em outra aba com `rel="noopener noreferrer"`
 * (LB-19), é o único elemento interativo, e o cartão se destaca no mouse, no foco e
 * pressionado. A linha "Inscrição prévia", abaixo da observação, diz aonde ele leva (Q5 (a)), e o ícone de link
 * externo, decorativo, fica ao lado do título, como no cartão de notícia (change
 * inicio-com-agenda-e-noticias, D7). Em "Anteriores" nunca há link, mesmo com endereço
 * gravado (Q4 (a)).
 *
 * POR QUE A CAMADA DO LINK E O DESTAQUE SE REPETEM AQUI, em vez de subir para
 * src/componentes/: os testes do cartão de notícia leem essas regras no texto do CSS dele, e
 * esta change não muda aquele cartão nem os testes dele. A duração, a subida, a sombra e o
 * fundo do destaque são os mesmos tokens, num lugar só.
 */
import { Etiqueta } from '@/componentes/ui/Etiqueta'
import { CONTEUDO_DOS_EVENTOS } from '../conteudo'
import { horarioDoEvento, inscricaoNoLado, quandoDoEvento } from '../regras'
import type { EventoPublico, LadoDaAgenda } from '../tipos'
import estilos from './CartaoDoEvento.module.css'
import { HorasDoEvento } from './HorasDoEvento'
import { LinkDaInscricao } from './LinkDaInscricao'
import { QuadroDaData } from './QuadroDaData'

type PropsDoCartao = {
  evento: EventoPublico
  /** A aba em que o cartão está. */
  lado: LadoDaAgenda
}

export function CartaoDoEvento({ evento, lado }: PropsDoCartao) {
  const { titulo, tipo, descricao, local, observacao } = evento
  const inscricaoUrl = inscricaoNoLado(evento, lado)
  const quando = quandoDoEvento(evento.dataEvento)
  const horario = horarioDoEvento(evento)

  return (
    <article className={inscricaoUrl ? `${estilos.cartao} ${estilos.comDestino}` : estilos.cartao}>
      {quando ? <QuadroDaData quando={quando} /> : null}
      <div className={estilos.texto}>
        {tipo ? (
          <p className={estilos.tipo}>
            <Etiqueta variante="destaque">{tipo}</Etiqueta>
          </p>
        ) : null}
        <h2 className={estilos.titulo}>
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
        </h2>
        {descricao ? <p className={estilos.descricao}>{descricao}</p> : null}
      </div>
      {local || horario || observacao || inscricaoUrl ? (
        <div className={estilos.detalhes}>
          {local ? <p className={estilos.linha}>{local}</p> : null}
          {horario ? (
            <p className={estilos.linha}>
              <HorasDoEvento horario={horario} />
            </p>
          ) : null}
          {observacao ? <p className={estilos.observacao}>{observacao}</p> : null}
          {inscricaoUrl ? (
            <p className={estilos.inscricao}>{CONTEUDO_DOS_EVENTOS.inscricao}</p>
          ) : null}
        </div>
      ) : null}
    </article>
  )
}
