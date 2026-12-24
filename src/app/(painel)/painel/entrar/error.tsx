'use client'

/*
 * O que a tela de entrada mostra quando o envio nem chega ao servidor: sem internet, ou com a
 * página aberta desde antes de uma atualização do site. Sem este arquivo, apareceria a tela de
 * erro do Next, em inglês.
 *
 * O link recarrega a página inteira, de propósito: é o que resolve os dois casos. Por isso é <a>,
 * e não <Link>. O foco vai para ele, porque o botão em que a pessoa estava deixou de existir.
 */
import { useEffect, useRef } from 'react'
import { aparenciaDeBotao } from '@/componentes/ui/aparencia-de-botao'
import { AvisoDaEntrada } from '@/features/entrada/componentes/AvisoDaEntrada'
import { QuadroDoPainel } from '@/features/entrada/componentes/QuadroDoPainel'
import { MENSAGENS_DA_ENTRADA, TEXTOS_DA_ENTRADA } from '@/features/entrada/conteudo'
import { ENDERECO_DA_ENTRADA } from '@/lib/utils/painel-publicado'

export default function FalhaDaEntrada() {
  const link = useRef<HTMLAnchorElement>(null)
  useEffect(() => link.current?.focus(), [])

  return (
    <QuadroDoPainel>
      <AvisoDaEntrada aviso={MENSAGENS_DA_ENTRADA.indisponivel} />
      <a ref={link} href={ENDERECO_DA_ENTRADA} className={aparenciaDeBotao('primario')}>
        {TEXTOS_DA_ENTRADA.entrar}
      </a>
    </QuadroDoPainel>
  )
}
