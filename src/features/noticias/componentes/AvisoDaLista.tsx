'use client'

/*
 * O aviso de depois de uma ação, no alto da lista (changes publicar-noticias, D2, e imagem-das-noticias, D7).
 *
 * O FOCO VEM PARA ELE quando a tela aparece sem foco nenhum. Na prévia, restaurar volta a esta mesma tela, e o
 * botão usado some com o foco dentro; no endereço do painel, a página abre de novo. Nos dois casos, quem usa
 * o teclado recomeçaria do alto da página, longe do que acabou de fazer. Se o foco está em algum lugar, ele
 * não sai de lá.
 */
import { useEffect, useRef } from 'react'
import { Aviso } from '@/componentes/ui/Aviso'
import type { AvisoDaListaDeNoticias } from '@/lib/utils/painel-publicado'
import { AVISOS_DA_LISTA } from '../conteudo'
import estilos from './ListaDoPainel.module.css'

export function AvisoDaLista({ nome }: { nome: AvisoDaListaDeNoticias }) {
  const lugar = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const { activeElement } = document
    if (activeElement === null || activeElement === document.body) lugar.current?.focus()
  }, [])

  return (
    <div ref={lugar} tabIndex={-1} className={estilos.aviso}>
      <Aviso>{AVISOS_DA_LISTA[nome]}</Aviso>
    </div>
  )
}
