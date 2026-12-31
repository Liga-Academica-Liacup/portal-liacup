/*
 * As regras da divisão do CI (change entrar-no-painel, D7, Q7 (a)). Quem as usa são o
 * ../conferir-partes-do-ci.mjs, no job Verificacoes, e o tests/barreiras/partes-do-ci.test.mjs.
 *
 * Para quem não programa: os testes foram divididos em partes que rodam ao mesmo tempo. Aqui se
 * confere que nenhuma parte ficou de fora, e que a soma dos testes delas é a suíte inteira.
 *
 * A leitura do ci.yml é por linha, sem biblioteca de YAML: o que ela não sabe ler é problema, e
 * nunca silêncio. Funções puras: recebem texto ou objeto e devolvem os problemas, em frases.
 */
import { linhasDoJob, passos } from '../../tests/valor-de-prova.mjs'

/*
 * QUANTOS CASOS DO PONTA A PONTA SE PULAM DE PROPÓSITO, na suíte inteira: medidas que só valem em
 * algumas larguras. Um pulado a mais é um teste que parou de medir. Este número só muda no mesmo
 * commit do teste que o muda, com o motivo.
 */
export const PULADOS_DA_SUITE = 28

export const NOME_DO_FINAL = 'Verificacoes'
export const SO_NA_MAIN = "github.event_name == 'push' && github.ref == 'refs/heads/main'"

/* ---------- a leitura do ci.yml ---------- */

const ehComentario = (linha) => /^\s*#/.test(linha)
const campo = (linhas, nome) =>
  linhas
    .find((linha) => linha.startsWith(`    ${nome}:`))
    ?.slice(nome.length + 5)
    .trim()

/** O `needs:` de um job, numa linha só ou em lista. */
function lerNeeds(linhas) {
  const valor = campo(linhas, 'needs')
  if (valor === undefined) return []
  if (valor !== '')
    return valor
      .replace(/^\[|\]$/g, '')
      .split(',')
      .map((job) => job.trim())
  const inicio = linhas.indexOf('    needs:') + 1
  const fim = linhas.findIndex((linha, i) => i >= inicio && !/^ {6}- /.test(linha))
  return linhas.slice(inicio, fim === -1 ? undefined : fim).map((linha) => linha.slice(8).trim())
}

/** Os jobs do ci.yml, sem as linhas de comentário, e o que vem antes deles. */
export function lerFluxo(texto) {
  const linhas = texto.replace(/\r\n?/g, '\n').split('\n')
  const inicio = linhas.indexOf('jobs:')
  const antes = linhas.slice(0, Math.max(inicio, 0)).filter((linha) => !ehComentario(linha))
  if (inicio === -1) return { antes, jobs: [], ilegiveis: ['jobs:'] }
  const noRecuo = linhas
    .slice(inicio + 1)
    .filter((linha) => /^ {0,2}\S/.test(linha) && !ehComentario(linha))
  const ids = noRecuo.map((linha) => /^ {2}([\w-]+):\s*$/.exec(linha)?.[1])
  const jobs = ids.filter(Boolean).map((id) => {
    const doJob = linhasDoJob(texto, id).filter((linha) => !ehComentario(linha))
    return {
      id,
      nome: campo(doJob, 'name'),
      se: campo(doJob, 'if'),
      needs: lerNeeds(doJob),
      linhas: doJob,
      passos: passos(doJob),
    }
  })
  return { antes, jobs, ilegiveis: noRecuo.filter((_, i) => !ids[i]) }
}

/** Os jobs que rodam em alteração proposta: todos, menos os que dizem que são só da `main`. */
export const jobsDePr = (jobs) => jobs.filter((job) => job.se !== SO_NA_MAIN)

const contem = (job, texto) => job.linhas.some((linha) => linha.includes(texto))
const RODA_PARTE = /playwright test(?!.*--list)/
/** Os jobs que levam uma parte do ponta a ponta. */
export const partesDoFluxo = (jobs) =>
  jobs.filter((job) => job.linhas.some((linha) => RODA_PARTE.test(linha))).map(({ id }) => id)

