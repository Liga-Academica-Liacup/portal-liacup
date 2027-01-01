/*
 * @vitest-environment node
 *
 * A suíte do painel em duas partes no CI (Q29 (a) da imagem-das-noticias).
 *
 * Cobra: cada projeto do playwright.painel.config.ts em exatamente uma parte; cada parte em exatamente um
 * job; as políticas no banco local uma vez só; a soma das partes igual à suíte inteira; e, sem parte
 * nenhuma, a suíte inteira num comando só, como na máquina de quem desenvolve.
 *
 * Os casos de RP-12 estragam o ci.yml de verdade, em memória, e cada um dá vermelho.
 */
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { montarAmbiente } from '../../scripts/cli-do-supabase/funcoes.mjs'
import {
  conferirFluxo,
  conferirPainel,
  contar,
  contarLista,
  jobsDePr,
  lerFluxo,
  partesDoPainel,
  somarPainel,
} from '../../scripts/partes-do-ci/funcoes.mjs'
import {
  arquivosDaParte,
  CONFERENCIA_DO_FIM,
  lerArquivosPedidos,
  lerOpcoes,
  nomeDaSuite,
  PARTES,
  rodadasDaParte,
  rodadasDosArquivos,
} from '../../scripts/testar-painel/partes.mjs'
import ContarCasos from '../painel/contar-casos.mjs'
import { CI } from '../valor-de-prova.mjs'

const FLUXO = readFileSync(CI, 'utf8').replaceAll('\r\n', '\n')
const JUNTOS = '        run: npm run test:painel:local -- --parte=juntos\n'
const EM_SERIE = '        run: npm run test:painel:local -- --parte=em-serie\n'
let configuracao

/* A configuração só se deixa ler com a pasta e a porta, que o comando da suíte dá. */
beforeAll(async () => {
  vi.stubEnv('SUITE_DO_PAINEL_PASTA', 'out/so-para-ler')
  vi.stubEnv('SUITE_DO_PAINEL_PORTA', '3100')
  configuracao = (await import('../../playwright.painel.config.ts')).default
})
afterAll(() => {
  vi.unstubAllEnvs()
  process.stdout.write(`partes do painel · projetos: ${configuracao.projects.length}\n`)
})

function trocar(antes, depois) {
  expect(FLUXO).toContain(antes)
  return FLUXO.replace(antes, () => depois)
}
const conferir = (texto = FLUXO, projetos = configuracao.projects, partes = PARTES) =>
  conferirPainel(texto, projetos, partes)

describe('o repositório', () => {
  it('cada projeto em uma parte, cada parte em um job, e as políticas uma vez', () => {
    expect(configuracao.projects.length).toBeGreaterThan(0)
    expect(conferir()).toEqual([])
    expect(partesDoPainel(jobsDePr(lerFluxo(FLUXO).jobs))).toEqual([
      'banco-e-painel',
      'painel-em-serie',
    ])
  })
  it('quem depende de outro projeto está noutra parte, e roda sem o puxar', () => {
    for (const { name, dependencies = [] } of configuracao.projects)
      for (const nomes of Object.values(PARTES).filter((um) => um.includes(name)))
        expect(nomes.filter((nome) => dependencies.includes(nome))).toEqual([])
    for (const parte of Object.keys(PARTES))
      for (const { argumentos } of rodadasDaParte(parte).slice(1))
        expect(argumentos).toContain('--no-deps')
  })
  it('o teto e os trabalhadores são os mesmos para as duas partes', () => {
    expect(configuracao.globalTimeout).toBe(600_000)
    const todos = Object.keys(PARTES).flatMap((parte) => rodadasDaParte(parte))
    for (const { argumentos } of todos)
      expect(argumentos.join(' ')).not.toMatch(/timeout|workers|retries|grep|shard|pass-with/)
  })
})

