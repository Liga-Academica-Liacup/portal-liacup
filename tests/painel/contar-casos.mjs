/*
 * CONTA OS CASOS DE UMA PARTE DA SUÍTE DO PAINEL (Q29 (a) da imagem-das-noticias), para o Verificacoes do
 * CI somar as partes. É um relator do Playwright, chamado por scripts/testar-painel/partes.mjs.
 *
 * SÓ O NOME DO PROJETO E O RESULTADO de cada caso vão para o arquivo, na forma do relatório `json` do
 * Playwright, que o scripts/partes-do-ci/funcoes.mjs já lê. Aquele relatório não serve aqui: ele guarda o
 * que cada teste escreveu e a mensagem de cada falha, e nada do que se digita nesta suíte se grava.
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'

export default class ContarCasos {
  onBegin(_configuracao, suite) {
    this.suite = suite
  }

  onEnd() {
    const arquivo = process.env.CONTAGEM_DO_PAINEL
    if (!arquivo) throw new Error('falta CONTAGEM_DO_PAINEL')
    const tests = this.suite.allTests().map((caso) => ({
      projectName: caso.parent.project()?.name,
      status: caso.outcome(),
      results: caso.results.map(({ status }) => ({ status })),
    }))
    mkdirSync(dirname(arquivo), { recursive: true })
    writeFileSync(arquivo, JSON.stringify({ suites: [{ specs: [{ tests }] }] }))
  }

  printsToStdio() {
    return false
  }
}
