/*
 * O que a tela de Notícias do painel mostra embaixo do título (changes painel-de-noticias, D7, e
 * publicar-noticias, D7): o aviso de depois de uma ação, a busca e a lista, ou o que ocupa o lugar dela.
 * "Carregando" não existe aqui: a página só responde depois da guarda e do banco, e quem espera vê o sinal no
 * link em que tocou.
 *
 *   vazia         não há nenhuma no banco, nem o que buscar. "Nova notícia" está no alto da tela
 *   sem resultado nenhuma bate com a busca e o filtro. Oferece ver todas
 *   indisponível  o banco não respondeu. Nunca diz que não há notícias
 */
import Link from 'next/link'
import { AvisarUmaVez } from '@/componentes/padroes/AvisarUmaVez'
import { EstadoDaLista } from '@/componentes/padroes/EstadoDaLista'
import { aparenciaDeBotao } from '@/componentes/ui/aparencia-de-botao'
import { Aviso } from '@/componentes/ui/Aviso'
import type { Lado } from '@/lib/utils/lado-do-pedido'
import { enderecosDoPainel, type AvisoDaListaDeNoticias } from '@/lib/utils/painel-publicado'
import {
  AVISOS_DA_LISTA,
  CONTEUDO_DAS_NOTICIAS,
  TEXTOS_DA_BUSCA,
  TEXTOS_DA_LISTA,
} from '../conteudo'
import { enderecoDaBusca } from '../endereco-da-busca'
import { estaFiltrando } from '../regras'
import type { FiltroDaLista, ListaDoPainel as Lista } from '../tipos'
import { AvisoDaFalha } from './AvisoDaFalha'
import { BuscaDeNoticias } from './BuscaDeNoticias'
import estilos from './ListaDoPainel.module.css'
import { NoticiaForaDoAr } from './NoticiaForaDoAr'
import { TabelaDeNoticias } from './TabelaDeNoticias'

type PropsDaLista = {
  lista: Lista
  /** O que foi pedido ao banco, já conferido por `filtroDaLista`. */
  filtro: FiltroDaLista
  lado: Lado
  /** O aviso que o endereço pediu, já conferido, e a chave desta resposta do servidor. */
  aviso: { readonly nome: AvisoDaListaDeNoticias; readonly chave: string } | null
}

export function ListaDoPainel({ lista, filtro, lado, aviso }: PropsDaLista) {
  const endereco = enderecosDoPainel(lado).noticias
  const vazia = lista.situacao === 'disponivel' && lista.total === 0 && !estaFiltrando(filtro)
  return (
    <AvisoDaFalha
      outroAviso={
        aviso ? (
          /* A `key` é porque restaurar volta a esta mesma tela, que não se monta de novo: sem ela, duas
             seguidas teriam um aviso só, e o leitor de tela não ouviria o segundo. */
          <AvisarUmaVez key={aviso.chave} chave={aviso.chave}>
            <div className={estilos.aviso}>
              <Aviso>{AVISOS_DA_LISTA[aviso.nome]}</Aviso>
            </div>
          </AvisarUmaVez>
        ) : null
      }
    >
      {vazia ? null : <BuscaDeNoticias filtro={filtro} endereco={endereco} />}
      <Conteudo lista={lista} filtro={filtro} lado={lado} />
    </AvisoDaFalha>
  )
}

function Conteudo({ lista, filtro, lado }: Omit<PropsDaLista, 'aviso'>) {
  const endereco = enderecosDoPainel(lado).noticias
  if (lista.situacao === 'indisponivel')
    return <NoticiaForaDoAr endereco={enderecoDaBusca(endereco, filtro)} />
  if (lista.itens.length > 0)
    return (
      <div className={estilos.caixa}>
        <TabelaDeNoticias itens={lista.itens} lado={lado} />
      </div>
    )
  const filtrando = estaFiltrando(filtro)
  const classes = [estilos.caixa, estilos.comEstado, filtrando && estilos.semResultado]
  return (
    <div className={classes.filter(Boolean).join(' ')}>
      {filtrando ? (
        <EstadoDaLista
          variante="sem-resultado"
          {...TEXTOS_DA_BUSCA.semResultado}
          acoes={
            <Link href={endereco} prefetch={false} className={aparenciaDeBotao('secundario')}>
              {CONTEUDO_DAS_NOTICIAS.estadosDaLista.acoes.verTodas}
            </Link>
          }
        />
      ) : (
        <EstadoDaLista variante="vazio" titulo={TEXTOS_DA_LISTA.vazia} />
      )}
    </div>
  )
}
