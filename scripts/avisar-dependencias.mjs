#!/usr/bin/env node
/*
 * O AVISO SEMANAL DE DEPENDÊNCIAS (change aviso-semanal-de-dependencias, D2 a D4).
 *
 * Uso: node scripts/avisar-dependencias.mjs
 *
 * Pergunta ao npm se algum pacote do `package-lock.json` tem falha de segurança já
 * publicada, e responde em português. Roda toda semana pelo fluxo agendado
 * (.github/workflows/aviso-de-dependencias.yml) e, à mão, na máquina de quem mantém. Não
 * instala nem corrige nada, e só usa o que vem com o Node.
 *
 * TRÊS RESULTADOS, TRÊS CÓDIGOS DE SAÍDA (RP-12): SEM AVISO (0), COM AVISO (1) e NAO
 * CONFERIDO (2). Só o primeiro é verde. A primeira e a última linha dizem qual foi, porque o
 * e-mail do GitHub é igual para os dois vermelhos.
 *
 * O NPM RODA NUMA PASTA TEMPORÁRIA, só com cópia do `package.json` e do `package-lock.json`,
 * sem shell e com o ambiente por lista: nenhuma chave chega a ele, e o `.npmrc` da pessoa, o
 * da máquina e o do projeto não valem. Vale o embutido na instalação do npm, que muda quem pode
 * escrever na pasta em que o Node está instalado. O que se decide está em
 * ./avisar-dependencias/funcoes.mjs.
 *
 * SEMPRE EXECUTA: não há teste de "fui chamado direto?".
 */
import { spawnSync } from 'node:child_process'
import { copyFileSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import * as caminho from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  acharNpm,
  executar,
  linhasDeNaoConferido,
  montarPedido,
  MOTIVO,
  SAIDA,
} from './avisar-dependencias/funcoes.mjs'

const RAIZ = caminho.resolve(caminho.dirname(fileURLToPath(import.meta.url)), '..')
const LISTA = 'package-lock.json'
const imprimir = (linha) => console.log(linha)

function lerLista() {
  try {
    return readFileSync(caminho.join(RAIZ, LISTA), 'utf8')
  } catch {
    return ''
  }
}

// Uma chamada ao npm. O código de saída dele não é lido: ele não separa aviso de serviço fora. A
// saída de erro é lida só para achar a prova da consulta, e nunca é impressa.
function pedirAoNpm(npm, textoDaLista) {
  const pasta = mkdtempSync(caminho.join(tmpdir(), 'liacup-aviso-'))
  try {
    writeFileSync(caminho.join(pasta, LISTA), textoDaLista)
    copyFileSync(caminho.join(RAIZ, 'package.json'), caminho.join(pasta, 'package.json'))
    const { argumentos, opcoes } = montarPedido({ npm, pasta, ambiente: process.env, caminho })
    const r = spawnSync(process.execPath, argumentos, opcoes)
    return {
      terminou: r.error === undefined && r.signal === null,
      saida: r.stdout ?? '',
      saidaDeErro: r.stderr ?? '',
    }
  } finally {
    try {
      rmSync(pasta, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
    } catch {
      /* A pasta é temporária e sem segredo: o que sobrou dela não muda o resultado. */
    }
  }
}

try {
  const textoDaLista = lerLista()
  const npm = acharNpm({ executavel: process.execPath, caminho, existe: existsSync })
  process.exitCode = executar({
    textoDaLista,
    pedir: npm === null ? null : () => pedirAoNpm(npm, textoDaLista),
    imprimir,
  })
} catch {
  // Sem a mensagem do erro: ela pode citar o que veio de fora.
  linhasDeNaoConferido(MOTIVO.ERRO).forEach(imprimir)
  process.exitCode = SAIDA.NAO_CONFERIDO
}
