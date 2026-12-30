/*
 * O QUE É
 * O nome curto que aparece embaixo de um botão ou link que só tem ícone, ao passar o mouse e ao chegar
 * pelo teclado (change painel-de-noticias, D7).
 *
 * QUANDO USAR
 * Em volta de um controle só de ícone. O `title` do HTML não serve: ele não aparece para quem usa o
 * teclado.
 *
 * QUANDO NÃO USAR
 * Para dizer algo que não está no nome do controle. O leitor de tela não lê a dica, porque já leu o nome,
 * e no toque ela não aparece.
 *
 * ONDE ELA APARECE
 * Embaixo do ícone, no meio dele (change publicar-noticias, D8): ao lado, cobriria o ícone vizinho. QUEM USA
 * RESERVA A LINHA DE BAIXO: a dica não pode cobrir nada, porque não há como dispensá-la sem tirar o mouse ou
 * o foco (WCAG 1.4.13). É só CSS, e funciona sem JavaScript.
 */
import type { ReactNode } from 'react'
import estilos from './Dica.module.css'

type PropsDaDica = {
  texto: string
  /** O controle, com o próprio nome acessível. */
  children: ReactNode
}

export function Dica({ texto, children }: PropsDaDica) {
  return (
    <span className={estilos.comDica}>
      {children}
      <span className={estilos.dica} aria-hidden="true">
        <span className={estilos.balao}>{texto}</span>
      </span>
    </span>
  )
}
