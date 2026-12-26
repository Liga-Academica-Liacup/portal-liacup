/*
 * @vitest-environment node
 *
 * O teste de semear e migrar (change papeis-da-diretoria-no-banco-2, D2 e D3, tarefa 2.1).
 *
 * NENHUM CASO CHAMA A CLI NEM FAZ REDE. A CLI é falsa e só guarda o que recebeu; nos casos
 * que rodam o script como processo, o lançador da CLI e o `fetch` são trocados por falsos
 * que deixam uma marca no disco. Toda recusa confere que nada foi chamado.
 */
import { spawnSync } from 'node:child_process'
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { afterAll, describe, expect, it } from 'vitest'
import {
  apagarPasta,
  ARQUIVOS_DA_CONFIG,
  criarPasta,
  montarAmbiente,
  NOMES_DO_SISTEMA,
} from '../../scripts/cli-do-supabase/funcoes.mjs'
import { executar } from '../../scripts/escrever-no-banco/funcoes.mjs'
import { IDENTIFICADOR_DE_PRODUCAO, PROJETOS } from '../../scripts/projetos-do-banco/funcoes.mjs'

const RAIZ = fileURLToPath(new URL('../../', import.meta.url))
const junto = (...pedacos) => pedacos.join('')
const IDENTIFICADORES = { teste: 'testetestetestetestx', producao: 'producaoproducaoprox' }
const TOKEN = junto('sb', 'p_', 'fc_', 'T'.repeat(30))
const enderecoDe = (identificador) => `https://${identificador}.supabase.co`
const montarEnv = ({ teste, producao } = IDENTIFICADORES) =>
  `${PROJETOS.teste.endereco}=${enderecoDe(teste)}\n` +
  `${PROJETOS.producao.endereco}=${enderecoDe(producao)}\n`
const TROCADO = montarEnv({ teste: IDENTIFICADORES.producao, producao: IDENTIFICADORES.teste })

let recusas = 0

function rodar({ argumentos, env = montarEnv(), resposta = { codigo: 0, saida: '', erro: '' } }) {
  const chamadas = []
  const pastas = { criadas: [], apagadas: [] }
  const linhas = []
  const opcoes = {
    argumentos,
    lerEnv: () => env,
    criarPasta: (caminhos) => {
      pastas.criadas.push(caminhos)
      return 'pasta-falsa'
    },
    apagarPasta: (pasta) => pastas.apagadas.push(pasta),
    rodarCli: (recebidos, pasta) => {
      chamadas.push({ recebidos, pasta })
      if (resposta instanceof Error) throw resposta
      return resposta
    },
    imprimir: (linha) => linhas.push(linha),
    identificadorDeProducao: IDENTIFICADORES.producao,
  }
  let codigo
  try {
    codigo = executar(opcoes)
  } catch {
    codigo = 'lançou'
  }
  const saida = linhas.join('\n')
  for (const valor of [...Object.values(IDENTIFICADORES), TOKEN]) {
    expect(saida).not.toContain(valor)
  }
  return { codigo, chamadas, pastas, saida }
}

function recusado(opcoes) {
  const r = rodar(opcoes)
  expect([opcoes.argumentos, r.codigo]).toEqual([opcoes.argumentos, 2])
  expect([r.chamadas, r.pastas.criadas]).toEqual([[], []])
  expect(r.saida).toContain('Nenhum pedido foi feito')
  recusas += 1
  return r
}

describe('a recusa vem antes de qualquer chamada: código 2', () => {
  it('semear em produção', () => {
    const r = recusado({ argumentos: ['semear', '--projeto', 'producao'] })
    expect(r.saida).toContain('nunca entram no projeto de PRODUCAO')
  })
  it('sem projeto, com projeto desconhecido, e o que mais não se conhece', () => {
    for (const acao of ['semear', 'migrar']) {
      for (const resto of [
        [],
        ['--projeto'],
        ['--projeto', 'homologacao'],
        ['--projeto', 'toString'],
        ['--projeto', 'teste; echo'],
        ['teste'],
        ['--projeto', 'teste', '--projeto', 'producao'],
        ['--projeto', 'teste', '--include-all'],
      ]) {
        recusado({ argumentos: [acao, ...resto] })
      }
    }
    expect(recusado({ argumentos: ['migrar'] }).saida).toContain('--projeto: teste ou producao')
    expect(recusado({ argumentos: ['semear'] }).saida).toContain('--projeto: teste.')
    for (const argumentos of [[], ['apagar', '--projeto', 'teste'], ['toString']]) {
      recusado({ argumentos })
    }
  })
  it('os dois blocos do .env trocados por inteiro, e o endereço que falta', () => {
    for (const argumentos of [
      ['semear', '--projeto', 'teste'],
      ['migrar', '--projeto', 'teste'],
      ['migrar', '--projeto', 'producao'],
    ]) {
      const r = recusado({ argumentos, env: TROCADO })
      expect(r.saida).toContain(`${PROJETOS.teste.endereco} é o endereço do projeto de PRODUCAO`)
      recusado({ argumentos, env: '' })
    }
  })
})

