#!/usr/bin/env node
/*
 * AS AÇÕES PRESAS (change ajustar-ci-ao-novo-fluxo, D4; LB-17; e change
 * completar-ci-do-novo-fluxo, D4, A2 da ajustar-ci).
 *
 * Uso: npm run verificar:acoes (roda também no job Conferencias do CI).
 *
 * Uma ação presa por etiqueta (`@v4`) ou por ramo (`@main`) muda quando o dono da
 * ação move a etiqueta, e o CI passa a rodar código que ninguém revisou. Presa pelo
 * commit, ela só muda quando alguém muda o fluxo, e isso aparece no diff.
 *
 * O QUE LÊ: todo `.github/workflows/*.yml` e `*.yaml`, todo `action.yml` ou
 * `action.yaml` dentro de `.github/actions/`, se a pasta existir, e a definição de
 * toda ação local citada por `uses: ./…`, em qualquer pasta: o `action.yml` ou o
 * `action.yaml` dela (ou o próprio arquivo, num fluxo reutilizável `./….yml`). A
 * definição lida também é conferida, e as ações locais que ela cita também. A raiz é
 * a pasta atual, como na verificação de tokens: o `npm run` e o CI rodam na raiz.
 *
 * ONDE ACHA `uses:`, linha a linha:
 *   - no bloco: `uses: …`, `- uses: …` ou `- - uses: …`;
 *   - na lista ou no mapa escritos numa linha só, depois de `- ` e de `chave: `:
 *     `- { uses: … } # v…`, `steps: [{ uses: … }]`, `jobs: { x: { uses: … } }`. Ali,
 *     `uses` é chave logo depois de `{`, de `[` ou de `,`, fora de aspas, e o
 *     comentário do fim da linha vale para cada `uses` dela;
 *   - na lista ou no mapa que abre numa linha e fecha em outra: todo `uses` dele é
 *     RECUSADO, mesmo preso por commit, com a linha em que está (change
 *     limpeza-do-ci-e-processo-2, C-R1-4). A saída é escrever em bloco ou numa linha só.
 *     O texto de um bloco `|` ou `>` (o `run:` de várias linhas) não abre lista nem mapa.
 * Âncora (`&nome`) e etiqueta (`!tag`, `!!map`), uma ou mais, são puladas antes de uma
 * chave e antes de um valor, nas três formas: `- &a { uses: … }` conta como `- { uses: … }`.
 *
 * LIMITES CONHECIDOS: no texto de um bloco `|` ou `>`, uma linha que pareça uma
 * referência inteira (`uses: …` ou `{ uses: … }`) conta como referência, o que é recusa a
 * mais, e não a menos. NÃO são lidas a chave explícita do YAML (`? uses` numa linha e
 * `: …` na outra), a chave com escape entre aspas duplas (`"us\x65s":`) e o documento
 * compacto na linha do marcador (`--- { … }`). Nenhum fluxo do projeto usa essas formas.
 *
 * O QUE ACEITA, em toda chave `uses:`:
 *   - ação externa `dono/repo(/caminho)@<40 hex>` seguida de `# v<número>…`;
 *   - ação do próprio repositório (`./…`), contada à parte, como "locais", quando a
 *     definição dela existe dentro do repositório;
 *   - imagem `docker://…@sha256:<64 hex>`, que é imutável como o commit e conta junto
 *     das presas.
 * Todo o resto fica fora da regra, com `arquivo:linha` e o motivo; também a ação
 * local sem definição, ou fora do repositório, que a verificação não consegue ler.
 *
 * TRÊS SAÍDAS (RP-12): NÃO VERIFICADO com zero arquivos de fluxo (código 1); FORA DA
 * REGRA com qualquer referência recusada (código 1); VERIFICADO (código 0). As três
 * dizem quanto leram.
 *
 * SEMPRE CONFERE: não há teste de "fui chamado direto?", pelo achado 2 do revisor na
 * conferência do ambiente. Por isso o teste (tests/barreiras/acoes-presas.test.mjs)
 * roda este script como processo, sobre pastas montadas por ele.
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, posix } from 'node:path'

const RAIZ = process.cwd()

const SHA_DE_COMMIT = /^[0-9a-f]{40}$/
const EXTERNA = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+(?:\/[^@\s]+)?@([^@\s]+)$/
const DOCKER_PRESA = /^docker:\/\/[^@\s]+@sha256:[0-9a-f]{64}$/
const COMENTARIO_DE_VERSAO = /^v\d/

// O que vem antes do valor numa linha: `- ` de item de lista e `chave: ` de mapa.
const PREFIXO_DE_ITEM = /^-\s+/
const PREFIXO_DE_CHAVE = /^(?:"[^"]*"|'[^']*'|[^\s'"#{}[\],-][^:#{}[\],'"]*?)\s*:\s+/
// As âncoras e as etiquetas do YAML antes de uma chave ou de um valor, com o espaço depois.
const PROPRIEDADES = /^(?:(?:!<[^>\s]*>|[&!][^\s,[\]{}]*)\s+)+/
// `uses` como chave, com ou sem aspas: no começo do valor da linha, ou no ponto em que
// a lista ou o mapa de uma linha espera uma chave.
const USES_COMO_CHAVE = /^(['"]?)uses\1\s*:/
// O valor, com ou sem aspas, e o comentário opcional depois dele.
const VALOR_E_COMENTARIO = /^\s*(['"]?)([^\s'"#]+)\1(?:\s+#\s*(.*?))?\s*$/
// O valor que abre um texto em bloco: `|` ou `>`, com os indicadores e o comentário.
const ABRE_TEXTO_EM_BLOCO = /^[|>][-+0-9]*(?:\s+#.*)?\s*$/

const MOTIVO_DE_VARIAS_LINHAS =
  '`uses:` em lista ou mapa compacto de várias linhas: escreva em bloco ou numa linha só'

/*
 * Classifica o valor de uma linha `uses:`. Devolve { tipo: 'presa' }, { tipo:
 * 'local', alvo } ou { tipo: 'fora', motivo }.
 */
