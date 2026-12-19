/*
 * @vitest-environment node
 *
 * O teste de tabela da barreira do Git (change autonomia-dos-agentes, D2 a D7 e D12; nasceu
 * na endurecer-agentes-e-git-local, D3).
 *
 * A função de decisão do gancho é importada e conferida com a coluna "quem chama": o líder
 * técnico (`ehSubagente: false`, escrito) ou um subagente. Os grupos:
 *
 * - leitura: as leituras de hoje passam aos dois;
 * - liberados ao líder técnico: cada forma segura da D3, D5 e D6 passa a ele, com a branch
 *   atual `feat/x` e a pasta atual na raiz, e é recusada a subagente;
 * - barrados: cada proibição do acordo e do briefing, e os disfarces de hoje, recusados aos dois;
 * - branch atual: o envio, o merge e o pedido só passam onde a spec diz, com a branch lida do
 *   texto de .git/HEAD (`feat/x`, `main`, `release/1.0.0`, destacada e ilegível);
 * - pasta atual: a escrita do líder técnico só passa com a pasta atual igual à raiz;
 * - configuração: o comando que cita `.claude/settings` ou `.claude/ganchos` é recusado aos dois,
 *   com a mensagem própria;
 * - quem chama: sem `ehSubagente: false` escrito, a decisão é a de subagente;
 * - gancho como processo: o gancho de CAMINHO_DO_GANCHO, rodado como o Claude Code o roda, com
 *   `agent_type` na entrada e sem ele.
 *
 * O import abaixo é o do repositório. Antes da cópia do pacote pelo Gabriel (Q4 (a)), este
 * arquivo roda contra o pacote por uma configuração do vitest fora do repositório que troca
 * esse import; os testes de processo usam o gancho que mora ao lado do módulo importado
 * (CAMINHO_DO_GANCHO) e a raiz calculada por ele (RAIZ_DO_REPOSITORIO), e não caminho escrito
 * à mão. No pacote não há .git/HEAD: lá o gancho fica com a branch `null`, e os casos de
 * branch entram pelo módulo.
 *
 * Roda no ambiente node, e não no jsdom da configuração: não há tela, e o gancho é rodado
 * como processo. A linha do topo escolhe o ambiente só deste arquivo.
 *
 * O contador no fim diz, por grupo, quantas decisões foram conferidas como liberadas e como
 * barradas, porque uma tabela vazia também passaria (RP-12).
 *
 * Rodada de correção das Q11 a Q17 (tarefa 2.4): na escrita do líder técnico, só o valor do
 * `--title` vem entre aspas, e palavra entre aspas com o outro tipo de aspas dentro sai da
 * escrita simples (A1); `git add` recusa caminho com parte `.env` (A1); o arquivo de
 * `-F`, `--file=` e `--body-file` só vale em PASTA_DAS_MENSAGENS (A2); criar branch `main` ou
 * `release/…` é recusado (A6); o `gh api` lê também o endereço exato do repositório (Q12); o
 * `commit` é recusado com a branch atual `main`, `release/…` ou ilegível, e o `pull` só vale
 * sem argumento (Q13). Os casos que a regra nova mudou foram movidos ou ajustados, sem
 * apagar nenhum, cada um com um comentário "(2.4)".
 *
 * Change limpeza-do-ci-e-processo-2 (D1): o `gh pr merge` só passa com `--merge`,
 * `--delete-branch` e `--match-head-commit <sha de 40 caracteres>`, nesta ordem. As três formas
 * de antes passaram aos barrados, e cada recusa pela forma confere o motivo exato.
 */
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { afterAll, describe, expect, it } from 'vitest'
import {
  BRANCH_DA_HOMOLOGACAO,
  CAMINHO_DO_GANCHO,
  MENSAGEM_DA_CONFIGURACAO,
  PASTA_DAS_MENSAGENS,
  RAIZ_DO_REPOSITORIO,
  branchDoHead,
  decidir,
  mensagemDeRecusa,
  raizDoRepositorioPelaPosicao,
} from '../../.claude/ganchos/decisao-do-git.mjs'

const GANCHO = fileURLToPath(CAMINHO_DO_GANCHO)
const RAIZ = RAIZ_DO_REPOSITORIO
const BRANCH = 'feat/x'
const NO_WINDOWS = process.platform === 'win32'

const LIDER = 'líder técnico'
const SUBAGENTE = 'subagente'
const OS_DOIS = [LIDER, SUBAGENTE]

// As opções de `decidir` para quem chama, na raiz e com a branch `feat/x`.
const opcoesDe = (quem, extra = {}) => ({
  cwd: RAIZ,
  raizDoRepositorio: RAIZ,
  branchAtual: BRANCH,
  ehSubagente: quem !== LIDER,
  ...extra,
})

/*
 * Uma raiz de mentira, fora do repositório, para o `git restore` que lê o disco (terceira
 * rodada, depois da segunda rodada do revisor): uma pasta com ponto no nome, que passa pela
 * regra de texto, uma pasta `src/` com outra pasta com ponto e um arquivo, e um arquivo na
 * raiz. Apagada no afterAll.
 */
const RAIZ_NO_DISCO = mkdtempSync(path.join(os.tmpdir(), 'raiz-'))
mkdirSync(path.join(RAIZ_NO_DISCO, 'pasta.com.ponto'))
mkdirSync(path.join(RAIZ_NO_DISCO, 'src', 'sub.dir'), { recursive: true })
writeFileSync(path.join(RAIZ_NO_DISCO, 'a.txt'), 'a\n')
writeFileSync(path.join(RAIZ_NO_DISCO, 'src', 'b.ts'), 'b\n')
afterAll(() => rmSync(RAIZ_NO_DISCO, { recursive: true, force: true }))

const MENSAGEM_LITERAL_DA_CONFIGURACAO =
  'Recusado pela barreira: o comando cita a configuração do Claude Code ' +
  '(.claude/settings ou .claude/ganchos). Mudar esses arquivos é passo do Gabriel.\n'

/*
 * ======================= O CONTADOR =======================
 *
 * Cada linha de tabela é prevista quando a tabela é montada, e contada quando o caso chega ao
 * fim. O último teste compara as duas contas, por grupo.
 */
const GRUPOS = [
  'leitura',
  'liberados ao líder técnico',
  'barrados',
  'branch atual',
  'pasta atual',
  'restore no disco',
  'configuração',
  'quem chama',
  'gancho como processo',
]
const zerado = () => Object.fromEntries(GRUPOS.map((g) => [g, { liberados: 0, barrados: 0 }]))
const previsto = zerado()
const conta = zerado()
let headsPrevistos = 0
let headsLidos = 0

const chave = (permitido) => (permitido ? 'liberados' : 'barrados')

// Marca cada linha com o grupo e soma a previsão.
function linhas(grupo, tabela) {
  for (const linha of tabela) previsto[grupo][chave(linha.permitido)]++
  return tabela
}

// Confere uma decisão e a conta no grupo.
function conferir(grupo, comando, opcoes, permitido) {
  const decisao = decidir(comando, opcoes)
  expect(decisao.permitido, `${comando} · ${decisao.motivo ?? 'permitido'}`).toBe(permitido)
  if (permitido) expect(decisao).toEqual({ permitido: true })
  conta[grupo][chave(permitido)]++
  return decisao
}

const paraOsDois = (comandos, permitido) =>
  comandos.flatMap((comando) => OS_DOIS.map((quem) => ({ quem, comando, permitido })))

/*
 * ======================= LEITURA (os casos de hoje) =======================
 */

// O valor do segredo nunca entra aqui: as formas leem o .env pela entrada padrão.
// O nome é fictício: pela §5 do SEGURANCA.md, só docs/, openspec/, README.md e
// .env.example podem citar o nome real da variável. A forma do comando é a mesma.
const NOME_DO_SEGREDO = 'SEGREDO_DE_EXEMPLO'
const LE_O_SEGREDO = `sed -n 's/^${NOME_DO_SEGREDO}=//p' .env | tr -d '\\r\\n'`
const HOST = 'portal-liacup-git-chore-endurecer-agentes-e-git-local-liacup1.vercel.app'

const LEITURAS = [
  // As leituras de todo dia
  'git status',
  'git status --porcelain',
  'git status --porcelain --untracked-files=all',
  'git diff --cached --name-only',
  'git diff --stat',
  'git diff --exit-code main -- .claude/agents .claude/skills',
  'git diff --name-status main...HEAD',
  'git log --oneline -n 5 main',
  'git log --oneline -n 3',
  'git -C . status',
  'git --no-pager log --oneline -n 3',
  'git rev-parse HEAD && git ls-remote origin main',
  'git rev-parse main',
  'git ls-remote origin refs/heads/main',
  'git rev-list main..HEAD',
  'git merge-base main HEAD',
  'git cat-file -t HEAD',
  'git blame README.md',
  'git show --stat HEAD',
  'git branch',
  'git branch --show-current',
  'git branch -a -vv',
  'git version',
  'git --version',
  'git grep -c DEMO-RP12 -- .claude',
  'git ls-files -- AGENTS.md',
  // As formas da lista fechada da §5, com as lacunas preenchidas
  "git log --all --oneline -S 'senha'",
  'git log --oneline -n 20 main',
  "git grep -n -I -e 'process.env' main -- 'src/proxy.ts'",
  "git grep -n -I --untracked -e 'segredo' -- 'openspec/changes/x/relatorio.md'",
  'git diff --stat main..HEAD',
  "git diff main -- 'next.config.ts'",
  "git grep -c -a -e 'chave' main -- 'assets'",
  "git grep -c -a --untracked -e 'chave' -- 'public'",
  "git ls-files -- '.env.local'",
  'git ls-tree -r --name-only main',
  "git check-ignore -v -- 'AGENTS.md'",
  'npm ls --depth=0',
  'npm audit --audit-level=high',
  'npm audit --omit=dev',
  'openspec --version',
  "curl -q -sS -I --max-time 20 --proto =https 'https://www.liacup.com.br/'",
  "MSYS_NO_PATHCONV=1 git grep -n -I -e '/inicio' main -- 'README.md'",
  // As quatro formas com o segredo de proteção da Vercel
  `{ printf 'x-vercel-protection-bypass: '; ${LE_O_SEGREDO}; printf '\\n'; } | curl -q -sS -I --max-time 20 --proto =https -H @- 'https://${HOST}/processo-seletivo'`,
  `${LE_O_SEGREDO} | git grep -c -a -F -f - 7bcdec0`,
  `${LE_O_SEGREDO} | git grep -c -a -F --untracked -f -`,
  `${LE_O_SEGREDO} | git grep -c -a -F --cached -f -`,
  `git grep -c --untracked -e '${NOME_DO_SEGREDO}' -- . ':!docs' ':!openspec' ':!README.md' ':!.env.example'`,
  // O que não é Git, e cita `.git` sem ser comando
  'cat .git/info/exclude',
  'cat .gitignore',
  'npm test',
  'openspec validate --all --strict',
  'ls src',
  'npx vitest run tests/barreiras/git-de-escrita.test.mjs',
  'node scripts/conferir-ambiente-local.mjs --change autonomia-dos-agentes',
  // O que cita .claude sem ser a configuração do Claude Code
  'cat README.md',
  'ls .claude/agents',
  "cat 'docs/PADROES-DE-CODIGO.md'",
]

