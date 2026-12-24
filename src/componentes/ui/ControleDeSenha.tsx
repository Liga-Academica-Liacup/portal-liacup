/*
 * O QUE É
 * A parte de digitar do Campo de senha: a caixa e o botão "Mostrar", que vira "Ocultar". O
 * rótulo, a ajuda e o erro são do Campo.
 *
 * QUANDO USAR
 * Só por dentro do Campo, com `tipo="senha"`.
 *
 * O BOTÃO
 * O nome dele é o texto da tela mais o rótulo do campo ("Mostrar Senha"), e muda junto com o
 * estado. Por isso não há `aria-pressed`, que o protótipo tem: com o nome mudando, o leitor de
 * tela diria "Ocultar, pressionado", e daria para entender o contrário.
 *
 * Ele só existe depois que o JavaScript carrega: sem ele não faria nada. A caixa funciona igual.
 *
 * FIDELIDADE
 * Protótipo, tela de entrada: a caixa e o `.btn-secondary` lado a lado, com 8 px entre eles.
 */
'use client'

import { useId, useState, useSyncExternalStore, type InputHTMLAttributes } from 'react'
import { Botao } from './Botao'
import estilos from './ControleDeSenha.module.css'

/** Os dois textos do botão. Vêm de quem usa: a camada base não conhece os textos do site. */
export type RotulosDaSenha = { readonly mostrar: string; readonly ocultar: string }

type PropsDoControle = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & {
  /** O `id` do rótulo do campo, para o nome do botão dizer de que campo ele é. */
  idDoRotulo: string
  rotulos: RotulosDaSenha
}

const semAviso = () => () => {}

export function ControleDeSenha({ idDoRotulo, rotulos, ...atributos }: PropsDoControle) {
  const [visivel, setVisivel] = useState(false)
  /* Falso no servidor e verdadeiro no navegador, assim que o JavaScript assume a página. */
  const temJavaScript = useSyncExternalStore(
    semAviso,
    () => true,
    () => false
  )
  const idDoBotao = useId()

  return (
    <div className={estilos.linha}>
      {/* Com a senha à mostra, a caixa é de texto comum: sem os três últimos atributos, o celular
          mudaria o que se digita, e a revisão ortográfica do navegador leria a senha. */}
      <input
        {...atributos}
        type={visivel ? 'text' : 'password'}
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
      />
      {temJavaScript ? (
        <Botao
          variante="secundario"
          id={idDoBotao}
          aria-labelledby={`${idDoBotao} ${idDoRotulo}`}
          aria-controls={atributos.id}
          disabled={atributos.disabled}
          onClick={() => setVisivel(!visivel)}
        >
          {visivel ? rotulos.ocultar : rotulos.mostrar}
        </Botao>
      ) : null}
    </div>
  )
}
