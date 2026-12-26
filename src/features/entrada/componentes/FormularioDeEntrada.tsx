'use client'

/*
 * O formulário de entrar no painel (change entrar-no-painel, D4 e D8). O envio, o aviso e o foco
 * são do FormularioDoPainel.
 *
 * O erro antigo some durante o envio, para a mesma frase ser anunciada de novo se voltar.
 */
import { useActionState } from 'react'
import { Campo } from '@/componentes/ui/Campo'
import { entrar } from '../acoes'
import { TEXTOS_DA_ENTRADA as TEXTOS } from '../conteudo'
import { ENTRADA_VAZIA } from '../regras'
import { FormularioDoPainel } from './FormularioDoPainel'

const TEXTOS_DO_ENVIO = { enviar: TEXTOS.entrar, enviando: TEXTOS.entrando }

export function FormularioDeEntrada() {
  const [estado, enviar, enviando] = useActionState(entrar, ENTRADA_VAZIA)
  const { erros, aviso } = enviando ? ENTRADA_VAZIA : estado

  return (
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
  )
}
