'use client'

/*
 * O que os formulários de fora do painel têm em comum: entrar, pedir o link e trocar a senha
 * (changes entrar-no-painel, D4 e D8, e recuperar-a-senha, D4 e D5).
 *
 * SEM JAVASCRIPT eles funcionam igual: o navegador envia o formulário e o servidor responde a
 * mesma página com o erro, ou leva adiante. Com JavaScript, a página não recarrega.
 *
 * QUEM CONFERE é a ação, no servidor. `noValidate` desliga os balões do navegador, que falam no
 * idioma do aparelho e não dizem as frases do site.
 *
 * O FOCO: erro num campo leva ao primeiro campo errado, que o leitor de tela lê com a mensagem.
 * O aviso geral é anunciado, e o foco fica onde estava. Por isso o botão não é desabilitado
 * durante o envio, o que derrubaria o foco: ele só avisa, e o segundo envio é barrado aqui.
 */
import { useEffect, useRef, type ReactNode } from 'react'
import { Botao } from '@/componentes/ui/Botao'
import { AvisoDaEntrada } from './AvisoDaEntrada'
import estilos from './FormularioDoPainel.module.css'

type PropsDoFormulario = {
  /** A função que o `useActionState` devolve. */
  acao: (formulario: FormData) => void
  enviando: boolean
  /** O que a ação respondeu. Cada resposta nova leva o foco ao campo errado, se houver. */
  resposta: object
  /** O que dizer acima do botão, ou `null`. */
  aviso: string | null
  textos: { readonly enviar: string; readonly enviando: string }
  /** Os campos. */
  children: ReactNode
}

export function FormularioDoPainel(props: PropsDoFormulario) {
  const { acao, enviando, resposta, aviso, textos, children } = props
  const formulario = useRef<HTMLFormElement>(null)

  useEffect(() => {
    formulario.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
  }, [resposta])

  return (
    <form
      ref={formulario}
      action={acao}
      onSubmit={(evento) => {
        if (enviando) evento.preventDefault()
      }}
      noValidate
      className={estilos.formulario}
    >
      {children}
      <AvisoDaEntrada aviso={aviso} />
      <Botao type="submit" aria-disabled={enviando ? true : undefined}>
        {enviando ? textos.enviando : textos.enviar}
      </Botao>
      {/* Quem envia pela tecla Enter está no campo, e não ouviria o botão mudar. */}
      <span role="status" className={estilos.soParaLeitorDeTela}>
        {enviando ? textos.enviando : null}
      </span>
    </form>
  )
}
