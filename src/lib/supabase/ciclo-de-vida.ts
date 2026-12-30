/*
 * T050, T052 e T053 — arquivar, restaurar e edicao concorrente (FR-028 a FR-032). E criar, desde
 * a change painel-de-noticias (D3).
 *
 * Mora em `lib/supabase/` porque as regras aqui valem para TODAS as colecoes de
 * conteudo, e nao para um dominio. Quem chama e `features/<dominio>/dados.ts`,
 * que continua sendo o unico lugar que fala com o banco.
 *
 * A COLUNA `alterado_em` FAZ DOIS TRABALHOS, e e por isso que a edicao
 * concorrente nao precisou de coluna nova: ela e a data da ultima alteracao e e
 * a MARCA DE VERSAO. Toda escrita informa qual versao abriu; se nao bater com a
 * do banco, alguem salvou no meio do caminho.
 *
 * O QUE SE GRAVA E CONFERIDO AQUI, antes de qualquer pedido, por
 * `contrato-de-escrita.ts`, e a falha diz um MOTIVO de uma lista fechada, nunca a
 * mensagem do banco (change seguranca-do-painel, D5 e D6; LB-32, LB-33).
 */
import type { SupabaseClient } from '@supabase/supabase-js'
import { conferirAlteracao, conferirCriacao, ehColecaoDeConteudo } from './contrato-de-escrita'
import { esperarNoMaximo } from './pedido-ao-banco'

/**
 * Por que a escrita nao aconteceu.
 *
 * - `conflito`: nenhuma linha com aquela versao. LIMITE: a politica esconde a linha sem
 *   dar erro, e por isso a conta sem papel tambem recebe `conflito`. Quem separa os dois e
 *   a guarda da sessao e do papel, que roda antes.
 * - `recusada`: o banco negou a permissao, ou a sessao nao vale mais.
 * - `invalida`: campo ou colecao fora do contrato, com o nome do primeiro campo recusado se for um
 *   campo; ou restricao do banco, sem campo. Quem precisa de todos confere antes, pelo contrato.
 * - `indisponivel`: todo o resto, como rede, tempo e erro do servico. Se o tempo acabou, o
 *   banco PODE ter gravado: tentar de novo com a mesma versao da entao `conflito`.
 */
export type FalhaDeEscrita<T> =
  | { ok: false; motivo: 'conflito'; conteudoTentado: T }
  | { ok: false; motivo: 'recusada' }
  | { ok: false; motivo: 'invalida'; campo: string | null }
  | { ok: false; motivo: 'indisponivel' }

/**
 * Resultado de uma escrita que pode encontrar conflito.
 *
 * O conflito devolve `conteudoTentado` porque a alternativa e pior do que
 * parece: avisar sem devolver troca perda silenciosa por perda barulhenta — a
 * pessoa ve o aviso E perde o que escreveu. A redacao da mensagem na tela e da
 * F17; o que sustenta essa mensagem e daqui (FR-032).
 */
export type ResultadoDeEscrita<T> = { ok: true; alteradoEm: string } | FalhaDeEscrita<T>

/**
 * O que aconteceu ao criar. Os motivos sao os mesmos, menos o `conflito`: ninguem mais tem aberta
 * uma linha que ainda nao existe. `invalida` diz TODOS os campos recusados e os que faltam; sem
 * nenhum, foi a colecao sem contrato ou uma restricao do banco.
 *
 * `indisponivel` NAO QUER DIZER QUE NADA FOI GRAVADO. Aqui nao ha versao que barre a repeticao:
 * criar de novo pode deixar dois. A tela manda olhar a lista antes.
 */
export type ResultadoDaCriacao =
  | { ok: true; id: string }
  | { ok: false; motivo: 'recusada' | 'indisponivel' }
  | { ok: false; motivo: 'invalida'; campos: readonly string[] }

type Cliente = SupabaseClient

/**
 * Deixa no registro uma linha fixa, so com a colecao e o motivo (AS-06), e devolve a falha.
 * O nome que nao e de uma colecao nao sai: ele pode trazer qualquer coisa.
 */
function falhar<const Falha extends { motivo: string }>(colecao: string, falha: Falha): Falha {
  const nome = ehColecaoDeConteudo(colecao) ? colecao : 'colecao desconhecida'
  console.error(`[${nome}] escrita nao feita: ${falha.motivo}`)
  return falha
}

/** O motivo de um erro do banco, so pelo codigo: a mensagem dele nao sai daqui. */
function falhaDoBanco(
  codigo: string | undefined
): Exclude<FalhaDeEscrita<never>, { motivo: 'conflito' }> {
  /* 42501 e permissao negada; PGRST301 a 303, sessao vencida ou que nao vale. */
  if (codigo === '42501' || /^PGRST30[1-3]$/.test(codigo ?? '')) {
    return { ok: false, motivo: 'recusada' }
  }
  /* A classe 23 sao as restricoes da tabela. */
  if (codigo?.startsWith('23')) return { ok: false, motivo: 'invalida', campo: null }
  return { ok: false, motivo: 'indisponivel' }
}

