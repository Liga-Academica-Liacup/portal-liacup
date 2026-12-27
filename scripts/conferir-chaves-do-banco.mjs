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
 * As chaves têm os nomes de ./projetos-do-banco/funcoes.mjs; as antigas, os mesmos com
 * `_ANTIGA` no fim. Vêm do `.env` da raiz, menos a secreta e a de serviço antiga de
 * PRODUÇÃO, que vêm só do terminal. A linha da secreta no `.env` é ignorada, com um aviso.
 * Se faltar uma no terminal, ou se houver chave secreta em outro nome, em outro arquivo ou
 * repetida, nenhum pedido é feito (seguranca-do-painel, D1). Nenhum valor é mostrado.
 *
 * TRÊS CÓDIGOS DE SAÍDA (RP-12): 0, como esperado; 1, alguma medida diferente do
 * esperado; 2, não executada ou alguma medida sem resposta. As medidas e o que cada
 * resposta prova estão em ./conferir-chaves-do-banco/funcoes.mjs.
 */
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { lerArquivos } from './arquivo-de-variaveis/funcoes.mjs'
import { executar, SAIDA } from './conferir-chaves-do-banco/funcoes.mjs'

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..')

// O `.env` da raiz ('' quando ele não existe) e os outros arquivos de variáveis que o site
// lê, pelo leitor único (LB-21). Lidos uma vez, e só quando pedidos.
let lidos
const arquivos = () => (lidos ??= lerArquivos(RAIZ))

try {
  process.exitCode = await executar({
    argumentos: process.argv.slice(2),
    lerEnv: () => arquivos().textoDoEnv,
    lerOutrosArquivos: () => arquivos().outros,
    ambiente: process.env,
    ler: (endereco, opcoes) => fetch(endereco, opcoes),
    imprimir: (linha) => console.log(linha),
  })
} catch {
  // A mensagem do erro não é mostrada: ela pode citar uma chave.
  console.log('=== NAO EXECUTADA — chaves do banco ===')
  console.log('  A conferência parou por um erro que ela não previu. Nada foi provado.')
  process.exitCode = SAIDA.NAO_EXECUTADA
}
