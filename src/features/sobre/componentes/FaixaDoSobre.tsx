/*
 * A faixa roxa do topo da página Sobre, como no protótipo: o sobretítulo
 * "Sobre a LIACUP", o título principal e, abaixo, a frase da metamorfose, os
 * dois da seção 2.7 do documento (Q5 (a) do Gabriel, 07/12/2026). A
 * apresentação da seção 2.1 saiu daqui e abre "Como a Liga começou".
 *
 * A borboleta do canto é decorativa: escondida do leitor de tela, e nunca por
 * cima do texto (REFERENCIA-VISUAL.md, seção 4).
 */
import { BorboletaDaLiga } from '@/componentes/ui/BorboletaDaLiga'
import type { TextoDaFaixaDoSobre } from '../tipos'
import estilos from './FaixaDoSobre.module.css'

type PropsDaFaixaDoSobre = {
  texto: TextoDaFaixaDoSobre
}

export function FaixaDoSobre({ texto }: PropsDaFaixaDoSobre) {
  return (
    <section className={estilos.faixa} aria-labelledby="titulo-da-pagina">
      <BorboletaDaLiga className={estilos.borboleta} />
      <div className={estilos.conteudo}>
        <p className={estilos.sobretitulo}>{texto.sobretitulo}</p>
        <h1 id="titulo-da-pagina" className={estilos.titulo}>
          {texto.titulo}
        </h1>
        <p className={estilos.frase}>{texto.frase}</p>
      </div>
    </section>
  )
}
