'use server'

/*
 * SALVAR, PUBLICAR E TIRAR DO AR AS INSCRIÇÕES (change estado-das-inscricoes, D4). Qualquer pessoa pode chamar estas ações,
 * por qualquer endereço do painel, sem passar pela tela. A ordem é a do edital:
 *
 *   1. a guarda, na primeira instrução, que interrompe quem não pode, também com o serviço de contas fora;
 *   2. a origem do pedido e a forma da versão: sem uma delas, nada se faz;
 *   3. só ao salvar, a conferência dos sete campos, juntos;
 *   4. só então, o banco, com a sessão da pessoa (dados-do-painel.ts).
 *
 * Do pedido só saem a versão e, ao salvar, os sete campos. O destino é fixo, e nada do que o banco diz vai à tela. Servem a
 * um formulário com e sem JavaScript: salvar, por `useActionState`; as outras duas, direto no `action`.
 */
import { refresh } from 'next/cache'
import { redirect } from 'next/navigation'
import { exigirPapelDaDiretoria } from '@/lib/supabase/guarda-do-painel'
import { ladoDestePedido } from '@/lib/utils/lado-do-pedido'
import { versaoDoPedido } from '@/lib/utils/origem-do-pedido'
import { enderecosDasInscricoes } from '@/lib/utils/painel-publicado'
import { guardarRascunho, mudarInscricoes } from './dados-do-painel'
import { conferirCronograma, paraCadaCampo, prepararValores } from './regras-do-cronograma'
import {
  CAMPO_DA_VERSAO,
  type AvisoDasInscricoes,
  type PassoDasInscricoes,
} from './regras-do-painel'
import type { EstadoDoCronograma } from './tipos'

/** O `refresh` é para o segundo aviso igual aparecer, como no edital (src/features/edital/acoes.ts). */
function irPara(endereco: string): never {
  refresh()
  redirect(endereco)
}

/** Leva à tela, que mostra como está agora, com o aviso. */
async function irParaATela(aviso: AvisoDasInscricoes): Promise<never> {
  return irPara(`${enderecosDasInscricoes(await ladoDestePedido()).tela}?aviso=${aviso}`)
}

const FEITO = {
  publicar: 'inscricoes-publicado',
  'tirar-do-ar': 'inscricoes-fora-do-ar',
} as const satisfies Record<PassoDasInscricoes, AvisoDasInscricoes>

/** O que as duas confirmações fazem depois da guarda. */
async function fazer(passo: PassoDasInscricoes, formulario: FormData): Promise<never> {
  const versao = await versaoDoPedido(formulario, CAMPO_DA_VERSAO)
  if (!versao) return irParaATela('inscricoes-nao-feito')
  const resultado = await mudarInscricoes(passo, versao)
  return irParaATela(resultado.ok ? FEITO[passo] : `inscricoes-${resultado.motivo}`)
}

/**
 * Guarda o rascunho e leva à confirmação de publicar, ou devolve o que a tela mostra, com o que foi digitado. O estado
 * anterior vem do navegador e não é usado. Se a linha mudou, ou o banco não confirmou, leva à tela: insistir com a mesma
 * versão não adiantaria.
 */
export async function salvarInscricoes(
  _anterior: EstadoDoCronograma,
  formulario: FormData
): Promise<EstadoDoCronograma> {
  await exigirPapelDaDiretoria()
  const valores = paraCadaCampo((campo) => {
    const valor = formulario.get(campo)
    return typeof valor === 'string' ? valor : ''
  })
  const versao = await versaoDoPedido(formulario, CAMPO_DA_VERSAO)
  const estado = { valores, versao: versao ?? '', erros: paraCadaCampo(() => null) }
  if (!versao) return { ...estado, aviso: 'recusada' }

  const conferencia = conferirCronograma(prepararValores(valores))
  if (!conferencia.aceito) return { ...estado, erros: conferencia.erros, aviso: 'invalida' }

  const resultado = await guardarRascunho(versao, conferencia.cronograma)
  if (resultado.ok) return irPara(enderecosDasInscricoes(await ladoDestePedido()).publicar)
  if (resultado.motivo === 'nao-feito') return { ...estado, aviso: 'recusada' }
  return irParaATela(`inscricoes-${resultado.motivo}`)
}

/** O rascunho vai para o site, no lugar do que estava, e deixa de ser rascunho. */
export async function publicarInscricoes(formulario: FormData): Promise<void> {
  await exigirPapelDaDiretoria()
  await fazer('publicar', formulario)
}

/** As datas e o link saem do site. O rascunho não muda. */
export async function tirarInscricoesDoAr(formulario: FormData): Promise<void> {
  await exigirPapelDaDiretoria()
  await fazer('tirar-do-ar', formulario)
}
