/*
 * O QUE CADA PÁGINA DIZ EM CADA ESTADO DAS INSCRIÇÕES (change estado-das-inscricoes, D6 e D9), sem React. As duas faixas do
 * site, a amostra da confirmação de publicar e os cartões do painel leem daqui, e por isso não se contradizem.
 *
 * ESTADO NOVO SEM TRATAMENTO não compila: o `estadoSemTratamento` só aceita o que não pode existir.
 */
import { formatarDataBrasileira } from '@/lib/utils/formatar-data'
import { CONTEUDO_DO_PROCESSO_SELETIVO, TEXTOS_DAS_INSCRICOES } from './conteudo'
import {
  datasDasEtapas,
  fimNoSelo,
  fimPorExtenso,
  INSCRICOES_FECHADAS,
} from './regras-das-inscricoes'
import type {
  ConteudoDoProcessoSeletivo,
  DatasDoCronograma,
  EtapaNaTela,
  SituacaoDasInscricoes,
  TextoComLink,
} from './tipos'

const { naPagina, naInicial, abrem, terminaram } = TEXTOS_DAS_INSCRICOES

function estadoSemTratamento(inscricoes: never): never {
  throw new Error(`estado das inscrições sem tratamento: ${JSON.stringify(inscricoes)}`)
}

/** Fechadas para quem visita, com ou sem datas à vista: o selo de sempre e o aviso de cada caso. */
function fechadas(
  inscricoes: Extract<SituacaoDasInscricoes, { estado: 'fechado' | 'marcado' | 'encerrado' }>
) {
  if (inscricoes.estado === 'fechado') return { selo: inscricoes.selo, aviso: inscricoes.aviso }
  const { inicio, fim } = inscricoes.datas
  const aviso =
    inscricoes.estado === 'marcado'
      ? abrem(formatarDataBrasileira(inicio))
      : terminaram(formatarDataBrasileira(fim))
  return { selo: INSCRICOES_FECHADAS.selo, aviso }
}

/** Com `formulario`, a faixa mostra "Fazer inscrição" no lugar do aviso. Sem selo, não se sabe o estado. */
type NaFaixaDaPagina =
  | { readonly selo: string | null; readonly aviso: TextoComLink }
  | { readonly selo: string; readonly formulario: string }

/** A faixa do topo de /processo-seletivo. */
export function textosDaPagina(inscricoes: SituacaoDasInscricoes): NaFaixaDaPagina {
  switch (inscricoes.estado) {
    case 'fechado':
    case 'marcado':
    case 'encerrado':
      return fechadas(inscricoes)
    case 'aberto':
      return {
        selo: naPagina.seloAberto(fimNoSelo(inscricoes.datas)),
        formulario: inscricoes.formulario,
      }
    case 'indisponivel':
      return { selo: null, aviso: naPagina.semSaber }
    default:
      return estadoSemTratamento(inscricoes)
  }
}

/** A faixa da página inicial. Com o banco fora, ela não afirma nada: quem explica é a página. */
export function textosDaInicial(inscricoes: SituacaoDasInscricoes): {
  readonly selo: string | null
  readonly aviso: TextoComLink | string
} {
  switch (inscricoes.estado) {
    case 'fechado':
    case 'marcado':
    case 'encerrado':
      return fechadas(inscricoes)
    case 'aberto':
      return {
        selo: naInicial.seloAberto,
        aviso: naInicial.aberto(fimPorExtenso(inscricoes.datas)),
      }
    case 'indisponivel':
      return { selo: null, aviso: naInicial.semSaber }
    default:
      return estadoSemTratamento(inscricoes)
  }
}

const { etapas, secoes } = CONTEUDO_DO_PROCESSO_SELETIVO

/** As etapas com a data de cada uma que tem. */
const comDatas = (datas: DatasDoCronograma): readonly EtapaNaTela[] => {
  const escritas = datasDasEtapas(datas)
  return etapas.map((etapa) => (etapa.marco ? { ...etapa, data: escritas[etapa.marco] } : etapa))
}

/** "Como funciona": as cinco etapas, com as datas enquanto há cronograma à vista, e o título certo. */
export const etapasDaPagina = (
  inscricoes: SituacaoDasInscricoes
): {
  readonly titulo: ConteudoDoProcessoSeletivo['secoes']['etapas']
  readonly etapas: readonly EtapaNaTela[]
} =>
  'datas' in inscricoes
    ? { titulo: secoes.etapasComDatas, etapas: comDatas(inscricoes.datas) }
    : { titulo: secoes.etapas, etapas }

/** Só as três que levam data, para o painel e para a amostra. */
export const etapasDoCronograma = (datas: DatasDoCronograma) => ({
  titulo: secoes.etapasComDatas,
  etapas: comDatas(datas).filter(({ marco }) => marco !== undefined),
})
