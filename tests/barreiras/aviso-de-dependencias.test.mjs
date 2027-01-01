/*
 * @vitest-environment node
 *
 * O teste do aviso semanal de dependências (change aviso-semanal-de-dependencias, D1 a D4).
 *
 * NENHUM CASO FAZ PEDIDO À REDE. As funções recebem um npm falso, que devolve um relatório
 * montado aqui. Quando o script de verdade roda, o `spawnSync` dele é trocado antes por um que
 * só anota a chamada. Os outros processos são um `npm-cli.js` falso e o npm desta máquina, só com
 * `--version`, `prefix` e `config get`, que leem o disco e não pedem nada à rede.
 *
 * O FLUXO É LIDO linha a linha, e cada defeito é plantado numa cópia em memória dele: o teste
 * cobra que a cópia seja recusada pelo motivo certo (RP-12).
 */
import { spawnSync } from 'node:child_process'
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import * as caminhoDaqui from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { afterAll, describe, expect, it } from 'vitest'
import {
  acharNpm,
  descreverPacote,
  executar,
  LIMITE_DA_SAIDA,
  montarAmbiente,
  montarPedido,
  MOTIVO,
  NOMES_DO_SISTEMA,
  ondeChega,
  SAIDA,
  TEMPO_LIMITE_MS,
} from '../../scripts/avisar-dependencias/funcoes.mjs'

const { join } = caminhoDaqui
const daRaiz = (caminho) => fileURLToPath(new URL(`../../${caminho}`, import.meta.url))
const ler = (caminho) => readFileSync(daRaiz(caminho), 'utf8')

let casos = 0
let execucoes = 0
const caso = (nome, corpo, prazo) =>
  it(
    nome,
    () => {
      corpo()
      casos++
    },
    prazo
  )
// Só para os casos que abrem processos: na suíte inteira, um deles passou dos 5 s do Vitest.
const PRAZO_COM_PROCESSOS = 30_000

const pastas = []
function pastaNova() {
  const pasta = mkdtempSync(join(tmpdir(), 'aviso-teste-'))
  pastas.push(pasta)
  return pasta
}
afterAll(() => pastas.forEach((pasta) => rmSync(pasta, { recursive: true, force: true })))

const CODIGO = { 'SEM AVISO': 0, 'COM AVISO': 1, 'NAO CONFERIDO': 2 }
// O texto livre dos avisos simulados: não pode aparecer em linha nenhuma.
const TEXTO_DO_NPM = 'TEXTO-DO-NPM-QUE-NAO-PODE-SAIR'
const ENDERECO = 'https://github.com/advisories/GHSA-35jh-r3h4-6jhm'

// A lista do projeto, com um pacote de cada tipo.
const PACOTES = {
  '': { name: 'projeto' },
  'node_modules/do-site': { version: '1.0.0' },
  'node_modules/opcional-do-site': { version: '1.0.0', optional: true },
  'node_modules/de-dev': { version: '1.0.0', dev: true },
  'node_modules/outro-de-dev': { version: '1.0.0', dev: true },
  'node_modules/dev-opcional': { version: '1.0.0', devOptional: true },
}
const LISTA = JSON.stringify({ lockfileVersion: 3, packages: PACOTES })

const aviso = (severity, extra = {}) => ({
  name: 'do-site',
  severity,
  via: [{ title: `::error::${TEXTO_DO_NPM}`, url: ENDERECO, severity }],
  nodes: ['node_modules/do-site'],
  fixAvailable: true,
  ...extra,
})

// O relatório do npm, com as contas certas para os avisos dados.
function relatorio(...avisos) {
  const contas = { info: 0, low: 0, moderate: 0, high: 0, critical: 0, total: avisos.length }
  for (const { severity } of avisos) contas[severity] = (contas[severity] ?? 0) + 1
  return {
    auditReportVersion: 2,
    vulnerabilities: Object.fromEntries(avisos.map((um, i) => [`pacote-${i}`, um])),
    metadata: { vulnerabilities: contas, dependencies: { total: 834 } },
  }
}
// O que o npm 10.9.7 e o 11.17.0 escreveram na saída de erro em 01/01/2027, com a consulta certa.
const BULK = 'https://registry.npmjs.org/-/npm/v1/security/advisories/bulk'
const ANTIGA = 'https://registry.npmjs.org/-/npm/v1/security/audits/quick'
const PROVA = `npm http fetch POST 200 ${BULK} 321ms`
const respondeu = (valor, saidaDeErro = `${PROVA}\n`) => ({
  terminou: true,
  saida: typeof valor === 'string' ? valor : JSON.stringify(valor),
  saidaDeErro,
})
// O que o npm 10.9.7 devolveu com o serviço fora, em 01/01/2027. O código dele também é 1.
const SERVICO_FORA = respondeu(
  { message: `request failed ${TEXTO_DO_NPM}`, error: { summary: '', detail: '' } },
  `npm warn audit request to ${ANTIGA} failed, reason: ${TEXTO_DO_NPM}\nnpm error audit endpoint\n`
)