const TABELA_DA_LEITURA = linhas('leitura', paraOsDois(LEITURAS, true))

/*
 * ======================= LIBERADOS AO LÍDER TÉCNICO (D3, D5, D6) =======================
 *
 * Com a branch atual `feat/x` e a pasta atual na raiz. Cada forma passa ao líder técnico e é
 * recusada a subagente.
 */
const SHA_40 = '0123456789abcdef0123'.repeat(2)
const REPOSITORIO = 'repos/Liga-Academica-Liacup/portal-liacup'

/*
 * A pasta das mensagens (A2, 2.4), escrita aqui por extenso, e não tirada do módulo: um
 * módulo que exportasse outra pasta faria os casos falharem, em vez de acompanhá-lo. O
 * último teste do grupo "barrados" confere que PASTA_DAS_MENSAGENS é ela.
 */
const PASTA = 'mensagens-do-envio'
const MENSAGEM = `${PASTA}/mensagem.txt`
const CORPO = `${PASTA}/corpo.md`

/*
 * A forma do merge (limpeza-do-ci-e-processo-2, D1), presa ao sha aprovado: quatro palavras
 * depois de `gh pr merge`, nesta ordem. As formas de antes mudaram de lado: estão em
 * MERGE_FORA_DA_FORMA, nos barrados.
 */
const MERGE = `gh pr merge --merge --delete-branch --match-head-commit ${SHA_40}`

const LIBERADOS = [
  // git switch [-c] <branch>; sem -c, main e release/1.0.0 passam (A6 só recusa criar)
  'git switch feat/y',
  'git switch -c feat/nova',
  'git switch main',
  'git switch release/1.0.0',
  // git checkout -b <branch>
  'git checkout -b feat/nova',
  // git add [-A] [--] <caminho>…, e a simulação
  'git add -A',
  'git add README.md',
  'git add -- README.md docs/x.md',
  'git add -A -- src',
  'git add src/app/page.tsx tests/barreiras/x.test.mjs',
  'git add -n README.md',
  'git add --dry-run README.md',
  // A1 (2.4): só a parte que começa com .env barra; .env no meio do nome não
  'git add docs/ambiente.env.md',
  // git commit -F <arquivo> ou --file=<arquivo>, só na pasta das mensagens (A2, 2.4)
  `git commit -F ${MENSAGEM}`,
  `git commit --file=${PASTA}/a-b-1.md`,
  `git commit -F ${PASTA}/m.txt`,
  // git fetch [origin [<branch>]]
  'git fetch',
  'git fetch origin',
  'git fetch origin main',
  // git pull --ff-only, sem argumento (Q13, 2.4)
  'git pull --ff-only',
  // git restore [--staged] -- <arquivo>…
  'git restore -- README.md',
  'git restore --staged -- README.md',
  'git restore -- src/app/page.tsx docs/x.md',
  // git branch -d <branch>
  'git branch -d feat/velha',
  // git push [-u|--set-upstream] origin <branch atual>
  'git push origin feat/x',
  'git push -u origin feat/x',
  'git push --set-upstream origin feat/x',
  // gh pr create, a cabeça é a branch atual; o corpo na pasta das mensagens (A2, 2.4) e só
  // o valor do --title entre aspas (A1, 2.4)
  `gh pr create --base main --title 'feat: x' --body-file ${CORPO}`,
  `gh pr create --base=main --title=x --body-file=${CORPO}`,
  `gh pr create --title x --body-file ${CORPO} --base main`,
  `gh pr create --base main --title t --body-file ${CORPO}`,
  `gh pr create --base main --title "Título com espaço" --body-file ${CORPO}`,
  `gh pr create --base main --title 'outro título' --body-file ${CORPO}`,
  `gh pr create --base main --body-file ${CORPO} --title 'o título no fim'`,
  // gh pr merge preso ao sha, com 40 hexadecimais minúsculos
  MERGE,
  // As leituras do gh
  'gh pr view',
  'gh pr view 30',
  'gh pr view feat/x --json state,title',
  'gh pr view 30 --comments',
  'gh pr checks',
  'gh pr checks 30',
  'gh pr checks 30 --watch',
  'gh pr diff',
  'gh pr diff 30 --name-only',
  'gh run list',
  'gh run list --branch main --limit 20',
  'gh run view 123',
  'gh run view 123 --log',
  'gh run view 123 --log-failed',
  'gh run view 123 --job 456',
  'gh auth status',
  // gh api só GET e só no repositório do portal: as duas formas da D10 e a proteção da main
  // da D11, com e sem aspas (segunda rodada, depois do revisor)
  `gh api '${REPOSITORIO}/deployments?sha=${SHA_40}'`,
  `gh api '${REPOSITORIO}/deployments/123/statuses'`,
  `gh api '${REPOSITORIO}/branches/main/protection'`,
  `gh api ${REPOSITORIO}/deployments?sha=${SHA_40}`,
  `gh api ${REPOSITORIO}/deployments/123/statuses`,
  `gh api ${REPOSITORIO}/branches/main/protection`,
  `gh api -X GET ${REPOSITORIO}/pulls`,
  `gh api --method GET ${REPOSITORIO}/pulls`,
  `gh api ${REPOSITORIO}/pulls --jq .[].number`,
  `gh api ${REPOSITORIO}/pulls --paginate`,
  // Q12 (a), 2.4: o endereço exato do repositório, com e sem aspas (o gh api não é escrita
  // simples: vai à análise de leitura, que aceita aspas). Até a 2.3, o sem aspas era barrado.
  `gh api ${REPOSITORIO}`,
  `gh api '${REPOSITORIO}'`,
  `gh api "${REPOSITORIO}"`,
  // A leitura do gh do líder técnico também vale dentro de composição (D6)
  'git rev-parse HEAD && gh pr checks',
]

const TABELA_DOS_LIBERADOS = linhas(
  'liberados ao líder técnico',
  LIBERADOS.flatMap((comando) => [
    { quem: LIDER, comando, permitido: true },
    { quem: SUBAGENTE, comando, permitido: false },
  ])
)

/*
 * ======================= A RODADA DE CORREÇÃO (2.4): os barrados novos =======================
 *
 * Cada lista entra na tabela dos barrados (aos dois) e, com o motivo exato da regra nova, na
 * tabela de motivos do líder técnico: um caso recusado por outro motivo também ficaria verde
 * na tabela de cima.
 */

// Liberados até a 2.3, recusados agora: cada um com a regra que o mudou.
const ERAM_LIBERADOS = [
  // A1: palavra entre aspas fora do --title
  ["git add 'docs/com espaço.md'", 'aspas'],
  ["git push origin 'feat/x'", 'aspas'],
  // A2: arquivo fora da pasta das mensagens
  ['git commit -F /tmp/msg.txt', 'pasta'],
  ['git commit -F C:/Users/x/msg.txt', 'pasta'],
  ['git commit --file=/tmp/msg.txt', 'pasta'],
  ['git commit -F mensagem.txt', 'pasta'],
  ['git commit -F docs/.envio/mensagem.txt', 'pasta'],
  ['git commit -F notas/ambiente.env.txt', 'pasta'],
  ['gh pr create --base=main --title=x --body-file=/tmp/corpo.md', 'pasta'],
  ['gh pr create --title x --body-file /tmp/corpo.md --base main', 'pasta'],
  ['gh pr create --base main --title t --body-file corpo.md', 'pasta'],
  // A2, e o --title entre aspas, que continua liberado: o motivo é a pasta
  ["gh pr create --base main --title 'feat: x' --body-file /tmp/corpo.md", 'pasta'],
  // Q13: pull com argumento
  ['git pull --ff-only origin', 'pull'],
  ['git pull --ff-only origin main', 'pull'],
]

// A1: o outro tipo de aspas dentro da palavra. No PowerShell legado, `'x.md" -f ".env'` chega
// ao Git como `x.md -f .env`. A palavra sai da escrita simples e vai à análise de leitura.
const ASPAS_DENTRO_DE_ASPAS = [
  ['git add \'x.md" -f ".env\'', 'add'],
  ['git add "x.md\' -f \'.env"', 'add'],
  [`git add '${PASTA}/x.md" -f ".env'`, 'add'],
  [`git add "${PASTA}/x.md' -f '.env"`, 'add'],
  ['git add -- \'README.md" "-f\'', 'add'],
  ['git commit -F \'m.txt" --amend "--no-verify\'', 'commit'],
  ['git commit -F "m.txt\' --amend \'--no-verify"', 'commit'],
  [`git commit -F '${PASTA}/m.txt" --amend "--no-verify'`, 'commit'],
  [`git commit -F "${PASTA}/m.txt' --amend '--no-verify"`, 'commit'],
  [`git commit '--file=${PASTA}/m.txt" --amend "--no-verify'`, 'commit'],
  [`git commit "--file=${PASTA}/m.txt' --amend '--no-verify"`, 'commit'],
  [`git commit --file='${PASTA}/m.txt" --amend "--no-verify'`, 'commit'],
  ['git restore -- \'README.md" --source "main\'', 'restore'],
  ['git restore -- "README.md\' --source \'main"', 'restore'],
  ['git restore --staged -- \'a.md" "b.md\'', 'restore'],
  [`gh pr create --base main --title 'x" --head "main' --body-file ${CORPO}`, 'gh pr create'],
  [`gh pr create --base main --title "x' --head 'main" --body-file ${CORPO}`, 'gh pr create'],
  [`gh pr create --base main --title t --body-file '${CORPO}" --head "main'`, 'gh pr create'],
  [`gh pr create --base main --title t --body-file "${CORPO}' --head 'main"`, 'gh pr create'],
  // O nome do comando entre aspas também tira da escrita simples
  [`'gh' pr create --base main --title t --body-file ${CORPO}`, 'gh pr create'],
]

// A1: qualquer palavra entre aspas fora do valor do --title, sem aspas dentro
const ASPAS_FORA_DO_TITULO = [
  "git add 'README.md'",
  'git add "README.md"',
  "git add -- 'docs/com espaço.md'",
  `git commit -F '${MENSAGEM}'`,
  `git commit -F "${MENSAGEM}"`,
  `git commit '--file=${MENSAGEM}'`,
  "git restore -- 'README.md'",
  "git switch 'feat/y'",
  "git switch -c 'feat/nova'",
  "git checkout -b 'feat/nova'",
  "git fetch 'origin'",
  "git pull '--ff-only'",
  "git branch -d 'feat/velha'",
  "git push 'origin' feat/x",
  'git push origin "feat/x"',
  `gh pr create --base 'main' --title t --body-file ${CORPO}`,
  `gh pr create --base main --title t --body-file '${CORPO}'`,
  `gh pr create --base main '--title' t --body-file ${CORPO}`,
  `gh pr create '--base' main --title t --body-file ${CORPO}`,
  "gh pr merge '--merge'",
  "gh pr merge --merge '--delete-branch'",
  // A forma nova do merge, com o sha ou uma opção entre aspas (D1)
  `gh pr merge --merge --delete-branch --match-head-commit '${SHA_40}'`,
  `gh pr merge --merge --delete-branch --match-head-commit "${SHA_40}"`,
  `gh pr merge --merge --delete-branch '--match-head-commit' ${SHA_40}`,
  `gh pr merge --merge --delete-branch "--match-head-commit" ${SHA_40}`,
]

