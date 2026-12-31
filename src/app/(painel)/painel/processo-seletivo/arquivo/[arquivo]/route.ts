/*
 * O download do edital, para a diretoria (change edital-como-arquivo, D5): /processo-seletivo/arquivo/<arquivo> no endereço
 * do painel, e /painel/processo-seletivo/arquivo/<arquivo> na prévia. Abre só os dois arquivos da linha, o do site e o que
 * está à espera, com a conta de quem pede, e nunca fica guardado em cópia nenhuma.
 *
 * A guarda vem primeiro: sem sessão, sem o papel ou com o serviço de contas fora, a resposta é a ida à entrada, igual para o
 * arquivo que existe e para o que não existe. Outro arquivo leva à tela do edital, que mostra como ele está agora: quem
 * chega assim tocou num botão de uma tela antiga.
 */
import { abrirEditalDoPainel } from '@/features/edital/dados-do-arquivo'
import { responderComOEdital } from '@/features/edital/resposta-do-edital'
import { exigirPapelDaDiretoria } from '@/lib/supabase/guarda-do-painel'
import { ladoDestePedido } from '@/lib/utils/lado-do-pedido'
import { enderecosDoProcessoSeletivo } from '@/lib/utils/painel-publicado'

export const dynamic = 'force-dynamic'

type Contexto = { params: Promise<{ arquivo: string }> }

export async function GET(_pedido: Request, { params }: Contexto): Promise<Response> {
  await exigirPapelDaDiretoria()
  const leitura = await abrirEditalDoPainel((await params).arquivo)
  const desvio = enderecosDoProcessoSeletivo(await ladoDestePedido()).tela
  return responderComOEdital(leitura, { desvio })
}
