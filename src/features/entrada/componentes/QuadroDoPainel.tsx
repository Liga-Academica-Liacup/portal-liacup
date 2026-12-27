/*
 * O quadro central do painel, como na tela de entrada do protótipo: a logo, "Painel LIACUP",
 * "Acesso restrito à diretoria" e, embaixo, o que a tela tem a mostrar (change entrar-no-painel,
 * D8). O fundo roxo em volta é da moldura, em src/app/(painel)/layout.tsx.
 */
import Image from 'next/image'
import type { ReactNode } from 'react'
import { TEXTOS_DA_ENTRADA } from '../conteudo'
import estilos from './QuadroDoPainel.module.css'

type PropsDoQuadro = {
  /** O conteúdo da tela, em coluna. */
  children: ReactNode
}

export function QuadroDoPainel({ children }: PropsDoQuadro) {
  return (
    <div className={estilos.quadro}>
      <header className={estilos.topo}>
        {/* alt vazio: o título, ao lado, já diz o que a logo diz. */}
        <Image
          src="/logo-liacup-256.png"
          alt=""
          width={48}
          height={48}
          priority
          className={estilos.logo}
        />
        <div>
          <h1 className={estilos.titulo}>{TEXTOS_DA_ENTRADA.titulo}</h1>
          <p className={estilos.subtitulo}>{TEXTOS_DA_ENTRADA.subtitulo}</p>
        </div>
      </header>
      <div className={estilos.coluna}>{children}</div>
    </div>
  )
}
