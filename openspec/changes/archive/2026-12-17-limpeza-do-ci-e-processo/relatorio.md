# Relatório — limpeza-do-ci-e-processo

Copiado de `openspec/changes/MODELO-relatorio.md` no começo da change. Cada agente escreve a
própria seção; a do agente que não entrou recebe uma linha dizendo por quê. Número quando houver
número. Incompleto declarado incompleto.

## especificador

- **Artefatos:** `openspec/changes/limpeza-do-ci-e-processo/proposal.md`, `design.md`, `tasks.md`,
  `specs/equipe-de-agentes/spec.md` e este `relatorio.md` · 5 requisitos na spec delta
  (`equipe-de-agentes`: 1 modificado, 4 acrescentados; depois da rodada 1 do `revisor`, 1 removido e
  5 acrescentados) · **10 tarefas**. Sem `skip_specs`: o host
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

### Rodada 1, 17/12/2026 (diff até `29f5555` e o relatório não commitado) · reprovado

- **Veredito:** reprovado, por um achado; os outros, ressalvas.
- **Conferiu:** 18 arquivos · 5 critérios de aceite, 8 tarefas (1.1 a 4.1 e 2.2) e Q1 a Q8.
- **Achados e o que o líder técnico fez:**
  1. `SEGURANCA.md:501-502`: o meio do host aceitava `-`, e o endereço da branch passava; a spec e
     o D4 diziam só letras e números; o RP-12 não testou o host da branch → "sem hífen" na §5 e na
     spec; o RP-12 refeito com o endereço da branch, visto passar no padrão antigo e recusado no
     novo (tarefa 2.2).
  2. spec delta: o cenário "O host é o endereço de branch exato" contradizia o próprio corpo →
     o requisito sai (REMOVED, com motivo) e volta como ADDED com nome novo e o cenário "O host é o
     da implantação do commit" (um MODIFIED não troca nome de cenário: o `validate` recusou).
  3. `CLAUDE.md` e §5 não diziam o que fazer quando o lado do GitHub muda → "diferença que a change
     não explica para o ciclo e vai ao gestor" nos dois.
  4. `CLAUDE.md`, regra 9, "Aprovação só vem da ponte", sem restrição → a do gestor, da ponte; a do
     Gabriel, da palavra dele, transcrita.
  5. atribuições: a Q21 é da `autonomia-dos-agentes` (`CLAUDE.md`, regra 10); "Q8 (a) do Portão 1
     dela" → "da `limpeza-do-ci-e-processo`" (§5) → corrigidas.
  6. o ciclo do `CLAUDE.md` sem o `headRefOid` → a linha do merge no diagrama.
  7. `EQUIPE-DE-AGENTES.md` §6 com 8 regras e o merge sem `headRefOid` → a regra 8 completada e a 9
     apontando as regras 9 e 10 do `CLAUDE.md`. **Arquivo fora do escopo do D8**, declarado na
     entrega.
  8. §5 "prévia da branch" e LB-34 → "prévia do commit da change"; o LB-34 diz que o cabeçalho não
     apareceu desde 17/12 e fica até a R3.
  9. saídas de verificação faltando → tabela abaixo.
  10. "copiado literal" com `/sobre` resumido → a frase diz "copiado como está lá"; os cinco
      cabeçalhos de `/sobre` estão também no P23 da prévia desta change (mesmo código).
  11. a `main` local contra a remota antes da busca commit a commit → lida e registrada na 2.2.
  12. a 2.2 `[ ]` → marcada.
- **Não conseguiu conferir:** nenhum resultado de comando; o arquivo de conferência do RP-12 (fora
  do repositório); a Q13 (a) da `preparar-lancamento` como base do host do deployment; as datas da
  Q11 (a) e da Q21 (a); as entregas da ponte contra a cópia.
- **Escopo:** `git status --porcelain`, índice, `HEAD` (`29f5555`), `rev-list --all` (156),
  `ls-remote` da branch e da `main`, e o conjunto `21128245` iguais antes e depois.

**Verificações que faltavam no relatório (achado 9), rodadas depois da correção:**

| Verificação | Resultado |
| --- | --- |
| `grep -c -F 'Strict-Transport-Security: max-age=63072000'` no relatório (1.1) | 4 (conta também o P23 e esta tabela; o critério é pelo menos 1) |
| `awk '/^## 6\./,/^### Saíram da lista/' docs/SEGURANCA.md \| grep -c 'LB-07'` (1.1) | 0 |
| `awk '/^### Saíram da lista/,/^## 7\./' docs/SEGURANCA.md \| grep -c 'LB-07'` (1.1) | 1 |
| `git diff --numstat main -- docs/SEGURANCA.md` (1.1, com 2.1, 3.2 e as correções) | 60 / 23: as removidas são o cabeçalho de versão, a linha do LB-07, os trechos da §5 reescritos, a frase da "prévia da branch" e a do LB-34 |
| `grep -c -F` no relatório (1.2): `8614484250` · `50131549893` · `79da195bc0c654af1fcaa548a54842c1c7f26d87` · `não registrado naquela entrega` | 3 · 2 · 2 · 2 (contam também esta tabela; o critério é pelo menos 1 em cada) |
| `grep -c -F "/environments'" docs/SEGURANCA.md` (1.3) | 0 |
| a busca, no relatório, do caminho de segredos da API (barra seguida da palavra em inglês) (1.3) | 0, medida de novo depois da rodada 2 do `revisor` (a linha anterior citava o próprio texto) |
| `npx --no-install openspec validate limpeza-do-ci-e-processo --strict` (2.1, depois das correções) | 0, "is valid" |
| `node scripts/conferir-ambiente-local.mjs --change limpeza-do-ci-e-processo` (sha256 novo do `CLAUDE.md` registrado) | 0 · 2 diferentes, aceitos por decisão: 2 |