describe('o que chega à CLI', () => {
  it('semear e migrar, cada um com o projeto pedido e só os arquivos que usa', () => {
    const { teste, producao } = IDENTIFICADORES
    const ligado = (ref) => ['--linked', '--project-ref', ref]
    const casos = [
      [
        'semear',
        'teste',
        ['db', 'query', ...ligado(teste), '--file', 'supabase/dados-de-exemplo.sql'],
      ],
      ['migrar', 'teste', ['db', 'push', ...ligado(teste), '--yes']],
      ['migrar', 'producao', ['db', 'push', ...ligado(producao), '--yes']],
    ]
    for (const [acao, projeto, esperado] of casos) {
      const r = rodar({ argumentos: [acao, '--projeto', projeto] })
      expect(r.codigo).toBe(0)
      expect(r.chamadas).toEqual([{ recebidos: esperado, pasta: 'pasta-falsa' }])
      expect(r.pastas.criadas).toEqual([
        [
          'supabase/config.toml',
          'supabase/modelos',
          `supabase/${acao === 'semear' ? 'dados-de-exemplo.sql' : 'migrations'}`,
        ],
      ])
      expect(r.pastas.apagadas).toEqual(['pasta-falsa'])
    }
  })
  it('a CLI que falha, ou que responde erro com código 0: código 1, e a pasta some', () => {
    const argumentos = ['migrar', '--projeto', 'teste']
    const vazamento = `${TOKEN} em ${enderecoDe(IDENTIFICADORES.teste)}`
    for (const resposta of [
      { codigo: 1, saida: '', erro: vazamento },
      { codigo: null, saida: '', erro: '' },
      { codigo: 0, saida: '{"_tag":"Error"}', erro: '' },
    ]) {
      const r = rodar({ argumentos, resposta })
      expect([r.codigo, r.pastas.apagadas.length]).toEqual([1, 1])
      expect(r.saida).toContain('Não rode de novo')
    }
    const lancou = rodar({ argumentos, resposta: new Error(vazamento) })
    expect([lancou.codigo, lancou.pastas.apagadas.length]).toEqual(['lançou', 1])
  })
})

describe('a pasta de trabalho e o ambiente da CLI', () => {
  it('só os arquivos pedidos, sem projeto ligado nem .env, e some no fim', () => {
    const pasta = criarPasta(RAIZ, ['supabase/config.toml', 'supabase/migrations'])
    expect(readdirSync(pasta)).toEqual(['supabase'])
    expect(readdirSync(join(pasta, 'supabase')).sort()).toEqual(['config.toml', 'migrations'])
    apagarPasta(pasta)
    expect(existsSync(pasta)).toBe(false)
  })
  it('uma cópia que falha lança, em vez de seguir sem o arquivo', () => {
    expect(() => criarPasta(RAIZ, ['supabase/nao-existe.sql'])).toThrow()
  })
  it('o ambiente leva só a lista, e o token só quando pedido', () => {
    const ambiente = {
      PATH: 'p',
      SUPABASE_ACCESS_TOKEN: TOKEN,
      SUPABASE_SERVICE_ROLE_KEY: 'x',
      SUPABASE_PROJECT_ID: 'x',
      SUPABASE_DB_PASSWORD: 'x',
    }
    expect(montarAmbiente(ambiente)).toEqual({ PATH: 'p' })
    expect(montarAmbiente(ambiente, { comToken: true })).toEqual({
      PATH: 'p',
      SUPABASE_ACCESS_TOKEN: TOKEN,
    })
    expect(montarAmbiente({}, { acrescentar: { A: '1' } })).toEqual({ A: '1' })
    expect(NOMES_DO_SISTEMA.filter((nome) => nome.includes('SUPABASE'))).toEqual([])
  })
})

