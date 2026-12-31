/*
 * O QUE É
 * A busca pelo título e o filtro por situação das listas do painel (changes publicar-noticias, D7, e
 * painel-de-eventos, D2). Quem a usa é a ListaComBusca.
 *
 * UM FORMULÁRIO COMUM, POR GET: o que se escolhe vai para o endereço, e a página abre de novo com o
 * resultado, com e sem JavaScript. Quem procura é o banco, em todos os itens. O texto vazio e a opção
 * `todas` são "sem filtro".
 *
 * A `key` faz os campos acompanharem o endereço quando a lista muda sem a página recarregar, como em "Ver
 * todas as notícias": o React só lê o valor de partida uma vez.
 */
import { Botao } from '@/componentes/ui/Botao'
import { Campo } from '@/componentes/ui/Campo'
import { Selecao } from '@/componentes/ui/Selecao'
import { TAMANHO_DA_BUSCA, type FiltroDaLista } from '@/lib/utils/busca-da-lista'
import estilos from './BuscaDoPainel.module.css'
import type { RotulosDaSituacao } from './EtiquetaDaSituacao'

export type TextosDaBusca = {
  /** O nome do campo do texto. */
  readonly rotulo: string
  /** O que se lê no campo vazio. */
  readonly exemplo: string
  /** O nome do filtro. */
  readonly situacao: string
  /** A opção sem filtro, no gênero da seção. */
  readonly todas: string
  /** O botão. */
  readonly buscar: string
}

type PropsDaBusca = {
  /** O que a lista está mostrando, para continuar nos campos. */
  filtro: FiltroDaLista
  /** O endereço da lista, sem busca. */
  endereco: string
  textos: TextosDaBusca
  rotulosDaSituacao: RotulosDaSituacao
}

export function BuscaDoPainel(props: PropsDaBusca) {
  const { filtro, endereco, textos, rotulosDaSituacao } = props
  const { busca, situacao } = filtro
  return (
    <form
      key={`${situacao} ${busca}`}
      role="search"
      method="get"
      action={endereco}
      className={estilos.busca}
    >
      <Campo
        rotulo={textos.rotulo}
        nome="busca"
        valorInicial={busca}
        placeholder={textos.exemplo}
        tamanhoMaximo={TAMANHO_DA_BUSCA}
      />
      <Selecao
        rotulo={textos.situacao}
        nome="situacao"
        opcoes={Object.entries(rotulosDaSituacao).map(([valor, rotulo]) => ({ valor, rotulo }))}
        valorInicial={situacao ?? ''}
        textoSemEscolha={textos.todas}
      />
      <div className={estilos.botao}>
        <Botao type="submit" variante="secundario">
          {textos.buscar}
        </Botao>
      </div>
    </form>
  )
}