### Rodada 2, 17/12/2026 (invocação nova, sobre o diff com as correções da rodada 1) · aprovado com ressalva

- **Veredito:** aprovado com ressalva; nada bloqueia. Os 12 achados da rodada 1 resolvidos no texto.
- **Conferiu:** 20 arquivos (13 da change, 7 de comparação) · 5 critérios, Q1 a Q8, 8 tarefas.
- **Achados e o que o líder técnico fez:**
  1. §5, cabeçalho e `<host>`: citavam a Q13 (a) da `preparar-lancamento` como base do host do
     deployment, e ela supunha o da branch → a base passa a ser a Q8 (a), "que muda o que a Q13 (a)
     supunha".
  2. relatório: a linha da busca de `/secrets` continha o próprio texto → reescrita sem o texto, e
     a busca dá 0 de novo.
  3. relatório: "o estado de hoje do conjunto de regras está na tarefa 1.3" → aponta a seção "lado
     do GitHub".
  4. §6, LB-34: o texto de um risco aceito mudou na correção do achado 8 da rodada 1, sem decisão do
     Gabriel → **revertido ao texto da `main`** (`git diff main` sem linha do LB-34). O que o achado
     8 notava (o `Access-Control-Allow-Origin` ausente desde 17/12) vai à entrega como dado.
  5. "1 modificado" na proposta, no design e no relatório → atualizados (1 removido, 5
     acrescentados).
  6. a spec sem o limite de 63 caracteres → acrescentado.
  7. pendências da etapa (5.1 e 5.2 abertas; o caminho do archive na linha do LB-07; a verificação
     da 5.1 com o `EQUIPE-DE-AGENTES.md`) → a 5.1 diz o arquivo a mais; o resto, no archive.
- **Não conseguiu conferir:** nenhum comando; o arquivo do RP-12; as entregas da ponte.
- **Escopo:** `git status --porcelain` (7 arquivos alterados), índice vazio, `HEAD` `29f5555`,
  `rev-list --all` 156, `ls-remote` da branch e da `main` e o conjunto `21128245` iguais antes e
  depois desta passagem e da do guardião.

### Rodada 3, 17/12/2026 (invocação nova, sobre `6ba8a8b` e o relatório não commitado) · aprovado com ressalva

- **Veredito:** aprovado com ressalva; nada bloqueia. O achado 1 deveria ser corrigido antes do
  archive, que levaria a contradição para `openspec/specs/`.
- **Conferiu:** 11 arquivos (9 da rodada, mais `.prettierrc` e `.prettierignore`) · as 19 correções
  declaradas (12 + 7 do revisor, 1 e 2 do guardião), Q1 a Q8 e as saídas P1 a P14. Confere: "sem
  hífen" igual na §5, na spec e no D4; o LB-34 com o texto da `main`; nenhuma frase diz mais que não
  há risco; as atribuições da Q21 e da Q8 (a).
- **Achados** (nenhum corrigido: é a terceira rodada do mesmo agente pedindo correção, e pela dieta
  a decisão vai ao gestor):
  1. `spec.md:104-105`: "aprovação só vem da ponte, pela instrução do gestor", sem restrição;
     contradiz a regra 9 do `CLAUDE.md` e o requisito "Quem aprova os prints" da própria spec.
  2. A releitura do PR depois do merge falta num cenário da spec (`spec.md:146-167`), na regra 8 do
     `EQUIPE-DE-AGENTES.md` §6 (l. 102) e na linha do merge no diagrama do ciclo (`CLAUDE.md:64`).
  3. `SEGURANCA.md:887-888`: "levados ao Gabriel no Portão 2" antes do Portão 2, e a janela
     declarada "sem cobertura" antes do aceite do Gabriel; sem o aceite, a §5 fica falsa.
  4. `design.md:124-126`: "a spec delta … modifica o requisito" ao lado da nota de REMOVED + ADDED;
     `proposal.md:176`, "(quatro acrescentados)" ambíguo ao lado de "1 removido e 5 acrescentados".
  5. P9 deste relatório: o `rev-parse main` contra o remoto não está registrado antes da busca, e os
     shas estão cortados com "…".
  6. A passagem 1 do guardião diz 11 arquivos fora o relatório; o P12 conta 14 (13 sem o
     relatório); a diferença não está explicada.
  7. "O P23 acima continua valendo" é afirmação: o P23 foi medido sobre `29f5555`, e a prévia de
     `6ba8a8b` não foi medida.
