/*
 * T028 — as celulas da matriz, e o contador que diz QUANTAS foram exercidas.
 *
 * Sem o contador, uma suite que nao exercita nada e uma suite que exercita tudo
 * produzem a mesma saida verde. E o contador precisa separar PERMISSAO de
 * RECUSA: uma suite so de permissoes prova que o site funciona e nao prova
 * bloqueio nenhum — e bloqueio e a razao de esta feature existir (RP-12).
 */
import { randomUUID } from 'node:crypto'
import { expect } from 'vitest'
import { semTipos, type Cliente } from './clientes'
import { colunaDeTexto, MARCA, type ColecaoDeConteudo } from './colecoes'

export const contagem = { permissoes: 0, recusas: 0 }

type Resultado = { error: { message: string; code?: string } | null }
type Tentativa = () => PromiseLike<Resultado>

/** Celula de permissao: a operacao precisa dar certo. */
export function permitiu(resultado: Resultado, oQue: string): void {
  contagem.permissoes += 1
  expect(resultado.error, `deveria permitir: ${oQue}`).toBeNull()
}

/**
 * Celula de recusa em ESCRITA: a operacao precisa FALHAR.
 *
 * Aqui o banco devolve erro de verdade, entao a distincao e simples. A parte
 * dificil e a leitura, logo abaixo.
 */
export function recusou(resultado: Resultado, oQue: string): void {
  contagem.recusas += 1
  expect(resultado.error, `deveria recusar, e nao recusou: ${oQue}`).not.toBeNull()
}

/**
 * Celula de recusa em LEITURA — e este e o ponto delicado de toda a suite.
 *
 * O Postgres nao devolve erro quando a politica esconde uma linha: ele devolve
 * lista vazia. Entao "recebi vazio" NAO prova bloqueio — uma tabela sem linha
 * nenhuma devolve exatamente a mesma coisa, e o teste passaria com o banco
 * aberto e vazio.
 *
 * O que prova bloqueio e a comparacao: o cliente de servico ENXERGA a linha, o
 * anonimo NAO. A linha existe, e o que muda entre as duas leituras e so a
 * politica. Por isso o cliente de servico aparece aqui — ele nao esta sendo
 * verificado, ele e a testemunha de que havia o que esconder.
 */
export async function invisivelPara(
  anonimo: Cliente,
  servico: Cliente,
  tabela: string,
  id: string,
  oQue: string
): Promise<void> {
  contagem.recusas += 1

  const testemunha = await semTipos(servico).from(tabela).select('id').eq('id', id)
  expect(
    testemunha.data?.length,
    `preparacao falhou: a linha nem existe, entao esconde-la nao prova nada (${oQue})`
  ).toBe(1)

  const visto = await semTipos(anonimo).from(tabela).select('id').eq('id', id)
  expect(visto.data ?? [], `deveria estar invisivel: ${oQue}`).toHaveLength(0)
}

/**
 * Celula de recusa em ALTERACAO.
 *
 * Mesma armadilha da leitura, por um motivo diferente: quando a politica esconde
 * a linha, o UPDATE nao da erro — ele simplesmente nao encontra linha para
 * alterar e volta sem reclamar. Um teste que so olhasse `error` passaria com a
 * tabela aberta.
 *
 * O que prova a recusa e a testemunha: depois da tentativa, o cliente de servico
 * confere que o valor no banco continua o de antes.
 */
export async function naoAlterou(
  tentativa: Tentativa,
  servico: Cliente,
  tabela: string,
  id: string,
  coluna: string,
  valorEsperado: unknown,
  oQue: string
): Promise<void> {
  contagem.recusas += 1
  await tentativa()
  const depois = await semTipos(servico).from(tabela).select(coluna).eq('id', id).single()
  expect(
    (depois.data as Record<string, unknown> | null)?.[coluna],
    `alterou o que nao devia: ${oQue}`
  ).toEqual(valorEsperado)
}

/**
 * Celula de recusa em REMOCAO.
 *
 * Vale para o anonimo E para a diretoria: apagar arquiva, e a remocao definitiva
 * nao e operacao da aplicacao (FR-028). Como no UPDATE, o DELETE bloqueado volta
 * sem erro — a prova e a linha continuar la.
 */
export async function naoRemoveu(
  tentativa: Tentativa,
  servico: Cliente,
  tabela: string,
  id: string,
  oQue: string
): Promise<void> {
  contagem.recusas += 1
  await tentativa()
  const depois = await semTipos(servico).from(tabela).select('id').eq('id', id)
  expect(depois.data ?? [], `removeu de verdade o que nao devia: ${oQue}`).toHaveLength(1)
}

/*
 * As celulas da CONTA SEM DIREITO (papeis-da-diretoria-no-banco-2, D1). Diferente do
 * anonimo, ela TEM a concessao, e so a politica a segura. Por isso aqui a forma exata da
 * recusa importa: a leitura e a alteracao voltam vazias E SEM ERRO, e a criacao volta com
 * o erro de politica. Um erro de outro tipo seria banco quebrado, e nao recusa.
 */
const ERRO_DE_PERMISSAO = '42501'

/*
 * A politica e a concessao recusam com o MESMO codigo, e so o texto do banco diz qual das
 * duas portas segurou. Uma celula que prova a politica e recusada pela concessao ficaria
 * verde com a politica aberta: por isso cada celula diz qual espera (seguranca-do-painel, D4).
 */
const PORTA = { politica: /row-level security/, concessao: /permission denied/ } as const

