/*
 * @vitest-environment node
 *
 * O teste da validação das specs (change limpeza-do-ci-e-processo-2, D6, C-R1-11).
 *
 * Duas partes:
 * - as funções de scripts/validar-specs/funcoes.mjs, com textos próprios;
 * - o scripts/validar-specs.mjs inteiro, como processo, numa pasta temporária com um
 *   OpenSpec de mentira, que imprime e termina como o caso manda. Nenhum caso roda o
 *   OpenSpec de verdade nem lê as specs deste repositório.
 *
 * O contador no fim diz quantos casos foram conferidos, porque um arquivo sem caso
 * também passaria (RP-12).
 */
import { spawnSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterAll, describe, expect, it } from 'vitest'
import {
  conferirVersao,
  decidirValidacao,
  versaoPresa,
} from '../../scripts/validar-specs/funcoes.mjs'

const SCRIPTS = fileURLToPath(new URL('../../scripts/', import.meta.url))
const PACOTE = '@fission-ai/openspec'
const pastas = []

let casos = 0
const caso = (nome, corpo) =>
  it(nome, () => {
    corpo()
    casos++
  })

afterAll(() => pastas.forEach((pasta) => rmSync(pasta, { recursive: true, force: true })))

const totais = (passaram, falharam) =>
  `Totals: ${passaram} passed, ${falharam} failed (${passaram + falharam} items)\n`

describe('a decisão', () => {
  caso('ferramenta em 0 e zero falhas: verificado, com código 0', () => {
    expect(decidirValidacao({ status: 0, saida: `ok\n${totais(16, 0)}` })).toEqual({
      resultado: 'verificado',
      codigo: 0,
      motivo: null,
    })
  })
  caso('falha na linha de totais com a ferramenta em 0: falhou, com quantos', () => {
    const decisao = decidirValidacao({ status: 0, saida: totais(14, 2) })
    expect(decisao).toMatchObject({ resultado: 'falhou', codigo: 1 })
    expect(decisao.motivo).toContain('Itens que falharam: 2, de 16')
  })
  caso('zero falhas com a ferramenta em outro código, ou interrompida: falhou', () => {
    for (const status of [1, 2, null]) {
      const decisao = decidirValidacao({ status, saida: totais(16, 0) })
      expect(decisao).toMatchObject({ resultado: 'falhou', codigo: 1 })
      expect(decisao.motivo).toContain(`código ${status}`)
    }
  })
  caso('sem a linha de totais, ou com 0 itens: não verificado, com código 1', () => {
    for (const saida of ['', 'tudo certo\n', totais(0, 0)]) {
      expect(decidirValidacao({ status: 0, saida })).toMatchObject({
        resultado: 'nao-verificado',
        codigo: 1,
      })
    }
  })
})

describe('a versão', () => {
  caso('versaoPresa lê as dependências, e devolve null sem o pacote', () => {
    const doTexto = (pacote) => versaoPresa(JSON.stringify(pacote), PACOTE)
    expect(doTexto({ devDependencies: { [PACOTE]: '2.1.0' } })).toBe('2.1.0')
    expect(doTexto({ dependencies: { [PACOTE]: '2.0.0' } })).toBe('2.0.0')
    expect(doTexto({ devDependencies: { outro: '1.0.0' } })).toBeNull()
    expect(doTexto({})).toBeNull()
  })
  caso('igual, letra por letra: sem motivo', () => {
    expect(conferirVersao({ instalada: '2.1.0', doProjeto: '2.1.0' })).toBeNull()
  })
  caso('diferente, faixa ou ausente: o motivo diz as duas versões', () => {
    for (const [instalada, doProjeto] of [
      ['2.2.0', '2.1.0'],
      ['2.1.0', '^2.1.0'],
      ['2.1.0', null],
      [undefined, '2.1.0'],
      [undefined, undefined],
      ['', ''],
    ]) {
      const motivo = conferirVersao({ instalada, doProjeto })
      expect(motivo).toContain(`(${instalada ?? 'nenhuma'})`)
      expect(motivo).toContain(`(${doProjeto ?? 'nenhuma'})`)
    }
  })
})

