'use server'

/*
 * ENTRAR E SAIR DO PAINEL (change entrar-no-painel, D4). Qualquer pessoa pode chamar estas ações,
 * por qualquer endereço do site, sem passar pela tela: por isso cada uma começa pela própria
 * guarda. Entrar é a exceção nomeada da AS-11, porque quem entra ainda não tem sessão.
 *
 * Toda recusa que chegou à contagem sai depois do piso do tempo (recuperar-a-senha, D1).
 *
 * O destino é fixo, escolhido pelo lado do pedido, e nunca escrito por ele. A senha nunca volta à
 * tela nem vai ao registro.
 */
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { exigirPainelNoAr, exigirPapelDaDiretoria } from '@/lib/supabase/guarda-do-painel'
import { criarSessao, encerrarSessoesDaConta } from '@/lib/supabase/sessao'
import { enderecoDeQuemVisita } from '@/lib/utils/endereco-de-quem-visita'
import { ladoDestePedido } from '@/lib/utils/lado-do-pedido'
import { enderecosDoPainel } from '@/lib/utils/painel-publicado'
import { MENSAGENS_DA_ENTRADA } from './conteudo'
import { contarTentativa } from './dados'
import { cumprirOPiso } from './piso'
import { conferirCampos, ENTRADA_VAZIA } from './regras'
import type { EstadoDaEntrada } from './tipos'

const FRASES = {
  limite: MENSAGENS_DA_ENTRADA.limite,
  recusada: MENSAGENS_DA_ENTRADA.recusada,
  'sem-acesso': MENSAGENS_DA_ENTRADA.semAcesso,
  indisponivel: MENSAGENS_DA_ENTRADA.indisponivel,
} as const

/**
 * Entra e leva ao painel, ou devolve o que a tela mostra. Para `useActionState`; o estado anterior
 * vem do navegador e não é usado. Campos do formulário: `email` e `senha`.
 */
export async function entrar(
  _anterior: EstadoDaEntrada,
  formulario: FormData
): Promise<EstadoDaEntrada> {
  await exigirPainelNoAr()
  const inicio = performance.now()
  const campos = conferirCampos(formulario.get('email'), formulario.get('senha'))
  if (!campos.valido) return campos.estado

  const { email, digitado, senha } = campos
  const endereco = enderecoDeQuemVisita(await headers())
  const contagem = await contarTentativa({ tipo: 'entrar', email, endereco })
  const situacao = contagem === 'pode' ? (await criarSessao(email, senha)).situacao : contagem
  if (situacao === 'entrou') redirect(enderecosDoPainel(await ladoDestePedido()).inicio)
  await cumprirOPiso(inicio)
  return { ...ENTRADA_VAZIA, email: digitado, aviso: FRASES[situacao] }
}

/**
 * Encerra as sessões da conta em todos os aparelhos e leva à tela de entrada. Se o serviço de contas
 * não confirmou, na guarda ou no encerramento, a tela avisa que os outros podem continuar abertos.
 */
export async function sair(): Promise<void> {
  await exigirPapelDaDiretoria('entradaComAviso')
  const todosSairam = await encerrarSessoesDaConta()
  const enderecos = enderecosDoPainel(await ladoDestePedido())
  redirect(todosSairam ? enderecos.entrada : enderecos.entradaComAviso)
}
