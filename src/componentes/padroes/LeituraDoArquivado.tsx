/*
 * O QUE É
 * O que está arquivado, só para ler, no lugar do formulário do painel (changes painel-de-noticias, D7, e
 * painel-de-eventos, D2): os mesmos campos, em texto, e nenhum formulário. Campo desabilitado não serviria: ele
 * fica claro demais para ler.
 *
 * QUANDO USAR
 * Com um CartaoLateral na coluna, que diz a situação e leva de volta à lista.
 */
import type { ReactNode } from 'react'
import estilos from './FormularioDoPainel.module.css'

type PropsDaLeitura = {
  /** Na ordem da tela. O que está vazio não aparece. */
  campos: readonly { readonly nome: string; readonly valor: string }[]
  /** Os cartões da coluna, na ordem da tela. */
  children: ReactNode
}

export function LeituraDoArquivado({ campos, children }: PropsDaLeitura) {
  return (
    <div className={estilos.formulario}>
      <dl className={estilos.cartao}>
        {campos
          .filter(({ valor }) => valor !== '')
          .map(({ nome, valor }) => (
            <div key={nome}>
              <dt className={estilos.nome}>{nome}</dt>
              <dd className={estilos.valor}>{valor}</dd>
            </div>
          ))}
      </dl>
      <div className={estilos.coluna}>{children}</div>
    </div>
  )
}