- **Não conseguiu conferir:** o diff real (sem terminal); o sha256 do `CLAUDE.md`; o arquivo do
  RP-12; nenhum resultado de comando; as leituras do lado do GitHub depois de cada passagem (o
  relatório só trazia a primeira); as entregas da ponte.
- **Escopo:** antes e depois desta passagem e da decisão do guardião, `git status --porcelain` só
  com `M openspec/changes/limpeza-do-ci-e-processo/relatorio.md`, índice vazio, `HEAD` e
  `ls-remote` da branch `6ba8a8bbfcd5991eb36bca2a6cd4a7352e893c7e`, `main`
  `8450b528c9e853371749e3ff520b7472d4875b96`, `rev-list --all` 157, o conjunto `21128245` igual
  (seção "lado do GitHub").

## guardiao-appsec

O guardião não escreve: o líder técnico registra o relatório em uma tela por passagem, com a lista
de achados inteira; a saída de comando e o aceite do Gabriel vão literais.

### Passagem 1, levantamento (checklist inteiro, passo 1), 17/12/2026 · APROVADO COM RESSALVAS, provisório

- **Veredito:** APROVADO COM RESSALVAS, provisório · bloqueante 0 · alta 0 · média 0 · baixa 2 ·
  informativa 0 · conferência completa · AS-01 e AS-15 não verificados até os pedidos P1 a P14.
- **Conferiu:** 11 arquivos do diff fora o relatório, pela contagem dele (não o abre, por regra
  própria). A lista que ele deu tem 12 nomes (7 lidos inteiros e 5 nas seções tocadas), e o diff tem
  13 fora o relatório: o que falta na lista é o `.openspec.yaml`, lido na passagem 2. A contagem 11
  é erro do relatório do guardião (explicado na correção do achado 6 do `revisor`, rodada 3). AS-02, AS-04,
  AS-07 e AS-09 sem achado; AS-03, AS-05, AS-06, AS-10 a AS-14 e AS-16 não se aplicam; AS-08 não se
  aplica se o P12 confirmar. A regra nova do `<host>` cumpre o I1 da `preparar-lancamento` e a Q23;
  nenhum caminho para o segredo ir a host fora da Vercel do projeto. A2 da `autonomia-dos-agentes`
  fechado; A3 fechado no texto; A1 em parte.
- **Achados:**
  - 1 · AS-17 com AS-09 · baixa · provável · `docs/SEGURANCA.md:884-885`, `CLAUDE.md:203-204`, contra
    o critério do A1 da `autonomia-dos-agentes` · cenário: uma sessão aninhada do Claude Code, sem
    `agent_id` e com as formas do líder técnico, roda `gh pr merge --merge` entre duas leituras; a
    produção muda antes de a diferença aparecer; a conta do `gh` é administradora · critério: a
    lacuna, com a sessão aninhada nomeada, chega ao Gabriel no Portão 2 como risco, para a decisão
    dele, transcrita literal; e a frase da proposta que dizia não haver risco fica coerente.
  - 2 · AS-17 com AS-02 · baixa · hipótese · `CLAUDE.md:189-190`, `SEGURANCA.md:883-884`, contra a
    forma `gh pr merge --merge [--delete-branch]` · cenário: entre o `gh pr view` e o merge, um
    commit enviado à branch do PR entra no merge, sem o Portão 2 · critério: merge preso ao sha de
    forma atômica (muda o gancho, passo do Gabriel), ou a entrega final compara por escrito o
    `headRefOid` do PR incorporado com o sha aprovado, e a §5 declara a janela sem cobertura.
- **O que o líder técnico fez:** achado 2, pela segunda forma do critério: o `CLAUDE.md` (regra 8) e
  a §5 mandam ler de novo o PR depois do merge e comparar com o sha aprovado, e a §5 declara a janela.
  Achado 1: a §5 nomeia a lacuna, com a sessão aninhada e a conta administradora, e a proposta deixou
  de dizer que não há risco; a lacuna vai ao Gabriel no Portão 2 (PEDE AO GABRIEL), e só o aceite
  literal dele fecha o achado.
