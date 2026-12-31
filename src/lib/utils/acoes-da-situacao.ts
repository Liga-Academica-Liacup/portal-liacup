/*
 * AS QUATRO AÇÕES QUE MUDAM A SITUAÇÃO DE UM CONTEÚDO, iguais nas notícias e nos eventos (change publicar-eventos, D7). O
 * que cada uma confere e grava está em `lib/supabase/ciclo-de-vida.ts`; as frases, no gênero de cada seção, no
 * `conteudo.ts` dela. Serve também ao navegador.
 */
import type { AvisoDaLista } from './painel-publicado'

export const ACOES_DA_SITUACAO = ['publicar', 'tirar-do-ar', 'arquivar', 'restaurar'] as const

export type AcaoDaSituacao = (typeof ACOES_DA_SITUACAO)[number]

/** O que a gravação respondeu, só no que o aviso usa. */
type RespostaDaGravacao =
  | { readonly ok: true }
  | {
      readonly ok: false
      readonly motivo: 'conflito' | 'recusada' | 'invalida' | 'indisponivel'
    }

const AVISO_DE_FEITO = {
  publicar: 'publicada',
  'tirar-do-ar': 'fora-do-ar',
  arquivar: 'arquivada',
  restaurar: 'restaurada',
} as const satisfies Record<AcaoDaSituacao, AvisoDaLista>

/**
 * O aviso de depois de uma das quatro ações (change publicar-noticias, D2 e D6). Sem resposta do banco, a mudança pode ter
 * acontecido, e o aviso não diz que não aconteceu.
 */
export function avisoDaMudanca(acao: AcaoDaSituacao, resultado: RespostaDaGravacao): AvisoDaLista {
  if (resultado.ok) return AVISO_DE_FEITO[acao]
  if (resultado.motivo === 'indisponivel') return 'sem-confirmacao'
  return resultado.motivo === 'conflito' ? 'mudou-antes' : 'nao-feito'
}
