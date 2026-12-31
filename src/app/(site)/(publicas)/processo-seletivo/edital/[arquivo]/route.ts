/*
 * O download do edital, para quem visita: /processo-seletivo/edital/<arquivo> (change edital-como-arquivo, D5 e D6).
 *
 * PÚBLICA, e por isso é a nona exceção da guarda (tests/barreiras/acoes-e-rotas-com-guarda.test.mjs). A exceção vale só para
 * ler: acrescentar aqui um POST, um DELETE ou qualquer outro método deixa o teste vermelho. O `HEAD` não se escreve: o Next
 * o responde com este `GET`, sem o corpo.
 *
 * A PRIMEIRA LINHA É A TRAVA: o site publicado e o painel no ar. O interruptor (src/proxy.ts) já responde 404 antes, mas não
 * roda nos endereços terminados em `.png` e outras extensões. Pela mesma falta, o endereço do painel se recusa na segunda.
 *
 * LÊ SEMPRE COMO VISITANTE, também para quem está no painel no mesmo navegador. O edital que saiu, o inventado, o malformado
 * e o que está à espera levam à página do processo seletivo, com a mesma resposta: ela não diz se há um à espera.
 */
import { abrirEditalDoSite } from '@/features/edital/dados-do-arquivo'
import { PAGINA_DO_PROCESSO_SELETIVO } from '@/features/edital/enderecos'
import {
  COPIA_DE_60_SEGUNDOS,
  responderComOEdital,
  responderQueNaoExiste,
} from '@/features/edital/resposta-do-edital'
import { ladoDestePedido } from '@/lib/utils/lado-do-pedido'
import { painelNoAr } from '@/lib/utils/painel-publicado'

/* Roda a cada pedido, e nunca na compilação, quando a trava gravaria um 404 para sempre. */
export const dynamic = 'force-dynamic'

type Contexto = { params: Promise<{ arquivo: string }> }

export async function GET(_pedido: Request, { params }: Contexto): Promise<Response> {
  if (!painelNoAr()) return responderQueNaoExiste()
  if ((await ladoDestePedido()) === 'painel') return responderQueNaoExiste()
  const leitura = await abrirEditalDoSite((await params).arquivo)
  return responderComOEdital(leitura, {
    desvio: PAGINA_DO_PROCESSO_SELETIVO,
    copia: COPIA_DE_60_SEGUNDOS,
  })
}