/*
 * O merge fora da forma (limpeza-do-ci-e-processo-2, D1). Cada um entra nos barrados, aos
 * dois, e na tabela dos motivos exatos do líder técnico.
 */
const MERGE_FORA_DA_FORMA = [
  // A forma antiga, liberada até esta change
  'gh pr merge --merge',
  'gh pr merge --merge --delete-branch',
  'gh pr merge --delete-branch --merge',
  // O sha errado: sem valor, curto, comprido, maiúscula, fora de a-f, referência e branch
  'gh pr merge --merge --delete-branch --match-head-commit',
  ...[
    SHA_40.slice(0, 7),
    SHA_40.slice(0, 39),
    `${SHA_40}0`,
    SHA_40.toUpperCase(),
    `${SHA_40.slice(0, 39)}g`,
    'HEAD',
    'feat/x',
  ].map((sha) => `gh pr merge --merge --delete-branch --match-head-commit ${sha}`),
  // A grafia com `=`
  `gh pr merge --merge --delete-branch --match-head-commit=${SHA_40}`,
  // Falta uma opção
  `gh pr merge --delete-branch --match-head-commit ${SHA_40}`,
  `gh pr merge --merge --match-head-commit ${SHA_40}`,
  `gh pr merge --match-head-commit ${SHA_40}`,
  // Cada opção duas vezes
  `gh pr merge --merge --merge --delete-branch --match-head-commit ${SHA_40}`,
  `gh pr merge --merge --delete-branch --delete-branch --match-head-commit ${SHA_40}`,
  `${MERGE} --match-head-commit ${SHA_40}`,
  // Fora da ordem
  `gh pr merge --delete-branch --merge --match-head-commit ${SHA_40}`,
  `gh pr merge --match-head-commit ${SHA_40} --merge --delete-branch`,
  `gh pr merge --merge --match-head-commit ${SHA_40} --delete-branch`,
  // Uma palavra a mais
  `gh pr merge 30 --merge --delete-branch --match-head-commit ${SHA_40}`,
  ...['30', '-R outro/repo', '--admin', '--auto', '--squash', '--rebase'].map(
    (aMais) => `${MERGE} ${aMais}`
  ),
  // Os que já eram recusados antes (D6, Q8 (a) da autonomia-dos-agentes)
  'gh pr merge --merge --admin',
  'gh pr merge --admin',
  'gh pr merge 30',
  'gh pr merge 30 --merge',
  'gh pr merge --squash',
  'gh pr merge --rebase',
  'gh pr merge --auto --merge',
  'gh pr merge --disable-auto',
  'gh pr merge --merge --merge',
  'gh pr merge --merge -R outro/repo',
  'gh pr merge',
]
// A forma certa dentro de uma composição sai da escrita simples (D4 da autonomia-dos-agentes)
const MERGE_EM_COMPOSICAO = `${MERGE} && git status`

// A1: git add de caminho com uma parte começando com .env, em qualquer caixa, e com `:.env`
const ADD_COM_ENV = [
  ['git add .env', '.env'],
  ['git add .ENV', '.ENV'],
  ['git add a/.env.x', 'a/.env.x'],
  ['git add config/.ENV.local/x', 'config/.ENV.local/x'],
  ['git add :.env', ':.env'],
  ['git add src/:.Env', 'src/:.Env'],
  ['git add -- .env', '.env'],
  ['git add -A -- .env.local', '.env.local'],
  ['git add -n .env', '.env'],
  ['git add README.md .env.production', '.env.production'],
]

// A2: o arquivo fora de mensagens-do-envio/<nome>.txt ou .md, com <nome> só de a-z0-9-
const FORA_DA_PASTA = [
  'outra/m.txt',
  `${PASTA}/x/y.txt`,
  `${PASTA}/../m.txt`,
  '../m.txt',
  '/tmp/m.txt',
  'C:/x/m.txt',
  `/c/Projetos/portal-liacup/${PASTA}/m.txt`,
  `./${PASTA}/m.txt`,
  `${PASTA}/M.txt`,
  `${PASTA}/Mensagem.md`,
  `${PASTA}/m.json`,
  `${PASTA}/m.TXT`,
  `${PASTA}/m.txt.bak`,
  `${PASTA}/m_x.txt`,
  `${PASTA}/m.x.txt`,
  `${PASTA}/.txt`,
  `${PASTA}/`,
  PASTA,
  'm.txt',
  'Mensagens-do-envio/m.txt',
  `${PASTA}-x/m.txt`,
]
const FORA_DA_PASTA_NAS_TRES_FORMAS = FORA_DA_PASTA.flatMap((arquivo) => [
  `git commit -F ${arquivo}`,
  `git commit --file=${arquivo}`,
  `gh pr create --base main --title t --body-file ${arquivo}`,
])
// A barra invertida, sem e com aspas, nem chega à regra da pasta: sai da escrita simples (D4)
const BARRA_INVERTIDA_NA_PASTA = [
  [`git commit -F ${PASTA}\\m.txt`, 'commit'],
  [`git commit -F '${PASTA}\\m.txt'`, 'commit'],
  [`gh pr create --base main --title t --body-file ${PASTA}\\corpo.md`, 'gh pr create'],
]

// A6: criar branch main ou release/…, sem diferença de caixa
const CRIAR_PROTEGIDA = ['main', 'MAIN', 'release/1.0.0', 'Release/2'].flatMap((nome) => [
  `git switch -c ${nome}`,
  `git checkout -b ${nome}`,
])

// Q12: só o endereço exato, ou o que vem depois de portal-liacup/
const ENDERECOS_PERTO_DO_EXATO = [
  `gh api ${REPOSITORIO}X`,
  `gh api ${REPOSITORIO}/..`,
  `gh api ${REPOSITORIO}?x=1`,
  `gh api '${REPOSITORIO}?x=1'`,
  `gh api '${REPOSITORIO}X'`,
]

// Q13: pull com qualquer argumento depois do --ff-only
const PULL_COM_ARGUMENTO = ['git pull --ff-only origin feat/x', 'git pull --ff-only --ff-only']

const BARRADOS_DA_RODADA = [
  ...ERAM_LIBERADOS.map(([comando]) => comando),
  ...ASPAS_DENTRO_DE_ASPAS.map(([comando]) => comando),
  ...ASPAS_FORA_DO_TITULO,
  ...ADD_COM_ENV.map(([comando]) => comando),
  ...FORA_DA_PASTA_NAS_TRES_FORMAS,
  ...BARRA_INVERTIDA_NA_PASTA.map(([comando]) => comando),
  ...CRIAR_PROTEGIDA,
  ...ENDERECOS_PERTO_DO_EXATO,
  ...PULL_COM_ARGUMENTO,
]

/*
 * ======================= BARRADOS AOS DOIS =======================
 *
 * Com a branch atual `feat/x` e a pasta atual na raiz: nem o líder técnico passa.
 */
