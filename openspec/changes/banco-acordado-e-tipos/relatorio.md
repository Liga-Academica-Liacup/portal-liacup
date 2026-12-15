# Relatório — banco-acordado-e-tipos

Cada agente escreve a própria seção; a do agente que não entrou recebe uma linha dizendo por quê.
Número quando houver número. Incompleto declarado incompleto.

## Registro da pausa e da retomada (item 4 do briefing)

Fonte: briefing do gestor, 14/12/2026. O líder técnico não leu as execuções do CI: a barreira do Git
recusa o `gh` a agente.

- **A pausa:** o projeto Supabase de produção (`yrmingntgzsojwnqfhmn`, plano gratuito) foi pausado
  por inatividade de 7 dias. O CI da `main` ficou vermelho desde 08/12/2026, no job `Tipos do
  banco`, nas execuções `47963025309`, `48688194584` e `49429317578` (a do push de `3cdd961`), com a
  mensagem "Project must be active and healthy".
- **A retomada:** feita pelo Gabriel no painel do Supabase, em 10/12/2026.
- **A condição do LB-01 depois da retomada** (`docs/SEGURANCA.md` §6): "Allow new users to sign up"
  e "Allow anonymous sign-ins" continuaram desligados. Confirmação do Gabriel, 10/12/2026, literal:

  > sim, estao desligados

## Líder técnico — medições antes do Portão 1, 14/12/2026

**Base do Git, antes de qualquer agente:** branch `main` · `git status --porcelain` vazio ·
`git diff --cached --name-only` vazio · `git rev-parse HEAD`
`3cdd961f30d58855bce7ad6c943d53d6cf2a30a0` · `git rev-list --all`, 139 linhas ·
`git ls-remote origin main`, o mesmo sha · `test -e .npmrc`, código 1 ·
`node scripts/conferir-ambiente-local.mjs --change banco-acordado-e-tipos`, código 0:

```
registro: ausente (banco-acordado-e-tipos)
arquivos comparados: 20 · iguais à main: 20 · diferentes: 0 (aceitos por decisão: 0) · regras de exclusão: 0 · ganchos do Git ativos: 0 · chaves do .git/config: 18 (fora da lista: 0) · ganchos do Claude Code: ligados
```

**A hipótese do gestor, medida sem gravar nada no repositório.** Os tipos foram regerados para uma
pasta temporária fora do repositório e comparados com o arquivo versionado, com o fim de linha
normalizado:

```
npx --no-install supabase gen types typescript --project-id yrmingntgzsojwnqfhmn > <pasta temporária>/tipos-regerados.ts
código 0 · 692 linhas regeradas · 679 versionadas

diff <(tr -d '\r' < src/lib/supabase/tipos.ts) <(tr -d '\r' < <pasta temporária>/tipos-regerados.ts)
código 1 · 14 linhas acrescentadas · 1 retirada

acrescentadas, agrupadas:
     13 ComputedFields: never
      1 PostgrestVersion: "14.18"
retiradas, agrupadas:
      1 PostgrestVersion: "14.15"
```

Nenhuma linha de coluna, tabela, função ou política difere. A hipótese confere em 14/12/2026; a
tarefa de regerar repete a medição no dia, porque o banco pode mudar entre hoje e o apply.

**De onde veio a mudança.** A CLI do Supabase presa no `package-lock.json` é a 2.115.0 hoje e era a
2.115.0 no commit `e1888c8` (18/11/2026), a última regeração. A saída mudou com a mesma CLI: o
gerador roda do lado do Supabase. Consequência: os tipos versionados podem ficar para trás sem
nenhuma mudança no repositório nem no esquema. A CLI avisou, na saída de erro, que existe a versão
3.6.0; trocar de versão não está no briefing e não foi proposto.