// As conferências que valem para toda saída: as pontas dizem o resultado, e nada vira comando.
function conferirSaida(linhas, codigo) {
  const resultado = /^=== (.+) — pacotes do projeto ===$/.exec(linhas[0])?.[1]
  expect(CODIGO[resultado]).toBe(codigo)
  expect(linhas.at(-1).startsWith(`${resultado} · pacotes conferidos: `)).toBe(true)
  for (const linha of linhas) {
    expect(linha).not.toMatch(/[\r\n]/)
    expect(linha).not.toContain('::')
    expect(linha).not.toContain(TEXTO_DO_NPM)
  }
  execucoes++
  return resultado
}

// Uma execução com o npm falso. A última resposta vale para as chamadas seguintes.
function rodar(respostas, { lista = LISTA } = {}) {
  let chamadas = 0
  const linhas = []
  const pedir = () => respostas[Math.min(++chamadas, respostas.length) - 1]
  const codigo = executar({
    textoDaLista: lista,
    pedir: respostas === null ? null : pedir,
    imprimir: (linha) => linhas.push(linha),
  })
  return {
    codigo,
    resultado: conferirSaida(linhas, codigo),
    chamadas,
    linhas,
    saida: linhas.join('\n'),
  }
}

describe('SEM AVISO e COM AVISO', () => {
  caso('os três códigos são 0, 1 e 2', () => {
    expect(SAIDA).toEqual({ SEM_AVISO: 0, COM_AVISO: 1, NAO_CONFERIDO: 2 })
  })
  caso('nenhum aviso: verde, com o número de pacotes, numa chamada só', () => {
    const r = rodar([respondeu(relatorio())])
    expect([r.codigo, r.resultado, r.chamadas]).toEqual([0, 'SEM AVISO', 1])
    expect(r.linhas.at(-1)).toContain('pacotes conferidos: 834')
  })
  caso('só avisos menores: verde, e cada gravidade sai contada', () => {
    const r = rodar([
      respondeu(relatorio(aviso('moderate'), aviso('moderate'), aviso('low'), aviso('info'))),
    ])
    expect([r.codigo, r.resultado]).toEqual([0, 'SEM AVISO'])
    expect(r.saida).toContain('moderada: 2 · baixa: 1 · informativa: 1')
  })
  for (const [gravidade, nome] of [
    ['high', 'alta'],
    ['critical', 'crítica'],
  ]) {
    caso(`um aviso de gravidade ${nome}: vermelho, sem repetir a chamada`, () => {
      const r = rodar([respondeu(relatorio(aviso(gravidade), aviso('low')))])
      expect([r.codigo, r.resultado]).toEqual([1, 'COM AVISO'])
      expect(r.chamadas).toBe(1)
      expect(r.saida).toContain(
        `do-site · gravidade ${nome} · chega ao site · há versão corrigida, diz o npm · ${ENDERECO}`
      )
      expect(r.linhas.at(-1)).toContain('com aviso alto ou crítico: 1')
      expect(r.saida).toContain('baixa: 1')
    })
  }
  caso('só de desenvolvimento também deixa vermelho, e a saída diz isso', () => {
    const r = rodar([respondeu(relatorio(aviso('high', { nodes: ['node_modules/de-dev'] })))])
    expect(r.codigo).toBe(1)
    expect(r.saida).toContain('só de desenvolvimento')
  })
})

