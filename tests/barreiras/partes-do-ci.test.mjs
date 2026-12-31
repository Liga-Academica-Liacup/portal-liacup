/*
 * @vitest-environment node
 *
 * As partes do CI (change entrar-no-painel, 5.1, D7; Q7 (a), autorizada pelo Gabriel).
 *
 * Os testes foram divididos em jobs que rodam ao mesmo tempo, e o Verificacoes é o único que a
 * regra da `main` exige. Este teste lê o ci.yml e o playwright.config.ts do repositório e cobra:
 * cada projeto do Playwright em exatamente um job; o Verificacoes rodando sempre e esperando todos
 * os outros; e as regras da soma. O próprio Verificacoes repete a conferência do desenho.
 *
 * Os casos de RP-12 estragam o texto do ci.yml de verdade, em memória, e cada um dá vermelho.
 */
import { readFileSync } from 'node:fs'
import { afterAll, describe, expect, it } from 'vitest'
import configuracao from '../../playwright.config.ts'
import {
  PULADOS_DA_SUITE,
  conferirFluxo,
  conferirProjetos,
  conferirResultados,
  contar,
  contarLista,
  jobsDePr,
  lerFluxo,
  partesDoFluxo,
  somar,
} from '../../scripts/partes-do-ci/funcoes.mjs'
import { CI } from '../valor-de-prova.mjs'

const FLUXO = readFileSync(CI, 'utf8').replaceAll('\r\n', '\n')
const PROJETOS = configuracao.projects
const PARTES = ['ponta-a-ponta-larguras-a', 'ponta-a-ponta-larguras-b', 'ponta-a-ponta-em-serie']

/* Troca um trecho que tem de existir: sem ele, o caso não provaria nada. */
function trocar(antes, depois) {
  expect(FLUXO).toContain(antes)
  return FLUXO.replace(antes, () => depois)
}

describe('o ci.yml do repositório', () => {
  it('cada projeto do playwright.config.ts está em exatamente um job', () => {
    expect(PROJETOS.length).toBeGreaterThan(0)
    expect(conferirProjetos(FLUXO, PROJETOS)).toEqual([])
  })
  it('o Verificacoes roda sempre e espera todos os outros, e nenhum avisa sem barrar', () => {
    expect(conferirFluxo(FLUXO)).toEqual([])
    expect(partesDoFluxo(jobsDePr(lerFluxo(FLUXO).jobs))).toEqual(PARTES)
  })
  it('os jobs só da main continuam três, e fora da conta', () => {
    const { jobs } = lerFluxo(FLUXO)
    const dePr = jobsDePr(jobs)
    expect(jobs.filter((job) => !dePr.includes(job)).map(({ id }) => id)).toEqual([
      'build-para-a-chave',
      'tipos-do-banco',
      'chave-fora-do-pacote',
    ])
  })
})

describe('os projetos (RP-12)', () => {
  const conferir = (texto, projetos = PROJETOS) => conferirProjetos(texto, projetos)

  it('projeto sem job, tirado do ci.yml ou novo na configuração: vermelho', () => {
    expect(conferir(trocar(' --project=largura-480', ''))).toEqual([
      'o projeto largura-480 não está em nenhum job',
    ])
    expect(conferir(FLUXO, [...PROJETOS, { name: 'largura-1920' }])).toEqual([
      'o projeto largura-1920 não está em nenhum job',
    ])
  })
  it('projeto em dois jobs, ou duas vezes no mesmo: vermelho', () => {
    const b = '--project=largura-390'
    expect(conferir(trocar(b, `${b} --project=largura-360`))).toEqual([
      'o projeto largura-360 está 2 vezes: ponta-a-ponta-larguras-a, ponta-a-ponta-larguras-b',
    ])
    expect(conferir(trocar(b, `${b} ${b}`))).toEqual([
      'o projeto largura-390 está 2 vezes: ponta-a-ponta-larguras-b, ponta-a-ponta-larguras-b',
    ])
  })
  it('projeto que não existe: vermelho', () => {
    expect(conferir(trocar('--project=webkit-390', '--project=webkit-390 --project=x'))).toEqual([
      'o projeto x não existe',
    ])
  })
  it('os em série com as dependências, com mais trabalhadores ou misturados: vermelho', () => {
    const misturado = 'não roda os projetos em série juntos e sozinhos'
    const serie = '--project=noticias-estados'
    expect(conferir(trocar(' --no-deps --workers=1', ''))).toEqual([
      'o job ponta-a-ponta-em-serie roda noticias-estados, eventos-estados, banco-com-falha ' +
        'sem --no-deps e um trabalhador',
    ])
    expect(conferir(trocar(' --workers=1', '')).join()).toContain('comando que não sei ler')
    expect(conferir(trocar(' --project=banco-com-falha', '')).join()).toContain(misturado)
    expect(conferir(trocar(serie, `--project=webkit-390 ${serie}`)).join()).toContain(misturado)
  })
  it('comando com filtro, com arquivo ou que perdoa a falha: vermelho', () => {
    const fim = '--reporter=github,html,json'
    for (const resto of [' --grep=x', ' tests/e2e/seo.spec.ts', ' --shard=1/2', ' || true'])
      expect(conferir(trocar(fim, `${fim}${resto}`)).join()).toContain('comando que não sei ler')
  })
})

