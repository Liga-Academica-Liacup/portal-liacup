/*
 * O título de cada tela e a frase corrida, dentro do quadro do painel (change recuperar-a-senha,
 * D8). O título do quadro, "Painel LIACUP", é o <h1>; o da tela é o <h2>.
 */
import type { ComponentProps } from 'react'
import estilos from './Texto.module.css'

export function Titulo({ children }: { children: string }) {
  return <h2 className={estilos.titulo}>{children}</h2>
}

export function Texto(props: Omit<ComponentProps<'p'>, 'className'>) {
  return <p {...props} className={estilos.texto} />
}
