#!/usr/bin/env node
/*
 * REGISTRAR A PROVA DA CONTAGEM DE TENTATIVAS (change recuperar-a-senha, D2; migração 0020).
 *
 * Uso:
 *   npm run banco:prova -- registrar --projeto <teste|producao> --rotulo <nome>
 *   npm run banco:prova -- listar --projeto <teste|producao>
 *   npm run banco:prova -- apagar --projeto <teste|producao> --rotulo <nome>
 *
 * Para quem não programa: o painel só deixa alguém entrar se o banco reconhece o site. Cada
 * ambiente do site tem o próprio sal, e este comando ensina ao banco qual é, sem entregar o sal.
 * SEM REGISTRO, NINGUÉM ENTRA. O rótulo é só o nome do ambiente, por exemplo `previas-2026-12`.
 *
 * O SAL SÓ VEM DO TERMINAL, na variável SAL_DO_RESUMO_DE_ORIGEM, nunca como argumento nem do
 * `.env`. Para ele não aparecer na tela nem no histórico, em bash:
 *   read -rsp 'Cole o sal e tecle Enter: ' SAL_DO_RESUMO_DE_ORIGEM; echo; export SAL_DO_RESUMO_DE_ORIGEM
 * e, no fim, `unset SAL_DO_RESUMO_DE_ORIGEM`. A chave do projeto de teste vem do `.env`; a de
 * PRODUÇÃO, só do terminal, como no scripts/nomes-no-banco.mjs.
 *
 * TROCAR O SAL, nesta ordem: registrar o novo com outro rótulo, trocar na Vercel, implantar e
 * apagar o rótulo antigo. Fora dela, ninguém entra.
 *
 * TRÊS CÓDIGOS DE SAÍDA (RP-12): 0, executada; 1, o rótulo já existe, ou não existe, e nada
 * mudou; 2, não executada, ou não confirmada. As regras estão em
 * ./registrar-prova-da-contagem/funcoes.mjs.
 */
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { lerArquivos } from './arquivo-de-variaveis/funcoes.mjs'
import { executar, SAIDA } from './registrar-prova-da-contagem/funcoes.mjs'

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..')

// O `.env` da raiz e os outros arquivos de variáveis que o site lê, pelo leitor único (LB-21).
// Lidos uma vez, e só quando pedidos.
let lidos
const arquivos = () => (lidos ??= lerArquivos(RAIZ))

try {
  process.exitCode = await executar({
    argumentos: process.argv.slice(2),
    lerEnv: () => arquivos().textoDoEnv,
    lerOutrosArquivos: () => arquivos().outros,
    ambiente: process.env,
    ler: fetch,
    imprimir: (linha) => console.log(linha),
  })
} catch {
  // A mensagem do erro não é mostrada: ela pode citar um valor.
  console.log('=== NAO CONFIRMADA — prova da contagem ===')
  console.log(
    '  O comando parou por um erro que ele não previu. Liste os registros antes de repetir.'
  )
  process.exitCode = SAIDA.NAO_EXECUTADA
}
