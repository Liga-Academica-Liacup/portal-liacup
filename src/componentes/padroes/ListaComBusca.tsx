/*
 * O QUE É
 * O que uma tela de lista do painel mostra embaixo do título (changes painel-de-noticias, D7, publicar-noticias,
 * D7, e painel-de-eventos, D2): a busca e a tabela, ou o que ocupa o lugar dela. "Carregando" não existe aqui: a
 * página só responde depois da guarda e do banco, e quem espera vê o sinal no link em que tocou.
 *
 *   vazia         não há nenhum item no banco, nem o que buscar. O botão de criar está no alto da tela
 *   sem resultado nenhum bate com a busca e o filtro. Oferece ver todos
 *   indisponível  o banco não respondeu. Nunca diz que não há nada
 *
 * QUANDO USAR
 * Na lista de cada seção do painel. Os textos, as colunas e as ações são de quem usa. O aviso de depois de uma
 * ação vem antes, por fora: AvisoDaLista.
 */
import Link from 'next/link'
import type { ReactNode } from 'react'
import { aparenciaDeBotao } from '@/componentes/ui/aparencia-de-botao'
import { enderecoDaBusca, estaFiltrando, type FiltroDaLista } from '@/lib/utils/busca-da-lista'
import { BuscaDoPainel, type TextosDaBusca } from './BuscaDoPainel'
import estilos from './CaixaDaLista.module.css'
import { EstadoDaLista } from './EstadoDaLista'
import type { RotulosDaSituacao } from './EtiquetaDaSituacao'
import { ForaDoAr, type TextosDoForaDoAr } from './ForaDoAr'
import { TabelaDoPainel, type ColunasDoPainel } from './TabelaDoPainel'

export type TextosDaListaComBusca = {
  readonly busca: TextosDaBusca
  /** O nome de cada situação, no filtro. */
  readonly situacoes: RotulosDaSituacao
  readonly vazia: string
  readonly semResultado: {
    readonly titulo: string
    readonly texto: string
    /** O link para a lista inteira. */
    readonly verTodos: string
  }
  readonly foraDoAr: TextosDoForaDoAr
}

type PropsDaLista<Item> = {
  lista:
    | {
        readonly situacao: 'disponivel'
        readonly itens: readonly Item[]
        /** Quantos existem no banco e batem com o filtro. */
        readonly total: number
      }
    | { readonly situacao: 'indisponivel' }
  /** O que foi pedido ao banco, já conferido por `filtroDaLista`. */
  filtro: FiltroDaLista
  /** O endereço da lista, sem busca. */
  endereco: string
  textos: TextosDaListaComBusca
  colunas: ColunasDoPainel<Item>
  /** As ações de cada linha: um AcoesDaLinha. */
  acoes: (item: Item) => ReactNode
}

export function ListaComBusca<Item extends { readonly id: string }>(props: PropsDaLista<Item>) {
  const { lista, filtro, endereco, textos } = props
  const vazia = lista.situacao === 'disponivel' && lista.total === 0 && !estaFiltrando(filtro)
  return (
    <>
      {vazia ? null : (
        <BuscaDoPainel
          filtro={filtro}
          endereco={endereco}
          textos={textos.busca}
          rotulosDaSituacao={textos.situacoes}
        />
      )}
      <Conteudo {...props} />
    </>
  )
}

function Conteudo<Item extends { readonly id: string }>(props: PropsDaLista<Item>) {
  const { lista, filtro, endereco, textos, colunas, acoes } = props
  if (lista.situacao === 'indisponivel')
    return <ForaDoAr endereco={enderecoDaBusca(endereco, filtro)} textos={textos.foraDoAr} />
  if (lista.itens.length > 0)
    return (
      <div className={estilos.caixa}>
        <TabelaDoPainel itens={lista.itens} colunas={colunas} acoes={acoes} />
      </div>
    )
  const filtrando = estaFiltrando(filtro)
  const classes = [estilos.caixa, estilos.comEstado, filtrando && estilos.semResultado]
  return (
    <div className={classes.filter(Boolean).join(' ')}>
      {filtrando ? (
        <EstadoDaLista
          variante="sem-resultado"
          titulo={textos.semResultado.titulo}
          texto={textos.semResultado.texto}
          acoes={
            <Link href={endereco} prefetch={false} className={aparenciaDeBotao('secundario')}>
              {textos.semResultado.verTodos}
            </Link>
          }
        />
      ) : (
        <EstadoDaLista variante="vazio" titulo={textos.vazia} />
      )}
    </div>
  )
}
