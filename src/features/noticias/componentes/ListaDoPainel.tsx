/*
 * O que a tela de Notícias do painel mostra embaixo do título (change painel-de-noticias, D7): o aviso de
 * depois de salvar e a lista, ou o que ocupa o lugar dela. "Carregando" não existe aqui: a página só
 * responde depois da guarda e do banco, e quem espera vê o sinal no link em que tocou.
 *
 *   vazia         não há nenhuma no banco. "Nova notícia" está no alto da tela
 *   indisponível  o banco não respondeu. Nunca diz que não há notícias
 */
import { AvisarUmaVez } from '@/componentes/padroes/AvisarUmaVez'
import { EstadoDaLista } from '@/componentes/padroes/EstadoDaLista'
import { Aviso } from '@/componentes/ui/Aviso'
import type { Lado } from '@/lib/utils/lado-do-pedido'
import { enderecosDoPainel, type AvisoDaListaDeNoticias } from '@/lib/utils/painel-publicado'
import { AVISOS_DA_LISTA, TEXTOS_DA_LISTA } from '../conteudo'
import type { ListaDoPainel as Lista } from '../tipos'
import estilos from './ListaDoPainel.module.css'
import { NoticiaForaDoAr } from './NoticiaForaDoAr'
import { TabelaDeNoticias } from './TabelaDeNoticias'

type PropsDaLista = {
  lista: Lista
  lado: Lado
  /** O aviso que o endereço pediu, já conferido, e a chave desta resposta do servidor. */
  aviso: { readonly nome: AvisoDaListaDeNoticias; readonly chave: string } | null
}

export function ListaDoPainel({ lista, lado, aviso }: PropsDaLista) {
  return (
    <>
      {aviso ? (
        <AvisarUmaVez chave={aviso.chave}>
          <div className={estilos.aviso}>
            <Aviso>{AVISOS_DA_LISTA[aviso.nome]}</Aviso>
          </div>
        </AvisarUmaVez>
      ) : null}
      <Conteudo lista={lista} lado={lado} />
    </>
  )
}

function Conteudo({ lista, lado }: Pick<PropsDaLista, 'lista' | 'lado'>) {
  if (lista.situacao === 'indisponivel')
    return <NoticiaForaDoAr endereco={enderecosDoPainel(lado).noticias} />
  if (lista.itens.length === 0)
    return (
      <div className={`${estilos.caixa} ${estilos.comEstado}`}>
        <EstadoDaLista variante="vazio" titulo={TEXTOS_DA_LISTA.vazia} />
      </div>
    )
  return (
    <div className={estilos.caixa}>
      <TabelaDeNoticias itens={lista.itens} lado={lado} />
    </div>
  )
}
