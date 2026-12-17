# Relatório — limpeza-do-ci-e-processo

Copiado de `openspec/changes/MODELO-relatorio.md` no começo da change. Cada agente escreve a
própria seção; a do agente que não entrou recebe uma linha dizendo por quê. Número quando houver
número. Incompleto declarado incompleto.

## especificador

- **Artefatos:** `openspec/changes/limpeza-do-ci-e-processo/proposal.md`, `design.md`, `tasks.md`,
  `specs/equipe-de-agentes/spec.md` e este `relatorio.md` · 5 requisitos na spec delta
  (`equipe-de-agentes`: 1 modificado, 4 acrescentados) · **10 tarefas**. Sem `skip_specs`: o host
  da prévia, as regras da Q21 e quem aprova os prints mudam comportamento escrito na spec.
- **Dieta:** itens 1 a 7 = 18 tarefas; dividida pela regra do briefing. Itens 1 a 5 aqui; itens 6 e
  7 na `limpeza-do-ci-e-processo-2` (estimativa 10, 11 com a Qb (b)), com o inventário do item 6
  pronto na proposta: 52 linhas, 7 corrigidas aqui, 17 na `-2`, 23 fechadas, 5 à espera de Qn.
  Pacote de `.claude/`: nenhum (as 6 ressalvas da barreira fecham com motivo).
- **Questões em aberto** (opções e custo na proposta):
  - Q1, duas ressalvas do item 6 nos parágrafos que esta change reescreve: recomendo (a), corrigir
    aqui;
  - Q2, a regra geral dos prints (7 critérios): recomendo (a), não entra, fecha com motivo;
  - Q3, "mostrados a ele" e a página com texto da liga sem gabarito: recomendo (a), o Gabriel
    aprova;
  - Q4, a forma da mudança no ADR-0006: recomendo (a), emenda datada;
  - Q5, os três itens do Gabriel pelo `gh`: recomendo (a), só a forma dos ambientes; nomes dos
    segredos não, porque seria o `gh secret` por outro caminho;
  - Q6, quando as leituras do lado do GitHub acontecem: recomendo (b), também depois de cada
    passagem;
  - Q7, o P23 nesta change: recomendo (a), rodar;
  - Q8, o host da homologação: recomendo (a), a mesma regra do deployment.
  - Para a `-2`: Qa (três ressalvas em `src/` contra o critério do briefing), Qb (`.agents/`), Qc
    (medir o `GH_*` antes de fechar).
- **Incompleto:** não rodei `openspec validate` (sem terminal), nem nenhuma leitura do `gh`: a
  presença de execução `workflow_dispatch` do `Banco acordado`, a saída da forma dos ambientes e o
  host do WebKit no log ficam para o líder técnico. Não conferi que o segredo de automação abre o
  host do deployment (é a Q7). Lido só pela ferramenta de leitura, não por comando: o gancho
  (`decisao-do-git.mjs`, as formas do `gh` liberadas). Os números de linha citados são da `main`
  `8450b52` lida no disco; os caracteres dos requisitos foram contados à mão.

- **Correção depois do `validate` (código 1):** no MODIFIED, os cenários "O host é o endereço de
  branch exato" e "Host fora do padrão ou cortado pela hospedagem" voltaram com o nome da spec
  principal e o corpo pela regra nova (10 cenários, os 8 da principal mais 2); requisito em ~440
  caracteres, contados à mão.

## Portão 1 aprovado pelo gestor, 17/12/2026 20:05 — literal (`para-o-dev.md`)