function classificar(restoDaLinha) {
  const partes = VALOR_E_COMENTARIO.exec(restoDaLinha)
  if (!partes) return { tipo: 'fora', motivo: 'valor que a verificação não sabe ler' }
  const [, , valor, comentario] = partes
  if (valor.startsWith('./')) return { tipo: 'local', alvo: valor }
  if (valor.startsWith('docker://')) {
    return DOCKER_PRESA.test(valor)
      ? { tipo: 'presa' }
      : { tipo: 'fora', motivo: 'imagem docker sem @sha256:<64 hex>' }
  }
  const externa = EXTERNA.exec(valor)
  if (!externa) return { tipo: 'fora', motivo: 'referência sem a forma dono/repo@<ref>' }
  if (!SHA_DE_COMMIT.test(externa[1])) {
    return { tipo: 'fora', motivo: `presa por etiqueta ou ramo (@${externa[1]}), não por commit` }
  }
  if (comentario === undefined || !COMENTARIO_DE_VERSAO.test(comentario)) {
    return { tipo: 'fora', motivo: 'presa por commit, sem a versão num comentário `# v…`' }
  }
  return { tipo: 'presa' }
}

const semPropriedades = (texto) => texto.replace(PROPRIEDADES, '')

const ehEspaco = (caractere) => caractere === ' ' || caractere === '\t' || caractere === '\n'
// `#` só abre comentário no começo ou depois de espaço, como no YAML.
const abreComentario = (texto, i) => texto[i] === '#' && (i === 0 || ehEspaco(texto[i - 1]))

// A posição logo depois da aspa que fecha a que está em `inicio`.
function fimDasAspas(texto, inicio) {
  const aspa = texto[inicio]
  for (let i = inicio + 1; i < texto.length; i++) {
    if (aspa === '"' && texto[i] === '\\') i += 1
    else if (aspa === "'" && texto[i] === "'" && texto[i + 1] === "'") i += 1
    else if (texto[i] === aspa) return i + 1
  }
  return texto.length
}

