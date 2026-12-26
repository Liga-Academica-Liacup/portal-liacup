#!/usr/bin/env node
/*
 * A CONTAGEM DO BANCO E A RETIRADA DOS NOMES (change papeis-da-diretoria-no-banco, D4).
 *
 * Uso:
 *   node scripts/nomes-no-banco.mjs
 *     Só conta, nos dois projetos: linhas das 14 tabelas, contas, baldes e arquivos.
 *     Nada é alterado.
 *   node scripts/nomes-no-banco.mjs --retirar --projeto <teste|producao> --esperado <n>
 *     Apaga as linhas de `ligantes` e `docentes` de UM projeto, só se a soma delas for
 *     exatamente <n>, e conta de novo. NÃO TEM VOLTA: nome de pessoa é dado pessoal, e a
 *     retirada é definitiva (docs/DADOS-PESSOAIS.md).
 *
 * Usa a chave secreta de cada projeto. A de teste vem do `.env` da raiz. A de PRODUÇÃO vem
 * só do terminal, na variável SUPABASE_SERVICE_ROLE_KEY, e a linha com esse nome no `.env` é
 * ignorada, com um aviso. Se faltar no terminal, ou se houver chave secreta em outro nome, em
 * outro arquivo ou repetida, nenhum pedido é feito (seguranca-do-painel, D1). A saída traz
 * quantidades: nunca nome, e-mail, conteúdo nem valor de chave.
 *
 * TRÊS CÓDIGOS DE SAÍDA (RP-12): 0, executada; 1, quantidade diferente da esperada; 2,
 * não executada, ou algum número não medido. As regras estão em
 * ./nomes-no-banco/funcoes.mjs.
 */
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { lerArquivos } from './arquivo-de-variaveis/funcoes.mjs'
import { executar, SAIDA } from './nomes-no-banco/funcoes.mjs'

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
  // A mensagem do erro não é mostrada: ela pode citar uma chave ou um conteúdo.
  console.log('=== NAO EXECUTADA — nomes no banco ===')
  console.log('  O comando parou por um erro que ele não previu. Se era a retirada, não dá para')
  console.log('  dizer se algo foi apagado: rode a contagem antes de qualquer outra coisa.')
  process.exitCode = SAIDA.NAO_EXECUTADA
}
