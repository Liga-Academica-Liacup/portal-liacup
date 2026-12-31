/*
 * O QUE É
 * A moldura das telas do painel com sessão (change painel-de-noticias, D2): o menu ao lado e o <main>, com
 * o título da tela, as ações dela e o conteúdo.
 *
 * QUANDO USAR
 * Em toda tela do painel de quem já entrou, DEPOIS da guarda da página: o menu mostra o e-mail da conta. As
 * telas de antes da sessão usam o QuadroDoPainel, da feature `entrada`.
 *
 * O botão de abrir o menu, no celular, funciona sem JavaScript: ver o MenuDoPainel.tsx.
 */
import type { ReactNode } from 'react'
import { IconeDeMenu } from './IconeDeMenu'
import { ID_DO_MENU } from './MenuDoPainel'
import estilos from './MolduraDoPainel.module.css'
import { TituloDoPainel } from './TituloDoPainel'

type PropsDaMoldura = {
  /** O MenuDoPainel. */
  menu: ReactNode
  /** O nome do botão que o abre. */
  abrirMenu: string
  /** O título da tela, o único <h1>. */
  titulo: string
  subtitulo?: ReactNode
  /** Os botões da tela, ao lado do título. */
  acoes?: ReactNode
  children: ReactNode
}

export function MolduraDoPainel(props: PropsDaMoldura) {
  const { menu, abrirMenu, titulo, subtitulo = null, acoes = null, children } = props

  return (
    <div className={estilos.moldura}>
      {menu}
      <main className={estilos.conteudo}>
        <div className={estilos.topo}>
          <button
            type="button"
            popoverTarget={ID_DO_MENU}
            aria-label={abrirMenu}
            className={estilos.abrir}
          >
            <IconeDeMenu desenho="abrir" />
          </button>
          <div className={estilos.titulos}>
            <TituloDoPainel texto={titulo} />
            {subtitulo ? <p className={estilos.subtitulo}>{subtitulo}</p> : null}
          </div>
          {acoes ? <div className={estilos.acoes}>{acoes}</div> : null}
        </div>
        {children}
      </main>
    </div>
  )
}
