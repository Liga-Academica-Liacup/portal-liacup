/*
 * O QUE É
 * A parte de digitar do Campo de senha: a caixa, com o botão do olho por dentro, à direita. O
 * rótulo, a ajuda e o erro são do Campo.
 *
 * QUANDO USAR
 * Só por dentro do Campo, com `tipo="senha"`.
 *
 * O BOTÃO
 * Olho aberto com a senha escondida, riscado com ela à mostra. O nome dele diz o que ele faz agora
 * ("Mostrar senha", "Ocultar senha"). Por isso não há `aria-pressed`, que o protótipo tem: com o
 * nome mudando, o leitor de tela diria "Ocultar senha, pressionado", e daria para entender o
 * contrário.
 *
 * Ele só existe depois que o JavaScript carrega: sem ele não faria nada. A caixa funciona igual.
 *
 * O FOCO E O CURSOR
 * O mouse e o toque não tiram o foco de onde ele está: quem digitava continua digitando. Pelo
 * teclado, a pessoa já está no botão, e fica nele. O navegador pode mover o cursor quando a caixa
 * muda de tipo: ele volta para onde estava.
 *
 * FIDELIDADE
 * No protótipo, o botão é um texto ao lado da caixa. O olho por dentro é o ajuste do Gabriel de
 * 26/12/2026 (change recuperar-a-senha, D7).
 */
'use client'

import {
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type InputHTMLAttributes,
} from 'react'
import { Botao } from './Botao'
import { Icone } from './Icone'
import estilos from './ControleDeSenha.module.css'

/** Os dois nomes do botão. Vêm de quem usa: a camada base não conhece os textos do site. */
export type RotulosDaSenha = { readonly mostrar: string; readonly ocultar: string }

type PropsDoControle = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & {
  rotulos: RotulosDaSenha
}

type Selecao = Parameters<HTMLInputElement['setSelectionRange']>

const semAviso = () => () => {}

export function ControleDeSenha({ rotulos, ...atributos }: PropsDoControle) {
  const [visivel, setVisivel] = useState(false)
  /* Falso no servidor e verdadeiro no navegador, assim que o JavaScript assume a página. */
  const temJavaScript = useSyncExternalStore(
    semAviso,
    () => true,
    () => false
  )
  const caixa = useRef<HTMLInputElement>(null)
  const selecao = useRef<Selecao | null>(null)

  function trocar() {
    if (caixa.current) {
      const { selectionStart, selectionEnd, selectionDirection } = caixa.current
      selecao.current = [selectionStart, selectionEnd, selectionDirection ?? 'none']
    }
    setVisivel(!visivel)
  }

  /* O Chromium zera o cursor na primeira vez que mede a caixa com o tipo novo. A medida é pedida
     aqui de propósito: reposto antes dela, o cursor se perderia de novo. */
  useLayoutEffect(() => {
    if (!caixa.current || !selecao.current) return
    caixa.current.getBoundingClientRect()
    caixa.current.setSelectionRange(...selecao.current)
    selecao.current = null
  }, [visivel])

  return (
    <div className={temJavaScript ? `${estilos.linha} ${estilos.comOlho}` : estilos.linha}>
      {/* Com a senha à mostra, a caixa é de texto comum: sem os três últimos atributos, o celular
          mudaria o que se digita, e a revisão ortográfica do navegador leria a senha. */}
      <input
        {...atributos}
        ref={caixa}
        type={visivel ? 'text' : 'password'}
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
      />
      {temJavaScript ? (
        <Botao
          variante="icone"
          aria-label={visivel ? rotulos.ocultar : rotulos.mostrar}
          aria-controls={atributos.id}
          disabled={atributos.disabled}
          onMouseDown={(evento) => evento.preventDefault()}
          onClick={trocar}
        >
          <Icone nome={visivel ? 'olho-riscado' : 'olho'} />
        </Botao>
      ) : null}
    </div>
  )
}
