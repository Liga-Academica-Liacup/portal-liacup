/*
 * AS DUAS GUARDAS DO PAINEL (change entrar-no-painel, D3; AS-11).
 *
 * Toda página, ação e rota do painel começa por `await exigirPapelDaDiretoria()`. Só as exceções
 * nomeadas, as páginas e as ações de entrar, de pedir o link e de trocar a senha, começam por
 * `await exigirPainelNoAr()`. Conferir na
 * moldura (layout) não protege a página, e uma ação pode ser chamada por qualquer endereço do
 * site: por isso cada uma confere os dois interruptores e o endereço por onde o pedido chegou (change
 * painel-em-subdominio, D3), e não só o src/proxy.ts. São duas travas: uma não conta com a outra.
 *
 * As duas interrompem o pedido lançando o erro do Next que vira 404 ou redirecionamento: nunca
 * dentro de um `try`.
 */
import { notFound, redirect } from 'next/navigation'
import { connection } from 'next/server'
import { ladoDestePedido } from '../utils/lado-do-pedido'
import { enderecosDoPainel, painelNoAr } from '../utils/painel-publicado'
import type { ContaDaDiretoria } from './papel-da-diretoria'
import { apagarCookieDaSessao, perguntarQuemPede } from './sessao'

/** Responde 404 no endereço do site, com o painel desligado ou com o site não publicado. */
export async function exigirPainelNoAr(): Promise<void> {
  /* Antes de ler as variáveis: garante que a página roda a cada pedido, e não na compilação,
     quando o 404 seria gravado para sempre. */
  await connection()
  if ((await ladoDestePedido()) === 'site' || !painelNoAr()) notFound()
}

/**
 * Devolve a conta de quem pede, se ela pode usar o painel. Senão, interrompe: 404 com o painel
 * fora do ar, sem perguntar nada; nos outros casos, leva à tela de entrada e apaga o cookie.
 *
 * `semResposta` é para onde ir quando o serviço de contas não respondeu:
 *   - `entradaComAviso`, só em "Sair": as sessões dos outros aparelhos continuam abertas;
 *   - `naoEncontrada`, só na porta da foto: 404, SEM apagar o cookie (imagem-das-noticias, D2). Quem pede a
 *     foto é a página já aberta: sem isto, uma falha curta encerraria a sessão de quem está escrevendo, que
 *     só saberia ao salvar. Outro arquivo que o use reprova em acoes-e-rotas-com-guarda.test.mjs;
 *   - `semConta`, só nas ações de salvar nomeadas no mesmo teste: devolve `null`, SEM apagar o cookie, para a
 *     pessoa não perder o que escreveu (painel-de-eventos, D7). NÃO INTERROMPE: a instrução seguinte da ação
 *     tem de devolver o formulário. Sem sessão, sem papel ou pelo endereço errado, interrompe como nas outras.
 *
 * É o nome do destino, e não o endereço: este depende do lado, e calculá-lo no argumento rodaria
 * código antes da guarda (enderecos-do-painel, D3).
 */
export async function exigirPapelDaDiretoria(
  semResposta: 'semConta'
): Promise<ContaDaDiretoria | null>
export async function exigirPapelDaDiretoria(
  semResposta?: 'entrada' | 'entradaComAviso' | 'naoEncontrada'
): Promise<ContaDaDiretoria>
export async function exigirPapelDaDiretoria(
  semResposta: 'entrada' | 'entradaComAviso' | 'naoEncontrada' | 'semConta' = 'entrada'
): Promise<ContaDaDiretoria | null> {
  await exigirPainelNoAr()
  const quem = await perguntarQuemPede()
  if (quem.situacao === 'pode') return quem.conta
  const destino = quem.situacao === 'indisponivel' ? semResposta : 'entrada'
  if (destino === 'semConta') return null
  if (destino === 'naoEncontrada') notFound()
  await apagarCookieDaSessao()
  redirect(enderecosDoPainel(await ladoDestePedido())[destino])
}
