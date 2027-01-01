/*
 * A LINHA ÚNICA DAS INSCRIÇÕES, para os testes que a usam no banco (change estado-das-inscricoes). Não é teste.
 *
 * O link de todo cronograma de teste começa igual: é por ele que se sabe que a linha é nossa. Os anos são longe de hoje, e o
 * estado não muda com o dia em que o teste roda.
 */
import type { Database } from '@/lib/supabase/tipos'
import { linhaCom } from '../inscricoes-falsas'
import type { Cliente } from './clientes'

const LINK_DE_TESTE = 'https://forms.gle/teste-do-portal-'

/** Um cronograma que só começa em 2099. */
export const inscricoesDeTeste = (qual: string) => ({
  inicio: '2099-08-14',
  fim: '2099-08-21',
  fim_hora: '23:59',
  entrevistas_inicio: '2099-08-24',
  entrevistas_fim: '2099-08-28',
  resultado: '2099-08-31',
  formulario: `${LINK_DE_TESTE}${qual}`,
})

/** A linha inteira, lida pelo serviço. */
export async function lerInscricoes(
  servico: Cliente
): Promise<Database['public']['Tables']['inscricoes']['Row']> {
  const { data, error } = await servico.from('inscricoes').select('*')
  const [linha, ...outras] = data ?? []
  if (error || !linha || outras.length > 0)
    throw new Error(`a testemunha não leu uma linha das inscrições (${error?.code ?? 'sem erro'})`)
  return linha
}

/** Para o arquivo se houver no projeto um cronograma que não é de teste. */
export async function soSeForDeTeste(servico: Cliente): Promise<void> {
  const { formulario, rascunho_formulario } = await lerInscricoes(servico)
  if ([formulario, rascunho_formulario].some((link) => link && !link.startsWith(LINK_DE_TESTE)))
    throw new Error('há um cronograma que não é de teste neste projeto: nada foi tocado')
}

/** Quem esvazia é a diretoria: a chave de serviço só lê. */
export async function esvaziarInscricoes(diretoria: Cliente): Promise<void> {
  const { data, error } = await diretoria
    .from('inscricoes')
    .update(linhaCom(null, null))
    .eq('id', 1)
    .select('id')
  if (error || data.length !== 1) throw new Error(`a linha não foi esvaziada (${error?.code})`)
}