/** O desenho: o final roda sempre, espera todos os outros, e nenhum deles avisa sem barrar. */
export function conferirFluxo(texto) {
  const { jobs, ilegiveis } = lerFluxo(texto)
  const problemas = ilegiveis.map((linha) => `linha que não sei ler em jobs: ${linha.trim()}`)
  const dePr = jobsDePr(jobs)
  const finais = jobs.filter(({ nome }) => nome === NOME_DO_FINAL)
  if (finais.length !== 1)
    return [...problemas, `${finais.length} jobs com o nome ${NOME_DO_FINAL}, e não 1`]
  const [final] = finais
  const outros = dePr.filter((job) => job !== final)

  if (final.se !== 'always()')
    problemas.push(`o ${NOME_DO_FINAL} não roda sempre: falta \`if: always()\``)
  for (const { id } of outros)
    if (!final.needs.includes(id)) problemas.push(`o ${NOME_DO_FINAL} não confere o job ${id}`)
  for (const id of final.needs)
    if (!outros.some((job) => job.id === id))
      problemas.push(`o ${NOME_DO_FINAL} espera ${id}, que não é job de alteração proposta`)
  for (const trecho of [
    'toJSON(needs)',
    'partes-do-ci.mjs jobs',
    'partes-do-ci.mjs somar',
    'partes-do-ci.mjs painel',
  ])
    if (!contem(final, trecho)) problemas.push(`o ${NOME_DO_FINAL} não tem \`${trecho}\``)

  for (const job of dePr) {
    if (contem(job, 'continue-on-error')) problemas.push(`o job ${job.id} tem continue-on-error`)
    if (job !== final && job.se !== undefined) problemas.push(`o job ${job.id} tem \`if:\``)
    /* O único passo com condição é o que guarda os relatórios de uma falha. */
    for (const passo of job.passos) {
      const se = passo.linhas.find((linha) => /^ {8}if:/.test(linha))?.trim()
      const guarda = passo.linhas.some((linha) => linha.includes('actions/upload-artifact@'))
      if (se !== undefined && !(se === 'if: failure()' && guarda))
        problemas.push(`o job ${job.id} tem um passo com condição: ${passo.nome}`)
    }
  }
  for (const id of partesDoFluxo(dePr)) {
    const job = dePr.find((um) => um.id === id)
    if (
      !contem(job, 'contagem: ${{ steps.contar.outputs.contagem }}') ||
      !contem(job, 'partes-do-ci.mjs contar ')
    )
      problemas.push(`o job ${id} roda ponta a ponta e não diz quantos casos rodou`)
  }
  return problemas
}

/* A forma inteira do comando: filtro, arquivo ou `|| true` a mais não passam. */
const COMANDO =
  /^ {8}run: npx playwright test((?: --project=[\w-]+)+)( --no-deps --workers=1)? --reporter=github,html,json$/

/**
 * Cada projeto do playwright.config.ts em exatamente um job. Os que têm dependência dividem o banco
 * falso: vão num comando só deles, na ordem da configuração, um caso de cada vez.
 */
export function conferirProjetos(texto, projetos) {
  const problemas = []
  const comandos = []
  for (const job of jobsDePr(lerFluxo(texto).jobs))
    for (const linha of job.linhas.filter((uma) => RODA_PARTE.test(uma))) {
      const achado = COMANDO.exec(linha)
      if (!achado) problemas.push(`comando que não sei ler no job ${job.id}: ${linha.trim()}`)
      else
        comandos.push({
          job: job.id,
          nomes: achado[1]
            .trim()
            .split(/ ?--project=/)
            .filter(Boolean),
          emSerie: achado[2] !== undefined,
        })
    }

  for (const { name } of projetos) {
    const onde = comandos.flatMap(({ job, nomes }) =>
      nomes.filter((n) => n === name).map(() => job)
    )
    if (onde.length === 0) problemas.push(`o projeto ${name} não está em nenhum job`)
    if (onde.length > 1)
      problemas.push(`o projeto ${name} está ${onde.length} vezes: ${onde.join(', ')}`)
  }
  const conhecidos = projetos.map(({ name }) => name)
  for (const nome of comandos.flatMap(({ nomes }) => nomes))
    if (!conhecidos.includes(nome)) problemas.push(`o projeto ${nome} não existe`)

  const serie = projetos.filter(({ dependencies = [] }) => dependencies.length > 0)
  const nomesDaSerie = serie.map(({ name }) => name)
  for (const { job, nomes, emSerie } of comandos) {
    const daSerie = nomes.filter((nome) => nomesDaSerie.includes(nome))
    if (emSerie !== daSerie.length > 0)
      problemas.push(
        emSerie
          ? `o job ${job} usa --no-deps sem projeto em série`
          : `o job ${job} roda ${daSerie.join(', ')} sem --no-deps e um trabalhador`
      )
    if (daSerie.length > 0 && (daSerie.length !== nomes.length || nomes.length !== serie.length))
      problemas.push(`o job ${job} não roda os projetos em série juntos e sozinhos`)
  }
  for (const { name, dependencies } of serie)
    for (const antes of dependencies)
      if (nomesDaSerie.includes(antes) && nomesDaSerie.indexOf(antes) > nomesDaSerie.indexOf(name))
        problemas.push(`${name} vem antes de ${antes} na configuração, e depende dele`)
  return problemas
}