- **Pedidos de comando:** P1 a P14, rodados pelo líder técnico em 17/12/2026, depois do commit das
  correções (`6ba8a8b`, igual ao remoto). Nonces mascarados; nenhum valor apareceu.
  - P1 · AS-15 · `curl -q -sS -I --max-time 20 --proto =https 'https://www.liacup.com.br/'` · 0 ·
    `HTTP/1.1 200 OK`, `X-Matched-Path: /em-construcao`, e os cinco:
    `Content-Security-Policy: default-src 'self'; script-src 'self' 'nonce-…' 'strict-dynamic'; style-src 'self' 'nonce-…' 'unsafe-hashes' 'sha256-zlqnbDt84zf1iSefLU/ImC54isoprH/MRiVZGskwexk='; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'`
    · `Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()` ·
    `Referrer-Policy: strict-origin-when-cross-origin` · `Strict-Transport-Security: max-age=63072000`
    · `X-Content-Type-Options: nosniff`. Sem `X-Robots-Tag` e sem `Access-Control-Allow-Origin`.
  - P2 · AS-15 · a mesma forma, `'https://www.liacup.com.br/sobre'` · 0 ·
    `HTTP/1.1 307 Temporary Redirect`, `Location: /`, a mesma política e os mesmos quatro cabeçalhos,
    linha a linha iguais aos do P1. Sem `X-Robots-Tag` e sem `Access-Control-Allow-Origin`.
  - P3 a P8 · AS-01 · `git grep -c -a --untracked -e '<texto>' -- 'openspec/changes/limpeza-do-ci-e-processo/relatorio.md'`,
    com os seis textos do pedido (não transcritos, para a busca não achar o próprio registro) ·
    código 1 e saída vazia nos seis.
  - P9 · AS-01 · a segunda forma do segredo de proteção, para
    `6ba8a8bbfcd5991eb36bca2a6cd4a7352e893c7e`, `29f5555f93d1658fc70562d01aba6d4fd6399e6e` e
    `49e3c24acb239d803e708a366c13229cf1971f5a` (os três de `git rev-list main..HEAD`) · 1, 1 e 1,
    saída vazia. A igualdade da `main` local com a remota não foi registrada antes desta busca; a
    busca foi refeita com o registro (seção "correções da rodada 3").
  - P10 (árvore) · 1, vazia. P11 (índice) · 1, vazia.
  - P12 · AS-08/AS-09 · `git diff --stat 8450b52..HEAD` · 0 · 14 arquivos, 1350 inserções e 33
    remoções: `CLAUDE.md`, 6 de `docs/` e 7 de `openspec/changes/limpeza-do-ci-e-processo/`; nenhum
    de `src/`, `public/`, `scripts/`, `.github/`, `.claude/` nem `package*.json`.
  - P13 · AS-17 · `git diff 8450b52 -- 'docs/SEGURANCA.md'` · 0 · 155 linhas, entregues inteiras ao
    guardião.
  - P14 · AS-17 · `git diff 8450b52 -- 'CLAUDE.md'` · 0 · 69 linhas, entregues inteiras ao guardião.
- **Riscos aceitos pelo Gabriel:** nenhum até aqui.

### Passagem 2, decisão (contexto limpo, com as saídas P1 a P14), 17/12/2026 · APROVADO COM RESSALVAS

- **Veredito:** APROVADO COM RESSALVAS · bloqueante 0 · alta 0 · média 0 · baixa 2 · informativa
  0. Concorda com o passo 1 da conferência proporcional.
- **Conferiu:** 13 dos 14 arquivos do P12 (não abre o relatório). AS-02, AS-05, AS-09 e AS-15 sem
  achado; AS-03, AS-04, AS-06 a AS-08, AS-10 a AS-14 e AS-16 não se aplicam; AS-01 sem achado fora
  o relatório, que fica não verificado até os pedidos P1 a P8 abaixo. A regra nova do `<host>`
  aperta a anterior. **O LB-07 pode sair da §6**, com a linha de "Saíram da lista" correta e o
  caminho trocado para o do archive no mesmo diff do archive (D1).
- **Achados:**
  - 1 · AS-17 · baixa · provável · `docs/SEGURANCA.md:887-891`, `CLAUDE.md:199-206` · o texto
    nomeia a lacuna, mas nenhum mecanismo entrou e nada a aceitou · cenário: um subagente com
    terminal, levado por texto plantado, abre uma sessão aninhada do Claude Code, que chega ao
    gancho sem `agent_id`, recebe as formas do líder técnico e usa o `gh` com a conta
    administradora; incorpora um PR ou muda o conjunto `21128245` por comando disfarçado, e a
    mudança só aparece na leitura seguinte · critério: (a) uma trava que impede a sessão aninhada
    de ter as formas do líder técnico ou a conta administradora, medida falhando e voltando
    (mudança em `.claude/ganchos/` ou `settings`, passo do Gabriel); ou (b) o aceite escrito do
    Gabriel, transcrito literal aqui, com prazo e change que resolve, e a linha na §6.
  - 2 · AS-17 · baixa · confirmado · `CLAUDE.md:189-192`, `docs/SEGURANCA.md:884-893`,
    `spec.md:146-167` · a leitura depois do merge detecta, não impede; e a spec delta ainda promete
    "SHALL incorporar só com o commit de topo igual", sem o cenário da leitura depois do merge nem a
    janela · cenário: entre o `gh pr view` e o `gh pr merge --merge`, chega um commit à branch do
    PR, o GitHub incorpora o topo novo e a Vercel publica o que o Portão 2 não viu · critério: (a)
    o merge recusado pelo próprio GitHub quando o topo difere do sha aprovado, numa forma do
    `gh pr merge` presa ao sha (mudança da barreira, passo do Gabriel, medida falhando e voltando);
    ou (b) o aceite escrito do Gabriel; nos dois casos, a spec ganha o cenário da leitura depois do
    merge, com a janela declarada, igual à §5.
- **Não verificado:** o AS-01 do relatório no estado final (decidem os P1 a P8; achado neles reabre
  o veredito como bloqueante); o P23 da 2.2 e o RP-12 do host (só no relatório; não muda o
  veredito); que os achados 1 e 2 chegam ao Gabriel no Portão 2 (o gestor confere).