/*
 * O valor de um `uses:` dentro da lista ou do mapa, a partir de `inicio`: entre
 * aspas, inteiro; sem aspas, até `,`, `{`, `}`, `[`, `]` ou comentário. Um valor que
 * é outra lista ou outro mapa sai como o caractere que o abre, e classificar() o
 * recusa.
 */
function valorNoFluxo(texto, inicio) {
  let i = inicio
  while (i < texto.length && ehEspaco(texto[i])) i += 1
  i = texto.length - semPropriedades(texto.slice(i)).length
  if (texto[i] === '"' || texto[i] === "'") {
    const fim = fimDasAspas(texto, i)
    return { valor: texto.slice(i, fim), fim }
  }
  if (texto[i] === '{' || texto[i] === '[') return { valor: texto[i], fim: i }
  let fim = i
  while (fim < texto.length && !/[,{}[\]]/.test(texto[fim]) && !abreComentario(texto, fim)) {
    fim += 1
  }
  return { valor: texto.slice(i, fim).trim(), fim }
}

/*
 * Lê uma lista ou um mapa compactos (o texto começa em `{` ou `[`), de uma ou de várias
 * linhas. Devolve { usos: [{ valor, posicao }], comentario, aberto }: cada `uses` com a
 * posição dele no texto, o primeiro comentário, e se o texto acabou sem fechar a lista
 * ou o mapa.
 */
function lerFluxo(texto) {
  const usos = []
  let nivel = 0
  let comentario
  let esperaChave = false
  let podeAbrirAspas = true
  let i = 0
  while (i < texto.length) {
    const caractere = texto[i]
    if (ehEspaco(caractere)) {
      i += 1
      continue
    }
    if (abreComentario(texto, i)) {
      const quebra = texto.indexOf('\n', i)
      const fim = quebra === -1 ? texto.length : quebra
      comentario ??= texto.slice(i + 1, fim)
      i = fim
      continue
    }
    // No começo de uma chave ou de um valor, onde as aspas também podem abrir.
    const propriedades = podeAbrirAspas ? PROPRIEDADES.exec(texto.slice(i)) : null
    if (propriedades) {
      i += propriedades[0].length
      continue
    }
    const chave = esperaChave ? USES_COMO_CHAVE.exec(texto.slice(i)) : null
    if (chave) {
      const { valor, fim } = valorNoFluxo(texto, i + chave[0].length)
      usos.push({ valor, posicao: i })
      i = fim
      esperaChave = podeAbrirAspas = false
      continue
    }
    if ((caractere === '"' || caractere === "'") && podeAbrirAspas) {
      i = fimDasAspas(texto, i)
      esperaChave = podeAbrirAspas = false
      continue
    }
    if (caractere === '{' || caractere === '[') nivel += 1
    if (caractere === '}' || caractere === ']') nivel -= 1
    esperaChave = '{[,'.includes(caractere)
    podeAbrirAspas = '{[,:'.includes(caractere)
    i += 1
  }
  return { usos, comentario, aberto: nivel > 0 }
}

/*
 * O começo de uma linha de bloco. Devolve `uses`, o resto depois de `uses:`, ou null;
 * `valor`, o que vem depois de quantos `- ` e de até uma `chave: ` houver (`a: b: c` não
 * é YAML de bloco); e `coluna`, a da chave, ou a do último `- ` quando não há chave. A
 * âncora antes da chave não muda a coluna: é nela que o mapa começa.
 */
function lerLinhaDeBloco(linha) {
  let resto = linha.trimStart()
  let coluna = linha.length - resto.length
  let colunaDoItem = coluna
  for (let item; (item = PREFIXO_DE_ITEM.exec(resto));) {
    colunaDoItem = coluna
    coluna += item[0].length
    resto = resto.slice(item[0].length)
  }
  resto = semPropriedades(resto)
  const uses = USES_COMO_CHAVE.exec(resto)
  const chave = PREFIXO_DE_CHAVE.exec(resto)
  return {
    uses: uses ? semPropriedades(resto.slice(uses[0].length).trimStart()) : null,
    valor: chave ? semPropriedades(resto.slice(chave[0].length)) : resto,
    coluna: chave ? coluna : colunaDoItem,
  }
}

