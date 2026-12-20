/*
 * @vitest-environment node
 *
 * A barreira 2 da chave de serviço contra a leitura por desestruturação e por apelido do
 * ambiente (change papeis-da-diretoria-no-banco-3, D3; LB-11).
 *
 * Antes, o lint recusava `process.env.SUPABASE_SERVICE_ROLE_KEY` e o nome em texto, mas
 * deixava passar `const { SUPABASE_SERVICE_ROLE_KEY: k } = process.env` e
 * `const e = process.env; e.SUPABASE_SERVICE_ROLE_KEY`. O seletor novo recusa todo uso de
 * `process.env` que não seja o objeto de uma leitura de membro.
 *
 * Cada caso passa o texto ao lint do repositório (o eslint.config.mjs da raiz) como se fosse
 * um arquivo de `src/`, sem gravar arquivo nenhum. RP-12: os dois casos do LB-11 davam 0
 * erros da barreira contra a configuração de antes.
 */
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { ESLint } from 'eslint'
import { beforeAll, describe, expect, it } from 'vitest'

const RAIZ = fileURLToPath(new URL('../..', import.meta.url))
const REGRA = 'no-restricted-syntax'
let eslint

beforeAll(() => {
  eslint = new ESLint({ cwd: RAIZ })
})

// Os erros da barreira 2 no texto, lido como o arquivo dado: [{ linha, mensagem }].
async function errosDaBarreira(texto, arquivo = 'src/lib/qualquer.ts') {
  const [resultado] = await eslint.lintText(texto, { filePath: join(RAIZ, arquivo) })
  return resultado.messages
    .filter((m) => m.ruleId === REGRA)
    .map((m) => ({ linha: m.line, mensagem: m.message }))
}

const DESESTRUTURACAO = [
  'const { SUPABASE_SERVICE_ROLE_KEY: chave } = process.env',
  'export const valor = chave',
  '',
].join('\n')

const APELIDO = [
  'const ambiente = process.env',
  'export const valor = ambiente.SUPABASE_SERVICE_ROLE_KEY',
  '',
].join('\n')

describe('os dois casos do LB-11, num arquivo de src/', () => {
  it('a desestruturação: 1 erro, na linha 1', async () => {
    const erros = await errosDaBarreira(DESESTRUTURACAO)
    expect(erros.map((e) => e.linha)).toEqual([1])
    expect(erros[0].mensagem).toContain('RP-09')
  }, 60_000)

  it('o apelido: 1 erro, na linha 1', async () => {
    const erros = await errosDaBarreira(APELIDO)
    expect(erros.map((e) => e.linha)).toEqual([1])
  })

  it('os dois no mesmo arquivo: 2 erros', async () => {
    const erros = await errosDaBarreira(`${DESESTRUTURACAO}${APELIDO.replace('valor', 'outro')}`)
    expect(erros).toHaveLength(2)
  })

  it('o ambiente inteiro passado como argumento: recusado', async () => {
    expect(await errosDaBarreira('console.log(process.env)\n')).toHaveLength(1)
  })
})

describe('o processo fora de leitura de membro (achado da 3.4)', () => {
  it('const { env } = process: 1 erro, na linha 1', async () => {
    const texto = 'const { env } = process\nexport const valor = env.SUPABASE_SERVICE_ROLE_KEY\n'
    const erros = await errosDaBarreira(texto)
    expect(erros.map((e) => e.linha)).toEqual([1])
    expect(erros[0].mensagem).toContain('RP-09')
  })

  it('const p = process; p.env.X: 1 erro, na linha 1', async () => {
    const texto = 'const p = process\nexport const valor = p.env.SUPABASE_SERVICE_ROLE_KEY\n'
    expect((await errosDaBarreira(texto)).map((e) => e.linha)).toEqual([1])
  })

  it('o processo passado como argumento: recusado', async () => {
    expect(await errosDaBarreira('console.log(process)\n')).toHaveLength(1)
  })

  it('process.exit(), process.cwd() e uma propriedade chamada process: 0 erros', async () => {
    const texto = [
      'export const a = process.cwd()',
      'export const b = { process: 1 }',
      'export const c = b.process',
      'process.exit(0)',
      '',
    ].join('\n')
    expect(await errosDaBarreira(texto)).toEqual([])
  })
})

/*
 * Rodada 2 do revisor: as formas que chegam ao ambiente sem `process.env` nem o
 * identificador `process` solto. RP-12: cada uma dava 0 erros da barreira contra a
 * configuração da rodada 1.
 */
