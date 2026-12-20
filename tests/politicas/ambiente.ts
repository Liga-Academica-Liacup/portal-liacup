/*
 * Carrega do .env para dentro do process.env, sem dependencia nova, so os nomes
 * que os testes de politica usam.
 *
 * O Vitest so expoe automaticamente variaveis com prefixo do Vite, e as daqui
 * nao tem — de proposito, porque a chave de servico do projeto de teste nao pode
 * virar variavel de navegador nem por acidente.
 *
 * O ambiente tem precedencia sobre o arquivo: e assim que o CI passa os valores
 * como segredo, sem .env nenhum na maquina.
 *
 * Fora da lista, nada do arquivo entra no process.env, e `exigir` recusa o nome
 * antes de ler o ambiente (endurecer-agentes-e-git-local, D7). Nome novo entra
 * na lista por change, e a lista esta no diff que o guardiao le.
 *
 * O ENDERECO E CONFERIDO ANTES DE SAIR DAQUI: so o de um projeto da hospedagem
 * que nao seja o de producao, ou o do banco local, na propria maquina. A suite cria
 * conta e linha, e com os blocos do .env trocados criaria em producao
 * (papeis-da-diretoria-no-banco-2, D3).
 */
import { readFileSync } from 'node:fs'
import { IDENTIFICADOR_DE_PRODUCAO } from '../../scripts/projetos-do-banco/funcoes.mjs'

/** Os unicos nomes que os testes de politica leem do ambiente. */
export const NOMES_DO_AMBIENTE = [
  'SUPABASE_TESTE_URL',
  'SUPABASE_TESTE_ANON_KEY',
  'SUPABASE_TESTE_SERVICE_ROLE_KEY',
] as const

const permitidos: ReadonlySet<string> = new Set(NOMES_DO_AMBIENTE)
const carregados = new Set<string>()

export function carregarAmbiente(caminho = '.env'): void {
  if (carregados.has(caminho)) return
  carregados.add(caminho)
  let bruto: string
  try {
    bruto = readFileSync(caminho, 'utf8')
  } catch {
    return /* Sem arquivo: o ambiente ja deve trazer tudo. `exigir` reclama se nao trouxer. */
  }
  for (const linha of bruto.split('\n')) {
    const corte = linha.indexOf('=')
    if (corte === -1 || linha.trimStart().startsWith('#')) continue
    const nome = linha.slice(0, corte).trim()
    if (!permitidos.has(nome)) continue
    if (process.env[nome]) continue
    process.env[nome] = linha
      .slice(corte + 1)
      .trim()
      .replace(/^"|"$/g, '')
  }
}

const DA_HOSPEDAGEM = /^https:\/\/([a-z0-9]{20})\.supabase\.co\/?$/
const DA_PROPRIA_MAQUINA = /^http:\/\/(?:127\.0\.0\.1|localhost):\d{1,5}\/?$/

/** Recusa o endereco que nao e de teste nem local. A mensagem nao traz o valor. */
function conferirEndereco(endereco: string): void {
  if (DA_PROPRIA_MAQUINA.test(endereco)) return
  const identificador = DA_HOSPEDAGEM.exec(endereco)?.[1]
  if (identificador === IDENTIFICADOR_DE_PRODUCAO) {
    throw new Error(
      'A SUPABASE_TESTE_URL e o endereco do projeto de PRODUCAO. Os testes de politica ' +
        'criam conta e linha: nada foi feito. Confira os dois blocos do .env.'
    )
  }
  if (identificador === undefined) {
    throw new Error(
      'A SUPABASE_TESTE_URL nao e o endereco de um projeto do Supabase nem do banco local ' +
        '(http://127.0.0.1:<porta>). Nada foi feito.'
    )
  }
}

/**
 * Devolve o valor ou explode dizendo o NOME que falta — nunca o valor de
 * nenhuma variavel, nem em mensagem de erro (FR-021). Nome fora da lista e
 * recusado antes de qualquer leitura, do arquivo ou do ambiente. `caminho` so e
 * passado pelo teste, para nao ler o .env de verdade.
 */
export function exigir(nome: string, caminho?: string): string {
  if (!permitidos.has(nome)) {
    throw new Error(
      `A variavel ${nome} nao esta na lista dos testes de politica ` +
        `(${NOMES_DO_AMBIENTE.join(', ')}). Nome novo entra na lista por change.`
    )
  }
  carregarAmbiente(caminho)
  const valor = process.env[nome]
  if (!valor) {
    throw new Error(
      `Falta a variavel ${nome}. Os testes de politica rodam contra o PROJETO DE ` +
        'TESTE, nunca o de producao. Ver README, secao "O banco de dados".'
    )
  }
  if (nome === 'SUPABASE_TESTE_URL') conferirEndereco(valor)
  return valor
}
