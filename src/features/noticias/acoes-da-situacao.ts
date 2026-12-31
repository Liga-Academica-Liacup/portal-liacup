'use server'

/*
 * PUBLICAR, TIRAR DO AR, ARQUIVAR E RESTAURAR (change publicar-noticias, D2). Qualquer pessoa pode chamar
 * estas ações, por qualquer endereço do painel, sem passar pela tela. Por isso a ordem é sempre a mesma:
 *
 *   1. a guarda, na primeira instrução de cada uma, que interrompe quem não pode;
 *   2. a origem do pedido: sem ela, nada se faz;
 *   3. a forma do identificador e da versão;
 *   4. só então, o banco, com a sessão da pessoa.
 *
 * DO PEDIDO SÓ SAEM O IDENTIFICADOR E A VERSÃO, dos campos escondidos `id` e `versao`. O que se grava é da
 * função chamada: `publicado` ou `arquivado` no pedido não são lidos.
 *
 * TODAS TERMINAM NA LISTA INTEIRA, com um aviso de uma lista fechada, no sucesso e na falha: não há texto
 * digitado a perder, e a lista mostra a situação de agora. Servem direto ao `action` de um formulário, com
 * e sem JavaScript.
 */
import { redirect } from 'next/navigation'
import type { AcaoSobreANoticia } from '@/lib/supabase/ciclo-de-vida'
import { exigirPapelDaDiretoria } from '@/lib/supabase/guarda-do-painel'
import { ehIdentificador } from '@/lib/utils/identificador'
import { ladoDestePedido } from '@/lib/utils/lado-do-pedido'
import { pedidoTrazAOrigem } from '@/lib/utils/origem-do-pedido'
import { enderecoDaListaComAviso, type AvisoDaListaDeNoticias } from '@/lib/utils/painel-publicado'
import { ehVersao } from '@/lib/utils/versao-do-conteudo'
import { mudarSituacao } from './dados'
import { avisoDaMudanca } from './regras'

/** Confere o pedido, faz a mudança e diz o aviso. Chame só depois da guarda. */
async function fazer(
  acao: AcaoSobreANoticia,
  formulario: FormData
): Promise<AvisoDaListaDeNoticias> {
  if (!(await pedidoTrazAOrigem())) return 'nao-feito'
  const id = formulario.get('id')
  const versao = formulario.get('versao')
  /* Malformados, o pedido não veio da nossa tela, e o banco nem é consultado. */
  if (!ehIdentificador(id) || !ehVersao(versao)) return 'nao-feito'
  return avisoDaMudanca(acao, await mudarSituacao(acao, id, versao))
}

/** Leva à lista, no lado por onde a pessoa chegou. */
async function irParaALista(aviso: AvisoDaListaDeNoticias): Promise<never> {
  redirect(enderecoDaListaComAviso(await ladoDestePedido(), 'noticias', aviso))
}

/** De rascunho para publicada: ela passa a aparecer no site. */
export async function publicarNoticia(formulario: FormData): Promise<void> {
  await exigirPapelDaDiretoria()
  await irParaALista(await fazer('publicar', formulario))
}

/** De publicada para rascunho: ela sai do site. */
export async function tirarNoticiaDoAr(formulario: FormData): Promise<void> {
  await exigirPapelDaDiretoria()
  await irParaALista(await fazer('tirar-do-ar', formulario))
}

/** De rascunho ou publicada para arquivada: ela sai do site, se estava. */
export async function arquivarNoticia(formulario: FormData): Promise<void> {
  await exigirPapelDaDiretoria()
  await irParaALista(await fazer('arquivar', formulario))
}

/** De arquivada para rascunho, sempre: ela nunca volta sozinha ao site. */
export async function restaurarNoticia(formulario: FormData): Promise<void> {
  await exigirPapelDaDiretoria()
  await irParaALista(await fazer('restaurar', formulario))
}