/**
 * Altera um registro informando a versao que a pessoa abriu. So noticias e eventos tem
 * contrato hoje; colecao sem contrato, campo fora dele ou conteudo vazio recusam a alteracao
 * inteira, sem pedido ao banco.
 *
 * Recusa quando a versao nao bate, e o mecanismo e a propria condicao da
 * consulta: `alterado_em = versaoQueAbriu`. Se outra pessoa salvou antes, a
 * condicao nao encontra linha e nada e escrito — a verificacao e a escrita
 * acontecem no mesmo comando, e por isso nao ha janela entre "conferi" e
 * "gravei", que e onde a checagem em duas etapas falha.
 */
export async function alterarComVersao<T extends Record<string, unknown>>(
  cliente: Cliente,
  colecao: string,
  id: string,
  versaoQueAbriu: string,
  conteudo: T
): Promise<ResultadoDeEscrita<T>> {
  const conferencia = conferirAlteracao(colecao, conteudo)
  if (!conferencia.aceito) {
    const [campo = null] = conferencia.recusados
    return falhar(colecao, { ok: false, motivo: 'invalida', campo })
  }
  return gravar(cliente, colecao, id, versaoQueAbriu, conferencia.campos, conteudo)
}

/**
 * Cria um registro e devolve o identificador que o banco deu. Faltando um campo obrigatorio, ou com
 * um campo fora do contrato, a criacao inteira e recusada, sem pedido ao banco.
 *
 * O identificador, a autoria e as datas sao do banco, e a situacao tambem: sem `publicado` no
 * conteudo, nasce rascunho.
 */
export async function criar(
  cliente: Cliente,
  colecao: string,
  conteudo: Record<string, unknown>
): Promise<ResultadoDaCriacao> {
  const conferencia = conferirCriacao(colecao, conteudo)
  if (!conferencia.aceito) {
    return falhar(colecao, { ok: false, motivo: 'invalida', campos: conferencia.recusados })
  }
  const cancelar = new AbortController()
  try {
    const { data, error } = await esperarNoMaximo(
      cliente
        .from(colecao)
        /* Como em `gravar`: quem conferiu os campos foi o contrato. */
        .insert(conferencia.campos as never)
        .select('id')
        .abortSignal(cancelar.signal),
      cancelar
    )
    if (error) {
      const { motivo } = falhaDoBanco(error.code)
      return falhar(
        colecao,
        motivo === 'invalida' ? { ok: false, motivo, campos: [] } : { ok: false, motivo }
      )
    }
    const [criada] = data as { id: string }[]
    if (!criada) return falhar(colecao, { ok: false, motivo: 'indisponivel' })
    return { ok: true, id: criada.id }
  } catch {
    return falhar(colecao, { ok: false, motivo: 'indisponivel' })
  }
}

/**
 * O pedido ao banco. Nao e exportado: quem chama ja conferiu `campos`, pelo contrato ou por
 * ser so `arquivado`.
 */
async function gravar<T>(
  cliente: Cliente,
  colecao: string,
  id: string,
  versaoQueAbriu: string,
  campos: Record<string, unknown>,
  conteudoTentado: T
): Promise<ResultadoDeEscrita<T>> {
  const cancelar = new AbortController()
  try {
    const { data, error } = await esperarNoMaximo(
      cliente
        .from(colecao)
        /* A colecao chega como valor, e o construtor nao tem tabela conhecida contra a qual
           tipar os campos. Quem os conferiu foi o contrato. */
        .update(campos as never)
        .eq('id', id)
        .eq('alterado_em', versaoQueAbriu)
        .select('alterado_em')
        .abortSignal(cancelar.signal),
      cancelar
    )
    if (error) return falhar(colecao, falhaDoBanco(error.code))

    const [primeira] = data as { alterado_em: string }[]
    if (!primeira) return falhar(colecao, { ok: false, motivo: 'conflito', conteudoTentado })
    return { ok: true, alteradoEm: primeira.alterado_em }
  } catch {
    return falhar(colecao, { ok: false, motivo: 'indisponivel' })
  }
}

type Arquivamento = { arquivado: boolean }

/** Vale nas onze colecoes, com ou sem contrato, porque so escreve `arquivado`. */
async function mudarArquivado(
  cliente: Cliente,
  colecao: string,
  id: string,
  versaoQueAbriu: string,
  arquivado: boolean
): Promise<ResultadoDeEscrita<Arquivamento>> {
  if (!ehColecaoDeConteudo(colecao)) {
    return falhar(colecao, { ok: false, motivo: 'invalida', campo: null })
  }
  return gravar(cliente, colecao, id, versaoQueAbriu, { arquivado }, { arquivado })
}

/**
 * Arquiva. NAO remove — e a diferenca inteira do FR-028.
 *
 * Nao existe funcao de remover neste arquivo, e a ausencia e deliberada: no
 * banco a remocao definitiva ja e recusada por falta de politica E de concessao
 * (migracoes 0009, 0010 e 0012). Oferecer aqui uma funcao que o banco recusaria
 * so produziria um erro confuso mais tarde.
 */
export async function arquivar(
  cliente: Cliente,
  colecao: string,
  id: string,
  versaoQueAbriu: string
): Promise<ResultadoDeEscrita<Arquivamento>> {
  return mudarArquivado(cliente, colecao, id, versaoQueAbriu, true)
}

/** Restaura o que foi arquivado. O mesmo caminho, de volta (FR-029). */
export async function restaurar(
  cliente: Cliente,
  colecao: string,
  id: string,
  versaoQueAbriu: string
): Promise<ResultadoDeEscrita<Arquivamento>> {
  return mudarArquivado(cliente, colecao, id, versaoQueAbriu, false)
}
