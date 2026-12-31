/*
 * O QUE É
 * O desenho dos formulários do painel (changes painel-de-noticias, D7, e painel-de-eventos, D6): os campos à
 * esquerda e, à direita, uma coluna com o CartaoDeSalvar no alto. No celular, um embaixo do outro, com ele no fim.
 *
 * QUANDO USAR
 * Com o `useEnvioDoFormulario`, que dá o `ref` e o `onSubmit`. O `action` é o do `useActionState`: é por ele que o
 * formulário funciona sem JavaScript.
 *
 * QUEM CONFERE é a ação. `noValidate` desliga os balões do navegador.
 */
import type { ReactNode, Ref, SubmitEventHandler } from 'react'
import estilos from './FormularioDoPainel.module.css'

type PropsDoFormulario = {
  ref: Ref<HTMLFormElement>
  action: (formulario: FormData) => void
  onSubmit: SubmitEventHandler<HTMLFormElement>
  /** O item que se edita, nos campos escondidos `id` e `versao`, ou `null` num novo. A versão é a do estado. */
  item: { readonly id: string; readonly versao: string } | null
  /** Os campos, um embaixo do outro, no cartão da esquerda. */
  campos: ReactNode
  /** Os cartões da coluna, na ordem do celular: o CartaoDeSalvar por último. Com duas colunas, ele sobe por CSS. */
  children: ReactNode
}

export function FormularioDoPainel(props: PropsDoFormulario) {
  const { ref, action, onSubmit, item, campos, children } = props
  return (
    <form ref={ref} action={action} onSubmit={onSubmit} noValidate className={estilos.formulario}>
      {item ? (
        <>
          <input type="hidden" name="id" value={item.id} />
          <input type="hidden" name="versao" value={item.versao} />
        </>
      ) : null}
      <div className={estilos.cartao}>{campos}</div>
      <div className={estilos.coluna}>{children}</div>
    </form>
  )
}