/*
 * Monta a pasta: o script e as funções copiados, o package.json do projeto e o OpenSpec de
 * mentira em node_modules, que deixa o arquivo `rodou` quando é chamado.
 */
function rodar({ instalada = '2.1.0', doProjeto = '2.1.0', saida = totais(3, 0), codigo = 0 }) {
  const raiz = mkdtempSync(join(tmpdir(), 'validar-specs-'))
  pastas.push(raiz)
  const pacote = join(raiz, 'node_modules', '@fission-ai', 'openspec')
  mkdirSync(join(raiz, 'scripts'))
  mkdirSync(pacote, { recursive: true })
  cpSync(join(SCRIPTS, 'validar-specs.mjs'), join(raiz, 'scripts', 'validar-specs.mjs'))
  cpSync(join(SCRIPTS, 'validar-specs'), join(raiz, 'scripts', 'validar-specs'), {
    recursive: true,
  })
  writeFileSync(
    join(raiz, 'package.json'),
    JSON.stringify({ devDependencies: { [PACOTE]: doProjeto } })
  )
  writeFileSync(
    join(pacote, 'package.json'),
    JSON.stringify({ version: instalada, main: './index.js', bin: { openspec: './bin.js' } })
  )
  writeFileSync(join(pacote, 'index.js'), '')
  writeFileSync(
    join(pacote, 'bin.js'),
    `require('node:fs').writeFileSync('rodou', process.argv.slice(2).join(' '))\n` +
      `process.stdout.write(${JSON.stringify(saida)})\nprocess.exitCode = ${codigo}\n`
  )
  const processo = spawnSync(process.execPath, [join(raiz, 'scripts', 'validar-specs.mjs')], {
    cwd: raiz,
    encoding: 'utf8',
  })
  return {
    codigo: processo.status,
    saida: `${processo.stdout}${processo.stderr}`,
    rodou: existsSync(join(raiz, 'rodou')),
  }
}

describe('o script inteiro, com um OpenSpec de mentira', () => {
  caso('tudo válido, com a versão presa: código 0, com a linha de totais', () => {
    const resultado = rodar({})
    expect(resultado.codigo).toBe(0)
    expect(resultado.rodou).toBe(true)
    expect(resultado.saida).toContain('Totals: 3 passed, 0 failed (3 items)')
  })
  caso('a ferramenta conta falha e termina em 0: código 1, com quantos falharam', () => {
    const resultado = rodar({ saida: totais(2, 1) })
    expect(resultado.codigo).toBe(1)
    expect(resultado.saida).toContain('FALHOU')
    expect(resultado.saida).toContain('Itens que falharam: 1, de 3')
  })
  caso('versão instalada diferente da presa: não verificado, antes de rodar a ferramenta', () => {
    const resultado = rodar({ instalada: '2.2.0' })
    expect(resultado.codigo).toBe(1)
    expect(resultado.saida).toContain('NÃO VERIFICADO')
    expect(resultado.saida).toContain('(2.2.0)')
    expect(resultado.saida).toContain('(2.1.0)')
    expect(resultado.rodou).toBe(false)
  })
  caso('a ferramenta termina com erro, sem falha nos totais: código 1', () => {
    const resultado = rodar({ codigo: 3 })
    expect(resultado.codigo).toBe(1)
    expect(resultado.saida).toContain('O OpenSpec terminou com código 3')
  })
  caso('sem a linha de totais: não verificado, com código 1', () => {
    const resultado = rodar({ saida: 'tudo certo\n' })
    expect(resultado.codigo).toBe(1)
    expect(resultado.saida).toContain('NÃO VERIFICADO')
  })
})

/*
 * process.stdout, e não console.log: o Vitest esconde o console.log, e o contador
 * precisa aparecer na saída de `npm test` (o mesmo de src/lib/utils/site-publicado.test.ts).
 */
afterAll(() => {
  process.stdout.write(`casos da validação das specs: ${casos}
`)
})

// Roda por último no arquivo: a ordem dos testes de um arquivo é a de declaração.
it('a validação das specs conferiu pelo menos um caso', () => {
  expect(casos).toBeGreaterThan(0)
})
