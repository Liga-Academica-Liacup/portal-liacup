'use server'

/*
 * PUBLICAR, TIRAR DO AR, ARQUIVAR E RESTAURAR (change publicar-noticias, D2). Qualquer pessoa pode chamar
 * estas ações, por qualquer endereço do painel, sem passar pela tela. Por isso a ordem é sempre a mesma:
 *
 *   1. a guarda, na primeira instrução de cada uma, que interrompe quem não pode;
 *   2. o resto, em `mudarPeloPedido`, igual nas notícias e nos eventos: a origem do pedido, a forma do identificador e
 *      da versão e, só então, o banco, com a sessão da pessoa.
 *
 * DO PEDIDO SÓ SAEM O IDENTIFICADOR E A VERSÃO, dos campos escondidos `id` e `versao`. O que se grava é da
 * função chamada: `publicado` ou `arquivado` no pedido não são lidos.
 *
 * TODAS TERMINAM NA LISTA INTEIRA, com um aviso de uma lista fechada, no sucesso e na falha: não há texto
 * digitado a perder, e a lista mostra a situação de agora. Servem direto ao `action` de um formulário, com
 * e sem JavaScript.
 */
import { exigirPapelDaDiretoria } from '@/lib/supabase/guarda-do-painel'
import { mudarPeloPedido } from '@/lib/supabase/mudar-pelo-pedido'
import { mudarSituacao } from './dados'

/** De rascunho para publicada: ela passa a aparecer no site. */
export async function publicarNoticia(formulario: FormData): Promise<void> {
  await exigirPapelDaDiretoria()
  await mudarPeloPedido('noticias', 'publicar', formulario, mudarSituacao)
}

/** De publicada para rascunho: ela sai do site. */
export async function tirarNoticiaDoAr(formulario: FormData): Promise<void> {
  await exigirPapelDaDiretoria()
  await mudarPeloPedido('noticias', 'tirar-do-ar', formulario, mudarSituacao)
}

/** De rascunho ou publicada para arquivada: ela sai do site, se estava. */
export async function arquivarNoticia(formulario: FormData): Promise<void> {
  await exigirPapelDaDiretoria()
  await mudarPeloPedido('noticias', 'arquivar', formulario, mudarSituacao)
}

/** De arquivada para rascunho, sempre: ela nunca volta sozinha ao site. */
export async function restaurarNoticia(formulario: FormData): Promise<void> {
  await exigirPapelDaDiretoria()
  await mudarPeloPedido('noticias', 'restaurar', formulario, mudarSituacao)
}
