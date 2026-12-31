/*
 * A lista das notícias no painel (changes painel-de-noticias, D7, e publicar-noticias, D7): o aviso de depois de
 * uma ação, a busca e a tabela. Os estados e o desenho são da ListaComBusca; aqui ficam as colunas e os textos.
 */
import { AvisoDaLista } from '@/componentes/padroes/AvisoDaLista'
import { EtiquetaDaSituacao } from '@/componentes/padroes/EtiquetaDaSituacao'
import { ListaComBusca } from '@/componentes/padroes/ListaComBusca'
import type { ColunasDoPainel } from '@/componentes/padroes/TabelaDoPainel'
import type { FiltroDaLista } from '@/lib/utils/busca-da-lista'
import type { Lado } from '@/lib/utils/lado-do-pedido'
import { enderecosDoPainel, type AvisoDaListaDeNoticias } from '@/lib/utils/painel-publicado'
import {
  AVISOS_DA_LISTA,
  CONTEUDO_DAS_NOTICIAS,
  FORA_DO_AR,
  ROTULO_DA_SITUACAO,
  TEXTOS_DA_BUSCA,
  TEXTOS_DA_LISTA,
} from '../conteudo'
import { ROTULO_DA_CATEGORIA } from '../regras'
import type { ListaDoPainel as Lista, NoticiaDaLista } from '../tipos'
import { AcoesDaNoticia } from './AcoesDaNoticia'
import { AvisoDaFalha } from './AvisoDaFalha'

const { colunas, comLink, semLink, vazia } = TEXTOS_DA_LISTA
const { rotulo, exemplo, buscar, semResultado } = TEXTOS_DA_BUSCA
const { estadosDaLista, filtro: doFiltro } = CONTEUDO_DAS_NOTICIAS

const TEXTOS = {
  busca: { rotulo, exemplo, buscar, situacao: colunas.situacao, todas: doFiltro.todas },
  situacoes: ROTULO_DA_SITUACAO,
  vazia,
  semResultado: { ...semResultado, verTodos: estadosDaLista.acoes.verTodas },
  foraDoAr: FORA_DO_AR,
}

const COLUNAS: ColunasDoPainel<NoticiaDaLista> = [
  { nome: colunas.titulo, valor: ({ titulo }) => titulo },
  {
    nome: colunas.categoria,
    valor: ({ categoria }) => (categoria ? ROTULO_DA_CATEGORIA[categoria] : null),
  },
  { nome: colunas.fonte, valor: ({ fonte }) => fonte },
  {
    nome: colunas.link,
    valor: ({ temLink }) => (temLink ? comLink : semLink),
    /* "Com link" não quebra, mesmo quando nenhuma notícia da lista alarga a coluna com o "Sem link". */
    aparencia: ({ temLink }) => (temLink ? 'numa-linha' : 'destaque'),
  },
  {
    nome: colunas.situacao,
    valor: ({ situacao }) => (
      <EtiquetaDaSituacao situacao={situacao} rotulos={ROTULO_DA_SITUACAO} />
    ),
    aparencia: () => 'numa-linha',
  },
]

type PropsDaLista = {
  lista: Lista
  /** O que foi pedido ao banco, já conferido por `filtroDaLista`. */
  filtro: FiltroDaLista
  lado: Lado
  /** O aviso que o endereço pediu, já conferido, e a chave desta resposta do servidor. */
  aviso: { readonly nome: AvisoDaListaDeNoticias; readonly chave: string } | null
}

export function ListaDoPainel({ lista, filtro, lado, aviso }: PropsDaLista) {
  return (
    <AvisoDaFalha
      outroAviso={
        aviso ? (
          <AvisoDaLista chave={aviso.chave}>{AVISOS_DA_LISTA[aviso.nome]}</AvisoDaLista>
        ) : null
      }
    >
      <ListaComBusca
        lista={lista}
        filtro={filtro}
        endereco={enderecosDoPainel(lado).noticias}
        textos={TEXTOS}
        colunas={COLUNAS}
        acoes={(noticia) => <AcoesDaNoticia noticia={noticia} lado={lado} />}
      />
    </AvisoDaFalha>
  )
}
