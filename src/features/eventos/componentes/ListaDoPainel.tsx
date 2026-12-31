/*
 * A lista dos eventos no painel (changes painel-de-eventos, D5, e publicar-eventos, D7): o aviso de depois de uma ação, a
 * busca e a tabela. Os estados e o desenho são da ListaComBusca; aqui ficam as colunas e os textos.
 */
import { AvisoDaLista } from '@/componentes/padroes/AvisoDaLista'
import { AvisoDoEnvio } from '@/componentes/padroes/AvisoDoEnvio'
import { EtiquetaDaSituacao } from '@/componentes/padroes/EtiquetaDaSituacao'
import { ListaComBusca } from '@/componentes/padroes/ListaComBusca'
import type { ColunasDoPainel } from '@/componentes/padroes/TabelaDoPainel'
import type { FiltroDaLista } from '@/lib/utils/busca-da-lista'
import type { Lado } from '@/lib/utils/lado-do-pedido'
import { enderecosDaSecao, type AvisoDaSecao } from '@/lib/utils/painel-publicado'
import {
  AVISOS_DA_LISTA,
  FORA_DO_AR,
  ROTULO_DA_SITUACAO,
  TEXTOS_DA_BUSCA,
  TEXTOS_DA_LISTA,
} from '../conteudo'
import type { EventoDaLista, ListaDoPainel as Lista } from '../tipos'
import { AcoesDoEvento } from './AcoesDoEvento'
import { DataNaLista } from './DataNaLista'

const { colunas, lados, vazia, semResultado, verTodos } = TEXTOS_DA_LISTA

const TEXTOS = {
  busca: TEXTOS_DA_BUSCA,
  situacoes: ROTULO_DA_SITUACAO,
  vazia,
  semResultado: { ...semResultado, verTodos },
  foraDoAr: FORA_DO_AR,
}

/* Mais de 15 letras sem espaço: com 16 das mais largas, a tabela já não cabe em 769 px. */
const PALAVRA_COMPRIDA = /\S{16,}/

const COLUNAS: ColunasDoPainel<EventoDaLista> = [
  { nome: colunas.titulo, valor: ({ titulo }) => titulo },
  { nome: colunas.quando, valor: ({ lado }) => lados[lado], aparencia: () => 'numa-linha' },
  {
    nome: colunas.data,
    valor: ({ quando }) => (quando ? <DataNaLista quando={quando} /> : null),
    aparencia: () => 'numa-linha',
  },
  {
    nome: colunas.local,
    valor: ({ local }) => local,
    aparencia: ({ local }) => (PALAVRA_COMPRIDA.test(local ?? '') ? 'palavra-comprida' : 'comum'),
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
  aviso: { readonly nome: AvisoDaSecao<'eventos'>; readonly chave: string } | null
}

export function ListaDoPainel({ lista, filtro, lado, aviso }: PropsDaLista) {
  return (
    <AvisoDoEnvio
      frase={AVISOS_DA_LISTA['sem-confirmacao']}
      outroAviso={
        aviso ? (
          <AvisoDaLista chave={aviso.chave}>{AVISOS_DA_LISTA[aviso.nome]}</AvisoDaLista>
        ) : null
      }
    >
      <ListaComBusca
        lista={lista}
        filtro={filtro}
        endereco={enderecosDaSecao(lado, 'eventos').lista}
        textos={TEXTOS}
        colunas={COLUNAS}
        acoes={(evento) => <AcoesDoEvento evento={evento} lado={lado} />}
      />
    </AvisoDoEnvio>
  )
}
