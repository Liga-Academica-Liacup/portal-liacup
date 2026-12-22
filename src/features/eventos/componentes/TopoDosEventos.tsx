/*
 * O topo da página de Eventos, como no protótipo: o sobretítulo, o único título de nível 1
 * e as abas, sem parágrafo de abertura (change pagina-eventos, D1).
 *
 * As abas moram aqui, e não no resultado da leitura, porque ficam na tela em todos os
 * estados (Q3 (a)): uma lista vazia ou fora do ar não diz nada sobre a outra.
 */
import { CONTEUDO_DOS_EVENTOS } from '../conteudo'
import type { LadoDaAgenda } from '../tipos'
import { AbasDaAgenda } from './AbasDaAgenda'
import estilos from './TopoDosEventos.module.css'

type PropsDoTopo = {
  /** A aba do endereço. */
  lado: LadoDaAgenda
}

export function TopoDosEventos({ lado }: PropsDoTopo) {
  return (
    <section className={estilos.topo} aria-labelledby="titulo-da-pagina">
      <div className={estilos.conteudo}>
        <p className={estilos.sobretitulo}>{CONTEUDO_DOS_EVENTOS.sobretitulo}</p>
        <h1 id="titulo-da-pagina" className={estilos.titulo}>
          {CONTEUDO_DOS_EVENTOS.titulo}
        </h1>
        <AbasDaAgenda escolhida={lado} />
      </div>
    </section>
  )
}
