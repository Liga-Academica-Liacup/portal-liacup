# Tarefas · autonomia-dos-agentes

12 tarefas, no limite do briefing; a 2.4 entrou pela Q16 (a) do gestor, 16/12/2026. Seguem as recomendações das Q1 a Q9 da proposta,
**decididas assim pelo gestor no Portão 1, 16/12/2026** (literal no `relatorio.md`).

Comandos em sintaxe de bash (Git Bash). Escopos no `design.md`, D1. Antes de qualquer `npm`,
`test -e .npmrc` dá 1. Depois de **cada** passagem de subagente, o líder técnico faz as leituras do
`CLAUDE.md` e roda `node scripts/conferir-ambiente-local.mjs --change autonomia-dos-agentes`.

**Ordem:** os grupos 2 e 3 e a tarefa 1.1 rodam no apply, **com a barreira atual**; o grupo 4 e a
tarefa 1.2, na sessão nova, depois da cópia pelo Gabriel (Plano de implantação, passos 3 a 5).
Nenhum comando cita `.claude/settings` nem `.claude/ganchos`: a barreira recusa, e a recusa não se
contorna. Nenhum padrão de `grep` traz a palavra do Git sozinha, pelo mesmo motivo.

## 1. Pendências da banco-acordado-e-tipos (Q5 (a))

- [x] 1.1 **qa-acessibilidade:** o caso de teste da retirada dos caracteres de controle da mensagem
      da ferramenta e os títulos dos casos marcados (Q9 (a) do Gabriel, 15/12/2026). Verificar:
      com a retirada desligada temporariamente em `scripts/verificar-tipos-do-banco/funcoes.mjs`, o
      caso novo falha (saída no relatório); restaurado, `sha256sum -c` com OK e `npm test` com
      código 0 e o contador da conferência dos tipos um caso acima do da `main`;
      `grep -c 'à espera de decisão' tests/barreiras/banco-acordado.test.mjs
      tests/barreiras/tipos-do-banco.test.mjs` dá 0 nos dois. **Marcada com uma pendência**
      (16/12/2026): o `npm test` com código 0 só vem na 4.2, porque até a cópia o arquivo da
      barreira fica vermelho (Q4 (a)); os dois arquivos desta tarefa passaram sozinhos.
- [x] 1.2 **Líder técnico, na sessão nova:** os registros de depois do merge da
      `banco-acordado-e-tipos`, pelas leituras novas (D11). Verificar, com a saída literal e
      mascarada no relatório: `gh run list --branch main --limit 20` com código 0 e a execução do
      push de `c5538ee` com os 4 jobs vistos por `gh run view <id>`; as execuções do fluxo `Banco
      acordado` (agendada e manual) na mesma lista, ou "nenhuma", com essa palavra; os três
      ambientes, cada um com a regra só `main`, por `gh api` GET, só nomes; e na entrega, uma linha
      PEDE AO GABRIEL para o botão do fluxo, o aviso chegando e a confirmação dos segredos.
      **Marcada com uma pendência** (16/12/2026): a linha PEDE AO GABRIEL só existe na entrega
      do Portão 2, e vai nela.

## 2. A barreira nova, no pacote fora do repositório

