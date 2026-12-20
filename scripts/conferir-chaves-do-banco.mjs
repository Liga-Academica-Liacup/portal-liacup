#!/usr/bin/env node
/*
 * A CONFERÊNCIA DAS CHAVES DO BANCO (change papeis-da-diretoria-no-banco, D1).
 *
 * Uso: node scripts/conferir-chaves-do-banco.mjs --fase <antes|depois>
 *        [--projeto <teste|producao>]
 *
 * Mede, nos dois projetos do Supabase, quais chaves o banco aceita. Na fase `antes`, as
 * novas e as antigas têm de ser aceitas; na `depois`, só as novas. Só faz pedidos `HEAD`:
 * nada é escrito, e nenhum conteúdo é pedido.
 *
 * As chaves vêm só do `.env` da raiz, das linhas nomeadas em
 * ./projetos-do-banco/funcoes.mjs; as antigas, das mesmas com `_ANTIGA` no fim do nome.
 * Nenhum valor é mostrado.
 *
 * TRÊS CÓDIGOS DE SAÍDA (RP-12): 0, como esperado; 1, alguma medida diferente do
 * esperado; 2, não executada ou alguma medida sem resposta. As medidas e o que cada
 * resposta prova estão em ./conferir-chaves-do-banco/funcoes.mjs.
 */
import { readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { executar, SAIDA } from './conferir-chaves-do-banco/funcoes.mjs'

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..')

// O texto do `.env`, ou '' quando ele não existe: aí toda variável sai como ausente.
function lerEnv() {
  try {
    return readFileSync(join(RAIZ, '.env'), 'utf8')
  } catch {
    return ''
  }
}

try {
  process.exitCode = await executar({
    argumentos: process.argv.slice(2),
    lerEnv,
    ler: (endereco, opcoes) => fetch(endereco, opcoes),
    imprimir: (linha) => console.log(linha),
  })
} catch {
  // A mensagem do erro não é mostrada: ela pode citar uma chave.
  console.log('=== NAO EXECUTADA — chaves do banco ===')
  console.log('  A conferência parou por um erro que ela não previu. Nada foi provado.')
  process.exitCode = SAIDA.NAO_EXECUTADA
}
