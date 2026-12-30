/*
 * O QUE É
 * Uma caixa de marcar, sozinha, com o <input type="checkbox"> do navegador e a ajuda ligada a ela (change
 * imagem-das-noticias, D5).
 *
 * QUANDO USAR
 * Num formulário, para um sim ou não que só vale ao salvar.
 *
 * QUANDO NÃO USAR
 * Para algo que acontece na hora: é o Botao. Para escolher um valor entre vários, a Selecao.
 *
 * O alvo de toque é a caixa inteira, de 44 px, e também o rótulo. O desenho dentro dela é menor.
 */
import { useId, type Ref } from 'react'
import doCampo from './Campo.module.css'
import estilos from './CaixaDeMarcacao.module.css'

type PropsDaCaixa = {
  rotulo: string
  nome: string
  /** O que vai no formulário com a caixa marcada. Desmarcada, não vai nada. */
  valor: string
  /** Texto de apoio, anunciado junto com o rótulo. */
  ajuda?: string
  marcadaNoInicio?: boolean
  aoMudar?: (marcada: boolean) => void
  ref?: Ref<HTMLInputElement>
}

export function CaixaDeMarcacao(props: PropsDaCaixa) {
  const { rotulo, nome, valor, ref = undefined, aoMudar = undefined } = props
  const { ajuda = undefined, marcadaNoInicio = false } = props
  const id = useId()
  const idDaAjuda = `${id}-ajuda`

  return (
    <div>
      <div className={estilos.linha}>
        <input
          ref={ref}
          id={id}
          type="checkbox"
          name={nome}
          value={valor}
          defaultChecked={marcadaNoInicio}
          aria-describedby={ajuda ? idDaAjuda : undefined}
          onChange={aoMudar && ((evento) => aoMudar(evento.target.checked))}
          className={estilos.caixa}
        />
        <label htmlFor={id} className={estilos.rotulo}>
          {rotulo}
        </label>
      </div>
      {ajuda ? (
        <p id={idDaAjuda} className={doCampo.ajuda}>
          {ajuda}
        </p>
      ) : null}
    </div>
  )
}
