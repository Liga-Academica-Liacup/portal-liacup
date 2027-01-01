/*
 * O ESTADO DAS INSCRIÇÕES É UMA CONTA (change estado-das-inscricoes, D2 e D6), feita a cada visita com as datas publicadas e
 * a hora de Brasília. Ninguém liga nem desliga "aberta". Sem banco e sem React.
 */
import { agoraEmBrasilia } from '@/lib/utils/agora-em-brasilia'
import { formatarDataBrasileira } from '@/lib/utils/formatar-data'
import { hojeEmBrasilia } from '@/lib/utils/hoje-em-brasilia'
import { CONTEUDO_DO_PROCESSO_SELETIVO } from './conteudo'
import type {
  Cronograma,
  DatasDoCronograma,
  MarcoDoCronograma,
  SituacaoDasInscricoes,
} from './tipos'

/** Nada publicado, processo terminado ou painel desligado: a página de sempre. */
export const INSCRICOES_FECHADAS = CONTEUDO_DO_PROCESSO_SELETIVO.inscricoes

/** Diz se o dia do resultado ficou para trás. No próprio dia, ainda não. */
export const resultadoJaPassou = ({ resultado }: Pick<Cronograma, 'resultado'>, agora: Date) =>
  hojeEmBrasilia(agora) > resultado

/**
 * O estado de um cronograma na hora dada. Serve ao que está no site e, na confirmação de publicar, ao rascunho. O link do
 * formulário só sai no estado `aberto`.
 */
export function situacaoDasInscricoes(
  cronograma: Cronograma | null,
  agora: Date
): Exclude<SituacaoDasInscricoes, { estado: 'indisponivel' }> {
  if (!cronograma || resultadoJaPassou(cronograma, agora)) return INSCRICOES_FECHADAS
  const { formulario, ...datas } = cronograma
  const momento = agoraEmBrasilia(agora)
  if (momento < `${datas.inicio}T00:00`) return { estado: 'marcado', datas }
  /* No minuto do fim ainda vale: "até 23h59" vai até o fim desse minuto. */
  if (momento <= `${datas.fim}T${datas.fim_hora}`) return { estado: 'aberto', datas, formulario }
  return { estado: 'encerrado', datas }
}

const semAno = (data: string) => formatarDataBrasileira(data).slice(0, 5)

/** `23:59` como a tela escreve: `23h59`. */
export const horaParaMostrar = (hora: string) => hora.replace(':', 'h')

/** A data que vai antes do nome de cada etapa. Com dois anos no processo, todas levam o ano. */
export function datasDasEtapas(datas: DatasDoCronograma): Record<MarcoDoCronograma, string> {
  const umAnoSo = datas.inicio.slice(0, 4) === datas.resultado.slice(0, 4)
  const dia = umAnoSo ? semAno : formatarDataBrasileira
  const periodo = (de: string, ate: string) => (de === ate ? dia(de) : `${dia(de)} a ${dia(ate)}`)
  return {
    inscricoes: `${periodo(datas.inicio, datas.fim)}, até ${horaParaMostrar(datas.fim_hora)}`,
    entrevistas: periodo(datas.entrevistas_inicio, datas.entrevistas_fim),
    resultado: dia(datas.resultado),
  }
}

type FimDasInscricoes = Pick<DatasDoCronograma, 'fim' | 'fim_hora'>

/* Só o dia enganaria quem chega depois da hora. */
const comAHora = (dia: string, antes: string, { fim_hora }: FimDasInscricoes) =>
  fim_hora === '23:59' ? dia : `${dia}, ${antes}${horaParaMostrar(fim_hora)}`

/** O último dia, para o selo da página: `28/08`, ou `28/08, 18h00` se a hora não for 23h59. */
export const fimNoSelo = (datas: FimDasInscricoes) => comAHora(semAno(datas.fim), '', datas)

/** O mesmo, para a frase da inicial: `28 de agosto`, ou `28 de agosto, às 18h00`. */
export const fimPorExtenso = (datas: FimDasInscricoes) =>
  comAHora(
    new Date(`${datas.fim}T00:00:00Z`).toLocaleDateString('pt-BR', {
      timeZone: 'UTC',
      day: 'numeric',
      month: 'long',
    }),
    'às ',
    datas
  )
