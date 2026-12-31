'use server'

/*
 * PUBLICAR, TIRAR DO AR, ARQUIVAR E RESTAURAR UM EVENTO (change publicar-eventos, D3). Qualquer pessoa pode chamar estas
 * ações, por qualquer endereço do painel, sem passar pela tela. A ordem é a das notícias:
 *
 *   1. a guarda, na primeira instrução de cada uma, que interrompe quem não pode, também com o serviço de contas fora: não
 *      há texto digitado a perder;
 *   2. o resto, em `mudarPeloPedido`: a origem do pedido, a forma do identificador e da versão e, só então, o banco, com a
 *      sessão da pessoa.
 *
 * Do pedido só saem `id` e `versao`. Todas terminam na lista inteira dos eventos, com um aviso de uma lista fechada. Servem
 * direto ao `action` de um formulário, com e sem JavaScript.
 */
import { exigirPapelDaDiretoria } from '@/lib/supabase/guarda-do-painel'
import { mudarPeloPedido } from '@/lib/supabase/mudar-pelo-pedido'
import { mudarSituacao } from './dados-do-painel'

/** De rascunho para publicado: ele passa a aparecer no site, em "Anteriores" se o dia já passou. */
export async function publicarEvento(formulario: FormData): Promise<void> {
  await exigirPapelDaDiretoria()
  await mudarPeloPedido('eventos', 'publicar', formulario, mudarSituacao)
}

/** De publicado para rascunho: ele sai do site. */
export async function tirarEventoDoAr(formulario: FormData): Promise<void> {
  await exigirPapelDaDiretoria()
  await mudarPeloPedido('eventos', 'tirar-do-ar', formulario, mudarSituacao)
}

/** De rascunho ou publicado para arquivado: ele sai do site, se estava. */
export async function arquivarEvento(formulario: FormData): Promise<void> {
  await exigirPapelDaDiretoria()
  await mudarPeloPedido('eventos', 'arquivar', formulario, mudarSituacao)
}

/** De arquivado para rascunho, sempre: ele nunca volta sozinho ao site. */
export async function restaurarEvento(formulario: FormData): Promise<void> {
  await exigirPapelDaDiretoria()
  await mudarPeloPedido('eventos', 'restaurar', formulario, mudarSituacao)
}
