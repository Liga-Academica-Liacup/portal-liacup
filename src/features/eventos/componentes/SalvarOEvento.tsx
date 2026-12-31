/*
 * O cartão de salvar do evento (change painel-de-eventos, D6): os textos e os endereços. O resto é do CartaoDeSalvar. Só
 * há "Salvar" e "Cancelar": publicar vem com a change publicar-eventos.
 */
import { CartaoDeSalvar } from '@/componentes/padroes/CartaoDeSalvar'
import { useLadoDoPainel } from '@/lib/utils/LadoDoPainel'
import { enderecoDaEdicao, enderecosDaSecao } from '@/lib/utils/painel-publicado'
import type { SituacaoDoConteudo } from '@/lib/utils/situacao-do-conteudo'
import {
  AVISOS_DO_FORMULARIO,
  CONTEUDO_DOS_EVENTOS,
  EXPLICACAO_DA_SITUACAO,
  TEXTOS_DO_FORMULARIO,
} from '../conteudo'
import type { AvisoDoFormulario } from '../tipos'

const { criando, editando, salvar, salvando, cancelar, abrirVersaoSalva } = TEXTOS_DO_FORMULARIO

const TEXTOS = {
  salvar,
  salvando,
  cancelar,
  abrirVersaoSalva,
  abreEmNovaAba: CONTEUDO_DOS_EVENTOS.abreEmNovaAba,
  avisos: AVISOS_DO_FORMULARIO,
}

type PropsDoSalvar = {
  aviso: AvisoDoFormulario | null
  estaSalvando: boolean
  /** O evento que se edita. Sem ele, é um novo. Sem a situação lida, o cartão não diz nenhuma. */
  evento: { readonly id: string; readonly situacao: SituacaoDoConteudo | null } | undefined
}

export function SalvarOEvento({ aviso, estaSalvando, evento }: PropsDoSalvar) {
  const lado = useLadoDoPainel()
  const situacao = evento ? evento.situacao : 'rascunho'

  return (
    <CartaoDeSalvar
      titulo={evento ? editando : criando}
      explicacoes={situacao ? [EXPLICACAO_DA_SITUACAO[situacao]] : []}
      aviso={aviso}
      salvando={estaSalvando}
      enderecos={{
        lista: enderecosDaSecao(lado, 'eventos').lista,
        edicao: evento ? enderecoDaEdicao(lado, 'eventos', evento.id) : null,
      }}
      textos={TEXTOS}
    />
  )
}
