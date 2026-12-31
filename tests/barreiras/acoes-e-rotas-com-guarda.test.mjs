/*
 * @vitest-environment node
 *
 * Toda ação de servidor, toda rota e toda página do painel começam pela guarda única (AS-11; changes
 * seguranca-do-painel, D7, e entrar-no-painel, D3; spec fundacao-e-ci).
 *
 * Para quem não programa: uma ação de servidor (código com 'use server') e uma rota (arquivo
 * route.ts) podem ser chamadas por qualquer pessoa na internet, mesmo sem passar pela tela. Por
 * isso a primeira coisa que cada uma faz é chamar `exigirPapelDaDiretoria`, que confere a sessão e
 * o papel e interrompe o pedido de quem não pode. A página do painel faz o mesmo. Este teste lê
 * `src/` e fica vermelho, com o nome do arquivo, se uma delas não fizer isso.
 *
 * AS EXCEÇÕES (entrar-no-painel, D3) têm nome, uma a uma. A rota da imagem não tem guarda, porque é
 * igual para todos. A da foto de uma notícia (imagem-das-noticias, D2) também não, porque só lê, e como
 * visitante: vale para o GET, e qualquer outro método nela reprova. A do download do edital (edital-como-arquivo, D5) é
 * igual, e ainda tem de começar por `if (!painelNoAr()) return ...`, a trava do painel no ar. As ações e as páginas de entrar, de pedir o link e de trocar a senha
 * (recuperar-a-senha, D5) trocam de guarda: quem as usa ainda não tem sessão, e as seis começam por
 * `await exigirPainelNoAr()`, com as mesmas exigências.
 *
 * A MOLDURA NÃO CONTA: o layout do painel não protege a página dentro dele, porque o Next não o roda
 * de novo na troca de página. A guarda tem de estar em cada página.
 *
 * O QUE CONTA COMO GUARDA: a primeira instrução do corpo é `await exigirPapelDaDiretoria(...)`,
 * sozinha ou guardada numa constante, importada com o próprio nome do único arquivo de `src/` que
 * a exporta. Não vale: sem `await` (o código seguiria sem esperar), dentro de um `try` (o erro
 * seria engolido), com outra chamada nos argumentos ou no valor padrão de um parâmetro (rodaria
 * antes), nem uma função de mesmo nome escrita no próprio arquivo.
 *
 * O DESTINO QUE NÃO ENCERRA A SESSÃO (imagem-das-noticias, D2): `naoEncontrada` faz a guarda responder 404, sem
 * apagar o cookie, quando o serviço de contas não responde. Só o GET da foto do painel pode usá-lo. Por
 * isso, em qualquer arquivo e em qualquer lugar dele, a guarda só se chama pelo nome dela, e o destino é um
 * texto escrito ali mesmo: constante, conta, escolha, outro nome ou a guarda entregue a outra função
 * reprovam, porque não se consegue ler o destino.
 *
 * O DESTINO QUE NÃO INTERROMPE (painel-de-eventos, D7): com `semConta` e o serviço de contas sem resposta, a guarda
 * devolve `null`, e a ação continua a rodar. Por isso só o usam as ações de salvar nomeadas em SAIDAS, na primeira
 * instrução, guardando a conta numa constante; e a segunda instrução tem de ser `if (!conta) return naoSalvou(...)`:
 * uma função deste mesmo arquivo, que não espera nada, com o aviso 'sem-conta'. O teste não lê o que ela faz por
 * dentro; isso é dos testes das ações, que contam os pedidos.
 *
 * O QUE SE LÊ: todo arquivo de código de `src/`, menos os de teste, pela árvore de sintaxe do
 * TypeScript.
 *   - 'use server' no topo: cada coisa exportada é uma ação;
 *   - 'use server' dentro de uma função: aquela função é uma ação;
 *   - route.*, em src/app: cada método HTTP exportado é uma rota;
 *   - page.*, em src/app, dentro do grupo (painel) ou com o endereço começando por /painel: a página
 *     e, se houver, o `generateMetadata`, que roda à parte e também responde a quem pede.
 * O que não dá para conferir lendo o arquivo (exportar de outro arquivo, `export *`, função
 * montada por outra função) reprova: escreva a função ali mesmo.
 *
 * LIMITES: o teste não confere o que a guarda faz por dentro, nem que ela interrompe o pedido;
 * isso é dos testes dela. Do painel, só a página é lida: o que um loading, um error ou um layout
 * mostra aparece para qualquer pessoa. robots.ts e sitemap.ts, que o Next também serve, não são route.* e
 * ficam fora: a resposta deles é a mesma para todos.
 */
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, posix } from 'node:path'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'
import { afterAll, describe, expect, it } from 'vitest'
import { ACOES_SEM_CONTA_DEVOLVEM } from '../acoes-sem-conta.mjs'

const RAIZ = fileURLToPath(new URL('../../', import.meta.url))
const GUARDA = 'exigirPapelDaDiretoria'
const GUARDA_DA_ENTRADA = 'exigirPainelNoAr'
/** A trava da porta pública do edital, e o único arquivo de onde ela vale. */
const TRAVA = 'painelNoAr'
const DONO_DA_TRAVA = 'src/lib/utils/painel-publicado.ts'
const DESTINO_SEM_ENCERRAR = 'naoEncontrada'
const DESTINO_SEM_CONTA = 'semConta'
const DESTINOS = new Set(['entrada', 'entradaComAviso', DESTINO_SEM_ENCERRAR, DESTINO_SEM_CONTA])
/** O aviso que a devolução leva. */
const AVISO_DA_SAIDA = 'sem-conta'
/** As ações em que a guarda pode devolver em vez de interromper: a lista que o teste do painel também lê. */
const SAIDAS = ACOES_SEM_CONTA_DEVOLVEM
/**
 * O QUE A LISTA PODE TER, escrito aqui: as quatro da decisão do gestor (painel-de-eventos, D7 e Q10). Um nome a mais
 * só na lista reprova. Outra ação é decisão do gestor.
 */
const DECIDIDAS = [
  'src/features/noticias/acoes.ts criarNoticia',
  'src/features/noticias/acoes.ts salvarNoticia',
  'src/features/eventos/acoes.ts criarEvento',
  'src/features/eventos/acoes.ts salvarEvento',
]
const nomeDa = ({ arquivo, acao }) => `${arquivo} ${acao}`
/** Os nomes da lista que ninguém decidiu, ou repetidos. */
const naoDecididas = (lista) =>
  lista
    .map(nomeDa)
    .filter((nome, i, todos) => !DECIDIDAS.includes(nome) || todos.indexOf(nome) !== i)
