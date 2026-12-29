'use client'

/*
 * O formulário de entrar no painel (change entrar-no-painel, D4 e D8). O envio, o aviso e o foco
 * são do FormularioDoPainel.
 *
 * O erro antigo some durante o envio, para a mesma frase ser anunciada de novo se voltar.
 *
 * O aviso da chegada vale até a primeira resposta (change recuperar-a-senha, D6). Ele vem do
 * endereço, e não do envio: quem diz que já houve resposta é o estado, que só é o próprio
 * ENTRADA_VAZIA antes dela. Vale também sem JavaScript, quando o servidor escreve a página de novo.
 */
import { useActionState } from 'react'
import { Campo } from '@/componentes/ui/Campo'
import { entrar } from '../acoes'
import { TEXTOS_DA_ENTRADA as TEXTOS } from '../conteudo'
import { ENTRADA_VAZIA } from '../regras'
import type { Chegada } from '../tipos'
import { AvisoDaChegada } from './AvisoDaChegada'
import { FormularioDoPainel } from './FormularioDoPainel'

const TEXTOS_DO_ENVIO = { enviar: TEXTOS.entrar, enviando: TEXTOS.entrando }

type PropsDaEntrada = {
  /** O que dizer a quem acabou de chegar, ou `null`. */
  avisoDaChegada: Chegada | null
}

export function FormularioDeEntrada({ avisoDaChegada }: PropsDaEntrada) {
  const [estado, enviar, enviando] = useActionState(entrar, ENTRADA_VAZIA)
  const { erros, aviso } = enviando ? ENTRADA_VAZIA : estado
  const semResposta = estado === ENTRADA_VAZIA

  return (
    <>
      {semResposta && avisoDaChegada !== null ? <AvisoDaChegada {...avisoDaChegada} /> : null}
      <FormularioDoPainel
        acao={enviar}
        enviando={enviando}
        resposta={estado}
        aviso={aviso}
        textos={TEXTOS_DO_ENVIO}
      >
        <Campo
          rotulo={TEXTOS.email}
          tipo="email"
          nome="email"
          preenchimento="username"
          valorInicial={estado.email}
          erro={erros.email ?? undefined}
        />
        <Campo
          rotulo={TEXTOS.senha}
          tipo="senha"
          rotulosDaSenha={TEXTOS}
          nome="senha"
          preenchimento="current-password"
          erro={erros.senha ?? undefined}
        />
      </FormularioDoPainel>
    </>
  )
}
