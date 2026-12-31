/*
 * O QUE É
 * Um cartão da coluna ao lado dos campos, nos formulários do painel e na leitura do que está arquivado: o título,
 * as frases que explicam e o que quem usa puser embaixo.
 *
 * AS FORMAS
 * `comum`, com um <h2>. `grupo`, quando há campos dentro: o título é o nome do grupo, e não um título da página.
 * `salvar`, a do CartaoDeSalvar: igual a `comum`, e com duas colunas sobe ao alto da dela.
 * Um <fieldset> faria o mesmo, mas o Safari põe o nome dele fora do cartão.
 */
import { useId, type ReactNode } from 'react'
import estilos from './FormularioDoPainel.module.css'

type PropsDoCartao = {
  titulo: string
  /** Padrão: `comum`. */
  forma?: 'comum' | 'grupo' | 'salvar'
  /** Uma por parágrafo, logo depois do título. Padrão: nenhuma. */
  explicacoes?: readonly string[]
  children: ReactNode
}

export function CartaoLateral(props: PropsDoCartao) {
  const { titulo, forma = 'comum', explicacoes = [], children } = props
  const id = useId()
  const conteudo = (
    <>
      {explicacoes.map((frase) => (
        <p key={frase} className={estilos.explicacao}>
          {frase}
        </p>
      ))}
      {children}
    </>
  )

  if (forma !== 'grupo')
    return (
      <div className={`${estilos.lateral}${forma === 'salvar' ? ` ${estilos.deSalvar}` : ''}`}>
        <h2 className={estilos.tituloDoCartao}>{titulo}</h2>
        {conteudo}
      </div>
    )
  return (
    <div role="group" aria-labelledby={id} className={estilos.lateral}>
      <p id={id} className={`${estilos.tituloDoCartao} ${estilos.tituloDoGrupo}`}>
        {titulo}
      </p>
      {conteudo}
    </div>
  )
}
