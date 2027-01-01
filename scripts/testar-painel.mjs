#!/usr/bin/env node
/*
 * A SUÍTE DO PAINEL, COM CONTAS DE VERDADE (change entrar-no-painel, 4.1, D6).
 *
 * Uso:
 *   npm run test:painel         no projeto de TESTE, com as chaves de teste do `.env`
 *   npm run test:painel:local   num banco local criado na hora, sem segredo nenhum. Pede o
 *                               Docker ligado, como o test:banco:local
 *
 * Para a suíte inteira, `npm run test:painel:local -- --parte=juntos` e depois `--parte=em-serie`: num comando só, ela
 * encosta no limite de 10 minutos (edital-como-arquivo, Q5). No CI, cada job roda uma,
 * e grava os números para o Verificacoes somar. As partes estão em ./testar-painel/partes.mjs.
 *
 * SÓ ALGUNS ARQUIVOS (encurtar-os-testes, D3): `npm run test:painel:local -- --arquivo=a-edital.painel.ts`, com
 * quantos `--arquivo` se quiser e o nome inteiro, sem pasta. Só no banco local, sem `--parte`, e nunca no CI.
 * Pedido que não vale para com o código 2, antes do banco e da compilação. A conferência do fim roda por último, se os
 * que rodam juntos passarem. VERDE AQUI NÃO É VERDE DA SUÍTE: a saída diz que foi só uma parte, e o CI roda tudo.
 *
 * Para quem não programa: abre o site de verdade num navegador, entra, erra a senha, sai, e confere
 * que quem não deve entrar não entra. As contas nascem e morrem na execução, com senha sorteada.
 *
 * PRODUÇÃO É RECUSADA ANTES DE QUALQUER PEDIDO: `test:painel` só aceita o projeto de teste, com os
 * dois endereços do `.env` conferidos, e `test:painel:local`, só a própria máquina.
 *
 * O QUE FAZ: compila uma cópia do site em `out/`, sem o `.env` e sem endereço de banco nenhum; conta
 * as contas do projeto; registra a prova da contagem do sal sorteado, sem a qual ninguém entraria;
 * roda o Playwright com o playwright.painel.config.ts; apaga a prova e o que os testes deixaram,
 * mesmo com falha; conta de novo, e os números têm de ser os mesmos; e apaga a cópia. No banco
 * local, a compilação corre enquanto o banco sobe. Não usa o `.next`: pode rodar junto do e2e.
 *
 * UM MINUTO ENTRE DUAS EXECUÇÕES do `test:painel`: o serviço de contas da hospedagem aceita 150
 * entradas a cada 5 minutos, e recusa antes disso quem as pede todas juntas. Os testes esperam a vez,
 * e por isso ela demora mais que a local. Se ele recusar, a saída mostra o 429 no registro.
 *
 * NADA DO QUE SE DIGITA FICA GRAVADO: sem rastro, vídeo, print nem relatório, e isso é conferido no
 * fim. Chave, sal e a credencial do protótipo saem mascarados de toda linha, e também o código do
 * link de troca da senha, que o Playwright citaria com o endereço da página.
 *
 * TRÊS CÓDIGOS DE SAÍDA (RP-12): 0, tudo passou; 1, algo rodou e falhou; 2, a suíte não rodou. As
 * regras estão em ./testar-painel/funcoes.mjs.
 */
