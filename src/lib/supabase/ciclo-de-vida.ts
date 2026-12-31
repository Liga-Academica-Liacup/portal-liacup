/*
 * T050, T052 e T053 — arquivar, restaurar e edicao concorrente (FR-028 a FR-032). E criar, desde
 * a change painel-de-noticias (D3).
 *
 * AS NOTICIAS E OS EVENTOS MUDAM DE SITUACAO POR UMA FUNCAO SO DELES, no fim do arquivo (changes
 * publicar-noticias, D1, e publicar-eventos, D2). `arquivar` e `restaurar` continuam para as outras nove
 * colecoes e recusam as duas: por eles, o publicado arquivado voltaria sozinho ao site.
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
import type { AcaoDaSituacao } from '@/lib/utils/acoes-da-situacao'
import { conferirAlteracao, conferirCriacao, ehColecaoDeConteudo } from './contrato-de-escrita'
import { esperarNoMaximo } from './pedido-ao-banco'

/**
 * Por que a escrita nao aconteceu.
 *
 * - `conflito`: nenhuma linha com aquela versao e naquela situacao. LIMITE: a politica esconde a linha sem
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

/**
 * O motivo de um erro do banco, so pelo codigo: a mensagem dele nao sai daqui. O edital, que nao e colecao, tem a
 * propria escrita e usa os mesmos motivos (change edital-como-arquivo, D1).
 */
export function falhaDoBanco(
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
 *
 * O item arquivado nao se altera: a condicao `arquivado = false` vai no mesmo comando, e a recusa e
 * `conflito` (nos eventos, desde a change painel-de-eventos, D3).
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
  return gravar(cliente, colecao, id, versaoQueAbriu, conferencia.campos, conteudo, {
    arquivado: false,
  })
}

/**
 * Cria um registro e devolve o identificador que o banco deu. Faltando um campo obrigatorio, ou com
 * um campo fora do contrato, a criacao inteira e recusada, sem pedido ao banco.
 *
 * O identificador, a autoria e as datas sao do banco, e a situacao tambem: o item nasce sempre rascunho,
 * porque nenhum contrato aceita `publicado`.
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

/** Os valores que a linha precisa ter no banco para a escrita acontecer. */
type Partida = Readonly<{ arquivado?: boolean; publicado?: boolean }>

/**
 * O pedido ao banco. Nao e exportado: quem chama ja conferiu `campos`, pelo contrato ou por
 * serem so `arquivado` e `publicado`. A versao e a `partida` vao no comando que grava.
 */
async function gravar<T>(
  cliente: Cliente,
  colecao: string,
  id: string,
  versaoQueAbriu: string,
  campos: Record<string, unknown>,
  conteudoTentado: T,
  partida: Partida = {}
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
        .match(partida)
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

/** Vale em nove das onze colecoes, porque so escreve `arquivado`. */
async function mudarArquivado(
  cliente: Cliente,
  colecao: string,
  id: string,
  versaoQueAbriu: string,
  arquivado: boolean
): Promise<ResultadoDeEscrita<Arquivamento>> {
  /* As noticias e os eventos tem a funcao deles, abaixo. */
  if (!ehColecaoDeConteudo(colecao) || ehColecaoComSituacao(colecao)) {
    return falhar(colecao, { ok: false, motivo: 'invalida', campo: null })
  }
  return gravar(cliente, colecao, id, versaoQueAbriu, { arquivado }, { arquivado })
}

/**
 * Arquiva, nas colecoes que nao sao a das noticias nem a dos eventos. NAO remove — e a diferenca inteira do FR-028.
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

/* ---------- A SITUACAO DAS NOTICIAS E DOS EVENTOS (changes publicar-noticias, D1, e publicar-eventos, D2) ---------- */

const COLECOES_COM_SITUACAO = ['noticias', 'eventos'] as const

/** As colecoes que se publicam. */
export type ColecaoComSituacao = (typeof COLECOES_COM_SITUACAO)[number]

const ehColecaoComSituacao = (colecao: string): colecao is ColecaoComSituacao =>
  (COLECOES_COM_SITUACAO as readonly string[]).includes(colecao)

type MudancaDeSituacao = Readonly<{ de: Partida; grava: Partida }>

/**
 * De onde cada acao parte e o que ela grava. Arquivar tira a marca de publicado, e restaurar tambem:
 * assim o que se restaura nunca volta sozinho ao site, nem o que foi arquivado antes desta regra.
 */
const MUDANCAS = {
  publicar: { de: { arquivado: false, publicado: false }, grava: { publicado: true } },
  'tirar-do-ar': { de: { arquivado: false, publicado: true }, grava: { publicado: false } },
  arquivar: { de: { arquivado: false }, grava: { arquivado: true, publicado: false } },
  restaurar: { de: { arquivado: true }, grava: { arquivado: false, publicado: false } },
} as const satisfies Record<AcaoDaSituacao, MudancaDeSituacao>

/**
 * Publica, tira do ar, arquiva ou restaura uma noticia ou um evento. Nenhum outro campo muda. E a unica funcao que
 * grava `publicado` (change imagem-das-noticias, D10). Outra colecao e recusada, tambem em execucao, sem pedido ao banco.
 *
 * A versao e a situacao de partida vao no mesmo comando que grava. Se uma das duas nao bate, nada e
 * escrito, e o motivo e `conflito`: o banco nao diz qual das duas foi.
 */
export async function mudarSituacaoDoConteudo(
  cliente: Cliente,
  colecao: ColecaoComSituacao,
  acao: AcaoDaSituacao,
  id: string,
  versaoQueAbriu: string
): Promise<ResultadoDeEscrita<Partida>> {
  if (!ehColecaoComSituacao(colecao))
    return falhar(colecao, { ok: false, motivo: 'invalida', campo: null })
  const { de, grava } = MUDANCAS[acao]
  return gravar<Partida>(cliente, colecao, id, versaoQueAbriu, grava, grava, de)
}
