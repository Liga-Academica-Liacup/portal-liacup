/*
 * O QUE É
 * A escolha de um valor numa lista fechada, com o <select> do navegador: rótulo, ajuda, erro e estado
 * desabilitado iguais aos do Campo (change painel-de-noticias, D7).
 *
 * QUANDO USAR
 * Num formulário, para poucos valores que não mudam, como a categoria de uma notícia.
 *
 * QUANDO NÃO USAR
 * Para filtrar uma página, sozinha: as opções do filtro são links. Ao lado de uma busca, no mesmo
 * formulário, ela serve, como na lista do painel. Para digitar, o Campo.
 *
 * ARMADILHA
 * Sem `valorInicial`, ou com um que não está nas opções, nada fica escolhido: a primeira opção, vazia, é
 * de propósito, para ninguém salvar a primeira da lista sem ter escolhido. Para o valor de partida mudar
 * depois de a tela aparecer, quem usa troca a `key`: o React só o lê uma vez.
 *
 * FIDELIDADE
 * No protótipo, um select.input: a aparência é a do Campo. A seta é daqui.
 */
import { useId } from 'react'
import estilos from './Campo.module.css'
import { ligarAoControle, MolduraDoCampo, type TextosDoCampo } from './MolduraDoCampo'
import daSelecao from './Selecao.module.css'

export type OpcaoDaSelecao = { readonly valor: string; readonly rotulo: string }

type PropsDaSelecao = TextosDoCampo & {
  opcoes: readonly OpcaoDaSelecao[]
  valorInicial?: string
  /** O que se lê enquanto nada foi escolhido. O valor dessa opção é sempre vazio. */
  textoSemEscolha?: string
  nome?: string
  /** Diz ao leitor de tela que o campo é obrigatório. Quem confere é o servidor. */
  obrigatorio?: boolean
  desabilitado?: boolean
}

export function Selecao(props: PropsDaSelecao) {
  const { opcoes, valorInicial = '', textoSemEscolha = undefined } = props
  const { nome = undefined, obrigatorio = false, desabilitado = false } = props
  const { rotulo, ajuda = undefined, erro = undefined, rotuloEscondido = false } = props
  const textos = { rotulo, ajuda, erro, rotuloEscondido }
  const id = useId()
  const conhecido = opcoes.some(({ valor }) => valor === valorInicial)

  return (
    <MolduraDoCampo id={id} {...textos}>
      <span className={daSelecao.caixa}>
        <select
          {...ligarAoControle(id, textos)}
          name={nome}
          defaultValue={conhecido ? valorInicial : ''}
          disabled={desabilitado}
          aria-required={obrigatorio ? true : undefined}
          className={[estilos.controle, daSelecao.selecao, erro ? estilos.comErro : '']
            .filter(Boolean)
            .join(' ')}
        >
          <option value="">{textoSemEscolha}</option>
          {opcoes.map(({ valor, rotulo: texto }) => (
            <option key={valor} value={valor}>
              {texto}
            </option>
          ))}
        </select>
      </span>
    </MolduraDoCampo>
  )
}
