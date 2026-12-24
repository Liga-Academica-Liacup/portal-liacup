/*
 * O VALOR DE PROVA, lido do `.github/workflows/ci.yml` (change seguranca-do-painel, D7).
 *
 * É o texto, sem segredo, que ocupa o lugar da chave de serviço no build do CI, no
 * `.env.example` e nos servidores do e2e, para os testes o procurarem no que o site entrega.
 * Quem precisa dele o lê daqui: escrito à mão numa terceira cópia, ele se perderia da primeira.
 *
 * Usam este arquivo: tests/barreiras/valor-de-prova-no-ci.test.mjs, playwright.config.ts,
 * tests/e2e/valor-no-servidor.mjs e tests/e2e/chave-e-origem-nas-respostas.spec.ts.
 *
 * A leitura é por linha, sem biblioteca de YAML: nenhuma dependência nova.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

/* Pela pasta de onde se roda, que é sempre a do projeto: o Playwright carrega este arquivo como
   CommonJS, e nele não há import.meta. */
export const CI = join(process.cwd(), '.github', 'workflows', 'ci.yml')
export const JOB = 'verificar'
export const PASSO_DO_BUILD = 'Build'
// eslint-disable-next-line no-restricted-syntax -- os testes precisam do nome para procurá-lo e para dar o valor de prova aos servidores do e2e
export const NOME = 'SUPABASE_SERVICE_ROLE_KEY'

// As linhas de um job: da linha `  <job>:` até o próximo job, no mesmo recuo.
export function linhasDoJob(texto, job) {
  const linhas = texto.replace(/\r\n?/g, '\n').split('\n')
  const inicio = linhas.findIndex((linha) => linha === `  ${job}:`)
  if (inicio === -1) return []
  const fim = linhas.findIndex((linha, i) => i > inicio && /^ {2}[\w-]+:\s*$/.test(linha))
  return linhas.slice(inicio, fim === -1 ? undefined : fim)
}

// Os passos de um job, como { nome, linhas }: cada um começa em `      - name: <nome>`.
export function passos(linhasDeUmJob) {
  const lista = []
  for (const linha of linhasDeUmJob) {
    const inicio = linha.match(/^ {6}- name: (.+?)\s*$/)
    if (inicio) lista.push({ nome: inicio[1], linhas: [] })
    else if (/^ {6}- /.test(linha)) lista.push({ nome: null, linhas: [] })
    else if (lista.length > 0) lista.at(-1).linhas.push(linha)
  }
  return lista
}

// O literal da chave no `env:` de um passo, sem aspas; null quando não há.
export function valorNoPasso(passo) {
  const linha = passo.linhas.find((l) => l.trim().startsWith(`${NOME}:`))
  if (linha === undefined) return null
  return linha
    .trim()
    .slice(NOME.length + 1)
    .trim()
    .replace(/^(['"])(.*)\1$/, '$2')
}

/**
 * O valor de prova do passo Build. Para, em vez de devolver vazio: procurar um texto vazio, ou
 * que não é o de prova, faria todo teste que o usa passar sem ter procurado nada.
 */
export function lerValorDeProva() {
  const build = passos(linhasDoJob(readFileSync(CI, 'utf8'), JOB)).find(
    (passo) => passo.nome === PASSO_DO_BUILD
  )
  const valor = build ? valorNoPasso(build) : null
  if (!valor || valor.length < 40 || !valor.includes('nao-e-segredo'))
    throw new Error('o ci.yml não traz o valor de prova no passo Build')
  return valor
}