describe('as rodadas', () => {
  it('sem parte: a suíte inteira, num comando só e sem opção nenhuma', () => {
    expect(rodadasDaParte(undefined)).toEqual([{ argumentos: [] }])
  })
  it('com parte: a lista da suíte inteira, e só os projetos da parte', () => {
    for (const [parte, nomes] of Object.entries(PARTES)) {
      const [lista, suite] = rodadasDaParte(parte)
      expect(lista.argumentos.filter((um) => /^--(list|project)/.test(um))).toEqual(['--list'])
      expect(lista.grava).toBe(arquivosDaParte(parte).suite)
      expect(suite.argumentos.filter((um) => um.startsWith('--project='))).toEqual(
        nomes.map((nome) => `--project=${nome}`)
      )
      expect(suite.grava).toBe(arquivosDaParte(parte).contagem)
    }
  })
  it('toda parte termina com a conferência do fim, e a que é a mais fica fora da soma', () => {
    const [, , aMais, ...resto] = rodadasDaParte('juntos')
    expect(aMais.argumentos[0]).toBe(CONFERENCIA_DO_FIM)
    expect(aMais.grava).toBeUndefined()
    expect(resto).toEqual([])
    expect(rodadasDaParte('em-serie')).toHaveLength(2)
    expect(() => readFileSync(join('tests/painel', CONFERENCIA_DO_FIM))).not.toThrow()
  })
  it('as opções: os comandos de sempre, a parte só no banco local, e o resto recusado', () => {
    expect(lerOpcoes([])).toEqual({ modo: 'teste' })
    expect(lerOpcoes(['--local'])).toEqual({ modo: 'local' })
    for (const [opcao, modo] of [
      ['--local', 'local'],
      ['--no-banco-local', 'no-banco-local'],
    ])
      expect(lerOpcoes([opcao, '--parte=em-serie'])).toEqual({ modo, parte: 'em-serie' })
    for (const recusada of [
      ['--parte=juntos'],
      ['--local', '--parte=x'],
      ['--local', '--parte=toString'],
      ['--local', '--parte='],
      ['--local', 'juntos'],
      ['--local', '--parte=juntos', '--grep=x'],
      ['', '--parte=juntos'],
      ['--x'],
    ])
      expect(lerOpcoes(recusada), recusada.join(' ')).toEqual({})
  })
})