/*
 * A lista ou o mapa que começa em `primeira`, na linha de índice `indice`, e não fecha
 * nela: junta as linhas seguintes até fechar, ou até o fim do arquivo. Devolve o índice
 * da última linha lida e o número da linha de cada `uses`. O `uses:` no começo de uma
 * linha conta mesmo onde a lista não espera uma chave: se ela nunca fecha, o bloco
 * seguinte não some em silêncio.
 */
function lerFluxoDeVariasLinhas(linhas, indice, primeira) {
  let ultima = indice
  let texto = primeira
  let fluxo = lerFluxo(texto)
  while (fluxo.aberto && ultima + 1 < linhas.length) {
    ultima += 1
    texto += `\n${linhas[ultima]}`
    fluxo = lerFluxo(texto)
  }
  const numeros = fluxo.usos.map(
    ({ posicao }) => indice + texto.slice(0, posicao).split('\n').length
  )
  for (let i = indice + 1; i <= ultima; i++) {
    if (lerLinhaDeBloco(linhas[i]).uses !== null && !numeros.includes(i + 1)) numeros.push(i + 1)
  }
  return { ultima, numeros: numeros.sort((primeiro, segundo) => primeiro - segundo) }
}

/*
 * Cada referência de um arquivo, com a linha e a classificação. Linha comentada, ou valor
 * que não é `uses:`, lista nem mapa, não dá nenhuma.
 */
function referenciasDoTexto(texto) {
  const linhas = texto.split(/\r?\n/)
  const referencias = []
  // A coluna da chave do texto em bloco em que a leitura está, ou null fora dele.
  let colunaDoTexto = null
  for (let i = 0; i < linhas.length; i++) {
    const linha = linhas[i]
    if (linha.trim() === '') continue
    const recuo = linha.length - linha.trimStart().length
    if (colunaDoTexto !== null && recuo <= colunaDoTexto) colunaDoTexto = null
    const { uses, valor, coluna } = lerLinhaDeBloco(linha)
    if (uses !== null) {
      referencias.push({ linha: i + 1, ...classificar(uses) })
      continue
    }
    if (colunaDoTexto === null && ABRE_TEXTO_EM_BLOCO.test(valor)) colunaDoTexto = coluna
    if (!valor.startsWith('{') && !valor.startsWith('[')) continue
    const { usos, comentario, aberto } = lerFluxo(valor)
    if (aberto && colunaDoTexto === null) {
      const { ultima, numeros } = lerFluxoDeVariasLinhas(linhas, i, valor)
      for (const numero of numeros) {
        referencias.push({ linha: numero, tipo: 'fora', motivo: MOTIVO_DE_VARIAS_LINHAS })
      }
      i = ultima
      continue
    }
    for (const uso of usos) {
      const resto = comentario === undefined ? uso.valor : `${uso.valor} #${comentario}`
      referencias.push({ linha: i + 1, ...classificar(resto) })
    }
  }
  return referencias
}

const ehArquivo = (relativo) => {
  const completo = join(RAIZ, ...relativo.split('/'))
  return existsSync(completo) && statSync(completo).isFile()
}

/*
 * A definição de uma ação local: `<pasta>/action.yml` ou `<pasta>/action.yaml`, ou o
 * próprio arquivo num fluxo reutilizável. Devolve { arquivo } ou { motivo }.
 */
