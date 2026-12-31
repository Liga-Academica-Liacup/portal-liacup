/*
 * O QUE É
 * O banco não respondeu, no lugar da lista ou do formulário do painel (change painel-de-noticias, D7): a
 * frase e "Tentar de novo". A frase nunca diz que não há nada.
 *
 * O link é um <a> comum: recarrega a página inteira, com ou sem JavaScript, e pede ao banco de novo.
 */
import { aparenciaDeBotao } from '@/componentes/ui/aparencia-de-botao'
import estilos from './CaixaDaLista.module.css'
import { EstadoDaLista } from './EstadoDaLista'

export type TextosDoForaDoAr = {
  readonly titulo: string
  readonly texto: string
  readonly tentarDeNovo: string
}

type PropsDoForaDoAr = {
  /** O desta mesma tela. */
  endereco: string
  textos: TextosDoForaDoAr
}

export function ForaDoAr({ endereco, textos }: PropsDoForaDoAr) {
  return (
    <div className={`${estilos.caixa} ${estilos.comEstado}`}>
      <EstadoDaLista
        variante="indisponivel"
        titulo={textos.titulo}
        texto={textos.texto}
        acoes={
          <a href={endereco} className={aparenciaDeBotao('primario')}>
            {textos.tentarDeNovo}
          </a>
        }
      />
    </div>
  )
}
