#!/usr/bin/env node
/*
 * CONFERE AS PARTES DO CI (change entrar-no-painel, 5.1, D7).
 *
 * Só faz sentido no CI, e quem o chama é o .github/workflows/ci.yml:
 *
 *   contar <relatorio.json> [...]   em cada parte do ponta a ponta: lê o relatório do Playwright e
 *                                   entrega ao job a contagem dos casos de cada projeto
 *   contar-painel <parte> <suite>   em cada parte da suíte do painel: entrega a contagem da parte e a
 *                                   lista da suíte inteira, que só se faz com o site compilado
 *   jobs                            no Verificacoes: todos os outros jobs terminaram com sucesso, e
 *                                   o ci.yml não tem job fora da conta
 *   somar <lista.json>              no Verificacoes: a soma das partes é a suíte inteira
 *   painel                          no Verificacoes: o mesmo, para a suíte do painel
 *
 * Os três últimos leem da variável NEEDS o que o GitHub entrega sobre os outros jobs. Nenhum passo
 * precisa de dependência instalada. A contagem só leva nomes de projeto e números.
 *
 * Código 0, tudo confere; 1, algo não confere, ou não deu para conferir. As regras, com o número
 * versionado dos pulados, estão em ./partes-do-ci/funcoes.mjs.
 */
import { appendFileSync, readFileSync } from 'node:fs'
import { CI } from '../tests/valor-de-prova.mjs'
import {
  conferirFluxo,
  conferirResultados,
  contar,
  contarLista,
  jobsDePr,
  lerFluxo,
  NOME_DO_FINAL,
  partesDoFluxo,
  partesDoPainel,
  somar,
  somarPainel,
} from './partes-do-ci/funcoes.mjs'

const lerJson = (arquivo) => JSON.parse(readFileSync(arquivo, 'utf8'))
const lerNeeds = () => JSON.parse(process.env.NEEDS ?? '')
const lerCi = () => readFileSync(CI, 'utf8')

const jobsDoFluxo = () => jobsDePr(lerFluxo(lerCi()).jobs)

/** Entrega um número ao job, pelo nome da saída. Sem nenhum caso, é problema. */
function entregar(nome, casos) {
  if (Object.keys(casos).length === 0)
    return { problemas: ['os relatórios não trazem nenhum caso'], linhas: [] }
  if (process.env.GITHUB_OUTPUT)
    appendFileSync(process.env.GITHUB_OUTPUT, `${nome}=${JSON.stringify(casos)}\n`)
  return { problemas: [], linhas: [`${nome}: ${JSON.stringify(casos)}`] }
}

const MODOS = {
  contar(arquivos) {
    if (arquivos.length === 0) return { problemas: ['nenhum relatório para contar'], linhas: [] }
    /* Um projeto em dois relatórios da mesma parte soma, e a conta final o acusa. */
    return entregar('contagem', contar({ suites: arquivos.flatMap((um) => lerJson(um).suites) }))
  },
  'contar-painel'(arquivos) {
    if (arquivos.length !== 2)
      return { problemas: ['faltam a contagem da parte e a lista da suíte'], linhas: [] }
    const [daParte, daSuite] = arquivos.map(lerJson)
    const entregas = [
      entregar('contagem', contar(daParte)),
      entregar('suite', contarLista(daSuite)),
    ]
    return {
      problemas: entregas.flatMap(({ problemas }) => problemas),
      linhas: entregas.flatMap(({ linhas }) => linhas),
    }
  },
  jobs() {
    const texto = lerCi()
    const outros = jobsDePr(lerFluxo(texto).jobs)
      .filter(({ nome }) => nome !== NOME_DO_FINAL)
      .map(({ id }) => id)
    return {
      problemas: [...conferirFluxo(texto), ...conferirResultados(lerNeeds(), outros)],
      linhas: [`jobs conferidos: ${outros.length} (${outros.join(', ')})`],
    }
  },
  somar([arquivo]) {
    const partes = partesDoFluxo(jobsDoFluxo())
    return somar({ needs: lerNeeds(), partes, lista: contarLista(lerJson(arquivo)) })
  },
  painel: () => somarPainel({ needs: lerNeeds(), partes: partesDoPainel(jobsDoFluxo()) }),
}

const [modo, ...resto] = process.argv.slice(2)
try {
  if (!Object.hasOwn(MODOS, modo ?? ''))
    throw new Error('use contar, contar-painel, jobs, somar ou painel')
  const { problemas, linhas } = MODOS[modo](resto)
  linhas.forEach((linha) => console.log(linha))
  problemas.forEach((problema) => console.error(`  VERMELHO: ${problema}`))
  console.log(problemas.length === 0 ? 'VERIFICADO' : `problemas: ${problemas.length}`)
  process.exitCode = problemas.length === 0 ? 0 : 1
} catch (erro) {
  console.error(`NAO VERIFICADO — partes do CI: ${erro.message}`)
  process.exitCode = 1
}
