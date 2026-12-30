'use client'

/*
 * "Sair", no menu do painel, que é escuro (changes recuperar-a-senha, D6, e painel-de-noticias, D2).
 *
 * SEM JAVASCRIPT, o navegador envia o formulário direto à ação. Com ele, o envio passa por aqui só
 * por um motivo: sem internet, o pedido nem chega ao servidor, e a pessoa precisa saber que ainda
 * não saiu. O botão continua ali.
 *
 * SÓ ESSA FALHA é tratada. O `fetch` do navegador a avisa com um TypeError. O redirecionamento do
 * Next e o erro do servidor também chegam como erro, de outro tipo, e seguem o caminho deles.
 */
import { useState, useTransition, type SubmitEvent } from 'react'
import { Botao } from '@/componentes/ui/Botao'
import { sair } from '../acoes'
import { MENSAGENS_DA_RECUPERACAO, TEXTOS_DA_ENTRADA } from '../conteudo'
import { AvisoDaEntrada } from './AvisoDaEntrada'
import estilos from './FormularioDeSair.module.css'

export function FormularioDeSair() {
  const [semInternet, setSemInternet] = useState(false)
  const [saindo, comecar] = useTransition()

  function enviar(evento: SubmitEvent<HTMLFormElement>) {
    evento.preventDefault()
    if (saindo) return
    /* O aviso antigo some, para a mesma frase ser anunciada de novo se voltar. */
    setSemInternet(false)
    comecar(async () => {
      try {
        await sair()
      } catch (motivo) {
        if (!(motivo instanceof TypeError)) throw motivo
        setSemInternet(true)
      }
    })
  }

  return (
    <form action={sair} onSubmit={enviar} className={estilos.sair}>
      {semInternet ? (
        <AvisoDaEntrada fundo="escuro" aviso={MENSAGENS_DA_RECUPERACAO.aindaNaoSaiu} />
      ) : null}
      <Botao type="submit" variante="contorno" aria-disabled={saindo ? true : undefined}>
        {TEXTOS_DA_ENTRADA.sair}
      </Botao>
    </form>
  )
}
