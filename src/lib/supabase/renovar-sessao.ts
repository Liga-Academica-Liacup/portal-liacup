/*
 * O QUE O src/proxy.ts FAZ COM A SESSÃO, só nos endereços do painel e com ele no ar (change
 * entrar-no-painel, D2 e D3). Ele não decide quem entra: isso é da guarda, em cada página e ação.
 *
 *   - Ao abrir a tela de entrada, APAGA o cookie, sem perguntar nada. É assim que some o cookie
 *     de quem a guarda recusou numa página, porque página não apaga cookie. A entrada nunca leva
 *     sozinha ao painel, então não há laço. Consequência: dentro do painel, um `<Link>` para a
 *     entrada precisa de `prefetch={false}`, senão desconecta quem está usando.
 *   - Nas duas telas da recuperação da senha, NÃO FAZ NADA, nem ao abrir nem no envio (change
 *     recuperar-a-senha, D5). Quem troca a senha recebe uma sessão nova, gravada pela ação, e uma
 *     renovação da antiga aqui disputaria o mesmo cookie. O antigo é trocado inteiro pela ação.
 *   - Nos outros endereços, RENOVA o token vencido e estende as 12 horas. Na porta da foto, só grava se o
 *     token mudou, e aí com as 12 horas inteiras (change imagem-das-noticias, D2). Com o token ainda válido,
 *     quem estende é a página que a mostra.
 *
 * SE O SERVIÇO DE CONTAS FALHA, o cookie fica como veio. Só a recusa dele apaga a sessão: o limite de pedidos
 * (429) e a chave errada (401) não são recusa, e a biblioteca, sozinha, os trata como se fossem.
 *
 * NO ENVIO DE FORMULÁRIO (POST) só se grava o token que mudou. A ação também escreve este cookie
 * (entrar cria, sair apaga), e as duas escritas disputariam a mesma resposta.
 */
import type { NextRequest, NextResponse } from 'next/server'
import { ehAEntradaDoPainel, ehAPortaDaFoto, ehDaRecuperacao } from '../utils/painel-publicado'
import { abrirPote, apagarDe, comOServicoDeContas, cookiesDaSessao } from './cookie-da-sessao'
import { indisponivel, recusou } from './sessao'

type GravarNaResposta = (resposta: NextResponse) => void

const NADA: GravarNaResposta = () => {}

/**
 * Cuida da sessão de um pedido do painel: acerta os cookies do pedido, para a página já ver o
 * token novo, e devolve o que falta gravar na resposta. Nunca rejeita.
 *
 * `caminho` é o de dentro, com `/painel`, e quem o diz é o src/proxy.ts: no endereço do painel, o do
 * pedido é outro, e `/entrar` renovaria a sessão em vez de apagá-la.
 */
export async function cuidarDaSessao(
  pedido: NextRequest,
  caminho: string
): Promise<GravarNaResposta> {
  if (ehDaRecuperacao(caminho)) return NADA
  const daSessao = cookiesDaSessao(pedido.cookies.getAll())
  if (daSessao.length === 0) return NADA
  const envio = pedido.method === 'POST'

  if (ehAEntradaDoPainel(caminho)) {
    if (envio) return NADA
    for (const { name } of daSessao) pedido.cookies.delete(name)
    return (resposta) => apagarDe(resposta.cookies, daSessao)
  }

  const pote = abrirPote(daSessao)
  let temSessao: boolean
  try {
    temSessao = await comOServicoDeContas(pote, { podeRenovar: true }, async (contas) => {
      const { data, error } = await contas.getSession()
      if (error && !recusou(error)) throw error
      return data.session !== null
    })
  } catch (motivo) {
    indisponivel(motivo)
    return NADA
  }

  if (!pote.mudou() && (envio || !temSessao || ehAPortaDaFoto(caminho))) return NADA
  for (const { name } of daSessao) pedido.cookies.delete(name)
  for (const { name, value } of pote.conteudo()) pedido.cookies.set(name, value)
  return (resposta) => pote.gravarEm(resposta.cookies)
}
