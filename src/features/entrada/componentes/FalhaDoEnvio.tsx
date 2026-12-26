'use client'

/*
 * O que as telas de fora do painel mostram quando o envio nem chega ao servidor: sem internet, ou
 * com a página aberta desde antes de uma atualização do site. Sem isto, apareceria a tela de erro
 * do Next, em inglês.
 *
 * O link recarrega a página inteira, de propósito: é o que resolve os dois casos. Por isso é <a>,
 * e não <Link>. O foco vai para ele, porque o botão em que a pessoa estava deixou de existir.
 */
import { useEffect, useRef, type ReactNode } from 'react'
import { aparenciaDeBotao } from '@/componentes/ui/aparencia-de-botao'
import { AvisoDaEntrada } from './AvisoDaEntrada'
import { QuadroDoPainel } from './QuadroDoPainel'

type PropsDaFalha = {
  aviso: string
  /** O endereço da própria tela, para recarregar. */
  endereco: string
  /** O texto do link. */
  texto: string
  /** Outro caminho, embaixo do link. */
  children?: ReactNode
}

export function FalhaDoEnvio({ aviso, endereco, texto, children }: PropsDaFalha) {
  const link = useRef<HTMLAnchorElement>(null)
  useEffect(() => link.current?.focus(), [])

  return (
    <QuadroDoPainel>
      <AvisoDaEntrada aviso={aviso} />
      <a ref={link} href={endereco} className={aparenciaDeBotao('primario')}>
        {texto}
      </a>
      {children}
    </QuadroDoPainel>
  )
}
