'use server'

/*
 * ENVIAR, PUBLICAR, TIRAR DO AR E DESCARTAR O EDITAL (change edital-como-arquivo, D3 e D8). Qualquer pessoa pode chamar
 * estas ações, por qualquer endereço do painel, sem passar pela tela. Por isso a ordem é sempre a mesma:
 *
 *   1. a guarda, na primeira instrução de cada uma, que interrompe quem não pode, também com o serviço de contas fora;
 *   2. a origem do pedido e a forma da versão: sem uma delas, nada se faz, e o arquivo nem é aberto;
 *   3. só ao enviar, a conferência do número e do PDF, juntas, para a tela mostrar os dois erros de uma vez;
 *   4. só então, o banco e o armazenamento, com a sessão da pessoa (dados-da-mudanca.ts).
 *
 * DO PEDIDO SÓ SAEM a versão e, ao enviar, o número e os bytes. O nome do arquivo sorteado, o do aparelho e o tamanho
 * declarado nunca se leem dele. O destino é fixo, escolhido pelo lado do pedido, e nada do que o banco diz vai à tela.
 *
 * Servem a um formulário com e sem JavaScript: enviar, por `useActionState`; as outras três, direto no `action`.
 */
import { refresh } from 'next/cache'
import { redirect } from 'next/navigation'
import { exigirPapelDaDiretoria } from '@/lib/supabase/guarda-do-painel'
import { arquivoEscolhido } from '@/lib/utils/arquivo-escolhido'
import { conferirPdf } from '@/lib/utils/conferir-pdf'
import { ladoDestePedido } from '@/lib/utils/lado-do-pedido'
import { pedidoTrazAOrigem } from '@/lib/utils/origem-do-pedido'
import { enderecosDoProcessoSeletivo } from '@/lib/utils/painel-publicado'
import { ehVersao } from '@/lib/utils/versao-do-conteudo'
import { ERRO_DO_NUMERO, ERROS_DO_ARQUIVO } from './conteudo'
import { guardarAEspera, mudarOEdital } from './dados-da-mudanca'
import { enderecoComAviso } from './enderecos'
import {
  CAMPOS_DO_ENVIO,
  ehNumeroDeEdital,
  estadoInicialDoEnvio,
  type AvisoDoEdital,
  type PassoDoEdital,
} from './regras'
import type { EstadoDoEnvio } from './tipos'

/**
 * Leva à tela do edital, que mostra como ele está agora, com o aviso.
 *
 * O `refresh` é para quem já está nela, com o mesmo aviso de antes. A tela tira o `?aviso=` do endereço, mas o Next ainda a
 * guarda com ele: no segundo aviso igual, acha que nada mudou e fica com a tela velha, e com a versão velha escondida. Ele
 * só renova a tela de quem pediu. A resposta guardada do site não muda.
 */
async function irParaATela(aviso: AvisoDoEdital): Promise<never> {
  const endereco = enderecoComAviso(await ladoDestePedido(), aviso)
  refresh()
  redirect(endereco)
}

/** A versão que veio no pedido, ou `null` se ele não traz a origem ou não veio da nossa tela. */
async function versaoDoPedido(formulario: FormData): Promise<string | null> {
  const versao = formulario.get(CAMPOS_DO_ENVIO.versao)
  return (await pedidoTrazAOrigem()) && ehVersao(versao) ? versao : null
}

const FEITO = {
  publicar: { apagou: 'publicado', sobrou: 'publicado-sem-apagar' },
  'tirar-do-ar': { apagou: 'fora-do-ar', sobrou: 'fora-do-ar-sem-apagar' },
  descartar: { apagou: 'descartado', sobrou: 'descartado-sem-apagar' },
} as const satisfies Record<PassoDoEdital, Record<'apagou' | 'sobrou', AvisoDoEdital>>

/** O que as três confirmações fazem depois da guarda. */
async function fazer(passo: PassoDoEdital, formulario: FormData): Promise<never> {
  const versao = await versaoDoPedido(formulario)
  if (!versao) return irParaATela('nao-feito')
  const resultado = await mudarOEdital(passo, versao)
  if (!resultado.ok) return irParaATela(resultado.motivo)
  /* A confirmação prometeu apagar: se o arquivo sobrou, a tela diz. */
  return irParaATela(FEITO[passo][resultado.apagou ? 'apagou' : 'sobrou'])
}

/**
 * Guarda um PDF à espera e leva à confirmação de publicar, ou devolve o que a tela mostra. O estado anterior vem do
 * navegador e não é usado. Se a linha mudou, ou o banco não confirmou, leva à tela, que mostra como está agora: insistir
 * com a mesma versão não adiantaria.
 */
export async function enviarEdital(
  _anterior: EstadoDoEnvio,
  formulario: FormData
): Promise<EstadoDoEnvio> {
  await exigirPapelDaDiretoria()
  const digitado = formulario.get(CAMPOS_DO_ENVIO.numero)
  const numero = typeof digitado === 'string' ? digitado.trim() : ''
  const versao = await versaoDoPedido(formulario)
  const estado: EstadoDoEnvio = { ...estadoInicialDoEnvio(versao ?? ''), numero }
  if (!versao) return { ...estado, aviso: 'recusada' }

  const arquivo = arquivoEscolhido(formulario, CAMPOS_DO_ENVIO.arquivo)
  const pdf = arquivo ? await conferirPdf(arquivo) : ({ ok: false, motivo: 'sem-arquivo' } as const)
  if (!ehNumeroDeEdital(numero) || !pdf.ok) {
    const erros = {
      numero: ehNumeroDeEdital(numero) ? null : ERRO_DO_NUMERO,
      arquivo: pdf.ok ? null : ERROS_DO_ARQUIVO[pdf.motivo],
    }
    return { ...estado, erros, aviso: 'invalida' }
  }

  const resultado = await guardarAEspera(versao, { numero, bytes: pdf.bytes })
  if (resultado.ok) redirect(enderecosDoProcessoSeletivo(await ladoDestePedido()).publicar)
  if (resultado.motivo === 'nao-feito') return { ...estado, aviso: 'recusada' }
  return irParaATela(resultado.motivo)
}

/** Do lugar da espera para o do site. O edital que estava no site é apagado. */
export async function publicarEdital(formulario: FormData): Promise<void> {
  await exigirPapelDaDiretoria()
  await fazer('publicar', formulario)
}

/** O edital sai do site, e o arquivo dele é apagado. O que está à espera não muda. */
export async function tirarEditalDoAr(formulario: FormData): Promise<void> {
  await exigirPapelDaDiretoria()
  await fazer('tirar-do-ar', formulario)
}

/** O que está à espera é apagado. O site não muda. */
export async function descartarEdital(formulario: FormData): Promise<void> {
  await exigirPapelDaDiretoria()
  await fazer('descartar', formulario)
}