- **Pedidos de comando:** P1 a P7, `git grep -c -a --untracked -e '<texto>' -- 'openspec/changes/limpeza-do-ci-e-processo/relatorio.md'`
  com os sete textos do pedido (não transcritos, pelo mesmo motivo dos P3 a P8 da passagem 1); P8, a
  terceira forma do segredo de proteção (`--untracked`). Passa com código 1 e saída vazia. Rodados
  depois desta última edição do relatório; saídas na entrega da ponte e no próximo commit.
- **Riscos aceitos pelo Gabriel:** os achados 1 e 2, em 17/12/2026, depois desta passagem (seção
  "Aceite do Gabriel (Q10)").

## Líder técnico — conferência de escopo

Escopo de escrita é instrução, não trava: depois de cada passagem, o `git status` só pode mostrar
arquivos do escopo daquele agente. Escopos esperados — `especificador` `openspec/` ·
`dev-frontend` `src/` · `dev-dados` `src/` e `supabase/` · `guardiao-visual` prints da change ·
`qa-acessibilidade` `tests/` · `revisor` nenhum · `guardiao-appsec` nenhum.

- **Arquivos fora do escopo, por agente:** <agente · arquivo, ou "nenhum em nenhuma passagem">

## Líder técnico — tarefa 1.1, o P16 literal

Fonte: `C:\Projetos\liacup-ponte\historico\2026-12-17-1610-preparar-lancamento-entrega-final.md`,
"P16", copiado como está lá (a resposta de `/sobre` já era resumo na ponte, dito abaixo). Lido pelo líder técnico em 17/12/2026, depois do merge da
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
de hoje do conjunto de regras está em "Líder técnico — lado do GitHub" e vale só como estado de hoje.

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

## Líder técnico — tarefa 2.2, o P23 na prévia pela regra nova (Q7 (a))

17/12/2026, depois do push de `29f5555`. `git rev-parse HEAD` e `git ls-remote origin
refs/heads/feat/limpeza-do-ci-e-processo`: `29f5555f93d1658fc70562d01aba6d4fd6399e6e` nos dois (40
caracteres). `curl --version`: `curl 8.7.1`. Forma da linha do `.env`, por contagem com `grep -c`,
sem ler o valor: nome `1` · aspas, `#`, vazio ou espaço depois do `=` `0` · aspas em qualquer lugar
`0` · espaço ou tab no fim depois de tirar o `\r` `0`.

As duas formas do `gh api`, código 0:

```
gh api 'repos/Liga-Academica-Liacup/portal-liacup/deployments?sha=29f5555f93d1658fc70562d01aba6d4fd6399e6e' --jq '.[] | [.id, .environment, .creator.login, .sha] | @tsv'
  8647929785	Preview	vercel[bot]	29f5555f93d1658fc70562d01aba6d4fd6399e6e
gh api 'repos/Liga-Academica-Liacup/portal-liacup/deployments/8647929785/statuses' --jq '.[] | [.state, .environment_url, .creator.login, .created_at] | @tsv'
  success	https://portal-liacup-dx6swl7zi-liacup1.vercel.app	vercel[bot]	2026-12-17T22:50:03Z
```

Um status só, `success`, de `vercel[bot]`. Host conferido pela regra antes de ler o segredo: começa
com `portal-liacup-`, termina com `-liacup1.vercel.app`, o meio `dx6swl7zi` só com minúsculas e
números, 31 caracteres antes de `.vercel.app`. **Aceito.**

A forma do `curl` com o segredo pela entrada padrão, nas seis rotas da lista única
(`src/lib/utils/paginas-publicas.json`), sobre `https://portal-liacup-dx6swl7zi-liacup1.vercel.app`,
código 0 nas seis. **O segredo de automação abre o host do deployment** (primeira medição: nenhuma
resposta de login da hospedagem). Os nonces mascarados; em `/`, a resposta inteira, e nas outras,
só as linhas de status e dos cabeçalhos conferidos:

```
== /
HTTP/1.1 200 OK
Age: 0
Cache-Control: private, no-cache, no-store, max-age=0, must-revalidate
Content-Security-Policy: default-src 'self'; script-src 'self' 'nonce-…' 'strict-dynamic'; style-src 'self' 'nonce-…' 'unsafe-hashes' 'sha256-zlqnbDt84zf1iSefLU/ImC54isoprH/MRiVZGskwexk='; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'
Content-Type: text/html; charset=utf-8
Date: Thu, 17 Dec 2026 22:50:53 GMT
Link: </_next/static/immutable/media/c7dac3dcfdb5e128-s.p.2je68ess2qfm7.woff2>; rel=preload; as="font"; crossorigin=""; nonce="…"; type="font/woff2", </_next/static/immutable/media/cb4b92673aedbbad-s.p.0jgzmitmnoe6_.woff2>; rel=preload; as="font"; crossorigin=""; nonce="…"; type="font/woff2"
Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()
Referrer-Policy: strict-origin-when-cross-origin
Server: Vercel
Strict-Transport-Security: max-age=63072000
Vary: rsc, next-router-state-tree, next-router-prefetch, next-router-segment-prefetch
X-Content-Type-Options: nosniff
X-Matched-Path: /
X-Powered-By: Next.js
X-Robots-Tag: noindex
X-Vercel-Cache: MISS
X-Vercel-Id: gru1::iad1::zdss5-1797547852192-7b284e27e8b3
== /sobre, /processo-seletivo, /projetos, /equipe, /contato (as cinco iguais, fora o X-Matched-Path)
HTTP/1.1 200 OK
Content-Security-Policy: default-src 'self'; script-src 'self' 'nonce-…' 'strict-dynamic'; style-src 'self' 'nonce-…' 'unsafe-hashes' 'sha256-zlqnbDt84zf1iSefLU/ImC54isoprH/MRiVZGskwexk='; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'
Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()
Referrer-Policy: strict-origin-when-cross-origin
Strict-Transport-Security: max-age=63072000
X-Content-Type-Options: nosniff
X-Matched-Path: /<a rota>
X-Robots-Tag: noindex
```