> Portão 1 da `limpeza-do-ci-e-processo` **aprovado**, com a divisão: itens 1 a 5 aqui (10 tarefas), itens 6 e 7 na `limpeza-do-ci-e-processo-2`. Conferido pelo gestor no disco: branch `feat/limpeza-do-ci-e-processo`, HEAD `49e3c24acb239d803e708a366c13229cf1971f5a`, os 7 artefatos na pasta da change, a proposta com as Q1 a Q8 e o `tasks.md` com 10 tarefas. Aceitos os três desvios (divisão, commit e push antes do portão pela regra de Git 2, proposta maior por causa do inventário).
>
> ## Decisões
>
> - **Q1: (a).** As duas ressalvas (F-R3a e R6) corrigidas aqui, nas tarefas 2.1 e 3.1; a `-2` as marca como corrigidas aqui.
> - **Q2: (a).** A regra geral dos prints não entra. A linha 8 da passagem fecha com o motivo da proposta.
> - **Q3: (a).** Página com gabarito, com texto da liga ou pedida pelo Gabriel: ele aprova os prints, e a aprovação dele fica registrada antes do fechamento. As outras, o gestor no Portão 2. A spec delta fica como está.
> - **Q4: (a).** Emenda datada no fim do ADR-0006, citando o acordo e a Q11 (a).
> - **Q5: (c), com um ajuste.** Só o `gh run list --branch main --limit 50`, que já está na lista fechada; **nenhuma forma nova na §5** e nada vai ao Gabriel nesta etapa. Motivo: o Gabriel já disse ao gestor, em 17/12, depois de criar o ambiente: "ambiente criado, 1 segredo, regra só main, variável do endereço no repositório". No relatório, registre assim:
>   - botão do `Banco acordado`: visto ou não visto, pelo evento no `run list`, com a saída literal;
>   - ambiente `chave-publica-da-main`, regra só `main`, 1 segredo e a variável do endereço no repositório: **declarados pelo Gabriel ao gestor em 17/12, não vistos pelo `gh`**;
>   - aviso de falha: **não visto**.
>   O aviso de falha e a conferência dos nomes vão ao Gabriel no pedido consolidado antes da `lancamento-r1`, que eu monto. Ajuste a tarefa 1.3: sai a forma dos ambientes da §5 e a verificação `grep -c -F "/environments'" docs/SEGURANCA.md` passa a dar 0.
> - **Q6: (b).** As três leituras do lado do GitHub em toda entrega, antes do merge e depois de cada passagem de subagente.
> - **Q7: (a).** O P23 nas seis rotas pela regra nova, com o RP-12, na tarefa 2.2. Se a resposta for o login da hospedagem: parada, sem o host da branch, e a entrega vem a mim.
> - **Q8: (a).** Uma regra só: o host é o do deployment do sha, lido pela API, para change e para homologação. A liga continua com o link dela.
>
> Qa, Qb e Qc ficam para o Portão 1 da `-2`. Adianto a direção, sem decisão: Qa levar à `lancamento-r1`, Qb fechar com motivo, Qc medir antes de fechar.

## dev-frontend

Não entra: nenhum código nesta change.

## dev-dados

Não entra: sem banco.

## guardiao-visual

Não entra: nenhuma tela muda.

## qa-acessibilidade

Não entra: nenhuma verificação nova de tela; a suíte roda pelo líder técnico na 5.1.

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

- **Arquivos fora do escopo, por agente:** <agente · arquivo, ou "nenhum em nenhuma passagem">

## Líder técnico — tarefa 1.1, o P16 literal

Fonte: `C:\Projetos\liacup-ponte\historico\2026-12-17-1610-preparar-lancamento-entrega-final.md`,
"P16", copiado literal. Lido pelo líder técnico em 17/12/2026, depois do merge da
`preparar-lancamento` (`8450b52`), com
`curl -q -sS -I --max-time 20 --proto =https '<endereço>'`, a forma sem segredo da §5. A primeira
leitura, logo depois do merge, ainda pegou o deploy antigo, sem a política; 5 minutos depois, a
nova. O nonce mascarado:

```
https://www.liacup.com.br/          exit 0
HTTP/1.1 200 OK
Content-Security-Policy: default-src 'self'; script-src 'self' 'nonce-…' 'strict-dynamic'; style-src 'self' 'nonce-…' 'unsafe-hashes' 'sha256-zlqnbDt84zf1iSefLU/ImC54isoprH/MRiVZGskwexk='; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'
Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()
Referrer-Policy: strict-origin-when-cross-origin
Strict-Transport-Security: max-age=63072000
X-Content-Type-Options: nosniff

https://www.liacup.com.br/sobre     exit 0
HTTP/1.1 307 Temporary Redirect
(a mesma política e os mesmos quatro cabeçalhos)
Location: /
```

- Sem `X-Robots-Tag: noindex` nas duas. **P16 passa:** os cinco cabeçalhos, `/` 200 e `/sobre`
  307 para `/`. A linha "(a mesma política e os mesmos quatro cabeçalhos)" é resumo da ponte: a
  resposta de `/sobre` não foi copiada inteira naquela entrega.
- `Access-Control-Allow-Origin` não apareceu nas duas respostas novas (antes do deploy, `/` trazia
  `*`).
- Produção também: `/robots.txt` com `User-Agent: *` e `Disallow: /`; `/sitemap.xml` 404 (Q3 (a)
  da `preparar-lancamento`).
- Com isso o LB-07 (AS-15, média) sai da tabela da §6 do `SEGURANCA.md` e entra em "Saíram da
  lista", com data 17/12/2026, esta change e esta seção como evidência; o `guardiao-appsec` confere
  na tarefa 5.2.

## Líder técnico — tarefa 1.2, os registros que ficaram só na ponte