describe('só alguns arquivos (encurtar-os-testes, D3)', () => {
  const EXISTENTES = readdirSync('tests/painel')
  const TESTES = EXISTENTES.filter((nome) => nome.endsWith('.painel.ts'))
  const JUNTO = 'noticias.painel.ts'
  const SOZINHO = 'foto.sozinho.painel.ts'
  const ler = (...argumentos) => lerArquivosPedidos(argumentos, EXISTENTES)
  const nomesDe = ({ argumentos }) => argumentos.filter((um) => !um.startsWith('--'))
  /* Como o Playwright lê o argumento: expressão, sem diferença de maiúscula, no caminho inteiro. */
  const pegos = (rodada, barra) =>
    TESTES.filter((nome) =>
      nomesDe(rodada).some((um) =>
        new RegExp(um, 'gi').test(['', 'x', 'tests', 'painel', nome].join(barra))
      )
    )

  it('sem --arquivo, quem lê é o de sempre; com ele, a lista na ordem pedida', () => {
    for (const deHoje of [[], ['--local'], ['--local', '--parte=juntos'], ['--x']])
      expect(ler(...deHoje)).toBeNull()
    for (const [opcao, modo] of [
      ['--local', 'local'],
      ['--no-banco-local', 'no-banco-local'],
    ])
      expect(ler(opcao, `--arquivo=${SOZINHO}`, `--arquivo=${JUNTO}`)).toEqual({
        modo,
        arquivos: [SOZINHO, JUNTO],
      })
  })
  it.each([
    ['no projeto de teste', [`--arquivo=${JUNTO}`], 'só existe no banco local'],
    ['com --parte', ['--local', '--parte=juntos', `--arquivo=${JUNTO}`], 'outra opção: --parte'],
    ['com outra opção', ['--local', `--arquivo=${JUNTO}`, '--grep=x'], 'outra opção: --grep'],
    ['vazio', ['--local', '--arquivo='], 'falta o nome'],
    ['sem o igual', ['--local', '--arquivo'], 'falta o nome'],
    ['com pasta', ['--local', `--arquivo=tests/painel/${JUNTO}`], 'sem pasta'],
    ['com pasta do Windows', ['--local', `--arquivo=painel\\${JUNTO}`], 'sem pasta'],
    ['que não existe', ['--local', '--arquivo=x.painel.ts'], 'não há este arquivo'],
    ['incompleto', ['--local', '--arquivo=noticias'], 'não há este arquivo'],
    ['que não é de teste', ['--local', '--arquivo=apoio.ts'], 'não há este arquivo'],
    ['repetido', ['--local', `--arquivo=${JUNTO}`, `--arquivo=${JUNTO}`], 'repetido'],
    ['a conferência do fim', ['--local', `--arquivo=${CONFERENCIA_DO_FIM}`], 'já entra em todo'],
  ])('RP-12, %s: recusado, com o motivo', (_caso, argumentos, motivo) => {
    const lido = ler(...argumentos)
    expect(Object.keys(lido)).toEqual(['recusa'])
    expect(lido.recusa).toContain(motivo)
  })
  /* Pela opção interna: se a recusa sumisse, o comando pararia adiante sem subir banco nem compilar. */
  it('RP-12: o comando recusado sai com 2, diz o motivo e não começa nada', () => {
    const r = spawnSync(
      process.execPath,
      ['scripts/testar-painel.mjs', '--no-banco-local', '--arquivo=x.painel.ts'],
      { encoding: 'utf8', env: montarAmbiente(process.env) }
    )
    expect(r.status).toBe(2)
    expect(r.stdout).toContain('Pedido recusado, e nada rodou: não há este arquivo de teste')
    expect(r.stdout).not.toContain('=== ')
  })
  /* `http:` sem as barras: a conferência aceita, porque é a própria máquina, e a biblioteca do banco lança. Sem pedido. */
  it('RP-12: o erro não previsto também diz que era só uma parte', () => {
    const acrescentar = {
      SUPABASE_TESTE_URL: 'http:127.0.0.1',
      SUPABASE_TESTE_ANON_KEY: 'x',
      SUPABASE_TESTE_SERVICE_ROLE_KEY: 'x',
    }
    const r = spawnSync(
      process.execPath,
      ['scripts/testar-painel.mjs', '--no-banco-local', `--arquivo=${JUNTO}`],
      { encoding: 'utf8', env: montarAmbiente(process.env, { acrescentar }) }
    )
    expect(r.status).toBe(2)
    expect(r.stdout).toContain('parou por um erro que ele não previu')
    expect(r.stdout).toContain(`=== NAO EXECUTADA — ${nomeDaSuite([JUNTO])} ===`)
  })
  it('cada nome pega só o próprio arquivo, nos dois tipos de barra', () => {
    expect(TESTES.length).toBeGreaterThan(5)
    for (const nome of TESTES.filter((um) => um !== CONFERENCIA_DO_FIM))
      for (const barra of ['/', '\\'])
        expect(
          rodadasDosArquivos([nome]).flatMap((rodada) => pegos(rodada, barra)),
          nome
        ).toEqual([nome, CONFERENCIA_DO_FIM])
  })
  it('os juntos primeiro, os sozinhos depois, sem puxar os outros e sem gravar números', () => {
    const rodadas = rodadasDosArquivos([SOZINHO, 'navegadores.painel.ts', JUNTO])
    expect(rodadas.map((rodada) => pegos(rodada, '/'))).toEqual([
      ['navegadores.painel.ts', JUNTO],
      [SOZINHO, CONFERENCIA_DO_FIM],
    ])
    const opcoes = rodadas.map(({ argumentos }) => argumentos.filter((um) => um.startsWith('--')))
    expect(opcoes).toEqual([
      ['--project=painel-chromium', '--project=painel-webkit-390', '--no-deps'],
      ['--project=painel-sozinho', '--no-deps'],
    ])
    for (const rodada of rodadas) expect(Object.keys(rodada)).toEqual(['argumentos'])
  })
  it('a conferência do fim entra em todo pedido, e é a última dos sozinhos pelo nome', () => {
    for (const pedidos of [[JUNTO], [SOZINHO], [JUNTO, SOZINHO]])
      expect(pegos(rodadasDosArquivos(pedidos).at(-1), '/')).toContain(CONFERENCIA_DO_FIM)
    expect(rodadasDosArquivos([JUNTO])).toHaveLength(2)
    expect(rodadasDosArquivos([SOZINHO])).toHaveLength(1)
    const sozinhos = TESTES.filter((nome) => nome.endsWith('.sozinho.painel.ts'))
    expect(sozinhos.sort().at(-1)).toBe(CONFERENCIA_DO_FIM)
  })
  it('o nome na saída diz que foi só uma parte, e quais arquivos', () => {
    expect(nomeDaSuite(undefined)).toBe('suíte do painel')
    expect(nomeDaSuite([JUNTO, SOZINHO])).toBe(
      `SÓ UMA PARTE do painel (arquivos: ${JUNTO}, ${SOZINHO})`
    )
  })
  it('a lista de arquivos posta por fora não chega à suíte', () => {
    expect(montarAmbiente({ ...process.env, ARQUIVOS_DO_PAINEL: JUNTO })).not.toHaveProperty(
      'ARQUIVOS_DO_PAINEL'
    )
  })
})

