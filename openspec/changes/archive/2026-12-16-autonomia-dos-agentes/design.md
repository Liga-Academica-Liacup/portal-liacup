# Design · autonomia-dos-agentes

Segue as decisões do gestor no Portão 1, 16/12/2026: as recomendações da proposta para as Q1 a Q9. Outra escolha no Portão
1 muda as decisões marcadas com a Qn. Fatos de plataforma: da documentação do Claude Code e do
GitHub, conferidos pelo líder técnico em 16/12/2026; o que não foi conferido está marcado assim. A
fonte das regras é o acordo de autonomia (`C:\Projetos\liacup-ponte\acordo-de-autonomia.md`), que
vale sobre os documentos antigos até esta change levá-lo ao repositório.

## Contexto

Motivação e escopo em `proposal.md`. O estado que molda o desenho:

- **A barreira de hoje** tem duas peças: `.claude/ganchos/decisao-do-git.mjs`, só funções (`decidir`
  e `mensagemDeRecusa`), e `.claude/ganchos/barrar-git-de-escrita.mjs`, que lê a entrada do Claude
  Code, chama `decidir(comando, { cwd })` e sai com 0 ou 2 (todo erro sai com 2, falha fechada).
  `decidir` recusa a citação da configuração (`.claude` junto com `settings` ou `ganchos`, no texto
  e em formas normalizadas) e a pasta atual dentro de `.claude`; depois lexa o comando, separa por
  `;`, `&`, `|`, `(`, `)`, crase, `<`, `>`, e analisa cada aparecimento de `git` ou `gh`, inclusive
  dentro de palavra (`bash -c "…"`), com profundidade e número de análises limitados. Só passa a
  lista de leitura; todo `gh`, `git-<nome>`, `-c`, `--config-env`, `--exec-path` e variável `GIT_*`
  na linha são recusados.
- **O teste de tabela** (`tests/barreiras/git-de-escrita.test.mjs`; 58 permitidos, 79 recusados e 9
  da configuração, contados nas listas pelo especificador, sem rodar) importa `../../.claude/ganchos/decisao-do-git.mjs` e
  roda o gancho como processo.
- **`.claude/settings.json`** registra o gancho para `Bash`, `PowerShell` e
  `mcp__terminal__run_in_terminal`, nega as formas diretas de 27 operações do Git e todo `gh` nas
  duas primeiras, nega a terceira inteira e nega a edição de `.git/**`, da configuração do projeto
  e da pessoal e de `.claude/ganchos/**`.
- **A entrada do gancho** (documentação, 16/12/2026) traz `tool_input.command`, `cwd` e, quando a
  chamada vem de subagente, `agent_id` e `agent_type`. A branch atual não vem.
- **A conferência do ambiente** compara com a `main` todo arquivo do AS-17 no disco, inclusive o que
  só existe no disco, e aceita a diferença só com o sha256 registrado no `ambiente-decidido.txt` da
  change em curso. `.claude/settings.local.json` não existe na `main`.
- **O `gh`** do Gabriel está autenticado com a conta dele (a confirmar por `gh auth status` na sessão
  nova). Os commits saem com a identidade do Git dele.

## Objetivos e não objetivos

**Objetivos:** o líder técnico escreve no Git e na hospedagem só pelo que a seção 3 do acordo
libera, e tudo o que ela proíbe continua recusado pela barreira, inclusive disfarçado; subagente
continua sem escrita (Q3 (a)); a decisão continua testável como texto; os documentos do repositório
dizem a mesma coisa que o acordo, apontando para ele.

**Não objetivos:** proteger contra agente que esconde o comando (continua fora, D9); saber se o
gestor pediu a atualização da homologação (Q2); mudar a conferência do ambiente, a busca de segredo,
o CI ou qualquer tela.

## Decisões

### D1. Escopo dos agentes