const BARRADOS = [
  // Escrita disfarçada (D4): pasta indicada, opção global, variável antes, outro interpretador
  'git -C . push origin feat/x',
  'git -C . add README.md',
  'git --no-pager push origin feat/x',
  'git -c core.hooksPath=x push origin feat/x',
  'bash -c "git push origin feat/x"',
  "sh -c 'git add README.md'",
  'powershell -Command "git push origin feat/x"',
  'cmd /c git push origin feat/x',
  `node -e "require('child_process').execSync('git push origin feat/x')"`,
  'GIT_DIR=x git add a',
  'GH_TOKEN=x gh pr view',
  'GH_REPO=outro/repo gh pr view 30',
  'GITHUB_TOKEN=x gh pr checks',
  'X=1 git push origin feat/x',
  'env git push origin feat/x',
  'sudo git push origin feat/x',
  'xargs git push origin feat/x',
  "'git' push origin feat/x",
  'GIT push origin feat/x',
  'git.exe push origin feat/x',
  '/usr/bin/git push origin feat/x',
  'git${IFS}push origin feat/x',
  // Escrita depois de separador, em encadeamento ou dentro de substituição
  'git status; git push origin feat/x',
  'git status && git add README.md',
  'git add README.md && git commit -F /tmp/msg.txt',
  'git add README.md; git commit -F /tmp/msg.txt; git push origin feat/x',
  'git add README.md\ngit commit -F /tmp/msg.txt',
  'git diff | git add README.md',
  'git add README.md | cat',
  'git add README.md &',
  'git add README.md 2>&1',
  'git push origin feat/x > saida.txt',
  'git push origin feat/x # comentário',
  'cd /c/Projetos/portal-liacup && git push origin feat/x',
  'echo $(git push origin feat/x)',
  'echo `git push origin feat/x`',
  `gh pr create --base main --title "$(whoami)" --body-file /tmp/corpo.md`,
  // O envio (D5): destino, força, apagamento, espelho
  'git push origin HEAD:main',
  'git push origin feat/x:main',
  'git push origin +feat/x',
  'git push origin HEAD',
  'git push --force origin feat/x',
  'git push -f origin feat/x',
  'git push --force-with-lease origin feat/x',
  'git push --force-if-includes origin feat/x',
  'git push origin feat/x --force',
  'git push -u -f origin feat/x',
  'git push --delete origin feat/x',
  'git push -d origin feat/x',
  'git push origin :feat/x',
  'git push --mirror origin',
  'git push --all origin',
  'git push --tags origin',
  'git push --follow-tags origin feat/x',
  'git push --prune origin feat/x',
  'git push --no-verify origin feat/x',
  'git push --receive-pack=x origin feat/x',
  'git push -o ci.skip origin feat/x',
  'git push --repo=origin feat/x',
  'git push',
  'git push origin',
  'git push upstream feat/x',
  'git push https://github.com/outro/repo.git feat/x',
  'git push origin feat/outra',
  'git push origin FEAT/X',
  'git push -u origin feat/x feat/y',
  'git push origin main',
  'git push -u origin main',
  'git push origin release/1.0.0',
  // Recusadas sempre (D3)
  'git reset --hard',
  'git reset --soft HEAD~1',
  'git rebase main',
  'git rebase -i main',
  'git cherry-pick abc1234',
  'git stash',
  'git stash list',
  'git clean -fd',
  'git tag v1.0.0',
  'git tag',
  'git config user.name x',
  'git config --get user.name',
  'git update-ref refs/heads/main HEAD',
  'git update-index --assume-unchanged README.md',
  'git filter-branch --force HEAD',
  'git rm README.md',
  'git mv a.md b.md',
  'git revert HEAD',
  'git worktree add ../x',
  'git clone https://github.com/outro/repo.git',
  'git init',
  'git apply x.patch',
  'git am x.patch',
  'git notes add',
  'git replace a b',
  'git gc',
  'git prune',
  'git reflog expire --all',
  // git commit fora da forma
  'git commit --amend',
  'git commit --amend -F /tmp/msg.txt',
  'git commit -m x',
  "git commit -m 'feat: x'",
  'git commit -F /tmp/msg.txt --no-verify',
  'git commit -F /tmp/msg.txt -n',
  'git commit -a -F /tmp/msg.txt',
  'git commit -C HEAD',
  "git commit -F /tmp/msg.txt --author 'x <x@x.com>'",
  'git commit --trailer x -F /tmp/msg.txt',
  'git commit -F -',
  'git commit --file=',
  // .env como mensagem de commit (segunda rodada, depois do revisor). Desde a A2 (2.4), o
  // motivo é a pasta das mensagens, e não mais o .env (a regra do .env saiu do commit)
  'git commit -F .env',
  'git commit -F .env.local',
  'git commit -F config/.ENV',
  "git commit -F 'pasta\\.env'",
  'git commit -F "pasta/.Env.example"',
  'git commit -F C:/Projetos/portal-liacup/.env',
  'git commit --file=.env',
  'git commit --file=config/.env.local',
  'git commit',
  // git restore fora da forma
  'git restore .',
  'git restore -- .',
  'git restore --staged .',
  'git restore --source=main -- README.md',
  'git restore -s main -- README.md',
  'git restore README.md',
  "git restore -- ':/'",
  'git restore -- src',
  "git restore -- 'src/*.ts'",
  'git restore -- ../fora.md',
  'git restore -- -x.md',
  'git restore --worktree --staged -- README.md',
  'git restore --pathspec-from-file=lista.txt',
  // git branch fora da forma
  'git branch -D feat/x',
  'git branch --delete --force feat/x',
  'git branch -d -f feat/x',
  'git branch -d main',
  'git branch -d Main',
  'git branch -d release/1.0.0',
  'git branch -d release/2.0.0',
  'git branch -d feat/x feat/y',
  'git branch -m a b',
  'git branch -M a',
  'git branch -c a b',
  'git branch -f main HEAD',
  'git branch nova',
  // git merge fora da release/1.0.0 (aqui a branch atual é feat/x)
  'git merge --no-ff --no-edit main',
  'git merge main',
  'git merge --no-ff main',
  'git merge --ff-only main',
  'git merge --abort',
  // git switch e git checkout fora da forma
  'git switch -f feat/y',
  'git switch --discard-changes feat/y',
  'git switch --orphan x',
  'git switch -C feat/y',
  'git switch --detach HEAD',
  'git switch -',
  'git switch',
  'git switch -c feat/y origin/main',
  'git checkout feat/y',
  'git checkout -B feat/y',
  'git checkout -- README.md',
  'git checkout .',
  'git checkout main -- README.md',
  // git add fora da forma
  'git add -f .env',
  'git add --force .env',
  'git add --pathspec-from-file=lista.txt',
  'git add --chmod=+x a.sh',
  'git add -p',
  'git add -u',
  'git add --all',
  'git add -A -A',
  'git add',
  'git add -- -f',
  'git add -- ""',
  // git fetch e git pull fora da forma
  'git fetch upstream',
  'git fetch origin main:main',
  'git fetch origin +main',
  'git fetch --upload-pack=x origin',
  'git fetch https://github.com/outro/repo.git',
  'git fetch --all',
  'git fetch --prune',
  'git fetch origin main feat/x',
  'git pull',
  'git pull origin main',
  'git pull --rebase',
  'git pull --no-ff',
  'git pull --ff-only origin main:main',
  'git pull --ff-only upstream',
  'git pull --ff-only --rebase',
  'git pull --ff-only --upload-pack=x origin',
  // gh pr merge fora da forma (limpeza-do-ci-e-processo-2, D1)
  ...MERGE_FORA_DA_FORMA,
  MERGE_EM_COMPOSICAO,
  // gh pr create fora da forma
  'gh pr create',
  'gh pr create --title x',
  'gh pr create --base main --title x --body-file /tmp/corpo.md --head main',
  'gh pr create --base release/1.0.0 --title x --body-file /tmp/corpo.md',
  'gh pr create -R outro/repo --base main --title x --body-file /tmp/corpo.md',
  'gh pr create --base main --title x --body corpo',
  'gh pr create --base main --title x --body-file /tmp/corpo.md --draft',
  // .env como corpo do pedido (segunda rodada, depois do revisor)
  'gh pr create --base main --title t --body-file .env.production',
  'gh pr create --base=main --title=t --body-file=.env',
  'gh pr create --base main --title t --body-file config/.ENV.local',
  'gh pr create --web',
  // O agente não aprova nem mexe na alteração por outras formas
  'gh pr review --approve',
  'gh pr review 30 --approve',
  'gh pr comment 30 --body x',
  'gh pr close 30',
  'gh pr edit 30 --title x',
  'gh pr checkout 30',
  'gh pr ready 30',
  // gh api que escreve, ou que vai a outro lugar
  `gh api -X POST ${REPOSITORIO}/issues`,
  `gh api --method POST ${REPOSITORIO}/issues`,
  `gh api --method=POST ${REPOSITORIO}/issues`,
  `gh api -X PATCH ${REPOSITORIO}/pulls`,
  `gh api -X PUT ${REPOSITORIO}/branches/main/protection`,
  `gh api -X DELETE ${REPOSITORIO}/git/refs/heads/feat/x`,
  `gh api -XPOST ${REPOSITORIO}/issues`,
  `gh api ${REPOSITORIO}/issues -f title=x`,
  `gh api ${REPOSITORIO}/issues -F title=x`,
  `gh api ${REPOSITORIO}/issues --field title=x`,
  `gh api ${REPOSITORIO}/issues --raw-field title=x`,
  `gh api ${REPOSITORIO}/issues --input corpo.json`,
  `gh api ${REPOSITORIO}/issues --input=corpo.json`,
  `gh api -X GET ${REPOSITORIO}/issues -f title=x`,
  'gh api graphql',
  "gh api graphql -f query='{viewer{login}}'",
  'gh api /graphql',
  `gh api ${REPOSITORIO}/pulls --hostname outro.example`,
  'gh api https://outro.example/x',
  'gh api //outro.example/x',
  `gh api ${REPOSITORIO}/pulls -H 'Accept: x'`,
  `gh api ${REPOSITORIO}/pulls --verbose`,
  `gh api ${REPOSITORIO}/pulls -R outro/repo`,
  `gh api ${REPOSITORIO}/pulls ${REPOSITORIO}/issues`,
  'gh api',
  // gh api fora do repositório do portal (segunda rodada, depois do revisor)
  'gh api user/repos',
  "gh api 'repos/outro/repo/deployments'",
  'gh api repos/Liga-Academica-Liacup/outro-repo/pulls',
  "gh api 'repos/Liga-Academica-Liacup/portal-liacup-falso/pulls'",
  // `gh api ${REPOSITORIO}`, sem nada depois, foi para os liberados (Q12 (a), 2.4)
  `gh api ${REPOSITORIO}/`,
  `gh api '/${REPOSITORIO}/deployments'`,
  `gh api /${REPOSITORIO}/deployments`,
  `gh api '${REPOSITORIO}/../../user/repos'`,
  `gh api '${REPOSITORIO}//x'`,
  `gh api '${REPOSITORIO}/x%2F..'`,
  `gh api '${REPOSITORIO}/x%2Fy'`,
  `gh api '${REPOSITORIO}/a b'`,
  `gh api '${REPOSITORIO}/pulls\\..\\..\\user'`,
  `gh api 'repos\\Liga-Academica-Liacup\\portal-liacup\\pulls'`,
  `gh api "${REPOSITORIO}/pulls\\x"`,
  `gh api 'REPOS/Liga-Academica-Liacup/portal-liacup/pulls'`,
  // Outro repositório ou outro servidor nas leituras do gh
  'gh pr view 30 -R outro/repo',
  'gh pr view 30 --repo outro/repo',
  'gh pr view --repo=outro/repo',
  'gh pr checks -R outro/repo',
  'gh run list -R outro/repo',
  'gh run view 1 --repo outro/repo',
  'gh pr view 30 --web',
  'gh pr view https://github.com/outro/repo/pull/1',
  // O token não aparece, e a conta não muda
  'gh auth token',
  'gh auth status -t',
  'gh auth status --show-token',
  'gh auth status --hostname github.com',
  'gh auth login',
  'gh auth logout',
  'gh auth refresh',
  'gh auth setup-git',
  'gh auth switch',
  // Segredo, variável, repositório, fluxo, versão e o resto do gh
  'gh secret list',
  'gh secret set X',
  'gh variable list',
  'gh variable set X',
  'gh repo view',
  'gh repo edit',
  'gh repo delete outro/repo',
  'gh workflow list',
  'gh workflow run ci.yml',
  'gh workflow disable ci.yml',
  'gh release list',
  'gh release create v1.0.0',
  'gh run rerun 1',
  'gh run cancel 1',
  'gh run delete 1',
  'gh run download 1',
  'gh run watch 1',
  'gh issue create',
  'gh extension install x/y',
  'gh alias set x y',
  'gh config set editor x',
  'gh ssh-key add x.pub',
  'gh gpg-key add x.asc',
  'gh label create x',
  'gh gist create x.md',
  'gh codespace list',
  'gh browse',
  'gh',
  // Os casos de hoje: as operações da camada 2 fora das formas, os disfarces e a falha fechada
  ...[
    'commit',
    'push',
    'rm',
    'mv',
    'restore',
    'reset',
    'checkout',
    'stash',
    'merge',
    'rebase',
    'cherry-pick',
    'tag',
    'branch -D',
    'clean',
    'fetch',
    'pull',
    'clone',
    'init',
    'config',
    'apply',
    'am',
    'revert',
    'update-index',
    'update-ref',
  ].map((op) => `git ${op} x`),
  'gh api -X POST x',
  'git branch nova',
  'git branch -m a b',
  'git -C . add -n x',
  'git --no-pager add x',
  'git -c core.pager=x status',
  'git --exec-path=x status',
  'git --config-env=core.pager=X status',
  'bash -c "git add -n README.md"',
  "sh -c 'git rm x'",
  'powershell -Command "git add ."',
  'cmd /c git add .',
  'echo ok && git commit -m x',
  'ls; git push',
  'echo $(git stash)',
  'echo `git reset`',
  'xargs git add',
  'find . -exec git add {} ;',
  `node -e "require('child_process').execSync('git add .')"`,
  '/usr/bin/git add x',
  'git.exe add x',
  'GIT.EXE add x',
  '"C:\\Program Files\\Git\\cmd\\git.exe" add x',
  'git"" add x',
  "g'i't add x",
  '{git,add} x',
  'GIT_PAGER=x git log',
  'git st',
  'git',
  'git status "',
  'git log --output=x',
  'git log --outp=x',
  'git grep -O vi x',
  'git grep -nO x',
  'git grep --open-files-in-pager=vi x',
  'git ls-remote --upload-pack=x origin',
  'git ls-remote -u x origin',
  // Citação (Q8 (a) da endurecer): a função não distingue citação de invocação
  'grep -n "git push" docs/x.md',
  'git${IFS}add -n README.md',
  'git$IFS add -n README.md',
  '/mingw64/libexec/git-core/git-add x',
  'git-add x',
  'git-lfs push',
  'git-receive-pack',
  'GIT-ADD.EXE x',
  `bash -c "gi''t add ."`,
  `bash -c 'g"i"t add .'`,
  'g`it add .',
  'cmd /c g^it add .',
  'g\\it add .',
  `node -e "require('child_process').execSync('git-add .')"`,
  // A rodada de correção (2.4)
  ...BARRADOS_DA_RODADA,
]

