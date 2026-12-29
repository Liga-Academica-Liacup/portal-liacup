'use server'

/*
 * PEDIR O LINK E TROCAR A SENHA (change recuperar-a-senha, D4 e D5). Como em `acoes.ts`, qualquer
 * pessoa pode chamar estas ações sem passar pela tela. As duas são exceções nomeadas da AS-11: quem
 * esqueceu a senha não tem sessão, e a guarda só confere se o painel está no ar.
 *
 * O CÓDIGO DO LINK É SEGREDO, como a senha: não volta à tela nem vai ao registro. Nenhum destino
 * vem do pedido: o endereço do link é da configuração do serviço de contas.
 */
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { after } from 'next/server'
import { exigirPainelNoAr } from '@/lib/supabase/guarda-do-painel'
import { mandarLinkDeTroca, trocarSenhaPeloLink } from '@/lib/supabase/recuperar-senha'
import { enderecoDeQuemVisita } from '@/lib/utils/endereco-de-quem-visita'
import { ladoDestePedido } from '@/lib/utils/lado-do-pedido'
import { enderecosDoPainel } from '@/lib/utils/painel-publicado'
import { contarTentativa } from './dados'
import { cumprirOPiso } from './piso'
import {
  codigoTemForma,
  conferirEmail,
  conferirSenhaNova,
  PEDIDO_VAZIO,
  TROCA_VAZIA,
} from './regras'
import type { EstadoDaTroca, EstadoDoPedido } from './tipos'

/**
 * Pede o link de troca. A resposta é a mesma com conta, sem conta, no limite e com o envio
 * falhando: o envio só começa depois dela. Para `useActionState`. Campo do formulário: `email`.
 */
export async function pedirLink(
  _anterior: EstadoDoPedido,
  formulario: FormData
): Promise<EstadoDoPedido> {
  await exigirPainelNoAr()
  const inicio = performance.now()
  const { digitado, erro } = conferirEmail(formulario.get('email'))
  if (erro !== null) return { ...PEDIDO_VAZIO, email: digitado, erro }

  const email = digitado.toLowerCase()
  const endereco = enderecoDeQuemVisita(await headers())
  const contagem = await contarTentativa({ tipo: 'recuperar', email, endereco })
  if (contagem === 'pode') after(() => mandarLinkDeTroca(email))
  await cumprirOPiso(inicio)
  const situacao = contagem === 'indisponivel' ? 'indisponivel' : 'pedido'
  return { ...PEDIDO_VAZIO, situacao, email: digitado }
}

/**
 * Troca a senha com o código do link e leva ao painel, já dentro. Campos do formulário: `codigo` e
 * `senha`. A forma dos dois vem antes de tudo: senha curta ou longa demais não gasta o código.
 */
export async function trocarSenha(
  _anterior: EstadoDaTroca,
  formulario: FormData
): Promise<EstadoDaTroca> {
  await exigirPainelNoAr()
  const codigo = formulario.get('codigo')
  if (!codigoTemForma(codigo)) return { ...TROCA_VAZIA, situacao: 'vencido' }
  const { senha, erro } = conferirSenhaNova(formulario.get('senha'))
  if (erro !== null) return { ...TROCA_VAZIA, erro }

  const endereco = enderecoDeQuemVisita(await headers())
  const contagem = await contarTentativa({ tipo: 'trocar', endereco })
  if (contagem !== 'pode') return { ...TROCA_VAZIA, situacao: contagem }

  const resultado = await trocarSenhaPeloLink(codigo, senha)
  if (resultado.situacao === 'trocou') {
    const enderecos = enderecosDoPainel(await ladoDestePedido())
    redirect(resultado.outrosEncerrados ? enderecos.inicio : enderecos.inicioComAviso)
  }
  return { ...TROCA_VAZIA, situacao: resultado.situacao }
}
