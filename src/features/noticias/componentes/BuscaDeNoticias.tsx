/*
 * A busca pelo título e o filtro por situação da lista do painel (change publicar-noticias, D7).
 *
 * UM FORMULÁRIO COMUM, POR GET: o que se escolhe vai para o endereço, e a página abre de novo com o
 * resultado, com e sem JavaScript. Quem procura é o banco, em todas as notícias. O texto vazio e a opção
 * "Todas" são "sem filtro". Por ficar no endereço, a ajuda pede para não escrever nome de pessoa.
 *
 * A `key` faz os campos acompanharem o endereço quando a lista muda sem a página recarregar, como em "Ver
 * todas as notícias": o React só lê o valor de partida uma vez.
 */
import { Botao } from '@/componentes/ui/Botao'
import { Campo } from '@/componentes/ui/Campo'
import { Selecao } from '@/componentes/ui/Selecao'
import {
  CONTEUDO_DAS_NOTICIAS,
  ROTULO_DA_SITUACAO,
  TEXTOS_DA_BUSCA,
  TEXTOS_DA_LISTA,
} from '../conteudo'
import { TAMANHO_DA_BUSCA } from '../regras'
import type { FiltroDaLista } from '../tipos'
import estilos from './BuscaDeNoticias.module.css'

const SITUACOES = Object.entries(ROTULO_DA_SITUACAO).map(([valor, rotulo]) => ({ valor, rotulo }))

type PropsDaBusca = {
  /** O que a lista está mostrando, para continuar nos campos. */
  filtro: FiltroDaLista
  /** O endereço da lista, sem busca. */
  endereco: string
}

export function BuscaDeNoticias({ filtro: { busca, situacao }, endereco }: PropsDaBusca) {
  return (
    <form
      key={`${situacao} ${busca}`}
      role="search"
      method="get"
      action={endereco}
      className={estilos.busca}
    >
      <Campo
        rotulo={TEXTOS_DA_BUSCA.rotulo}
        nome="busca"
        valorInicial={busca}
        placeholder={TEXTOS_DA_BUSCA.exemplo}
        ajuda={TEXTOS_DA_BUSCA.ajuda}
        tamanhoMaximo={TAMANHO_DA_BUSCA}
      />
      <Selecao
        rotulo={TEXTOS_DA_LISTA.colunas.situacao}
        nome="situacao"
        opcoes={SITUACOES}
        valorInicial={situacao ?? ''}
        textoSemEscolha={CONTEUDO_DAS_NOTICIAS.filtro.todas}
      />
      <div className={estilos.botao}>
        <Botao type="submit" variante="secundario">
          {TEXTOS_DA_BUSCA.buscar}
        </Botao>
      </div>
    </form>
  )
}