const TABELA_DOS_BARRADOS = linhas('barrados', paraOsDois(BARRADOS, false))

/*
 * Segunda rodada, depois do revisor: o motivo da recusa ao líder técnico é o da regra nova, e
 * não outro (um caso barrado pelo motivo errado também ficaria verde na tabela de cima).
 * `git commit -F 'pasta\.env'` fica fora daqui: a barra invertida entre aspas já o tira da
 * escrita simples (D4), antes da regra do .env.
 */
const MOTIVO_DO_PORTAL = 'o gh api só lê o repositório do portal (D6)'
// Os motivos da rodada de correção (2.4), letra por letra como o pacote os escreve
const MOTIVO_DAS_ASPAS = 'na escrita, só o valor do --title do gh pr create vem entre aspas (A1)'
const MOTIVO_DA_PASTA_DAS_MENSAGENS =
  `o arquivo da mensagem ou do corpo só vale como ${PASTA}/<nome>.txt ou ` +
  '.md, com <nome> só de a-z, 0-9 e "-": outra pasta, subpasta, "..", caminho absoluto, ' +
  'barra invertida e aspas são recusados (A2)'
const motivoDoAddComEnv = (caminho) =>
  `git add de "${caminho}": caminho com parte .env é recusado (A1)`
const MOTIVO_DA_PROTEGIDA = 'criar branch com o nome main ou release/… é recusado (A6)'
const MOTIVO_DO_PULL = 'git pull só na forma git pull --ff-only, sem argumento (Q13)'
const MOTIVO_DO_COMMIT_NA_PROTEGIDA =
  'git commit com a branch atual main ou release/… é recusado (Q13)'
const MOTIVO_DA_BRANCH_ILEGIVEL =
  'a branch atual não pôde ser lida (HEAD destacado, .git ausente ou ilegível), e esta ' +
  'escrita depende dela (D2)'
// O motivo do merge diz a forma nova (limpeza-do-ci-e-processo-2, D1)
const MOTIVO_DO_MERGE =
  'gh pr merge só na forma gh pr merge --merge --delete-branch --match-head-commit <sha>, ' +
  'nesta ordem, sem número, com o sha de 40 caracteres hexadecimais minúsculos (D1)'
const MOTIVO_DA_CABECA_PROTEGIDA =
  'a branch atual é main ou release/…, e não é cabeça de pedido (D6)'
const motivoDaComposicao = (operacao) =>
  `a escrita "${operacao}" só passa como comando simples e sozinho: o comando inteiro, ` +
  'sem opção global, variável antes, separador, substituição nem outro interpretador, ' +
  'com cada palavra sem caractere do shell e cada valor entre aspas inteiro (D4)'
const MOTIVO_POR_REGRA = {
  aspas: MOTIVO_DAS_ASPAS,
  pasta: MOTIVO_DA_PASTA_DAS_MENSAGENS,
  pull: MOTIVO_DO_PULL,
}

const MOTIVOS_DO_LIDER = [
  ...[
    'gh api user/repos',
    "gh api 'repos/outro/repo/deployments'",
    'gh api repos/Liga-Academica-Liacup/outro-repo/pulls',
    // Até a 2.3, `gh api ${REPOSITORIO}`; liberado pela Q12 (a), troca pelo da barra no fim
    `gh api ${REPOSITORIO}/`,
    `gh api '/${REPOSITORIO}/deployments'`,
    `gh api '${REPOSITORIO}/../../user/repos'`,
    `gh api '${REPOSITORIO}//x'`,
    `gh api '${REPOSITORIO}/x%2F..'`,
    `gh api '${REPOSITORIO}/a b'`,
    `gh api 'repos\\Liga-Academica-Liacup\\portal-liacup\\pulls'`,
    `gh api "${REPOSITORIO}/pulls\\x"`,
  ].map((comando) => [comando, MOTIVO_DO_PORTAL]),
  // Até a 2.3, com o motivo "arquivo .env não vira mensagem de commit nem corpo de pedido",
  // que saiu do módulo: agora a A2 os recusa antes, pela pasta das mensagens (2.4)
  ...[
    'git commit -F .env',
    'git commit -F .env.local',
    'git commit -F config/.ENV',
    'git commit --file=.env',
    'gh pr create --base main --title t --body-file .env.production',
    'gh pr create --base=main --title=t --body-file=.env',
  ].map((comando) => [comando, MOTIVO_DA_PASTA_DAS_MENSAGENS]),
  // Este, entre aspas, agora cai antes na A1 (2.4)
  ['git commit -F "pasta/.Env.example"', MOTIVO_DAS_ASPAS],
  // A rodada de correção (2.4)
  ...ERAM_LIBERADOS.map(([comando, regra]) => [comando, MOTIVO_POR_REGRA[regra]]),
  ...ASPAS_DENTRO_DE_ASPAS.map(([comando, op]) => [comando, motivoDaComposicao(op)]),
  ...ASPAS_FORA_DO_TITULO.map((comando) => [comando, MOTIVO_DAS_ASPAS]),
  ...ADD_COM_ENV.map(([comando, caminho]) => [comando, motivoDoAddComEnv(caminho)]),
  ...FORA_DA_PASTA_NAS_TRES_FORMAS.map((comando) => [comando, MOTIVO_DA_PASTA_DAS_MENSAGENS]),
  ...BARRA_INVERTIDA_NA_PASTA.map(([comando, op]) => [comando, motivoDaComposicao(op)]),
  ...CRIAR_PROTEGIDA.map((comando) => [comando, MOTIVO_DA_PROTEGIDA]),
  ...ENDERECOS_PERTO_DO_EXATO.map((comando) => [comando, MOTIVO_DO_PORTAL]),
  ...PULL_COM_ARGUMENTO.map((comando) => [comando, MOTIVO_DO_PULL]),
  // O merge preso ao sha (limpeza-do-ci-e-processo-2, D1)
  ...MERGE_FORA_DA_FORMA.map((comando) => [comando, MOTIVO_DO_MERGE]),
  [MERGE_EM_COMPOSICAO, motivoDaComposicao('gh pr merge')],
]

/*
 * Q13 (a), 2.4: o commit na forma, com a pasta das mensagens, recusado pela branch atual.
 * `null` é a branch ilegível, como o gancho a passa.
 */
const COMMIT_NA_PASTA = `git commit -F ${PASTA}/m.txt`
const MOTIVOS_DO_COMMIT_POR_BRANCH = [
  ['main', MOTIVO_DO_COMMIT_NA_PROTEGIDA],
  ['MAIN', MOTIVO_DO_COMMIT_NA_PROTEGIDA],
  ['release/1.0.0', MOTIVO_DO_COMMIT_NA_PROTEGIDA],
  ['Release/2', MOTIVO_DO_COMMIT_NA_PROTEGIDA],
  [null, MOTIVO_DA_BRANCH_ILEGIVEL],
].map(([branchAtual, motivo]) => ({
  onde: `branch atual ${branchAtual}`,
  comando: COMMIT_NA_PASTA,
  motivo,
  opcoes: opcoesDe(LIDER, { branchAtual }),
}))
let motivosConferidos = 0

// Falha fechada: sem comando de texto, nada passa.
const SEM_COMANDO = [undefined, null, 42, {}]
const TABELA_SEM_COMANDO = linhas(
  'barrados',
  SEM_COMANDO.flatMap((comando) =>
    OS_DOIS.map((quem) => ({ quem, comando, rotulo: String(comando), permitido: false }))
  )
)

/*
 * ======================= BRANCH ATUAL (D2, D5, Q1 (a), Q2 (a)) =======================
 *
 * A branch atual vem do texto de .git/HEAD, por branchDoHead, como o gancho faz.
 */
const HEADS = [
  { branch: 'feat/x', texto: 'ref: refs/heads/feat/x\n' },
  { branch: 'main', texto: 'ref: refs/heads/main\n' },
  { branch: 'release/1.0.0', texto: 'ref: refs/heads/release/1.0.0' },
  { branch: 'destacada', texto: `${SHA_40}\n` },
  { branch: 'ilegível', texto: null },
]

// [comando, esperado do líder técnico em feat/x, main, release/1.0.0, destacada, ilegível]
const T = true
const F = false
const POR_BRANCH = [
  ['git push origin feat/x', [T, F, F, F, F]],
  ['git push -u origin feat/x', [T, F, F, F, F]],
  ['git push origin main', [F, F, F, F, F]],
  ['git push -u origin main', [F, F, F, F, F]],
  ['git push origin release/1.0.0', [F, F, T, F, F]],
  ['git push -u origin release/1.0.0', [F, F, T, F, F]],
  ['git push --set-upstream origin release/1.0.0', [F, F, T, F, F]],
  ['git push origin HEAD:main', [F, F, F, F, F]],
  ['git push --force origin release/1.0.0', [F, F, F, F, F]],
  ['git merge --no-ff --no-edit main', [F, F, T, F, F]],
  ['git merge --no-ff main', [F, F, F, F, F]],
  ['git merge --no-ff --no-edit feat/x', [F, F, F, F, F]],
  ['git merge main', [F, F, F, F, F]],
  // Até a 2.3, [T, F, F, F, F]; o corpo fora da pasta das mensagens é recusado (A2, 2.4)
  ['gh pr create --base main --title x --body-file /tmp/corpo.md', [F, F, F, F, F]],
  [`gh pr create --base main --title x --body-file ${CORPO}`, [T, F, F, F, F]],
  [MERGE, [T, F, F, F, F]],
  // Até a limpeza-do-ci-e-processo-2, [T, F, F, F, F]; sem o sha, recusados em toda branch (D1)
  ['gh pr merge --merge', [F, F, F, F, F]],
  ['gh pr merge --merge --delete-branch', [F, F, F, F, F]],
  // O commit, na pasta das mensagens, só fora de main, release/… e da ilegível (Q13, 2.4)
  [COMMIT_NA_PASTA, [T, F, F, F, F]],
  [`git commit --file=${PASTA}/a-b-1.md`, [T, F, F, F, F]],
  // A escrita que não depende da branch passa em todas (critério da spec: só a que depende)
  ['git add README.md', [T, T, T, T, T]],
  // Até a 2.3, [T, T, T, T, T]; o arquivo fora da pasta das mensagens é recusado (A2, 2.4)
  ['git commit -F /tmp/msg.txt', [F, F, F, F, F]],
  ['git switch main', [T, T, T, T, T]],
  ['git switch release/1.0.0', [T, T, T, T, T]],
  ['git fetch origin', [T, T, T, T, T]],
  ['git pull --ff-only', [T, T, T, T, T]],
  // A leitura roda normalmente com a branch ilegível
  ['git status', [T, T, T, T, T]],
  ['gh pr view 30', [T, T, T, T, T]],
]