function definicaoDaAcaoLocal(alvo) {
  const relativo = posix.normalize(alvo).replace(/\/+$/, '')
  if (relativo === '..' || relativo.startsWith('../') || relativo === '') {
    return { motivo: `ação local fora do repositório (${alvo})` }
  }
  const candidatos = /\.ya?ml$/i.test(relativo)
    ? [relativo]
    : ['action.yml', 'action.yaml'].map((nome) => (relativo === '.' ? nome : `${relativo}/${nome}`))
  const achado = candidatos.find(ehArquivo)
  return achado
    ? { arquivo: achado }
    : { motivo: `ação local sem action.yml nem action.yaml (${alvo})` }
}

// Os arquivos de fluxo e de ação de sempre, relativos à raiz, com barra normal.
function arquivosDeFluxo() {
  const achados = []
  const fluxos = join(RAIZ, '.github', 'workflows')
  if (existsSync(fluxos)) {
    for (const entrada of readdirSync(fluxos, { withFileTypes: true })) {
      if (entrada.isFile() && /\.ya?ml$/i.test(entrada.name)) {
        achados.push(`.github/workflows/${entrada.name}`)
      }
    }
  }
  const procurarAcoes = (pasta, prefixo) => {
    for (const entrada of readdirSync(pasta, { withFileTypes: true })) {
      const relativo = `${prefixo}/${entrada.name}`
      if (entrada.isDirectory()) procurarAcoes(join(pasta, entrada.name), relativo)
      else if (/^action\.ya?ml$/i.test(entrada.name)) achados.push(relativo)
    }
  }
  const acoes = join(RAIZ, '.github', 'actions')
  if (existsSync(acoes)) procurarAcoes(acoes, '.github/actions')
  return achados.sort()
}

function principal() {
  const arquivos = arquivosDeFluxo()
  const lidos = new Set(arquivos)
  const total = { referencias: 0, presas: 0, locais: 0, fora: 0 }
  const problemas = []
  const recusar = (arquivo, linha, motivo) => {
    total.fora += 1
    problemas.push(`${arquivo}:${linha} · ${motivo}`)
  }
  // A lista cresce enquanto é lida: cada definição local nova entra no fim.
  for (let posicao = 0; posicao < arquivos.length; posicao++) {
    const arquivo = arquivos[posicao]
    const texto = readFileSync(join(RAIZ, ...arquivo.split('/')), 'utf8')
    for (const referencia of referenciasDoTexto(texto)) {
      total.referencias += 1
      if (referencia.tipo === 'presa') total.presas += 1
      else if (referencia.tipo === 'fora') recusar(arquivo, referencia.linha, referencia.motivo)
      else {
        const definicao = definicaoDaAcaoLocal(referencia.alvo)
        if (definicao.motivo) recusar(arquivo, referencia.linha, definicao.motivo)
        else {
          total.locais += 1
          if (!lidos.has(definicao.arquivo)) {
            lidos.add(definicao.arquivo)
            arquivos.push(definicao.arquivo)
          }
        }
      }
    }
  }
  const resumo =
    `arquivos: ${arquivos.length} · referências: ${total.referencias} · ` +
    `presas por commit: ${total.presas} · locais: ${total.locais} · fora da regra: ${total.fora}`

  console.log('\nAções do CI presas por commit\n')
  if (arquivos.length === 0) {
    console.log('=== NAO VERIFICADO — ações presas ===')
    console.log('  Nenhum arquivo em .github/workflows/ nem em .github/actions/: nada foi lido.')
    console.log(`  ${resumo}\n`)
    return 1
  }
  if (problemas.length > 0) {
    console.log('=== FORA DA REGRA — ações presas ===')
    problemas.forEach((problema) => console.log(`  ${problema}`))
    console.log('  A forma aceita é `uses: dono/repo@<sha de 40> # v<versão>`.')
    console.log(`  ${resumo}\n`)
    return 1
  }
  console.log('=== VERIFICADO — ações presas ===')
  console.log(`  ${resumo}\n`)
  return 0
}

try {
  process.exitCode = principal()
} catch (erro) {
  console.log(`=== NAO VERIFICADO — ações presas ===\n  erro na leitura: ${erro?.message}\n`)
  process.exitCode = 1
}