describe('NAO CONFERIDO: nunca verde, e dito que não é aviso de segurança', () => {
  const semResposta = { ...respondeu(relatorio()), terminou: false }
  const com = (mudar) => {
    const r = relatorio()
    mudar(r)
    return respondeu(r)
  }
  const FALHAS = [
    ['o serviço do npm fora', SERVICO_FORA, MOTIVO.SEM_RELATORIO],
    ['o npm não termina, mesmo com saída boa', semResposta, MOTIVO.SEM_RESPOSTA],
    ['uma saída vazia', respondeu(''), MOTIVO.SEM_RELATORIO],
    ['um JSON cortado', respondeu('{"auditReportVersion":2,'), MOTIVO.SEM_RELATORIO],
    ['o JSON nulo', respondeu('null'), MOTIVO.SEM_RELATORIO],
    ['outra versão', com((r) => (r.auditReportVersion = 3)), MOTIVO.SEM_RELATORIO],
    ['sem os avisos', com((r) => delete r.vulnerabilities), MOTIVO.SEM_RELATORIO],
    ['zero pacotes', com((r) => (r.metadata.dependencies.total = 0)), MOTIVO.ZERO_PACOTES],
    ['sem a conta dos pacotes', com((r) => delete r.metadata), MOTIVO.ZERO_PACOTES],
    ['gravidade desconhecida', respondeu(relatorio(aviso('urgente'))), MOTIVO.GRAVIDADE],
    ['gravidade com nome do JavaScript', respondeu(relatorio(aviso('toString'))), MOTIVO.GRAVIDADE],
    [
      'contas que não batem',
      com((r) => Object.assign(r.metadata.vulnerabilities, { high: 1, total: 1 })),
      MOTIVO.CONTAS,
    ],
  ]
  for (const [nome, resposta, motivo] of FALHAS) {
    caso(`${nome}: código 2, depois de uma repetição só`, () => {
      const r = rodar([resposta])
      expect([r.codigo, r.resultado, r.chamadas]).toEqual([2, 'NAO CONFERIDO', 2])
      expect(r.saida).toContain(motivo)
      expect(r.saida).toContain('Isto não é um aviso de segurança')
      expect(r.linhas.at(-1)).toContain('não é aviso de segurança')
      // Sem a prova da consulta, o motivo continua sendo o da falha.
      expect(rodar([{ ...resposta, saidaDeErro: '' }]).saida).toContain(motivo)
    })
  }

  /*
   * O relatório é bom, e falta a prova de que a consulta principal foi feita. O npm 10 troca
   * sozinho a principal pela antiga, que só leva os pacotes diretos, e não avisa.
   */
  const SEM_PROVA = [
    [
      'a consulta principal caiu e a antiga respondeu',
      `npm http fetch POST 400 ${BULK} 17ms\nnpm http fetch POST 200 ${ANTIGA} 3ms\n`,
    ],
    [
      'a principal respondeu algo que não se lê, e a antiga foi feita',
      `${PROVA}\nnpm http fetch POST 200 ${ANTIGA} 3ms\n`,
    ],
    ['nada foi perguntado (offline=true)', ''],
    ['código 503', PROVA.replace(' 200 ', ' 503 ')],
    ['código 201', PROVA.replace(' 200 ', ' 201 ')],
    ['outro servidor', PROVA.replace('registry.npmjs.org', '127.0.0.1:60220')],
    ['um servidor que começa igual', PROVA.replace('.org/', '.org.exemplo.invalid/')],
    ['um ponto trocado no endereço', PROVA.replace('registry.npmjs', 'registry-npmjs')],
    ['sem https', PROVA.replace('https:', 'http:')],
    ['outro método', PROVA.replace('POST', 'GET')],
    ['texto antes', `x ${PROVA}`],
    ['texto depois', `${PROVA} x`],
    ['sem o tempo', PROVA.replace(' 321ms', '')],
    ['a linha partida em duas', PROVA.replace(' 200 ', ' 200\n')],
  ]
  for (const [nome, saidaDeErro] of SEM_PROVA) {
    caso(`sem a prova da consulta, ${nome}: código 2, com ou sem aviso alto`, () => {
      for (const dados of [relatorio(), relatorio(aviso('high'))]) {
        const r = rodar([respondeu(dados, saidaDeErro)])
        expect([r.codigo, r.resultado, r.chamadas]).toEqual([2, 'NAO CONFERIDO', 2])
        expect(r.saida).toContain(MOTIVO.SEM_PROVA)
        expect(r.saida).not.toContain('do-site')
      }
    })
  }
  caso('a prova vale com \\r\\n e no meio de outras linhas do npm', () => {
    const outra = 'npm http fetch GET 200 https://registry.npmjs.org/lodash 40ms'
    for (const fim of ['\n', '\r\n']) {
      const r = rodar([respondeu(relatorio(), [outra, PROVA, outra, ''].join(fim))])
      expect([r.codigo, r.chamadas]).toEqual([0, 1])
    }
  })

  const LISTAS = [
    ['falta', ''],
    ['não se lê', '{"packages":'],
    ['não traz pacotes', '{"packages":{"":{}}}'],
  ]
  for (const [nome, lista] of LISTAS) {
    caso(`o package-lock.json ${nome}: código 2, sem chamar o npm`, () => {
      const r = rodar([respondeu(relatorio())], { lista })
      expect([r.codigo, r.chamadas]).toEqual([2, 0])
      expect(r.saida).toContain(MOTIVO.SEM_LISTA)
    })
  }
  caso('o npm não é achado: código 2', () => {
    const r = rodar(null)
    expect(r.codigo).toBe(2)
    expect(r.saida).toContain(MOTIVO.SEM_NPM)
  })
  caso('a segunda chamada responde: vale o resultado dela', () => {
    const verde = rodar([SERVICO_FORA, respondeu(relatorio())])
    expect([verde.codigo, verde.chamadas]).toEqual([0, 2])
    const vermelha = rodar([semResposta, respondeu(relatorio(aviso('high')))])
    expect([vermelha.codigo, vermelha.chamadas]).toEqual([1, 2])
  })
})