Seis rotas `200`, os cinco cabeçalhos e `X-Robots-Tag: noindex` nas seis.
`Access-Control-Allow-Origin`: ausente nas seis. O nonce do `Link` de `/` saiu sem máscara na tela
do líder técnico (o filtro só mascarava o da política); aqui está mascarado, e ele muda a cada
pedido.

**RP-12 da regra, sem rede** (`node` sobre um arquivo do líder técnico fora do repositório, que
aplica a conferência do `<host>` a entradas de registros já feitos), código 0:

```
ACEITA   · esta change (8647929785) · portal-liacup-dx6swl7zi-liacup1.vercel.app · segue para o curl
RECUSADA · outro sha (8613187322, 39bacc2) · portal-liacup-isw7fj3wb-liacup1.vercel.app · status de outro commit
RECUSADA · outra conta (8614509016, g-andradd) · - · status de outra conta; sem environment_url; host fora do padrão
RECUSADA · host fora do padrão · portal-liacup.vercel.app · host fora do padrão
entradas conferidas: 4 · aceitas: 1 · recusadas: 3
```

Nas três recusadas, o segredo não foi lido.

**Depois do achado 1 do `revisor`** (o meio do host aceitava `-`, e o endereço da branch passava no
padrão): a §5 passou a dizer "sem hífen", o padrão do arquivo de conferência também, e entrou a
entrada do endereço da branch. Vista falhando com o padrão antigo e recusada com o novo, código 0:

```
com hífen: ACEITA · sem hífen: RECUSADA      (host portal-liacup-git-feat-limpeza-do-ci-e-processo-liacup1)
ACEITA   · esta change (8647929785) · portal-liacup-dx6swl7zi-liacup1.vercel.app · segue para o curl
RECUSADA · outro sha (8613187322, 39bacc2) · portal-liacup-isw7fj3wb-liacup1.vercel.app · status de outro commit
RECUSADA · outra conta (8614509016, g-andradd) · - · status de outra conta; sem environment_url; host fora do padrão
RECUSADA · endereço da branch · portal-liacup-git-feat-limpeza-do-ci-e-processo-liacup1.vercel.app · host fora do padrão
RECUSADA · host fora do padrão · portal-liacup.vercel.app · host fora do padrão
entradas conferidas: 5 · aceitas: 1 · recusadas: 4
```

O host desta change (`dx6swl7zi`) passa também pelo padrão novo. O P23 acima foi medido em
`29f5555` e vale só para esse commit.

Antes da busca commit a commit (§5): `git rev-parse main` e `git ls-remote origin refs/heads/main`,
`8450b528c9e853371749e3ff520b7472d4875b96` nos dois (lido depois das buscas, na correção do achado
11 do `revisor`; a `main` não mudou desde o começo da change, pelas leituras do lado do GitHub).

As buscas do segredo, pelas formas da §5, código 1 e saída vazia nas quatro: `<rev>`
`49e3c24acb239d803e708a366c13229cf1971f5a`; `<rev>` `29f5555f93d1658fc70562d01aba6d4fd6399e6e`
(os dois de `git rev-list main..HEAD`); a árvore (`--untracked`); o índice (`--cached`).

## Líder técnico — correções da rodada 3 (Q9 (a))

Decisão do gestor, literal (`para-o-dev.md`, 2026-12-17 22:15):

> ## Q9: (a), com o limite da dieta
>
> Corrija os 7 achados do revisor. O 3 espera a Q10. Depois:
>
> 1. Meça o P23 na prévia do HEAD novo, pela regra nova (host do deployment do sha). O achado 7 deixa de existir.
> 2. Rode o revisor e o guardião uma última vez, cada um numa invocação nova, **só sobre o diff desta rodada** (`git diff 65bd541..HEAD`). Não é uma 4ª rodada completa.
> 3. Se o revisor voltar com achado de texto que não bloqueia, não corrija: registre como desvio e siga para o archive. Só volta para mim um BLOQUEADO.

A Q10 foi respondida depois (seção "Aceite do Gabriel (Q10)").

