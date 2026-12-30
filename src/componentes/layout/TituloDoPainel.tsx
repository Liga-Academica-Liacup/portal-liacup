/*
 * O <h1> das telas do painel (change painel-de-noticias, D2). Quem o usa é a MolduraDoPainel.
 *
 * O PONTO DO MEIO, como em "Novo item · Notícias", tem a letra escrita à parte: a fonte dos títulos não
 * tem esse sinal. No protótipo, quem o desenha é a fonte do aparelho; aqui, antes dela, o Next põe uma
 * Arial aumentada, e o ponto sairia mais alto e mais grosso. O texto lido é o mesmo.
 */
import { Fragment } from 'react'
import estilos from './MolduraDoPainel.module.css'

const PONTO = '·'

export function TituloDoPainel({ texto }: { texto: string }) {
  return (
    <h1 className={estilos.titulo}>
      {texto.split(PONTO).map((parte, i) => (
        <Fragment key={i}>
          {i > 0 ? <span className={estilos.ponto}>{PONTO}</span> : null}
          {parte}
        </Fragment>
      ))}
    </h1>
  )
}