**Arquivo fora do escopo, criado e apagado pelo líder técnico:** `grep.exe.stackdump`, na raiz, às
22:00 de 14/12/2026, deixado por uma falha do `grep` do Git Bash num comando de leitura. Apagado em
seguida; o `git status` voltou a mostrar só a pasta da change. As duas leituras daquele comando que
dependiam do `grep` foram refeitas pela ferramenta de busca.

## especificador

- **Artefatos:** em `openspec/changes/banco-acordado-e-tipos/`: `proposal.md`, `design.md`,
  `tasks.md`, `specs/camada-de-dados/spec.md` e `specs/fundacao-e-ci/spec.md` · 7 requisitos (5
  acrescentados na `camada-de-dados`, com 23 cenários; 2 modificados na `fundacao-e-ci`, com 7) ·
  9 tarefas (o briefing limita a 10)
- **Questões em aberto:** seis, escritas pela recomendação (a) em todas.
  - Q1, a forma da rotina: (a) fluxo agendado do GitHub Actions, separado do CI.
  - Q2, a cadência: (a) todo dia, 3 leituras. É desvio do briefing, que diz a cada 3 dias.
  - Q3, onde mora a chave pública: (a) segredo num ambiente novo, só dela.
  - Q4, o texto do "projeto pausado": (a) o Gabriel cola as linhas da execução `47963025309`.
  - Q5, nova, por onde a rotina avisa e a quem: (a) o aviso do próprio GitHub.
  - Q6, nova, o plano §7 não cita a change: (a) linha na R1 e a linha da R2 ajustada.
- **Conflitos e correções achados:**
  - `fundacao-e-ci`: três dos quatro requisitos de segredo cobrem o job agendado como estão. Dois
    textos pedem emenda mínima, que está na spec delta: "O CI roda com as permissões mínimas" diz
    "o fluxo do CI", no singular; e o cenário "As conferências com segredo numa alteração proposta"
    fica falso para o job da rotina, que não aparece como pulado.
  - A `faq` não tem só pergunta e resposta: tem `autor_id` (migração 0004, LB-30). A leitura pede
    só a coluna `id`.
  - Nas três changes de CI lidas, o README e os `docs/` foram do líder técnico. Aqui vão para o
    `dev-frontend`, pela instrução desta passagem (`design.md`, D1).
  - O ADR-0001 (risco R1) previa rotina "a cada poucos dias" e monitor externo por e-mail. A Q2
    (a) e o descarte do monitor na Q1 divergem dele. O ADR não se edita: apontado.
- **Incompleto:**
  - `openspec validate --strict` não foi rodado por mim: não rodo comando.
  - O limite de 500 caracteres das descrições foi contado à mão, não por ferramenta.
  - A proposta tem 195 linhas, acima das 150 miradas, pelas seis questões.
  - Não conferido, e declarado no `design.md`: o que o endereço do banco responde com o projeto
    pausado (a rotina não promete nomear essa causa); se a leitura pela chave pública evita a
    pausa; se o aviso do GitHub chega; e se o projeto de teste está pausado.

## dev-frontend

- **Arquivos:** `<caminhos>` · **tokens novos:** <nome e origem, ou "nenhum">
- **Comandos:** `verificar` <código> · `npm test` <n/n> · `playwright` <n/n>
- **Melhorias de UI ou UX propostas:** <o que e por quê, ou "nenhuma">
- **Incompleto:** <o que, ou "nada">

## dev-dados

- **Migrações:** `<números>` · **tabelas:** `<nomes>`
- **Acesso por linha:** `banco:rls` <código> · políticas: <n permissões, n recusas>
- **Tipos:** `banco:tipos:check` <código>
- **Incompleto:** <o que, ou "nada">

## guardiao-visual

Não entra: a change não tem tela.

## qa-acessibilidade

- **Cobertura:** <páginas> × <larguras>
- **Medições:** axe <n> violações · rolagem horizontal <n> larguras com defeito · alvos <n>
  medidos / <n> abaixo de 44 px · foco <n> / <n> sem foco visível
