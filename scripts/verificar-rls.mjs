#!/usr/bin/env node
/*
 * T015 — prova que o controle de acesso do banco é o que o repositório diz (LB-20, LB-29 e
 * LB-31; change papeis-da-diretoria-no-banco-2, D7).
 *
 * Uso:
 *   node scripts/verificar-rls.mjs              o projeto de TESTE
 *   node scripts/verificar-rls.mjs --producao   o projeto de PRODUÇÃO
 *   node scripts/verificar-rls.mjs --local      o banco local, que já tem de estar no ar
 *
 * Lê do catálogo as tabelas, visões, funções, políticas, cada privilégio, os baldes de arquivos e as
 * regras deles, e compara com a lista nominal. As regras, os três resultados e os códigos de saída estão em
 * ./verificar-rls/funcoes.mjs; o que se espera, em ./verificar-rls/lista-nominal.mjs.
 *
 * COMO SE CONECTA: pela CLI do Supabase, com o token de quem roda. Este script só lê do
 * `.env` os dois endereços, para saber o projeto, e nenhuma chave, pelo leitor único
 * (LB-21): se o `.env.local` trouxer um deles, o resultado é NAO VERIFICADO. O modo local
 * não lê o `.env`.
 *
 * QUE PROJETO RESPONDEU (LB-31): a CLI roda numa pasta temporária, só com a consulta, e ao
 * terminar grava nela o `linked-project.json`, com o identificador que a API do Supabase
 * devolveu para o projeto da consulta (lido no código da CLI 2.115.0). É ele que se
 * compara. Sem o arquivo, o resultado é NAO VERIFICADO.
 */
import { readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { lerArquivos } from './arquivo-de-variaveis/funcoes.mjs'
import { apagarPasta, criarPasta, montarAmbiente, rodarCli } from './cli-do-supabase/funcoes.mjs'
import { argumentosDaCli, arquivosDaCli, executar } from './verificar-rls/funcoes.mjs'

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..')

// O `.env` da raiz e os outros arquivos de variáveis do site, pelo leitor único (LB-21).
// Lidos uma vez, e só no projeto remoto.
let lidos
const arquivos = () => (lidos ??= lerArquivos(RAIZ))

// O texto do arquivo, ou '' quando ele não existe.
function ler(caminho) {
  try {
    return readFileSync(caminho, 'utf8')
  } catch {
    return ''
  }
}

// O identificador que a CLI gravou depois da consulta, ou null.
function projetoConsultado(pasta) {
  try {
    const lido = JSON.parse(ler(join(pasta, 'supabase', '.temp', 'linked-project.json')))
    return typeof lido.ref === 'string' && lido.ref !== '' ? lido.ref : null
  } catch {
    return null
  }
}

function consultar(alvo) {
  const pasta = criarPasta(RAIZ, arquivosDaCli(alvo))
  try {
    const env = montarAmbiente(process.env, { comToken: !alvo.local })
    const { codigo, saida, erro } = rodarCli(RAIZ, argumentosDaCli(alvo), { pasta, env })
    if (codigo !== 0) return { falhou: true, texto: `${erro}\n${saida}`, consultado: null }
    return { falhou: false, texto: saida, consultado: projetoConsultado(pasta) }
  } finally {
    apagarPasta(pasta)
  }
}

process.exitCode = executar({
  argumentos: process.argv.slice(2),
  lerEnv: () => arquivos().textoDoEnv,
  lerOutrosArquivos: () => arquivos().outros,
  consultar,
  imprimir: (linha) => console.log(linha),
})