/* ---------- a suíte do painel, em duas partes (Q29 (a) da imagem-das-noticias) ---------- */

const RODA_O_PAINEL = /test:painel/
/* A forma inteira, como no COMANDO: sem parte, a suíte inteira voltaria a rodar num job só. */
const COMANDO_DO_PAINEL = /^ {8}run: npm run test:painel:local -- --parte=([\w-]+)$/

const jobsDoPainel = (jobs) =>
  jobs.filter((job) => job.linhas.some((linha) => RODA_O_PAINEL.test(linha)))
/** Os jobs que levam uma parte da suíte do painel. */
export const partesDoPainel = (jobs) => jobsDoPainel(jobs).map(({ id }) => id)

/**
 * Cada projeto do playwright.painel.config.ts em exatamente uma parte, e cada parte em exatamente um job,
 * que entrega a contagem dela e a da suíte inteira. E as políticas, no banco local, em um job só.
 */
export function conferirPainel(texto, projetos, partes) {
  const problemas = []
  const jobs = jobsDePr(lerFluxo(texto).jobs)
  const conhecidos = projetos.map(({ name }) => name)
  const divididos = Object.values(partes).flat()
  for (const nome of conhecidos) {
    const vezes = divididos.filter((um) => um === nome).length
    if (vezes !== 1)
      problemas.push(`o projeto ${nome} está em ${vezes} partes do painel, e não em 1`)
  }
  for (const nome of divididos)
    if (!conhecidos.includes(nome)) problemas.push(`o projeto ${nome} não existe`)

  const onde = {}
  for (const job of jobsDoPainel(jobs)) {
    /* O repositório é público: o que a suíte digita não sai da máquina. */
    if (contem(job, 'upload-artifact'))
      problemas.push(`o job ${job.id} do painel leva algo a anexo`)
    for (const linha of job.linhas.filter((uma) => RODA_O_PAINEL.test(uma))) {
      const parte = COMANDO_DO_PAINEL.exec(linha)?.[1]
      if (parte === undefined)
        problemas.push(`comando que não sei ler no job ${job.id}: ${linha.trim()}`)
      else if (!Object.hasOwn(partes, parte)) problemas.push(`a parte ${parte} não existe`)
      else {
        ;(onde[parte] ??= []).push(job.id)
        const numeros = [`painel-${parte}.json`, `painel-${parte}-suite.json`]
        const conta = `partes-do-ci.mjs contar-painel ${numeros.map((n) => `out/partes-do-ci/${n}`).join(' ')}`
        const saidas = ['contagem', 'suite'].map((s) => `${s}: \${{ steps.contar.outputs.${s} }}`)
        if (![conta, ...saidas].every((trecho) => contem(job, trecho)))
          problemas.push(`o job ${job.id} roda uma parte do painel e não diz quantos casos rodou`)
      }
    }
  }
  for (const parte of Object.keys(partes))
    if (onde[parte]?.length !== 1)
      problemas.push(
        `a parte ${parte} do painel está em ${onde[parte]?.length ?? 0} jobs, e não em 1`
      )

  const politicas = jobs.flatMap((job) =>
    job.linhas.filter((linha) => linha.includes('run: npm run test:banco:local'))
  )
  if (politicas.length !== 1)
    problemas.push(`as políticas no banco local rodam ${politicas.length} vezes, e não 1`)
  return problemas
}

/* ---------- as contagens ---------- */

/** Percorre os casos de um relatório `json` do Playwright. */
function* casosDe(suites = []) {
  for (const suite of suites) {
    for (const spec of suite.specs ?? []) yield* spec.tests ?? []
    yield* casosDe(suite.suites)
  }
}

const RESULTADOS = { expected: 'passaram', flaky: 'passaram', skipped: 'pulados' }

/**
 * Os casos de cada projeto num relatório. O Playwright também chama de `skipped` o caso que nem
 * chegou a rodar, sem resultado nenhum: esse não é pulado de propósito, e conta em `semSucesso`.
 */
export function contar(relatorio) {
  const contagem = {}
  for (const { projectName, status, results = [] } of casosDe(relatorio.suites)) {
    contagem[projectName] ??= { passaram: 0, pulados: 0, semSucesso: 0 }
    const rodou = results.length > 0
    contagem[projectName][(rodou && RESULTADOS[status]) || 'semSucesso'] += 1
  }
  return contagem
}

/** Quantos casos de cada projeto há na lista da suíte inteira (`playwright test --list`). */
export function contarLista(lista) {
  const casos = {}
  for (const { projectName } of casosDe(lista.suites))
    casos[projectName] = (casos[projectName] ?? 0) + 1
  return casos
}