describe('o script de verdade, como processo, com a CLI e a rede falsas', () => {
  const pasta = mkdtempSync(join(tmpdir(), 'escrever-no-banco-'))
  afterAll(() => rmSync(pasta, { recursive: true, force: true }))
  for (const caminho of ['scripts', ...ARQUIVOS_DA_CONFIG, 'supabase/dados-de-exemplo.sql']) {
    cpSync(join(RAIZ, caminho), join(pasta, caminho), { recursive: true })
  }
  const marca = join(pasta, 'chamada.json')
  const lancador = join(pasta, 'node_modules', 'supabase', 'dist')
  mkdirSync(lancador, { recursive: true })
  writeFileSync(join(pasta, 'node_modules', 'supabase', 'package.json'), '{"type":"module"}')
  const guardar =
    `import { existsSync, writeFileSync } from 'node:fs'\n` +
    `const guardar = (o) => writeFileSync(${JSON.stringify(marca)}, JSON.stringify(o))\n`
  writeFileSync(
    join(lancador, 'supabase.js'),
    guardar +
      'guardar({ argumentos: process.argv.slice(2), nomes: Object.keys(process.env),\n' +
      "  seed: existsSync('supabase/dados-de-exemplo.sql'), env: existsSync('.env') })\n"
  )
  const rede = join(pasta, 'rede.mjs')
  writeFileSync(rede, `${guardar}globalThis.fetch = async () => guardar({ rede: true })\n`)

  const processo = (argumentos, env) => {
    rmSync(marca, { force: true })
    writeFileSync(join(pasta, '.env'), env)
    const r = spawnSync(
      process.execPath,
      [
        ...['--import', pathToFileURL(rede).href],
        ...[join(pasta, 'scripts', 'escrever-no-banco.mjs'), ...argumentos],
      ],
      {
        env: { SYSTEMROOT: process.env.SYSTEMROOT ?? '', SUPABASE_PROJECT_ID: 'x' },
        encoding: 'utf8',
        timeout: 30_000,
      }
    )
    expect(r.stderr).toBe('')
    const chamada = existsSync(marca) ? JSON.parse(readFileSync(marca, 'utf8')) : null
    return { status: r.status, stdout: r.stdout, chamada }
  }
  const certo = montarEnv({ ...IDENTIFICADORES, producao: IDENTIFICADOR_DE_PRODUCAO })
  const trocado = montarEnv({ teste: IDENTIFICADOR_DE_PRODUCAO, producao: IDENTIFICADORES.teste })

  /* 30 s, o prazo que o teste já dá a cada processo: com a máquina ocupada, 5 s não bastam. */
  it('cada recusa termina com 2, sem CLI e sem rede', () => {
    for (const [argumentos, env] of [
      [['semear', '--projeto', 'producao'], certo],
      [['semear'], certo],
      [['migrar'], certo],
      [['semear', '--projeto', 'teste'], trocado],
      [['migrar', '--projeto', 'producao'], trocado],
      // O comando real usa a constante, e não um projeto qualquer.
      [['migrar', '--projeto', 'producao'], montarEnv()],
    ]) {
      const r = processo(argumentos, env)
      expect([argumentos, r.status, r.chamada]).toEqual([argumentos, 2, null])
      recusas += 1
    }
  }, 30_000)
  it('semear no teste chama a CLI uma vez, na pasta temporária, que some', () => {
    const r = processo(['semear', '--projeto', 'teste'], certo)
    expect(r.status).toBe(0)
    const { argumentos, nomes, seed, env } = r.chamada
    expect(argumentos.slice(0, 5)).toEqual([
      ...['db', 'query', '--linked', '--project-ref', IDENTIFICADORES.teste],
    ])
    const trabalho = argumentos[argumentos.indexOf('--workdir') + 1]
    expect(trabalho).toContain('liacup-supabase-')
    expect(existsSync(trabalho)).toBe(false)
    expect([seed, env]).toEqual([true, false])
    expect(nomes).not.toContain('SUPABASE_PROJECT_ID')
    expect(r.stdout).not.toContain(IDENTIFICADORES.teste)
  })
  it('os comandos do package.json passam por aqui', () => {
    const { scripts } = JSON.parse(readFileSync(join(RAIZ, 'package.json'), 'utf8'))
    expect(scripts['banco:semear']).toBe('node scripts/escrever-no-banco.mjs semear')
    expect(scripts['banco:migrar']).toBe('node scripts/escrever-no-banco.mjs migrar')
  })
})

afterAll(() => {
  process.stdout.write(`escrever no banco · recusas sem CLI nem rede: ${recusas}\n`)
})