### Da `autonomia-dos-agentes` (o que a tarefa 1.1 da `preparar-lancamento` não registrou)

Fonte: `C:\Projetos\liacup-ponte\historico\2026-12-16-1903-autonomia-dos-agentes-entrega-final.md`,
"3. Evidência", literal:

```
gh pr view 31 --json headRefOid,baseRefName,state,mergeable
  {"baseRefName":"main","headRefOid":"39bacc271a1e40f650e5e790f1167c1cc45fcb39","mergeable":"MERGEABLE","state":"OPEN"}
git ls-remote origin refs/heads/main refs/heads/chore/autonomia-dos-agentes
  39bacc271a1e40f650e5e790f1167c1cc45fcb39	refs/heads/chore/autonomia-dos-agentes
  c5538eef4d891e05aacd7fdb37bc9f52901e2f6c	refs/heads/main
gh api repos/Liga-Academica-Liacup/portal-liacup/rulesets/21128245 --jq '[.enforcement, (.bypass_actors|length), .current_user_can_bypass, ([.rules[].type]|join(","))] | @tsv'
  active	0	never	deletion,non_fast_forward,pull_request,required_status_checks
gh pr merge 31 --merge --delete-branch   -> recusado: "gh pr merge só na forma gh pr merge --merge [--delete-branch], sem número (D6, Q8 (a))."
gh pr merge --merge --delete-branch      -> 0; o próprio gh trocou para a main, fez o fast-forward c5538ee..bc4ad91 e apagou a branch local e a remota
gh api 'repos/Liga-Academica-Liacup/portal-liacup/deployments?sha=bc4ad912e9139be21721d95630a17bd1bba490ab' --jq '.[] | [.id, .environment, .creator.login] | @tsv'
  8614509016	chave-de-servico-da-main	g-andradd
  8614484250	Production	vercel[bot]
  8614475970	segredos-da-main	g-andradd
gh api '.../deployments/8614484250/statuses' --jq ...  -> success	https://portal-liacup-hmgsrkre7-liacup1.vercel.app	vercel[bot]
gh api .../rulesets/21128245 (depois do merge)  -> active	0	never	deletion,non_fast_forward,pull_request,required_status_checks
node scripts/conferir-ambiente-local.mjs --change autonomia-dos-agentes -> 0
  arquivos comparados: 21 · iguais à main: 20 · diferentes: 1 (aceitos por decisão: 1) · ... · chaves do .git/config: 18 (fora da lista: 0) · ganchos do Claude Code: ligados
```

Recusas sem refazer, da mesma entrega: um `gh run view <id> --json ... --jq ...`, refeito como
`gh run view <id>`; um `git branch --list <padrão>`, refeito como `git branch`. As linhas com `...`
e `->` são resumo da ponte, como estavam lá.

### Da `preparar-lancamento` (o merge inteiro)

Fonte: `C:\Projetos\liacup-ponte\historico\2026-12-17-1610-preparar-lancamento-entrega-final.md`,
"3. Evidência", literal:

| Comando | Código de saída | Contadores |
| --- | --- | --- |
| `gh pr checks 32` (run `50128648905`, sha `79da195`) | 0 | Verificacoes pass (14m3s) · Vercel pass · 3 skipping |
| `gh pr view 32` antes do merge | 0 | `headRefOid` `79da195bc0c654af1fcaa548a54842c1c7f26d87` = local · `CLEAN` · `OPEN` |
| `gh pr merge --merge --delete-branch` | 0 | fast-forward local `bc4ad91..8450b52`, 77 arquivos; branch remota apagada (`ls-remote` 0 linhas) |
| `gh run view 50131549893` (push na `main`, `8450b52`) | 0 | ✓ Tipos do banco · ✓ Build para a barreira da chave · ✓ Verificacoes (12m29s) · ✓ Chave fora do pacote |

O P16 está na seção da tarefa 1.1. Buscas antes do commit da Emenda 2 (resumo da ponte): ambiente 0
· segredo 0 (commits 6, arquivos 149, achados 0) · `_vercel_share` 1, vazia · P11 em `79da195`: 1,
vazia. O deployment de produção da `8450b52` não foi lido por API naquela entrega.

**Fica como não registrado naquela entrega, e não se refaz depois:** a base do PR 32 (`baseRefName`), o sha
da `main` remota antes do merge e o conjunto de regras `21128245` antes e depois do merge. O estado
de hoje do conjunto de regras está na tarefa 1.3 e vale só como estado de hoje.

## Líder técnico — tarefa 1.3, os três itens do Gabriel (Q5 (c) com o ajuste do gestor)

