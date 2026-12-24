'use client'

/*
 * O formulário de entrar no painel (change entrar-no-painel, D4 e D8).
 *
 * SEM JAVASCRIPT ele funciona igual: o navegador envia o formulário, o servidor responde a mesma
 * página com o erro, ou leva ao painel. Com JavaScript, a página não recarrega.
 *
 * QUEM CONFERE é a ação, no servidor. `noValidate` desliga os balões do navegador, que falam no
 * idioma do aparelho e não dizem as frases do site.
 *
 * O FOCO: erro num campo leva ao primeiro campo errado, que o leitor de tela lê com a mensagem.
 * O aviso geral é anunciado, e o foco fica onde estava. Por isso o botão não é desabilitado
 * durante o envio, o que derrubaria o foco: ele só avisa, e o segundo envio é barrado aqui.
 *
 * O erro antigo some durante o envio, para a mesma frase ser anunciada de novo se voltar.
 */
import { useActionState, useEffect, useRef } from 'react'
import { Botao } from '@/componentes/ui/Botao'
import { Campo } from '@/componentes/ui/Campo'
import { entrar } from '../acoes'
import { TEXTOS_DA_ENTRADA as TEXTOS } from '../conteudo'
import { ENTRADA_VAZIA } from '../regras'
import { AvisoDaEntrada } from './AvisoDaEntrada'
import estilos from './FormularioDeEntrada.module.css'

const ROTULOS_DA_SENHA = { mostrar: TEXTOS.mostrar, ocultar: TEXTOS.ocultar }

export function FormularioDeEntrada() {
  const [estado, enviar, enviando] = useActionState(entrar, ENTRADA_VAZIA)
  const formulario = useRef<HTMLFormElement>(null)
  const { erros, aviso } = enviando ? ENTRADA_VAZIA : estado

  useEffect(() => {
    formulario.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
  }, [estado])

  return (
    <form
      ref={formulario}
      action={enviar}
      onSubmit={(evento) => {
        if (enviando) evento.preventDefault()
      }}
      noValidate
      className={estilos.formulario}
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
        rotulosDaSenha={ROTULOS_DA_SENHA}
        nome="senha"
        preenchimento="current-password"
        erro={erros.senha ?? undefined}
      />
      <AvisoDaEntrada aviso={aviso} />
      <Botao type="submit" aria-disabled={enviando ? true : undefined}>
        {enviando ? TEXTOS.entrando : TEXTOS.entrar}
      </Botao>
      {/* Quem envia pela tecla Enter está no campo, e não ouviria o botão mudar. */}
      <span role="status" className={estilos.soParaLeitorDeTela}>
        {enviando ? TEXTOS.entrando : null}
      </span>
    </form>
  )
}