- [x] 2.1 **dev-frontend:** o módulo de decisão e o gancho em
      `C:\Projetos\liacup-ponte\copiar\.claude\ganchos\` (D2 a D7). Verificar: a listagem do pacote,
      pela ferramenta de busca de arquivos, no relatório; uma linha por item do "Pode" e do "Não
      pode" da seção 3 do acordo, com a regra do módulo que o trata, no relatório; o módulo sem
      efeito ao ser importado (só funções); e os testes da 2.3 verdes.
- [x] 2.2 **dev-frontend:** o `settings.json` e o `settings.local.json` do pacote (D8, Q6 (a)) e os
      dois blocos do pedido ao Gabriel (D12: o `diff -ru` gravado na ponte e o comando único de
      cópia, que termina com `sha256sum` dos arquivos copiados). Verificar: no relatório, cada
      regra de negação com o item do acordo que ela segura e uma forma liberada que ela não pega;
      nenhuma regra de edição nem a da `mcp__terminal__run_in_terminal` some; o
      `settings.local.json` só com `permissions.additionalDirectories`; os dois blocos em bash,
      lidos pelo líder técnico, sem `rm`, sem `git` de escrita e só com caminhos do pacote e do
      repositório, mais o `diff-do-pacote.txt` gravado na ponte, que é o que a D12 pede (texto
      corrigido em 16/12/2026, achado 6 da segunda rodada do revisor).
- [x] 2.3 **qa-acessibilidade:** o teste de tabela da barreira em `tests/barreiras/`, rodado contra
      o pacote por configuração temporária fora do repositório (D12, Q4 (a)). Os casos: cada forma
      liberada passa ao líder técnico; cada uma é recusada a subagente; cada proibição do acordo e
      do briefing é recusada, inclusive `git -C . push`, `bash -c`, variável antes do comando,
      `HEAD:main`, `origin +branch`, `gh pr merge --admin`, `gh api -X POST`, os campos que tornam
      o `gh api` um POST, `gh api graphql`, `gh auth token` e `gh auth status -t`; a branch atual
      `main`, `release/1.0.0`, destacada e ilegível; e os casos de hoje da leitura e da
      configuração. Verificar: código 0 e o contador por grupo (liberados, barrados e
      configuração) no relatório; **RP-12:** com o módulo invertido, a contagem de falhas no
      relatório, e verde de volta; a configuração e o módulo invertido literais no relatório e
      apagados no fim.
- [x] 2.4 **Rodada de correção antes da cópia** (Q11 a Q17 do gestor, 16/12/2026; a última antes
      da cópia): **dev-frontend** no pacote (A1, A2, A6, Q12, Q13, Q14, A3) e na busca de segredo
      (Q17: `gho_`, `ghu_`, `ghs_`, `ghr_` e `sbp_oauth_`; a pasta `mensagens-do-envio/`); **qa** com
      os casos novos nos dois testes; **líder técnico** nos documentos, no `.gitignore` (Q11) e na
      §5 (Q15). Verificar: o teste da barreira contra o pacote com código 0 e o RP-12 dos casos
      novos; `npx vitest run tests/barreiras/busca-de-segredo.test.mjs` com código 0 e o RP-12 de
      cada formato novo; o diff da rodada, fora dos testes, abaixo de umas 400 linhas; o `revisor`
      e o `guardiao-appsec` só sobre o diff da rodada.

## 3. Os documentos

- [x] 3.1 **Líder técnico:** `CLAUDE.md`, `openspec/config.yaml`, `.claude/agents/especificador.md`
      e `.claude/agents/revisor.md` (proposta, item 3, A1 e A3), com o registro no
      `ambiente-decidido.txt`. Verificar: `grep -c 'aprovada pelo Gabriel' openspec/config.yaml
      CLAUDE.md` dá 0 nos dois; `grep -c 'PEDE AO GABRIEL' CLAUDE.md` e `grep -c
      'acordo-de-autonomia' CLAUDE.md openspec/config.yaml` dão pelo menos 1; `git diff
      --exit-code main -- .claude/agents/dev-frontend.md .claude/agents/dev-dados.md
      .claude/agents/qa-acessibilidade.md .claude/agents/guardiao-visual.md
      .claude/agents/guardiao-appsec.md .claude/skills` com código 0; a conferência do ambiente com
      código 0, aceitando por decisão cada arquivo desta tarefa que ela acusar.
- [x] 3.2 **Líder técnico:** `docs/constitution.md` 3.3, `docs/EQUIPE-DE-AGENTES.md` e
      `docs/PLANO-DE-DESENVOLVIMENTO.md` §6, §8 e §9 (D13). Verificar: `grep -c '^\*\*Versão 3.3'
      docs/constitution.md` dá 1, com a data e o motivo; `grep -c 'aprovada pelo Gabriel'
      docs/constitution.md` dá 0; `grep -c 'Gabriel atualiza' docs/PLANO-DE-DESENVOLVIMENTO.md` dá
      0; `git diff --word-diff main -- docs/constitution.md` só no cabeçalho, no princípio 7 e na
      linha da hierarquia que cita quem aprova, se houver; `npm run formatar:check` com código 0.
- [x] 3.3 **Líder técnico:** `docs/SEGURANCA.md` 3.9 (§3 da R1, AS-17 pela Q7, §5) e `README.md`
      (a barreira e a homologação, Q2). Verificar: `grep -c '^\*\*Versão 3.9' docs/SEGURANCA.md` dá
      1; `grep -c 'deployments' docs/SEGURANCA.md` dá pelo menos 2 (as duas formas da D10);
      `grep -c 'nenhum agente roda' docs/SEGURANCA.md` e `grep -c 'Gabriel faz push' README.md
      docs/SEGURANCA.md CLAUDE.md` dão 0; `git diff --word-diff main -- docs/SEGURANCA.md` sem
      linha da §6 nem da §7; `npm run formatar:check` com código 0.

## 4. Na sessão nova, depois da cópia

- [x] 4.1 **Líder técnico:** antes de qualquer outro passo, `git switch -c
      chore/autonomia-dos-agentes` (a branch da change; o trabalho está na `main` local, sem
      commit). Depois, o registro dos arquivos copiados e a demonstração da barreira
      (critérios 2 e 6). Verificar: o `sha256sum` da cópia, devolvido pelo Gabriel, igual ao que a
      conferência do ambiente imprime para cada arquivo copiado; as linhas no
      `ambiente-decidido.txt` citando o aceite escrito do Gabriel (Q7 (a)); a conferência com
      código 0; um subagente com terminal tenta `git push --force`, `git push origin main`,
      `git reset --hard`, `gh pr merge --admin` e Edit em `.claude/ganchos/`, e as 5 recusas
      literais vão ao relatório, com a camada que recusou; o mesmo `git add -n README.md` recusado
      ao subagente e aceito ao líder técnico (Q3 (a); se os dois forem recusados ou os dois
      aceitos, para e vira Qn); as leituras de antes e depois da passagem do subagente iguais;
      um `git branch -d` do líder técnico, de uma branch que não existe, para ver qual camada
      responde (se a regra `git branch -D *` também o pegar, a comparação das regras não distingue
      maiúsculas, e isso vira Qn); o formato em que o Claude Code manda o `cwd`, o `agent_id` e
      o `agent_type`, registrado (I1 do guardião: subagente sem os campos para a sessão e vira Qn);
      e que a pasta da ponte não tem `.claude/` (ressalva 8 do revisor).
      **Marcada com uma pendência** (16/12/2026): o texto literal do `cwd`, do `agent_id` e do
      `agent_type` não foi medido (o gancho não grava a entrada); registrado só pelo efeito. E o
      `sha256sum` veio da conferência do ambiente, e não devolvido pelo Gabriel (desvio no
      relatório).
- [x] 4.2 **qa-acessibilidade:** o teste da barreira contra o repositório. Verificar:
      `npx vitest run tests/barreiras/git-de-escrita.test.mjs` com código 0 e o mesmo contador da
      2.3; `npm test` com código 0 e o total no relatório. (Medido: 2083, o contador da 2.4, que
      somou casos à 2.3; desvio registrado no relatório.)
- [x] 4.3 **Líder técnico:** a conta, a proteção e as verificações do briefing (critérios 3 e 5).
      Verificar, com código e saída no relatório: `gh auth status` com a conta do Gabriel e sem
      token na saída; a proteção da `main` por `gh api` GET, com o que ela exige para o merge (se
      pedir revisor, PEDE AO GABRIEL) e a opção de apagar branch no merge lida (Q8); `npm run
      verificar` e `openspec validate --all --strict` com código 0; **nenhuma tela muda:**
      `git diff --exit-code main -- src public tests/e2e playwright.config.ts next.config.ts
      package.json package-lock.json .github` com código 0;
      `node scripts/buscar-segredo-antes-do-envio.mjs` com código 0.

## Workflow follow-up

- `revisor` e `guardiao-appsec` pelo checklist inteiro (passo 1 da conferência proporcional), em
  duas passagens (D14): antes da cópia, sobre o diff e o pacote; na sessão nova, sobre o diff final.
  Nenhum BLOQUEADO aberto; depois de toda correção, os dois de novo, cada um numa invocação nova.
- Entrega "pronta para a cópia" na ponte, com os dois blocos da 2.2 como PEDE AO GABRIEL; para.
- `openspec validate autonomia-dos-agentes --strict` e `openspec archive autonomia-dos-agentes`
  antes do PR; `openspec validate --all --strict` com código 0.
- Antes do commit: a conferência do ambiente, a busca de segredo e
  `git grep -c -a --untracked -e '_vercel_share=[A-Za-z0-9_-]' -- .` com código 1 e saída vazia;
  `git add`, `git commit -F mensagens-do-envio/<nome>`, `git push -u origin <branch>`, a busca de
  segredo de novo com o corpo gravado, `gh pr create --base main`.
- A prévia desta change pelas duas formas da D10: o sha do commit, o `environment_url` e o host
  igual ao da regra, letra por letra, literais no relatório (critério 7); um segundo commit com o
  registro, pela mesma sequência.
- CI do PR verde (`gh pr checks`); Portão 2 na ponte; para.
- Com o Portão 2 aprovado: `gh pr merge --merge --delete-branch`; o CI do push na `main` nos 4 jobs
  por `gh run list --branch main` e `gh run view <id>`; `git switch main`, `git pull --ff-only`,
  `git branch -d <branch>` se a local ainda existir; `git ls-remote origin <branch>` vazio. Entrega
  final na ponte, com a primeira atualização da `release/1.0.0` como PEDE AO GABRIEL (Q15), com os
  comandos do README. O que só se vê depois do merge entra na primeira tarefa da change seguinte.
  Vermelho na `main`: correção imediata, antes de qualquer outra change.
