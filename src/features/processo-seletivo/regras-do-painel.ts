/*
 * AS INSCRIÇÕES NO PAINEL (change estado-das-inscricoes, D4 e D7), sem banco e sem React: o formulário, os dois passos que
 * pedem confirmação e os avisos. Servem também ao navegador.
 */
import { HORA_SUGERIDA } from './conteudo-do-painel'
import { resultadoJaPassou, situacaoDasInscricoes } from './regras-das-inscricoes'
import { paraCadaCampo } from './regras-do-cronograma'
import type {
  Cronograma,
  EstadoDoCronograma,
  InscricoesNoPainel,
  LeituraDasInscricoes,
  SituacaoDasInscricoes,
} from './tipos'

/** O `name` do campo escondido. Os outros são os de `CAMPOS_DO_CRONOGRAMA`. */
export const CAMPO_DA_VERSAO = 'versao'

type Lugares = Pick<InscricoesNoPainel, 'noSite' | 'rascunho'>

/** O formulário com o rascunho ou, sem ele, com o que foi publicado por último. Sem nada, só a hora vem sugerida. */
export function estadoInicialDoCronograma(
  { noSite, rascunho }: Lugares,
  versao: string
): EstadoDoCronograma {
  const vazio = paraCadaCampo((campo) => (campo === 'fim_hora' ? HORA_SUGERIDA : ''))
  return {
    valores: rascunho ?? noSite ?? vazio,
    versao,
    erros: paraCadaCampo(() => null),
    aviso: null,
  }
}

export type OQueOsCamposMostram = 'rascunho' | 'no-site' | 'terminado' | 'nada'

/** O que a linha acima dos campos diz que eles mostram. */
export function oQueOsCamposMostram(
  { noSite, rascunho }: Lugares,
  agora: Date
): OQueOsCamposMostram {
  if (rascunho) return 'rascunho'
  if (!noSite) return 'nada'
  return resultadoJaPassou(noSite, agora) ? 'terminado' : 'no-site'
}

/** O estado que o site mostra agora, para as telas do painel. Sem leitura, não se sabe. */
export const situacaoNoSite = (
  leitura: LeituraDasInscricoes,
  agora: Date
): SituacaoDasInscricoes =>
  leitura.situacao === 'indisponivel'
    ? { estado: 'indisponivel' }
    : situacaoDasInscricoes(leitura.noSite, agora)

/** Os dois passos que pedem confirmação. Cada um é o fim do endereço da tela dele. */
export const PASSOS_DAS_INSCRICOES = ['publicar', 'tirar-do-ar'] as const
export type PassoDasInscricoes = (typeof PASSOS_DAS_INSCRICOES)[number]

/**
 * O cronograma sobre o qual o passo age, ou `null` se ele não vale agora. A confirmação e a ação usam esta mesma regra.
 * Publicar ainda é recusado quando `resultadoJaPassou`.
 */
export const cronogramaDoPasso = (
  passo: PassoDasInscricoes,
  { noSite, rascunho }: Lugares
): Cronograma | null => (passo === 'publicar' ? rascunho : noSite)

/**
 * Os avisos, pelo nome que vai no endereço (`?aviso=`). O começo é só destes: a tela também tem os do edital, e nenhuma das
 * duas partes lê o da outra. A frase é de `AVISOS_DAS_INSCRICOES`, e nunca vem do endereço.
 */
export const NOMES_DOS_AVISOS = [
  'inscricoes-publicado',
  'inscricoes-fora-do-ar',
  'inscricoes-nao-feito',
  'inscricoes-sem-confirmacao',
  'inscricoes-mudou-antes',
  'inscricoes-nao-vale',
  'inscricoes-resultado-passado',
] as const
export type AvisoDasInscricoes = (typeof NOMES_DOS_AVISOS)[number]

/** O aviso que o endereço da tela pede, se for um dos daqui; senão, nenhum. */
export function avisoDoEndereco(valor: unknown): AvisoDasInscricoes | null {
  return NOMES_DOS_AVISOS.find((nome) => nome === valor) ?? null
}