describe('o desenho (RP-12)', () => {
  it('projeto em nenhuma parte, em duas, ou que não existe: vermelho', () => {
    const novo = [...configuracao.projects, { name: 'painel-novo' }]
    expect(conferir(FLUXO, novo)).toEqual([
      'o projeto painel-novo está em 0 partes do painel, e não em 1',
    ])
    const repetido = { ...PARTES, 'em-serie': ['painel-sozinho', 'painel-chromium'] }
    expect(conferir(FLUXO, undefined, repetido)).toEqual([
      'o projeto painel-chromium está em 2 partes do painel, e não em 1',
    ])
    const inventado = { ...PARTES, 'em-serie': ['painel-sozinho', 'x'] }
    expect(conferir(FLUXO, undefined, inventado)).toEqual(['o projeto x não existe'])
  })
  it('parte sem job, em dois, ou que não existe: vermelho', () => {
    expect(conferir(trocar(EM_SERIE, '        run: x\n'))).toEqual([
      'a parte em-serie do painel está em 0 jobs, e não em 1',
    ])
    expect(conferir(trocar(EM_SERIE, EM_SERIE + JUNTOS)).join()).toContain(
      'a parte juntos do painel está em 2 jobs, e não em 1'
    )
    expect(conferir(trocar('--parte=em-serie', '--parte=x'))).toContain('a parte x não existe')
  })
  it('a suíte inteira num job, com filtro ou com a falha perdoada: vermelho', () => {
    for (const resto of [
      '',
      ' -- --parte=juntos --grep=x',
      ' -- --parte=juntos || true',
      ' -- --arquivo=a-edital.painel.ts',
      ' -- --parte=juntos --arquivo=a-edital.painel.ts',
    ])
      expect(
        conferir(trocar(JUNTOS, `        run: npm run test:painel:local${resto}\n`)).join()
      ).toContain('comando que não sei ler no job banco-e-painel')
  })
  it('job que não entrega a contagem ou a lista: vermelho', () => {
    for (const trecho of [
      '      contagem: ${{ steps.contar.outputs.contagem }}\n',
      '      suite: ${{ steps.contar.outputs.suite }}\n',
      'contar-painel out/partes-do-ci/painel-juntos.json',
    ])
      expect(conferir(trocar(trecho, '')), trecho).toEqual([
        'o job banco-e-painel roda uma parte do painel e não diz quantos casos rodou',
      ])
  })
  it('qualquer um dos dois jobs levando algo a anexo, mesmo só quando falha: vermelho', () => {
    const anexo =
      '      - name: Guardar\n        if: failure()\n        uses: actions/upload-artifact@x\n'
    for (const [comando, job] of [
      [JUNTOS, 'banco-e-painel'],
      [EM_SERIE, 'painel-em-serie'],
    ])
      expect(conferir(trocar(comando, comando + anexo))).toEqual([
        `o job ${job} do painel leva algo a anexo`,
      ])
  })
  it('as políticas em nenhum job, ou nos dois: vermelho', () => {
    const politicas = '        run: npm run test:banco:local\n'
    expect(conferir(trocar(politicas, '        run: x\n'))).toEqual([
      'as políticas no banco local rodam 0 vezes, e não 1',
    ])
    expect(conferir(trocar(EM_SERIE, EM_SERIE + politicas))).toEqual([
      'as políticas no banco local rodam 2 vezes, e não 1',
    ])
  })
  it('o Verificacoes sem esperar o job novo, ou sem a soma do painel: vermelho', () => {
    expect(conferirFluxo(trocar('      - painel-em-serie\n', ''))).toEqual([
      'o Verificacoes não confere o job painel-em-serie',
    ])
    expect(conferirFluxo(trocar('partes-do-ci.mjs painel', 'x'))).toEqual([
      'o Verificacoes não tem `partes-do-ci.mjs painel`',
    ])
  })
})

