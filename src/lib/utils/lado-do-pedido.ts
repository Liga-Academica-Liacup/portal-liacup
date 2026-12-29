/*
 * DE QUE LADO ESTÁ O PEDIDO: no endereço do site ou no do painel (change painel-em-subdominio, D1).
 *
 * Para quem não programa: o portal é um só, e atende em dois endereços. Quem diz por qual deles a
 * pessoa chegou é o cabeçalho `Host`, que vem em todo pedido.
 *
 *   onde roda                          Host                    lado
 *   prévia da Vercel                   qualquer um             junto (site e painel no mesmo lugar)
 *   qualquer outro caso                painel.liacup.com.br    painel
 *   fora da Vercel (sem VERCEL_ENV)    painel.localhost        painel
 *   qualquer outro caso                o resto, ou nenhum      site
 *
 * NA DÚVIDA, SEPARADO: com a VERCEL_ENV ausente ou desconhecida, os lados não se juntam. Quem escreve
 * essa variável é a própria Vercel, e nenhuma configuração nossa muda a resposta em produção.
 *
 * Só o `Host` conta. O `x-forwarded-host` nunca é lido, porque quem pede pode escrevê-lo. E o lado só
 * diz por onde o pedido chegou: quem decide quem entra é a guarda (guarda-do-painel.ts).
 */
import { headers } from 'next/headers'
import { ENDERECO_DO_SITE } from './metadados'

export type Lado = 'site' | 'painel' | 'junto'

/** O endereço do painel. Fixo aqui, e não numa variável, para nenhum valor errado juntar os lados. */
const HOST_DO_PAINEL = 'painel.liacup.com.br'

/** O endereço do painel na máquina de quem desenvolve e nos testes. */
const HOST_NA_MAQUINA = 'painel.localhost'

/** O lado, pelo `Host` do pedido. Maiúsculas e a porta não contam; endereço parecido é `site`. */
export function ladoPeloHost(
  host: string | null,
  ambiente: string | undefined = process.env.VERCEL_ENV
): Lado {
  if (ambiente === 'preview') return 'junto'
  const nome = host?.toLowerCase().replace(/:\d+$/, '')
  if (nome === HOST_DO_PAINEL) return 'painel'
  /* Fora da Vercel, ninguém escreve a variável. Escrita, com qualquer valor, este nome não vale. */
  if (nome === HOST_NA_MAQUINA && ambiente === undefined) return 'painel'
  return 'site'
}

/** O lado do pedido em curso, para página, ação e rota. O src/proxy.ts usa `ladoPeloHost`. */
export async function ladoDestePedido(): Promise<Lado> {
  return ladoPeloHost((await headers()).get('host'))
}

/** Para onde leva "Voltar ao site": na prévia, a raiz dali; no resto, o endereço oficial do site. */
export function enderecoDaVoltaAoSite(lado: Lado): string {
  return lado === 'junto' ? '/' : ENDERECO_DO_SITE
}