const ehContagem = (valor) =>
  valor !== null &&
  typeof valor === 'object' &&
  Object.keys(valor).length > 0 &&
  Object.values(valor).every((projeto) =>
    ['passaram', 'pulados', 'semSucesso'].every(
      (nome) => Number.isInteger(projeto?.[nome]) && projeto[nome] >= 0
    )
  )

const ehLista = (valor) =>
  valor !== null &&
  typeof valor === 'object' &&
  Object.keys(valor).length > 0 &&
  Object.values(valor).every((casos) => Number.isInteger(casos) && casos > 0)

function lerContagem(texto) {
  try {
    const valor = JSON.parse(texto)
    return ehContagem(valor) ? valor : null
  } catch {
    return null
  }
}

/** Todo job esperado terminou com sucesso. `needs` é o que o GitHub entrega ao job final. */
export function conferirResultados(needs, esperados) {
  if (esperados.length === 0) return ['nenhum job para conferir']
  return esperados
    .filter((id) => needs?.[id]?.result !== 'success')
    .map((id) => `o job ${id} não terminou com sucesso: ${needs?.[id]?.result ?? 'sem resultado'}`)
}

/** A soma das partes contra a suíte inteira. `lista` é a de contarLista. */
export function somar({
  needs,
  partes,
  lista,
  pulados = PULADOS_DA_SUITE,
  suite = 'de ponta a ponta',
}) {
  const problemas = partes.length === 0 ? [`nenhuma parte ${suite} no ci.yml`] : []
  const linhas = []
  const porProjeto = {}
  const total = { passaram: 0, pulados: 0, semSucesso: 0 }
  for (const parte of partes) {
    const contagem = lerContagem(needs?.[parte]?.outputs?.contagem)
    if (!contagem) {
      problemas.push(`a parte ${parte} não disse quantos casos rodou`)
      continue
    }
    const daParte = { passaram: 0, pulados: 0, semSucesso: 0 }
    for (const [projeto, numeros] of Object.entries(contagem)) {
      for (const nome of Object.keys(total)) {
        daParte[nome] += numeros[nome]
        total[nome] += numeros[nome]
      }
      porProjeto[projeto] =
        (porProjeto[projeto] ?? 0) + numeros.passaram + numeros.pulados + numeros.semSucesso
    }
    linhas.push(`${parte}: ${daParte.passaram} passaram, ${daParte.pulados} pulados`)
  }

  const naSuite = Object.values(lista).reduce((soma, casos) => soma + casos, 0)
  const soma = total.passaram + total.pulados
  if (naSuite === 0) problemas.push('o Playwright não listou nenhum caso')
  if (soma !== naSuite)
    problemas.push(`a soma das partes é ${soma}, e a suíte inteira tem ${naSuite}`)
  if (total.pulados !== pulados)
    problemas.push(`pulados: ${total.pulados}, e o número versionado é ${pulados}`)
  if (total.semSucesso > 0) problemas.push(`casos que falharam ou não rodaram: ${total.semSucesso}`)
  for (const projeto of new Set([...Object.keys(lista), ...Object.keys(porProjeto)])) {
    const [rodados, listados] = [porProjeto[projeto] ?? 0, lista[projeto] ?? 0]
    if (rodados !== listados)
      problemas.push(`o projeto ${projeto} tem ${rodados} casos nas partes e ${listados} na suíte`)
  }
  linhas.push(
    `soma: ${soma} casos (${total.passaram} passaram, ${total.pulados} pulados) · ` +
      `suíte inteira: ${naSuite} · partes: ${partes.length} · projetos: ${Object.keys(lista).length}`
  )
  return { problemas, linhas }
}

/**
 * O mesmo, para a suíte do painel. A lista dela só sai com o site compilado, que o Verificacoes não tem:
 * cada parte lista a suíte inteira e a entrega, e as duas listas têm de ser iguais. Nenhum caso se pula.
 */
export function somarPainel({ needs, partes }) {
  const listas = partes.map((parte) => {
    try {
      const lista = JSON.parse(needs?.[parte]?.outputs?.suite)
      return ehLista(lista) ? lista : null
    } catch {
      return null
    }
  })
  const { problemas, linhas } = somar({
    needs,
    partes,
    lista: listas.find(Boolean) ?? {},
    pulados: 0,
    suite: 'do painel',
  })
  const emOrdem = (lista) => JSON.stringify(Object.entries(lista ?? {}).sort())
  partes.forEach((parte, i) => {
    if (!listas[i]) problemas.push(`a parte ${parte} não listou a suíte inteira`)
  })
  if (new Set(listas.filter(Boolean).map(emOrdem)).size > 1)
    problemas.push('as partes do painel não listaram a mesma suíte')
  return { problemas, linhas }
}