describe('a soma (RP-12)', () => {
  const numeros = (passaram, pulados = 0, semSucesso = 0) => ({ passaram, pulados, semSucesso })
  const SUITE = { a: 251, b: 32 }
  const parte = (contagem, suite = SUITE) => ({
    result: 'success',
    outputs: { contagem: JSON.stringify(contagem), suite: JSON.stringify(suite) },
  })
  const somar = (trocas = {}) =>
    somarPainel({
      needs: { um: parte({ a: numeros(251) }), dois: parte({ b: numeros(32) }), ...trocas },
      partes: ['um', 'dois'],
    })

  it('tudo igual: verde, e diz os números', () => {
    const { problemas, linhas } = somar()
    expect(problemas).toEqual([])
    expect(linhas.at(-1)).toBe(
      'soma: 283 casos (283 passaram, 0 pulados) · suíte inteira: 283 · partes: 2 · projetos: 2'
    )
  })
  it('um caso a menos, um pulado ou um que não rodou: vermelho', () => {
    expect(somar({ dois: parte({ b: numeros(31) }) }).problemas).toContain(
      'a soma das partes é 282, e a suíte inteira tem 283'
    )
    expect(somar({ dois: parte({ b: numeros(31, 1) }) }).problemas).toEqual([
      'pulados: 1, e o número versionado é 0',
    ])
    expect(somar({ dois: parte({ b: numeros(31, 0, 1) }) }).problemas).toContain(
      'casos que falharam ou não rodaram: 1'
    )
  })
  it('sem a lista, com a lista vazia, ou com duas listas diferentes: vermelho', () => {
    for (const falta of [undefined, {}, { a: 0 }, []])
      expect(
        somar({
          dois: { outputs: { ...parte({ b: numeros(32) }).outputs, suite: JSON.stringify(falta) } },
        }).problemas
      ).toEqual(['a parte dois não listou a suíte inteira'])
    expect(somar({ dois: parte({ b: numeros(32) }, { a: 251, b: 33 }) }).problemas).toEqual([
      'as partes do painel não listaram a mesma suíte',
    ])
  })
  it('sem parte nenhuma: vermelho', () => {
    expect(somarPainel({ needs: {}, partes: [] }).problemas).toContain(
      'nenhuma parte do painel no ci.yml'
    )
  })
})

describe('o relator da contagem', () => {
  const pasta = mkdtempSync(join(tmpdir(), 'liacup-contagem-'))
  afterAll(() => rmSync(pasta, { recursive: true, force: true }))

  const caso = (name, outcome, results) => ({
    parent: { project: () => ({ name }) },
    outcome: () => outcome,
    title: 'TÍTULO-QUE-NÃO-SAI',
    results: results.map((status) => ({ status, stdout: ['DIGITADO'], error: 'DIGITADO' })),
  })
  function gravar(...casos) {
    const arquivo = join(pasta, 'x/contagem.json')
    vi.stubEnv('CONTAGEM_DO_PAINEL', arquivo)
    const relator = new ContarCasos()
    relator.onBegin({}, { allTests: () => casos })
    relator.onEnd()
    return readFileSync(arquivo, 'utf8')
  }

  it('grava o projeto e o resultado, na forma que a contagem lê, e nada do que se digitou', () => {
    const texto = gravar(
      caso('a', 'expected', ['passed']),
      caso('a', 'unexpected', ['failed']),
      caso('b', 'skipped', [])
    )
    expect(texto).not.toMatch(/DIGITADO|TÍTULO/)
    expect(contar(JSON.parse(texto))).toEqual({
      a: { passaram: 1, pulados: 0, semSucesso: 1 },
      b: { passaram: 0, pulados: 0, semSucesso: 1 },
    })
    expect(contarLista(JSON.parse(texto))).toEqual({ a: 2, b: 1 })
  })
  it('sem saber onde gravar: para, em vez de seguir sem a contagem', () => {
    vi.stubEnv('CONTAGEM_DO_PAINEL', '')
    expect(() => new ContarCasos().onEnd()).toThrow('falta CONTAGEM_DO_PAINEL')
  })
})