describe('onde o pacote chega', () => {
  const ONDE = {
    site: 'chega ao site',
    desconhecido: 'não deu para saber se chega ao site',
    opcional: 'de desenvolvimento, ou opcional no site',
    dev: 'só de desenvolvimento',
  }
  // Os nomes curtos viram caminhos da lista; `fora` não está nela.
  const CASOS = [
    [['do-site'], ONDE.site],
    [['opcional-do-site'], ONDE.site],
    [['de-dev', 'outro-de-dev'], ONDE.dev],
    [['dev-opcional'], ONDE.opcional],
    [['fora'], ONDE.desconhecido],
    [['toString'], ONDE.desconhecido],
    [[], ONDE.desconhecido],
    [['de-dev', 'dev-opcional', 'fora', 'do-site'], ONDE.site],
    [['de-dev', 'dev-opcional', 'fora'], ONDE.desconhecido],
    [['de-dev', 'dev-opcional'], ONDE.opcional],
  ]
  for (const [nomes, esperado] of CASOS) {
    caso(`[${nomes.join(', ')}]: ${esperado}`, () => {
      const caminhos = nomes.map((nome) => `node_modules/${nome}`)
      expect(ondeChega(caminhos, PACOTES)).toBe(esperado)
      expect(ondeChega(caminhos.reverse(), PACOTES)).toBe(esperado)
    })
  }
  caso('caminhos que não são lista, ou com nome do JavaScript: não deu para saber', () => {
    for (const caminhos of [undefined, null, 'node_modules/de-dev', ['toString'], [null]]) {
      expect(ondeChega(caminhos, PACOTES)).toBe(ONDE.desconhecido)
    }
  })
})

describe('a linha de cada pacote só traz texto em formato fixo', () => {
  const NOMES_FORA = [
    '::error::x',
    'nome com espaço',
    'a\n::error::x',
    'do-site\n',
    '@dono/a/b',
    'x'.repeat(215),
    '',
    7,
    undefined,
  ]
  caso('nome fora do formato: não sai, e o pacote continua contado', () => {
    for (const name of NOMES_FORA) {
      const r = rodar([respondeu(relatorio(aviso('high', { name })))])
      expect(r.codigo).toBe(1)
      expect(r.saida).toContain('  nome fora do formato · gravidade alta')
      expect(r.linhas.at(-1)).toContain('com aviso alto ou crítico: 1')
    }
  })
  caso('nome com dono, e nome antigo com maiúscula: saem', () => {
    for (const name of ['@next/env', 'JSONStream', 'lodash.merge']) {
      expect(descreverPacote(aviso('high', { name }), PACOTES).startsWith(`${name} · `)).toBe(true)
    }
  })
  caso('endereço fora do formato: não sai, e o pacote continua contado', () => {
    const ENDERECOS_FORA = [
      'https://exemplo.invalid/GHSA-35jh-r3h4-6jhm',
      'http://github.com/advisories/GHSA-35jh-r3h4-6jhm',
      `${ENDERECO}?x=1`,
      `${ENDERECO}\n::error::x`,
      'https://github.com/advisories/::error::x',
      7,
    ]
    for (const url of ENDERECOS_FORA) {
      const r = rodar([respondeu(relatorio(aviso('high', { via: [{ url }, 'outro', null] })))])
      expect(r.codigo).toBe(1)
      expect(r.saida).not.toMatch(/https?:/)
      expect(r.saida).toContain('do-site · gravidade alta')
    }
  })
  caso('o mesmo endereço em dois avisos sai uma vez', () => {
    const via = [{ url: ENDERECO }, { url: ENDERECO }]
    expect(descreverPacote(aviso('high', { via }), PACOTES).split(ENDERECO)).toHaveLength(2)
  })
  caso('a versão corrigida: só há quando o npm diz', () => {
    const linha = (fixAvailable) => descreverPacote(aviso('high', { fixAvailable }), PACOTES)
    for (const sim of [true, { name: TEXTO_DO_NPM, version: '::error::' }]) {
      expect(linha(sim)).toContain('há versão corrigida, diz o npm')
      expect(linha(sim)).not.toMatch(/::|TEXTO/)
    }
    for (const nao of [false, undefined]) {
      expect(linha(nao)).toContain('ainda não há versão corrigida')
    }
  })
})