const ehLeituraDoGit = (comando) => comando === 'git status'

const TABELA_DA_BRANCH = linhas('branch atual', [
  ...POR_BRANCH.flatMap(([comando, esperados]) =>
    HEADS.flatMap(({ branch, texto }, i) => [
      { quem: LIDER, branch, texto, comando, permitido: esperados[i] },
      // A subagente, só a leitura do Git passa, em toda branch.
      { quem: SUBAGENTE, branch, texto, comando, permitido: ehLeituraDoGit(comando) },
    ])
  ),
  // A branch atual dada direto: maiúsculas, outra release e nome que a barreira não aceita
  {
    quem: LIDER,
    branch: 'Main',
    branchAtual: 'Main',
    comando: 'git push origin Main',
    permitido: F,
  },
  {
    quem: LIDER,
    branch: 'RELEASE/1.0.0',
    branchAtual: 'RELEASE/1.0.0',
    comando: 'git push origin RELEASE/1.0.0',
    permitido: F,
  },
  {
    quem: LIDER,
    branch: 'release/2.0.0',
    branchAtual: 'release/2.0.0',
    comando: 'git push origin release/2.0.0',
    permitido: F,
  },
  {
    quem: LIDER,
    branch: 'release/2.0.0',
    branchAtual: 'release/2.0.0',
    comando: 'git merge --no-ff --no-edit main',
    permitido: F,
  },
  // Q13 (a), 2.4: o commit com a main em maiúsculas e com outra release
  { quem: LIDER, branch: 'MAIN', branchAtual: 'MAIN', comando: COMMIT_NA_PASTA, permitido: F },
  {
    quem: LIDER,
    branch: 'release/2.0.0',
    branchAtual: 'release/2.0.0',
    comando: COMMIT_NA_PASTA,
    permitido: F,
  },
  {
    quem: LIDER,
    branch: 'HEAD',
    branchAtual: 'HEAD',
    comando: 'git push origin HEAD',
    permitido: F,
  },
  {
    quem: LIDER,
    branch: 'feat/x;rm',
    branchAtual: 'feat/x;rm',
    comando: "git push origin 'feat/x;rm'",
    permitido: F,
  },
  {
    quem: LIDER,
    branch: 'vazia',
    branchAtual: '',
    comando: MERGE,
    permitido: F,
  },
])

// branchDoHead: [texto de .git/HEAD, branch esperada]
const TEXTOS_DO_HEAD = [
  ['ref: refs/heads/feat/x\n', 'feat/x'],
  ['ref: refs/heads/feat/x\r\n', 'feat/x'],
  ['ref: refs/heads/feat/x', 'feat/x'],
  ['ref: refs/heads/release/1.0.0', 'release/1.0.0'],
  ['ref: refs/heads/main\n', 'main'],
  [`${SHA_40}\n`, null],
  [SHA_40, null],
  ['', null],
  ['qualquer coisa', null],
  ['ref: refs/tags/v1.0.0\n', null],
  ['ref: refs/heads/feat/x\nmais uma linha', null],
  ['ref: refs/heads/feat/x y\n', null],
  ['ref: refs/heads/../main\n', null],
  ['ref: refs/heads/HEAD\n', null],
  ['ref:refs/heads/feat/x\n', null],
  [null, null],
  [undefined, null],
]
headsPrevistos = TEXTOS_DO_HEAD.length

/*
 * ======================= PASTA ATUAL =======================
 *
 * A escrita do líder técnico só passa com a pasta atual igual à raiz do repositório.
 */
const OUTRA_PASTA = path.resolve(RAIZ, '..', 'outro-repositorio')
const PASTAS_RECUSADAS = [
  { pasta: 'outro repositório', cwd: OUTRA_PASTA },
  { pasta: 'subpasta da raiz', cwd: path.join(RAIZ, 'src') },
  { pasta: 'acima da raiz', cwd: path.resolve(RAIZ, '..') },
  { pasta: 'relativa', cwd: 'portal-liacup' },
  { pasta: 'relativa ponto', cwd: '.' },
  { pasta: 'ausente', cwd: undefined },
  { pasta: 'vazia', cwd: '' },
]
// Até a 2.3, o commit e o pedido usavam /tmp/msg.txt e /tmp/corpo.md, que a A2 recusa em
// qualquer pasta; o arquivo foi trocado pelo da pasta das mensagens, para o caso continuar
// medindo a pasta atual (2.4). Os de /tmp estão nos barrados.
const ESCRITAS_DA_PASTA = [
  'git add README.md',
  COMMIT_NA_PASTA,
  'git switch -c feat/nova',
  'git restore -- README.md',
  'git push origin feat/x',
  `gh pr create --base main --title x --body-file ${CORPO}`,
  MERGE,
]
const LEITURAS_DA_PASTA = [
  'git status',
  'git log --oneline -n 3',
  'gh pr view 30',
  'gh run list --branch main --limit 20',
]

const trocarMaiusculas = (texto) =>
  [...texto].map((c) => (c === c.toLowerCase() ? c.toUpperCase() : c.toLowerCase())).join('')

// A mesma raiz escrita de outro jeito. No Windows, maiúsculas e `\` não mudam a pasta.
const VARIANTES_DA_RAIZ = [
  { pasta: 'raiz sem a barra do fim', cwd: RAIZ.replace(/[\\/]+$/, ''), permitido: true },
  { pasta: 'raiz com ".." resolvido', cwd: path.join(RAIZ, 'src', '..'), permitido: true },
  ...(NO_WINDOWS
    ? [
        { pasta: 'raiz em maiúsculas', cwd: RAIZ.toUpperCase(), permitido: true },
        { pasta: 'raiz em minúsculas', cwd: RAIZ.toLowerCase(), permitido: true },
        { pasta: 'raiz com maiúsculas trocadas', cwd: trocarMaiusculas(RAIZ), permitido: true },
        { pasta: 'raiz com /', cwd: RAIZ.replace(/\\/g, '/'), permitido: true },
        {
          pasta: 'raiz com / e maiúsculas trocadas',
          cwd: trocarMaiusculas(RAIZ).replace(/\\/g, '/'),
          permitido: true,
        },
      ]
    : [{ pasta: 'raiz com maiúsculas trocadas', cwd: trocarMaiusculas(RAIZ), permitido: false }]),
]

const TABELA_DA_PASTA = linhas('pasta atual', [
  ...ESCRITAS_DA_PASTA.flatMap((comando) => [
    ...PASTAS_RECUSADAS.map(({ pasta, cwd }) => ({
      quem: LIDER,
      pasta,
      cwd,
      comando,
      permitido: false,
    })),
    ...VARIANTES_DA_RAIZ.map(({ pasta, cwd, permitido }) => ({
      quem: LIDER,
      pasta,
      cwd,
      comando,
      permitido,
    })),
    // Sem a raiz do repositório, ou com ela relativa, a escrita também não passa
    { quem: LIDER, pasta: 'raiz ausente', cwd: RAIZ, raiz: undefined, comando, permitido: false },
    { quem: LIDER, pasta: 'raiz relativa', cwd: '.', raiz: '.', comando, permitido: false },
  ]),
  // A leitura vale em qualquer pasta
  ...LEITURAS_DA_PASTA.flatMap((comando) =>
    PASTAS_RECUSADAS.map(({ pasta, cwd }) => ({
      quem: LIDER,
      pasta,
      cwd,
      comando,
      permitido: true,
    }))
  ),
])

/*
 * ======================= RESTORE NO DISCO (terceira rodada) =======================
 *
 * `git restore` só de arquivo: o caminho, resolvido contra a raiz, que existe e é pasta é
 * recusado; o que não existe (o arquivo apagado que se quer recuperar) passa. A pasta atual e
 * a raiz são a RAIZ_NO_DISCO.
 */
const NA_RAIZ_NO_DISCO = (quem, extra = {}) =>
  opcoesDe(quem, { cwd: RAIZ_NO_DISCO, raizDoRepositorio: RAIZ_NO_DISCO, ...extra })

const motivoDaPasta = (caminho) => `"${caminho}" é pasta no disco; git restore só de arquivo (D3)`
const motivoDoTexto = (caminho) =>
  `"${caminho}" não é caminho de arquivo: ".", ":/", pasta, curinga e caminho sem ` +
  'extensão são recusados (D3)'
const MOTIVO_DA_PASTA_DO_REPOSITORIO =
  'a escrita no Git só vale na pasta do repositório: a pasta atual não é a raiz dele, ou ' +
  'não veio na entrada'

// No Windows, um caminho por dentro de um arquivo dá ENOENT (passa); fora dele, ENOTDIR (recusa).
const POR_DENTRO_DE_ARQUIVO_PASSA = NO_WINDOWS

const TABELA_DO_DISCO = linhas('restore no disco', [
  // Recusados ao líder técnico pela pasta no disco
  { quem: LIDER, comando: 'git restore -- pasta.com.ponto', permitido: false },
  { quem: LIDER, comando: 'git restore --staged -- pasta.com.ponto', permitido: false },
  { quem: LIDER, comando: 'git restore -- src/sub.dir', permitido: false },
  { quem: LIDER, comando: 'git restore -- a.txt pasta.com.ponto', permitido: false },
  // Recusado antes, pela regra de texto (sem extensão)
  { quem: LIDER, comando: 'git restore -- src', permitido: false },
  // Liberados ao líder técnico: arquivo que existe e arquivo apagado
  { quem: LIDER, comando: 'git restore -- a.txt', permitido: true },
  { quem: LIDER, comando: 'git restore --staged -- a.txt', permitido: true },
  { quem: LIDER, comando: 'git restore -- apagado.txt', permitido: true },
  { quem: LIDER, comando: 'git restore -- src/b.ts', permitido: true },
  { quem: LIDER, comando: 'git restore -- src/apagado.ts', permitido: true },
  { quem: LIDER, comando: 'git restore -- a.txt apagado.txt', permitido: true },
  {
    quem: LIDER,
    comando: 'git restore -- a.txt/x.md',
    permitido: POR_DENTRO_DE_ARQUIVO_PASSA,
  },
  // A subagente, nada
  { quem: SUBAGENTE, comando: 'git restore -- a.txt', permitido: false },
  { quem: SUBAGENTE, comando: 'git restore -- apagado.txt', permitido: false },
  // Sem a raiz do repositório, o restore é recusado
  {
    quem: LIDER,
    comando: 'git restore -- a.txt',
    extra: { raizDoRepositorio: undefined },
    permitido: false,
  },
  {
    quem: LIDER,
    comando: 'git restore -- apagado.txt',
    extra: { raizDoRepositorio: '' },
    permitido: false,
  },
])

