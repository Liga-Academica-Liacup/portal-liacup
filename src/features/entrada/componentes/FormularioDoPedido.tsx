'use client'

/*
 * O pedido do link de troca (change recuperar-a-senha, D4). A resposta é uma só, com ou sem conta,
 * e toma o lugar do formulário. O foco vai para ela, porque o botão em que a pessoa estava deixou
 * de existir: é assim que o leitor de tela a lê.
 */
import { useActionState, useEffect, useRef } from 'react'
import { Campo } from '@/componentes/ui/Campo'
import { pedirLink } from '../acoes-da-recuperacao'
import {
  MENSAGENS_DA_RECUPERACAO as MENSAGENS,
  TEXTOS_DA_ENTRADA,
  TEXTOS_DA_RECUPERACAO as TEXTOS,
} from '../conteudo'
import { PEDIDO_VAZIO } from '../regras'
import { FormularioDoPainel } from './FormularioDoPainel'
import { Texto } from './Texto'

const TEXTOS_DO_ENVIO = { enviar: TEXTOS.enviarLink, enviando: TEXTOS.enviando }

export function FormularioDoPedido() {
  const [estado, enviar, enviando] = useActionState(pedirLink, PEDIDO_VAZIO)
  const { situacao, erro } = enviando ? PEDIDO_VAZIO : estado
  const resposta = useRef<HTMLParagraphElement>(null)

  useEffect(() => resposta.current?.focus(), [estado])

  if (estado.situacao === 'pedido')
    return (
      <Texto ref={resposta} tabIndex={-1}>
        {MENSAGENS.respostaUnica}
      </Texto>
    )

  return (
    <>
      <Texto>{TEXTOS.instrucao}</Texto>
      <FormularioDoPainel
        acao={enviar}
        enviando={enviando}
        resposta={estado}
        aviso={situacao === 'indisponivel' ? MENSAGENS.pedidoIndisponivel : null}
        textos={TEXTOS_DO_ENVIO}
      >
        <Campo
          rotulo={TEXTOS_DA_ENTRADA.email}
          tipo="email"
          nome="email"
          preenchimento="username"
          valorInicial={estado.email}
          erro={erro ?? undefined}
        />
      </FormularioDoPainel>
    </>
  )
}