/** A única porta em que a guarda pode deixar a sessão como está. Outra é decisão do gestor. */
const PORTA_DA_FOTO = 'src/app/(painel)/painel/noticias/foto/[arquivo]/route.ts'
const METODOS = new Set(['GET', 'HEAD', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'])
const CODIGO = /\.[cm]?[jt]sx?$/
const TESTE = /\.(test|spec)\.[cm]?[jt]sx?$/
const ROTA = /^src\/app\/(?:.*\/)?route\.[cm]?[jt]sx?$/

const PAGINA = /^src\/app\/(?:.*\/)?page\.[cm]?[jt]sx?$/
/** O que uma página exporta e roda a cada pedido. */
const DA_PAGINA = new Set(['default', 'generateMetadata', 'generateViewport', '*'])

/** Se a página é do painel: pelo grupo (painel) ou pelo endereço, sem os grupos e os `@pedaços`. */
function ehPaginaDoPainel(arquivo) {
  if (!PAGINA.test(arquivo)) return false
  const pastas = arquivo.split('/').slice(2, -1)
  return pastas.includes('(painel)') || pastas.find((p) => !/^[(@]/.test(p)) === 'painel'
}

/* As exceções, por arquivo e nome do método, da ação ou da página. Uma nova é decisão do gestor. */
const EXCECOES = [
  {
    arquivo: 'src/app/imagem-de-compartilhamento/route.tsx',
    metodo: 'GET',
    motivo: 'pública: só devolve a imagem de compartilhamento, gerada na compilação',
  },
  {
    arquivo: 'src/features/entrada/acoes.ts',
    acao: 'entrar',
    guarda: GUARDA_DA_ENTRADA,
    motivo: 'quem entra ainda não tem sessão: confere só os interruptores',
  },
  {
    arquivo: 'src/app/(painel)/painel/entrar/page.tsx',
    pagina: 'default',
    guarda: GUARDA_DA_ENTRADA,
    motivo: 'a tela de quem ainda não tem sessão: confere só os interruptores',
  },
  {
    arquivo: 'src/features/entrada/acoes-da-recuperacao.ts',
    acao: 'pedirLink',
    guarda: GUARDA_DA_ENTRADA,
    motivo: 'quem esqueceu a senha não tem sessão: confere só os interruptores',
  },
  {
    arquivo: 'src/features/entrada/acoes-da-recuperacao.ts',
    acao: 'trocarSenha',
    guarda: GUARDA_DA_ENTRADA,
    motivo: 'quem prova quem é, aqui, é o código do link: confere só os interruptores',
  },
  {
    arquivo: 'src/app/(painel)/painel/recuperar-senha/page.tsx',
    pagina: 'default',
    guarda: GUARDA_DA_ENTRADA,
    motivo: 'a tela de quem esqueceu a senha: confere só os interruptores',
  },
  {
    arquivo: 'src/app/(painel)/painel/nova-senha/page.tsx',
    pagina: 'default',
    guarda: GUARDA_DA_ENTRADA,
    motivo: 'a tela de quem abriu o link do e-mail: confere só os interruptores',
  },
  {
    arquivo: 'src/app/(site)/(publicas)/noticias/foto/[arquivo]/route.ts',
    metodo: 'GET',
    motivo: 'pública: só lê a foto de uma notícia, e lê como visitante',
  },
  {
    arquivo: 'src/app/(site)/(publicas)/processo-seletivo/edital/[arquivo]/route.ts',
    metodo: 'GET',
    trava: TRAVA,
    motivo: 'pública: só lê o edital do site, como visitante, e só com o painel no ar',
  },
]

function arquivosDe(raiz, pasta) {
  return readdirSync(join(raiz, pasta), { withFileTypes: true }).flatMap((entrada) => {
    const caminho = `${pasta}/${entrada.name}`
    if (entrada.isDirectory()) return arquivosDe(raiz, caminho)
    return CODIGO.test(entrada.name) && !TESTE.test(entrada.name) ? [caminho] : []
  })
}

const tem = (no, tipo) => no.modifiers?.some((m) => m.kind === tipo) ?? false
const exportado = (no) => tem(no, ts.SyntaxKind.ExportKeyword)

/** As diretivas do começo de um arquivo ou de um corpo: 'use server', 'use strict'. */
function diretivas(instrucoes) {
  const fim = instrucoes.findIndex(
    (i) => !ts.isExpressionStatement(i) || !ts.isStringLiteral(i.expression)
  )
  return instrucoes.slice(0, fim === -1 ? undefined : fim).map((i) => i.expression.text)
}

const ehFuncao = (no) =>
  no !== undefined &&
  (ts.isFunctionDeclaration(no) || ts.isFunctionExpression(no) || ts.isArrowFunction(no))

/** Tira parênteses, `as` e `satisfies` de volta de uma função. */
function semEnfeite(no) {
  let atual = no
  while (
    atual &&
    (ts.isParenthesizedExpression(atual) ||
      ts.isAsExpression(atual) ||
      ts.isSatisfiesExpression(atual))
  )
    atual = atual.expression
  return atual
}

/** O que cada nome do topo do arquivo é: a função, ou o que estiver no lugar dela. */
function declaracoes(fonte) {
  const mapa = new Map()
  for (const instrucao of fonte.statements) {
    if (ts.isFunctionDeclaration(instrucao) && instrucao.name && instrucao.body)
      mapa.set(instrucao.name.text, instrucao)
    if (ts.isVariableStatement(instrucao))
      for (const { name, initializer } of instrucao.declarationList.declarations)
        if (ts.isIdentifier(name)) mapa.set(name.text, semEnfeite(initializer))
  }
  return mapa
}

const nomesDoPadrao = (nome) =>
  ts.isIdentifier(nome)
    ? [nome.text]
    : nome.elements.flatMap((e) => (ts.isBindingElement(e) ? nomesDoPadrao(e.name) : []))

/** Tudo o que o arquivo exporta em tempo de execução: { nome, no }. Tipo não conta. */
function exportacoes(fonte) {
  const locais = declaracoes(fonte)
  const lista = []
  for (const i of fonte.statements) {
    if (ts.isExportAssignment(i)) {
      const valor = semEnfeite(i.expression)
      lista.push({
        nome: 'default',
        no: ts.isIdentifier(valor) ? locais.get(valor.text) : valor,
      })
    } else if (ts.isExportDeclaration(i)) {
      if (i.isTypeOnly) continue
      if (!i.exportClause || ts.isNamespaceExport(i.exportClause))
        lista.push({ nome: '*', no: undefined })
      else
        for (const e of i.exportClause.elements)
          if (!e.isTypeOnly)
            lista.push({
              nome: e.name.text,
              no: i.moduleSpecifier ? undefined : locais.get((e.propertyName ?? e.name).text),
            })
    } else if (exportado(i) && !tem(i, ts.SyntaxKind.DeclareKeyword)) {
      if (ts.isFunctionDeclaration(i)) {
        if (i.body)
          lista.push({
            nome: tem(i, ts.SyntaxKind.DefaultKeyword) ? 'default' : (i.name?.text ?? 'default'),
            no: i,
          })
      } else if (ts.isVariableStatement(i)) {
        for (const { name } of i.declarationList.declarations)
          for (const nome of nomesDoPadrao(name))
            lista.push({ nome, no: ts.isIdentifier(name) ? locais.get(nome) : undefined })
      } else if (ts.isClassDeclaration(i) || ts.isEnumDeclaration(i))
        lista.push({ nome: i.name?.text ?? 'default', no: undefined })
    }
  }
  return lista
}

/** Se há, dentro do nó, algo que roda: chamada, `new`, `await`, texto marcado, `yield`. */
function roda(no) {
  if (
    ts.isCallExpression(no) ||
    ts.isNewExpression(no) ||
    ts.isAwaitExpression(no) ||
    ts.isTaggedTemplateExpression(no) ||
    ts.isYieldExpression(no)
  )
    return true
  return ts.forEachChild(no, roda) ?? false
}

/** O arquivo de `src/` que um import alcança, ou null. */
function resolver(raiz, origem, alvo) {
  let base
  if (alvo.startsWith('@/')) base = `src/${alvo.slice(2)}`
  else if (alvo.startsWith('.')) base = posix.join(posix.dirname(origem), alvo)
  else return null
  const fins = ['.ts', '.tsx', '.mts', '.js', '.jsx', '.mjs', '/index.ts', '/index.tsx', '']
  const fim = fins.find((f) => CODIGO.test(base + f) && existsSync(join(raiz, base + f)))
  return fim === undefined ? null : base + fim
}

/** De onde vem o nome da guarda neste arquivo: o caminho do import, ou null. */
function origemDaGuarda(raiz, arquivo, fonte, guarda) {
  for (const i of fonte.statements) {
    if (!ts.isImportDeclaration(i) || i.importClause?.isTypeOnly) continue
    const nomeados = i.importClause?.namedBindings
    if (!nomeados || !ts.isNamedImports(nomeados)) continue
    const certo = nomeados.elements.some(
      (e) => !e.isTypeOnly && e.name.text === guarda && (e.propertyName ?? e.name).text === guarda
    )
    if (certo) return resolver(raiz, arquivo, i.moduleSpecifier.text)
  }
  return null
}

/** `await <guarda>(...)`, sem nada que rode nos argumentos. */
function ehAGuarda(expressao, guarda) {
  if (!expressao || !ts.isAwaitExpression(expressao)) return false
  const chamada = expressao.expression
  return (
    ts.isCallExpression(chamada) &&
    ts.isIdentifier(chamada.expression) &&
    chamada.expression.text === guarda &&
    !chamada.arguments.some(roda)
  )
}

/** A chamada da guarda que começa a função com o destino que não interrompe, ou null. */
function saidaDaFuncao(no) {
  const instrucoes = no.body.statements
  const comeco = diretivas(instrucoes).length
  const [primeira, segunda] = [instrucoes[comeco], instrucoes[comeco + 1]]
  const declaradas = ts.isVariableStatement(primeira) ? primeira.declarationList.declarations : []
  const expressao = ts.isExpressionStatement(primeira)
    ? primeira.expression
    : declaradas[0].initializer
  const { expression: nome, arguments: destinos } = expressao.expression
  if (!destinos[0] || !ts.isStringLiteralLike(destinos[0])) return null
  return destinos[0].text === DESTINO_SEM_CONTA ? { nome, declaradas, segunda } : null
}

/** Se a segunda instrução só devolve a tela a quem ficou sem conta. */
function devolveLogo({ declaradas, segunda }, fonte) {
  const conta = declaradas.length === 1 && declaradas[0].name
  if (!conta || !ts.isIdentifier(conta)) return false
  if (!segunda || !ts.isIfStatement(segunda) || segunda.elseStatement) return false
  const { expression: condicao, thenStatement: entao } = segunda
  const semConta =
    ts.isPrefixUnaryExpression(condicao) &&
    condicao.operator === ts.SyntaxKind.ExclamationToken &&
    ts.isIdentifier(condicao.operand) &&
    condicao.operand.text === conta.text
  const devolvida = ts.isReturnStatement(entao) ? entao.expression : undefined
  if (!semConta || !devolvida || !ts.isCallExpression(devolvida)) return false
  const comOAviso = devolvida.arguments.some(
    (a) => ts.isStringLiteralLike(a) && a.text === AVISO_DA_SAIDA
  )
  return comOAviso && soChamaDaqui(devolvida, declaracoes(fonte))
}

/** Se tudo o que roda no nó são funções deste arquivo que não esperam nada. */
function soChamaDaqui(no, locais) {
  if (ts.isCallExpression(no)) {
    const funcao = ts.isIdentifier(no.expression) ? locais.get(no.expression.text) : undefined
    if (!ehFuncao(funcao) || tem(funcao, ts.SyntaxKind.AsyncKeyword)) return false
    return no.arguments.every((a) => soChamaDaqui(a, locais))
  }
  if (ts.isAwaitExpression(no) || ts.isNewExpression(no) || ts.isTaggedTemplateExpression(no))
    return false
  /* `forEachChild` para no primeiro filho que responde verdadeiro: aqui, o que reprova. */
  return !ts.forEachChild(no, (filho) => !soChamaDaqui(filho, locais))
}

/** O que há de errado com a função, ou null. `guardaValida` diz se o import é o da guarda única. */
function problemaDaFuncao(no, guardaValida, guarda) {
  if (!no || !no.body || !(ehFuncao(no) || ts.isMethodDeclaration(no)))
    return 'não dá para conferir: escreva a função neste arquivo'
  if (!ts.isBlock(no.body)) return `não começa por await ${guarda}(...)`
  if (no.parameters.some(roda)) return 'o valor padrão de um parâmetro roda antes da guarda'
  const instrucoes = no.body.statements
  const primeira = instrucoes[diretivas(instrucoes).length]
  const daVariavel =
    primeira && ts.isVariableStatement(primeira) && primeira.declarationList.declarations[0]
  const expressao =
    primeira && ts.isExpressionStatement(primeira) ? primeira.expression : daVariavel?.initializer
  if (!ehAGuarda(expressao, guarda)) return `não começa por await ${guarda}(...)`
  return guardaValida ? null : `${guarda} não vem do arquivo único da guarda`
}

/** O que há de errado com a porta que começa pela trava, ou null: `if (!painelNoAr()) return ...`, sem esperar nada. */
function problemaDaTrava(no, travaValida) {
  if (!ehFuncao(no) || !ts.isBlock(no.body)) return OPACA
  const instrucoes = no.body.statements
  const primeira = instrucoes[diretivas(instrucoes).length]
  const condicao = primeira && ts.isIfStatement(primeira) ? primeira.expression : undefined
  const chamada =
    condicao &&
    ts.isPrefixUnaryExpression(condicao) &&
    condicao.operator === ts.SyntaxKind.ExclamationToken &&
    condicao.operand
  const pelaTrava =
    chamada &&
    ts.isCallExpression(chamada) &&
    ts.isIdentifier(chamada.expression) &&
    chamada.expression.text === TRAVA &&
    chamada.arguments.length === 0 &&
    !primeira.elseStatement &&
    ts.isReturnStatement(primeira.thenStatement) &&
    !esperaAlgo(primeira.thenStatement)
  if (!pelaTrava || no.parameters.some(roda)) return SEM_TRAVA
  return travaValida ? null : `${TRAVA} não vem de ${DONO_DA_TRAVA}`
}
const esperaAlgo = (no) => ts.isAwaitExpression(no) || (ts.forEachChild(no, esperaAlgo) ?? false)
const SEM_TRAVA = `não começa por if (!${TRAVA}()) return ...`

/** As funções com 'use server' por dentro, em qualquer profundidade. */
function acoesPorDentro(fonte) {
  const lista = []
  const visitar = (no) => {
    if (no.body && ts.isBlock(no.body) && diretivas(no.body.statements).includes('use server'))
      lista.push({
        nome:
          no.name?.getText(fonte) ??
          (ts.isVariableDeclaration(no.parent) ? no.parent.name.getText(fonte) : 'sem nome'),
        no,
      })
    ts.forEachChild(no, visitar)
  }
  visitar(fonte)
  return lista
}

/** Se o nome da guarda, aqui, só a importa ou a declara com esse nome, sem a usar. */
const soONome = (no) =>
  (ts.isImportSpecifier(no.parent) ||
    ts.isFunctionDeclaration(no.parent) ||
    ts.isVariableDeclaration(no.parent)) &&
  no.parent.name === no

/** Se o nó traz o arquivo da guarda inteiro, com ela dentro: `import *`, `export *`, `import()`, `require`. */
function trazInteira(no, alcanca) {
  if (ts.isImportDeclaration(no)) {
    const nomeados = no.importClause?.namedBindings
    return nomeados !== undefined && ts.isNamespaceImport(nomeados) && alcanca(no.moduleSpecifier)
  }
  if (ts.isExportDeclaration(no))
    return (
      no.moduleSpecifier !== undefined &&
      (!no.exportClause || ts.isNamespaceExport(no.exportClause)) &&
      alcanca(no.moduleSpecifier)
    )
  return (
    ts.isCallExpression(no) &&
    (no.expression.kind === ts.SyntaxKind.ImportKeyword ||
      (ts.isIdentifier(no.expression) && no.expression.text === 'require')) &&
    alcanca(no.arguments[0])
  )
}

/**
 * O que há de errado com os destinos da guarda no arquivo: { no, problema }. `daPorta` é a função que pode
 * usar o que não encerra a sessão, e `daSaida`, as chamadas que podem usar o que não interrompe. As funções de
 * `jaReprovadas` não se repetem.
 */
function problemasDosDestinos(fonte, { daPorta, daSaida, jaReprovadas, alcanca }) {
  const lista = []
  const visitar = (no, dentroDe) => {
    if (jaReprovadas.has(no)) return
    const funcao = no === daPorta ? no : dentroDe
    const problema = problemaDoDestino(no, funcao !== undefined, daSaida, alcanca)
    if (problema) lista.push({ no, problema })
    ts.forEachChild(no, (filho) => visitar(filho, funcao))
  }
  visitar(fonte)
  return lista
}

function problemaDoDestino(no, naPorta, daSaida, alcanca) {
  if (trazInteira(no, alcanca)) return OUTRO_NOME
  /* O nome entre aspas é o de `guarda['...']`. */
  if (ts.isStringLiteralLike(no) && no.text === GUARDA) return OUTRO_NOME
  if (!ts.isIdentifier(no) || no.text !== GUARDA || soONome(no)) return null
  const chamada = no.parent
  if (!ts.isCallExpression(chamada) || chamada.expression !== no) return OUTRO_NOME
  if (chamada.arguments.length === 0) return null
  const [destino, ...resto] = chamada.arguments
  if (resto.length > 0 || !ts.isStringLiteralLike(destino) || !DESTINOS.has(destino.text))
    return DESTINO_ILEGIVEL
  if (destino.text === DESTINO_SEM_CONTA) return daSaida.has(no) ? null : SO_AO_SALVAR
  return destino.text === DESTINO_SEM_ENCERRAR && !naPorta ? SO_NA_FOTO : null
}

const OUTRO_NOME = `${GUARDA} usada sem ser chamada pelo nome: não dá para ler o destino`
const DESTINO_ILEGIVEL = `o destino de ${GUARDA} não é um dos textos dela, escrito na chamada`
const SO_AO_SALVAR = `'${DESTINO_SEM_CONTA}' só vale no começo das ações de salvar nomeadas neste teste`
const SEM_DEVOLVER = 'sem conta, a segunda instrução não devolve a tela'
const SO_NA_FOTO = `'${DESTINO_SEM_ENCERRAR}' só vale no GET da foto do painel`

function conferir(raiz) {
  const arquivos = arquivosDe(raiz, 'src').map((arquivo) => {
    const texto = readFileSync(join(raiz, arquivo), 'utf8')
    /* Todo arquivo lido como TSX ou TS, pela extensão: a árvore serve também para JavaScript. */
    return { arquivo, fonte: ts.createSourceFile(arquivo, texto, ts.ScriptTarget.Latest, true) }
  })
  const donosDe = (guarda) =>
    arquivos.filter(({ fonte }) => exportacoes(fonte).some(({ nome, no }) => nome === guarda && no))
  const donos = { [GUARDA]: donosDe(GUARDA), [GUARDA_DA_ENTRADA]: donosDe(GUARDA_DA_ENTRADA) }
  const r = {
    arquivos: arquivos.length,
    acoes: 0,
    rotas: 0,
    paginas: 0,
    excecoes: [],
    problemas: [],
  }
  const jaReprovadas = new Set()
  const daSaida = new Set()
  for (const [guarda, { length }] of Object.entries(donos))
    if (length > 1)
      r.problemas.push(`${guarda} exportada por ${length} arquivos: a guarda é uma só`)

  for (const { arquivo, fonte } of arquivos) {
    const valida = (guarda) =>
      donos[guarda].length === 1 &&
      origemDaGuarda(raiz, arquivo, fonte, guarda) === donos[guarda][0].arquivo
    const linha = (no) =>
      no ? `:${fonte.getLineAndCharacterOfPosition(no.getStart(fonte)).line + 1}` : ''
    const julgar = (tipo, { nome, no }, guarda = GUARDA) => {
      const problema = problemaDaFuncao(no, valida(guarda), guarda)
      if (!problema) return
      r.problemas.push(`${arquivo}${linha(no)} ${tipo} ${nome}: ${problema}`)
      if (no) jaReprovadas.add(no)
    }

    const doTopo = diretivas(fonte.statements).includes('use server') ? exportacoes(fonte) : []
    const jaVistas = new Set(doTopo.map(({ no }) => no))
    const porDentro = acoesPorDentro(fonte).filter(({ no }) => !jaVistas.has(no))
    r.acoes += doTopo.length + porDentro.length
    /* A exceção vale só para a ação exportada com aquele nome, no topo daquele arquivo. */
    for (const acao of doTopo) {
      const excecao = EXCECOES.find((e) => e.arquivo === arquivo && e.acao === acao.nome)
      if (excecao) r.excecoes.push(excecao)
      julgar('ação', acao, excecao?.guarda)
      const nomeada = SAIDAS.find((s) => s.arquivo === arquivo && s.acao === acao.nome)
      const saida = nomeada && !jaReprovadas.has(acao.no) && saidaDaFuncao(acao.no)
      if (!saida) continue
      r.saidas = [...(r.saidas ?? []), nomeada]
      daSaida.add(saida.nome)
      if (!devolveLogo(saida, fonte))
        r.problemas.push(`${arquivo}${linha(acao.no)} ação ${acao.nome}: ${SEM_DEVOLVER}`)
    }
    for (const acao of porDentro) julgar('ação', acao)

    if (/^src\/pages\/api\//.test(arquivo))
      r.problemas.push(`${arquivo}: rota em src/pages/api, que este teste não confere`)
    if (/^src\/pages\/painel[./]/.test(arquivo))
      r.problemas.push(`${arquivo}: página em src/pages, que este teste não confere`)

    if (ehPaginaDoPainel(arquivo)) {
      const daPagina = exportacoes(fonte).filter(({ nome }) => DA_PAGINA.has(nome))
      r.paginas += 1
      if (!daPagina.some(({ nome }) => nome === 'default' || nome === '*'))
        r.problemas.push(`${arquivo}: página sem componente que se possa conferir`)
      for (const parte of daPagina) {
        /* Metadados fixos não rodam nada; só a função que os monta precisa da guarda. */
        const excecao = EXCECOES.find((e) => e.arquivo === arquivo && e.pagina === parte.nome)
        if (excecao) r.excecoes.push(excecao)
        julgar('página', parte, excecao?.guarda)
      }
    }
    if (!ROTA.test(arquivo)) continue
    const rotas = exportacoes(fonte).filter(({ nome }) => METODOS.has(nome) || nome === '*')
    if (rotas.length === 0) r.problemas.push(`${arquivo}: rota sem método que se possa conferir`)
    for (const rota of rotas) {
      r.rotas += 1
      const excecao = EXCECOES.find((e) => e.arquivo === arquivo && e.metodo === rota.nome)
      if (!excecao) {
        julgar('rota', rota)
        continue
      }
      r.excecoes.push(excecao)
      const daqui = origemDaGuarda(raiz, arquivo, fonte, TRAVA) === DONO_DA_TRAVA
      const problema = excecao.trava ? problemaDaTrava(rota.no, daqui) : null
      if (problema) r.problemas.push(`${arquivo}${linha(rota.no)} rota ${rota.nome}: ${problema}`)
    }
  }

  for (const { arquivo, fonte } of arquivos) {
    const daPorta =
      arquivo === PORTA_DA_FOTO
        ? exportacoes(fonte).find(({ nome }) => nome === 'GET')?.no
        : undefined
    const alcanca = (alvo) =>
      alvo !== undefined &&
      ts.isStringLiteralLike(alvo) &&
      donos[GUARDA].some((dono) => dono.arquivo === resolver(raiz, arquivo, alvo.text))
    for (const { no, problema } of problemasDosDestinos(fonte, {
      daPorta,
      daSaida,
      jaReprovadas,
      alcanca,
    })) {
      const { line } = fonte.getLineAndCharacterOfPosition(no.getStart(fonte))
      r.problemas.push(`${arquivo}:${line + 1} ${problema}`)
    }
  }
  return r
}

const relatar = (rotulo, r) =>
  process.stdout.write(
    `${rotulo}: arquivos lidos: ${r.arquivos} · ações: ${r.acoes} · rotas: ${r.rotas} · ` +
      `páginas do painel: ${r.paginas} · exceções: ${r.excecoes.length} · ` +
      `problemas: ${r.problemas.length}\n` +
      r.excecoes
        .map((e) => `  exceção: ${e.arquivo} ${e.metodo ?? e.acao ?? 'página'}: ${e.motivo}\n`)
        .join('') +
      (r.saidas ?? []).map((s) => `  devolve a tela sem conta: ${s.arquivo} ${s.acao}\n`).join('')
  )

/* ---------- os exemplos plantados, numa pasta temporária ------------------------------ */

const temporarias = []
function plantar(arquivos) {
  const raiz = mkdtempSync(join(tmpdir(), 'acoes-e-rotas-'))
  temporarias.push(raiz)
  for (const [caminho, conteudo] of Object.entries(arquivos)) {
    mkdirSync(dirname(join(raiz, caminho)), { recursive: true })
    writeFileSync(join(raiz, caminho), conteudo)
  }
  return conferir(raiz)
}
afterAll(() => temporarias.forEach((raiz) => rmSync(raiz, { recursive: true, force: true })))

const DONO = { 'src/lib/guarda.ts': `export async function ${GUARDA}() {}\n` }
const IMPORT = `import { ${GUARDA} } from '@/lib/guarda'\n`
const TOPO = `'use server'\n${IMPORT}`
const CHAMA = `await ${GUARDA}()`
const SEM = `não começa por await ${GUARDA}(...)`
const FORA = `${GUARDA} não vem do arquivo único da guarda`
const OPACA = 'não dá para conferir: escreva a função neste arquivo'

/** Os problemas de um arquivo só, com a guarda no lugar dela, sem o caminho na frente. */
function problemasDe(texto, arquivo = 'src/features/x/acoes.ts') {
  const r = plantar({ ...DONO, [arquivo]: texto })
  return { ...r, problemas: r.problemas.map((p) => p.replace(arquivo, '')) }
}

describe('toda ação, toda rota e toda página do painel começam pela guarda única', () => {
  it('o repositório: nenhuma sem a guarda, e nove exceções nomeadas', () => {
    const r = conferir(RAIZ)
    relatar('repositório', r)
    expect(r.problemas).toEqual([])
    expect(r.arquivos).toBeGreaterThan(50)
    expect(r.rotas).toBeGreaterThanOrEqual(1)
    expect(r.acoes).toBeGreaterThanOrEqual(2)
    expect(r.paginas).toBeGreaterThanOrEqual(2)
    expect(r.excecoes).toHaveLength(EXCECOES.length)
    expect(new Set(r.excecoes)).toEqual(new Set(EXCECOES))
    expect(EXCECOES).toHaveLength(9)
  }, 30_000)

  it('a guarda correta passa: ação no topo, dentro de função, e rota', () => {
    const r = plantar({
      ...DONO,
      'src/features/x/acoes.ts':
        `${TOPO}export async function a() { ${CHAMA}; await gravar() }\n` +
        `export const b = async (id: string) => { const papel = ${CHAMA}; return gravar(papel, id) }\n` +
        `async function c() { ${CHAMA} }\nexport { c as d }\nexport type T = string\n` +
        `export default async function () { ${CHAMA} }\n`,
      'src/app/p/page.tsx':
        `${IMPORT}export default function P() {\n` +
        `  async function enviar() { 'use server'; ${CHAMA}; await gravar() }\n` +
        `  return <form action={enviar} />\n}\n`,
      'src/app/api/y/route.ts':
        `import { ${GUARDA} } from '../../../lib/guarda'\nexport const dynamic = 'force-dynamic'\n` +
        `export async function GET() { ${CHAMA}; return new Response() }\n`,
    })
    relatar('exemplo correto', r)
    expect(r).toEqual({
      arquivos: 4,
      acoes: 5,
      rotas: 1,
      paginas: 0,
      excecoes: [],
      problemas: [],
    })
  })

  it.each([
    ['sem a guarda', `${TOPO}export async function a() { await gravar() }`, SEM],
    ['corpo vazio', `${TOPO}export async function a() {}`, SEM],
    ['depois de outra chamada', `${TOPO}export async function a() { await ler(); ${CHAMA} }`, SEM],
    ['sem await', `${TOPO}export async function a() { ${GUARDA}(); await gravar() }`, SEM],
    ['dentro de try', `${TOPO}export async function a() { try { ${CHAMA} } catch {} }`, SEM],
    ['dentro de if', `${TOPO}export async function a(x) { if (x) ${CHAMA} }`, SEM],
    [
      'chamada no argumento',
      `${TOPO}export async function a() { await ${GUARDA}(await ler()) }`,
      SEM,
    ],
    ['seta sem corpo', `${TOPO}export const a = async () => gravar()`, SEM],
    [
      'chamada no valor padrão',
      `${TOPO}export async function a(x = ler()) { ${CHAMA} }`,
      'o valor padrão de um parâmetro roda antes da guarda',
    ],
    [
      'função de mesmo nome no arquivo',
      `'use server'\nasync function ${GUARDA}() {}\nexport async function a() { ${CHAMA} }`,
      FORA,
    ],
    [
      'outra função com o nome da guarda',
      `'use server'\nimport { ler as ${GUARDA} } from '@/lib/guarda'\nexport async function a() { ${CHAMA} }`,
      FORA,
    ],
    [
      'a guarda de um arquivo que não existe',
      `'use server'\nimport { ${GUARDA} } from '@/lib/outra'\nexport async function a() { ${CHAMA} }`,
      FORA,
    ],
    ['função montada por outra', `${TOPO}export const a = comGuarda(async () => {})`, OPACA],
    ['exportada de outro arquivo', `${TOPO}export { a } from './b'`, OPACA],
    ['tudo de outro arquivo', `${TOPO}export * from './b'`, OPACA],
  ])('RP-12, ação no topo: %s', (_caso, texto, esperado) => {
    const r = problemasDe(texto)
    expect(r.acoes).toBe(1)
    expect(r.problemas).toHaveLength(1)
    expect(r.problemas[0]).toContain(esperado)
  })

  /* A guarda recebe o nome do destino, e não o endereço, para nada rodar antes dela (change
     enderecos-do-painel, D3). */
  it.each([
    ['o endereço da função', "enderecosDoPainel('painel').entradaComAviso"],
    [
      'o endereço pelo lado do pedido',
      'enderecosDoPainel(await ladoDestePedido()).entradaComAviso',
    ],
    ['um texto montado', '`${enderecosDoPainel(lado).entrada}?aviso=x`'],
    ['uma escolha', "(await ladoDestePedido()) === 'junto' ? 'entrada' : 'entradaComAviso'"],
  ])(
    'RP-12, %s calculado no argumento da guarda: reprova, e o nome fixo passa',
    (_caso, codigo) => {
      const acao = (argumento) =>
        problemasDe(`${TOPO}export async function a() { await ${GUARDA}(${argumento}); await g() }`)
      expect(acao(codigo).problemas).toHaveLength(1)
      expect(acao(codigo).problemas[0]).toContain(SEM)
      expect(acao("'entradaComAviso'").problemas).toEqual([])
    }
  )

  it.each([
    ['função', `${IMPORT}export function P() { async function a() { 'use server'; await g() } }`],
    [
      'seta',
      `${IMPORT}export const P = () => { const a = async () => { 'use server'; ler(); ${CHAMA} } }`,
    ],
    ['propriedade', `${IMPORT}export const P = { a: async () => { "use server"; await g() } }`],
    ['método', `${IMPORT}export const P = { async a() { 'use server'; await g() } }`],
  ])('RP-12, ação dentro de %s, sem a guarda no começo', (_caso, texto) => {
    const r = problemasDe(texto, 'src/app/p/page.tsx')
    expect(r.acoes).toBe(1)
    expect(r.problemas).toHaveLength(1)
    expect(r.problemas[0]).toContain(SEM)
  })

  it('RP-12, rota: cada um dos 7 métodos, sem a guarda e depois de outra chamada', () => {
    for (const corpo of ['return new Response()', `await ler(); ${CHAMA}`]) {
      const texto = [...METODOS]
        .map((m, i) =>
          i % 2
            ? `export const ${m} = async () => { ${corpo} }`
            : `export async function ${m}() { ${corpo} }`
        )
        .join('\n')
      const r = problemasDe(IMPORT + texto, 'src/app/(painel)/z/route.ts')
      expect(r.rotas).toBe(7)
      expect(r.problemas).toEqual([...METODOS].map((m, i) => `:${i + 2} rota ${m}: ${SEM}`))
    }
  })

  it('RP-12, rota: métodos que vêm de outro lugar, arquivo sem método e src/pages/api', () => {
    const rota = 'src/app/z/route.js'
    expect(problemasDe('export const { GET, POST } = montar()', rota).problemas).toEqual([
      ` rota GET: ${OPACA}`,
      ` rota POST: ${OPACA}`,
    ])
    expect(problemasDe("export * from './outra'", rota).problemas).toEqual([` rota *: ${OPACA}`])
    expect(problemasDe('export const runtime = 1', rota).problemas).toHaveLength(1)
    expect(problemasDe('export default 1', 'src/pages/api/a.ts').problemas).toHaveLength(1)
  })

  it('RP-12: a exceção vale só para o GET da imagem, e a guarda é uma só', () => {
    const r = plantar({
      ...DONO,
      [EXCECOES[0].arquivo]:
        'export async function GET() { return 1 }\nexport async function POST() { return 1 }\n',
    })
    expect(r.excecoes).toHaveLength(1)
    expect(r.problemas).toEqual([`${EXCECOES[0].arquivo}:2 rota POST: ${SEM}`])
    const duas = plantar({ ...DONO, 'src/lib/b.ts': `export const ${GUARDA} = async () => {}\n` })
    expect(duas.problemas).toEqual([`${GUARDA} exportada por 2 arquivos: a guarda é uma só`])
  })

  it('RP-12, a foto: a exceção é só do GET da porta pública, e a do painel passa pela guarda', () => {
    const excecao = EXCECOES[7]
    const daPorta = 'export async function GET() { return ler() }\n'
    expect(plantar({ ...DONO, [excecao.arquivo]: daPorta })).toMatchObject({
      rotas: 1,
      excecoes: [excecao],
      problemas: [],
    })
    for (const metodo of [...METODOS].filter((m) => m !== 'GET')) {
      const r = plantar({
        ...DONO,
        [excecao.arquivo]: `${daPorta}export async function ${metodo}() { return ler() }\n`,
      })
      expect(r.problemas).toEqual([`${excecao.arquivo}:2 rota ${metodo}: ${SEM}`])
    }
    const doPainel = 'src/app/(painel)/painel/noticias/foto/[arquivo]/route.ts'
    expect(plantar({ ...DONO, [doPainel]: daPorta }).problemas).toEqual([
      `${doPainel}:1 rota GET: ${SEM}`,
    ])
    const comGuarda = `${IMPORT}export async function GET() { ${CHAMA}; return ler() }\n`
    expect(plantar({ ...DONO, [doPainel]: comGuarda })).toMatchObject({
      excecoes: [],
      problemas: [],
    })
  })

  describe('RP-12, o edital: a porta pública começa pela trava, e a do painel, pela guarda', () => {
    const excecao = EXCECOES[8]
    const DONOS = { ...DONO, [DONO_DA_TRAVA]: `export const ${TRAVA} = () => true\n` }
    const COM_IMPORT = `import { ${TRAVA} } from '@/lib/utils/painel-publicado'\n`
    const trava = `if (!${TRAVA}()) return naoExiste()`
    const porta = (corpo, metodo = 'GET') =>
      `export async function ${metodo}() { ${corpo}; return ler() }\n`
    const problemasDaPorta = (texto) =>
      plantar({ ...DONOS, [excecao.arquivo]: texto }).problemas.map((p) =>
        p.replace(excecao.arquivo, '')
      )

    it('com a trava, passa, e só no GET', () => {
      expect(plantar({ ...DONOS, [excecao.arquivo]: COM_IMPORT + porta(trava) })).toMatchObject({
        rotas: 1,
        excecoes: [excecao],
        problemas: [],
      })
      for (const metodo of [...METODOS].filter((m) => m !== 'GET'))
        expect(problemasDaPorta(COM_IMPORT + porta(trava) + porta(trava, metodo))).toEqual([
          `:3 rota ${metodo}: ${SEM}`,
        ])
    })

    it.each([
      ['sem a trava', 'await outra()'],
      ['depois de outra instrução', `await outra(); ${trava}`],
      ['sem devolver', `if (!${TRAVA}()) avisar()`],
      ['ao contrário', `if (${TRAVA}()) return naoExiste()`],
      ['com outra condição junto', `if (!${TRAVA}() && x) return naoExiste()`],
      ['que lê antes de devolver', `if (!${TRAVA}()) return await ler()`],
      ['com outro nome', 'if (!r2Publicada()) return naoExiste()'],
    ])('%s: reprova', (_caso, corpo) => {
      expect(problemasDaPorta(COM_IMPORT + porta(corpo))).toEqual([`:2 rota GET: ${SEM_TRAVA}`])
    })

    it('com a trava de outro arquivo, ou escrita ali mesmo: reprova', () => {
      for (const deOutro of [`import { ${TRAVA} } from '@/lib/guarda'\n`, `const ${TRAVA} = f\n`])
        expect(problemasDaPorta(deOutro + porta(trava))).toEqual([
          `:2 rota GET: ${TRAVA} não vem de ${DONO_DA_TRAVA}`,
        ])
    })

    it('a do painel não é exceção: a trava não basta', () => {
      const doPainel = 'src/app/(painel)/painel/processo-seletivo/arquivo/[arquivo]/route.ts'
      expect(plantar({ ...DONOS, [doPainel]: COM_IMPORT + porta(trava) }).problemas).toEqual([
        `${doPainel}:2 rota GET: ${SEM}`,
      ])
      expect(plantar({ ...DONOS, [doPainel]: IMPORT + porta(CHAMA) }).problemas).toEqual([])
    })
  })

  describe('o destino que não encerra a sessão, só na porta da foto do painel', () => {
    const chama = (argumento) => `await ${GUARDA}(${argumento})`
    const NOVO = `'${DESTINO_SEM_ENCERRAR}'`
    const rota = (argumento, metodo = 'GET') =>
      `export async function ${metodo}() { ${chama(argumento)}; return ler() }\n`
    const pagina = (argumento) =>
      `${IMPORT}export default async function P() { ${chama(argumento)}; return null }`

    it('o repositório: a guarda o conhece, e só a porta da foto o usa', () => {
      const citam = arquivosDe(RAIZ, 'src').filter((arquivo) =>
        readFileSync(join(RAIZ, arquivo), 'utf8').includes(NOVO)
      )
      expect(citam.sort()).toEqual([PORTA_DA_FOTO, 'src/lib/supabase/guarda-do-painel.ts'])
    })

    it('passa no GET dela, e os outros dois destinos passam em qualquer lugar', () => {
      const r = plantar({
        ...DONO,
        [PORTA_DA_FOTO]: IMPORT + rota(NOVO),
        'src/features/x/acoes.ts': `${TOPO}export async function a() { ${chama("'entradaComAviso'")} }`,
        'src/app/(painel)/painel/page.tsx': pagina("'entrada'"),
      })
      expect(r).toMatchObject({ acoes: 1, rotas: 1, paginas: 1, problemas: [] })
    })

    it.each([
      [
        'outra rota do painel',
        'src/app/(painel)/painel/noticias/arquivo/route.ts',
        IMPORT + rota(NOVO),
      ],
      [
        'a porta do site',
        'src/app/(site)/(publicas)/noticias/foto/[arquivo]/route.ts',
        IMPORT + rota(NOVO),
      ],
      ['uma página', 'src/app/(painel)/painel/page.tsx', pagina(NOVO)],
      [
        'uma ação',
        'src/features/x/acoes.ts',
        `${TOPO}export async function a() { ${chama(NOVO)} }`,
      ],
      [
        'um arquivo que não é ação, rota nem página',
        'src/lib/x.ts',
        `${IMPORT}export const a = async () => ${chama(NOVO)}`,
      ],
      [
        'o próprio arquivo da guarda',
        'src/lib/guarda.ts',
        `${DONO['src/lib/guarda.ts']}export const a = () => ${GUARDA}(${NOVO})`,
      ],
      ['outro método na porta', PORTA_DA_FOTO, `${IMPORT}${rota('')}${rota(NOVO, 'POST')}`],
      [
        'outra função na porta',
        PORTA_DA_FOTO,
        `${IMPORT}${rota('')}const a = async () => { ${chama(NOVO)} }`,
      ],
      ['com crase', 'src/app/(painel)/painel/page.tsx', pagina(`\`${DESTINO_SEM_ENCERRAR}\``)],
    ])('RP-12, %s: reprova', (_caso, arquivo, texto) => {
      const { problemas } = plantar({ ...DONO, [arquivo]: texto })
      expect(problemas).toHaveLength(1)
      expect(problemas[0]).toMatch(new RegExp(`:\\d+ ${SO_NA_FOTO}$`))
      expect(problemas[0].startsWith(arquivo)).toBe(true)
    })

    it.each([
      ['uma constante', 'destino'],
      ['um campo', 'destinos.foto'],
      ['um texto somado', "'nao' + 'Encontrada'"],
      ['um texto montado', '`nao${resto}`'],
      ['uma escolha', `x ? ${NOVO} : 'entrada'`],
      ['um texto com o tipo trocado', `${NOVO} as 'entrada'`],
      ['uma lista aberta', `...[${NOVO}]`],
      ['um destino que a guarda não tem', "'outro'"],
      ['dois destinos', `'entrada', ${NOVO}`],
      ['uma chamada, num arquivo que não é ação, rota nem página', 'ler()'],
    ])('RP-12, o destino passado por %s: reprova, também na porta da foto', (_caso, argumento) => {
      const solto = `${IMPORT}export const a = async () => ${chama(argumento)}`
      expect(plantar({ ...DONO, 'src/lib/x.ts': solto }).problemas).toEqual([
        `src/lib/x.ts:2 ${DESTINO_ILEGIVEL}`,
      ])
      const { problemas } = plantar({ ...DONO, [PORTA_DA_FOTO]: IMPORT + rota(argumento) })
      expect(problemas).toHaveLength(1)
      expect(problemas[0]).toMatch(argumento === 'ler()' ? SEM : DESTINO_ILEGIVEL)
    })

    it.each([
      ['com outro nome no import', `import { ${GUARDA} as g } from '@/lib/guarda'\ng(${NOVO})`],
      ['guardada numa constante', `${IMPORT}const g = ${GUARDA}\ng(${NOVO})`],
      ['entregue a outra função', `${IMPORT}chamar(${GUARDA}, ${NOVO})`],
      ['com os argumentos presos', `${IMPORT}${GUARDA}.bind(null, ${NOVO})`],
      ['exportada de novo', `export { ${GUARDA} } from '@/lib/guarda'`],
      ['tudo exportado de novo', "export * from '@/lib/guarda'"],
      ['importada inteira', "import * as g from '@/lib/guarda'"],
      ['importada na hora', "const g = await import('../lib/guarda')"],
      ['com require', "const g = require('@/lib/guarda')"],
      ['pelo nome entre aspas', `modulo['${GUARDA}'](${NOVO})`],
    ])('RP-12, a guarda %s: reprova', (_caso, texto) => {
      const { problemas } = plantar({ ...DONO, 'src/features/x.ts': texto })
      expect(problemas.length).toBeGreaterThan(0)
      expect(problemas.join('\n')).toContain(OUTRO_NOME)
    })
  })

  describe('o destino que não interrompe, só nas ações de salvar nomeadas', () => {
    const [{ arquivo: ACOES }] = SAIDAS
    const COM = `const conta = await ${GUARDA}('${DESTINO_SEM_CONTA}')`
    const DEVOLVE = `if (!conta) return naoSalvou(f, '${AVISO_DA_SAIDA}', versao(f))`
    const LOCAIS =
      'function naoSalvou(f, aviso, resto) { return { aviso, ...resto } }\n' +
      'function versao(f) { return {} }\nasync function gravar(f) {}\n'
    const acao = (corpo, nome = 'salvarNoticia') =>
      `export async function ${nome}(anterior, f) { ${corpo} }\n`
    const ver = (texto, arquivo = ACOES) =>
      plantar({ ...DONO, [arquivo]: `${TOPO}${LOCAIS}${texto}` })

    it('o repositório: as ações nomeadas o usam, e nenhum outro arquivo o conhece', () => {
      expect(conferir(RAIZ).saidas.map(nomeDa).sort()).toEqual(SAIDAS.map(nomeDa).sort())
      expect(naoDecididas(SAIDAS), 'na lista, e fora da decisão do gestor').toEqual([])
      expect(SAIDAS).toHaveLength(4)
      const citam = arquivosDe(RAIZ, 'src').filter((arquivo) =>
        /['"`]semConta['"`]/.test(readFileSync(join(RAIZ, arquivo), 'utf8'))
      )
      const arquivos = new Set(SAIDAS.map(({ arquivo }) => arquivo))
      expect(citam.sort()).toEqual([...arquivos, 'src/lib/supabase/guarda-do-painel.ts'].sort())
    }, 30_000)

    it.each([
      ['uma quinta ação', { arquivo: ACOES, acao: 'apagarNoticia' }],
      ['uma ação da situação', { arquivo: ACOES, acao: 'publicarNoticia' }],
      [
        'o nome certo em outro arquivo',
        { arquivo: 'src/features/x/acoes.ts', acao: 'criarNoticia' },
      ],
      ['um nome repetido', SAIDAS[0]],
    ])('RP-12, %s posta na lista: reprova', (_caso, aMais) => {
      expect(naoDecididas([...SAIDAS, aMais])).toEqual([nomeDa(aMais)])
    })

    it('passa em cada uma da lista, com a devolução na segunda instrução', () => {
      const corpo = `${COM}; ${DEVOLVE}; await gravar(f)`
      const arquivos = {}
      for (const { arquivo, acao: nome } of SAIDAS)
        arquivos[arquivo] = (arquivos[arquivo] ?? TOPO + LOCAIS) + acao(corpo, nome)
      const r = plantar({ ...DONO, ...arquivos })
      expect(r).toMatchObject({ acoes: SAIDAS.length, excecoes: [], problemas: [] })
      expect(r.saidas.map(nomeDa).sort()).toEqual(SAIDAS.map(nomeDa).sort())
    })

    it.each([
      ['segue sem conta', `${COM}; await gravar(f)`],
      ['acaba na guarda', COM],
      ['não guarda a conta', `await ${GUARDA}('${DESTINO_SEM_CONTA}'); ${DEVOLVE}`],
      ['devolve na terceira instrução', `${COM}; const id = f.get('id'); ${DEVOLVE}`],
      ['abre a foto antes de devolver', `${COM}; await tratarFoto(f); ${DEVOLVE}`],
      ['roda outra coisa na mesma linha', `${COM}, x = await gravar(f); ${DEVOLVE}`],
      ['confere outra coisa', `${COM}; if (!f) return naoSalvou(f, 'sem-conta')`],
      ['confere ao contrário', `${COM}; if (conta) return naoSalvou(f, 'sem-conta')`],
      ['confere mais uma coisa', `${COM}; if (!conta && f) return naoSalvou(f, 'sem-conta')`],
      ['não devolve nada', `${COM}; if (!conta) return`],
      ['só avisa', `${COM}; if (!conta) naoSalvou(f, 'sem-conta')`],
      ['devolve outro aviso', `${COM}; if (!conta) return naoSalvou(f, 'recusada')`],
      ['tem um senão', `${COM}; ${DEVOLVE}; else await gravar(f)`],
      ['grava ao devolver', `${COM}; if (!conta) return gravar(f, 'sem-conta')`],
      ['grava num argumento', `${COM}; if (!conta) return naoSalvou(gravar(f), 'sem-conta')`],
      [
        'grava dentro de um objeto',
        `${COM}; if (!conta) return naoSalvou(f, 'sem-conta', { x: gravar(f) })`,
      ],
      ['espera ao devolver', `${COM}; if (!conta) return naoSalvou(await f, 'sem-conta')`],
      ['chama o que vem de fora', `${COM}; if (!conta) return salvar(f, 'sem-conta')`],
    ])('RP-12, a ação que %s: reprova, com o nome dela', (_caso, corpo) => {
      const { problemas } = ver(acao(corpo))
      expect(problemas).toHaveLength(1)
      expect(problemas[0]).toMatch(
        new RegExp(`^${ACOES}:\\d+ ação salvarNoticia: ${SEM_DEVOLVER}$`)
      )
    })

    const CERTO = `${COM}; ${DEVOLVE}; await gravar(f)`
    it.each([
      ['uma quinta ação', ACOES, TOPO + LOCAIS + acao(CERTO, 'apagarNoticia')],
      ['a ação de outro arquivo', 'src/features/x/acoes.ts', TOPO + LOCAIS + acao(CERTO)],
      [
        'uma ação que não é a exportada',
        ACOES,
        `${TOPO}${LOCAIS}export async function a() { ${CHAMA} }\nasync function salvarNoticia(f) { ${CERTO} }`,
      ],
      [
        'uma página',
        'src/app/(painel)/painel/page.tsx',
        `${IMPORT}${LOCAIS}export default async function P(f) { ${CERTO} }`,
      ],
      [
        'uma rota',
        'src/app/(painel)/painel/x/route.ts',
        `${IMPORT}${LOCAIS}export async function GET(f) { ${CERTO} }`,
      ],
      [
        'a porta da foto',
        PORTA_DA_FOTO,
        `${IMPORT}${LOCAIS}export async function GET(f) { ${CERTO} }`,
      ],
      [
        'um arquivo qualquer',
        'src/lib/x.ts',
        `${IMPORT}${LOCAIS}export async function a(f) { ${CERTO} }`,
      ],
      ['a segunda chamada da ação certa', ACOES, TOPO + LOCAIS + acao(`${CERTO}; { ${COM} }`)],
    ])('RP-12, %s: reprova, e nomeia o arquivo', (_caso, arquivo, texto) => {
      const { problemas } = plantar({ ...DONO, [arquivo]: texto })
      expect(problemas).toHaveLength(1)
      expect(problemas[0].startsWith(`${arquivo}:`)).toBe(true)
      expect(problemas[0].endsWith(SO_AO_SALVAR)).toBe(true)
    })
  })

  describe('a exceção da ação de entrar', () => {
    const ENTRADA = EXCECOES[1].arquivo
    const DUAS = {
      'src/lib/guarda.ts': `${DONO['src/lib/guarda.ts']}export async function ${GUARDA_DA_ENTRADA}() {}\n`,
    }
    const IMPORTA = `'use server'\nimport { ${GUARDA}, ${GUARDA_DA_ENTRADA} } from '@/lib/guarda'\n`
    const NO_AR = `await ${GUARDA_DA_ENTRADA}()`
    const SEM_NO_AR = `não começa por await ${GUARDA_DA_ENTRADA}(...)`
    const problemas = (texto, arquivo = ENTRADA) => plantar({ ...DUAS, [arquivo]: texto }).problemas

    it('passa, e sair continua com a guarda do papel', () => {
      const r = plantar({
        ...DUAS,
        [ENTRADA]: `${IMPORTA}export async function entrar() { ${NO_AR} }\nexport async function sair() { ${CHAMA} }`,
      })
      expect(r).toMatchObject({ acoes: 2, excecoes: [EXCECOES[1]], problemas: [] })
    })

    it.each([
      ['sem nada', 'await gravar()', SEM_NO_AR],
      ['depois de outra chamada', `await ler(); ${NO_AR}`, SEM_NO_AR],
      ['sem await', `${GUARDA_DA_ENTRADA}()`, SEM_NO_AR],
      ['dentro de try', `try { ${NO_AR} } catch {}`, SEM_NO_AR],
    ])('RP-12, entrar %s: reprova', (_caso, corpo, esperado) => {
      const achados = problemas(`${IMPORTA}export async function entrar() { ${corpo} }`)
      expect(achados).toHaveLength(1)
      expect(achados[0]).toContain(esperado)
    })

    it('RP-12: a guarda da entrada em outra ação, em outro arquivo ou de outra origem reprova', () => {
      const entrar = `export async function entrar() { ${NO_AR} }`
      expect(problemas(`${IMPORTA}export async function sair() { ${NO_AR} }`)[0]).toContain(SEM)
      expect(problemas(IMPORTA + entrar, 'src/features/x/acoes.ts')[0]).toContain(SEM)
      expect(
        problemas(`'use server'\nasync function ${GUARDA_DA_ENTRADA}() {}\n${entrar}`)[0]
      ).toContain('não vem do arquivo único da guarda')
    })
  })

  describe('as exceções da recuperação da senha', () => {
    const DUAS = {
      'src/lib/guarda.ts': `${DONO['src/lib/guarda.ts']}export async function ${GUARDA_DA_ENTRADA}() {}\n`,
    }
    const IMPORTA = `import { ${GUARDA}, ${GUARDA_DA_ENTRADA} } from '@/lib/guarda'\n`
    const NO_AR = `await ${GUARDA_DA_ENTRADA}()`
    const novas = EXCECOES.slice(3, 7)
    /** Uma ação ou uma página com aquele nome, que começa pelo `corpo`. */
    const escrever = ({ acao }, corpo) =>
      acao
        ? `'use server'\n${IMPORTA}export async function ${acao}() { ${corpo} }`
        : `${IMPORTA}export default async function P() { ${corpo}; return null }`

    it.each(novas)('$arquivo $acao: passa com a conferência, e sem ela reprova', (excecao) => {
      const ver = (corpo, arquivo = excecao.arquivo) =>
        plantar({ ...DUAS, [arquivo]: escrever(excecao, corpo) })
      expect(ver(NO_AR)).toMatchObject({ excecoes: [excecao], problemas: [] })
      for (const corpo of ['await ler()', `await ler(); ${NO_AR}`, `${GUARDA_DA_ENTRADA}()`]) {
        const { problemas } = ver(corpo)
        expect(problemas).toHaveLength(1)
        expect(problemas[0]).toContain(`não começa por await ${GUARDA_DA_ENTRADA}(...)`)
      }
      /* A exceção é daquele arquivo: noutro, a mesma conferência não basta. */
      const outro = excecao.arquivo.replace(/[^/]+\/([^/]+)$/, 'outra/$1')
      expect(ver(NO_AR, outro).problemas[0]).toContain(SEM)
    })

    it('RP-12: outra ação no mesmo arquivo não herda a exceção', () => {
      const [{ arquivo }] = novas
      const { problemas } = plantar({ ...DUAS, [arquivo]: escrever({ acao: 'apagar' }, NO_AR) })
      expect(problemas).toHaveLength(1)
      expect(problemas[0]).toContain(SEM)
    })
  })

  describe('as páginas do painel', () => {
    const [ENTRADA, PAINEL] = [EXCECOES[2].arquivo, 'src/app/(painel)/painel/page.tsx']
    const DUAS = {
      'src/lib/guarda.ts': `${DONO['src/lib/guarda.ts']}export async function ${GUARDA_DA_ENTRADA}() {}\n`,
    }
    const IMPORTA = `import { ${GUARDA}, ${GUARDA_DA_ENTRADA} } from '@/lib/guarda'\n`
    const NO_AR = `await ${GUARDA_DA_ENTRADA}()`
    const pagina = (corpo) =>
      `${IMPORTA}export default async function P() { ${corpo}; return null }`
    const ver = (arquivos) => plantar({ ...DUAS, ...arquivos })

    it('passam com a guarda, e a de entrar, com a conferência do painel no ar', () => {
      const r = ver({
        [PAINEL]:
          `${IMPORTA}export const metadata = { title: 'x' }\n` +
          `export async function generateMetadata() { ${CHAMA}; return {} }\n` +
          `export default async function P() { const { email } = ${CHAMA}; return email }`,
        [ENTRADA]: pagina(NO_AR),
        'src/app/sobre/page.tsx': 'export default function P() { return null }',
        'src/app/(site)/painel-de-fotos/page.tsx': 'export default function P() { return null }',
      })
      relatar('páginas corretas', r)
      expect(r).toMatchObject({ paginas: 2, excecoes: [EXCECOES[2]], problemas: [] })
    })

    it.each([
      ['no grupo (painel)', 'src/app/(painel)/outra/page.tsx'],
      ['no endereço /painel, fora do grupo', 'src/app/painel/noticias/page.tsx'],
      ['em outro grupo', 'src/app/(x)/painel/page.jsx'],
      ['num pedaço paralelo', 'src/app/(painel)/painel/@lado/page.tsx'],
    ])('RP-12, sem a guarda, %s: reprova', (_caso, arquivo) => {
      const r = ver({ [arquivo]: pagina('await ler()') })
      expect(r.paginas).toBe(1)
      expect(r.problemas).toEqual([`${arquivo}:2 página default: ${SEM}`])
    })

    it('RP-12, com a guarda só na moldura: reprova', () => {
      const r = ver({
        'src/app/(painel)/layout.tsx': `${IMPORTA}export default async function L({ children }) { ${CHAMA}; return children }`,
        [PAINEL]: pagina('await ler()'),
      })
      expect(r.problemas).toEqual([`${PAINEL}:2 página default: ${SEM}`])
    })

    it.each([
      ['a guarda depois de outra coisa', pagina(`await ler(); ${CHAMA}`), SEM],
      ['a guarda da entrada no lugar da do papel', pagina(NO_AR), SEM],
      [
        'os metadados montados sem a guarda',
        `${pagina(CHAMA)}\nexport const generateMetadata = async () => { return ler() }`,
        `página generateMetadata: ${SEM}`,
      ],
      ['a página que vem de outro arquivo', "export { default } from './outra'", OPACA],
      ['tudo de outro arquivo', "export * from './outra'", OPACA],
      ['sem componente', 'export const metadata = {}', 'página sem componente'],
    ])('RP-12, %s: reprova', (_caso, texto, esperado) => {
      const { problemas } = ver({ [PAINEL]: texto })
      expect(problemas).toHaveLength(1)
      expect(problemas[0]).toContain(esperado)
    })

    it('RP-12: a exceção sem a conferência do painel no ar, ou só nos metadados, reprova', () => {
      const sem = `não começa por await ${GUARDA_DA_ENTRADA}(...)`
      expect(ver({ [ENTRADA]: pagina('await ler()') }).problemas).toEqual([
        `${ENTRADA}:2 página default: ${sem}`,
      ])
      const metadados = `${pagina(NO_AR)}\nexport async function generateMetadata() { ${NO_AR} }`
      expect(ver({ [ENTRADA]: metadados }).problemas).toEqual([
        `${ENTRADA}:3 página generateMetadata: ${SEM}`,
      ])
    })

    it('RP-12: uma página do painel em src/pages reprova', () => {
      expect(ver({ 'src/pages/painel/x.tsx': pagina(CHAMA) }).problemas).toHaveLength(1)
    })
  })

  it('arquivo de teste e texto solto que cita a diretiva não contam', () => {
    const r = plantar({
      ...DONO,
      'src/a.test.ts': "'use server'\nexport async function a() {}\n",
      'src/b.ts': "// 'use server'\nexport const b = 'use server'\n",
    })
    expect(r).toMatchObject({ arquivos: 2, acoes: 0, rotas: 0, excecoes: [], problemas: [] })
  })
})
