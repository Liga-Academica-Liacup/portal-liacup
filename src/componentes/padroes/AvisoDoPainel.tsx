'use client'

/*
 * O QUE É
 * Um aviso no meio de uma tela do painel, em cima do que ele explica, e o que acontece quando ele aparece
 * (changes publicar-noticias, D2, e imagem-das-noticias, D7).
 *
 *   recebe-o-foco  só se a tela aparece sem foco nenhum. É o de depois de uma ação: o botão usado sumiu com o
 *                  foco dentro, ou a página abriu de novo, e quem usa o teclado recomeçaria do alto, longe do
 *                  que acabou de fazer. Se o foco está em algum lugar, ele não sai de lá
 *   fica-a-vista   a tela rola até ele, se preciso, e o foco não se move
 *
 * QUANDO NÃO USAR
 * No cartão de salvar, que tem o próprio lugar para o aviso.
 */
import { useEffect, useRef } from 'react'
import { Aviso } from '@/componentes/ui/Aviso'
import estilos from './AvisoDoPainel.module.css'

type PropsDoAviso = {
  aoAparecer: 'recebe-o-foco' | 'fica-a-vista'
  /** A frase. */
  children: string
}

export function AvisoDoPainel({ aoAparecer, children }: PropsDoAviso) {
  const lugar = useRef<HTMLDivElement>(null)
  const recebeOFoco = aoAparecer === 'recebe-o-foco'

  useEffect(() => {
    if (!recebeOFoco) {
      lugar.current?.scrollIntoView({ block: 'nearest' })
      return
    }
    const { activeElement } = document
    if (activeElement === null || activeElement === document.body) lugar.current?.focus()
  }, [recebeOFoco])

  return (
    <div ref={lugar} tabIndex={recebeOFoco ? -1 : undefined} className={estilos.aviso}>
      <Aviso>{children}</Aviso>
    </div>
  )
}
