#!/usr/bin/env node
/*
 * SEMEAR E MIGRAR, COM O PROJETO DITO POR EXTENSO (change papeis-da-diretoria-no-banco-2,
 * D2 e D3).
 *
 * Uso:
 *   npm run banco:semear -- --projeto teste
 *     Carrega supabase/seed.sql. O projeto de produção é sempre recusado.
 *   npm run banco:migrar -- --projeto <teste|producao>
 *     Aplica as migrações de supabase/migrations/ que ainda faltam.
 *
 * Não há projeto padrão. Nenhuma senha é pedida nem passada: a autenticação é o token da
 * CLI do Supabase, guardado na máquina ou em SUPABASE_ACCESS_TOKEN.
 *
 * TRÊS CÓDIGOS DE SAÍDA (RP-12): 0, executado; 1, a ferramenta terminou com erro; 2, não
 * executado, sem chamar nada. As regras estão em ./escrever-no-banco/funcoes.mjs.
 */
import { readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { apagarPasta, criarPasta, montarAmbiente, rodarCli } from './cli-do-supabase/funcoes.mjs'
import { executar, SAIDA } from './escrever-no-banco/funcoes.mjs'

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..')

// O texto do `.env`, ou '' quando ele não existe: aí todo endereço sai como ausente.
function lerEnv() {
  try {
    return readFileSync(join(RAIZ, '.env'), 'utf8')
  } catch {
    return ''
  }
}

try {
  process.exitCode = executar({
    argumentos: process.argv.slice(2),
    lerEnv,
    criarPasta: (caminhos) => criarPasta(RAIZ, caminhos),
    apagarPasta,
    rodarCli: (argumentos, pasta) =>
      rodarCli(RAIZ, argumentos, { pasta, env: montarAmbiente(process.env, { comToken: true }) }),
    imprimir: (linha) => console.log(linha),
  })
} catch {
  // A mensagem do erro não é mostrada: ela pode citar um valor.
  console.log('=== NAO CONFIRMADO — escrever no banco ===')
  console.log(
    '  O comando parou por um erro que ele não previu. Não rode de novo antes de conferir.'
  )
  process.exitCode = SAIDA.FALHOU
}
