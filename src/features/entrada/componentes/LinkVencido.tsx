'use client'

/*
 * O que a tela da troca mostra quando o link não vale: vencido, já usado, inventado ou sem código
 * (change recuperar-a-senha, D5). A frase é a mesma em todos os casos.
 *
 * Conta sem acesso cai aqui também, com a frase dela (change painel-em-subdominio, D8): tentar outra
 * senha com o mesmo link não resolveria.
 */
import Link from 'next/link'
import type { Ref } from 'react'
import { aparenciaDeBotao } from '@/componentes/ui/aparencia-de-botao'
import { useLadoDoPainel } from '@/lib/utils/LadoDoPainel'
import { enderecosDoPainel } from '@/lib/utils/painel-publicado'
import { MENSAGENS_DA_RECUPERACAO, TEXTOS_DA_RECUPERACAO } from '../conteudo'
import { AvisoDaEntrada } from './AvisoDaEntrada'

type PropsDoLink = {
  aparencia: 'primario' | 'fantasma'
  /** Para quem precisa levar o foco até ele. */
  ref?: Ref<HTMLAnchorElement>
}

/* Sem `prefetch`: o pedido antecipado levaria o endereço desta página, com o código, a mais uma
   linha do registro da hospedagem. */
export function LinkParaPedirOutro({ aparencia, ref }: PropsDoLink) {
  return (
    <Link
      ref={ref}
      href={enderecosDoPainel(useLadoDoPainel()).pedido}
      prefetch={false}
      className={aparenciaDeBotao(aparencia)}
    >
      {TEXTOS_DA_RECUPERACAO.pedirOutro}
    </Link>
  )
}

type PropsDoVencido = Pick<PropsDoLink, 'ref'> & {
  /** O que dizer acima do link. */
  aviso?: string
}

export function LinkVencido({ aviso = MENSAGENS_DA_RECUPERACAO.linkVencido, ref }: PropsDoVencido) {
  return (
    <>
      <AvisoDaEntrada aviso={aviso} />
      <LinkParaPedirOutro aparencia="primario" ref={ref} />
    </>
  )
}