/** Uma linha que so esta tentativa cria: a marca unica vai na coluna de texto da colecao. */
export function linhaMarcada(
  colecao: ColecaoDeConteudo,
  linha: Record<string, unknown>
): { linha: Record<string, unknown>; achar: (servico: Cliente) => PromiseLike<Achado> } {
  const coluna = colunaDeTexto(colecao)
  const marca = `${MARCA} ${randomUUID()}`
  return {
    linha: { ...linha, [coluna]: marca },
    achar: (servico) => semTipos(servico).from(colecao).select('id').eq(coluna, marca),
  }
}
type Achado = { data: { id: string }[] | null; error: { message: string } | null }

/** O servico nao acha a linha marcada: a tentativa nao gravou nada. */
export async function ninguemGravou(
  achar: (servico: Cliente) => PromiseLike<Achado>,
  servico: Cliente,
  oQue: string
): Promise<void> {
  const depois = await achar(servico)
  expect(depois.error, `a testemunha nao leu: ${oQue}`).toBeNull()
  expect(depois.data, `gravou o que nao devia: ${oQue}`).toHaveLength(0)
}

/** A conta nao ve nenhuma das linhas, e o servico ve todas. */
export async function naoLe(
  conta: Cliente,
  servico: Cliente,
  tabela: string,
  ids: string[],
  oQue: string
): Promise<void> {
  contagem.recusas += 1
  const testemunha = await semTipos(servico).from(tabela).select('id').in('id', ids)
  expect(testemunha.data ?? [], `preparacao falhou: faltam linhas (${oQue})`).toHaveLength(
    ids.length
  )
  const visto = await semTipos(conta).from(tabela).select('id').in('id', ids)
  expect(visto.error, `a leitura quebrou, em vez de ser recusada: ${oQue}`).toBeNull()
  expect(visto.data, `deveria estar invisivel: ${oQue}`).toHaveLength(0)
}

/**
 * A conta tenta criar uma linha, e o servico nao a acha. A linha se acha por uma marca unica
 * no texto, e nao por um `id` mandado: desde a 0018 a coluna `id` e recusada pela concessao,
 * e a celula nao provaria mais a politica.
 */
export async function naoCria(
  conta: Cliente,
  servico: Cliente,
  colecao: ColecaoDeConteudo,
  linha: Record<string, unknown>,
  oQue: string,
  porta: keyof typeof PORTA = 'politica'
): Promise<void> {
  contagem.recusas += 1
  const { linha: marcada, achar } = linhaMarcada(colecao, linha)
  const tentativa = await semTipos(conta).from(colecao).insert(marcada)
  await ninguemGravou(achar, servico, oQue)
  expect(tentativa.error?.code, `recusou por outro motivo: ${oQue}`).toBe(ERRO_DE_PERMISSAO)
  expect(tentativa.error?.message, `nao foi a ${porta} que recusou: ${oQue}`).toMatch(PORTA[porta])
}

/**
 * A conta COM papel tenta gravar uma coluna que e do banco, numa linha que existe. A politica
 * a deixa passar, entao quem recusa e a concessao da coluna, e a linha inteira fica igual.
 */
export async function naoGravaNaColuna(
  conta: Cliente,
  servico: Cliente,
  tabela: string,
  id: string,
  coluna: string,
  valor: string,
  oQue: string
): Promise<void> {
  contagem.recusas += 1
  const ler = () => semTipos(servico).from(tabela).select('*').eq('id', id)
  const antes = await ler()
  expect(antes.error, `a testemunha nao leu: ${oQue}`).toBeNull()
  expect(antes.data, `preparacao falhou: a linha nem existe (${oQue})`).toHaveLength(1)
  const linha = (antes.data as Record<string, unknown>[])[0]
  expect(linha, `preparacao falhou: a coluna nem existe (${oQue})`).toHaveProperty(coluna)
  expect(linha?.[coluna], `preparacao falhou: o valor ja era o novo (${oQue})`).not.toBe(valor)

  const tentativa = await semTipos(conta)
    .from(tabela)
    .update({ [coluna]: valor })
    .eq('id', id)
  const depois = await ler()
  expect(depois.data, `alterou o que nao devia: ${oQue}`).toEqual(antes.data)
  expect(tentativa.error?.code, `recusou por outro motivo: ${oQue}`).toBe(ERRO_DE_PERMISSAO)
  expect(tentativa.error?.message, `nao foi a concessao: ${oQue}`).toMatch(PORTA.concessao)
}

/** A conta tenta alterar, e o servico le o mesmo valor antes e depois. */
export async function naoAltera(
  conta: Cliente,
  servico: Cliente,
  tabela: string,
  id: string,
  mudanca: Record<string, unknown>,
  oQue: string
): Promise<void> {
  contagem.recusas += 1
  const coluna = Object.keys(mudanca)[0] ?? ''
  const ler = () => semTipos(servico).from(tabela).select(coluna).eq('id', id).single()
  const valor = (r: { data: unknown }) => (r.data as Record<string, unknown> | null)?.[coluna]
  const antes = await ler()
  expect(antes.error, `preparacao falhou: a linha nem existe (${oQue})`).toBeNull()
  expect(valor(antes), `preparacao falhou: o valor ja era o novo (${oQue})`).not.toEqual(
    mudanca[coluna]
  )
  const tentativa = await semTipos(conta).from(tabela).update(mudanca).eq('id', id)
  const depois = await ler()
  expect(depois.error, `a testemunha nao leu: ${oQue}`).toBeNull()
  expect(valor(depois), `alterou o que nao devia: ${oQue}`).toEqual(valor(antes))
  expect(tentativa.error, `a alteracao quebrou, em vez de ser recusada: ${oQue}`).toBeNull()
}

/** Recusa com o codigo esperado do Postgres, para nao confundir com outro erro. */
export function recusouCom(resultado: Resultado, codigo: string, oQue: string): void {
  contagem.recusas += 1
  expect(resultado.error?.code, `deveria recusar com ${codigo}: ${oQue}`).toBe(codigo)
}
