/*
 * @vitest-environment node
 *
 * O valor de prova da barreira 3 no job Verificacoes (change papeis-da-diretoria-no-banco-3,
 * D2; LB-10; Q1 (a) do Portão 1).
 *
 * O passo `Build` compila com um valor de prova no lugar da chave de serviço, e o passo logo
 * depois roda a barreira com o mesmo valor. Se os dois perderem a combinação — o build sem o
 * valor, ou a barreira com outro —, a barreira procura um texto que não estava no build e diz
 * VERIFICADO sem ter verificado. Este teste lê o `.github/workflows/ci.yml` do repositório e
 * exige o mesmo literal nos dois passos, sem forma de chave e sem nenhum `secrets.` no job.
 *
 * A leitura do arquivo é por linha, sem biblioteca de YAML: nenhuma dependência nova. Os
 * casos de `conferir` com texto montado aqui são o RP-12: os valores diferentes dão vermelho.
 */
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const CI = fileURLToPath(new URL('../../.github/workflows/ci.yml', import.meta.url))
const JOB = 'verificar'
const PASSO_DO_BUILD = 'Build'
const PASSO_DA_BARREIRA = 'Valor de prova fora do pacote compilado'
// eslint-disable-next-line no-restricted-syntax -- o teste precisa do nome para procurá-lo; não lê a variável
const NOME = 'SUPABASE_SERVICE_ROLE_KEY'
const FORMAS_DE_CHAVE = ['sb_secret_', 'sb_publishable_', 'eyJ', 'sbp_']

// As linhas de um job: da linha `  <job>:` até o próximo job, no mesmo recuo.
function linhasDoJob(texto, job) {
  const linhas = texto.replace(/\r\n?/g, '\n').split('\n')
  const inicio = linhas.findIndex((linha) => linha === `  ${job}:`)
  if (inicio === -1) return []
  const fim = linhas.findIndex((linha, i) => i > inicio && /^ {2}[\w-]+:\s*$/.test(linha))
  return linhas.slice(inicio, fim === -1 ? undefined : fim)
}

// Os passos de um job, como { nome, linhas }: cada um começa em `      - name: <nome>`.
function passos(linhasDeUmJob) {
  const lista = []
  for (const linha of linhasDeUmJob) {
    const inicio = linha.match(/^ {6}- name: (.+?)\s*$/)
    if (inicio) lista.push({ nome: inicio[1], linhas: [] })
    else if (/^ {6}- /.test(linha)) lista.push({ nome: null, linhas: [] })
    else if (lista.length > 0) lista.at(-1).linhas.push(linha)
  }
  return lista
}

// O literal da chave no `env:` de um passo, sem aspas; null quando não há.
function valorNoPasso(passo) {
  const linha = passo.linhas.find((l) => l.trim().startsWith(`${NOME}:`))
  if (linha === undefined) return null
  return linha
    .trim()
    .slice(NOME.length + 1)
    .trim()
    .replace(/^(['"])(.*)\1$/, '$2')
}

/*
 * Os problemas do texto do ci.yml, em frases; lista vazia quando está certo. Função pura, de
 * propósito como função pura: os casos de RP-12 passam texto montado.
 */
function conferir(texto) {
  const job = linhasDoJob(texto, JOB)
  if (job.length === 0) return [`o job ${JOB} não está no ci.yml`]
  const problemas = []
  if (job.some((linha) => linha.includes('secrets.'))) {
    problemas.push(`o job ${JOB} cita secrets.`)
  }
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

// Um ci.yml mínimo com os dois passos e os valores dados.
const montar = (doBuild, daBarreira) =>
  [
    'jobs:',
    `  ${JOB}:`,
    '    name: Verificacoes',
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
    '    steps:',
    '      - name: Chave',
    '        env:',
    `          ${NOME}: \${{ secrets.${NOME} }}`,
    '',
  ].join('\n')

const PROVA = 'valor-de-prova-do-teste-nao-e-segredo-0123456789-abcdef'

describe('o ci.yml do repositório', () => {
  it('traz o mesmo valor de prova nos dois passos, sem segredo no job', () => {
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
    expect(conferir(texto)).toContain(`o job ${JOB} cita secrets.`)
  })

  it('o valor com forma de chave: vermelho', () => {
    const valor = `sb_secret_${PROVA}`
    expect(conferir(montar(valor, valor))).toContain('o valor tem a forma de chave sb_secret_')
  })

  it('o secrets. de outro job não conta', () => {
    expect(conferir(montar(PROVA, PROVA))).not.toContain(`o job ${JOB} cita secrets.`)
  })
})
