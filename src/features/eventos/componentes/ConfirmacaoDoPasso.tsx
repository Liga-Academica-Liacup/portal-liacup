/*
 * O que se lê antes de publicar, tirar do ar ou arquivar um evento (change publicar-eventos, D4): o QuadroDaConfirmacao
 * com as frases, o cartão e o botão dos eventos.
 *
 * O CARTÃO É O DO SITE, com os dados da leitura pública, na aba em que o evento está agora. No que já passou, a de publicar
 * diz que ele aparece em "Anteriores" e, se há link de inscrição gravado, que o link não aparece lá.
 *
 * A versão que o botão leva é a desta leitura: se alguém mudar o evento com a tela aberta, nada acontece, e a lista diz isso.
 */
import { QuadroDaConfirmacao } from '@/componentes/padroes/QuadroDaConfirmacao'
import type { PassoComConfirmacao } from '@/lib/utils/painel-publicado'
import {
  AVISOS_DA_LISTA,
  EFEITO_DO_PASSO,
  PASSO_QUE_NAO_VALE,
  PUBLICAR_O_QUE_JA_PASSOU,
  ROTULO_DA_SITUACAO,
  TEXTOS_DA_CONFIRMACAO,
  TEXTOS_DO_FORMULARIO,
} from '../conteudo'
import type { LeituraDoEvento } from '../tipos'
import { CartaoDoEvento } from './CartaoDoEvento'
import { FormularioDaAcao } from './FormularioDaAcao'

const TEXTOS = {
  naoVale: PASSO_QUE_NAO_VALE,
  situacoes: ROTULO_DA_SITUACAO,
  cancelar: TEXTOS_DO_FORMULARIO.cancelar,
  voltarALista: TEXTOS_DO_FORMULARIO.voltarALista,
  semConfirmacao: AVISOS_DA_LISTA['sem-confirmacao'],
}

type EventoLido = Extract<LeituraDoEvento, { situacao: 'encontrado' }>

type PropsDaConfirmacao = {
  passo: PassoComConfirmacao
  leitura: EventoLido
  /** O endereço da lista. */
  enderecoDaLista: string
}

/** Vazio quando o passo não vale para a situação de agora. */
function efeitosDe(passo: PassoComConfirmacao, { evento, cartao, lado }: EventoLido): string[] {
  const efeito = EFEITO_DO_PASSO[passo][evento.situacao]
  if (!efeito) return []
  if (passo !== 'publicar' || lado === 'proximos') return [efeito]
  const { ondeAparece, semInscricao } = PUBLICAR_O_QUE_JA_PASSOU
  return [efeito, ondeAparece, ...(cartao.inscricaoUrl ? [semInscricao] : [])]
}

export function ConfirmacaoDoPasso({ passo, leitura, enderecoDaLista }: PropsDaConfirmacao) {
  const { evento, cartao, lado } = leitura
  const { id, versao, situacao } = evento
  const { titulo } = evento.valores

  return (
    <QuadroDaConfirmacao
      titulo={titulo}
      situacao={situacao}
      efeitos={efeitosDe(passo, leitura)}
      textos={{ ...TEXTOS, voceVai: TEXTOS_DA_CONFIRMACAO[passo].voceVai }}
      enderecoDaLista={enderecoDaLista}
      largura="do-cartao-largo"
      cartao={<CartaoDoEvento evento={cartao} lado={lado} />}
      botao={<FormularioDaAcao acao={passo} evento={{ id, titulo, versao }} forma="botao" />}
    />
  )
}