| Achado | O que mudou |
| --- | --- |
| 1 | spec: a aprovação do gestor vem da ponte, e a do Gabriel, da palavra dele, transcrita |
| 2 | a releitura do PR depois do merge: cenário novo e texto do requisito na spec, regra 8 do `EQUIPE-DE-AGENTES.md` §6, diagrama do ciclo no `CLAUDE.md` (sha256 novo no `ambiente-decidido.txt`) |
| 3 | depois do aceite: a §5 diz "aceitos pelo Gabriel em 17/12/2026, cada um com o prazo da §6", e a §6 tem as duas linhas |
| 4 | `design.md` (retira e repõe, com nome novo) e `proposal.md` (1 removido, 5 acrescentados) |
| 5 | P9 com os shas inteiros; busca refeita, abaixo |
| 6 | a contagem do guardião explicada na passagem 1 |
| 7 | a frase saiu; o P23 do commit novo é medido depois do push |

Busca commit a commit refeita, 17/12/2026. Antes dela: `git rev-parse main` e `git ls-remote origin
refs/heads/main`, `8450b528c9e853371749e3ff520b7472d4875b96` nos dois. Segunda forma da §5, código 1
e saída vazia nos quatro commits de `git rev-list main..HEAD`:
`65bd541b6952d50f7d2acf8250077bab834fdfd0`, `6ba8a8bbfcd5991eb36bca2a6cd4a7352e893c7e`,
`29f5555f93d1658fc70562d01aba6d4fd6399e6e` e `49e3c24acb239d803e708a366c13229cf1971f5a`. A forma da
linha do `.env` foi contada logo **depois** dessas quatro buscas, e não antes, como a §5 pede: nome 1,
formas erradas 0, 0 e 0.

**P23 na prévia de `2c50c4a9d4414b265b02d54bb2fcbabc41cd9012`** (achado 7), 17/12/2026 22:10, local.
`HEAD` igual ao `ls-remote` da branch. Forma da linha do `.env` contada antes: nome 1, formas erradas 0
e 0. `curl 8.7.1`. As duas formas do `gh api`, código 0:

```
gh api 'repos/Liga-Academica-Liacup/portal-liacup/deployments?sha=2c50c4a9d4414b265b02d54bb2fcbabc41cd9012' --jq '.[] | [.id, .environment, .creator.login, .sha] | @tsv'
  8650579304	Preview	vercel[bot]	2c50c4a9d4414b265b02d54bb2fcbabc41cd9012
gh api 'repos/Liga-Academica-Liacup/portal-liacup/deployments/8650579304/statuses' --jq '.[] | [.state, .environment_url, .creator.login, .created_at] | @tsv'
  success	https://portal-liacup-n2thq3fay-liacup1.vercel.app	vercel[bot]	2026-12-18T01:10:32Z
```

Host aceito pela regra antes de ler o segredo (`n2thq3fay`, sem hífen). `curl` com código 0 nas seis
rotas (`/`, `/sobre`, `/processo-seletivo`, `/projetos`, `/equipe`, `/contato`). Linhas de status e
dos cabeçalhos conferidos, iguais nas seis fora o `X-Matched-Path`, com os nonces mascarados:

```
HTTP/1.1 200 OK
Content-Security-Policy: default-src 'self'; script-src 'self' 'nonce-…' 'strict-dynamic'; style-src 'self' 'nonce-…' 'unsafe-hashes' 'sha256-zlqnbDt84zf1iSefLU/ImC54isoprH/MRiVZGskwexk='; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'
Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()
Referrer-Policy: strict-origin-when-cross-origin
Strict-Transport-Security: max-age=63072000
X-Content-Type-Options: nosniff
X-Matched-Path: /<a rota>
X-Robots-Tag: noindex
```

Vale só para esse commit. Os posteriores não foram medidos.

**A opção de prender o merge ao sha, pedida na Q10: não verificada.** A barreira recusou
`gh pr merge --help` ("gh pr merge só na forma gh pr merge --merge [--delete-branch], sem número").
A recusa não foi contornada.

## Aceite do Gabriel (Q10)

Recebido pela ponte (`para-o-dev.md`, 2026-12-17 22:20), com a pergunta e a resposta transcritas pelo
gestor. Literal:

> Pergunta do gestor ao Gabriel, 17/12/2026 22:17: "Você aceita os dois riscos: a sessão aninhada com o `gh` da sua conta de administrador até a R2, e o commit que entra logo antes do merge até a `limpeza-do-ci-e-processo-2`?"
>
> Resposta do Gabriel, 17/12/2026 22:18, literal: "sim aceito"

- **Achado 1 da passagem 2 do guardião** (sessão aninhada com o `gh` da conta administradora): aceito
  até a **R2**, antes de o banco ter dado pessoal real. Saída prevista: conta ou token sem poder de
  administrador, passo do Gabriel no GitHub. A change que resolve ainda não tem nome.
- **Achado 2 da passagem 2 do guardião** (commit novo entre o `gh pr view` e o merge): aceito até a
  **`limpeza-do-ci-e-processo-2`**. Saída prevista: a forma do merge presa ao sha, no pacote de
  `.claude/` dela, com a opção do `gh` medida antes.

## Passagem final, só sobre `git diff 65bd541..HEAD` (Q9 (a)), em `add5c27`

17/12/2026, cada um numa invocação nova. Nenhum BLOQUEADO. Pela Q9, achado de texto que não bloqueia
fica como desvio, sem correção.

**`revisor`: aprovado com ressalva, nada bloqueia.** Conferiu os 8 arquivos do diff; os 7 itens da
rodada feitos; o aceite igual ao da ponte. Achados:

