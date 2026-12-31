/*
 * A lista dos eventos no painel (change painel-de-eventos, D5): o aviso de depois de salvar, a busca e a tabela. Os
 * estados e o desenho são da ListaComBusca; aqui ficam as colunas, os textos e a ação de cada linha.
 *
 * O NOME DE CADA ÍCONE leva também a data e a hora: a liga repete o mesmo encontro com o mesmo título, e só com ele
 * dois links da página teriam o mesmo nome e iriam a lugares diferentes.
 */
import { AcaoDaLinha } from '@/componentes/padroes/AcaoDaLinha'
import { AcoesDaLinha } from '@/componentes/padroes/AcoesDaLinha'
import { AvisoDaLista } from '@/componentes/padroes/AvisoDaLista'
import { EtiquetaDaSituacao } from '@/componentes/padroes/EtiquetaDaSituacao'
import { ListaComBusca } from '@/componentes/padroes/ListaComBusca'
import type { ColunasDoPainel } from '@/componentes/padroes/TabelaDoPainel'
import type { FiltroDaLista } from '@/lib/utils/busca-da-lista'
import type { Lado } from '@/lib/utils/lado-do-pedido'
import { enderecoDaEdicao, enderecosDaSecao, type AvisoDaSecao } from '@/lib/utils/painel-publicado'
import {
  AVISOS_DA_LISTA,
  FORA_DO_AR,
  ROTULO_DA_SITUACAO,
  TEXTOS_DA_BUSCA,
  TEXTOS_DA_LISTA,
} from '../conteudo'
import type { EventoDaLista, ListaDoPainel as Lista } from '../tipos'
import { DataNaLista } from './DataNaLista'

const { colunas, lados, vazia, semResultado, verTodos, abrir, editar } = TEXTOS_DA_LISTA

const TEXTOS = {
  busca: TEXTOS_DA_BUSCA,
  situacoes: ROTULO_DA_SITUACAO,
  vazia,
  semResultado: { ...semResultado, verTodos },
  foraDoAr: FORA_DO_AR,
}

const COLUNAS: ColunasDoPainel<EventoDaLista> = [
  { nome: colunas.titulo, valor: ({ titulo }) => titulo },
  { nome: colunas.quando, valor: ({ lado }) => lados[lado], aparencia: () => 'numa-linha' },
  {
    nome: colunas.data,
    valor: ({ quando }) => (quando ? <DataNaLista quando={quando} /> : null),
    aparencia: () => 'numa-linha',
  },
  { nome: colunas.local, valor: ({ local }) => local },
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
  aviso: { readonly nome: AvisoDaSecao<'eventos'>; readonly chave: string } | null
}

export function ListaDoPainel({ lista, filtro, lado, aviso }: PropsDaLista) {
  return (
    <>
      {aviso ? (
        <AvisoDaLista chave={aviso.chave}>{AVISOS_DA_LISTA[aviso.nome]}</AvisoDaLista>
      ) : null}
      <ListaComBusca
        lista={lista}
        filtro={filtro}
        endereco={enderecosDaSecao(lado, 'eventos').lista}
        textos={TEXTOS}
        colunas={COLUNAS}
        acoes={(evento) => <AcaoDoEvento evento={evento} lado={lado} />}
      />
    </>
  )
}

function AcaoDoEvento({ evento, lado }: { evento: EventoDaLista; lado: Lado }) {
  const { id, titulo, quando, situacao } = evento
  const soSeLe = situacao === 'arquivada'
  const data = quando && [quando.porExtenso, quando.hora].filter(Boolean).join(', ')
  return (
    <AcoesDaLinha>
      <AcaoDaLinha
        icone={soSeLe ? 'olho' : 'lapis'}
        rotulo={soSeLe ? abrir : editar}
        titulo={data ? `${titulo}, ${data}` : titulo}
        endereco={enderecoDaEdicao(lado, 'eventos', id)}
      />
    </AcoesDaLinha>
  )
}