import { spawn } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import { existsSync, mkdirSync, openSync, readdirSync, readFileSync, rmSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { lerCredencialDoPrototipo } from '../tests/credencial-do-prototipo.mjs'
import { lerArquivos } from './arquivo-de-variaveis/funcoes.mjs'
import { executar as executarNoBancoLocal } from './banco-local/funcoes.mjs'
import {
  apagarPasta,
  ARQUIVOS_DA_CONFIG,
  criarPasta,
  montarAmbiente,
  rodarCli,
  rodarPrograma,
} from './cli-do-supabase/funcoes.mjs'
import { abrirContas } from './testar-painel/contas.mjs'
import { executar, lerDaMaquina, lerDoProjetoDeTeste, SAIDA } from './testar-painel/funcoes.mjs'
import {
  lerArquivosPedidos,
  lerOpcoes,
  nomeDaSuite,
  palavrasDoBancoLocal,
  rodadasDaParte,
  rodadasDosArquivos,
} from './testar-painel/partes.mjs'
import { abrirProvas } from './testar-painel/provas.mjs'

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..')
/* A opção interna é a segunda metade do modo local: o banco já está de pé. */
const argumentos = process.argv.slice(2)
const { modo, parte, arquivos, recusa } =
  lerArquivosPedidos(argumentos, readdirSync(join(RAIZ, 'tests/painel'))) ?? lerOpcoes(argumentos)
const local = modo !== 'teste'

const PASTA = join(RAIZ, 'out', local ? 'painel-local' : 'painel-teste')
const RESULTADO = join(PASTA, 'construcao.json')
const RESTOS = join(PASTA, 'resultados')
const env = montarAmbiente(process.env)
const imprimir = (linha) => console.log(linha)

let fimDaConstrucao = Promise.resolve()

/* As duas saídas vão para um arquivo: no modo local, este processo fica parado esperando o banco. */
function iniciarConstrucao() {
  mkdirSync(PASTA, { recursive: true })
  rmSync(RESULTADO, { force: true })
  const saida = openSync(join(PASTA, 'construcao.txt'), 'w')
  const construir = join(RAIZ, 'scripts/testar-painel/construir.mjs')
  const filho = spawn(process.execPath, [construir, PASTA], {
    cwd: RAIZ,
    env,
    stdio: ['ignore', saida, saida],
    windowsHide: true,
  })
  fimDaConstrucao = new Promise((pronto) => filho.once('close', pronto).once('error', pronto))
}

async function esperarConstrucao() {
  const limite = performance.now() + 240_000
  while (!existsSync(RESULTADO)) {
    if (performance.now() > limite) return { codigo: null, saida: 'a compilação não terminou' }
    await new Promise((pronto) => setTimeout(pronto, 100))
  }
  const { codigo } = JSON.parse(readFileSync(RESULTADO, 'utf8'))
  return { codigo, saida: readFileSync(join(PASTA, 'construcao.txt'), 'utf8') }
}

/*
 * O que os servidores do site registraram do painel, de uma lista fechada de motivos: é onde se vê
 * que uma falha veio do serviço de contas, por exemplo do limite de entradas dele (429).
 */
function contarRegistro() {
  const vezes = new Map()
  for (const arquivo of readdirSync(PASTA).filter((nome) => /^registro-.+\.txt$/.test(nome)))
    for (const linha of readFileSync(join(PASTA, arquivo), 'utf8').split(/\r?\n/)) {
      if (!linha.startsWith('[painel] ')) continue
      const chave = `${arquivo.slice('registro-'.length, -'.txt'.length)}: ${linha}`
      vezes.set(chave, (vezes.get(chave) ?? 0) + 1)
    }
  return [...vezes].map(([chave, quantas]) => `registro do servidor ${chave} · ${quantas} vez(es)`)
}

/* O código nasce num teste, e aqui não se sabe qual é: sai o que vier depois de `codigo=`. */
const semOCodigo = (linha) => linha.replace(/(codigo(?:=|%3D))[\w-]+/gi, '$1[oculto]')

/* O que cada rodada gravou. O Playwright esvazia a pasta ao começar outra: olhar só no fim não veria. */
const restos = []

/* As rodadas, uma depois da outra. A primeira que falha para, e é dela o código. */
async function rodarSuite(opcoes) {
  let suite = { codigo: null }
  for (const rodada of arquivos ? rodadasDosArquivos(arquivos) : rodadasDaParte(parte)) {
    suite = await rodarPlaywright(opcoes, rodada)
    restos.push(...listarRestos())
    if (suite.codigo !== 0) break
  }
  return suite
}

function rodarPlaywright({ acesso, sal, execucao, dizer: dizerInteira }, { argumentos, grava }) {
  const dizer = (linha) => dizerInteira(semOCodigo(linha))
  const variaveis = {
    SUPABASE_TESTE_URL: acesso.endereco,
    SUPABASE_TESTE_ANON_KEY: acesso.publica,
    SUPABASE_TESTE_SERVICE_ROLE_KEY: acesso.secreta,
    SAL_DO_RESUMO_DE_ORIGEM: sal,
    SUITE_DO_PAINEL_PASTA: PASTA,
    SUITE_DO_PAINEL_PORTA: local ? '3100' : '3110',
    SUITE_DO_PAINEL_EXECUCAO: execucao,
    ...(grava && { CONTAGEM_DO_PAINEL: join(RAIZ, grava) }),
    /* Só nasce aqui: o ambiente é montado por lista, e uma posta por fora não passa. */
    ...(arquivos && { ARQUIVOS_DO_PAINEL: arquivos.join(',') }),
  }
  const playwright = join(RAIZ, 'node_modules/@playwright/test/cli.js')
  return new Promise((pronto) => {
    const filho = spawn(
      process.execPath,
      [playwright, 'test', '--config', 'playwright.painel.config.ts', ...argumentos],
      {
        cwd: RAIZ,
        env: montarAmbiente(process.env, { acrescentar: variaveis }),
        stdio: ['ignore', 'pipe', 'pipe'],
        windowsHide: true,
      }
    )
    for (const fluxo of [filho.stdout, filho.stderr]) {
      let resto = ''
      fluxo.setEncoding('utf8').on('data', (pedaco) => {
        const linhas = (resto + pedaco).split(/\r?\n/)
        resto = linhas.pop() ?? ''
        linhas.forEach(dizer)
      })
      fluxo.on('end', () => resto !== '' && dizer(resto))
    }
    filho.once('error', () => pronto({ codigo: null }))
    filho.once('close', (codigo) => {
      contarRegistro().forEach(dizer)
      pronto({ codigo })
    })
  })
}

/*
 * Os arquivos que o Playwright deixou: rastro, print, vídeo ou o texto da tela. Não contam a lista
 * de testes que falharam nem a cópia da mensagem de falha, a mesma que sai no terminal.
 */
const semATela = (caminho) =>
  caminho.endsWith('.last-run.json') ||
  (caminho.endsWith('error-context.md') &&
    !readFileSync(caminho, 'utf8').includes('# Page snapshot'))
const listarRestos = () =>
  existsSync(RESTOS)
    ? readdirSync(RESTOS, { recursive: true, withFileTypes: true })
        .filter((entrada) => entrada.isFile())
        .filter((entrada) => !semATela(join(entrada.parentPath, entrada.name)))
        .map(({ name }) => name)
    : []

const rodarNoProjeto = () =>
  executar({
    nome: nomeDaSuite(arquivos),
    ler: () => (local ? lerDaMaquina(process.env) : lerDoProjetoDeTeste(lerArquivos(RAIZ))),
    segredosDaTela: lerCredencialDoPrototipo(
      readFileSync(join(RAIZ, 'prototipo/Portal-LIACUP.html'), 'utf8')
    ),
    sortear: () => randomBytes(32).toString('base64url'),
    execucao: randomBytes(4).toString('hex'),
    abrirContas: (acesso, execucao) =>
      abrirContas(acesso, { execucao, lista: join(PASTA, 'contas.txt') }),
    abrirProvas: (acesso, daExecucao) => abrirProvas(acesso, daExecucao),
    iniciarConstrucao: modo === 'teste' ? iniciarConstrucao : () => {},
    esperarConstrucao,
    rodarSuite,
    listarRestos: () => restos,
    imprimir,
  })

/* O banco local sobe, roda a segunda metade deste comando e é apagado, com sucesso ou com falha. */
function rodarComBancoLocal() {
  iniciarConstrucao()
  const palavras = palavrasDoBancoLocal(arquivos)
  return executarNoBancoLocal({
    config: readFileSync(join(RAIZ, 'supabase/config.toml'), 'utf8'),
    /* O painel não lê dado nenhum do banco: só as contas e a contagem de tentativas. */
    seed: null,
    migracoes: readdirSync(join(RAIZ, 'supabase/migrations')).filter((a) => a.endsWith('.sql')),
    criarPasta: () => criarPasta(RAIZ, [...ARQUIVOS_DA_CONFIG, 'supabase/migrations']),
    apagarPasta,
    rodarCli: (argumentos, pasta) => rodarCli(RAIZ, argumentos, { pasta, env }),
    rodarDocker: (argumentos, entrada) =>
      rodarPrograma('docker', argumentos, { pasta: RAIZ, env, entrada }),
    etapas: (_opcoes, variaveis) => [
      [
        palavras.etapa,
        () =>
          rodarPrograma(
            process.execPath,
            [
              join(RAIZ, 'scripts/testar-painel.mjs'),
              '--no-banco-local',
              ...(parte ? [`--parte=${parte}`] : []),
              ...(arquivos ?? []).map((nome) => `--arquivo=${nome}`),
            ],
            { pasta: RAIZ, env: montarAmbiente(process.env, { acrescentar: variaveis }) }
          ),
      ],
    ],
    palavras,
    imprimir,
  })
}

/* Ctrl+C chega a todos os processos: a suíte para, e aqui ainda se apagam as contas. */
process.on('SIGINT', () => {})

try {
  if (modo === undefined) {
    if (recusa) imprimir(`Pedido recusado, e nada rodou: ${recusa}`)
    imprimir(
      'Uso: npm run test:painel, ou npm run test:painel:local. Inteira, a local em duas vezes, com -- --parte=<nome>; só alguns arquivos, com -- --arquivo=<nome>.painel.ts.'
    )
    process.exitCode = SAIDA.NAO_EXECUTADA
  } else process.exitCode = modo === 'local' ? rodarComBancoLocal() : await rodarNoProjeto()
} catch {
  // A mensagem do erro não é mostrada: ela pode citar uma chave.
  imprimir(`=== NAO EXECUTADA — ${nomeDaSuite(arquivos)} ===`)
  imprimir('  O comando parou por um erro que ele não previu. Nada foi provado sobre o painel.')
  process.exitCode = SAIDA.NAO_EXECUTADA
} finally {
  /* A pasta só se apaga com a compilação parada, mesmo quando o banco nem subiu. */
  await fimDaConstrucao
  if (modo === 'teste' || modo === 'local') apagarPasta(PASTA)
}
