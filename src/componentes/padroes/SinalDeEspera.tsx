'use client'

/*
 * O QUE É
 * O sinal de que uma opção foi escolhida e a página nova ainda não chegou (change
 * pagina-eventos, D6). Envolve o rótulo da opção, DENTRO do <Link>.
 *
 * QUANDO USAR
 * Em aba ou filtro feito de links, cuja resposta espera o banco: as abas de Eventos e o
 * filtro de Notícias. A lista antiga continua na tela, e sem sinal parece que o toque não
 * pegou.
 *
 * COMO FUNCIONA
 * O useLinkStatus, do next/link, só responde num descendente do link, e por isso o
 * `aria-busy` fica neste elemento, e não no <a>. Sem JavaScript nada muda: o navegador
 * mostra a própria espera. O `aria-current` não é daqui: só muda quando a página chega.
 *
 * É componente do navegador, e o menor possível: o link e a lista continuam no servidor.
 */
import { useLinkStatus } from 'next/link'
import type { ReactNode } from 'react'
import estilos from './SinalDeEspera.module.css'

type PropsDoSinal = {
  /** O rótulo da opção. */
  children: ReactNode
}

export function SinalDeEspera({ children }: PropsDoSinal) {
  const { pending: emEspera } = useLinkStatus()

  return (
    <span className={estilos.sinal} aria-busy={emEspera ? true : undefined}>
      {children}
    </span>
  )
}