`gh run list --branch main --limit 50`, 17/12/2026, código 0. As linhas do `Banco acordado`,
literais (as outras 28 são do fluxo `CI`, evento `push`):

```
completed	success	Banco acordado	Banco acordado	main	schedule	50094276602	15s	2026-12-17T15:54:11Z
completed	success	Banco acordado	Banco acordado	main	schedule	49885480570	12s	2026-12-16T19:31:49Z
```

- **Botão do `Banco acordado`: não visto.** As 2 execuções do fluxo na `main` são de evento
  `schedule` (16/12 e 17/12, as duas `success`); nenhuma `workflow_dispatch`.
- **Ambiente `chave-publica-da-main`, regra só `main`, 1 segredo e a variável do endereço no
  repositório: declarados pelo Gabriel ao gestor em 17/12, não vistos pelo `gh`.** Palavras do
  Gabriel, pelo gestor: "ambiente criado, 1 segredo, regra só main, variável do endereço no
  repositório".
- **Aviso de falha: não visto.**
- Nenhuma forma nova na §5. O aviso de falha e a conferência dos nomes vão ao Gabriel no pedido
  consolidado antes da `lancamento-r1`, que o gestor monta.

## Líder técnico — tarefas 2.1, 3.1, 3.2 e 4.1

Feitas pelo líder técnico (escopo do D8), 17/12/2026. Verificações:

| Verificação | Resultado |
| --- | --- |
| `grep -c -F 'não conferido** que a API recusa prefixo' docs/SEGURANCA.md` | 0 |
| `grep -n -F 'portal-liacup-git-' docs/SEGURANCA.md`, antes (na `main`) | 485, 492, 493: a regra do `<host>` montada pelo nome da branch |
| o mesmo, depois | 507, 508: só o endereço da branch, dito como "não é o `<host>` desta forma" |
| `grep -c -F 'push -u origin' docs/SEGURANCA.md`, antes e depois | 0 e 1 |
| `grep -c -F 'headRefOid' CLAUDE.md` · `grep -c -F 'nunca aprovação' CLAUDE.md` | 3 · 1 |
| `grep -c -F '21128245' docs/SEGURANCA.md`, antes e depois | 1 e 2 |
| `grep -c -F 'é dado' docs/SEGURANCA.md` | 2 |
| `node scripts/conferir-ambiente-local.mjs --change limpeza-do-ci-e-processo`, depois do `CLAUDE.md` | 0 · 21 comparados · 19 iguais · 2 diferentes (aceitos por decisão: 2) · chaves do `.git/config` 21 (fora da lista: 0) |
| `grep -c -F 'Emenda de' docs/ADR-0006-fonte-visual-e-validacao-humana.md` | 1 |
| `grep -c -F 'aprovação nominal de Gabriel' docs/checklist-validacao.md` | 0 |
| `grep -c -F 'limpeza-do-ci-e-processo-2' docs/PLANO-DE-DESENVOLVIMENTO.md` | 1 |
| `git diff --exit-code main -- docs/constitution.md` | 0 |
| `git diff --numstat main` | `CLAUDE.md` 20/6 · ADR-0006 11/0 · `PADROES` 1/1 · `PLANO` 2/1 · `SEGURANCA.md` 49/20 · `checklist-validacao.md` 1/1 |

As linhas removidas: no `CLAUDE.md`, a regra 7 (frase da Q15, Q1 (a)), a regra 8 (merge) e a linha
da obrigação; no `SEGURANCA.md`, o cabeçalho de versão, a linha do LB-07 na §6, e na §5 o "commit
da prévia", o `<host>`, o `<sha>` e a medição de maiúsculas; nos outros, a linha reescrita.

A chave a mais do `.git/config` (18, 19, depois 21): `branch.feat/limpeza-do-ci-e-processo.vscode-merge-base`,
escrita pelo editor aberto ao trocar de branch, e as duas do `push -u` (`remote` e `merge`).

## Líder técnico — lado do GitHub (Q6 (b))

Primeira leitura desta change, 17/12/2026, depois do push da proposta e antes de qualquer
passagem do apply:

```
git ls-remote origin refs/heads/main refs/heads/feat/limpeza-do-ci-e-processo
  49e3c24acb239d803e708a366c13229cf1971f5a	refs/heads/feat/limpeza-do-ci-e-processo
  8450b528c9e853371749e3ff520b7472d4875b96	refs/heads/main
gh api repos/Liga-Academica-Liacup/portal-liacup/rulesets/21128245 --jq '[.enforcement, (.bypass_actors|length), .current_user_can_bypass, ([.rules[].type]|join(","))] | @tsv'
  active	0	never	deletion,non_fast_forward,pull_request,required_status_checks
```

PR: sem PR nesta leitura.
