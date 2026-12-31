/*
 * A foto de uma notícia, para a diretoria (change imagem-das-noticias, D2): /noticias/foto/<identificador> no
 * endereço do painel, e /painel/noticias/foto/<identificador> na prévia. Abre também a de rascunho, a tirada do
 * ar e a arquivada, com a conta de quem pede, e nunca fica guardada em cópia nenhuma.
 *
 * A guarda vem primeiro: sem sessão, ou sem o papel, a resposta é a ida à entrada, igual para a foto que existe,
 * a que não existe e o endereço malformado. Se o serviço de contas não responde, é 404, sem corpo e sem mexer na
 * sessão: a página que pediu a foto já está aberta, e pode ter um texto por salvar.
 */
import { abrirFotoDoPainel } from '@/features/noticias/dados-da-foto'
import { responderComAFoto } from '@/features/noticias/resposta-da-foto'
import { exigirPapelDaDiretoria } from '@/lib/supabase/guarda-do-painel'

export const dynamic = 'force-dynamic'

type Contexto = { params: Promise<{ arquivo: string }> }

export async function GET(_pedido: Request, { params }: Contexto): Promise<Response> {
  await exigirPapelDaDiretoria('naoEncontrada')
  return responderComAFoto(await abrirFotoDoPainel((await params).arquivo))
}