describe('a chamada ao npm', () => {
  // Nomes do projeto, do npm e do Node que não podem chegar ao processo filho.
  const PROIBIDOS = {
    NOME_QUALQUER: 'valor-falso',
    SUPABASE_SERVICE_ROLE_KEY: 'valor-falso',
    npm_config_registry: 'http://registro.invalid/',
    NODE_OPTIONS: '--no-warnings',
    NODE_ENV: 'production',
  }
  const ambiente = { PATH: 'p', HOME: 'h', TEMP: tmpdir(), TMPDIR: tmpdir(), ...PROIBIDOS }

  caso('o ambiente vai por lista: nenhum outro nome chega', () => {
    const recebido = montarAmbiente(ambiente)
    expect(Object.keys(recebido).sort()).toEqual(['HOME', 'PATH', 'TEMP', 'TMPDIR'])
    for (const nome of Object.keys(PROIBIDOS)) expect(NOMES_DO_SISTEMA).not.toContain(nome)
  })
  caso('os lugares do npm no Windows e no Linux, e nenhum quando ele não existe', () => {
    const { win32, posix } = caminhoDaqui
    const achar = (executavel, caminho, lugar) =>
      acharNpm({ executavel, caminho, existe: (um) => um === lugar })
    const noWindows = 'C:\\nodejs\\node_modules\\npm\\bin\\npm-cli.js'
    const noLinux = '/opt/node/22/x64/lib/node_modules/npm/bin/npm-cli.js'
    expect(achar('C:\\nodejs\\node.exe', win32, noWindows)).toBe(noWindows)
    expect(achar('/opt/node/22/x64/bin/node', posix, noLinux)).toBe(noLinux)
    expect(achar('/usr/bin/node', posix, noLinux)).toBeNull()
  })
  caso(
    'o npm desta máquina é achado, e roda sem shell',
    () => {
      const npm = acharNpm({
        executavel: process.execPath,
        caminho: caminhoDaqui,
        existe: existsSync,
      })
      expect(npm).not.toBeNull()
      const r = spawnSync(process.execPath, [npm, '--version'], {
        encoding: 'utf8',
        shell: false,
        env: montarAmbiente(process.env),
        timeout: 30_000,
      })
      expect(r.status).toBe(0)
      expect(r.stdout).toMatch(/^\d+\.\d+\.\d+\s*$/)
    },
    PRAZO_COM_PROCESSOS
  )

  // Confere uma chamada, pelos argumentos e pelo ambiente que o processo filho recebeu.
  function conferirChamada({ argumentos, env, pasta }) {
    expect(argumentos.slice(0, 3)).toEqual(['audit', '--json', '--package-lock-only'])
    expect(argumentos.filter((um) => um.startsWith('--registry'))).toEqual([
      '--registry=https://registry.npmjs.org/',
    ])
    // Sem isto o npm não escreve a prova da consulta, ou a escreve com cor.
    expect(argumentos).toEqual(expect.arrayContaining(['--loglevel=http', '--color=false']))
    expect(argumentos.filter((um) => um.startsWith('--prefix'))).toEqual([`--prefix=${pasta}`])
    for (const arquivo of ['userconfig', 'globalconfig']) {
      const valor = argumentos.find((um) => um.startsWith(`--${arquivo}=`))
      expect(valor).toContain(pasta)
      expect(existsSync(valor.split('=')[1])).toBe(false)
    }
    for (const nome of Object.keys(PROIBIDOS)) expect(Object.keys(env)).not.toContain(nome)
  }

  caso(
    'um npm falso recebe o registro oficial e só o ambiente da lista',
    () => {
      const pasta = pastaNova()
      const npm = join(pasta, 'npm-cli.js')
      writeFileSync(
        npm,
        'console.log(JSON.stringify({ argumentos: process.argv.slice(2), env: process.env }))'
      )
      const { argumentos, opcoes } = montarPedido({ npm, pasta, ambiente, caminho: caminhoDaqui })
      expect(opcoes).toMatchObject({
        cwd: pasta,
        shell: false,
        stdio: ['ignore', 'pipe', 'pipe'],
        timeout: TEMPO_LIMITE_MS,
        maxBuffer: LIMITE_DA_SAIDA,
      })
      expect(TEMPO_LIMITE_MS).toBe(60_000)
      const r = spawnSync(process.execPath, argumentos, opcoes)
      expect(r.status).toBe(0)
      conferirChamada({ ...JSON.parse(r.stdout), pasta })
    },
    PRAZO_COM_PROCESSOS
  )

  /*
   * O npm sobe pelas pastas de cima, e um `workspaces` que case com a temporária faria dele o
   * projeto, com o `.npmrc` de lá. Aqui roda o npm de verdade, com o pedido de verdade: só o
   * `audit` é trocado, por comandos que não usam a rede.
   */
  caso(
    'um projeto com workspaces na pasta de cima não toma o lugar do nosso',
    () => {
      const npm = acharNpm({
        executavel: process.execPath,
        caminho: caminhoDaqui,
        existe: existsSync,
      })
      const deCima = pastaNova()
      writeFileSync(join(deCima, 'package.json'), '{"name":"de-cima","workspaces":["*"]}')
      writeFileSync(join(deCima, 'package-lock.json'), LISTA)
      writeFileSync(join(deCima, '.npmrc'), 'offline=true\n')
      const pasta = join(deCima, 'liacup-aviso')
      mkdirSync(pasta)
      copyFileSync(daRaiz('package.json'), join(pasta, 'package.json'))

      const pedido = montarPedido({ npm, pasta, ambiente: process.env, caminho: caminhoDaqui })
      const perguntar = (comando, argumentos = pedido.argumentos) => {
        const trocados = argumentos.flatMap((um) => (um === 'audit' ? comando : [um]))
        expect(trocados).not.toContain('audit')
        const r = spawnSync(process.execPath, trocados, { ...pedido.opcoes, timeout: 30_000 })
        expect(r.status).toBe(0)
        return r.stdout.trim()
      }
      // O Windows pode dar o nome curto da pasta, e a temporária pode ser um link.
      const real = (um) => realpathSync.native(um)

      // A armadilha funciona: sem o `--prefix`, o projeto é o de cima.
      const semPrefixo = pedido.argumentos.filter((um) => !um.startsWith('--prefix'))
      expect(real(perguntar(['prefix'], semPrefixo))).toBe(real(deCima))

      expect(real(perguntar(['prefix']))).toBe(real(pasta))
      expect(perguntar(['config', 'get', 'offline'])).toBe('false')
    },
    PRAZO_COM_PROCESSOS
  )

  /*
   * O SCRIPT DE VERDADE, com o `spawnSync` trocado por um que anota a chamada na saída de erro
   * e devolve `resposta`. Roda numa cópia dos dois arquivos, com os arquivos do projeto dados.
   */
  function rodarScript(arquivos, resposta) {
    const raiz = pastaNova()
    for (const relativo of ['avisar-dependencias.mjs', 'avisar-dependencias/funcoes.mjs']) {
      mkdirSync(join(raiz, 'scripts', 'avisar-dependencias'), { recursive: true })
      copyFileSync(daRaiz(`scripts/${relativo}`), join(raiz, 'scripts', relativo))
    }
    for (const [nome, texto] of Object.entries(arquivos)) writeFileSync(join(raiz, nome), texto)
    const script = pathToFileURL(join(raiz, 'scripts', 'avisar-dependencias.mjs')).href
    const codigo = [
      "import filhos from 'node:child_process'",
      "import { readdirSync } from 'node:fs'",
      "import { syncBuiltinESMExports } from 'node:module'",
      'filhos.spawnSync = (programa, [, ...argumentos], opcoes) => {',
      '  const { cwd, env, shell } = opcoes',
      '  const arquivos = readdirSync(cwd).sort()',
      '  console.error(JSON.stringify({ programa, argumentos, pasta: cwd, env, shell, arquivos }))',
      `  return ${resposta}`,
      '}',
      'syncBuiltinESMExports()',
      `await import(${JSON.stringify(script)})`,
    ].join('\n')
    const r = spawnSync(process.execPath, ['--input-type=module', '-e', codigo], {
      env: ambiente,
      encoding: 'utf8',
      timeout: 30_000,
    })
    const linhasDaSaida = (texto) => texto.split(/\r?\n/).filter((linha) => linha !== '')
    const linhas = linhasDaSaida(r.stdout)
    // Na saída de erro só há a anotação das chamadas: outra linha não se lê, e o caso falha.
    const chamadas = linhasDaSaida(r.stderr).map((linha) => JSON.parse(linha))
    return { codigo: r.status, resultado: conferirSaida(linhas, r.status), linhas, chamadas }
  }
  const PROJETO = {
    'package.json': '{"name":"projeto"}',
    'package-lock.json': LISTA,
    '.npmrc': 'registry=http://registro.invalid/\nomit=dev\n',
  }
  const devolver = (valor, codigoDoNpm, stderr = `${PROVA}\n`) =>
    JSON.stringify({ status: codigoDoNpm, signal: null, stdout: JSON.stringify(valor), stderr })

  caso(
    'o script inteiro: sem shell, numa pasta sem o .npmrc, que some no fim',
    () => {
      const r = rodarScript(PROJETO, devolver(relatorio(), 0))
      expect([r.codigo, r.resultado]).toEqual([0, 'SEM AVISO'])
      expect(r.chamadas).toHaveLength(1)
      const [chamada] = r.chamadas
      expect(chamada.programa).toBe(process.execPath)
      expect(chamada.shell).toBe(false)
      expect(chamada.arquivos).toEqual(['package-lock.json', 'package.json'])
      expect(existsSync(chamada.pasta)).toBe(false)
      conferirChamada(chamada)
    },
    PRAZO_COM_PROCESSOS
  )
  caso(
    'o código do npm não decide: 1 sem aviso é verde, e 0 com aviso é vermelho',
    () => {
      expect(rodarScript(PROJETO, devolver(relatorio(), 1)).codigo).toBe(0)
      expect(rodarScript(PROJETO, devolver(relatorio(aviso('high')), 0)).codigo).toBe(1)
    },
    PRAZO_COM_PROCESSOS
  )
  caso(
    'o que o npm escreve na saída de erro não é impresso, com a prova ou sem ela',
    () => {
      const livre = `::error::${TEXTO_DO_NPM}`
      const com = rodarScript(PROJETO, devolver(relatorio(), 0, `${livre}\n${PROVA}\n${livre}\n`))
      expect([com.codigo, com.chamadas.length]).toEqual([0, 1])
      const sem = rodarScript(PROJETO, devolver(relatorio(aviso('high')), 1, livre))
      expect([sem.codigo, sem.chamadas.length]).toEqual([2, 2])
      expect(sem.linhas.join('\n')).toContain(MOTIVO.SEM_PROVA)
    },
    PRAZO_COM_PROCESSOS
  )
  caso(
    'o tempo esgotado e o sinal, mesmo com saída boa: código 2, com 2 chamadas',
    () => {
      const boa = JSON.stringify(JSON.stringify(relatorio()))
      for (const falha of [
        `{ status: null, signal: 'SIGKILL', stdout: ${boa} }`,
        `{ status: null, signal: null, error: new Error('x'), stdout: ${boa} }`,
      ]) {
        const r = rodarScript(PROJETO, falha)
        expect([r.codigo, r.chamadas.length]).toEqual([2, 2])
      }
    },
    PRAZO_COM_PROCESSOS
  )
  caso(
    'sem o package-lock.json: código 2, sem nenhuma chamada',
    () => {
      const r = rodarScript({ 'package.json': '{}' }, devolver(relatorio(), 0))
      expect([r.codigo, r.chamadas.length]).toEqual([2, 0])
    },
    PRAZO_COM_PROCESSOS
  )
  caso(
    'um erro não previsto: código 2, sem a mensagem do erro',
    () => {
      const r = rodarScript(PROJETO, `(() => { throw new Error('::error::${TEXTO_DO_NPM}') })()`)
      expect([r.codigo, r.resultado]).toEqual([2, 'NAO CONFERIDO'])
      expect(r.linhas.join('\n')).toContain(MOTIVO.ERRO)
    },
    PRAZO_COM_PROCESSOS
  )
})

