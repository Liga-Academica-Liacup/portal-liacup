/*
 * A foto de uma notícia, para quem visita: /noticias/foto/<identificador> (change imagem-das-noticias, D2).
 *
 * PÚBLICA, e por isso é a oitava exceção da guarda (tests/barreiras/acoes-e-rotas-com-guarda.test.mjs). A
 * exceção vale só para ler: acrescentar aqui um POST, um DELETE ou qualquer outro método deixa o teste vermelho.
 * O `HEAD` não se escreve: o Next o responde com este `GET`, sem o corpo.
 *
 * LÊ SEMPRE COMO VISITANTE, também para quem está no painel no mesmo navegador: a sessão não é lida. Quem decide
 * é o banco, que só abre a foto de uma notícia publicada e não arquivada (migração 0023). Rascunho, arquivada,
 * tirada do ar, inventada e malformada recebem a mesma resposta, também nos cabeçalhos. A foto aberta fica até 60
 * segundos na memória do servidor (memoria-da-foto.ts): é quanto a retirada ainda abre aqui.
 *
 * A PRIMEIRA LINHA É A SEGUNDA TRAVA DA R2, antes também da memória. O interruptor (src/proxy.ts) não roda nos endereços terminados em
 * `.png`, `.webp` e outras extensões: ali, só esta rota responde. Com extensão, o identificador é malformado.
 */
import { abrirFotoDoSite } from '@/features/noticias/dados-da-foto'
import { copiaPor, responderComAFoto } from '@/features/noticias/resposta-da-foto'
import { estaNaLista } from '@/lib/utils/paginas-publicas'

/* Roda a cada pedido, e nunca na compilação, quando a trava gravaria um 404 para sempre. */
export const dynamic = 'force-dynamic'

type Contexto = { params: Promise<{ arquivo: string }> }

export async function GET(_pedido: Request, { params }: Contexto): Promise<Response> {
  if (!estaNaLista('/noticias')) return responderComAFoto({ situacao: 'nao-encontrada' })
  const { leitura, segundos } = await abrirFotoDoSite((await params).arquivo)
  return responderComAFoto(leitura, copiaPor(segundos))
}
