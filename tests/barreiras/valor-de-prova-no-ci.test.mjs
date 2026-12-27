/*
 * @vitest-environment node
 *
 * O valor de prova da barreira 3 no job Conferencias (change papeis-da-diretoria-no-banco-3,
 * D2; LB-10; Q1 (a) do Portão 1).
 *
 * O passo `Build` compila com um valor de prova no lugar da chave de serviço, e o passo logo
 * depois roda a barreira com o mesmo valor. Se os dois perderem a combinação — o build sem o
 * valor, ou a barreira com outro —, a barreira procura um texto que não estava no build e diz
 * VERIFICADO sem ter verificado. Este teste lê o `.github/workflows/ci.yml` do repositório e
 * exige o mesmo literal nos dois passos, sem forma de chave. E exige que NENHUM job que
 * roda em alteração proposta cite segredo ou ambiente (change entrar-no-painel, D7).
 *
 * O `.env.example` traz o mesmo texto (change seguranca-do-painel, D7): é o que o `.env` de quem
 * começa recebe, e as barreiras que rodam na máquina o procuram. Se o valor de lá for outro, a
 * falha diz só que são diferentes: um valor diferente pode ser uma chave de verdade.
 *
 * A leitura do ci.yml está em tests/valor-de-prova.mjs, que o e2e também usa. Os casos de `conferir` com texto montado aqui são o RP-12: os valores diferentes dão vermelho.
 */
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { SO_NA_MAIN, jobsDePr, lerFluxo } from '../../scripts/partes-do-ci/funcoes.mjs'
import {
  CI,
  JOB,
  NOME,
  PASSO_DO_BUILD,
  lerValorDeProva,
  linhasDoJob,
  passos,
  valorNoPasso,
} from '../valor-de-prova.mjs'

const EXEMPLO_DO_AMBIENTE = fileURLToPath(new URL('../../.env.example', import.meta.url))
const PASSO_DA_BARREIRA = 'Valor de prova fora do pacote compilado'
const FORMAS_DE_CHAVE = ['sb_secret_', 'sb_publishable_', 'eyJ', 'sbp_']

/*
 * Segredo e ambiente em todo job de alteração proposta, e no começo do arquivo, que vale para
 * todos. Só os jobs que dizem que são da `main` podem citá-los. `secrets` em qualquer forma:
 * `secrets.X`, `secrets['X']`, `toJSON(secrets)` e `secrets: inherit`. Comentário não conta.
 */