describe('o desenho (RP-12)', () => {
  it('job de alteração proposta fora do que o Verificacoes confere: vermelho', () => {
    expect(conferirFluxo(trocar('      - desempenho\n', ''))).toEqual([
      'o Verificacoes não confere o job desempenho',
    ])
    const novo = '  novo:\n    name: Novo\n    steps:\n      - name: X\n        run: x\n\n'
    expect(conferirFluxo(trocar('  desempenho:\n', `${novo}  desempenho:\n`))).toEqual([
      'o Verificacoes não confere o job novo',
    ])
  })
  it('o Verificacoes sem rodar sempre: vermelho', () => {
    const problema = ['o Verificacoes não roda sempre: falta `if: always()`']
    expect(conferirFluxo(trocar('    if: always()\n', ''))).toEqual(problema)
    expect(conferirFluxo(trocar('    if: always()\n', '    if: success()\n'))).toEqual(problema)
  })
  it('o Verificacoes com outro nome, ou esperando um job da main: vermelho', () => {
    expect(conferirFluxo(trocar('    name: Verificacoes\n', '    name: Final\n'))).toEqual([
      '0 jobs com o nome Verificacoes, e não 1',
    ])
    const item = '      - desempenho\n'
    expect(conferirFluxo(trocar(item, `${item}      - tipos-do-banco\n`))).toEqual([
      'o Verificacoes espera tipos-do-banco, que não é job de alteração proposta',
    ])
  })
  it('sem a conferência dos jobs, sem a soma ou sem os resultados: vermelho', () => {
    for (const trecho of ['partes-do-ci.mjs jobs', 'partes-do-ci.mjs somar'])
      expect(conferirFluxo(trocar(trecho, 'x'))).toEqual([`o Verificacoes não tem \`${trecho}\``])
    expect(conferirFluxo(FLUXO.replaceAll('toJSON(needs)', "'{}'"))).toHaveLength(1)
  })
  it('job que se pula, passo que se pula e falha perdoada: vermelho', () => {
    const nome = '    name: Desempenho\n'
    expect(conferirFluxo(trocar(nome, `${nome}    if: false\n`))).toEqual([
      'o job desempenho tem `if:`',
    ])
    expect(conferirFluxo(trocar(nome, `${nome}    continue-on-error: true\n`))).toEqual([
      'o job desempenho tem continue-on-error',
    ])
    const passo = '      - name: Prints das paginas\n'
    expect(conferirFluxo(trocar(passo, `${passo}        if: failure()\n`))).toEqual([
      'o job desempenho tem um passo com condição: Prints das paginas',
    ])
  })
  it('parte que não entrega a contagem: vermelho', () => {
    /* Os jobs do painel têm a mesma saída: quem os confere é o partes-do-painel.test.mjs. */
    const daParteA = '    name: Ponta a ponta, larguras A\n    runs-on: ubuntu-latest\n'
    const resto = '    timeout-minutes: 30\n    outputs:\n'
    const saida = '      contagem: ${{ steps.contar.outputs.contagem }}\n'
    expect(
      conferirFluxo(trocar(`${daParteA}${resto}${saida}`, `${daParteA}${resto}      x: y\n`))
    ).toEqual(['o job ponta-a-ponta-larguras-a roda ponta a ponta e não diz quantos casos rodou'])
  })
  it('job escrito de um jeito que a leitura não entende: vermelho', () => {
    expect(conferirFluxo(trocar('  desempenho:\n', '  x: { steps: [] }\n  desempenho:\n'))).toEqual(
      ['linha que não sei ler em jobs: x: { steps: [] }']
    )
  })
})

