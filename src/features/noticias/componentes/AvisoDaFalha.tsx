/*
 * O AvisoDoEnvio com a frase das notícias (change publicar-noticias, D2), para a lista e os testes dela.
 */
import type { ReactNode } from 'react'
import { AvisoDoEnvio } from '@/componentes/padroes/AvisoDoEnvio'
import { AVISOS_DA_LISTA } from '../conteudo'

type PropsDoAviso = {
  /** O aviso de antes, que este substitui. Padrão: nenhum. */
  outroAviso?: ReactNode
  children: ReactNode
}

export function AvisoDaFalha({ outroAviso = null, children }: PropsDoAviso) {
  return (
    <AvisoDoEnvio frase={AVISOS_DA_LISTA['sem-confirmacao']} outroAviso={outroAviso}>
      {children}
    </AvisoDoEnvio>
  )
}