function conferirSegredos(texto) {
  const { antes, jobs } = lerFluxo(texto)
  const problemas = []
  for (const { id, linhas } of [{ id: null, linhas: antes }, ...jobsDePr(jobs)]) {
    const onde = id === null ? 'o começo do arquivo' : `o job ${id}`
    if (linhas.some((linha) => /\bsecrets\b/i.test(linha))) problemas.push(`${onde} cita secrets`)
    if (linhas.some((linha) => /\benvironment['"]?\s*:/.test(linha)))
      problemas.push(`${onde} cita environment`)
  }
  return problemas
}

/*
 * Os problemas do texto do ci.yml, em frases; lista vazia quando está certo. Função pura, de
 * propósito como função pura: os casos de RP-12 passam texto montado.
 */
function conferir(texto) {
  const job = linhasDoJob(texto, JOB)
  if (job.length === 0) return [`o job ${JOB} não está no ci.yml`]
  const problemas = conferirSegredos(texto)
  const lista = passos(job)
  const indice = (nome) => lista.findIndex((passo) => passo.nome === nome)
  const iBuild = indice(PASSO_DO_BUILD)
  const iBarreira = indice(PASSO_DA_BARREIRA)
  if (iBuild === -1) return [...problemas, `falta o passo ${PASSO_DO_BUILD}`]
  if (iBarreira === -1) return [...problemas, `falta o passo ${PASSO_DA_BARREIRA}`]
  if (iBarreira !== iBuild + 1) problemas.push('a barreira não vem logo depois do Build')
  const doBuild = valorNoPasso(lista[iBuild])
  const daBarreira = valorNoPasso(lista[iBarreira])
  if (!doBuild) problemas.push(`o passo ${PASSO_DO_BUILD} não traz ${NOME}`)
  if (!daBarreira) problemas.push(`o passo ${PASSO_DA_BARREIRA} não traz ${NOME}`)
  if (doBuild && daBarreira && doBuild !== daBarreira) {
    problemas.push('os dois passos trazem valores diferentes')
  }
  if (doBuild && daBarreira === doBuild) {
    if (doBuild.length < 40) problemas.push('o valor de prova tem menos de 40 caracteres')
    if (!doBuild.includes('nao-e-segredo')) problemas.push('o valor não diz que não é segredo')
    if (/\$\{\{/.test(doBuild)) problemas.push('o valor é uma expressão, não um literal')
    for (const forma of FORMAS_DE_CHAVE) {
      if (doBuild.includes(forma)) problemas.push(`o valor tem a forma de chave ${forma}`)
    }
    if (!lista[iBarreira].linhas.some((l) => l.includes('verificar-chave-de-servico.mjs'))) {
      problemas.push('o passo da barreira não roda a barreira 3')
    }
  }
  return problemas
}

/*
 * Os problemas da linha da chave no .env.example, comparada com o valor de prova. Nenhuma frase
 * traz o valor achado.
 */
function conferirExemplo(texto, prova) {
  const valores = texto
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map((linha) => linha.match(/^\s*(?:export\s+)?([A-Z_]+)\s*=(.*)$/))
    .filter((achado) => achado?.[1] === NOME)
    .map((achado) => achado[2].trim().replace(/^(['"])(.*)\1$/, '$2'))
  if (valores.length !== 1)
    return [`o .env.example traz ${NOME} em ${valores.length} linhas, e não 1`]
  if (valores[0] === '') return [`o .env.example traz ${NOME} sem valor`]
  return valores[0] === prova
    ? []
    : ['o .env.example traz um valor diferente do de prova do ci.yml']
}

// Um ci.yml mínimo com os dois passos e os valores dados.
const montar = (doBuild, daBarreira) =>
  [
    'jobs:',
    `  ${JOB}:`,
    '    name: Conferencias',
    '    steps:',
    `      - name: ${PASSO_DO_BUILD}`,
    '        env:',
    `          ${NOME}: ${doBuild}`,
    '        run: npm run build',
    `      - name: ${PASSO_DA_BARREIRA}`,
    '        env:',
    `          ${NOME}: ${daBarreira}`,
    '        run: node scripts/verificar-chave-de-servico.mjs',
    '  outro:',
    `    if: ${SO_NA_MAIN}`,
    '    environment: da-main',
    '    steps:',
    '      - name: Chave',
    '        env:',
    `          ${NOME}: \${{ secrets.${NOME} }}`,
    '',
  ].join('\n')

const PROVA = 'valor-de-prova-do-teste-nao-e-segredo-0123456789-abcdef'

describe('o ci.yml do repositório', () => {
  it('traz o mesmo valor de prova nos dois passos, e nenhum job de alteração proposta cita segredo', () => {
    expect(conferir(readFileSync(CI, 'utf8'))).toEqual([])
  })
})

describe('a conferência, com texto montado (RP-12)', () => {
  it('valores iguais: nenhum problema', () => {
    expect(conferir(montar(PROVA, PROVA))).toEqual([])
  })

  it('valores diferentes: vermelho', () => {
    expect(conferir(montar(PROVA, `${PROVA}-outro`))).toEqual([
      'os dois passos trazem valores diferentes',
    ])
  })

  it('o build sem o valor: vermelho', () => {
    const texto = montar(PROVA, PROVA).replace(
      `          ${NOME}: ${PROVA}\n        run: npm`,
      '        run: npm'
    )
    expect(conferir(texto)).toContain(`o passo ${PASSO_DO_BUILD} não traz ${NOME}`)
  })

  it('um secrets. no job: vermelho', () => {
    const texto = montar(`\${{ secrets.${NOME} }}`, `\${{ secrets.${NOME} }}`)
    expect(conferir(texto)).toContain(`o job ${JOB} cita secrets`)
  })

  it('segredo ou ambiente em outro job de alteração proposta, em qualquer forma: vermelho', () => {
    const com = (linha) => `${montar(PROVA, PROVA)}  novo:\n    steps:\n${linha}\n`
    for (const forma of [
      '          X: ${{ secrets.X }}',
      "          X: ${{ secrets['X'] }}",
      '          X: ${{ toJSON(secrets) }}',
      '    secrets: inherit',
    ])
      expect(conferir(com(forma))).toEqual(['o job novo cita secrets'])
    expect(conferir(com('    environment: da-main'))).toEqual(['o job novo cita environment'])
    expect(conferir(com('      # secrets.X num comentário'))).toEqual([])
  })

  it('segredo antes dos jobs, que valeria para todos: vermelho', () => {
    const texto = `env:\n  X: \${{ secrets.X }}\n${montar(PROVA, PROVA)}`
    expect(conferir(texto)).toEqual(['o começo do arquivo cita secrets'])
  })

  it('o valor com forma de chave: vermelho', () => {
    const valor = `sb_secret_${PROVA}`
    expect(conferir(montar(valor, valor))).toContain('o valor tem a forma de chave sb_secret_')
  })

  it('o segredo de um job só da main não conta; sem a condição, conta', () => {
    const texto = montar(PROVA, PROVA)
    expect(conferir(texto)).toEqual([])
    expect(conferir(texto.replace(`    if: ${SO_NA_MAIN}\n`, ''))).toEqual([
      'o job outro cita secrets',
      'o job outro cita environment',
    ])
  })
})

describe('o .env.example traz o valor de prova do ci.yml', () => {
  it('o do repositório: o mesmo texto, numa linha só', () => {
    expect(conferirExemplo(readFileSync(EXEMPLO_DO_AMBIENTE, 'utf8'), lerValorDeProva())).toEqual(
      []
    )
  })

  it('RP-12: valor diferente, vermelho, sem mostrar o valor', () => {
    const problemas = conferirExemplo(`A=1\n${NOME}=${PROVA}-outro\n`, PROVA)
    expect(problemas).toEqual(['o .env.example traz um valor diferente do de prova do ci.yml'])
    expect(problemas.join()).not.toContain(PROVA)
  })

  it('RP-12: sem valor, sem a linha e com a linha repetida, vermelho', () => {
    expect(conferirExemplo(`${NOME}=\n`, PROVA)).toEqual([`o .env.example traz ${NOME} sem valor`])
    expect(conferirExemplo(`# ${NOME}=${PROVA}\n`, PROVA)).toEqual([
      `o .env.example traz ${NOME} em 0 linhas, e não 1`,
    ])
    expect(conferirExemplo(`${NOME}=${PROVA}\n${NOME}=x\n`, PROVA)).toEqual([
      `o .env.example traz ${NOME} em 2 linhas, e não 1`,
    ])
  })

  it('o mesmo valor, com aspas ou sem, verde', () => {
    expect(conferirExemplo(`${NOME}=${PROVA}\n`, PROVA)).toEqual([])
    expect(conferirExemplo(`${NOME}="${PROVA}"\r\n`, PROVA)).toEqual([])
  })
})
