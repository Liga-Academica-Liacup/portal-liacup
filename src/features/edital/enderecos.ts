/*
 * OS ENDEREÇOS DO EDITAL (change edital-como-arquivo, D5 e D8). Um lugar só, para nenhuma tela os escrever à mão. Serve ao
 * servidor e ao navegador. Os das telas do painel vêm de `enderecosDoProcessoSeletivo`, em lib/utils/painel-publicado.ts.
 */
import type { Lado } from '@/lib/utils/lado-do-pedido'
import { enderecosDoProcessoSeletivo } from '@/lib/utils/painel-publicado'
import type { AvisoDoEdital } from './regras'

/** A página pública. Serve também à prévia, onde o painel fica em `/painel/processo-seletivo`. */
export const PAGINA_DO_PROCESSO_SELETIVO = '/processo-seletivo'

/** O download no site, sempre pela porta pública. Arquivo novo, endereço novo. */
export const enderecoDoEditalNoSite = (arquivo: string) =>
  `${PAGINA_DO_PROCESSO_SELETIVO}/edital/${arquivo}`

/** O download no painel, com a sessão: o do site e o que está à espera. */
export const enderecoDoEditalNoPainel = (lado: Lado, arquivo: string) =>
  `${enderecosDoProcessoSeletivo(lado).tela}/arquivo/${arquivo}`

/** A tela do painel, com um aviso. Quem escolhe o aviso é a ação, e não o pedido. */
export const enderecoComAviso = (lado: Lado, aviso: AvisoDoEdital) =>
  `${enderecosDoProcessoSeletivo(lado).tela}?aviso=${aviso}`