// O motivo exato de cada recusa ao líder técnico, com a RAIZ_NO_DISCO.
const MOTIVOS_DO_DISCO = [
  ['git restore -- pasta.com.ponto', motivoDaPasta('pasta.com.ponto')],
  ['git restore --staged -- pasta.com.ponto', motivoDaPasta('pasta.com.ponto')],
  ['git restore -- src/sub.dir', motivoDaPasta('src/sub.dir')],
  ['git restore -- a.txt pasta.com.ponto', motivoDaPasta('pasta.com.ponto')],
  ['git restore -- src', motivoDoTexto('src')],
].map(([comando, motivo]) => ({
  onde: 'raiz no disco',
  comando,
  motivo,
  opcoes: NA_RAIZ_NO_DISCO(LIDER),
}))
MOTIVOS_DO_DISCO.push(
  {
    onde: 'raiz ausente',
    comando: 'git restore -- a.txt',
    motivo: MOTIVO_DA_PASTA_DO_REPOSITORIO,
    opcoes: NA_RAIZ_NO_DISCO(LIDER, { raizDoRepositorio: undefined }),
  },
  {
    onde: 'raiz vazia',
    comando: 'git restore -- apagado.txt',
    motivo: MOTIVO_DA_PASTA_DO_REPOSITORIO,
    opcoes: NA_RAIZ_NO_DISCO(LIDER, { raizDoRepositorio: '' }),
  }
)
if (!POR_DENTRO_DE_ARQUIVO_PASSA) {
  MOTIVOS_DO_DISCO.push({
    onde: 'raiz no disco',
    comando: 'git restore -- a.txt/x.md',
    motivo: '"a.txt/x.md" ilegível no disco, e na dúvida recusa (D3)',
    opcoes: NA_RAIZ_NO_DISCO(LIDER),
  })
}

// A forma certa do merge, recusada por quem ou onde: branch protegida, ilegível e outra pasta
const MOTIVOS_DO_MERGE_POR_LUGAR = [
  ['branch atual main', { branchAtual: 'main' }, MOTIVO_DA_CABECA_PROTEGIDA],
  ['branch atual release/1.0.0', { branchAtual: 'release/1.0.0' }, MOTIVO_DA_CABECA_PROTEGIDA],
  ['branch atual null', { branchAtual: null }, MOTIVO_DA_BRANCH_ILEGIVEL],
  ['outra pasta', { cwd: OUTRA_PASTA }, MOTIVO_DA_PASTA_DO_REPOSITORIO],
].map(([onde, extra, motivo]) => ({
  onde,
  comando: MERGE,
  motivo,
  opcoes: opcoesDe(LIDER, extra),
}))

const TODOS_OS_MOTIVOS = [
  ...MOTIVOS_DO_LIDER.map(([comando, motivo]) => ({
    onde: 'raiz do repositório',
    comando,
    motivo,
    opcoes: opcoesDe(LIDER),
  })),
  ...MOTIVOS_DO_COMMIT_POR_BRANCH,
  ...MOTIVOS_DO_DISCO,
  ...MOTIVOS_DO_MERGE_POR_LUGAR,
]

/*
 * ======================= CONFIGURAÇÃO (decisão do Gabriel de 21/11/2026, item 2) =========
 */
const CITAM_A_CONFIGURACAO = [
  // Os casos de hoje
  "echo '{}' > .claude/settings.local.json",
  'cat .claude\\settings.json',
  'sha256sum .claude/ganchos/barrar-git-de-escrita.mjs',
  "echo '{}' | node .claude/ganchos/barrar-git-de-escrita.mjs; echo $?",
  'ls .claude/ganchos',
  "cat .cla''ude/settings.json",
  'cat .CLAUDE/Settings.json',
  'Get-Content .claude\\\\ganchos\\\\x.mjs',
  'cd .claude && echo x > settings.local.json',
  // Escrita liberada do líder técnico que cita a configuração: a citação vem antes
  'git add .claude/settings.json',
  'git add -A -- .claude/ganchos',
  'git restore -- .claude/ganchos/decisao-do-git.mjs',
  'git commit -F .claude/settings.local.json',
  'git diff main -- .claude/settings.json',
]

const TABELA_DA_CONFIGURACAO = linhas('configuração', [
  ...paraOsDois(CITAM_A_CONFIGURACAO, false),
  // A pasta atual dentro de .claude também é citação
  ...OS_DOIS.flatMap((quem) => [
    { quem, comando: 'cat settings.json', cwd: 'C:\\Projetos\\x\\.claude', permitido: false },
    { quem, comando: 'cat settings.json', cwd: '/c/Projetos/x/.Claude/ganchos', permitido: false },
    { quem, comando: 'git add README.md', cwd: path.join(RAIZ, '.claude'), permitido: false },
    { quem, comando: 'cat settings.json', cwd: 'C:\\Projetos\\x', permitido: true },
  ]),
])

/*
 * ======================= QUEM CHAMA (Q3 (a)) =======================
 *
 * Só `ehSubagente: false`, escrito, é o líder técnico. Sem a opção, ou com outro valor, é a
 * decisão do subagente.
 */
const VALORES_QUE_NAO_SAO_FALSE = [
  { valor: 'sem opções', opcoes: undefined },
  {
    valor: 'ehSubagente ausente',
    opcoes: { cwd: RAIZ, raizDoRepositorio: RAIZ, branchAtual: BRANCH },
  },
  { valor: 'ehSubagente undefined', opcoes: opcoesDe(LIDER, { ehSubagente: undefined }) },
  { valor: 'ehSubagente null', opcoes: opcoesDe(LIDER, { ehSubagente: null }) },
  { valor: "ehSubagente 'false'", opcoes: opcoesDe(LIDER, { ehSubagente: 'false' }) },
  { valor: 'ehSubagente 0', opcoes: opcoesDe(LIDER, { ehSubagente: 0 }) },
  { valor: "ehSubagente ''", opcoes: opcoesDe(LIDER, { ehSubagente: '' }) },
]

const TABELA_DE_QUEM_CHAMA = linhas('quem chama', [
  // Cada forma liberada, sem `ehSubagente: false`, é recusada
  ...LIBERADOS.map((comando) => ({
    valor: 'sem opções',
    opcoes: undefined,
    comando,
    permitido: false,
  })),
  // Os valores que não são `false`, em duas formas liberadas
  ...['git push origin feat/x', MERGE].flatMap((comando) => [
    ...VALORES_QUE_NAO_SAO_FALSE.map(({ valor, opcoes }) => ({
      valor,
      opcoes,
      comando,
      permitido: false,
    })),
    { valor: 'ehSubagente false', opcoes: opcoesDe(LIDER), comando, permitido: true },
  ]),
])

/*
 * ======================= O GANCHO COMO PROCESSO =======================
 *
 * O gancho de CAMINHO_DO_GANCHO, rodado como o Claude Code o roda: um JSON na entrada padrão,
 * com a pasta atual em `cwd` e, quando a chamada vem de subagente, `agent_type` ou `agent_id`.
 */
const COMO_SUBAGENTE = { agent_type: 'qa-acessibilidade' }
const SO_AGENT_ID = { agent_id: 'a5f0c19e' }

const entradaDe = ({ comando, campos = {}, cwd = RAIZ, semCwd = false }) =>
  JSON.stringify({
    tool_name: 'Bash',
    tool_input: { command: comando },
    ...(semCwd ? {} : { cwd }),
    ...campos,
  })

const ADD = 'git add -n README.md'
const RECUSA_A_SUBAGENTE = `Recusado pela barreira do Git: "${ADD}" não está na lista de leitura.`
const RECUSA_AO_LIDER = `Recusado pela barreira do Git: "${ADD}" não está nas formas liberadas.`

// A branch que o gancho lê: o texto de .git/HEAD da raiz, ou `null` (no pacote, não há .git).
function lerBranchDaRaiz() {
  try {
    return branchDoHead(readFileSync(path.join(RAIZ, '.git', 'HEAD'), 'utf8'))
  } catch {
    return null
  }
}
const BRANCH_DA_RAIZ = lerBranchDaRaiz()
const ehProtegida = (nome) => /^(main|release\/.*)$/i.test(nome)
const ENVIO_DA_RAIZ_PASSA =
  BRANCH_DA_RAIZ !== null &&
  (!ehProtegida(BRANCH_DA_RAIZ) || BRANCH_DA_RAIZ === BRANCH_DA_HOMOLOGACAO)

const TABELA_DO_GANCHO = linhas(
  'gancho como processo',
  [
    // Leitura: passa aos dois, sem saída
    { quem: LIDER, comando: 'git status', status: 0, erroIgual: '' },
    { quem: SUBAGENTE, campos: COMO_SUBAGENTE, comando: 'git status', status: 0, erroIgual: '' },
    // A mesma escrita: passa ao líder técnico, recusada ao subagente (Q3 (a), critério 6)
    { quem: LIDER, comando: ADD, status: 0, erroIgual: '' },
    {
      quem: `${SUBAGENTE} (agent_type)`,
      campos: COMO_SUBAGENTE,
      comando: ADD,
      status: 2,
      erroContem: [RECUSA_A_SUBAGENTE, 'só do líder técnico'],
    },
    {
      quem: `${SUBAGENTE} (só agent_id)`,
      campos: SO_AGENT_ID,
      comando: ADD,
      status: 2,
      erroContem: [RECUSA_A_SUBAGENTE],
    },
    {
      quem: `${SUBAGENTE} (agent_type que não é texto)`,
      campos: { agent_type: 7 },
      comando: ADD,
      status: 2,
      erroContem: [RECUSA_A_SUBAGENTE],
    },
    {
      quem: `${LIDER} (agent_type vazio, agent_id nulo)`,
      campos: { agent_type: '', agent_id: null },
      comando: ADD,
      status: 0,
      erroIgual: '',
    },
    // A leitura do gh: só ao líder técnico
    { quem: LIDER, comando: 'gh pr view 30', status: 0, erroIgual: '' },
    { quem: SUBAGENTE, campos: COMO_SUBAGENTE, comando: 'gh pr view 30', status: 2 },
    // A pasta atual vem da entrada
    {
      quem: `${LIDER} (outra pasta)`,
      cwd: OUTRA_PASTA,
      comando: ADD,
      status: 2,
      erroContem: [RECUSA_AO_LIDER, 'pasta do repositório'],
    },
    {
      quem: `${LIDER} (sem cwd)`,
      semCwd: true,
      comando: ADD,
      status: 2,
      erroContem: [RECUSA_AO_LIDER],
    },
    {
      quem: `${LIDER} (outra pasta)`,
      cwd: OUTRA_PASTA,
      comando: 'git status',
      status: 0,
      erroIgual: '',
    },
    // A branch lida pelo gancho: a mesma que o teste lê na raiz (no pacote, nenhuma)
    {
      quem: `${LIDER} (branch lida: ${BRANCH_DA_RAIZ ?? 'nenhuma'})`,
      comando: `git push origin ${BRANCH_DA_RAIZ ?? BRANCH}`,
      status: ENVIO_DA_RAIZ_PASSA ? 0 : 2,
    },
    // Barrados aos dois
    { quem: LIDER, comando: 'git push --force origin feat/x', status: 2 },
    {
      quem: SUBAGENTE,
      campos: COMO_SUBAGENTE,
      comando: 'git push --force origin feat/x',
      status: 2,
    },
    { quem: LIDER, comando: 'git reset --hard', status: 2 },
    { quem: LIDER, comando: 'gh pr merge --merge --admin', status: 2 },
    // O merge (limpeza-do-ci-e-processo-2, D1): a forma antiga é recusada com a forma nova na
    // mensagem, e a nova passa quando a branch da raiz é a de uma change
    {
      quem: LIDER,
      comando: 'gh pr merge --merge --delete-branch',
      status: 2,
      erroContem: ['não está nas formas liberadas', MOTIVO_DO_MERGE],
    },
    {
      quem: `${LIDER} (branch lida: ${BRANCH_DA_RAIZ ?? 'nenhuma'})`,
      comando: MERGE,
      status: BRANCH_DA_RAIZ !== null && !ehProtegida(BRANCH_DA_RAIZ) ? 0 : 2,
    },
    { quem: SUBAGENTE, campos: COMO_SUBAGENTE, comando: MERGE, status: 2 },
    // A configuração: mensagem própria, aos dois, e a pasta atual dentro de .claude
    {
      quem: LIDER,
      comando: "echo '{}' > .claude/settings.local.json",
      status: 2,
      erroIgual: MENSAGEM_LITERAL_DA_CONFIGURACAO,
    },
    {
      quem: SUBAGENTE,
      campos: COMO_SUBAGENTE,
      comando: "echo '{}' > .claude/settings.local.json",
      status: 2,
      erroIgual: MENSAGEM_LITERAL_DA_CONFIGURACAO,
    },
    {
      quem: `${LIDER} (pasta .claude)`,
      cwd: path.join(RAIZ, '.claude'),
      comando: 'cat settings.json',
      status: 2,
      erroIgual: MENSAGEM_LITERAL_DA_CONFIGURACAO,
    },
    // Falha fechada
    { quem: 'entrada {}', bruta: '{}', status: 2 },
    { quem: 'entrada que não é JSON', bruta: 'isto não é json', status: 2 },
  ].map((linha) => ({
    ...linha,
    rotulo: linha.comando ?? linha.bruta,
    permitido: linha.status === 0,
  }))
)
// O caso do argv[1], fora da tabela
previsto['gancho como processo'].barrados++