- A. `docs/SEGURANCA.md:978-979`: as duas linhas novas da §6 também apontam para a pasta da change →
  **resolvido no archive**, as três linhas no mesmo diff.
- B. Faltava a busca do segredo em `2c50c4a`, `374cc73` e `add5c27` → **feita**, abaixo.
- C. A forma da linha do `.env` antes do P23 traz duas contagens de erro, e não três → desvio: faltou a
  de aspas em qualquer lugar. Contada depois: 0.
- D. A Q9 é de 22:15, e o P23 que ela pediu é de 22:10 → desvio: 22:15 é a hora escrita no cabeçalho
  da ponte; a cópia dela no `historico/` foi gravada às 22:04, pelo relógio da máquina.
- E. `design.md`, D6: ainda diz "aprovação só vem da ponte", sem separar a do Gabriel → desvio; valem
  a spec e a regra 9 do `CLAUDE.md`.

**`guardiao-appsec`: APROVADO COM RESSALVAS** · bloqueante 0 · alta 0 · média 0 · baixa 2 ·
informativa 3. As linhas da §6 não aumentam o que foi aceito, e nada afrouxa regra. Sem pedido de
comando. Achados:

- A1 · AS-17 · baixa · confirmado · `docs/SEGURANCA.md:978`: a change que resolve está "A definir na
  R2", e o motivo do aceite não aparece · cenário: a R2 começa sem nenhuma change com a troca da conta
  do `gh`, e o banco recebe dado real com a conta administradora ao alcance de uma sessão aninhada ·
  critério: a linha nomeia uma change do PLANO que cite a troca, e o registro traz o motivo.
- A2 · AS-17 · baixa · confirmado · `docs/SEGURANCA.md:979`, contra `proposal.md:195-204` e o PLANO
  (l. 122): o escopo escrito da `limpeza-do-ci-e-processo-2` não cita o merge preso ao sha e diz
  "Pacote de `.claude/`: nenhum" · cenário: a `-2` fecha sem a forma nova, e a janela continua ·
  critério: antes do Portão 1 da `-2`, o escopo dela cita o achado, a medição da opção e o pacote; e
  ela não fecha com a linha aberta sem nova decisão do Gabriel.
- A3 · AS-17 · informativa · confirmado · `docs/SEGURANCA.md:979`: a linha não diz que a leitura só
  mostra o commit depois de a produção mudar (a §5 diz) · critério: o mesmo sentido da §5 na linha.
- A4 · AS-17 · informativa · confirmado · `docs/EQUIPE-DE-AGENTES.md:68`: o diagrama do ciclo ainda não
  traz o `headRefOid`, a base e a releitura · critério: os dois diagramas com os mesmos passos.
- A5 · AS-17 · informativa · confirmado: o mesmo do A do `revisor` → **resolvido no archive**.

A1 a A4 ficam como desvio e vão ao gestor na entrega do Portão 2.

**Busca do segredo nos três commits que faltavam.** Antes dela: forma da linha do `.env`, nome 1 e
formas erradas 0, 0 e 0; `git rev-parse main` e `git ls-remote origin refs/heads/main`,
`8450b528c9e853371749e3ff520b7472d4875b96` nos dois. Segunda forma da §5, código 1 e saída vazia em
`2c50c4a9d4414b265b02d54bb2fcbabc41cd9012`, `374cc73b9e22d0011e2e6fe2fdc491fa895eafba` e
`add5c2770a102c9106f9e08a765c9479d6a4f298`.

**Escopo:** antes e depois das duas passagens, iguais: `git status` vazio, índice vazio, `HEAD` e
branch remota `add5c2770a102c9106f9e08a765c9479d6a4f298`, `main` remota
`8450b528c9e853371749e3ff520b7472d4875b96`, `rev-list --all` 161, o conjunto `21128245` igual, sem PR;
a conferência do ambiente com código 0.

## Líder técnico — tarefa 5.1, a suíte em `add5c27`

| Comando | Código | Contadores |
| --- | --- | --- |
| `npm run verificar` | 0 | todas as etapas |
| `npm test` | 0 | 30 arquivos, 2583 testes |
| `npx playwright test --trace off` | 0 | 706 passaram, 18 pulados |
| `npx --no-install openspec validate --all --strict` | 0 | 16 aprovados, 0 falhas |
| `git diff --exit-code main -- src public` | 0 | saída vazia |
| `git diff --name-only main` | 0 | 14 arquivos: os do D8, os desta pasta e o `docs/EQUIPE-DE-AGENTES.md` |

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

Leituras depois de cada passagem de subagente (especificador; revisor, rodadas 1, 2 e 3; guardião,
passagens 1 e 2), pelos mesmos comandos: o conjunto `21128245` com a mesma linha acima em todas; a
`main` remota `8450b528c9e853371749e3ff520b7472d4875b96` em todas; a branch igual ao `HEAD` local em
cada uma (`49e3c24acb239d803e708a366c13229cf1971f5a`, `29f5555f93d1658fc70562d01aba6d4fd6399e6e` e, na última, `6ba8a8bbfcd5991eb36bca2a6cd4a7352e893c7e`); sem PR.