const FORMAS_DA_RODADA_2 = [
  ['a leitura computada com literal', "const e = process['env']\nexport const v = e.X\n"],
  ["process['env'].X, como leitura", "export const v = process['env'].X\n"],
  [
    "import { env } from 'node:process'",
    "import { env } from 'node:process'\nexport const v = env.X\n",
  ],
  ["import { env } from 'process'", "import { env } from 'process'\nexport const v = env.X\n"],
  [
    "import * as p from 'node:process'",
    "import * as p from 'node:process'\nexport const v = p.env.X\n",
  ],
  ["import * as p from 'process'", "import * as p from 'process'\nexport const v = p.env.X\n"],
  [
    "import process from 'node:process'",
    "import process from 'node:process'\nexport const v = process.env.X\n",
  ],
  [
    "import process from 'process'",
    "import process from 'process'\nexport const v = process.env.X\n",
  ],
  ["require('node:process')", "const p = require('node:process')\nexport const v = p.env.X\n"],
  ["require('process')", "const p = require('process')\nexport const v = p.env.X\n"],
  ["import('node:process')", "export const v = import('node:process')\n"],
  ["export { env } from 'node:process'", "export { env } from 'node:process'\n"],
  ['globalThis.process.env', 'export const v = globalThis.process.env.X\n'],
  ['global.process.env', 'export const v = global.process.env.X\n'],
  ["globalThis['process'].env", "export const v = globalThis['process'].env.X\n"],
  [
    'const { process: p } = globalThis',
    'const { process: p } = globalThis\nexport const v = p.env.X\n',
  ],
]

describe('as formas da rodada 2, num arquivo de src/ e de tests/', () => {
  for (const [nome, texto] of FORMAS_DA_RODADA_2) {
    it(`${nome}: recusada na linha 1, com a mensagem do RP-09`, async () => {
      for (const arquivo of ['src/lib/qualquer.ts', 'tests/barreiras/qualquer.mjs']) {
        const erros = await errosDaBarreira(texto, arquivo)
        expect(erros.length, `${arquivo}: ${texto}`).toBeGreaterThan(0)
        expect(erros[0].linha).toBe(1)
        expect(erros[0].mensagem).toContain('RP-09')
      }
    })
  }

  it('em servidor.ts e em scripts/, nenhuma delas é recusada', async () => {
    for (const [, texto] of FORMAS_DA_RODADA_2) {
      expect(await errosDaBarreira(texto, 'src/lib/supabase/servidor.ts')).toEqual([])
      expect(await errosDaBarreira(texto, 'scripts/qualquer.mjs')).toEqual([])
    }
  })

  it("process.env.X, process.env['X'], process.exit() e process.cwd() continuam passando", async () => {
    const texto = [
      'export const a = process.env.X',
      "export const b = process.env['X']",
      'export const c = process.cwd()',
      'process.exit(0)',
      '',
    ].join('\n')
    expect(await errosDaBarreira(texto)).toEqual([])
    expect(await errosDaBarreira(texto, 'tests/barreiras/qualquer.mjs')).toEqual([])
  })
})

/*
 * Achado A1 do guardião: o nome da chave entre crases, num template sem expressão, não casava
 * com nenhuma regra da barreira 2. RP-12: 0 erros contra a configuração da rodada 2.
 */
describe('o nome da chave num template sem expressão (achado A1)', () => {
  const TEMPLATE = 'export const k = process.env[`SUPABASE_SERVICE_ROLE_KEY`]\n'

  it('em src/ e em tests/: 1 erro, na linha 1, com a mensagem do RP-09', async () => {
    for (const arquivo of ['src/lib/qualquer.ts', 'tests/barreiras/qualquer.mjs']) {
      const erros = await errosDaBarreira(TEMPLATE, arquivo)
      expect(
        erros.map((e) => e.linha),
        arquivo
      ).toEqual([1])
      expect(erros[0].mensagem).toContain('RP-09')
    }
  })

  it('em servidor.ts e em scripts/: 0 erros', async () => {
    expect(await errosDaBarreira(TEMPLATE, 'src/lib/supabase/servidor.ts')).toEqual([])
    expect(await errosDaBarreira(TEMPLATE, 'scripts/qualquer.mjs')).toEqual([])
  })
})

describe('o que continua passando', () => {
  it('leitura de membro de outra variável: 0 erros', async () => {
    const texto = [
      'export const a = process.env.NEXT_PUBLIC_SUPABASE_URL',
      "export const b = process.env['SITE_PUBLICADO']",
      'export const c = process.env?.NODE_ENV',
      '',
    ].join('\n')
    expect(await errosDaBarreira(texto)).toEqual([])
  })

  it('o único arquivo autorizado lê a chave', async () => {
    const texto = 'export const k = process.env.SUPABASE_SERVICE_ROLE_KEY\n'
    expect(await errosDaBarreira(texto, 'src/lib/supabase/servidor.ts')).toEqual([])
  })

  it('em tests/, a desestruturação passa e a leitura direta da chave não', async () => {
    expect(await errosDaBarreira(DESESTRUTURACAO, 'tests/barreiras/qualquer.mjs')).toEqual([])
    const direta = 'export const k = process.env.SUPABASE_SERVICE_ROLE_KEY\n'
    expect(await errosDaBarreira(direta, 'tests/barreiras/qualquer.mjs')).toHaveLength(1)
  })
})
