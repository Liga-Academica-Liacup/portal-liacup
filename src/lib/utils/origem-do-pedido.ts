/*
 * O PEDIDO DIZ DE ONDE VEIO? (change painel-de-noticias, D5; Q5 (a)).
 *
 * Para quem não programa: ao enviar um formulário, todo navegador atual escreve no pedido o endereço da
 * página de onde ele saiu, no cabeçalho `Origin`. É por ele que se recusa um formulário montado em outro
 * site, que levaria a sessão da pessoa junto.
 *
 * O Next já recusa a origem de outro endereço e a `null`. Mas, quando ela FALTA, ele só escreve um aviso
 * no registro e deixa passar. Esta função fecha esse caso. Toda ação que grava conteúdo a chama logo
 * depois da guarda, e antes de escrever. Entrar, sair e a recuperação da senha não a usam: não gravam
 * conteúdo.
 */
import { headers } from 'next/headers'

/**
 * Diz se o pedido traz a origem. Não compara com o endereço do painel: isso o Next já fez.
 *
 * Origem sem endereço, como `file://`, conta como falta, porque é assim que o Next a trata.
 */
export async function pedidoTrazAOrigem(): Promise<boolean> {
  const origem = (await headers()).get('origin')
  return origem !== null && URL.canParse(origem) && new URL(origem).host !== ''
}
