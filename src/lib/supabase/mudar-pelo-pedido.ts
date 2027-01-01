/*
 * MUDAR A SITUAÇÃO DE UM CONTEÚDO A PARTIR DE UM FORMULÁRIO (changes publicar-noticias, D2, e publicar-eventos, D3), igual
 * nas notícias e nos eventos: publicar, tirar do ar, arquivar e restaurar.
 *
 * NÃO CONFERE QUEM PEDE. Cada ação chama antes a guarda, na primeira instrução dela
 * (tests/barreiras/acoes-e-rotas-com-guarda.test.mjs).
 */
import { refresh } from 'next/cache'
import { redirect } from 'next/navigation'
import { avisoDaMudanca, type AcaoDaSituacao } from '@/lib/utils/acoes-da-situacao'
import { ehIdentificador } from '@/lib/utils/identificador'
import { ladoDestePedido } from '@/lib/utils/lado-do-pedido'
import { pedidoTrazAOrigem } from '@/lib/utils/origem-do-pedido'
import {
  enderecoDaListaComAviso,
  type AvisoDaLista,
  type SecaoDoPainel,
} from '@/lib/utils/painel-publicado'
import { ehVersao } from '@/lib/utils/versao-do-conteudo'
import type { ResultadoDeEscrita } from './ciclo-de-vida'

/** A gravação da seção, em `dados.ts` ou `dados-do-painel.ts`. */
type Mudar = (
  acao: AcaoDaSituacao,
  id: string,
  versao: string
) => Promise<ResultadoDeEscrita<unknown>>

/** Do pedido só saem o identificador e a versão. A ação é de quem chama, e outro campo não é lido. */
async function fazer(
  acao: AcaoDaSituacao,
  formulario: FormData,
  mudar: Mudar
): Promise<AvisoDaLista> {
  if (!(await pedidoTrazAOrigem())) return 'nao-feito'
  const id = formulario.get('id')
  const versao = formulario.get('versao')
  /* Malformados, o pedido não veio da nossa tela, e o banco nem é consultado. */
  if (!ehIdentificador(id) || !ehVersao(versao)) return 'nao-feito'
  return avisoDaMudanca(acao, await mudar(acao, id, versao))
}

/**
 * Faz a mudança e leva à lista inteira da seção, com o aviso, no lado por onde a pessoa chegou.
 *
 * O `refresh` é para quem já está nela, com o mesmo aviso de antes: sem ele, o Next acha que nada mudou e fica com a tela
 * velha. Como no edital (src/features/edital/acoes.ts).
 */
export async function mudarPeloPedido(
  secao: SecaoDoPainel,
  acao: AcaoDaSituacao,
  formulario: FormData,
  mudar: Mudar
): Promise<never> {
  const aviso = await fazer(acao, formulario, mudar)
  const endereco = enderecoDaListaComAviso(await ladoDestePedido(), secao, aviso)
  refresh()
  redirect(endereco)
}
