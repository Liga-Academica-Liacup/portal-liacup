/*
 * A SUÍTE DO PAINEL EM DUAS PARTES (Q29 (a) da imagem-das-noticias).
 *
 * Para quem não programa: inteira, a suíte não cabe nos 10 minutos do CI. Lá, duas máquinas fazem uma
 * parte cada uma, ao mesmo tempo. No computador de quem desenvolve, roda uma parte de cada vez, ou só alguns
 * arquivos, com `--arquivo`.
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

/** O nome do arquivo de quem roda sozinho, o mesmo do playwright.painel.config.ts. */
const SOZINHO = /\.sozinho\.painel\.ts$/

/*
 * O Playwright trata o argumento como expressão e procura no caminho inteiro: `noticias.painel.ts` pegaria
 * também `telas-das-noticias.painel.ts`. Aqui o nome vai exato, para os dois tipos de barra.
 */
const nomeExato = (arquivo) => `[\\\\/]${arquivo.replaceAll('.', '\\.')}$`

/**
 * Só alguns arquivos (encurtar-os-testes, D3): primeiro os que rodam juntos, se houver; depois os sozinhos,
 * com a conferência do fim, que é a última deles pelo nome. Nenhuma rodada grava números: não é parte do CI.
 */
export function rodadasDosArquivos(arquivos) {
  const rodada = (nomes, parte) => ({
    argumentos: [...nomes.map(nomeExato), ...projetos(PARTES[parte]), '--no-deps'],
  })
  const juntos = arquivos.filter((arquivo) => !SOZINHO.test(arquivo))
  const sozinhos = arquivos.filter((arquivo) => SOZINHO.test(arquivo))
  return [
    ...(juntos.length > 0 ? [rodada(juntos, 'juntos')] : []),
    rodada([...sozinhos, CONFERENCIA_DO_FIM], 'em-serie'),
  ]
}

/** Como a saída chama a suíte. Com alguns arquivos, diz que foi só uma parte, e quais. */
export const nomeDaSuite = (arquivos) =>
  arquivos ? `SÓ UMA PARTE do painel (arquivos: ${arquivos.join(', ')})` : 'suíte do painel'

/** As palavras do script do banco local, que escreve as últimas linhas: o nome da etapa e as do resultado. */
export const palavrasDoBancoLocal = (arquivos) => ({
  etapa: arquivos ? 'só uma parte do painel' : 'a suíte do painel',
  titulo: `${nomeDaSuite(arquivos)} no banco local`,
  semProva: 'nada foi provado sobre o painel',
  passou: `banco criado, ${arquivos ? 'só esses arquivos rodados' : 'suíte rodada'} e banco apagado`,
})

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

const ARQUIVO = /^--arquivo(=|$)/

/**
 * Os `--arquivo=<nome>`, ou `null` se não houver nenhum: aí quem lê é o lerOpcoes. `existentes` são os nomes
 * que há em tests/painel. O que não vale volta em `recusa`, com o motivo.
 */
export function lerArquivosPedidos(argumentos, existentes) {
  if (!argumentos.some((um) => ARQUIVO.test(um))) return null
  const [opcao, ...resto] = argumentos
  const { modo } = lerOpcoes([opcao])
  if (modo !== 'local' && modo !== 'no-banco-local')
    return { recusa: '--arquivo só existe no banco local: npm run test:painel:local' }
  const outra = resto.find((um) => !ARQUIVO.test(um))
  if (outra !== undefined) return { recusa: `--arquivo não se junta a outra opção: ${outra}` }

  const arquivos = resto.map((um) => um.slice('--arquivo='.length))
  for (const [posicao, nome] of arquivos.entries()) {
    if (nome === '') return { recusa: 'falta o nome: --arquivo=<nome>.painel.ts' }
    if (/[\\/]/.test(nome)) return { recusa: `o nome vai sem pasta: ${nome}` }
    if (!nome.endsWith('.painel.ts') || !existentes.includes(nome))
      return { recusa: `não há este arquivo de teste em tests/painel, com o nome inteiro: ${nome}` }
    if (nome === CONFERENCIA_DO_FIM)
      return { recusa: `${nome} já entra em todo pedido, no fim, e sozinha não provaria nada` }
    if (arquivos.indexOf(nome) !== posicao) return { recusa: `arquivo repetido: ${nome}` }
  }
  return { modo, arquivos }
}