/*
 * O que está errado num texto de fluxo, um motivo por defeito. Toda chave do arquivo é cobrada
 * pelo nome: a que ninguém previu também é defeito.
 */
const linhasDe = (texto) =>
  texto.split(/\r?\n/).filter((linha) => linha.trim() !== '' && !linha.trim().startsWith('#'))
const usosDe = (linhas) =>
  linhas.filter((linha) => /\buses:/.test(linha)).map((linha) => linha.trim().replace(/^- /, ''))

function defeitosDoFluxo(texto, textoDoCi) {
  const linhas = linhasDe(texto)
  const recuo = (linha) => linha.length - linha.trimStart().length
  // As linhas de dentro de uma chave, até a próxima do mesmo recuo.
  const dentroDe = (chave) => {
    const inicio = linhas.indexOf(chave)
    if (inicio === -1) return []
    const resto = linhas.slice(inicio + 1)
    const fim = resto.findIndex((linha) => recuo(linha) <= recuo(chave))
    return fim === -1 ? resto : resto.slice(0, fim)
  }
  const noRecuo = (n, bloco = linhas) => bloco.filter((linha) => recuo(linha) === n)
  const igual = (a, b) => JSON.stringify(a) === JSON.stringify(b)

  const defeitos = []
  const cobrar = (certo, defeito) => certo || defeitos.push(defeito)

  cobrar(
    igual(noRecuo(0), ['name: Aviso de dependencias', 'on:', 'permissions:', 'jobs:']),
    'chave no topo'
  )
  const gatilhos = dentroDe('on:')
  cobrar(igual(noRecuo(2, gatilhos), ['  schedule:', '  workflow_dispatch:']), 'gatilho')
  const agendas = noRecuo(4, gatilhos).map((linha) => /^ {4}- cron: '(.+)'$/.exec(linha)?.[1])
  cobrar(agendas.length === 1 && gatilhos.length === 3, 'agenda a mais ou campo no botão')
  const [minuto, hora, dia, mes, semana, ...sobra] = (agendas[0] ?? '').split(' ')
  cobrar(/^[1-5]?\d$/.test(minuto) && Number(minuto) !== 0, 'minuto')
  cobrar(
    /^(?:1?\d|2[0-3])$/.test(hora) &&
      igual([dia, mes, ...sobra], ['*', '*']) &&
      /^[0-6]$/.test(semana),
    'agenda não semanal'
  )
  cobrar(
    igual(dentroDe('permissions:'), ['  contents: read']) &&
      linhas.filter((linha) => /\bpermissions\b/.test(linha)).length === 1,
    'permissão'
  )
  const jobs = dentroDe('jobs:')
  cobrar(noRecuo(2, jobs).length === 1, 'mais de um job')
  cobrar(jobs.includes("    if: github.ref == 'refs/heads/main'"), 'condição da main')
  cobrar(jobs.includes('    timeout-minutes: 5'), 'tempo do job')
  const chavesDoJob = noRecuo(4, jobs).map((linha) => linha.trim().split(':')[0])
  cobrar(igual(chavesDoJob, ['name', 'if', 'runs-on', 'timeout-minutes', 'steps']), 'chave no job')
  cobrar(!linhas.some((linha) => /\bsecrets\b|\bvars\b|\$\{\{/.test(linha)), 'segredo ou variável')
  cobrar(!linhas.some((linha) => /\benvironment\b/.test(linha)), 'ambiente')
  cobrar(!linhas.some((linha) => /\benv\b/.test(linha)), 'env')

  const passos = dentroDe('    steps:')
  cobrar(noRecuo(6, passos).length === 3, 'número de passos')
  const chavesDosPassos = noRecuo(8, passos).map((linha) => linha.trim().split(':')[0])
  cobrar(igual(chavesDosPassos, ['uses', 'with', 'uses', 'with', 'run']), 'chave num passo')
  const comandos = linhas.filter((linha) => /\brun:/.test(linha)).map((linha) => linha.trim())
  cobrar(igual(comandos, ['run: node scripts/avisar-dependencias.mjs']), 'comando')
  const opcoes = noRecuo(10, passos).map((linha) => linha.trim())
  cobrar(opcoes.includes('persist-credentials: false'), 'credencial guardada')
  cobrar(
    igual(
      opcoes.filter((opcao) => !opcao.startsWith('persist-credentials')),
      ['node-version-file: .nvmrc', 'package-manager-cache: false']
    ),
    'opção de ação'
  )
  const doCi = usosDe(linhasDe(textoDoCi))
  const esperados = ['actions/checkout@', 'actions/setup-node@'].map((acao) =>
    doCi.find((uso) => uso.startsWith(`uses: ${acao}`))
  )
  cobrar(igual(usosDe(linhas), esperados), 'ação diferente da do CI')
  return defeitos
}

describe('o fluxo semanal, lido', () => {
  const FLUXO = ler('.github/workflows/aviso-de-dependencias.yml')
  const CI = ler('.github/workflows/ci.yml')

  caso('o fluxo do projeto não tem defeito, e roda o script que existe', () => {
    expect(defeitosDoFluxo(FLUXO, CI)).toEqual([])
    expect(existsSync(daRaiz('scripts/avisar-dependencias.mjs'))).toBe(true)
  })

  const CRON = "    - cron: '37 10 * * 1'"
  const COMANDO = 'run: node scripts/avisar-dependencias.mjs'
  const IF = "    if: github.ref == 'refs/heads/main'\n"
  const DEFEITOS = [
    [
      'alteração proposta',
      'gatilho',
      '  workflow_dispatch:',
      '  workflow_dispatch:\n  pull_request:',
    ],
    ['envio para ramo', 'gatilho', '  schedule:', '  push:\n  schedule:'],
    [
      'campo no botão',
      'agenda a mais ou campo no botão',
      '  workflow_dispatch:',
      '  workflow_dispatch:\n    inputs:',
    ],
    ['agenda diária', 'agenda não semanal', CRON, "    - cron: '37 10 * * *'"],
    ['minuto 0', 'minuto', CRON, "    - cron: '0 10 * * 1'"],
    ['sem a condição da main', 'condição da main', IF, ''],
    ['um segredo', 'segredo ou variável', COMANDO, `${COMANDO} \${{ secrets.NOME }}`],
    ['uma variável', 'segredo ou variável', COMANDO, `${COMANDO} \${{ vars.NOME }}`],
    ['um env', 'env', COMANDO, `${COMANDO}\n        env:\n          NOME: valor`],
    [
      'um environment',
      'ambiente',
      '    timeout-minutes: 5',
      '    timeout-minutes: 5\n    environment: producao',
    ],
    ['um npm ci', 'comando', COMANDO, `run: npm ci\n      - ${COMANDO}`],
    ['permissão ampliada', 'permissão', '  contents: read', '  contents: write'],
    [
      'permissão ampliada no job',
      'permissão',
      '    timeout-minutes: 5',
      '    timeout-minutes: 5\n    permissions: write-all',
    ],
    [
      'credencial guardada',
      'credencial guardada',
      'persist-credentials: false',
      'persist-credentials: true',
    ],
    [
      'ação com outro commit',
      'ação diferente da do CI',
      /checkout@[0-9a-f]{40}/,
      `checkout@${'a'.repeat(40)}`,
    ],
    ['falha ignorada', 'chave num passo', COMANDO, `${COMANDO}\n        continue-on-error: true`],
  ]
  for (const [nome, motivo, de, para] of DEFEITOS) {
    caso(`uma cópia com ${nome} é recusada`, () => {
      const copia = FLUXO.replace(de, () => para)
      expect(copia).not.toBe(FLUXO)
      expect(defeitosDoFluxo(copia, CI)).toContain(motivo)
    })
  }
})

// process.stdout, e não console.log, que o Vitest esconde.
afterAll(() => {
  process.stdout.write(
    `casos do aviso de dependências: ${casos} · saídas conferidas: ${execucoes}\n`
  )
})

// Roda por último: um arquivo sem caso também passaria.
it('o aviso de dependências conferiu pelo menos um caso', () => {
  expect(casos).toBeGreaterThan(0)
})
