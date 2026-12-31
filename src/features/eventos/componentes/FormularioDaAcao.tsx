'use client'

/*
 * O botão que publica, tira do ar, arquiva ou restaura um evento (change publicar-eventos, D3 e D7): o
 * FormularioDaSituacao com a ação de servidor e o rótulo de cada uma.
 */
import { FormularioDaSituacao } from '@/componentes/padroes/FormularioDaSituacao'
import type { AcaoDaSituacao } from '@/lib/utils/acoes-da-situacao'
import {
  arquivarEvento,
  publicarEvento,
  restaurarEvento,
  tirarEventoDoAr,
} from '../acoes-da-situacao'
import { ROTULO_DA_ACAO } from '../conteudo'

const ACOES: Readonly<Record<AcaoDaSituacao, (formulario: FormData) => Promise<void>>> = {
  publicar: publicarEvento,
  'tirar-do-ar': tirarEventoDoAr,
  arquivar: arquivarEvento,
  restaurar: restaurarEvento,
}

type PropsDoFormulario = {
  acao: AcaoDaSituacao
  /** `titulo` é o que o ícone fala: na lista, com a data e a hora. */
  evento: { readonly id: string; readonly titulo: string; readonly versao: string }
  /** `icone`, na lista; `botao`, na confirmação. */
  forma: 'icone' | 'botao'
}

export function FormularioDaAcao({ acao, evento, forma }: PropsDoFormulario) {
  return (
    <FormularioDaSituacao
      acao={acao}
      rotulo={ROTULO_DA_ACAO[acao]}
      aoEnviar={ACOES[acao]}
      item={evento}
      forma={forma}
    />
  )
}
