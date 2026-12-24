/*
 * AS DUAS GUARDAS DO PAINEL (change entrar-no-painel, D3; AS-11).
 *
 * Toda página, ação e rota do painel começa por `await exigirPapelDaDiretoria()`. Só as exceções
 * nomeadas, a página e a ação de entrar, começam por `await exigirPainelNoAr()`. Conferir na
 * moldura (layout) não protege a página, e uma ação pode ser chamada por qualquer endereço do
 * site: por isso cada uma confere os dois interruptores, e não só o src/proxy.ts.
 *
 * As duas interrompem o pedido lançando o erro do Next que vira 404 ou redirecionamento: nunca
 * dentro de um `try`.
 */
import { notFound, redirect } from 'next/navigation'
import { connection } from 'next/server'
import { ENDERECO_DA_ENTRADA, painelNoAr } from '../utils/painel-publicado'
import type { ContaDaDiretoria } from './papel-da-diretoria'
import { apagarCookieDaSessao, perguntarQuemPede } from './sessao'

/** Responde 404 se o painel está desligado ou o site não está publicado. */
export async function exigirPainelNoAr(): Promise<void> {
  /* Antes de ler as variáveis: garante que a página roda a cada pedido, e não na compilação,
     quando o 404 seria gravado para sempre. */
  await connection()
  if (!painelNoAr()) notFound()
}

/**
 * Devolve a conta de quem pede, se ela pode usar o painel. Senão, interrompe: 404 com o painel
 * fora do ar, sem perguntar nada; nos outros casos, leva à tela de entrada e apaga o cookie.
 */
export async function exigirPapelDaDiretoria(): Promise<ContaDaDiretoria> {
  await exigirPainelNoAr()
  const quem = await perguntarQuemPede()
  if (quem.situacao === 'pode') return quem.conta
  await apagarCookieDaSessao()
  redirect(ENDERECO_DA_ENTRADA)
}