/* Um relatório do Playwright, na forma que ele grava: suíte dentro de suíte. */
const caso = (projectName, status, results = [{ status }]) => ({ projectName, status, results })
const relatorio = (...tests) => ({ suites: [{ specs: [], suites: [{ specs: [{ tests }] }] }] })
const numeros = (passaram, pulados = 0, semSucesso = 0) => ({ passaram, pulados, semSucesso })
const parte = (contagem) => ({
  result: 'success',
  outputs: contagem ? { contagem: JSON.stringify(contagem) } : {},
})

describe('a contagem de uma parte', () => {
  it('passou, passou na segunda vez, pulado, falhou e não rodou', () => {
    const lido = relatorio(
      caso('a', 'expected'),
      caso('a', 'flaky'),
      caso('a', 'skipped'),
      caso('b', 'unexpected'),
      caso('b', 'skipped', [])
    )
    expect(contar(lido)).toEqual({ a: numeros(2, 1), b: numeros(0, 0, 2) })
  })
  it('a lista da suíte inteira conta todos', () => {
    const lista = relatorio(caso('a', 'skipped', []), caso('a', 'skipped', []), caso('b', 'x'))
    expect(contarLista(lista)).toEqual({ a: 2, b: 1 })
  })
})

describe('a soma (RP-12)', () => {
  const lista = { a: 10, b: 5 }
  const needs = { um: parte({ a: numeros(8, 2) }), dois: parte({ b: numeros(4, 1) }) }
  const conferir = (trocas = {}, resto = {}) =>
    somar({ needs: { ...needs, ...trocas }, partes: ['um', 'dois'], lista, pulados: 3, ...resto })

  it('tudo igual: verde, e diz os números', () => {
    const { problemas, linhas } = conferir()
    expect(problemas).toEqual([])
    expect(linhas.at(-1)).toBe(
      'soma: 15 casos (12 passaram, 3 pulados) · suíte inteira: 15 · partes: 2 · projetos: 2'
    )
  })
  it('uma parte faltando, vazia ou ilegível: vermelho, com as duas quantidades', () => {
    for (const falta of [undefined, parte(null), parte({}), { outputs: { contagem: 'x' } }]) {
      const { problemas } = conferir({ dois: falta })
      expect(problemas).toContain('a parte dois não disse quantos casos rodou')
      expect(problemas).toContain('a soma das partes é 10, e a suíte inteira tem 15')
    }
  })
  it('um pulado a mais, com o total certo: vermelho', () => {
    expect(conferir({ dois: parte({ b: numeros(3, 2) }) }).problemas).toEqual([
      'pulados: 4, e o número versionado é 3',
    ])
  })
  it('um projeto a menos e outro a mais, com o total certo: vermelho', () => {
    expect(conferir({ dois: parte({ a: numeros(4, 1) }) }).problemas).toEqual([
      'o projeto a tem 15 casos nas partes e 10 na suíte',
      'o projeto b tem 0 casos nas partes e 5 na suíte',
    ])
  })
  it('caso que falhou ou não rodou, lista vazia e nenhuma parte: vermelho', () => {
    expect(conferir({ dois: parte({ b: numeros(3, 1, 1) }) }).problemas).toContain(
      'casos que falharam ou não rodaram: 1'
    )
    expect(conferir({}, { lista: {} }).problemas).toContain('o Playwright não listou nenhum caso')
    expect(conferir({}, { partes: [] }).problemas).toContain(
      'nenhuma parte de ponta a ponta no ci.yml'
    )
  })
  it('o número versionado dos pulados vale quando ninguém diz outro', () => {
    const { problemas } = somar({ needs, partes: ['um', 'dois'], lista })
    expect(problemas).toEqual([`pulados: 3, e o número versionado é ${PULADOS_DA_SUITE}`])
  })
})

describe('o resultado dos outros jobs (RP-12)', () => {
  it('só sucesso é verde: falha, cancelado, pulado e ausente dão vermelho, com o nome', () => {
    expect(conferirResultados({ a: { result: 'success' } }, ['a'])).toEqual([])
    for (const result of ['failure', 'cancelled', 'skipped'])
      expect(conferirResultados({ a: { result } }, ['a'])).toEqual([
        `o job a não terminou com sucesso: ${result}`,
      ])
    expect(conferirResultados({}, ['a'])).toEqual([
      'o job a não terminou com sucesso: sem resultado',
    ])
    expect(conferirResultados({}, [])).toEqual(['nenhum job para conferir'])
  })
})

afterAll(() => {
  const jobs = lerFluxo(FLUXO).jobs.length
  process.stdout.write(`partes do CI · projetos conferidos: ${PROJETOS.length} · jobs: ${jobs}\n`)
})