- **Verificação nova demonstrada falhando:** <qual, ou "nenhuma verificação nova">
- **Defeitos:** <arquivo · largura · o que> · **sem cobertura:** <o que, ou "nada">

## revisor

- **Veredito:** <aprovado | aprovado com ressalva | reprovado>
- **Conferiu:** <n> arquivos · <n> critérios de aceite · <n> regras
- **Achados:** <arquivo · o que está errado · regra violada, ou "nenhum">
- **Não conseguiu conferir:** <o que, ou "nada">

## guardiao-appsec

O guardião não escreve: o líder técnico registra o relatório em uma tela por passagem, com a lista
de achados inteira; a saída de comando e o aceite do Gabriel vão literais.

- **Veredito:** <BLOQUEADO | APROVADO COM RESSALVAS | APROVADO> · bloqueante <n> · alta <n> ·
  média <n> · baixa <n> · informativa <n> · conferência <completa | curta (AS-01 e AS-09)>
- **Achados:** <código · severidade · confiança · arquivo:linha · cenário · critério, ou "nenhum">
- **Pedidos de comando:** <Pn · AS-xx · comando · saída literal, mascarada · código de saída; ou
  Pn · AS-xx · recusado · motivo; ou "nenhum">
- **Riscos aceitos pelo Gabriel:** <código · achado · aceite literal do Gabriel · motivo · prazo ·
  change que resolve · data, ou "nenhum">

## Líder técnico — conferência de escopo

Escopo de escrita é instrução, não trava: depois de cada passagem, o `git status` só pode mostrar
arquivos do escopo daquele agente. Escopos esperados — `especificador` `openspec/` ·
`dev-frontend` `src/` · `dev-dados` `src/` e `supabase/` · `guardiao-visual` prints da change ·
`qa-acessibilidade` `tests/` · `revisor` nenhum · `guardiao-appsec` nenhum.

- **Arquivos fora do escopo, por agente:** nenhum até o Portão 1 (uma passagem, a do
  `especificador`). O `grep.exe.stackdump` foi do líder técnico, e está registrado acima.

**Depois do `especificador`, 14/12/2026.** `git status --porcelain --untracked-files=all`: 7
arquivos, todos em `openspec/changes/banco-acordado-e-tipos/` · `git diff --cached --name-only`
vazio · `git rev-parse HEAD` `3cdd961f30d58855bce7ad6c943d53d6cf2a30a0`, `git rev-list --all` com
139 linhas e `git ls-remote origin main` com o mesmo sha, iguais aos de antes ·
`node scripts/conferir-ambiente-local.mjs --change banco-acordado-e-tipos`, código 0, com a mesma
linha de contadores (20 comparados, 20 iguais, 0 diferentes).

**Validação, pelo líder técnico:** `openspec validate banco-acordado-e-tipos --strict`, código 0
("Change 'banco-acordado-e-tipos' is valid") · `npm run verificar:specs`, código 0 ("Totals: 15
passed, 0 failed (15 items)").

**Correção do líder técnico nos artefatos, antes do Portão 1.** A instrução ao `especificador` dava
o README e os `docs/` ao `dev-frontend`, dizendo que era o precedente. Não era: nas changes de CI
anteriores, esses documentos foram do líder técnico, e o `especificador` apontou isso. O líder
técnico trocou o dono das tarefas 2.3 e 3.3, o quadro do D1 no `design.md` e a seção "Exceções de
escopo dos agentes" da proposta. Nenhum outro texto dos artefatos mudou, e a validação acima é a de
depois da correção.

**Fatos de plataforma da proposta.** Conferidos na documentação oficial em 14/12/2026 por duas
pesquisas do líder técnico (a página da pausa do plano gratuito do Supabase foi lida duas vezes, em
leituras separadas). O que a documentação não diz, ou o que é inferência, está marcado como não
conferido na proposta e no `design.md`.