| Quem | Escreve | Exceção, se aprovada no Portão 1 |
| --- | --- | --- |
| `especificador` | `openspec/changes/autonomia-dos-agentes/` | — |
| `dev-frontend` | — | o pacote `C:\Projetos\liacup-ponte\copiar\` (gancho, módulo, `settings.json`, `settings.local.json` pela Q6 (a)) e o comando de cópia; nada em `src/` |
| `qa-acessibilidade` | `tests/barreiras/` | a configuração temporária e o módulo invertido fora do repositório (Q4 (a)); a alteração temporária de `scripts/verificar-tipos-do-banco/funcoes.mjs` (Q5 (a)) |
| Líder técnico | `relatorio.md`, `ambiente-decidido.txt` | `CLAUDE.md`, `docs/constitution.md`, `docs/EQUIPE-DE-AGENTES.md`, `docs/PLANO-DE-DESENVOLVIMENTO.md`, `docs/SEGURANCA.md`, `README.md`, `openspec/config.yaml`, `.claude/agents/especificador.md`, `.claude/agents/revisor.md` |
| Gabriel | a cópia do pacote e o aceite escrito (Q7 (a)); o que a Q5 (a) e a Q8 pedirem do painel | — |

O que fica fora do repositório não aparece no `git status`: o líder técnico confere o pacote pela
listagem da pasta e registra a lista no relatório.

### D2. A decisão continua pura, com duas entradas novas

(Desvio declarado no `relatorio.md`, segunda rodada do revisor: a decisão lê o disco num caso só,
o `git restore`, para recusar caminho que é pasta. Todo o resto continua sem disco nem programa.)

`decidir(comando, { cwd, branchAtual, ehSubagente })`. O gancho:

- lê **a branch atual** (Q1 (a)) do texto de `.git/HEAD` na raiz do repositório, achada pela
  posição do próprio gancho (duas pastas acima), e não pelo `cwd` da entrada, que muda com `cd`.
  Só `ref: refs/heads/<nome>` vale; HEAD destacado, `.git` que não é pasta, arquivo ausente ou
  ilegível dão `branchAtual: null`, e toda escrita que depende dela é recusada. Nenhum Git roda.
- marca **`ehSubagente`** (Q3 (a)) quando a entrada traz `agent_id` ou `agent_type`, não vazios.
  Com `ehSubagente`, a decisão é exatamente a de hoje: só a lista de leitura do Git, nenhum `gh`.

Alternativa: o gancho rodar `git branch --show-current` · descartada, porque roda programa a cada
comando de agente e o Git lê configuração que a conferência não vê toda (a global).

### D3. Lista fechada por operação, e não lista de proibições

Cada operação liberada tem uma forma fechada; opção fora dela é recusada. As proibições do acordo e
do briefing viram **casos de teste**, não regras. Assim, opção nova do Git ou do `gh` é recusada sem
ninguém lembrar dela. Alternativa: listar as opções proibidas · descartada, porque o Git aceita
abreviação e ganha opção a cada versão.

| Operação (só o líder técnico) | Forma liberada | Recusado, além de toda opção fora da forma |
| --- | --- | --- |
| `git switch` | `git switch <branch>`, `git switch -c <branch>` | `-f`, `--force`, `--discard-changes`, `--orphan`, `-C`; criar `main` ou `release/…` (A6) |
| `git checkout` | só `git checkout -b <branch>` | toda outra forma, inclusive `-B` e `-- <arquivo>`; criar `main` ou `release/…` (A6) |
| `git add` | `git add [-A] [--] <caminho>…` | `-f`, `--force`, `--pathspec-from-file`, `--chmod`, caminho com trecho `.env…` (A1) |
| `git commit` | `git commit -F mensagens-do-envio/<nome>` ou `--file=` (A2) | `-m`, `--amend` (sempre: a barreira não sabe se o commit foi enviado), `--no-verify`, `-n`, `--author`, `--trailer`, `-C`, `-c`, `-a`; branch atual `main` ou `release/…` (Q13) |
| `git fetch` | `git fetch [origin [<branch>]]` | remoto que não é `origin`, refspec com `:` ou `+`, `--upload-pack` |
| `git pull` | `git pull --ff-only`, sem argumentos (Q13) | sem `--ff-only`, `--rebase`, remoto, branch, refspec, `--upload-pack` |
| `git restore` | `git restore [--staged] -- <arquivo>…` | `.`, `:/`, caminho com `*`, `?` ou `[`, `--source`, `-s`, `--pathspec-from-file` |
| `git branch` | listar, como hoje; `git branch -d <branch>` | `-D`, `--delete --force`, `-f`, `-m`, `-M`, `-c`, `-C`, criar; `-d main` e `-d release/…` |
| `git merge` | só com a Q2 (a): `git merge --no-ff --no-edit main` com `release/1.0.0` atual | toda outra |
| `git push` | D5 | D5 |

Recusadas sempre, como hoje: `reset`, `rebase`, `cherry-pick`, `stash`, `clean`, `tag`, `config`,
`update-ref`, `update-index`, `filter-branch`, `rm`, `mv`, `clone`, `init`, `apply`, `am`,
`revert`, `worktree`, `notes`, `replace`, `gc`, `prune` e o que mais não estiver na tabela.
"Arquivo do escopo" no `git restore` (acordo §3) a barreira não sabe: fica por instrução e pelas
leituras.

### D4. Escrita só como comando simples e sozinho

Uma escrita no Git ou na hospedagem só passa se for o comando inteiro: sem opção global (`-C`,
`--git-dir`, `--work-tree`, `-c`, `--no-pager`), sem atribuição de variável antes (`X=1 git push`,
`GH_REPO=… gh …`), sem separador (`;`, `&&`, `|`), sem substituição (`$(…)`, crase) e sem outro
interpretador (`bash -c`, `powershell -Command`, `cmd /c`, `node -e`). Dentro de qualquer composição,
a análise de hoje continua, e nela a escrita é recusada. Assim `git -C . push`, `bash -c "git push
…"`, `cd x && git push` e `GIT_DIR=x git push` são recusados mesmo na forma liberada. Alternativa:
analisar a escrita dentro da composição, como a leitura · descartada, porque cada interpretador
aninhado é um caminho de disfarce a mais, e duas chamadas separadas custam pouco.

### D5. O envio (Q1 (a), Q2 (a))

Liberado só: `git push origin <branch atual>` e `git push -u origin <branch atual>` (ou
`--set-upstream`), com o nome igual, letra por letra, à branch lida na D2. Recusado:

- `<branch atual>` igual a `main` ou começando com `release/`, sem diferença de maiúsculas, salvo o
  envio da `release/1.0.0` com ela atual (Q2 (a));
- remoto que não é `origin` (um endereço mandaria o repositório para fora);
- `git push` sem argumentos, `HEAD`, refspec com `:` (inclusive `HEAD:main` e `:x`, que apaga) ou
  começando com `+`;
- `--force`, `-f`, `--force-with-lease`, `--force-if-includes`, `--mirror`, `--all`, `--tags`,
  `--follow-tags`, `--delete`, `-d`, `--prune`, `--receive-pack`, `--exec`, `--no-verify`,
  `--push-option`, `-o`, `--repo` e toda outra opção.

**Limite (Q1):** protege contra destino errado, não contra trocar para uma branch velha e enviá-la.

### D6. A ferramenta da hospedagem

| Comando | Liberado | Recusado |
| --- | --- | --- |
| `gh auth status` | sem opção de token | `-t`, `--show-token`; `gh auth token` e toda outra `gh auth` |
| `gh pr view`, `gh pr checks`, `gh pr diff` | opções de leitura | `-R`, `--repo` |
| `gh pr create` | `--base main`, `--title` (a única palavra que pode vir entre aspas, A1), `--body-file mensagens-do-envio/<nome>` (A2); a cabeça é a branch atual | `--head`, `-H`, `-R`, `--repo`, branch atual `main` ou `release/…` |
| `gh pr merge` | `gh pr merge --merge` sem número (a alteração da branch atual), com `--delete-branch` (Q8 (a)) | `--admin`, `--auto`, `--disable-auto`, `--squash`, `--rebase`, número ou endereço, `-R` |
| `gh run list`, `gh run view` | opções de leitura, inclusive `--log`, `--log-failed`, `--job` | `rerun`, `cancel`, `delete`, `download`, `watch` |
| `gh api` | GET: sem `-X`/`--method`, ou com `GET` | outro método; `-f`, `-F`, `--field`, `--raw-field`, `--input` (tornam o pedido um POST; documentação do `gh api`, 16/12/2026); `graphql` (sempre POST); `--hostname`; `-R` |

Recusado inteiro: `secret`, `variable`, `repo`, `workflow`, `release`, `extension`, `alias`,
`config`, `ssh-key`, `gpg-key`, `issue`, `label`, `gist`, `codespace` e o que não estiver na tabela.
`gh pr create` e `gh pr merge` são escrita: só o líder técnico (D2). As leituras de `gh` também ficam
recusadas a subagente: a barreira dele é a de hoje.

`gh pr review` não está na lista: o agente não aprova a própria alteração. Como o `gh` usa a conta do
Gabriel, a alteração aberta é dele; se a proteção da `main` pedir revisor, nem ele aprova a própria,
e o critério 3 manda trazer como PEDE AO GABRIEL.

### D7. O que fica igual

A recusa da citação de `.claude/settings` e `.claude/ganchos`, a recusa com a pasta atual dentro de
`.claude`, a análise da leitura (formas normalizadas, profundidade, `git-<nome>`, `-c`, `GIT_*`) e a
falha fechada do gancho. A mensagem de recusa troca "Quem escreve no Git é o Gabriel" por uma que
diz o motivo e aponta o `CLAUDE.md`; a da configuração continua dizendo que mudar esses arquivos é
passo do Gabriel.

### D8. As regras de negação do `settings.json`

Passam a negar as formas diretas do que segue proibido, nas duas ferramentas (`Bash` e
`PowerShell`), para quando os ganchos estiverem desligados: `reset`, `rebase`, `cherry-pick`,
`stash`, `clean`, `tag`, `config`, `update-ref`, `update-index`, `filter-branch`, `push --force`,
`push -f`, `push --force-with-lease`, `push --delete`, `push origin main`, `push origin +`,
`commit --amend`, `branch -D`, `gh secret`, `gh variable`, `gh repo`, `gh workflow`, `gh release`,
`gh auth token`, `gh pr merge` com `--admin`, `gh api` com método de escrita; e deixam de negar o
que o acordo libera (`add`, `commit`, `push`, `switch`, `fetch`, `pull`, `restore`, `branch -d`,
`gh pr`, `gh run`, `gh api`). As de edição e a da `mcp__terminal__run_in_terminal` ficam.

**Regra de desenho:** a regra de negação vale também com os ganchos ligados, então nenhuma pode casar
com forma liberada. O `dev-frontend` entrega, para cada regra, o item do acordo que ela segura e uma
forma liberada que ela não pega. **Limite:** as regras não exprimem "só a branch atual" nem "só o
líder técnico"; com os ganchos desligados, um subagente commita. A conferência do ambiente acusa os
ganchos desligados, como hoje.

### D9. O limite conhecido, com o sentido novo

A barreira continua contra engano, não contra agente que esconde o comando (`$(printf 'g%s' it)`,
`npm run` com Git dentro). O que muda:

- **Passagem de subagente:** as leituras de hoje continuam iguais antes e depois (`git diff --cached
  --name-only` vazio, `git rev-parse HEAD`, o número de linhas de `git rev-list --all`, `git
  ls-remote origin <branch>` e a conferência do ambiente). Elas pegam um subagente que escreve por
  comando escondido, e passam a ser a defesa principal contra isso.
- **O líder técnico:** escreve de propósito, então as leituras mudam a cada commit dele. Contra um
  envio escondido dele valem: a proteção da `main` no GitHub, que recusa envio direto sem dispensa de
  administrador (spec `fundacao-e-ci`; lida por GET na sessão nova); a comparação vazia da
  homologação (Q2 (a)); e a conferência do gestor no GitHub no Portão 2. Um envio forçado escondido
  à branch da change só aparece nessa conferência.
- Escrito na §5 do `SEGURANCA.md`, no `CLAUDE.md` e no README, no lugar de "só o Gabriel faz push".

### D10. O P23 pela API de deployments

Duas formas novas na lista fechada da §5, só GET:

```bash
gh api 'repos/Liga-Academica-Liacup/portal-liacup/deployments?sha=<sha>'
gh api 'repos/Liga-Academica-Liacup/portal-liacup/deployments/<id>/statuses'
```

- `<sha>`: **40** caracteres hexadecimais, e não 7 a 40 como nas formas de `git`: o filtro da API
  compara com o sha gravado na criação, e a Vercel grava o sha inteiro (**não conferido** que a API
  não aceita prefixo; um prefixo daria lista vazia, um "não achado" falso). Vem de `git rev-parse
  HEAD` da branch, igual ao `git ls-remote origin <branch>`. Alternativa: 7 a 40 · descartada pelo
  risco do falso vazio.
- `<id>`: só algarismos, de 1 a 20, lido da primeira forma.
- Da saída se tiram `environment_url`, `state` e o autor do status. Vale só status `success` criado
  pela integração da Vercel (o nome da conta da integração é **não conferido**: o líder técnico o
  registra no primeiro uso, e ele passa a ser parte da regra). O host do `environment_url` é
  comparado letra por letra com `portal-liacup-git-<branch>-liacup1.vercel.app` **antes** de ler o
  segredo; diferente, ou rótulo cortado, o pedido para e o host vai ao Gabriel, como hoje.
- Na homologação, o `<sha>` é o de `git ls-remote origin refs/heads/release/1.0.0`.
- Alternativa: pedir ao Gabriel o painel, como hoje · é o que o briefing tira.

### D11. As conferências do CI

Na lista fechada: `gh run list --branch <branch> --limit <número>` (`<branch>` no padrão de nome de
branch, `<número>` de 1 a 50), `gh run view <id>` e `gh run view <id> --log`/`--log-failed`
(`<id>` só algarismos). A saída passa pelo mascaramento da §5 antes de ir a qualquer arquivo; o
`***` do GitHub não dispensa o mascaramento. Pedido do guardião continua recusado se citar escrita,
como hoje. A proteção da `main` se lê por `gh api 'repos/Liga-Academica-Liacup/portal-liacup/branches/main/protection'`,
também na lista. **Medido na 4.3 (16/12/2026):** essa forma devolve 404, porque a proteção é o
conjunto de regras `main-protegida`; a §5 ganhou as formas `rulesets` e `rulesets/<id>`, que o
leem (A1 da passagem final do guardião).

### D12. Os testes antes e depois da cópia (Q4 (a), Q9 (b))

- O teste de tabela continua importando `.claude/ganchos/` do repositório. Antes da cópia, o `qa`
  escreve, numa pasta fora do repositório, uma configuração do vitest que aponta esse import para o
  módulo do pacote, e um módulo invertido que importa o do pacote e nega `permitido`. O comando
  cita só a configuração, sem `.claude`. A configuração e o módulo invertido vão literais ao
  relatório e são apagados no fim.
- **RP-12:** com o módulo invertido, o teste falha (o contador mostra quantos); com o do pacote,
  passa. Até a cópia, o `npm test` do repositório fica vermelho no arquivo da barreira, declarado.
- O teste ganha uma coluna "quem chama" (líder técnico ou subagente) e casos de branch atual
  (`feat/x`, `main`, `release/1.0.0`, destacada, ilegível). O contador final diz liberados e
  barrados por grupo.
- **O diff e a cópia (Q9 (b)):** o pedido ao Gabriel traz dois blocos. O primeiro grava
  `diff -ru` entre a `main` e o pacote num arquivo da ponte, que o gestor lê. O segundo, depois do
  aceite do gestor, é o comando único de cópia, que termina com `sha256sum` dos arquivos copiados;
  a saída volta ao líder técnico e vai ao `ambiente-decidido.txt`.
- **Depois da cópia,** o mesmo teste roda contra o repositório, sem configuração temporária.

### D13. Os documentos

O acordo é a fonte; cada documento aponta para ele e traz só a regra. Lista e trechos na proposta,
item 3 e A1 a A5. A constitution sobe para 3.3, com a data (16/12/2026) e o motivo (o acordo). O
cabeçalho do `SEGURANCA.md` sobe para 3.9. O `CLAUDE.md` troca a seção 6 do modelo de entrega
(comandos para o Gabriel) pela lista do que o líder técnico roda antes do commit, e o "Pede ao
Gabriel" do cabeçalho por "Pede ao gestor", com a linha PEDE AO GABRIEL.

### D14. Revisor e guardião em duas passagens

Primeira passagem antes da cópia, sobre o diff do repositório e o pacote (lido pelas ferramentas de
leitura deles). Segunda, na sessão nova, sobre o diff final (com o `ambiente-decidido.txt` dos
arquivos copiados e o relatório), antes do archive, porque o `ambiente-decidido.txt` está na lista do
gatilho. Custo: a segunda passagem gasta a segunda rodada; um pedido de correção nela leva à terceira,
que vai ao gestor. Alternativa: uma passagem só, na sessão nova · descartada, porque um defeito na
barreira custaria outra cópia pelo Gabriel.

## Riscos

- **Agente com a conta do Gabriel.** O `gh` e o Git usam a identidade dele: o histórico não
  distingue commit de agente, e a barreira é o que separa o agente das operações de administrador.
  Mitigação: lista fechada (D3, D6), proteção da `main` e conferência do gestor.
- **Campo da entrada que muda de versão (Q3 (a)).** Se `agent_id` deixar de vir, subagente ganha
  escrita sem aviso. Mitigação: a demonstração da sessão nova; o caso fica no teste do gancho; e as
  leituras depois de cada passagem de subagente.
- **Regra de negação que casa com forma liberada** trava o líder técnico mesmo com o gancho certo.
  Mitigação: a lista da D8 e a demonstração.
- **`gh pr merge --delete-branch`** apaga a branch local por dentro, sem a barreira ver (Q8).
- **`npm test` vermelho até a cópia** (Q4 (a)), declarado.
- **A cópia errada** (arquivo trocado ou incompleto): o `sha256sum` da cópia contra o do pacote, e a
  conferência do ambiente. Volta: o Gabriel restaura da `main` no terminal dele (`git restore
  --source=main -- .claude/ganchos .claude/settings.json`) e apaga o `settings.local.json`.
- **A barreira nova travar tudo** (falha fechada demais): a sessão nova para na demonstração, e vale
  a mesma volta.

## Plano de implantação

1. `/opsx:propose`; o líder técnico grava o Portão 1 na ponte e para.
2. Portão 1 aprovado pelo gestor (as Qn que forem da seção 2 vão ao Gabriel).
3. `/opsx:apply` **com a barreira atual**: tarefas 1.1, 2.1 a 2.3 e 3.1 a 3.3. Os arquivos de
   `.claude/` ficam só em `C:\Projetos\liacup-ponte\copiar\`. Revisor e guardião, primeira passagem.
   Entrega "pronta para a cópia" na ponte; para.
4. O gestor confere o pacote e o diff (Q9 (b)) e manda ao Gabriel o comando (PEDE AO GABRIEL), com o
   pedido do aceite escrito (Q7 (a)). O Gabriel copia, devolve a saída do `sha256sum` e abre uma
   sessão nova, com a pasta marcada como confiável (o `additionalDirectories` só vale assim).
5. Sessão nova: tarefas 4.1 a 4.3 e 1.2; revisor e guardião, segunda passagem; `openspec archive`;
   conferência, busca de segredo e do `_vercel_share`; commit; `git push -u origin <branch>`;
   `gh pr create`; a prévia pela API (D10), registrada num segundo commit; CI do PR verde. Portão 2
   na ponte; para.
6. Portão 2 aprovado: `gh pr merge --merge --delete-branch`; CI do push na `main` nos 4 jobs por
   `gh run list`/`gh run view`; `git switch main`, `git pull --ff-only`, `git branch -d` se a local
   ainda existir; `git ls-remote origin <branch>` vazio. O que só se vê depois do merge vai à entrega
   final na ponte e à primeira tarefa da change seguinte, porque a `main` é protegida.

## Questões em aberto

As nove da proposta (Q1 a Q9). Nenhuma outra.
