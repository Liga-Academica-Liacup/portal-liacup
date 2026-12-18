/*
 * A FUNÇÃO DE DECISÃO DA BARREIRA (change autonomia-dos-agentes, design D2 a D7).
 *
 * Nasceu na change endurecer-agentes-e-git-local (D1 e D2), que recusava toda escrita no
 * Git e todo `gh`. Esta versão segue o acordo de autonomia de 16/12/2026
 * (C:\Projetos\liacup-ponte\acordo-de-autonomia.md, seção 3: "Pode", "Não pode" e
 * "Sempre") e as decisões do gestor no Portão 1 da autonomia-dos-agentes:
 *
 * - Q1 (a): `git push` só da branch atual, que o gancho lê do texto de .git/HEAD e entrega
 *   aqui como `branchAtual`; sem ela, toda escrita que depende dela é recusada.
 * - Q2 (a): com a release/1.0.0 como branch atual, `git merge --no-ff --no-edit main` e o
 *   envio dela. "Só quando o gestor pedir na ponte" a barreira não sabe: fica por instrução.
 * - Q3 (a): só o líder técnico escreve. Com `ehSubagente`, a decisão é a de antes desta
 *   change: só a lista de leitura do Git, e todo `gh` recusado, inclusive as leituras.
 * - Q4 (a): o teste de tabela (tests/barreiras/git-de-escrita.test.mjs) importa este módulo
 *   e roda como processo o gancho de CAMINHO_DO_GANCHO, o que mora ao lado dele.
 * - Q8 (a): `gh pr merge --merge --delete-branch`, e, desde a limpeza-do-ci-e-processo-2,
 *   com `--match-head-commit <sha>` obrigatório; todo envio que apaga referência é recusado.
 *
 * Só funções e constantes, sem efeito ao ser importado: quem lê a entrada do Claude Code e
 * sai com 0 ou 2 é o barrar-git-de-escrita.mjs, ao lado deste arquivo. O disco só é lido
 * na forma do `git restore`, para recusar a pasta (recusarPastaNoDisco).
 *
 * COMO DECIDE, nesta ordem:
 * 1. O comando que cita a configuração do Claude Code, ou que roda com a pasta atual dentro
 *    de `.claude`, é recusado (decisão do Gabriel de 21/11/2026, item 2).
 * 2. Só para o líder técnico: se o comando inteiro é uma escrita simples e sozinha (D4), ela
 *    vai para a forma fechada da operação (D3, D5 e D6). Na forma, passa; fora dela, é
 *    recusada. Opção que não está na forma é recusa: as proibições do acordo valem por não
 *    estarem na forma, e opção nova do Git ou do `gh` é recusada sem ninguém lembrar dela.
 * 3. O resto passa pela análise de leitura de antes desta change (formas normalizadas,
 *    profundidade, `git-<nome>`, `-c`, `--config-env`, `--exec-path`, `GIT_*`). Nela, a
 *    escrita é sempre recusada; o líder técnico ganha só as leituras do `gh` (D6).
 * 4. Erro, ou o que ela não sabe analisar, é recusa (falha fechada). `decidir` nunca lança.
 *
 * QUEM CHAMA: só `ehSubagente: false`, escrito, é o líder técnico. Sem a opção, ou com
 * qualquer outro valor, a decisão é a do subagente: na dúvida, a barreira de antes.
 *
 * ONDE (correção pedida pelo líder técnico em 16/12/2026): a escrita do líder técnico só
 * passa com a pasta atual (`cwd`) igual à raiz do repositório (`raizDoRepositorio`, que o
 * gancho acha pela posição dele). Sem isso, um `cd` para outro repositório e um envio com o
 * nome da branch deste passariam lá. A leitura vale em qualquer pasta, como antes.
 *
 * O QUE ELA NÃO PEGA (D9): um agente que escreve um programa e o roda, e o nome montado em
 * tempo de execução (`$(printf 'g%s' it)`). Contra o subagente valem as leituras depois de
 * cada passagem e a conferência do ambiente; contra o líder técnico, a proteção da `main`
 * no GitHub e a conferência do gestor no Portão 2.
 */
import { statSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

/*
 * A lista fechada de leitura (D2 da endurecer-agentes-e-git-local), igual à de antes, e
 * para todos. Operação que também tem forma de escrita fica fora, mesmo tendo forma de
 * leitura (stash list, tag -l, remote -v, config --get, reflog, worktree list, notes).
 */
export const OPERACOES_DE_LEITURA = [
  'status',
  'diff',
  'log',
  'show',
  'ls-files',
  'ls-tree',
  'grep',
  'check-ignore',
  'rev-parse',
  'ls-remote',
  'rev-list',
  'merge-base',
  'cat-file',
  'blame',
  'branch',
  'version',
  '--version',
]

// `git branch` só lista: sem argumento, ou só com estas opções.
const OPCOES_DE_LISTAR_BRANCH = [
  '--list',
  '-a',
  '--all',
  '-r',
  '--remotes',
  '-v',
  '-vv',
  '--show-current',
]

// Opções globais que só mudam onde o Git lê. São puladas para achar a operação.
const GLOBAIS_SEM_VALOR = ['--no-pager', '-P', '--no-optional-locks', '--literal-pathspecs']
const GLOBAIS_COM_VALOR = ['-C', '--git-dir', '--work-tree']

/*
 * Opções globais recusadas: `-c core.pager=…` ou `-c core.fsmonitor=…` rodam programa
 * a partir de qualquer leitura. Desvio da sugestão do briefing, que era pular o `-c`.
 */
const GLOBAIS_RECUSADAS = ['-c', '--config-env', '--exec-path']

/*
 * Opções longas recusadas dentro da lista, porque escrevem arquivo ou rodam
 * programa. O Git aceita opção longa abreviada (`--outp=x` vale `--output=x`), então
 * a abreviação também é recusada.
 */
const LONGAS_RECUSADAS_EM_TODA_OPERACAO = ['--output']
const LONGAS_RECUSADAS_POR_OPERACAO = {
  grep: ['--open-files-in-pager'],
  'ls-remote': ['--upload-pack'],
}
// Opções curtas recusadas, também dentro de um grupo (`-nO`).
const CURTAS_RECUSADAS_POR_OPERACAO = { grep: 'O', 'ls-remote': 'u' }

/*
 * As operações do Git que o líder técnico escreve, cada uma com a forma fechada abaixo
 * (D3). Dentro de composição elas são recusadas, com o motivo da D4.
 */
export const ESCRITAS_DO_GIT = [
  'switch',
  'checkout',
  'add',
  'commit',
  'fetch',
  'pull',
  'restore',
  'branch',
  'merge',
  'push',
]

// A homologação (Q2 (a)): a única branch protegida que recebe merge e envio, e só ela atual.
export const BRANCH_DA_HOMOLOGACAO = 'release/1.0.0'

/*
 * ONDE PROCURAR (D2): o nome do comando é `git`, `gh`, com ou sem extensão do
 * Windows, depois do começo do texto ou de um destes caracteres, e seguido de fim,
 * espaço, aspas, `)` ou `;`. Assim `.git/`, `.gitignore` e `portal-git` não contam.
 * Acrescentei, além do conjunto do D2, `<`, `>` e `,` antes, e `` ` ``, `|`, `&`,
 * `<`, `>`, `}`, `,` e `$` depois: só recusam mais (`{git,add}` é expansão do bash,
 * e `git${IFS}add` é `git add`).
 */
const ANTES = String.raw`(^|[\s;&|(){}\x60'"$=/\\<>,])`
const NOME = String.raw`(git|gh)(?:\.exe|\.cmd|\.bat|\.com)?`
const DEPOIS = String.raw`(?=$|[\s'"\x60);|&<>},$])`
const APARECIMENTO = new RegExp(ANTES + '(' + NOME + ')' + DEPOIS, 'gi')
// A palavra inteira é o comando, com ou sem caminho (`/usr/bin/git`, `C:\…\git.exe`).
const PALAVRA_COMANDO = new RegExp(String.raw`^(?:.*[/\\])?` + NOME + '$', 'i')

/*
 * O Git com outro nome: `git-<letra>` como nome de comando (`git-add`,
 * `/mingw64/libexec/git-core/git-add`, `git-lfs`, `git-receive-pack`). A palavra
 * precisa terminar no nome, para `tests/barreiras/git-de-escrita.test.mjs` não contar.
 */
const NOME_COM_HIFEN =
  /(?:^|[/\\=:{,])git-[a-z0-9][a-z0-9-]*(?:\.exe|\.cmd|\.bat|\.com)?(?=$|[,}])/i

/*
 * Variável de ambiente do Git posta na linha (`GIT_PAGER=x git log`,
 * `$env:GIT_EXTERNAL_DIFF=…`) tem o mesmo efeito do `-c`: roda programa a partir de
 * uma leitura. Recusada pelo mesmo motivo.
 */
const VARIAVEL_DO_GIT = /(?:^|[^A-Za-z0-9_])GIT_[A-Za-z0-9_]*\s*=/i

/*
 * Variável de ambiente do `gh` posta na linha (`GH_REPO`, `GH_HOST`, `GH_TOKEN`,
 * `GH_PAGER`, `GITHUB_TOKEN`): muda o repositório, o servidor, a conta ou o programa que
 * ele roda. Só pesa no líder técnico, que é quem tem leitura do `gh`: o comando que a traz
 * e chama o `gh` é recusado.
 */
const VARIAVEL_DO_GH = /(?:^|[^A-Za-z0-9_])(?:GH|GITHUB)_[A-Za-z0-9_]*\s*=/i

/*
 * A configuração do Claude Code (decisão do Gabriel de 21/11/2026, item 2): o
 * comando que cita `.claude` junto com `settings` ou `ganchos`, em qualquer ponto e
 * com qualquer separador (`/`, `\`, ou um `cd .claude` antes), é recusado.
 */
const CITA_A_PASTA = /\.claude/i
const CITA_O_ARQUIVO = /settings|ganchos/i
const PASTA_ATUAL_NA_CONFIGURACAO = /(?:^|[\\/])\.claude(?:[\\/]|$)/i

// Separadores de comando. `(` e `)` pegam `$(…)`; a crase pega `` `…` ``.
const SEPARADORES = new Set([';', '&', '|', '(', ')', '`', '<', '>', '\n'])
const ESPACOS = new Set([' ', '\t', '\r'])

// Profundidade máxima de texto dentro de texto (`bash -c "sh -c '…'"`), e o número
// máximo de análises de um comando: passou, é recusa.
const PROFUNDIDADE_MAXIMA = 12
const ANALISES_MAXIMAS = 2000

/*
 * O gancho que mora ao lado deste módulo. Só uma constante, sem efeito: o teste de tabela
 * roda como processo o gancho daqui, e assim o teste rodado contra o pacote fora do
 * repositório (Q4 (a)) exercita o gancho do pacote, e não o do repositório.
 */
export const CAMINHO_DO_GANCHO = new URL('./barrar-git-de-escrita.mjs', import.meta.url)

/*
 * A RAIZ DO REPOSITÓRIO pela posição de um arquivo de `.claude/ganchos/`: duas pastas
 * acima dele, a mesma base de onde o gancho lê o `.git/HEAD`. O gancho chama com o próprio
 * endereço; RAIZ_DO_REPOSITORIO é o mesmo cálculo a partir deste módulo, que mora na mesma
 * pasta. Só cálculo de caminho, sem ler o disco.
 */
export function raizDoRepositorioPelaPosicao(enderecoDoArquivo) {
  return fileURLToPath(new URL('../../', enderecoDoArquivo))
}

export const RAIZ_DO_REPOSITORIO = raizDoRepositorioPelaPosicao(import.meta.url)

/*
 * A pasta normalizada para comparar: absoluta, por `path.resolve`, com `\` trocado por
 * `/`, sem barra no fim, e em minúsculas no Windows. Ausente, vazia, não texto ou relativa
 * dá `null`: um caminho relativo se resolveria contra a pasta do processo do gancho, e não
 * contra a do comando.
 */
function normalizarPasta(pasta) {
  if (typeof pasta !== 'string' || pasta === '' || !path.isAbsolute(pasta)) return null
  const barras = path.resolve(pasta).replace(/\\/g, '/').replace(/\/+$/, '')
  return process.platform === 'win32' ? barras.toLowerCase() : barras
}

// A pasta atual é a raiz do repositório? Qualquer uma das duas que falte dá `false`.
export function estaNaRaizDoRepositorio(cwd, raizDoRepositorio) {
  const atual = normalizarPasta(cwd)
  return atual !== null && atual === normalizarPasta(raizDoRepositorio)
}

class Recusa extends Error {
  constructor(trecho, motivo) {
    super(motivo)
    this.trecho = trecho
    this.motivo = motivo
  }
}

/*
 * O NOME DE UMA BRANCH que a barreira aceita: letras sem acento, algarismos, `.`, `_`,
 * `/` e `-`, começando por letra ou algarismo, até 200 caracteres, sem `..`, `//`, parte
 * começando com `.`, fim em `/`, `.` ou `.lock`, e que não é `HEAD`. Mais estreito que o
 * do Git, de propósito: sem `:`, `+`, `@`, `{`, `*` nem espaço, o nome não vira refspec,
 * curinga nem expansão do shell.
 */
const NOME_DE_BRANCH = /^[A-Za-z0-9][A-Za-z0-9._/-]{0,199}$/
const NOME_DE_BRANCH_INVALIDO = /\.\.|\/\/|\/\.|\/$|\.$|\.lock(?:\/|$)/

export function ehNomeDeBranch(nome) {
  return (
    typeof nome === 'string' &&
    NOME_DE_BRANCH.test(nome) &&
    !NOME_DE_BRANCH_INVALIDO.test(nome) &&
    nome.toUpperCase() !== 'HEAD'
  )
}

/*
 * A BRANCH ATUAL A PARTIR DO TEXTO DE .git/HEAD (D2, Q1 (a)). Só `ref: refs/heads/<nome>`,
 * com ou sem `\n` ou `\r\n` no fim, e com o nome aceito por ehNomeDeBranch. HEAD destacado
 * (um sha), texto vazio, outro formato ou o que não é texto dão `null`.
 */
const REF_DE_BRANCH = /^ref: refs\/heads\/([^\r\n]+)(?:\r?\n)?$/

export function branchDoHead(texto) {
  if (typeof texto !== 'string') return null
  const achado = REF_DE_BRANCH.exec(texto)
  return achado !== null && ehNomeDeBranch(achado[1]) ? achado[1] : null
}

// `main` e `release/…`, sem diferença de maiúsculas: o Windows não distingue `Main` de `main`.
function ehBranchProtegida(nome) {
  const minusculo = nome.toLowerCase()
  return minusculo === 'main' || minusculo.startsWith('release/')
}

/*
 * Divide o texto em palavras e separadores, como o bash faria, sem expandir nada.
 * Cada palavra traz dois valores: `valor`, com a barra invertida como escape (bash),
 * e `literal`, com a barra invertida mantida (PowerShell e cmd). Aspas sem par
 * lançam erro.
 */
export function lexar(texto) {
  const itens = []
  let valor = ''
  let literal = ''
  let emPalavra = false
  const fecharPalavra = () => {
    if (emPalavra) itens.push({ tipo: 'palavra', valor, literal })
    valor = ''
    literal = ''
    emPalavra = false
  }
  for (let i = 0; i < texto.length; i++) {
    const c = texto[i]
    if (ESPACOS.has(c)) {
      fecharPalavra()
    } else if (SEPARADORES.has(c)) {
      fecharPalavra()
      itens.push({ tipo: 'separador', valor: c })
    } else if (c === "'") {
      const fim = texto.indexOf("'", i + 1)
      if (fim === -1) throw new Recusa(texto, 'aspas simples sem par')
      valor += texto.slice(i + 1, fim)
      literal += texto.slice(i + 1, fim)
      emPalavra = true
      i = fim
    } else if (c === '"') {
      let j = i + 1
      let dentro = ''
      for (; j < texto.length && texto[j] !== '"'; j++) {
        if (texto[j] === '\\' && j + 1 < texto.length && '"\\$`\n'.includes(texto[j + 1])) {
          dentro += texto[j + 1]
          j++
        } else {
          dentro += texto[j]
        }
      }
      if (j >= texto.length) throw new Recusa(texto, 'aspas duplas sem par')
      valor += dentro
      literal += texto.slice(i + 1, j)
      emPalavra = true
      i = j
    } else if (c === '\\') {
      literal += c
      if (i + 1 < texto.length) {
        valor += texto[i + 1]
        literal += texto[i + 1]
        i++
      }
      emPalavra = true
    } else {
      valor += c
      literal += c
      emPalavra = true
    }
  }
  fecharPalavra()
  return itens
}

/*
 * As formas normalizadas do texto (achado 1 do revisor, passagem C): o `$` antes de
 * aspas (`$''`) sai, `$IFS` e `${IFS}` viram espaço, e saem as aspas, a crase, o `^`
 * e a barra invertida. A segunda forma também tira a expansão de variável e a
 * substituição de comando (`g${x}it`, `` g`true`it ``). Só devolve forma diferente
 * do texto.
 */
export function formasNormalizadas(texto) {
  const base = texto.replace(/\$(?=['"])/g, '').replace(/\$\{IFS\}|\$IFS(?![A-Za-z0-9_])/gi, ' ')
  const semAspas = (t) => t.replace(/['"`^\\]/g, '')
  const semExpansao = (t) =>
    t
      .replace(/\$\([^()]*\)/g, '')
      .replace(/`[^`]*`/g, '')
      .replace(/\$\{[^}]*\}/g, '')
      .replace(/\$(?:[A-Za-z_][A-Za-z0-9_]*|[0-9@*#?$!-])/g, '')
  const formas = new Set([semAspas(base), semAspas(semExpansao(base))])
  formas.delete(texto)
  return [...formas]
}

// O comando cita a configuração do Claude Code, no literal ou numa forma normalizada?
export function citaAConfiguracao(texto) {
  return [texto, ...formasNormalizadas(texto)].some(
    (t) => CITA_A_PASTA.test(t) && CITA_O_ARQUIVO.test(t)
  )
}

// O nome é a opção, ou uma abreviação dela que o Git aceitaria (`--outp` por `--output`).
function ehOuAbrevia(nome, opcao) {
  return nome === opcao || (opcao.startsWith('--') && nome.length > 3 && opcao.startsWith(nome))
}

/*
 * ===================== A ANÁLISE DE LEITURA (a de antes, D7) =====================
 */

// Confere uma chamada do `git` com os argumentos que vêm depois dela.
function conferirChamadaDoGit(args, trecho, contexto) {
  let i = 0
  while (i < args.length) {
    const a = args[i]
    const nome = a.split('=')[0]
    if (GLOBAIS_RECUSADAS.some((r) => ehOuAbrevia(nome, r))) {
      throw new Recusa(trecho, `a opção global ${nome} roda programa a partir de qualquer leitura`)
    }
    if (GLOBAIS_SEM_VALOR.includes(a)) {
      i += 1
    } else if (GLOBAIS_COM_VALOR.includes(a)) {
      if (i + 1 >= args.length) throw new Recusa(trecho, `a opção ${a} está sem valor`)
      i += 2
    } else if (GLOBAIS_COM_VALOR.some((g) => g.startsWith('--') && a.startsWith(g + '='))) {
      i += 1
    } else {
      break
    }
  }
  const operacao = args[i]
  if (operacao === undefined) throw new Recusa(trecho, 'git sem operação')
  if (!OPERACOES_DE_LEITURA.includes(operacao)) {
    if (contexto.ehSubagente) {
      throw new Recusa(trecho, `a operação "${operacao}" não está na lista de leitura`)
    }
    if (ESCRITAS_DO_GIT.includes(operacao)) throw new Recusa(trecho, motivoDaComposicao(operacao))
    throw new Recusa(
      trecho,
      `a operação "${operacao}" não está na lista de leitura nem nas formas de escrita`
    )
  }
  const resto = args.slice(i + 1)
  if (operacao === 'branch') {
    const estranho = resto.find((a) => !OPCOES_DE_LISTAR_BRANCH.includes(a))
    if (estranho !== undefined) {
      if (!contexto.ehSubagente) {
        throw new Recusa(
          trecho,
          `git branch só lista; "${estranho}" não é opção de listar, e apagar com -d só ` +
            'passa como comando simples e sozinho (D3, D4)'
        )
      }
      throw new Recusa(trecho, `git branch só lista; "${estranho}" não é opção de listar`)
    }
    return
  }
  const longas = [
    ...LONGAS_RECUSADAS_EM_TODA_OPERACAO,
    ...(LONGAS_RECUSADAS_POR_OPERACAO[operacao] ?? []),
  ]
  const curta = CURTAS_RECUSADAS_POR_OPERACAO[operacao]
  for (const a of resto) {
    if (a.startsWith('--') && a !== '--') {
      const nome = a.split('=')[0]
      if (longas.some((l) => ehOuAbrevia(nome, l))) {
        throw new Recusa(trecho, `a opção ${nome} escreve arquivo ou roda programa`)
      }
    } else if (curta && /^-[^-]/.test(a) && a.includes(curta)) {
      throw new Recusa(trecho, `a opção -${curta} escreve arquivo ou roda programa`)
    }
  }
}

// O motivo da recusa de uma escrita do líder técnico que não veio sozinha (D4).
function motivoDaComposicao(operacao) {
  return (
    `a escrita "${operacao}" só passa como comando simples e sozinho: o comando inteiro, ` +
    'sem opção global, variável antes, separador, substituição nem outro interpretador, ' +
    'com cada palavra sem caractere do shell e cada valor entre aspas inteiro (D4)'
  )
}

// Há `git` ou `gh` como nome de comando em algum ponto do texto?
function temAparecimento(texto) {
  return texto.match(APARECIMENTO) !== null || NOME_COM_HIFEN.test(texto)
}

// Confere cada palavra de um comando simples. Lança Recusa no primeiro problema.
function conferirPalavras(palavras, texto, profundidade, contexto) {
  palavras.forEach((palavra, indice) => {
    for (const v of new Set([palavra.valor, palavra.literal])) {
      const trecho = [v, ...palavras.slice(indice + 1).map((p) => p.valor)].join(' ')
      if (NOME_COM_HIFEN.test(v)) {
        throw new Recusa(trecho, 'git-<nome> é o Git com outro nome')
      }
      const chamada = PALAVRA_COMANDO.exec(v)
      if (chamada) {
        const valores = palavras.slice(indice + 1).map((p) => p.valor)
        const literais = palavras.slice(indice + 1).map((p) => p.literal)
        if (chamada[1].toLowerCase() === 'gh') {
          if (contexto.ehSubagente) throw new Recusa(trecho, 'todo gh é recusado (Q3)')
          if (contexto.temVariavelDoGh) {
            throw new Recusa(trecho, 'variável de ambiente do gh posta na linha (D6)')
          }
          conferirChamadaDoGh(valores, trecho)
          conferirChamadaDoGh(literais, trecho)
          continue
        }
        conferirChamadaDoGit(valores, trecho, contexto)
        conferirChamadaDoGit(literais, trecho, contexto)
        continue
      }
      // Texto dentro da palavra (`bash -c "git add"`, `node -e "…'git add .'…"`):
      // cada aparecimento é analisado como comando, do ponto em que aparece.
      for (const achado of v.matchAll(APARECIMENTO)) {
        // achado[1] é o caractere de antes (ou vazio, no começo); o nome vem logo depois.
        const subtexto = v.slice(achado.index + achado[1].length)
        if (subtexto === texto) {
          throw new Recusa(subtexto, 'aparecimento de git ou gh que a barreira não sabe analisar')
        }
        analisar(subtexto, profundidade + 1, contexto)
      }
    }
  })
}

// Analisa um texto de comando e as formas normalizadas dele. Lança Recusa no primeiro problema.
function analisar(texto, profundidade, contexto) {
  contexto.analises += 1
  if (profundidade > PROFUNDIDADE_MAXIMA || contexto.analises > ANALISES_MAXIMAS) {
    throw new Recusa(texto, 'texto dentro de texto além do que a barreira analisa')
  }
  if (VARIAVEL_DO_GIT.test(texto)) {
    throw new Recusa(texto, 'variável de ambiente do Git posta na linha roda programa como o -c')
  }
  let itens = null
  try {
    itens = lexar(texto)
  } catch (erro) {
    // Aspas sem par só importam se há `git` ou `gh` no texto: sem eles, não há o que barrar.
    if (temAparecimento(texto)) throw erro
  }
  if (itens !== null) {
    // Agrupa as palavras em comandos simples, entre separadores.
    const comandos = [[]]
    for (const item of itens) {
      if (item.tipo === 'separador') comandos.push([])
      else comandos[comandos.length - 1].push(item)
    }
    for (const palavras of comandos) conferirPalavras(palavras, texto, profundidade, contexto)
  }
  for (const forma of formasNormalizadas(texto)) analisar(forma, profundidade + 1, contexto)
}

/*
 * ===================== AS LEITURAS DO GH (D6), só do líder técnico =====================
 *
 * Cada leitura tem a lista fechada das opções sem valor e com valor; o resto é recusa,
 * inclusive `-R`/`--repo`, `--web` (abre programa), `--hostname` e `--` (fim das opções).
 * O `gh` não aceita abreviação de opção longa, então a lista compara a palavra inteira.
 */
const SAIDA_FORMATADA = ['--json', '--jq', '-q', '--template', '-t']
const ehNumero = (v) => /^[0-9]{1,20}$/.test(v)
const ehPrOuBranch = (v) => ehNumero(v) || ehNomeDeBranch(v)

const LEITURAS_DO_GH = new Map([
  [
    'pr view',
    { semValor: ['--comments', '-c'], comValor: SAIDA_FORMATADA, posicional: ehPrOuBranch },
  ],
  [
    'pr checks',
    {
      semValor: ['--required', '--watch', '--fail-fast'],
      comValor: [...SAIDA_FORMATADA, '--interval', '-i'],
      posicional: ehPrOuBranch,
    },
  ],
  [
    'pr diff',
    { semValor: ['--name-only', '--patch'], comValor: ['--color'], posicional: ehPrOuBranch },
  ],
  [
    'run list',
    {
      semValor: ['--all', '-a'],
      comValor: [
        ...SAIDA_FORMATADA,
        '--branch',
        '-b',
        '--limit',
        '-L',
        '--workflow',
        '-w',
        '--status',
        '-s',
        '--event',
        '-e',
        '--commit',
        '-c',
        '--user',
        '-u',
        '--created',
      ],
      posicional: null,
    },
  ],
  [
    'run view',
    {
      semValor: ['--log', '--log-failed', '--verbose', '-v', '--exit-status'],
      comValor: [...SAIDA_FORMATADA, '--job', '-j', '--attempt', '-a'],
      posicional: ehNumero,
    },
  ],
])

/*
 * `gh api` só com GET (D6): sem `-X`/`--method`, ou com `GET`. `-f`, `-F`, `--field`,
 * `--raw-field` e `--input` tornam o pedido um POST e não estão na lista; `-H` e
 * `--hostname` também não; `--verbose` fica fora porque mostra o pedido inteiro.
 */
const API_SEM_VALOR = ['--paginate', '--slurp', '--include', '-i', '--silent']
const API_COM_VALOR = ['--method', '-X', '--jq', '-q', '--template', '-t', '--cache']

/*
 * O endereço de `gh api` (correção depois do revisor, primeira passagem): só o repositório
 * do portal, começando exatamente com REPOSITORIO_DO_PORTAL, sem `/` no começo, só com
 * `A-Za-z0-9/._?=&-` e sem `..` nem `//`. Fora ficam `graphql` (sempre POST), endereço
 * inteiro, outro repositório, `user/…`, `%` (codificação), `\` e espaço.
 */
const REPOSITORIO_DO_PORTAL = 'repos/Liga-Academica-Liacup/portal-liacup/'
const CARACTERES_DO_ENDERECO = /^[A-Za-z0-9/._?=&-]+$/

function ehEnderecoDeLeitura(endereco) {
  // Q12 (a): também o endereço exato do repositório, sem nada depois (a tarefa 4.3 lê nele).
  if (endereco === REPOSITORIO_DO_PORTAL.slice(0, -1)) return true
  return (
    endereco.startsWith(REPOSITORIO_DO_PORTAL) &&
    endereco.length > REPOSITORIO_DO_PORTAL.length &&
    CARACTERES_DO_ENDERECO.test(endereco) &&
    !endereco.includes('..') &&
    !endereco.includes('//')
  )
}

// Lê as opções de uma chamada do `gh` pela lista fechada. Devolve os posicionais.
function lerOpcoesDoGh(args, forma, trecho) {
  const posicionais = []
  for (let i = 0; i < args.length; i++) {
    const a = args[i]
    if (!a.startsWith('-')) {
      posicionais.push(a)
      continue
    }
    const igual = a.startsWith('--') ? a.indexOf('=') : -1
    const nome = igual === -1 ? a : a.slice(0, igual)
    if (igual === -1 && forma.semValor.includes(nome)) continue
    if (!forma.comValor.includes(nome)) {
      throw new Recusa(trecho, `a opção ${nome} não está na forma liberada do gh (D6)`)
    }
    if (igual === -1 && i + 1 >= args.length) {
      throw new Recusa(trecho, `a opção ${nome} está sem valor`)
    }
    const valor = igual === -1 ? args[++i] : a.slice(igual + 1)
    forma.conferirValor?.(nome, valor)
  }
  return posicionais
}

function conferirGhApi(args, trecho) {
  const posicionais = lerOpcoesDoGh(
    args,
    {
      semValor: API_SEM_VALOR,
      comValor: API_COM_VALOR,
      conferirValor: (nome, valor) => {
        if ((nome === '-X' || nome === '--method') && valor !== 'GET') {
          throw new Recusa(trecho, `gh api só com GET; o método "${valor}" escreve (D6)`)
        }
      },
    },
    trecho
  )
  if (posicionais.length !== 1) throw new Recusa(trecho, 'gh api pede um endereço, e só um')
  if (!ehEnderecoDeLeitura(posicionais[0])) {
    throw new Recusa(trecho, 'o gh api só lê o repositório do portal (D6)')
  }
}

// Confere uma chamada do `gh` do líder técnico, fora da escrita simples: só as leituras.
function conferirChamadaDoGh(args, trecho) {
  const [grupo, acao, ...resto] = args
  if (grupo === undefined) throw new Recusa(trecho, 'gh sem comando')
  if (grupo === 'api') return conferirGhApi(args.slice(1), trecho)
  const chave = `${grupo} ${acao ?? ''}`.trim()
  if (chave === 'auth status') {
    if (resto.length > 0) throw new Recusa(trecho, 'gh auth status só sem opção (D6)')
    return
  }
  if (chave === 'pr create' || chave === 'pr merge') {
    throw new Recusa(trecho, motivoDaComposicao(`gh ${chave}`))
  }
  const forma = LEITURAS_DO_GH.get(chave)
  if (forma === undefined) {
    throw new Recusa(trecho, `"gh ${chave}" não está nas formas liberadas do gh (D6)`)
  }
  const posicionais = lerOpcoesDoGh(resto, forma, trecho)
  const limite = forma.posicional === null ? 0 : 1
  if (posicionais.length > limite || !posicionais.every((p) => forma.posicional(p))) {
    throw new Recusa(trecho, `"gh ${chave}" com argumento fora da forma: só número ou branch (D6)`)
  }
}

/*
 * ===================== A ESCRITA DO LÍDER TÉCNICO (D3 a D6) =====================
 *
 * D4: a escrita só passa se for o comando inteiro, sozinho. As palavras são lidas por um
 * leitor próprio, mais estreito que o lexar: palavra sem aspas só com letras sem acento,
 * algarismos e `._/:=+-`; palavra entre aspas inteira, de um par só, sem `$`, crase, barra
 * invertida, caractere de controle, o outro tipo de aspas nem as aspas tipográficas que o
 * PowerShell também fecha (‘ ’ ‚ ‛ “ ” „). Assim não há separador, substituição, variável,
 * curinga, expansão do bash nem do PowerShell, e o valor que a barreira lê é o que o shell
 * entrega. E, na escrita, só o valor do `--title` do `gh pr create` vem entre aspas (A1).
 */
const PALAVRA_SEM_ASPAS = /^[A-Za-z0-9._/:=+-]+$/
const PROIBIDO_ENTRE_ASPAS = /[$`\\\u0000-\u001f\u007f\u2018-\u201e]/

// As palavras de um comando simples e sozinho, ou `null` se ele não for um.
export function palavrasDoComandoSimples(texto) {
  const t = texto.trim()
  const palavras = []
  let i = 0
  while (i < t.length) {
    const c = t[i]
    if (c === ' ' || c === '\t') {
      i++
    } else if (c === "'" || c === '"') {
      const fim = t.indexOf(c, i + 1)
      if (fim === -1) return null
      const dentro = t.slice(i + 1, fim)
      const depois = t[fim + 1]
      // A1 do guardião: o outro tipo de aspas dentro muda a palavra no PowerShell legado.
      if (PROIBIDO_ENTRE_ASPAS.test(dentro) || dentro.includes(c === "'" ? '"' : "'")) return null
      if (depois !== undefined && depois !== ' ' && depois !== '\t') return null
      palavras.push({ valor: dentro, entreAspas: true })
      i = fim + 1
    } else {
      let fim = i
      while (fim < t.length && t[fim] !== ' ' && t[fim] !== '\t') fim++
      const palavra = t.slice(i, fim)
      if (!PALAVRA_SEM_ASPAS.test(palavra)) return null
      palavras.push({ valor: palavra, entreAspas: false })
      i = fim
    }
  }
  return palavras
}

function exigirPastaDoRepositorio(naRaiz, trecho) {
  if (!naRaiz) {
    throw new Recusa(
      trecho,
      'a escrita no Git só vale na pasta do repositório: a pasta atual não é a raiz dele, ou ' +
        'não veio na entrada'
    )
  }
}

function exigirBranchAtual(branchAtual, trecho) {
  if (branchAtual === null) {
    throw new Recusa(
      trecho,
      'a branch atual não pôde ser lida (HEAD destacado, .git ausente ou ilegível), e esta ' +
        'escrita depende dela (D2)'
    )
  }
}

// A6 do guardião: a branch nova não se chama main nem release/…, com qualquer caixa.
function recusarCriarProtegida(nome, trecho) {
  if (ehBranchProtegida(nome)) {
    throw new Recusa(trecho, 'criar branch com o nome main ou release/… é recusado (A6)')
  }
}

function conferirSwitch(args, trecho) {
  const cria = args.length === 2 && args[0] === '-c'
  const nome = args.length === 1 ? args[0] : cria ? args[1] : null
  if (!ehNomeDeBranch(nome)) {
    throw new Recusa(trecho, 'git switch só na forma git switch [-c] <branch> (D3)')
  }
  if (cria) recusarCriarProtegida(nome, trecho)
}

function conferirCheckout(args, trecho) {
  if (args.length !== 2 || args[0] !== '-b' || !ehNomeDeBranch(args[1])) {
    throw new Recusa(trecho, 'git checkout só na forma git checkout -b <branch> (D3)')
  }
  recusarCriarProtegida(args[1], trecho)
}

// `git add [-A] [--] <caminho>…`; `-n` e `--dry-run` só simulam, e ficam (critério 6).
const OPCOES_DO_ADD = ['-A', '-n', '--dry-run']

function conferirAdd(args, trecho) {
  const opcoes = new Set()
  let caminhos = 0
  let depoisDoSeparador = false
  for (const a of args) {
    if (!depoisDoSeparador && a === '--') {
      depoisDoSeparador = true
    } else if (!depoisDoSeparador && a.startsWith('-')) {
      if (!OPCOES_DO_ADD.includes(a) || opcoes.has(a)) {
        throw new Recusa(trecho, `git add só com -A, -n ou --dry-run; "${a}" está fora (D3)`)
      }
      opcoes.add(a)
    } else if (a === '' || a.startsWith('-')) {
      // Depois do `--`, caminho com `-` na frente também é recusado: há versão do
      // PowerShell que some com o `--`, e aí `-- -f .env` viraria `-f .env`.
      throw new Recusa(trecho, 'git add com caminho vazio ou começando com "-" (D3)')
    } else if (a.split(/[\\/:]/).some((parte) => ehArquivoDeAmbiente(parte))) {
      // A1 do guardião: nenhuma parte do caminho começa com `.env` (`:` pega `:.env`).
      throw new Recusa(trecho, `git add de "${a}": caminho com parte .env é recusado (A1)`)
    } else {
      caminhos++
    }
  }
  if (caminhos === 0 && !opcoes.has('-A')) {
    throw new Recusa(trecho, 'git add sem caminho só com -A (D3)')
  }
}

/*
 * O arquivo de ambiente (correção depois do revisor, primeira passagem): a última parte do
 * caminho começando com `.env`, sem diferença de maiúsculas, como nas lacunas da §5 do
 * docs/SEGURANCA.md. O `git add` a aplica a cada parte do caminho (A1).
 */
function ehArquivoDeAmbiente(caminho) {
  const ultimaParte = caminho.split(/[\\/]/).pop() ?? ''
  return ultimaParte.toLowerCase().startsWith('.env')
}

/*
 * A PASTA DAS MENSAGENS (A2 do guardião): o arquivo de `git commit -F`/`--file=` e do
 * `--body-file` do `gh pr create` só vale como `mensagens-do-envio/<nome>.txt` ou `.md`,
 * relativo à raiz, com `<nome>` só de `a-z0-9-`. Outra pasta, subpasta, `..`, caminho
 * absoluto, barra invertida e aspas ficam fora; a busca de segredo lê essa pasta inteira.
 */
export const PASTA_DAS_MENSAGENS = 'mensagens-do-envio'
const ARQUIVO_DE_MENSAGEM = new RegExp(`^${PASTA_DAS_MENSAGENS}/[a-z0-9-]+\\.(?:txt|md)$`)

function exigirArquivoDaPasta(arquivo, trecho) {
  if (!ARQUIVO_DE_MENSAGEM.test(arquivo)) {
    throw new Recusa(
      trecho,
      `o arquivo da mensagem ou do corpo só vale como ${PASTA_DAS_MENSAGENS}/<nome>.txt ou ` +
        '.md, com <nome> só de a-z, 0-9 e "-": outra pasta, subpasta, "..", caminho absoluto, ' +
        'barra invertida e aspas são recusados (A2)'
    )
  }
}

function conferirCommit(args, trecho, branchAtual) {
  let arquivo = null
  if (args.length === 2 && args[0] === '-F') arquivo = args[1]
  if (args.length === 1 && args[0].startsWith('--file=')) arquivo = args[0].slice(7)
  if (arquivo === null || arquivo === '' || arquivo.startsWith('-')) {
    throw new Recusa(
      trecho,
      'git commit só na forma git commit -F <arquivo> ou --file=<arquivo>; --amend, -m, ' +
        '--no-verify, --author e toda outra opção são recusados (D3)'
    )
  }
  exigirArquivoDaPasta(arquivo, trecho)
  // Q13 (a): sem commit com a branch atual ilegível, main ou release/….
  exigirBranchAtual(branchAtual, trecho)
  if (ehBranchProtegida(branchAtual)) {
    throw new Recusa(trecho, 'git commit com a branch atual main ou release/… é recusado (Q13)')
  }
}

// `[origin [<branch>]]`, a cauda de `git fetch`.
function ehOrigemEBranch(args) {
  if (args.length === 0) return true
  if (args[0] !== 'origin') return false
  return args.length === 1 || (args.length === 2 && ehNomeDeBranch(args[1]))
}

function conferirFetch(args, trecho) {
  if (!ehOrigemEBranch(args)) {
    throw new Recusa(trecho, 'git fetch só na forma git fetch [origin [<branch>]] (D3)')
  }
}

// Q13 (a): só `git pull --ff-only`, sem nada depois.
function conferirPull(args, trecho) {
  if (args.length !== 1 || args[0] !== '--ff-only') {
    throw new Recusa(trecho, 'git pull só na forma git pull --ff-only, sem argumento (Q13)')
  }
}

/*
 * O caminho de `git restore` é de arquivo: sem `:` (`:/` e as outras formas mágicas), sem
 * curinga (`*`, `?`, `[`, `]`), sem `.`, `..` nem parte vazia, sem começar com `/`, e a
 * última parte com extensão (um ponto depois do primeiro caractere, e não no fim): o
 * arquivo sem extensão é recusado. "Arquivo do escopo" (acordo, seção 3) fica por instrução
 * e pelas leituras.
 */
function ehCaminhoDeArquivo(caminho) {
  if (/^[-/]/.test(caminho) || /[:*?[\]]/.test(caminho)) return false
  const partes = caminho.split('/')
  if (partes.some((p) => p === '' || p === '.' || p === '..')) return false
  const ultima = partes[partes.length - 1]
  return ultima.indexOf('.', 1) !== -1 && !ultima.endsWith('.')
}

/*
 * A PASTA NO DISCO (correção depois do revisor, segunda rodada): a pasta com ponto no nome
 * passa pela regra de texto, então o caminho, resolvido contra a raiz do repositório, é
 * conferido no disco. Pasta que existe é recusada; o que não existe (o arquivo apagado que
 * se quer recuperar) segue pela regra de texto; qualquer outro erro de leitura é recusa.
 * Limite: a pasta já apagada do disco, com ponto no nome, ainda passa pela regra de texto.
 */
function recusarPastaNoDisco(caminho, raizDoRepositorio, trecho) {
  if (typeof raizDoRepositorio !== 'string' || raizDoRepositorio === '') {
    throw new Recusa(trecho, 'git restore sem a raiz do repositório para ler o disco (D3)')
  }
  let ehPasta = false
  try {
    ehPasta = statSync(path.resolve(raizDoRepositorio, caminho)).isDirectory()
  } catch (erro) {
    if (erro?.code !== 'ENOENT') {
      throw new Recusa(trecho, `"${caminho}" ilegível no disco, e na dúvida recusa (D3)`)
    }
  }
  if (ehPasta) {
    throw new Recusa(trecho, `"${caminho}" é pasta no disco; git restore só de arquivo (D3)`)
  }
}

function conferirRestore(args, trecho, branchAtual, raizDoRepositorio) {
  const resto = args[0] === '--staged' ? args.slice(1) : args
  if (resto[0] !== '--' || resto.length < 2) {
    throw new Recusa(trecho, 'git restore só na forma git restore [--staged] -- <arquivo>… (D3)')
  }
  const estranho = resto.slice(1).find((c) => !ehCaminhoDeArquivo(c))
  if (estranho !== undefined) {
    throw new Recusa(
      trecho,
      `"${estranho}" não é caminho de arquivo: ".", ":/", pasta, curinga e caminho sem ` +
        'extensão são recusados (D3)'
    )
  }
  for (const caminho of resto.slice(1)) recusarPastaNoDisco(caminho, raizDoRepositorio, trecho)
}

function conferirApagarBranch(args, trecho) {
  if (args.length !== 2 || args[0] !== '-d' || !ehNomeDeBranch(args[1])) {
    throw new Recusa(trecho, 'git branch só lista, ou apaga com git branch -d <branch> (D3)')
  }
  if (ehBranchProtegida(args[1])) {
    throw new Recusa(trecho, 'main e release/… não se apagam (D3)')
  }
}

const FORMA_DO_MERGE = ['--no-ff', '--no-edit', 'main']

function conferirMerge(args, trecho, branchAtual) {
  if (args.length !== FORMA_DO_MERGE.length || args.some((a, i) => a !== FORMA_DO_MERGE[i])) {
    throw new Recusa(trecho, 'git merge só na forma git merge --no-ff --no-edit main (Q2 (a))')
  }
  exigirBranchAtual(branchAtual, trecho)
  if (branchAtual !== BRANCH_DA_HOMOLOGACAO) {
    throw new Recusa(
      trecho,
      `git merge só com a ${BRANCH_DA_HOMOLOGACAO} como branch atual (Q2 (a))`
    )
  }
}

/*
 * O ENVIO (D5, Q1 (a), Q2 (a), Q8 (a)): só `git push [-u|--set-upstream] origin <branch>`,
 * com `<branch>` igual, letra por letra, à branch atual. Força, apagamento (`--delete`,
 * `-d`, `:x`), `+`, `HEAD`, `HEAD:main`, espelho, etiquetas, outro remoto ou endereço e
 * toda outra opção ficam fora da forma.
 */
function conferirPush(args, trecho, branchAtual) {
  const resto = args[0] === '-u' || args[0] === '--set-upstream' ? args.slice(1) : args
  if (resto.length !== 2 || resto[0] !== 'origin') {
    throw new Recusa(
      trecho,
      'git push só na forma git push [-u|--set-upstream] origin <branch atual> (D5)'
    )
  }
  exigirBranchAtual(branchAtual, trecho)
  if (resto[1] !== branchAtual) {
    throw new Recusa(
      trecho,
      `o envio só vai da branch atual, "${branchAtual}", letra por letra (Q1 (a))`
    )
  }
  if (ehBranchProtegida(branchAtual) && branchAtual !== BRANCH_DA_HOMOLOGACAO) {
    throw new Recusa(trecho, 'o envio direto à main ou a uma release/… é recusado (D5)')
  }
}

const FORMAS_DE_ESCRITA_DO_GIT = new Map([
  ['switch', conferirSwitch],
  ['checkout', conferirCheckout],
  ['add', conferirAdd],
  ['commit', conferirCommit],
  ['fetch', conferirFetch],
  ['pull', conferirPull],
  ['restore', conferirRestore],
  ['merge', conferirMerge],
  ['push', conferirPush],
])

// A cabeça do pedido é a branch atual, que não pode ser main nem release/… (D6).
function exigirCabecaDaChange(branchAtual, trecho) {
  exigirBranchAtual(branchAtual, trecho)
  if (ehBranchProtegida(branchAtual)) {
    throw new Recusa(trecho, 'a branch atual é main ou release/…, e não é cabeça de pedido (D6)')
  }
}

const OPCOES_DO_PR_CREATE = ['--base', '--title', '--body-file']

function conferirPrCreate(args, trecho, branchAtual) {
  const forma = 'gh pr create só com --base main, --title e --body-file, uma vez cada (D6)'
  const valores = new Map()
  for (let i = 0; i < args.length; i++) {
    const igual = args[i].startsWith('--') ? args[i].indexOf('=') : -1
    const nome = igual === -1 ? args[i] : args[i].slice(0, igual)
    if (!OPCOES_DO_PR_CREATE.includes(nome) || valores.has(nome)) throw new Recusa(trecho, forma)
    if (igual === -1 && i + 1 >= args.length) throw new Recusa(trecho, forma)
    const valor = igual === -1 ? args[++i] : args[i].slice(igual + 1)
    if (valor === '' || valor.startsWith('-')) throw new Recusa(trecho, forma)
    valores.set(nome, valor)
  }
  if (valores.size !== OPCOES_DO_PR_CREATE.length || valores.get('--base') !== 'main') {
    throw new Recusa(trecho, forma)
  }
  exigirArquivoDaPasta(valores.get('--body-file'), trecho)
  exigirCabecaDaChange(branchAtual, trecho)
}

/*
 * O MERGE PRESO AO SHA APROVADO (change limpeza-do-ci-e-processo-2, D1): quatro palavras
 * depois de `gh pr merge`, nesta ordem, todas obrigatórias, com o sha completo. Se o topo do
 * pedido for outro, quem recusa é o GitHub. A barreira não sabe se o sha é o aprovado no
 * Portão 2: isso o líder técnico confere antes, pelo `gh pr view`.
 */
const FORMA_DO_PR_MERGE = ['--merge', '--delete-branch', '--match-head-commit']
const SHA_COMPLETO = /^[0-9a-f]{40}$/

function conferirPrMerge(args, trecho, branchAtual) {
  if (
    args.length !== FORMA_DO_PR_MERGE.length + 1 ||
    FORMA_DO_PR_MERGE.some((opcao, i) => args[i] !== opcao) ||
    !SHA_COMPLETO.test(args[FORMA_DO_PR_MERGE.length])
  ) {
    throw new Recusa(
      trecho,
      'gh pr merge só na forma gh pr merge --merge --delete-branch --match-head-commit <sha>, ' +
        'nesta ordem, sem número, com o sha de 40 caracteres hexadecimais minúsculos (D1)'
    )
  }
  exigirCabecaDaChange(branchAtual, trecho)
}

/*
 * A1 do guardião: na escrita, só a palavra logo depois de `--title` (sem aspas), no
 * `gh pr create`, vem entre aspas. As palavras 0 a 2 são `gh pr create`.
 */
function recusarAspasForaDoTitulo(palavras, trecho, ehPrCreate) {
  palavras.forEach((palavra, i) => {
    const anterior = palavras[i - 1]
    const ehTitulo = ehPrCreate && i > 3 && !anterior.entreAspas && anterior.valor === '--title'
    if (palavra.entreAspas && !ehTitulo) {
      throw new Recusa(
        trecho,
        'na escrita, só o valor do --title do gh pr create vem entre aspas (A1)'
      )
    }
  })
}

/*
 * Decide a escrita simples do líder técnico. Devolve `true` quando o comando é uma escrita
 * na forma; `false` quando não é escrita simples (vai para a análise de leitura, que
 * recusa toda escrita). Lança Recusa quando é escrita simples fora da forma, ou fora da
 * pasta do repositório (`naRaiz` falso). `raizDoRepositorio` vai às formas que leem o disco
 * (só o `git restore`).
 */
function decidirEscritaSimples(comando, branchAtual, naRaiz, raizDoRepositorio) {
  const palavras = palavrasDoComandoSimples(comando)
  if (palavras === null || palavras.length < 2 || palavras[0].entreAspas) return false
  const [nome, operacao, ...resto] = palavras.map((p) => p.valor)
  if (nome === 'git') {
    const listaBranch =
      operacao === 'branch' && resto.every((a) => OPCOES_DE_LISTAR_BRANCH.includes(a))
    const conferir =
      operacao === 'branch' ? conferirApagarBranch : FORMAS_DE_ESCRITA_DO_GIT.get(operacao)
    if (listaBranch || conferir === undefined) return false
    exigirPastaDoRepositorio(naRaiz, comando)
    recusarAspasForaDoTitulo(palavras, comando, false)
    conferir(resto, comando, branchAtual, raizDoRepositorio)
    return true
  }
  if (nome === 'gh' && operacao === 'pr' && (resto[0] === 'create' || resto[0] === 'merge')) {
    const conferir = resto[0] === 'create' ? conferirPrCreate : conferirPrMerge
    exigirPastaDoRepositorio(naRaiz, comando)
    recusarAspasForaDoTitulo(palavras, comando, resto[0] === 'create')
    conferir(resto.slice(1), comando, branchAtual)
    return true
  }
  return false
}

/*
 * A função de decisão. Devolve { permitido: true } ou
 * { permitido: false, tipo, trecho, motivo, ehSubagente }, com tipo 'configuracao' ou 'git'.
 * `opcoes.cwd` é a pasta em que o comando roda, da entrada do Claude Code; `branchAtual`, a
 * branch lida pelo gancho (texto, ou `null`); `ehSubagente`, só `false` escrito dá ao
 * comando as formas do líder técnico; `raizDoRepositorio`, a raiz achada pelo gancho, que
 * a escrita exige igual ao `cwd`. Nunca lança.
 */
export function decidir(comando, opcoes = {}) {
  const ehSubagente = opcoes?.ehSubagente !== false
  if (typeof comando !== 'string') {
    return {
      permitido: false,
      tipo: 'git',
      trecho: '(sem comando)',
      motivo: 'campo tool_input.command ausente',
      ehSubagente,
    }
  }
  try {
    const cwd = typeof opcoes?.cwd === 'string' ? opcoes.cwd : ''
    if (citaAConfiguracao(comando) || PASTA_ATUAL_NA_CONFIGURACAO.test(cwd)) {
      return { permitido: false, tipo: 'configuracao', trecho: comando, motivo: 'configuração' }
    }
    const branchAtual = ehNomeDeBranch(opcoes?.branchAtual) ? opcoes.branchAtual : null
    const naRaiz = estaNaRaizDoRepositorio(opcoes?.cwd, opcoes?.raizDoRepositorio)
    const raiz = opcoes?.raizDoRepositorio
    if (!ehSubagente && decidirEscritaSimples(comando, branchAtual, naRaiz, raiz)) {
      return { permitido: true }
    }
    const temVariavelDoGh =
      !ehSubagente && [comando, ...formasNormalizadas(comando)].some((t) => VARIAVEL_DO_GH.test(t))
    analisar(comando, 0, { analises: 0, ehSubagente, temVariavelDoGh })
    return { permitido: true }
  } catch (erro) {
    if (erro instanceof Recusa) {
      return {
        permitido: false,
        tipo: 'git',
        trecho: erro.trecho,
        motivo: erro.motivo,
        ehSubagente,
      }
    }
    return {
      permitido: false,
      tipo: 'git',
      trecho: comando,
      motivo: `erro na análise: ${erro?.message}`,
      ehSubagente,
    }
  }
}

export const MENSAGEM_DA_CONFIGURACAO =
  'Recusado pela barreira: o comando cita a configuração do Claude Code ' +
  '(.claude/settings ou .claude/ganchos). Mudar esses arquivos é passo do Gabriel.\n'

export function mensagemDeRecusa({ tipo, trecho, motivo, ehSubagente }) {
  if (tipo === 'configuracao') return MENSAGEM_DA_CONFIGURACAO
  if (ehSubagente !== false) {
    return (
      `Recusado pela barreira do Git: "${trecho}" não está na lista de leitura. ` +
      'A escrita no Git e todo gh são só do líder técnico: subagente só lê ' +
      '(acordo de autonomia, seção 3; CLAUDE.md, "Regras de Git").\n' +
      `Motivo: ${motivo}.\n`
    )
  }
  return (
    `Recusado pela barreira do Git: "${trecho}" não está nas formas liberadas. ` +
    'O líder técnico escreve no Git e no gh só pelas formas fechadas da seção 3 do acordo ' +
    'de autonomia, cada escrita como comando simples e sozinho (CLAUDE.md, "Regras de Git").\n' +
    `Motivo: ${motivo}.\n`
  )
}