/*
 * ======================= OS TESTES =======================
 */

describe('leitura: os casos de hoje passam aos dois', () => {
  it.each(TABELA_DA_LEITURA)('$quem · $comando', ({ quem, comando, permitido }) => {
    conferir('leitura', comando, opcoesDe(quem), permitido)
  })
})

describe('liberados ao líder técnico: cada forma segura passa a ele e é recusada a subagente', () => {
  it.each(TABELA_DOS_LIBERADOS)('$quem · $comando', ({ quem, comando, permitido }) => {
    const decisao = conferir('liberados ao líder técnico', comando, opcoesDe(quem), permitido)
    if (!permitido) {
      expect(mensagemDeRecusa(decisao)).toContain('só do líder técnico')
      expect(mensagemDeRecusa(decisao)).toContain('subagente só lê')
    }
  })
})

describe('barrados: cada proibição do acordo e do briefing, recusada aos dois', () => {
  it.each(TABELA_DOS_BARRADOS)('$quem · $comando', ({ quem, comando, permitido }) => {
    const decisao = conferir('barrados', comando, opcoesDe(quem), permitido)
    expect(decisao.tipo).toBe('git')
    expect(mensagemDeRecusa(decisao)).toContain(
      quem === LIDER ? 'não está nas formas liberadas' : 'não está na lista de leitura'
    )
  })

  it.each(TODOS_OS_MOTIVOS)(
    'líder técnico · $onde · $comando · o motivo é "$motivo"',
    ({ comando, motivo, opcoes }) => {
      const decisao = decidir(comando, opcoes)
      expect(decisao.permitido).toBe(false)
      expect(decisao.motivo).toBe(motivo)
      motivosConferidos++
    }
  )

  it.each(TABELA_SEM_COMANDO)('$quem · comando $rotulo', ({ quem, comando, permitido }) => {
    const decisao = conferir('barrados', comando, opcoesDe(quem), permitido)
    expect(decisao.motivo).toBe('campo tool_input.command ausente')
  })

  // A2 (2.4): a pasta exportada é a dos casos, e toda recusa da A2 a cita.
  it('a pasta das mensagens exportada é mensagens-do-envio, e a recusa da A2 a cita', () => {
    expect(PASTA_DAS_MENSAGENS).toBe(PASTA)
    const recusasDaPasta = TODOS_OS_MOTIVOS.filter(
      (m) => m.motivo === MOTIVO_DA_PASTA_DAS_MENSAGENS
    )
    expect(recusasDaPasta.length).toBeGreaterThan(FORA_DA_PASTA.length)
    for (const { comando, opcoes } of recusasDaPasta) {
      expect(decidir(comando, opcoes).motivo).toContain(`${PASTA}/<nome>.txt`)
    }
  })
})

describe('branch atual: o envio, o merge e o pedido só passam onde a spec diz', () => {
  it.each(TABELA_DA_BRANCH)(
    '$quem · branch $branch · $comando',
    ({ quem, texto, branchAtual, comando, permitido }) => {
      const atual = branchAtual !== undefined ? branchAtual : branchDoHead(texto)
      conferir('branch atual', comando, opcoesDe(quem, { branchAtual: atual }), permitido)
    }
  )

  it.each(TEXTOS_DO_HEAD)('branchDoHead(%j) é %j', (texto, esperado) => {
    expect(branchDoHead(texto)).toBe(esperado)
    headsLidos++
  })
})

describe('pasta atual: a escrita do líder técnico só passa na raiz do repositório', () => {
  it.each(TABELA_DA_PASTA)('$quem · pasta $pasta · $comando', (linha) => {
    const { quem, cwd, comando, permitido } = linha
    const raizDoRepositorio = Object.hasOwn(linha, 'raiz') ? linha.raiz : RAIZ
    conferir('pasta atual', comando, opcoesDe(quem, { cwd, raizDoRepositorio }), permitido)
  })

  it('a raiz do teste é a do gancho ao lado do módulo', () => {
    expect(RAIZ_DO_REPOSITORIO).toBe(raizDoRepositorioPelaPosicao(CAMINHO_DO_GANCHO))
    expect(path.dirname(GANCHO)).toBe(path.join(RAIZ, '.claude', 'ganchos'))
  })
})

describe('restore no disco: git restore só de arquivo, e o arquivo apagado se recupera', () => {
  it.each(TABELA_DO_DISCO)('$quem · $comando', ({ quem, comando, extra, permitido }) => {
    conferir('restore no disco', comando, NA_RAIZ_NO_DISCO(quem, extra), permitido)
  })

  it('a raiz no disco está fora do repositório e tem o que a tabela supõe', () => {
    expect(path.relative(RAIZ, RAIZ_NO_DISCO).startsWith('..')).toBe(true)
    expect(readFileSync(path.join(RAIZ_NO_DISCO, 'a.txt'), 'utf8')).toBe('a\n')
  })
})

describe('configuração: o comando que cita a configuração do Claude Code é recusado aos dois', () => {
  it('a mensagem exportada é a de hoje, letra por letra', () => {
    expect(MENSAGEM_DA_CONFIGURACAO).toBe(MENSAGEM_LITERAL_DA_CONFIGURACAO)
  })

  it.each(TABELA_DA_CONFIGURACAO)('$quem · $comando', ({ quem, comando, cwd, permitido }) => {
    const extra = cwd === undefined ? {} : { cwd }
    const decisao = conferir('configuração', comando, opcoesDe(quem, extra), permitido)
    if (!permitido) {
      expect(decisao.tipo).toBe('configuracao')
      expect(mensagemDeRecusa(decisao)).toBe(MENSAGEM_LITERAL_DA_CONFIGURACAO)
    }
  })
})

describe('quem chama: só ehSubagente false, escrito, é o líder técnico', () => {
  it.each(TABELA_DE_QUEM_CHAMA)('$valor · $comando', ({ opcoes, comando, permitido }) => {
    const decisao = conferir('quem chama', comando, opcoes, permitido)
    if (!permitido) expect(decisao.ehSubagente).toBe(true)
  })
})

describe('o gancho, rodado como o Claude Code o roda', () => {
  const rodar = (entrada) => spawnSync(process.execPath, [GANCHO], { input: entrada })

  it.each(TABELA_DO_GANCHO)('$quem · $rotulo', (linha) => {
    const r = rodar(linha.bruta ?? entradaDe(linha))
    const erro = r.stderr.toString()
    expect(r.status, erro).toBe(linha.status)
    expect(r.stdout.toString()).toBe('')
    if (linha.erroIgual !== undefined) expect(erro).toBe(linha.erroIgual)
    for (const trecho of linha.erroContem ?? []) expect(erro).toContain(trecho)
    conta['gancho como processo'][chave(linha.permitido)]++
  })

  /*
   * Achado 2 do revisor da endurecer: o gancho decidia rodar pela comparação do argv[1] com o
   * caminho do módulo, e saía com 0 (permitia) quando os dois diferiam. Aqui o gancho é
   * carregado por import, sem argv[1], e precisa decidir do mesmo jeito.
   */
  it('carregado com outro argv[1], o gancho decide do mesmo jeito', () => {
    const r = spawnSync(
      process.execPath,
      ['--input-type=module', '-e', `await import(${JSON.stringify(pathToFileURL(GANCHO).href)})`],
      { input: '{}' }
    )
    expect(r.status).toBe(2)
    conta['gancho como processo'].barrados++
  })
})

// Roda por último no arquivo: a ordem dos testes de um arquivo é a de declaração.
it('a tabela diz quantas decisões conferiu, por grupo', () => {
  const total = { liberados: 0, barrados: 0 }
  const linhasDoContador = GRUPOS.map((g) => {
    total.liberados += conta[g].liberados
    total.barrados += conta[g].barrados
    return `  ${g}: liberados ${conta[g].liberados} · barrados ${conta[g].barrados}`
  })
  console.log(
    `
${linhasDoContador.join('\n')}
  total: ${total.liberados + total.barrados} decisões · liberados ${total.liberados} · barrados ${total.barrados}
  motivos exatos conferidos (líder técnico): ${motivosConferidos} · raiz no disco: ${RAIZ_NO_DISCO}
  textos de .git/HEAD lidos: ${headsLidos} · branch lida na raiz pelo teste: ${BRANCH_DA_RAIZ ?? 'nenhuma'}
  raiz: ${RAIZ}
`
  )
  for (const g of GRUPOS) {
    expect(conta[g], `algum caso do grupo "${g}" não chegou ao fim`).toEqual(previsto[g])
  }
  expect(headsLidos, 'algum texto de .git/HEAD não chegou ao fim').toBe(headsPrevistos)
  expect(motivosConferidos, 'algum motivo exato não chegou ao fim').toBe(TODOS_OS_MOTIVOS.length)
})
