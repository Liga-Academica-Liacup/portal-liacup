/*
 * O cartão de salvar do evento (changes painel-de-eventos, D6, e publicar-eventos, D3): os textos, os endereços e "Revisar
 * e publicar", que só existe no evento novo e no rascunho, e não publica: salva e abre a confirmação. O resto é do
 * CartaoDeSalvar.
 */
import { CartaoDeSalvar } from '@/componentes/padroes/CartaoDeSalvar'
import { Botao } from '@/componentes/ui/Botao'
import { useLadoDoPainel } from '@/lib/utils/LadoDoPainel'
import {
  DESTINO_DO_FORMULARIO,
  enderecoDaEdicao,
  enderecosDaSecao,
} from '@/lib/utils/painel-publicado'
import type { SituacaoDoConteudo } from '@/lib/utils/situacao-do-conteudo'
import {
  AVISOS_DO_FORMULARIO,
  CONTEUDO_DOS_EVENTOS,
  EXPLICACAO_DA_SITUACAO,
  TEXTOS_DO_FORMULARIO,
} from '../conteudo'
import type { AvisoDoFormulario } from '../tipos'

const {
  criando,
  editando,
  salvar,
  salvando,
  cancelar,
  abrirVersaoSalva,
  revisar,
  explicacaoDeRevisar,
} = TEXTOS_DO_FORMULARIO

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
  const ehRascunho = situacao === 'rascunho'

  return (
    <CartaoDeSalvar
      titulo={evento ? editando : criando}
      explicacoes={[
        ...(situacao ? [EXPLICACAO_DA_SITUACAO[situacao]] : []),
        ...(ehRascunho ? [explicacaoDeRevisar] : []),
      ]}
      aviso={aviso}
      salvando={estaSalvando}
      enderecos={{
        lista: enderecosDaSecao(lado, 'eventos').lista,
        edicao: evento ? enderecoDaEdicao(lado, 'eventos', evento.id) : null,
      }}
      textos={TEXTOS}
    >
      {ehRascunho ? (
        <Botao
          type="submit"
          variante="secundario"
          name={DESTINO_DO_FORMULARIO.campo}
          value={DESTINO_DO_FORMULARIO.revisar}
          aria-disabled={estaSalvando ? true : undefined}
        >
          {revisar}
        </Botao>
      ) : null}
    </CartaoDeSalvar>
  )
}
