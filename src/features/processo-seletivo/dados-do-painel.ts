/*
 * AS INSCRIÇÕES NO PAINEL (change estado-das-inscricoes, D1 e D4): a leitura da linha, com o rascunho, e as três mudanças,
 * com a sessão da pessoa. Quem decide o que a conta lê e grava é o banco. Só depois da guarda.
 *
 * TODA GRAVAÇÃO CONFERE A VERSÃO no mesmo comando, e avisa o site, também a de salvar: a regra é a mesma das outras seções.
 */
import { cache } from 'react'
import { lerComASessao } from '@/lib/supabase/conteudo-do-painel'
import { AVISO_DA_GRAVACAO, gravarNaVersao } from '@/lib/supabase/linha-unica'
import { FalhaDeLeitura, registrar } from '@/lib/supabase/pedido-ao-banco'
import { avisarOSite } from '@/lib/supabase/resposta-guardada'
import type { Database } from '@/lib/supabase/tipos'
import { DOMINIO } from './dados'
import { resultadoJaPassou } from './regras-das-inscricoes'
import { cronogramaDoLugar, paraCadaCampo } from './regras-do-cronograma'
import { cronogramaDoPasso, type PassoDasInscricoes } from './regras-do-painel'
import type { Cronograma, InscricoesNoPainel, LeituraDasInscricoes } from './tipos'

type Tabela = Database['public']['Tables']['inscricoes']

const COLUNAS =
  'inicio, fim, fim_hora, entrevistas_inicio, entrevistas_fim, resultado, formulario, rascunho_inicio, rascunho_fim, rascunho_fim_hora, rascunho_entrevistas_inicio, rascunho_entrevistas_fim, rascunho_resultado, rascunho_formulario, alterado_em'

/** Os dois lugares e a versão, ou `null` se um deles não passa na conferência, o que o banco não deixaria gravar. */
function montar(linha: Omit<Tabela['Row'], 'id'>): InscricoesNoPainel | null {
  const noSite = cronogramaDoLugar(linha)
  const rascunho = cronogramaDoLugar(paraCadaCampo((campo) => linha[`rascunho_${campo}`]))
  if (noSite === 'nao-confere' || rascunho === 'nao-confere') {
    registrar(DOMINIO, new FalhaDeLeitura('resposta do banco'))
    return null
  }
  return { noSite, rascunho, versao: linha.alterado_em }
}

/** As inscrições agora, para a tela e as confirmações: uma pergunta só por página. Nunca lança. */
export const lerInscricoesDoPainel = cache(async (): Promise<LeituraDasInscricoes> => {
  const resposta = await lerComASessao(DOMINIO, (banco, sinal) =>
    banco.from('inscricoes').select(COLUNAS).limit(1).abortSignal(sinal)
  )
  /* A linha existe sempre: sem ela, o banco recusou, e não é "nada no site". */
  const linha = resposta?.data?.[0]
  const lida = linha ? montar(linha) : null
  return lida ? { situacao: 'disponivel', ...lida } : { situacao: 'indisponivel' }
})

/** Por que nada mudou, ou, em `sem-confirmacao`, por que não se sabe. */
type NaoMudou = {
  readonly ok: false
  readonly motivo:
    'nao-feito' | 'sem-confirmacao' | 'mudou-antes' | 'nao-vale' | 'resultado-passado'
}
type Resultado = { readonly ok: true } | NaoMudou

const naoMudou = (motivo: NaoMudou['motivo']): NaoMudou => ({ ok: false, motivo })

async function gravar(
  versao: string,
  campos: Parameters<typeof gravarNaVersao<'inscricoes'>>[2]
): Promise<Resultado> {
  const gravacao = await gravarNaVersao('inscricoes', versao, campos)
  avisarOSite(DOMINIO, gravacao)
  return gravacao.ok ? gravacao : naoMudou(AVISO_DA_GRAVACAO[gravacao.motivo])
}

const noRascunho = (cronograma: Cronograma | null) => ({
  rascunho_inicio: cronograma?.inicio ?? null,
  rascunho_fim: cronograma?.fim ?? null,
  rascunho_fim_hora: cronograma?.fim_hora ?? null,
  rascunho_entrevistas_inicio: cronograma?.entrevistas_inicio ?? null,
  rascunho_entrevistas_fim: cronograma?.entrevistas_fim ?? null,
  rascunho_resultado: cronograma?.resultado ?? null,
  rascunho_formulario: cronograma?.formulario ?? null,
})

/** Guarda o rascunho, já conferido. O site não muda. Nunca lança. */
export const guardarRascunho = (versao: string, cronograma: Cronograma): Promise<Resultado> =>
  gravar(versao, noRascunho(cronograma))

/**
 * Publica ou tira do ar, se a linha ainda está na versão que a pessoa viu e o passo vale. O que se publica é o que o banco
 * tem, conferido outra vez, e nunca o que veio no pedido. Nunca lança.
 */
export async function mudarInscricoes(
  passo: PassoDasInscricoes,
  versao: string
): Promise<Resultado> {
  const resposta = await lerComASessao(DOMINIO, (banco, sinal) =>
    banco.from('inscricoes').select(COLUNAS).eq('alterado_em', versao).limit(1).abortSignal(sinal)
  )
  if (!resposta?.data) return naoMudou('nao-feito')
  const [linha] = resposta.data
  if (!linha) return naoMudou('mudou-antes')
  const lida = montar(linha)
  if (!lida) return naoMudou('nao-feito')

  const cronograma = cronogramaDoPasso(passo, lida)
  if (!cronograma) return naoMudou('nao-vale')
  if (passo === 'tirar-do-ar')
    return gravar(
      versao,
      paraCadaCampo(() => null)
    )
  if (resultadoJaPassou(cronograma, new Date())) return naoMudou('resultado-passado')
  /* Os dois lugares numa gravação só: nunca há meio cronograma no site. */
  return gravar(versao, { ...cronograma, ...noRascunho(null) })
}
