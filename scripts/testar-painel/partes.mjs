/*
 * A SUÍTE DO PAINEL EM DUAS PARTES, SÓ NO CI (Q29 (a) da imagem-das-noticias).
 *
 * Para quem não programa: inteira, a suíte não cabe nos 10 minutos do CI. Lá, duas máquinas fazem uma
 * parte cada uma, ao mesmo tempo. Aqui, no computador de quem desenvolve, ela roda inteira, como sempre.
 *
 * `juntos` roda vários testes ao mesmo tempo. `em-serie` são os que precisam da máquina e do banco só
 * para si. Cada projeto do playwright.painel.config.ts está em exatamente uma parte, e cada parte em
 * exatamente um job: quem cobra é o tests/barreiras/partes-do-painel.test.mjs, e, no CI, o Verificacoes
 * soma os casos das duas contra a suíte inteira.
 */
export const PARTES = {
  juntos: ['painel-chromium', 'painel-webkit-390'],
  'em-serie': ['painel-sozinho'],
}

/** Confere que nada dos testes ficou no banco. Está nos que rodam sozinhos, e fecha a suíte inteira. */
export const CONFERENCIA_DO_FIM = 'ultima-conferencia.sozinho.painel.ts'

/** Onde a parte deixa os números, e só eles: o que o job entrega ao Verificacoes. */
export const arquivosDaParte = (parte) => ({
  suite: `out/partes-do-ci/painel-${parte}-suite.json`,
  contagem: `out/partes-do-ci/painel-${parte}.json`,
})

/** Só grava nome de projeto e resultado: o relatório do Playwright traria o que os testes digitam. */
const CONTAR = './tests/painel/contar-casos.mjs'
const projetos = (nomes) => nomes.map((nome) => `--project=${nome}`)

/**
 * O que se pede ao Playwright, na ordem. Sem parte, a suíte inteira, num comando só. Com parte: a lista
 * da suíte inteira, que só sai com o site compilado; a parte, sem puxar as outras (`--no-deps`); e, na
 * que não tem a conferência do fim, a conferência, a mais e fora da soma.
 */
export function rodadasDaParte(parte) {
  if (parte === undefined) return [{ argumentos: [] }]
  const nomes = PARTES[parte]
  const { suite, contagem } = arquivosDaParte(parte)
  const rodadas = [
    { argumentos: ['--list', `--reporter=${CONTAR}`], grava: suite },
    { argumentos: [...projetos(nomes), '--no-deps', `--reporter=list,${CONTAR}`], grava: contagem },
  ]
  if (!nomes.includes('painel-sozinho'))
    rodadas.push({
      argumentos: [CONFERENCIA_DO_FIM, ...projetos(['painel-sozinho']), '--no-deps'],
    })
  return rodadas
}

/** `--local`, `--no-banco-local` ou nada, e a parte, que só existe no banco local. */
export function lerOpcoes(argumentos) {
  const [opcao = '', comParte, ...resto] = argumentos
  const modo = { '': 'teste', '--local': 'local', '--no-banco-local': 'no-banco-local' }[opcao]
  if (modo === undefined || resto.length > 0) return {}
  if (comParte === undefined) return { modo }
  const parte = /^--parte=(.+)$/.exec(comParte)?.[1]
  if (modo === 'teste' || !Object.hasOwn(PARTES, parte ?? '')) return {}
  return { modo, parte }
}
