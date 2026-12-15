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

## Portão 1 — aprovado pelo Gabriel em 14/12/2026

Texto colado pelo Gabriel na sessão do líder técnico, literal:

> Portão 1 da banco-acordado-e-tipos: aprovado pelo Gabriel em 14/12/2026. Registre as decisões
> literais no relatorio.md e na proposta antes do /opsx:apply.
>
> Decisões do Gabriel, 14/12/2026:
>
> - Q1 (a): fluxo agendado do GitHub Actions, separado do CI, sem instalar dependência.
> - Q2 (a): todo dia, 3 leituras. O desvio do briefing ("a cada 3 dias") fica aceito e registrado; o
>   ADR-0001 não muda nesta change.
> - Q3 (a): a chave pública num ambiente novo (chave-publica-da-main), só ela, regra só main. O
>   Gabriel cria o ambiente no passo 3 do Plano de implantação, antes do merge.
> - Q4 (a): as linhas literais do passo "Tipos do banco conferem com o esquema" da execução
>   47963025309 estão coladas logo abaixo deste bloco. Registre mascaradas, como diz a tarefa 2.1.
> - Q5 (a): o aviso de falha do próprio GitHub, sem issue.
> - Q6 (a): linha da change na R1 do PLANO §7 e a banco-sempre-acordado da R2 dizendo o que sobra.
>
> Ajustes:
>
> 1. O registro de depois do merge (CI da main verde nos quatro jobs, o fluxo novo acionado pelo
>    botão, a primeira execução agendada e a confirmação dos três ambientes) vai para a primeira
>    tarefa da change que vier logo depois desta, seja qual for. A próxima provável é a
>    ajustes-da-homologacao, não a lancamento-r1. Troque isso no tasks.md, no design.md e na
>    proposta.
> 2. A lista Git do Gabriel na seção 6 de toda entrega inclui, logo depois da busca de segredo e em
>    bloco próprio, a busca do link compartilhável da Vercel, que precisa dar 1 com saída vazia:
>    `git grep -c -a --untracked -e '_vercel_share=[A-Za-z0-9_-]' -- .`
>    Ela faltou na entrega do Portão 1.
>
> Evidência conferida pelo gestor no disco em 14/12: main em 3cdd961, índice vazio, 7 arquivos novos
> e 1039 linhas na pasta da change, sem o grep.exe.stackdump. CI do push de 3cdd961 (execução
> 49429317578): Verificacoes, Build para a barreira da chave e Chave fora do pacote verdes; Tipos do
> banco vermelho, como esperado. Registre no relatório.
>
> Os ajustes são só de texto nos documentos da change: o gestor confere no disco, sem nova passagem
> de revisor (Q10 da homologacao-r1). Depois, siga com o /opsx:apply.

**O que o líder técnico fez com isso, 14/12/2026:**

- **Decisões:** registradas em cada Q da proposta ("Decidido: (a)"), no cabeçalho do `design.md` e
  do `tasks.md`. A seção das exceções de escopo da proposta e o quadro do D1 passaram de "a
  aprovar" para aprovadas.
- **Ajuste 1:** trocado no critério 5 da proposta, no D9 do `design.md` e no "Workflow follow-up"
  do `tasks.md`. As duas menções à `lancamento-r1` que ficaram (Q6 (a) da proposta e D8 do
  `design.md`) dizem a posição da linha no plano, e não o destino do registro.
- **Ajuste 2:** a busca do link entrou no item da entrega do `tasks.md` e vai na seção 6 do
  Portão 2. A falta na entrega do Portão 1 foi do líder técnico: a §5 do `SEGURANCA.md` a pede "em
  toda change que toca a homologação", e esta não toca; o ajuste passa a pedi-la em toda entrega.
- **Evidência do gestor:** registrada acima, como veio. O líder técnico não leu a execução
  `49429317578`: a barreira recusa o `gh` a agente.
- **Commit da proposta:** feito e enviado pelo Gabriel. Lido antes do apply: branch
  `chore/banco-acordado-e-tipos` · `git rev-parse HEAD`
  `f7c3a8658239d407ad48fc0a4a177475ac0b1baa` ("docs: propõe a banco-acordado-e-tipos", 7 arquivos,
  1039 linhas) · `git ls-remote origin chore/banco-acordado-e-tipos`, o mesmo sha ·
  `git ls-remote origin main`, `3cdd961f30d58855bce7ad6c943d53d6cf2a30a0` · `git rev-list --all`,
  140 linhas · `git status --porcelain` e `git diff --cached --name-only` vazios · `test -e .npmrc`,
  código 1 · `node scripts/conferir-ambiente-local.mjs --change banco-acordado-e-tipos`, código 0
  (20 comparados, 20 iguais, 0 diferentes; chaves do `.git/config`: 21, fora da lista: 0; eram 18
  antes da branch nova).

**Q4 (a): as linhas não chegaram.** O texto colado termina em "siga com o /opsx:apply", sem nenhuma
linha do log da execução `47963025309` abaixo dele. O líder técnico não as inventa nem as lê por
outro caminho. As tarefas que não dependem delas seguiram (1.1, 3.1, 3.2 e 3.3).

**Q4 (a): o texto chegou em 15/12/2026.** Colado pelo Gabriel: as linhas do passo "Tipos do banco
conferem com o esquema" da execução `47963025309`, com o script antigo. Literal; o único segredo do
trecho já veio mascarado pelo próprio GitHub (`***`), e o endereço do projeto não é segredo:

```
Run npm run banco:tipos:check
  npm run banco:tipos:check
  shell: /usr/bin/bash -e {0}
  env:
    SUPABASE_ACCESS_TOKEN: ***
    NEXT_PUBLIC_SUPABASE_URL: https://yrmingntgzsojwnqfhmn.supabase.co

> portal-liacup@0.1.0 banco:tipos:check
> node scripts/verificar-tipos-do-banco.mjs


=== NAO VERIFICADO — tipos do banco ===

  linhas comparadas: 0

  Nao foi possivel regerar os tipos do projeto yrmingntgzsojwnqfhmn.

  Motivo relatado pela ferramenta:
    failed to retrieve generated types: {"message":"Project must be active and healthy."}
    Try rerunning the command with --debug to troubleshoot the error.

  Nada foi comparado, entao NADA foi provado sobre os tipos.
  Falta autenticacao: `npx supabase login` na maquina, ou o segredo
  SUPABASE_ACCESS_TOKEN no ambiente segredos-da-main, para o CI.

Error: Process completed with exit code 1.
```

É o erro que a primeira versão do script atribuía à autenticação. **Conferido pelo líder técnico
contra o script novo, 15/12/2026:** `classificarCausa` devolve `projeto pausado` para as duas linhas
da ferramenta, como vieram, e para a mesma mensagem na forma JSON que a CLI escreve quando roda sob
agente (código `LegacyGenTypesUnexpectedStatusError`); `conferir()` devolve NAO VERIFICADO, código 1,
`causa: projeto pausado`, com a mensagem literal e a orientação de retomar no painel, sem mandar
refazer o login. O reconhecimento casa: nada a corrigir em `scripts/`. O caso de teste com o texto
real é da 2.2.

**Desvio do líder técnico na ordem da tarefa 2.1, 14/12/2026.** A 2.1 pede o texto da Q4 (a)
registrado antes da passagem do `dev-frontend`. Sem ele, e para não parar a change, a passagem foi
feita com a única frase que o briefing traz da mensagem, "Project must be active and healthy", que
o D3 do `design.md` já previa como o trecho reconhecível. O que fica à espera do texto literal: a
conferência de que o reconhecimento casa com a mensagem inteira, o caso simulado do projeto pausado
na tarefa 2.2 e a caixa da 2.1, que não foi marcada. Se o texto literal não casar, o `dev-frontend`
corrige antes da 2.2.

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

**Passagem de 14/12/2026: tarefas 1.1 e 3.1.** A 2.1 não é desta passagem (espera o texto da Q4
(a)): `scripts/verificar-tipos-do-banco.mjs` não foi tocado.

- **Arquivos:** `src/lib/supabase/tipos.ts` (alterado, só pelo `npm run banco:tipos`) ·
  `scripts/manter-banco-acordado.mjs` (novo) · `scripts/manter-banco-acordado/funcoes.mjs` (novo) ·
  `.github/workflows/banco-acordado.yml` (novo) · esta seção · **tokens novos:** nenhum (sem tela)
- **Comandos, sobre o estado final:** `npm run verificar` código 0 (artefatos: 640 arquivos; ações:
  2 arquivos, 14 referências, 0 fora da regra; specs: 15 passed, 0 failed; tokens: 167 arquivos;
  chave: 529 arquivos, 0 ocorrências) · `npm test` código 0, 441 testes, 0 falhas, 25 arquivos ·
  `npx playwright test` **não rodado nesta passagem** (é a 4.1) ·
  `node scripts/buscar-segredo-antes-do-envio.mjs` código 0:
  `commits: 1 · mensagens: 1 · arquivos: 15 (dos commits: 7 · da árvore: 8 · do índice: 0) · linhas: 3226 · formatos: 6 · achados: 0`
- **Antes de qualquer `npm`:** `test -e .npmrc` código 1 · `npm config get registry`
  `https://registry.npmjs.org/` · nenhuma instalação, nenhuma dependência nova (RP-01)
- **Melhorias de UI ou UX propostas:** nenhuma (sem tela)

### 1.1 — os tipos regerados · a regra de parada NÃO disparou

Antes de regerar: `supabase/.temp/project-ref` e o identificador da `NEXT_PUBLIC_SUPABASE_URL` (lida
só essa linha do `.env`) são `yrmingntgzsojwnqfhmn`, iguais. `npm run banco:tipos`, código 0. O
arquivo regerado tem 692 linhas e 0 byte CR. A `PostgrestVersion` do dia é **14.18**.

```
$ git diff --numstat main -- src/lib/supabase/tipos.ts
14	1	src/lib/supabase/tipos.ts

$ git diff -U0 main -- src/lib/supabase/tipos.ts     (as 15 linhas que começam com um + ou um -)
-    PostgrestVersion: "14.15"
+    PostgrestVersion: "14.18"
+        ComputedFields: never
+        ComputedFields: never
+        ComputedFields: never
+        ComputedFields: never
+        ComputedFields: never
+        ComputedFields: never
+        ComputedFields: never
+        ComputedFields: never
+        ComputedFields: never
+        ComputedFields: never
+        ComputedFields: never
+        ComputedFields: never
+        ComputedFields: never

agrupadas pelo conteúdo:
      1 - PostgrestVersion: "14.15"
      1 + PostgrestVersion: "14.18"
     13 + ComputedFields: never

$ npm run banco:tipos:check                                              (código 0)
  regerado agora: 692 linha(s)
  versionado:     692 linha(s)
  linhas comparadas: 692
=== VERIFICADO — tipos do banco ===
  692 linha(s) conferidas, identicas ao esquema do projeto yrmingntgzsojwnqfhmn.

$ npm run verificar:tipos                                                (código 0)
✓ Types generated successfully
```

As 13 linhas `ComputedFields: never` entram nas linhas 31, 66, 93, 137, 180, 219, 261, 310, 354,
399, 439, 478 e 524 do arquivo novo. Nenhuma linha de coluna, tabela, função, política ou enum.

### 3.1 — a rotina e o fluxo agendado

**Cada item de "Verificar":**

- `npm run verificar:acoes`, código 0: `arquivos: 2 · referências: 14 · presas por commit: 14 ·
  locais: 0 · fora da regra: 0`. Na `main`, medido antes de criar o fluxo: `arquivos: 1 ·
  referências: 12`. São 2 a mais. As duas linhas `uses:` do arquivo novo existem iguais, letra por
  letra, no `ci.yml` (4 linhas iguais a cada uma).
- Contado em `.github/workflows/banco-acordado.yml`, fora das linhas de comentário: `permissions:`
  1 (`contents: read` 1) · `persist-credentials: false` 1 e `actions/checkout@` 1 · `secrets.` 1 ·
  `environment:` 1 · `workflow_dispatch` 1 · `pull_request` 0 · `push:` 0 · `continue-on-error` 0 ·
  `cache:` 0 · linhas `run:` 1, com `npm` ou `npx` 0. Nenhuma linha de comentário cita essas
  palavras.
- A agenda: `cron: '23 9 * * *'`, todo dia às 09:23 UTC (06:23 em Brasília), minuto diferente de 0.
- Os passos do job, na ordem: 1. `Baixar o codigo` (sem guardar a credencial) · 2. `Preparar o
  Node` (pelo `.nvmrc`, sem cache) · 3. `Tres leituras no banco de producao`
  (`run: node scripts/manter-banco-acordado.mjs`, com a URL de `vars.` e a chave de `secrets.` só
  nesse passo). Antes do passo da chave, só os dois primeiros.
- `git diff --exit-code main -- .github/workflows/ci.yml package.json package-lock.json`, código 0.
- `npm run lint`, código 0 · `npm run formatar:check`, código 0.

**Como rodar na máquina:** `node scripts/manter-banco-acordado.mjs`, na raiz, com as duas linhas no
`.env`. Códigos: 0 EXECUTADA, 1 FALHOU, 2 NAO EXECUTADA.

**Vista rodando uma vez na máquina** (o registro oficial é do `qa`, na 3.2), código 0, 1,5 s,
`stderr` vazio; a saída foi comparada com o valor da chave do `.env` antes de ser mostrada, e não
traz a chave nem trecho no formato de chave:

```
Rotina do banco — 3 leituras, cada uma de 1 linha da tabela faq, só a coluna id

  leitura 1 de 3: resposta 200 · linhas: 0
  leitura 2 de 3: resposta 200 · linhas: 0
  leitura 3 de 3: resposta 200 · linhas: 0

=== EXECUTADA — rotina do banco ===
  O banco respondeu às 3 leituras. Nada foi escrito.
  leituras: 3 · com sucesso: 3
```

**Zero linhas nas três leituras:** hoje a `faq` de produção não devolve nenhuma linha à chave
pública. É EXECUTADA, pela spec. Não foi medido se leitura de zero linhas conta como atividade.

**Para o inventário da §5 do `SEGURANCA.md` (tarefa 3.3):** leitura por nome fixo em
`scripts/manter-banco-acordado.mjs:59` (URL) e `:60` (chave); o `.env` é lido em `:51`; o único
`fetch` está em `:75`. Nenhum processo filho. O `funcoes.mjs` não tem `import`, `process.env`,
leitura de disco nem rede.

**Decisões onde o design deixava em aberto:**

1. Nomes: os sugeridos no design. Job `manter-banco-acordado`, nome `Banco acordado`;
   `timeout-minutes: 5` (o pior caso das leituras é 3 × 20 s).
2. O pedido leva a chave em dois cabeçalhos, `apikey` e `Authorization: Bearer`, e nunca no
   endereço. O endereço do pedido é montado a partir do identificador já conferido, e não do texto
   que chegou; o formato aceito é o mesmo da conferência dos tipos (aceita uma barra no fim).
3. `redirect: 'manual'`: um 302 sai como "resposta inesperada", com o código, sem segui-lo.
4. Espaço e quebra de linha em volta dos dois valores são aparados, nas duas origens.
5. **Além da spec:** chave com caractere que não cabe num cabeçalho (quebra de linha, controle,
   letra acentuada) dá NAO EXECUTADA, sem pedido. Motivo, medido: o `fetch` do Node recusa esse
   cabeçalho com uma mensagem que cita o valor inteiro. O mascaramento também cobre esse caminho.
   Se o líder técnico preferir só o que a spec lista, sai em 6 linhas.
6. Lista com mais de 1 item é "resposta inesperada" (o design diz 0 ou 1).
7. As 3 leituras são sempre feitas, mesmo depois de uma falha, sem pausa e sem repetição.
8. Toda linha impressa passa pelo mascaramento, e não só as de erro; a marca é
   `[MASCARADO · n caracteres]`. A saída não traz o endereço nem o identificador do projeto.
9. Erro que a rotina não previu: NAO EXECUTADA (2), mensagem mascarada, contadores "não apurados".
10. As mensagens citam o README pela seção "Quando o site fica esquisito num domingo" e, na NAO
    EXECUTADA, o ambiente `chave-publica-da-main`: o título e o nome precisam continuar esses.

**O projeto pausado, com fonte.** A base de conhecimento oficial do Supabase, "HTTP status codes",
seção "540 project paused", lida em 14/12/2026
(`https://supabase.com/docs/guides/troubleshooting/http-status-codes`): "The project the request
was being made against has been paused." Como a spec lista quatro causas, não criei uma quinta: a
resposta 540 sai como "resposta inesperada", com o código, e a linha acrescenta "pela documentação
do Supabase, 540 é projeto pausado". **Proposta, para o líder técnico decidir:** virar causa
própria pede emenda na spec delta. Não visto de verdade: ninguém pausou a produção.

**Ensaio fora do repositório** (não é teste da change; os testes são do `qa`): as funções com o
`fetch` de verdade contra um servidor local, em 28 execuções da rotina e 2 leituras diretas: 42
pedidos recebidos, todos `GET`, 0 conferências falhando. Vistos: 200 com 1 e com 0 linha, 401, 403, 540, 503, 200 que não é lista,
lista de 2, 302 sem seguir, tempo esgotado antes da resposta e no meio do corpo, 1 de 3 falhando,
porta fechada, nome que não existe, e 11 casos de NAO EXECUTADA com 0 pedido. O script final, com
um endereço fora do formato no ambiente, deu código 2 e nenhum pedido.

- **Incompleto:**
  - a tarefa 2.1 não foi feita: não é desta passagem;
  - `npx playwright test` não rodado nesta passagem;
  - não visto: o fluxo rodando no GitHub (só depois do merge); o job agendado passando na regra do
    ambiente; a resposta 540 de verdade; FALHOU e o tempo limite de 20 s contra o Supabase (vistos
    só contra o servidor local, com limite curto);
  - o `verificar:chave` leu o `.next` que já estava no disco: não rodei `npm run build`;
  - nenhum `*.stackdump` apareceu nesta passagem.

### Passagem 2: tarefa 2.1 — a causa e a comparação por conteúdo (14 e 15/12/2026)

- **Arquivos:** `scripts/verificar-tipos-do-banco.mjs` (alterado, 97 linhas) ·
  `scripts/verificar-tipos-do-banco/funcoes.mjs` (novo, 460 linhas, sem `import`) · este bloco.
  Nenhum outro arquivo. `npm run banco:tipos` não foi rodado, e o `tasks.md` não foi marcado.
- **Projeto pausado reconhecido só pela frase do briefing; o texto literal da Q4 (a) está
  pendente.** O trecho é `Project must be active and healthy`, sem depender de maiúsculas nem do
  resto da linha (`funcoes.mjs:138`). Nenhum outro padrão de pausa. A frase não está no binário da
  CLI (`git grep --no-index -a -c`, código 1): vem do serviço.
- **Comandos, sobre o estado final:** `test -e .npmrc` código 1 · registro
  `https://registry.npmjs.org/` · `npm run verificar` código 0 (artefatos: 640 arquivos; ações: 2
  arquivos, 14 referências, 0 fora da regra; specs: 15 passed, 0 failed; tokens: 167 arquivos;
  chave: 529 arquivos, 0 ocorrências) · `npm test` código 0, 541 testes, 0 falhas, 26 arquivos (igual
  a antes: os testes da 2.1 são do `qa`, na 2.2) · `npx playwright test` **não rodado** (não é desta
  passagem) · `node scripts/buscar-segredo-antes-do-envio.mjs` código 0:
  `commits: 1 · mensagens: 1 · arquivos: 21 (dos commits: 7 · da árvore: 14 · do índice: 0) · linhas: 7095 · formatos: 6 · achados: 0`
  (medida com este bloco já escrito; antes dele, `linhas: 6827`)
- **Nenhuma instalação, nenhuma dependência nova.** `npx` só com `--no-install`. Nenhum
  `*.stackdump` apareceu. Chamadas à CLI nesta passagem: 14, sem laço; 6 chegaram ao Supabase (3
  recusadas com token falso, 3 autenticadas, de leitura).

**Cada item de "Verificar" da 2.1:**

- mensagens reais: capturadas as duas, abaixo. Não capturada: a de acesso **ausente** (ver "Desvio");
- `npm run banco:tipos:check`: código 0, VERIFICADO, **692** linhas (o número da 1.1), visto três
  vezes: duas como agente (a última, sobre o estado final) e uma sem as variáveis de agente;
- o não verificado traz `causa:` e `linhas comparadas: 0`; o divergente traz as duas contagens
  (saídas abaixo);
- `git diff --exit-code main -- package.json package-lock.json`: código 0;
- `git diff --numstat main -- src/lib/supabase/tipos.ts`: `14 1`, como antes;
- `npm run lint`: código 0 · `npm run formatar:check`: código 0;
- **para a §5 do `SEGURANCA.md` (tarefa 2.3):** leitura da variável por nome fixo em
  `scripts/verificar-tipos-do-banco.mjs:36` (era `:56`); processo filho em `:61`, com `shell: true`
  em `:67` (era `:88`), com os mesmos argumentos e opções, sem `env:`. Leitura de disco: o `.env`
  em `:39` e o arquivo de tipos em `:83`. Mais nada: um `process.env`, um `execFileSync`, dois
  `readFileSync`. O `funcoes.mjs` não tem `import`, `process.env`, disco, rede nem processo.

**As mensagens reais da ferramenta** (CLI 2.115.0;
`npx --no-install supabase gen types typescript --project-id yrmingntgzsojwnqfhmn`, com a saída em
arquivos fora do repositório; cada variável só naquele comando; código 1 em todas). O trecho
mascarado é o exemplo de formato que a própria CLI escreve, e não um valor.

```
acesso recusado · token falso fora do formato (SUPABASE_ACCESS_TOKEN montado por concatenação)
  texto, na saída de erro:
    Invalid access token format. Must be like `[MASCARADO · 8 caracteres · 1a-humano.err:1]...1920`.
    Try rerunning the command with --debug to troubleshoot the error.
  JSON, na saída padrão:
    {"_tag":"Error","error":{"code":"LegacyInvalidAccessTokenError","message":"Invalid access token format. Must be like `[MASCARADO · 8 caracteres · 1a.out:1]...1920`."}}

acesso recusado · token falso no formato certo, recusado pelo serviço
  texto:  failed to retrieve generated types: {"message":"Invalid access token"}
          Try rerunning the command with --debug to troubleshoot the error.
  JSON:   {"_tag":"Error","error":{"code":"LegacyGenTypesUnexpectedStatusError","message":"failed to retrieve generated types: {\"message\":\"Invalid access token\"}"}}

falha de rede · HTTPS_PROXY em http://127.0.0.1:9 (porta fechada) e, de novo, num nome que não existe
  texto:  failed to get typescript types: TransportError
          Try rerunning the command with --debug to troubleshoot the error.
  JSON:   {"_tag":"Error","error":{"code":"LegacyGenTypesNetworkError","message":"failed to get typescript types: TransportError"}}
```

- **A CLI escreve o erro de dois jeitos, e isso não estava no design.** Com `AI_AGENT` e
  `CLAUDECODE` no ambiente (as duas existem na sessão do agente; não medi cada uma em separado), ela
  escreve uma linha de JSON na saída padrão e deixa a saída de erro vazia. Sem as duas, escreve
  texto colorido na saída de erro: é o que o Gabriel vê, e o que se espera do CI, que não foi visto.
  O "texto" acima foi capturado com `env -u AI_AGENT -u CLAUDECODE`, só naquele comando. O script
  novo junta as duas saídas e tira as sequências de cor.
- **A variável de ambiente vence o login local:** conferido (o D3 dizia "não conferido"). O login
  não foi tocado, e `supabase logout` não foi rodado.

**Desvio, para o líder técnico decidir: o acesso ausente.** A mensagem de quem não tem token nem
login não foi capturada: a máquina tem login, e vê-la pediria sair dele (a CLI o procura no cofre
de credenciais do Windows, lido no binário). O briefing manda, nesse caso, reconhecer só pela
documentação oficial. **Não consultei a documentação: a fonte é o binário instalado da CLI**
(`node_modules/@supabase/cli-windows-x64/bin/supabase.exe`, 3 ocorrências), que traz `Access token
not provided. Supply an access token by running supabase login or setting the
SUPABASE_ACCESS_TOKEN environment variable.` Incluí o trecho `access token not provided`
(`funcoes.mjs:141`, a segunda expressão) porque a spec pede a causa quando "o acesso falta", e é o
que o CI deve ver sem o segredo (inferência: não visto). Se valer a letra do briefing, sai uma
expressão, e o token ausente cai em "não reconhecida", com a mensagem literal.

**As saídas.** VERIFICADO, de verdade (`npm run banco:tipos:check`, código 0):

```
Tipos do banco — projeto yrmingntgzsojwnqfhmn

  regerado agora: 692 linha(s)
  versionado:     692 linha(s)

  linhas comparadas: 692

=== VERIFICADO — tipos do banco ===

  692 linha(s) conferidas, identicas ao esquema do projeto yrmingntgzsojwnqfhmn.
```

NAO VERIFICADO, **vistos de verdade** com o script novo, código 1 nos quatro: acesso (token falso
no formato certo, como agente; e fora do formato, sem as variáveis de agente) e rede (proxy em
porta fechada, das duas formas). Duas das quatro saídas:

```
=== NAO VERIFICADO — tipos do banco ===

  linhas comparadas: 0
  causa: acesso recusado ou ausente

  Não foi possível regerar os tipos do projeto yrmingntgzsojwnqfhmn.

  Mensagem da ferramenta, literal, com segredo mascarado:
    {"_tag":"Error","error":{"code":"LegacyGenTypesUnexpectedStatusError","message":"failed to retrieve generated types: {\"message\":\"Invalid access token\"}"}}

  Nada foi comparado, então NADA foi provado sobre os tipos.
  O que fazer: falta autenticação, ou ela foi recusada.
  Na máquina: rode `npx supabase login` e rode a conferência de novo.
  No CI: confira o segredo SUPABASE_ACCESS_TOKEN do ambiente segredos-da-main.
```

```
=== NAO VERIFICADO — tipos do banco ===

  linhas comparadas: 0
  causa: falha de rede

  Não foi possível regerar os tipos do projeto yrmingntgzsojwnqfhmn.

  Mensagem da ferramenta, literal, com segredo mascarado:
    failed to get typescript types: TransportError
    Try rerunning the command with --debug to troubleshoot the error.

  Nada foi comparado, então NADA foi provado sobre os tipos.
  O que fazer: a ferramenta não alcançou o serviço do Supabase. Confira a conexão e
  rode de novo.
```

NAO VERIFICADO, **só chamando a função** `conferir()`, com texto de exemplo (o fim de cada saída; o
começo é igual ao de cima). A mensagem do projeto pausado é só a frase do briefing:

```
  causa: projeto pausado
  ...
    Project must be active and healthy

  Nada foi comparado, então NADA foi provado sobre os tipos.
  O que fazer: o projeto do Supabase está pausado. Retome-o no painel do Supabase e
  rode de novo. Não refaça o login: ele não retoma um projeto pausado.
  Passo a passo: README.md, seção "Quando o site fica esquisito num domingo".

  causa: não reconhecida
  ...
    mensagem de exemplo que a conferência não conhece

  Nada foi comparado, então NADA foi provado sobre os tipos.
  O que fazer: a conferência não reconheceu a causa. Leia a mensagem da ferramenta,
  logo acima, e decida por ela.
```

DIVERGENTE, **só chamando a função**, com textos reais: o arquivo de hoje no lugar do regerado
(692 linhas) e o da `main` no lugar do versionado (679). Código 1:

```
Tipos do banco — projeto yrmingntgzsojwnqfhmn

  regerado agora: 692 linha(s)
  versionado:     679 linha(s)

  linhas comparadas: 692

=== DIVERGENTE — tipos do banco ===

  só o banco tem:      14 linha(s)
  só o versionado tem: 1 linha(s)

  Só o banco tem (5 de 14; o número é o da linha no regerado):
    linha 13: PostgrestVersion: "14.18"
    linha 31: ComputedFields: never
    linha 66: ComputedFields: never
    linha 93: ComputedFields: never
    linha 137: ComputedFields: never

  Só o versionado tem (1 de 1; o número é o da linha no arquivo versionado):
    linha 13: PostgrestVersion: "14.15"

  Ou o esquema do banco mudou, ou a plataforma mudou o que gera sem o esquema mudar,
  ou alguém editou o arquivo à mão. Rode `npm run banco:tipos`, confira o diff e
  versione o resultado.
```

**As funções de `scripts/verificar-tipos-do-banco/funcoes.mjs`, para a 2.2:**

- `mascarar(texto) → string`
- `linhasDaFerramenta(bruto) → string[]` (sem cor, mascaradas, sem linha vazia nem linha do `npm`)
- `classificarCausa(mensagem) → string` (um dos quatro valores de `CAUSA`)
- `normalizar(texto) → string` (CRLF vira LF; o fim do texto é aparado)
- `compararPorConteudo(regerado, versionado, teto = TETO_DE_LINHAS) → { linhasDoBanco,
  linhasDoVersionado, comparadas, acimaDoTeto, soNoBanco, soNoVersionado }`, com as duas listas em
  `{ numero, texto }`
- `naoVerificado({ causa, motivo, mensagem = null }) → Resultado` (`motivo` é lista de linhas)
- `semEndereco(nomeDaVariavel) → Resultado`
- `conferir({ ref, regeracao: { falhou, texto }, versionado, arquivo?, teto? }) → Resultado`
  (`versionado` é o texto do arquivo, ou `null`; `texto` são os tipos ou a mensagem da ferramenta)
- `Resultado`: `{ resultado, codigo, causa, comparadas, soNoBanco, soNoVersionado, saida, erro }`.
  `soNoBanco` e `soNoVersionado` são contagens; `saida` e `erro` são as linhas da saída padrão e da
  saída de erro.
- Constantes: `TITULO`, `RESULTADO`, `SAIDA`, `CAUSA`, `OUTRA_CAUSA`, `TETO_DE_LINHAS` (5000),
  `LINHAS_DA_MENSAGEM` (12), `LARGURA_DA_MENSAGEM` (300), `LINHAS_MOSTRADAS_POR_LADO` (5),
  `LARGURA_DA_LINHA` (90), `ARQUIVO_VERSIONADO` e `ONDE_LER`.

**Decisões onde o design deixava em aberto:**

1. **Teto: 5000 linhas por lado** (`funcoes.mjs:76`). São sete vezes as 692 de hoje. No pior caso
   medido (5000 contra 5000, nada em comum): de 0,1 a 0,2 s, com 88 MB no processo. Acima dele,
   NAO VERIFICADO, mesmo com os dois lados iguais. Aumentar é decisão de quem mantém.
2. **Acesso** (`:141`): `invalid access token` (cobre as duas mensagens capturadas) e
   `access token not provided` (o desvio acima). **Rede** (`:143`): `TransportError` e o código
   `LegacyGenTypesNetworkError`. O código `LegacyGenTypesUnexpectedStatusError` não entra: é o de
   toda resposta recusada.
3. **`causa:` em todo NAO VERIFICADO.** Quando a regeração falha, só os quatro valores da spec. As
   quatro situações em que a ferramenta não falhou ganham rótulo próprio (`OUTRA_CAUSA`): endereço
   ausente ou fora do formato, arquivo ausente, tipos vazios e acima do teto. É além da spec.
4. **A mensagem** junta a saída de erro e a saída padrão, sem cor e sem as linhas do `npm`; até 12
   linhas, e diz quantas ficaram de fora; cada linha é cortada em 300 caracteres. A causa é
   procurada na mensagem inteira, e não só no que aparece.
5. **Máscara:** os quatro formatos da rotina, com a marca `[MASCARADO · n caracteres]`, e mais o
   token com `oauth_` depois do prefixo. Toda linha impressa passa por ela.
6. **O VERIFICADO sai igual ao de antes, letra por letra** (inclusive "identicas", sem acento). O
   texto novo tem acento. Os três títulos não mudaram.
7. `process.exitCode` no lugar de `process.exit(1)`: os mesmos códigos, sem cortar a saída.
8. O arquivo versionado vazio conta 0 linha (contava 1). O texto final do divergente deixou de
   citar o "D5".
9. **Ensaio fora do repositório** (não é teste da change): 44 conferências e 3000 pares
   sorteados, comparados com outro cálculo da maior subsequência comum, 0 falha.

**Achado fora do escopo, não corrigido.** A CLI instalada aceita token pessoal com `oauth_` depois
do prefixo `sbp_` (40 hexadecimais em seguida). Medido com um valor falso, montado por
concatenação: a busca de segredo (`scripts/buscar-segredo-antes-do-envio/funcoes.mjs:29`) não o
acha, e as máscaras de `scripts/verificar-rls.mjs:63` e `scripts/manter-banco-acordado/funcoes.mjs:73`
cobrem só 9 dos 50 caracteres. A rotina não lida com esse token; a busca e o `verificar-rls` sim.

**Recusa da barreira do Git por falso positivo, 15/12/2026.** A conferência final, só com comandos
de leitura, foi recusada ("git sem operação") por causa de um rótulo de `echo`. Refeita **uma**
vez, igual, só sem o rótulo, pela exceção estreita do Gabriel de 23/11/2026 (Q14 (b) da
`inicio-completo`), e passou. Nenhuma escrita no Git foi tentada. A forma recusada (`$S` é a pasta
temporária da sessão, fora do repositório):

```
cd /c/Projetos/portal-liacup && node scripts/buscar-segredo-antes-do-envio.mjs > "$S/busca3.out" 2> "$S/busca3.err"; echo "busca de segredo: codigo $?"; node "$S/mostrar.mjs" "$(pwd -W)/scripts/verificar-tipos-do-banco/funcoes.mjs" "$S/busca3.out" | tail -3
echo "--- git"; git status --porcelain --untracked-files=all; echo "--- indice:"; git diff --cached --name-only; git rev-parse HEAD; git rev-list --all | wc -l; git diff --exit-code main -- package.json package-lock.json; echo "diff package: codigo $?"; git diff --numstat main -- src/lib/supabase/tipos.ts; ls *.stackdump 2>/dev/null; echo "stackdump: codigo $?"
npm run lint > /dev/null 2>&1; echo "lint: codigo $?"; npm run formatar:check > /dev/null 2>&1; echo "formatar:check: codigo $?"
git grep -n --untracked -E -e 'process\.env|execFileSync\(|shell: true|readFileSync\(' -- scripts/verificar-tipos-do-banco.mjs | cat; git grep -n --untracked -E -e 'TETO_DE_LINHAS = |trechos:' -- scripts/verificar-tipos-do-banco/funcoes.mjs | cat; wc -l scripts/verificar-tipos-do-banco.mjs scripts/verificar-tipos-do-banco/funcoes.mjs | cat
```

A forma refeita é a mesma, letra por letra, sem o trecho `echo "--- git"; ` do começo da segunda
linha. O que ela leu: índice vazio, `HEAD` `f7c3a8658239d407ad48fc0a4a177475ac0b1baa`, 140 linhas no
`git rev-list --all`, e no `git status` só dois caminhos a mais que no começo da passagem, os dois
arquivos do escopo.

- **Melhorias de UI ou UX propostas:** nenhuma (sem tela)
- **Incompleto:**
  - o texto literal da Q4 (a) não chegou: o projeto pausado só foi visto chamando a função, com a
    frase do briefing;
  - a mensagem de acesso ausente não foi vista rodando (o desvio acima);
  - o DIVERGENTE não foi visto com o script de ponta a ponta, só pela função: plantar a linha no
    arquivo de tipos é do `qa`, na 2.2;
  - outras falhas de rede (tempo esgotado, nome do serviço não achado) não foram vistas: só o proxy
    em porta fechada e em nome que não existe;
  - a conferência no CI (Linux, sem agente) só se vê depois do merge;
  - `npx playwright test` não rodado nesta passagem.

### Passagem 3: correções do revisor (15/12/2026)

Só comentários; nenhum comportamento mudou, nenhuma função saiu do lugar.

- `scripts/verificar-tipos-do-banco/funcoes.mjs` · o cabeçalho diz que o texto literal da Q4 (a)
  chegou em 15/12/2026 (execução `47963025309`, colado pelo Gabriel) e casa com
  `Project must be active and healthy`; o reconhecimento não mudou. A marca "ALÉM DA SPEC, À ESPERA
  DE DECISÃO DO GABRIEL" entrou junto de `OUTRA_CAUSA` e do trecho `access token not provided`, cada
  uma dizendo que sai junto com o caso marcado do teste.
- `scripts/manter-banco-acordado/funcoes.mjs` · a mesma marca em `CHAVE_QUE_CABE_NUM_PEDIDO` e no
  ramo de `faltasAntesDoPedido` que a usa.
- `scripts/manter-banco-acordado.mjs` · a mesma marca no `catch`: não é a NAO EXECUTADA da spec,
  pode vir depois de pedidos, e por isso diz "leituras: não apuradas". Vermelho e código 2 ficaram.
  **Nada foi extraído:** o ramo se testa sem rede rodando o script num processo com o `fetch`
  trocado, como no caso que já existe. Ensaio na pasta temporária, com endereço no formato e chave
  falsa: (1) `AbortSignal.timeout` trocado por um que lança, porque `montarPedido` o chama fora do
  `try`: código 2, `pedidos: 0`, a chave mascarada na mensagem; (2) `fetch` falso que devolve 200 e
  `console.log` que lança só na linha `leitura 1 de 3`: código 2, `pedidos: 1`. Os dois terminam em
  `leituras: não apuradas · com sucesso: não apurado`, iguais antes e depois dos comentários.
- Linhas sensíveis, iguais às de antes: `manter-banco-acordado.mjs` `:51` (leitura do `.env`),
  `:59` e `:60` (`process.env`), `:75` (`fetch`); `verificar-tipos-do-banco.mjs` não foi tocado
  (`:36`, `:39`, `:61`, `:83`). Os dois `funcoes.mjs` seguem sem nenhuma.

| Comando | Código | Contadores |
| --- | --- | --- |
| `test -e .npmrc` | 1 | não existe |
| `npm test` | 0 | 587 testes, 0 falhas, 27 arquivos |
| `npm run lint` | 0 | |
| `npm run formatar:check` | 0 | `All matched files use Prettier code style!` |
| `npm run banco:tipos:check` | 0 | VERIFICADO, `linhas comparadas: 692` |

- **Incompleto:** o ramo do erro não previsto continua sem caso de teste (é do `qa`); o ensaio acima
  não é teste da change. `npx playwright test` não rodado nesta passagem.

### Passagem 4: correções da segunda revisão (15/12/2026)

Só comentário e relatório; nenhum comportamento mudou.

- `scripts/manter-banco-acordado.mjs:85` · o comentário do `catch` deixou de dizer "quando existir"
  e aponta o caso que existe: o grupo marcado de `tests/barreiras/banco-acordado.test.mjs:965`
  (vai até `:1039`). O comentário continua com as mesmas 2 linhas (84–85); o arquivo segue com 92
  linhas, e `:51`, `:59`, `:60` e `:75` não mudaram.
- **Correção da decisão 8 da passagem 1.** A frase "a saída não traz o endereço nem o identificador
  do projeto" está errada. Na falha de rede, `scripts/manter-banco-acordado/funcoes.mjs:187` pega
  `erro?.cause?.message` e `:188` o imprime (mascarado e em uma linha); no `fetch` do Node essa
  mensagem traz o host, como `getaddrinfo ENOTFOUND <identificador>.supabase.co`. Não é segredo (o
  identificador já é tratado como público), e o código não mudou por isso.
- **Ponteiros atuais dos 4 comportamentos além da spec**, lidos no arquivo como está hoje. Os das
  passagens 1 e 2 ficaram velhos com os comentários da passagem 3; valem estes:

| Comportamento | Onde está agora |
| --- | --- |
| Tipos: trecho `access token not provided` | `scripts/verificar-tipos-do-banco/funcoes.mjs:153` |
| Tipos: os quatro rótulos de `OUTRA_CAUSA` | `scripts/verificar-tipos-do-banco/funcoes.mjs:69–74` |
| Rotina: chave que não cabe num cabeçalho | `scripts/manter-banco-acordado/funcoes.mjs:65` (marca) e `:71` (`CHAVE_QUE_CABE_NUM_PEDIDO`); uso em `:238–239` |
| Rotina: o erro não previsto | `scripts/manter-banco-acordado.mjs:78–92` (`catch`; marca em `:80`) |

| Comando | Código | Contadores |
| --- | --- | --- |
| `test -e .npmrc` | 1 | não existe |
| `npm test` | 0 | 589 testes, 0 falhas, 27 arquivos |
| `npm run lint` | 0 | |
| `npm run formatar:check` | 0 | `All matched files use Prettier code style!` |

- **Incompleto:** `npx playwright test` não rodado nesta passagem. Nenhum `*.stackdump` apareceu.

### Passagem 5: Q7 (c), só comentário (15/12/2026)

Só linhas de comentário entraram; nenhuma linha de código mudou (`diff` contra cópia de antes: só
acréscimos, 9 + 3 linhas no `verificar-tipos-do-banco/funcoes.mjs`, 7 no `manter-banco-acordado/funcoes.mjs`).

- `scripts/verificar-tipos-do-banco/funcoes.mjs` · a marca "ALÉM DA SPEC, À ESPERA DE DECISÃO DO
  GABRIEL" junto de `LARGURA_DA_MENSAGEM` e junto do uso em `naoVerificado`: o corte em 300
  caracteres e a retirada dos controles contra a mensagem "literal" da spec (o D3 só limita a 12
  linhas). Sai junto o caso "uma linha muito longa da ferramenta sai cortada em 300 caracteres";
  a retirada dos controles não tem caso de teste próprio.
- `scripts/manter-banco-acordado/funcoes.mjs` · a mesma marca junto de `FORMATO_DO_ENDERECO`: a barra
  no fim contra o "só `https://<identificador>.supabase.co`" do D5; o pedido é montado pelo
  identificador. Sai junto o caso "o endereço com uma barra no fim é aceito, e o pedido sai igual".
- **Linhas da §5 do `docs/SEGURANCA.md` deslocadas:** a mensagem da falha de rede saiu de `:187-188`
  para `:194-195` do `scripts/manter-banco-acordado/funcoes.mjs`.

| Comportamento além da spec | Onde está agora |
| --- | --- |
| Tipos: trecho `access token not provided` | `scripts/verificar-tipos-do-banco/funcoes.mjs:162` (marca em `:159`) |
| Tipos: os quatro rótulos de `OUTRA_CAUSA` | `scripts/verificar-tipos-do-banco/funcoes.mjs:69–74` (marca em `:64`) |
| Tipos: corte em 300 e retirada dos controles | `scripts/verificar-tipos-do-banco/funcoes.mjs:95` (marca em `:87`); uso em `:336` (marca em `:331`) |
| Rotina: chave que não cabe num cabeçalho | `scripts/manter-banco-acordado/funcoes.mjs:78` (marca em `:72`); uso em `:245–246` |
| Rotina: barra no fim do endereço | `scripts/manter-banco-acordado/funcoes.mjs:68` (marca em `:62`) |
| Rotina: o erro não previsto | `scripts/manter-banco-acordado.mjs:78–92` (`catch`; marca em `:80`), não tocado |

| Comando | Código | Contadores |
| --- | --- | --- |
| `test -e .npmrc` | 1 | não existe |
| `npm test` | 0 | 589 testes, 0 falhas, 27 arquivos |
| `npm run lint` | 0 | |
| `npm run formatar:check` | 0 | `All matched files use Prettier code style!` |

- **Incompleto:** `npx playwright test` não rodado nesta passagem. Nenhum `*.stackdump` apareceu.

## dev-dados

Não entra: o `dev-dados` começa na R2. A change não tem migração, consulta nem política, e os tipos
mudam só pelo `npm run banco:tipos`, rodado pelo `dev-frontend` (exceção aprovada no Portão 1).

## guardiao-visual

Não entra: a change não tem tela.

## qa-acessibilidade

**Passagem de 14/12/2026: tarefa 3.2.** Change sem tela: nesta passagem não há axe, largura, alvo
de toque nem Playwright. A 2.2 e a 4.1 não são desta passagem.

- **Arquivos:** `tests/barreiras/banco-acordado.test.mjs` (novo, sem arquivo de apoio) · esta seção
- **Cobertura:** as funções de `scripts/manter-banco-acordado/funcoes.mjs`, com leitura falsa (sem
  rede, sem `.env`, projeto que não existe) · o script fino, num processo · o arquivo de fluxo e o
  título da seção do README, só lidos
- **Medições:** `npm test` código 0 · 541 testes, 0 falhas, 26 arquivos (antes: 441 em 25) ·
  `casos da rotina do banco: 99`, dos quais 6 além da spec · 106 execuções conferidas (1 do script
  de verdade) · 231 pedidos falsos conferidos: 231 `GET` na `faq`, com `select=id&limit=1`, sem
  corpo, sem seguir redirecionamento e com a chave só em cabeçalho · 1287 linhas impressas
  conferidas: 0 com a chave falsa, com o corpo simulado ou com formato de chave
- **Toda execução simulada confere, além do caso:** um resultado só; o código de saída que é o
  dele; a última linha com os contadores; `leituras` igual ao número de pedidos que a leitura falsa
  recebeu; verde só com 3 pedidos e 3 sucessos; NAO EXECUTADA só com 0 pedido.
- **Os 99 casos, por grupo:** resposta boa 7 · o que cada leitura pede 6 · chave recusada 3 · falha
  de rede 7 · tempo esgotado 3 · resposta inesperada 15 · parte das leituras falha 7 · NAO
  EXECUTADA 22 · os três códigos 2 · saída sem chave nem corpo 11 · a linha do `.env` 4 · além da
  spec 6 · o fluxo agendado 3 · o script como processo 1 · varreduras 2.

**RP-12, por causa: o resultado visto com a resposta simulada.**

- **Verde, código 0:** 3 × 200 com `[]`, EXECUTADA, `linhas: 0`, 3 de 3; e 3 × 200 com 1 linha,
  `linhas: 1`, sem o conteúdo da linha.
- **Vermelho, código 1, "chave recusada":** 401 e 403, cada um com as duas chaves falsas.
- **Vermelho, código 1, "falha de rede":** a leitura falsa lança nome não achado, conexão recusada,
  conexão caída e erro sem causa; e o erro que cita a chave sai com a marca de mascarado.
- **Vermelho, código 1, "tempo esgotado":** a leitura pendente até um limite curto de verdade
  (25 ms); o erro de tempo do `fetch`, pelo nome e pelo código; e o tempo no meio do corpo.
- **Vermelho, código 1, "resposta inesperada", com o código:** 500, 503, 404, 400, 201, 302 e 540;
  200 com 7 conteúdos que não são lista; 200 com lista de 2.
- **Vermelho, código 1, parcial:** 1 de 3 falha, em cada posição, `leituras: 3 · com sucesso: 2`;
  2 de 3, `com sucesso: 1`; das 8 combinações, só 3 em 3 é verde.
- **Vermelho, código 2, NAO EXECUTADA, 0 pedido:** sem a chave e sem o endereço (4 formas de vazio
  cada), sem os dois, 11 endereços fora do formato, e a chave colada no lugar do endereço, que não
  sai.
- **Além da spec, à espera de decisão do Gabriel** (`funcoes.mjs:64` e `:231`): 6 chaves que não
  cabem num cabeçalho (quebra de linha, controle, tabulação, letra acentuada), NAO EXECUTADA,
  código 2, 0 pedido, sem a chave nem as metades dela na saída. No teste, é o grupo `ALÉM DA SPEC`
  e o `casoAlemDaSpec`: saem junto com o código, se o Gabriel mandar tirar.

**RP-12 do próprio teste, numa cópia fora do repositório** (pasta temporária do sistema; `scripts/`
não foi alterado): 41 mutantes, 40 vistos vermelhos, 1 sobrevivente; sem mutação, 100 de 100
verdes, antes e depois. Vistos vermelhos, entre outros: pedido `POST`, todas as colunas, sem
`limit`, tabela `mensagens`, seguir redirecionamento, chave no endereço, verde com falha parcial,
pedido feito com falta, corpo na saída, dois códigos iguais, leituras ao mesmo tempo, repetição que
esconde a falha, script que sai sempre com 0, e fluxo que chama outra coisa. **O sobrevivente:**
tirar o mascaramento só de `funcoes.mjs:248` não muda saída nenhuma hoje, porque o detalhe do erro
já sai mascarado em `:181`; tirando os dois, 5 testes ficam vermelhos. É segunda camada.

**A rotina vista rodando uma vez, na máquina.** `node scripts/manter-banco-acordado.mjs`, na raiz,
uma vez só, com o `.env` local lido pelo script: código 0, 1,1 s, `stderr` vazio. Saída literal:

```

Rotina do banco — 3 leituras, cada uma de 1 linha da tabela faq, só a coluna id

  leitura 1 de 3: resposta 200 · linhas: 0
  leitura 2 de 3: resposta 200 · linhas: 0
  leitura 3 de 3: resposta 200 · linhas: 0

=== EXECUTADA — rotina do banco ===
  O banco respondeu às 3 leituras. Nada foi escrito.
  leituras: 3 · com sucesso: 3
```

Cada leitura devolveu **0 linha**: a `faq` de produção não devolve linha à chave pública hoje. Não
é defeito pela spec. **A saída não traz chave:** gravada num arquivo fora do repositório e contada,
antes de ser mostrada, pela ferramenta de busca e por `git grep --no-index -c`: `eyJ` 0 ·
`sb_secret_`, `sb_publishable_`, `sbp_` e cadeia de conexão 0 · sequência de 40 ou mais caracteres
do alfabeto de chave 0 · `supabase.co` 0. Não li o `.env`: a conferência é pelo formato, e não pela
comparação com o valor.

**Comandos, sobre o estado final:** `test -e .npmrc` código 1 · `npm config get registry`
`https://registry.npmjs.org/` · `npm test` código 0 (541 testes, 0 falhas, 26 arquivos) ·
`npm run lint` código 0 · `npm run formatar:check` código 0 ·
`node scripts/buscar-segredo-antes-do-envio.mjs` código 0:
`commits: 1 · mensagens: 1 · arquivos: 16 (dos commits: 7 · da árvore: 9 · do índice: 0) · linhas: 4329 · formatos: 6 · achados: 0`
· `npx playwright test` **não rodado nesta passagem** (é a 4.1) · nenhuma instalação, nenhuma
dependência nova · nenhum `*.stackdump` apareceu.

**Teste que roda processo, para o inventário da §5 do `SEGURANCA.md`:** um só,
`tests/barreiras/banco-acordado.test.mjs:924`, um `spawnSync` do `node` com
`--input-type=module -e`, que carrega o script do próprio projeto. Tem `env:` explícito, com dois
valores falsos e mais nada: o endereço fora do formato e uma chave falsa. Não herda o ambiente de
quem roda, não lê o `.env` e não faz pedido: o `fetch` do processo é trocado por um que só conta, e
o caso confere `pedidos feitos pelo processo: 0`. **Endereço vazio não serviria:** na máquina, o
script buscaria o do `.env`, que é o de produção (`scripts/manter-banco-acordado.mjs:61` a `:64`,
como o D5 manda), e o `npm test` faria 3 pedidos de verdade. Para a tarefa 4.2: o teste cita os
dois nomes `NEXT_PUBLIC_` em `:69` e `:70`, como texto, para conferir os do módulo e os do fluxo e
montar o `env:` do processo; não tem nenhuma leitura de `process.env`.

- **Defeitos:** nenhum. Todo cenário testável da spec é cumprido pelo código.
- **Sem cobertura:**
  - FALHOU contra o Supabase de verdade, a resposta 540 de verdade e o tempo limite de 20 s de
    verdade: não vistos, só com resposta simulada. O que foi conferido do limite: cada pedido nasce
    com 20 000 ms, e um limite curto de verdade dá "tempo esgotado";
  - os códigos do script fino: o 2 visto no teste e o 0 visto na máquina; o 1 só nas funções. O
    ramo do erro não previsto (`scripts/manter-banco-acordado.mjs:78` a `:84`) não tem caso, e a
    leitura do `.env` pelo script só foi exercitada pela execução na máquina;
  - que a linha lida é "publicada": depende da política do banco, e não do pedido. Não medido
    aqui;
  - o cenário "O aviso de uma execução vermelha" e o fluxo rodando no GitHub: só depois do merge;
  - não medido: se leitura de zero linhas conta como atividade no Supabase.
- **Incompleto:** `npx playwright test` não rodado nesta passagem; a 2.2 e a 4.1 não são desta
  passagem.

### Passagem 2: tarefa 2.2 — os testes da conferência dos tipos (15/12/2026)

Change sem tela: sem axe, largura nem Playwright. `npm run banco:tipos` não foi rodado; o
`tasks.md` não foi marcado; `scripts/` não foi alterado.

- **Arquivos:** `tests/barreiras/tipos-do-banco.test.mjs` (novo, 900 linhas) · este bloco ·
  `src/lib/supabase/tipos.ts` alterado só durante a demonstração e restaurado por cópia
  (`sha256sum -c` OK, abaixo).
- **Medições:** `npm test` código 0 · **584 testes, 0 falhas, 27 arquivos** (antes: 541 em 26) ·
  `casos da conferência dos tipos: 42` (43 testes: o último só confere que houve caso) · 63
  resultados conferidos (VERIFICADO 5 · DIVERGENTE 6 · NAO VERIFICADO 52) · 980 linhas impressas
  conferidas: 0 com segredo falso, metade dele, formato de JWT ou sequência de cor.
- **Os 42 casos, por grupo:** projeto pausado 5 · acesso recusado 7 · falha de rede 3 · não
  reconhecida 4 · a mensagem literal e mascarada 6 · tipos vazios 2 · a comparação por conteúdo 7 ·
  os códigos de saída 1 · o script como processo 1 · além da spec 5 · a varredura 1.
- **Todo resultado confere, além do caso:** um título só; o código que é o dele (0 só no
  VERIFICADO, escrito no teste e não lido do módulo); no NAO VERIFICADO, `linhas comparadas: 0`,
  uma linha `causa:` e a saída padrão vazia; no DIVERGENTE, as duas contagens impressas.

**Por causa, o resultado visto** (simulado: com as mensagens reais da CLI 2.115.0, nas duas formas;
de verdade: o script novo, na forma de humano, sem `AI_AGENT`/`CLAUDECODE`):

| Causa | Simulado | De verdade, na máquina |
| --- | --- | --- |
| projeto pausado | NAO VERIFICADO, código 1, em texto, em JSON e sozinha; retomar no painel, sem `npx supabase login`; vence o acesso quando as duas frases vêm juntas. **Só com a frase do briefing; texto literal da Q4 (a) pendente** (5 casos marcados assim) | **só com resposta simulada** |
| acesso recusado | as 2 mensagens reais, em texto (com e sem cor) e em JSON: 5 respostas, NAO VERIFICADO, código 1; `npx supabase login` e `segredos-da-main` | NAO VERIFICADO, causa certa, código 1 (abaixo) |
| falha de rede | a real, em texto e em JSON; nenhuma linha da saída com autenticação, login ou token | NAO VERIFICADO, causa certa, código 1 (abaixo) |
| não reconhecida | 3 mensagens quaisquer e 3 vazias; a orientação sem autenticação, login nem token, inclusive quando a mensagem traz "Unexpected token" | **só com resposta simulada** |

A mensagem mascarada: um token, um token com `oauth_`, um JWT, uma chave secreta e uma cadeia de
conexão, todos falsos e montados por concatenação, dentro da mensagem simulada: nenhum aparece, a
marca aparece com o número certo de caracteres, e o resto da linha fica literal.

**Acesso recusado, de verdade** (token falso no formato, montado por concatenação só naquele
comando; `node scripts/verificar-tipos-do-banco.mjs`; saída padrão vazia; código 1):

```
=== NAO VERIFICADO — tipos do banco ===

  linhas comparadas: 0
  causa: acesso recusado ou ausente

  Não foi possível regerar os tipos do projeto yrmingntgzsojwnqfhmn.

  Mensagem da ferramenta, literal, com segredo mascarado:
    failed to retrieve generated types: {"message":"Invalid access token"}
    Try rerunning the command with --debug to troubleshoot the error.

  Nada foi comparado, então NADA foi provado sobre os tipos.
  O que fazer: falta autenticação, ou ela foi recusada.
  Na máquina: rode `npx supabase login` e rode a conferência de novo.
  No CI: confira o segredo SUPABASE_ACCESS_TOKEN do ambiente segredos-da-main.
```

**Falha de rede, de verdade** (`HTTPS_PROXY=http://127.0.0.1:9` só naquele comando; saída padrão
vazia; código 1):

```
=== NAO VERIFICADO — tipos do banco ===

  linhas comparadas: 0
  causa: falha de rede

  Não foi possível regerar os tipos do projeto yrmingntgzsojwnqfhmn.

  Mensagem da ferramenta, literal, com segredo mascarado:
    failed to get typescript types: TransportError
    Try rerunning the command with --debug to troubleshoot the error.

  Nada foi comparado, então NADA foi provado sobre os tipos.
  O que fazer: a ferramenta não alcançou o serviço do Supabase. Confira a conexão e
  rode de novo.
```

A forma crua, para as respostas simuladas: a CLI chamada direto, sem as variáveis de agente, com
token fora do formato (recusado pela própria CLI, sem rede) e com o proxy fechado, código 1 nas
duas, na saída de erro, com o ESC escrito `<ESC>`:

```
<ESC>[31mInvalid access token format. Must be like `[MASCARADO · 8 caracteres · cli-formato.err:1]...1920`.<ESC>[39m
Try rerunning the command with --debug to troubleshoot the error.

<ESC>[31mfailed to get typescript types: TransportError<ESC>[39m
Try rerunning the command with --debug to troubleshoot the error.
```

A cor da recusa pelo serviço não foi vista crua: o teste a usa com e sem cor.

**A comparação, de verdade.** Antes: `sha256sum src/lib/supabase/tipos.ts` e uma cópia do arquivo,
os dois na pasta temporária da sessão, fora do repositório. Uma linha de comentário plantada depois
da 346. `npm run banco:tipos:check`, código 1:

```
Tipos do banco — projeto yrmingntgzsojwnqfhmn

  regerado agora: 692 linha(s)
  versionado:     693 linha(s)

  linhas comparadas: 693

=== DIVERGENTE — tipos do banco ===

  só o banco tem:      0 linha(s)
  só o versionado tem: 1 linha(s)

  Só o banco tem: nenhuma linha.

  Só o versionado tem (1 de 1; o número é o da linha no arquivo versionado):
    linha 347: // linha plantada pelo qa-acessibilidade, tarefa 2.2

  Ou o esquema do banco mudou, ou a plataforma mudou o que gera sem o esquema mudar,
  ou alguém editou o arquivo à mão. Rode `npm run banco:tipos`, confira o diff e
  versione o resultado.
```

Restaurado pela cópia, sem editar à mão. `sha256sum -c`, código 0:

```
src/lib/supabase/tipos.ts: OK
```

`npm run banco:tipos:check`, código 0: `regerado agora: 692 linha(s)` · `versionado: 692 linha(s)`
· `linhas comparadas: 692` · `=== VERIFICADO — tipos do banco ===` ·
`692 linha(s) conferidas, identicas ao esquema do projeto yrmingntgzsojwnqfhmn.` Depois:
`git diff --numstat main -- src/lib/supabase/tipos.ts` deu `14 1`, e
`git status --porcelain --untracked-files=all` saiu igual, letra por letra, ao de antes das
demonstrações (`diff` código 0; o arquivo de teste foi escrito depois).

**O caso de 14/12 com os arquivos reais**, chamando a função fora do teste (o de hoje como
regerado, o da `main` como versionado): DIVERGENTE, código 1, 692 comparadas, 14 e 1; só no banco,
`PostgrestVersion: "14.18"` e `ComputedFields: never`; só no versionado, `PostgrestVersion:
"14.15"`. No teste, o mesmo caso é sintético (13 tabelas na forma do arquivo), para não depender do
arquivo versionado: 14 e 1, linhas 13 e as 13 do `ComputedFields`.

**RP-12 do próprio teste, numa cópia fora do repositório** (`scripts/` não foi alterado): 33
mutantes, 31 vistos vermelhos; sem mutação, 43 de 43 verdes, antes e depois. Vistos vermelhos,
entre outros: frase da pausa fora, ordem do D3 invertida, acesso só pelo formato, rede sem
`TransportError`, não reconhecida virando acesso, pausa mandando refazer o login, cada um dos três
formatos fora da máscara, cor e linhas do `npm` não tiradas, 4 linhas de mensagem, comparação por
posição, CRLF contando, vazio comparado, teto com `>=` e sem teto, divergente e não verificado com
código 0, script sempre com 0, e os dois de além da spec. **Sobreviventes:** a máscara final de
`funcoes.mjs:292` e `:293` (segunda camada: a mensagem já sai mascarada em `:127`, como na rotina);
e o desempate da caminhada em `:207` (`>=` por `>`), que muda qual de duas linhas iguais é contada,
e não quantas.

**Além da spec, à espera de decisão do Gabriel** (grupo `além da spec`, 5 casos,
`casoAlemDaSpec`): (a) `Access token not provided ...` reconhecida como acesso ausente
(`funcoes.mjs:141`): **o trecho foi lido no binário da CLI, e não na documentação nem capturado
rodando**; (b) os rótulos de `OUTRA_CAUSA` (`funcoes.mjs:62` a `:67`): endereço ausente ou fora do
formato, arquivo ausente, tipos vazios e acima do teto, nenhum igual às quatro causas da spec. Se o
Gabriel mandar tirar, saem junto.

**Teste que roda processo, para o inventário da §5 do `SEGURANCA.md`:** um só,
`tests/barreiras/tipos-do-banco.test.mjs:785`, um `spawnSync` do `node` com o script do projeto, com
`env:` explícito de um valor só (`:787`, o endereço fora do formato) e a pasta temporária do sistema
como pasta de trabalho. Não herda o ambiente, não lê o `.env`, não chama a CLI (o caso confere que a
saída não tem "Mensagem da ferramenta") e não faz rede. O teste cita `NEXT_PUBLIC_SUPABASE_URL` em
`:787`, `:821` e `:824`, como texto; nenhuma leitura de `process.env`.

**Comandos, sobre o estado final:** `test -e .npmrc` código 1 · `npm config get registry`
`https://registry.npmjs.org/` · `npm test` código 0 (584 testes, 0 falhas, 27 arquivos) ·
`npm run lint` código 0 · `npm run formatar:check` código 0 ·
`node scripts/buscar-segredo-antes-do-envio.mjs` código 0, com este bloco escrito:
`commits: 1 · mensagens: 1 · arquivos: 22 (dos commits: 7 · da árvore: 15 · do índice: 0) · linhas: 8234 · formatos: 6 · achados: 0`
· `npx playwright test`
**não rodado nesta passagem** (é a 4.1) · nenhuma instalação; `npx` só com `--no-install` · nenhum
`*.stackdump` apareceu. Chamadas à CLI: 6, sem laço: 4 das falhas (2 pelo script, 2 direto) e 2
conferências com o login local (a plantada e a restaurada); 3 chegaram ao Supabase (1 recusada,
com o token falso no formato; 2 autenticadas, de leitura).

- **Defeitos:** nenhum. Todo cenário testável dos dois requisitos é cumprido pelo código.
- **Sem cobertura:**
  - projeto pausado e causa não reconhecida: **só com resposta simulada**; a pausa, só com a frase
    do briefing, porque o texto literal da Q4 (a) não chegou;
  - acesso **ausente**: só com resposta simulada, e com um texto lido no binário, não visto rodando;
  - a forma de JSON da pausa: o código do erro não é conhecido; o caso usa um código de exemplo;
  - outras falhas de rede (tempo esgotado, nome do serviço não achado) não vistas de verdade;
  - a conferência no CI (Linux, sem agente): só depois do merge.
- **Incompleto:** `npx playwright test` não rodado nesta passagem; a 4.1 não é desta passagem.

### Passagem 3: tarefa 4.1 — as suítes inteiras (15/12/2026)

Sobre o estado atual da árvore. Nenhum arquivo de teste novo nem alterado; nenhuma instalação.

| Comando | Código | Contadores |
| --- | --- | --- |
| `test -e .npmrc` | 1 | não existe |
| `npm config get registry` | 0 | `https://registry.npmjs.org/` |
| `npm test` | 0 | 584 testes, 584 passaram, 0 falhas, 27 arquivos (igual ao antes) |
| `npm run test:e2e` (`verificar-navegador.mjs` e `playwright test`, como manda o README) | 0 | 597 testes: 579 passaram, 0 falhas, 18 pulados; "Navegadores conferidos: 2 de 2 (Chromium e WebKit)" |

- **Portas 3000 e 3001** livres antes (nenhuma linha no `netstat`); o próprio Playwright compilou e
  subiu os dois servidores.
- **axe:** 65 linhas `Violacoes de acessibilidade` impressas, 0 com valor diferente de 0, nas 7
  larguras do Chromium e nos 2 projetos do WebKit (390 e 1280, 7 páginas cada, menu aberto em 6
  páginas no 390).
- **Rolagem horizontal:** 16 linhas de medida (2 e 6 páginas em cada largura de 360, 390, 430, 480,
  768, 1024 e 1280; 7 páginas em `webkit-390` e `webkit-1280`): todo `scrollWidth` igual ao
  `clientWidth`, 0 desiguais.
- **Alvos de toque:** 119 medidos em cada largura de 360 a 1024 (menu aberto em 6 páginas) e 101 em
  1280 (menu lateral não existe nessa largura) · 0 abaixo de 44 px · campos de formulário: 0.
- **Teclado (1280):** 101 controles alcançados por Tab · sem `:focus-visible`: 0 · anel que muda no
  hover: 0.
- **Os 18 pulados** são 3 testes que rodam num projeto só e se pulam nos outros 6, por desenho:
  `pagina-inicial.spec.ts:1462` (ordem nas 7 larguras) e os dois de `reflow.spec.ts:347` (320 × 900
  e 640 × 450). Não é falha nem navegador ausente.
- **`git status --porcelain --untracked-files=all`:** 15 linhas antes, 15 depois, `diff` código 0.
  Antes de escrever este bloco; depois dele, só o `relatorio.md`, que já estava modificado.
  `test-results/` e `playwright-report/` apareceram e são ignorados. Nenhum `*.stackdump`.
- **Defeitos:** nenhum. Nenhuma falha, então nada a relacionar com os arquivos desta change.
- **Sem cobertura:** a change não tem tela; as suítes medem as 6 páginas públicas e a raiz não
  publicada como estão, sem página nova. A rotina e o fluxo agendado no CI não foram rodados aqui.

### Passagem 4: o texto real da Q4 (a) (15/12/2026)

Só `tests/barreiras/tipos-do-banco.test.mjs` mudou. O grupo `projeto pausado` passa a usar as duas
linhas da execução `47963025309`, coladas pelo Gabriel em 15/12/2026, em três formas: texto sem cor
(como vieram do log), texto com cor e JSON com `LegacyGenTypesUnexpectedStatusError`. A marca "só com
a frase do briefing" saiu. Os casos com o texto real conferem: `causa: projeto pausado` e **nunca**
`acesso recusado ou ausente` (o começo `failed to retrieve generated types:` é o mesmo da recusa do
token; o começo sozinho dá `não reconhecida`); a mensagem literal, sem máscara, nas duas linhas e em
ordem; a orientação de retomar no painel; e `npx supabase login` em nenhuma linha da saída. Ficou um
caso com a frase do briefing sozinha. **8 casos no grupo, 7 com o texto real.**

**RP-12, numa cópia na pasta temporária do sistema** (`scripts/` não foi alterado: `sha256`
`c0209b69…0963b` igual antes e depois). O teste foi copiado junto e importa a cópia.

| Cópia de `funcoes.mjs` | Código | Resultado | Causa que saiu com o texto real |
| --- | --- | --- | --- |
| sem mutação | 0 | `Tests 46 passed (46)` · `casos da conferência dos tipos: 45` | `projeto pausado` |
| M1: trecho da pausa trocado por outro texto | 1 | `Tests 8 failed \| 38 passed (46)` | `não reconhecida` |
| M2: M1 + o acesso reconhecendo `failed to retrieve generated types` (o erro antigo) | 1 | `Tests 10 failed \| 36 passed (46)` | `acesso recusado ou ausente` |
| sem mutação, de novo | 0 | `Tests 46 passed (46)` · `casos da conferência dos tipos: 45` | `projeto pausado` |

Com M1, 6 dos 7 casos do texto real ficam vermelhos, mais a frase sozinha e "as quatro causas". O
que sobrevive é "as duas linhas saem em ordem", que não depende da causa. **A causa que saiu com M1
foi `não reconhecida`, e não `acesso recusado ou ausente`:** com o código de hoje, o texto real não
casa com nenhum trecho de acesso. Por isso, M2: com ela, a causa sai `acesso recusado ou ausente` e a
orientação manda rodar `npx supabase login` (saída de M2, linha 68). Ficam vermelhos os mesmos 6,
agora com `Received: "acesso recusado ou ausente"` 4 vezes.

| Comando | Código | Contadores |
| --- | --- | --- |
| `test -e .npmrc` | 1 | não existe |
| `npm test` | 0 | 587 testes, 0 falhas, 27 arquivos · `casos da conferência dos tipos: 45` (antes 42) |
| `npm run lint` | 0 | |
| `npm run formatar:check` | 0 | `All matched files use Prettier code style!` |
| `node scripts/buscar-segredo-antes-do-envio.mjs` (com este bloco escrito) | 0 | `commits: 1 · mensagens: 1 · arquivos: 22 (dos commits: 7 · da árvore: 15 · do índice: 0) · linhas: 8434 · formatos: 6 · achados: 0` |
| `git status --porcelain --untracked-files=all` | 0 | 15 linhas antes e depois, `diff` código 0 (o teste já era novo; o relatório, já modificado) |

Nenhuma instalação; nenhum `*.stackdump`. A cópia ficou na pasta temporária do sistema, fora do
repositório.

- **Defeitos:** nenhum.
- **Sem cobertura:** a forma de JSON da pausa e a forma com cor foram **montadas** com o texto real;
  só a forma sem cor foi vista de verdade, no log do CI. O código de JSON é o da recusa do token
  pelo serviço.

### Passagem 5: o ramo do erro não previsto (15/12/2026)

Pedida pelo `revisor` como "Passagem 4"; numerada 5 porque a 4 acima já existia. Só
`tests/barreiras/banco-acordado.test.mjs` mudou. Grupo novo, **ALÉM DA SPEC, À ESPERA DE DECISÃO DO
GABRIEL** (sai junto com o `catch` do fim de `scripts/manter-banco-acordado.mjs`, se o Gabriel
mandar), com 2 casos que rodam o script como processo: `spawnSync` do `node` com
`--input-type=module -e`, `env:` explícito de 2 valores (o endereço de um projeto que não existe, no
formato, e a chave falsa montada por concatenação), sem herdar o ambiente, e `fetch` falso que
conta. Nenhum pedido sai da máquina.

- **Depois de 1 pedido:** o `fetch` falso devolve `200` e `[]`; o `console.log` lança na linha
  `leitura 1 de 3`. **Antes de pedido:** `AbortSignal.timeout` lança. Nas duas, a mensagem do erro
  leva a chave inteira do ambiente.
- Cada caso confere: código 2; `pedidos feitos pelo processo` 1 e 0; um título só,
  `=== NAO EXECUTADA — rotina do banco ===`; a última linha
  `leituras: não apuradas · com sucesso: não apurado`; a mensagem com
  `[MASCARADO · 32 caracteres]` no lugar da chave, que não aparece inteira nem no stdout nem no
  stderr; nenhum `Nenhum pedido foi feito`; nenhuma linha `leitura 1 de 3`.

**RP-12, numa cópia na pasta temporária da sessão** (fora do repositório; `scripts/` não foi
alterado: `cmp` da cópia original com o do repositório, código 0, `sha256` `2238790b…58d2955`).

| Cópia do script | Código | Resultado |
| --- | --- | --- |
| M-A: o `catch` sai com `SAIDA.EXECUTADA` | 1 | `Tests 2 failed \| 100 passed (102)` · `expected +0 to be 2` |
| M-B: o `catch` sem `mascarar` | 1 | `Tests 2 failed \| 100 passed (102)` · `Received: "... com a chave <a chave falsa inteira> no meio"` |
| sem mutação | 0 | `Tests 102 passed (102)` · `casos da rotina do banco: 101` |

| Comando | Código | Contadores |
| --- | --- | --- |
| `test -e .npmrc` | 1 | não existe |
| `npm test` | 0 | 589 testes, 0 falhas, 27 arquivos · `casos da rotina do banco: 101` (antes 99) |
| `npm run lint` | 0 | |
| `npm run formatar:check` | 0 | `All matched files use Prettier code style!` |
| `node scripts/buscar-segredo-antes-do-envio.mjs` (antes deste bloco) | 0 | `commits: 1 · mensagens: 1 · arquivos: 22 (dos commits: 7 · da árvore: 15 · do índice: 0) · linhas: 8649 · formatos: 6 · achados: 0` |
| `git status --porcelain --untracked-files=all` | 0 | 15 linhas, nenhum caminho novo |

**As linhas de cada `spawnSync` e do `env:` dele**, no arquivo como fica:
`tests/barreiras/banco-acordado.test.mjs:927` (`env:` em `:931`) e `:1011` (`env:` em `:1012`, o
mesmo `spawnSync` para os 2 casos); `tests/barreiras/tipos-do-banco.test.mjs:833` (`env:` em `:835`),
sem mudança.

Nenhuma instalação; nenhum `*.stackdump`.

- **Defeitos:** nenhum.
- **Sem cobertura:** o erro não previsto foi **plantado** (relógio e impressão trocados no
  processo); um erro desses vindo do `fetch` de verdade ou do CI não foi visto.

### Passagem 6: Q7 (c), só comentário (15/12/2026)

Só comentários: 10 linhas novas em cada um dos dois testes, todas de comentário (`diff` contra a
cópia de antes: 0 linha removida, 0 linha nova fora de `*` ou `//`). Nenhum título, asserção ou
ordem mudou. Marca **ALÉM DA SPEC, À ESPERA DE DECISÃO DO GABRIEL** no cabeçalho de cada arquivo e
junto de cada caso que exercita o comportamento.

**Quais casos exercitam, medido numa cópia mutada do módulo** (pasta temporária da sessão, ligada
por `resolve.alias` de uma configuração do Vitest fora do repositório; `scripts/` não foi alterado):

| Mutação na cópia | Código | Resultado | Casos marcados |
| --- | --- | --- | --- |
| sem o corte em 300 | 1 | `1 failed \| 45 passed (46)` | `tipos-do-banco.test.mjs:664` |
| sem o `semControle` na mensagem | 0 | `46 passed (46)` | **nenhum caso exercita** (dito no cabeçalho) |
| `FORMATO_DO_ENDERECO` sem a barra | 1 | `2 failed \| 100 passed (102)` | `banco-acordado.test.mjs:300` e a `:331` (1ª linha do caso `:330`) |

**Linhas deslocadas, lidas no arquivo:** `banco-acordado.test.mjs:927`/`:931` → `:937`/`:941`;
`:1011`/`:1012` → `:1021`/`:1022`; o grupo citado por `scripts/manter-banco-acordado.mjs:85`,
`:965` → `:975`; `tipos-do-banco.test.mjs:833`/`:835` → `:843`/`:845`. A §5 e o comentário do
script não foram tocados (fora do escopo).

| Comando | Código | Contadores |
| --- | --- | --- |
| `test -e .npmrc` | 1 | não existe |
| `npm test` | 0 | 589 testes, 0 falhas, 27 arquivos · `casos da busca de segredo: 47` · `da conferência dos tipos: 45` · `da rotina do banco: 101` · `da verificação das ações presas: 21` |
| `npm run lint` | 0 | |
| `npm run formatar:check` | 0 | `All matched files use Prettier code style!` |

Nenhuma instalação; nenhum `*.stackdump`.

- **Defeitos:** nenhum.
- **Sem cobertura:** a retirada dos caracteres de controle da mensagem da ferramenta, por caso
  nenhum.

## revisor

### Passagem 1 · 15/12/2026

- **Veredito:** aprovado com ressalva
- **Conferiu:** 18 de 18 caminhos · 6 critérios de aceite (1, 2, 4 e 6 no disco; o 3 na metade da
  máquina; o 5 e a metade do GitHub do 3 depois do merge, declarados) · 30 cenários (24 com código e
  teste, 6 da plataforma, declarados) · 7 regras. Nenhuma verificação afrouxada, nenhuma dependência
  nova.
- **Achados:**
  - `docs/SEGURANCA.md:513` · cita `tests/barreiras/tipos-do-banco.test.mjs:785`, e o `spawnSync`
    está na `:833` · tarefa 2.3 e RP-12 (o mesmo A1 do guardião).
  - `scripts/verificar-tipos-do-banco/funcoes.mjs:16-17` · o comentário diz que o texto da Q4 (a)
    está pendente, e ele chegou · princípio 10.
  - `scripts/manter-banco-acordado.mjs:78-84` · o erro não previsto sai como NAO EXECUTADA, que a
    spec reserva à falta da chave ou do endereço, e pode vir depois de pedidos feitos; não declarado
    como além da spec e sem caso de teste · princípio 10 e RP-12.
  - Critério 6 · o `npm run verificar` registrado é anterior à passagem 4 do `qa` · RP-12.
  - Os três comportamentos além da spec estão declarados assim no teste e no relatório, e não no
    código (`manter-banco-acordado/funcoes.mjs:63-64` e `:231-235`;
    `verificar-tipos-do-banco/funcoes.mjs:141` e `:61-67`) · princípio 10.
- **Não conseguiu conferir:** nada que dependa de comando (o diff contra a `main`, as suítes
  rodando); dependeu das saídas da 4.2 e do relatório.

### Passagem 2 · 15/12/2026 (invocação nova, sem a seção do revisor)

- **Veredito:** aprovado com ressalva · nada bloqueia
- **Conferiu:** 18 caminhos (16 inteiros; o teste da rotina nas linhas 1–450 e 870–1082, e das
  450–870 só os títulos) · 11 caminhos fora da pasta da change, todos no D1 · 6 critérios · 30
  cenários (25 contra código e teste; 5 só da plataforma) · 7 regras sem achado · 9 `arquivo:linha`
  da §5 do `docs/SEGURANCA.md`, os 9 conferem · 4 comportamentos além da spec, os 4 marcados no
  código, no teste e no relatório. Script dos tipos: títulos e códigos 0/1/1 iguais aos de antes.
- **Achados:**
  - `relatorio.md`, os pontos que vão ao Portão 2 (seção do líder técnico): 3 dos 4 comportamentos
    além da spec; falta o `catch` de `scripts/manter-banco-acordado.mjs:78-92` · princípio 10.
  - `scripts/manter-banco-acordado.mjs:84-85` · o comentário diz "o caso de teste deste ramo, quando
    existir", e ele existe (`banco-acordado.test.mjs:965-1039`) · princípio 10.
  - `relatorio.md`, decisão 8 do `dev-frontend` · diz que a saída não traz o endereço nem o
    identificador do projeto; na falha de rede, `scripts/manter-banco-acordado/funcoes.mjs:187-188`
    imprime `erro.cause.message`, que traz o host; não é segredo, mas a afirmação está errada ·
    princípio 10.
  - `relatorio.md`, ponteiros dos itens além da spec · mudaram de linha com os comentários da
    passagem 3 do `dev-frontend` (tipos: `:141` → `:153`, `:62–67` → `:69–74`; rotina: `:64`/`:231`
    → `:65`/`:71` e `:238–239`) e nada avisa · princípio 10.
  - `docs/SEGURANCA.md:3` e `:523-524` · dizem 14/12/2026, e as linhas foram refeitas em 15/12 ·
    informativo.
  - `relatorio.md`, bloco-modelo do guardião não preenchido · informativo.
- **Não conseguiu conferir:** nada que dependa de comando; o título DIVERGENTE antigo; o diff dos
  documentos contra a `main` (só o texto atual); as linhas 450–870 do teste da rotina, uma a uma; o
  que só se vê na plataforma.

### Passagem 3 · 15/12/2026 (invocação nova, sem a seção do revisor)

- **Veredito:** aprovado com ressalva · nenhuma verificação afrouxada, nada fora do escopo
- **Conferiu:** 18 caminhos · 6 critérios (1, 2, 4 e 6 na árvore; metade do 3 e o 5 depois do
  merge, declarados) · 30 cenários (26 com código, teste ou configuração; 4 da plataforma) · 6
  regras conferidas, 5 não se aplicam · 9 `arquivo:linha` da §5, todos conferem · 4 comportamentos
  além da spec, marcados no código, no teste e no relatório, e na lista do Portão 2.
- **Achados:**
  - `docs/SEGURANCA.md:482-483` · diz que o endereço e a chave "nunca são impressos"; o endereço sai
    na falha de rede (`scripts/manter-banco-acordado/funcoes.mjs:187-188`) · princípio 10 e o
    inventário da §5 batendo com o código.
  - `proposal.md:160-161` · a Q5 (a) aprovada diz que "quem assume reativa o fluxo para passar a
    receber"; o README e o D7 corrigido dizem que só um commit que muda o `cron` muda quem recebe.
    A premissa de uma decisão do Gabriel mudou depois do Portão 1 e não está na lista do Portão 2 ·
    "spec errada, para e reporta" e princípio 10.
  - `scripts/verificar-tipos-do-banco/funcoes.mjs:324` · corta cada linha da mensagem em 300
    caracteres (`:86`) e tira caracteres de controle; a spec pede a mensagem "literal" e o D3 só
    limita a 12 linhas; declarado como decisão 4, não como além da spec · peso baixo.
  - `scripts/manter-banco-acordado/funcoes.mjs:61` · aceita barra no fim do endereço, e o D5 diz
    "só `https://<identificador>.supabase.co`"; declarado como decisão 2, não como além da spec ·
    peso baixo.
- **Não conseguiu conferir:** o script dos tipos como está na `main`; o diff dos documentos fora das
  seções lidas; `tipos.ts` inteiro; o `.openspec.yaml`; o que só se vê depois do merge; nenhum
  comando rodado.

**Parada do líder técnico, 15/12/2026:** é a terceira rodada seguida em que o `revisor` pede
correção. Pela dieta de processo (`docs/EQUIPE-DE-AGENTES.md` §2, item 4), o líder técnico parou e
levou os quatro achados ao Gabriel antes de corrigir, arquivar ou entregar o Portão 2.

**Decisões do Gabriel sobre a parada, 15/12/2026, literais:**

```
Decisões do Gabriel, 15/12/2026, sobre a parada da banco-acordado-e-tipos. Registre
literais no relatorio.md.

Q7 (c): corrija os quatro achados da passagem 3 do revisor, só em texto (documentos,
comentários, relatório e lista do Portão 2). Nenhuma linha de comportamento muda. O
revisor não roda de novo: é correção só de texto, e o gestor confere no disco (como na
Q10 da homologacao-r1). O guardiao-appsec roda uma vez, numa invocação nova, só sobre o
diff desta rodada, porque ela mexe na §5 do SEGURANCA.md.
1. docs/SEGURANCA.md:482-483: o texto passa a dizer o que o código faz. A chave nunca é
   impressa; o endereço do banco (o host) pode sair na mensagem da falha de rede
   (scripts/manter-banco-acordado/funcoes.mjs:187-188), e não é segredo. Acerte também a
   data das linhas refeitas em 15/12 (achado informativo da passagem 2).
2. A premissa da Q5: ver a Q8 abaixo.
3. O corte em 300 caracteres e a retirada de caracteres de controle
   (verificar-tipos-do-banco/funcoes.mjs:86 e :324) e a barra no fim do endereço
   (manter-banco-acordado/funcoes.mjs:61) passam a ser declarados como além da spec, no
   código, no teste, no relatório e na lista do Portão 2, como os outros quatro. O gestor
   decide no Portão 2 se ficam.
Prova no relatório: o diff desta rodada nos arquivos .mjs só com linhas de comentário;
npm test com 589 testes e 0 falhas; npm run verificar e openspec validate --all --strict
com 0; conferir-ambiente-local com 0.

Q8 (a), com correção: a Q5 (a) continua, mas a "correção do apply" de 14/12 inverteu a
documentação do GitHub. A página oficial (Notifications for workflow runs,
https://docs.github.com/en/actions/concepts/workflows-and-actions/notifications-for-workflow-runs)
diz que os avisos do fluxo agendado vão a quem criou o fluxo; se outra pessoa muda o
cron, passam a ir para ela; e se o fluxo é desativado e reativado, passam a ir para quem
reativou, e não para quem mudou o cron por último.
Corrija o README (hoje nas linhas 645-648), o D7 (design.md:181-184) e a proposta
(proposal.md:160-161). Na troca de diretoria, quem assume passa a receber o aviso:
- desativando e reativando o fluxo na aba Actions (caminho principal, sem commit), ou
- fazendo um commit que muda a linha cron.
Registre no relatório o erro de leitura do apply e a fonte. O aviso chegando continua
"não visto nesta change".

Depois disso: o guardião sobre o diff da rodada, o archive e a entrega do Portão 2, com a
lista atualizada (seis comportamentos além da spec, a leitura de zero linhas e o painel
do Supabase até o merge).
```

**Erro de leitura do líder técnico no apply, 14/12/2026, e a fonte.** A "correção" do D7 inverteu
a documentação. Relida em 15/12/2026 a página oficial _Notifications for workflow runs_
(<https://docs.github.com/en/actions/concepts/workflows-and-actions/notifications-for-workflow-runs>),
ela diz, literal: "If a scheduled workflow is disabled and then re-enabled, notifications will be
sent to the user who re-enabled the workflow rather than the user who last modified the cron
syntax." A premissa da proposta estava certa; o README, o D7 e a proposta passam a dizer os dois
caminhos, com desativar e reativar na aba Actions como o principal.

**A rodada da Q7 (c), pelo líder técnico, 15/12/2026.** Texto: `docs/SEGURANCA.md` §5 (a chave
nunca é impressa; o host pode sair na falha de rede, `scripts/manter-banco-acordado/funcoes.mjs:194-195`;
as linhas dos três processos filhos refeitas para `banco-acordado.test.mjs:937`/`:941` e
`:1021`/`:1022`, e `tipos-do-banco.test.mjs:843`/`:845`; a data já dizia 14 e 15/12), README, D7,
proposta (Q8) e a lista do Portão 2 (6 comportamentos). Comentários: `dev-frontend`, passagem 5;
`qa-acessibilidade`, passagem 6. **Desvio do líder técnico:** o número do comentário de
`scripts/manter-banco-acordado.mjs:85` (o grupo do teste, de `:965` para `:975`) foi acertado por
ele, e não pelo `dev-frontend`, por ser só o número deslocado pela passagem 6.

**Prova de que a rodada só mudou comentário,** contra cópias tiradas pelo líder técnico antes dela
(`diff`, linhas `<` e `>`; "fora de comentário" é a linha que não começa por `//`, `*`, `/*` ou
`*/`):

| Arquivo                                       | Linhas mudadas | Fora de comentário |
| --------------------------------------------- | -------------- | ------------------ |
| `scripts/manter-banco-acordado.mjs`           | 2              | 0                  |
| `scripts/manter-banco-acordado/funcoes.mjs`   | 7              | 0                  |
| `scripts/verificar-tipos-do-banco/funcoes.mjs` | 12             | 0                  |
| `scripts/verificar-tipos-do-banco.mjs`        | 0              | 0                  |
| `tests/barreiras/banco-acordado.test.mjs`     | 10             | 0                  |
| `tests/barreiras/tipos-do-banco.test.mjs`     | 10             | 0                  |

**Verificações depois da rodada:** `npm test`, código 0, 589 testes em 27 arquivos, 0 falhas ·
`npm run verificar`, código 0 · `openspec validate --all --strict`, código 0, 15 passed ·
`npm run lint` e `npm run formatar:check`, código 0 ·
`node scripts/conferir-ambiente-local.mjs --change banco-acordado-e-tipos`, código 0 (20, 20, 0) ·
busca de segredo, código 0, `linhas: 9025 · achados: 0` · `_vercel_share` e `sbp_oauth_`, código
1, saída vazia · `git status` com 15 caminhos, índice vazio, `HEAD` `f7c3a86` igual ao remoto, 140
linhas. **Medido pelo `qa`:** a retirada dos caracteres de controle não tem caso de teste que a
exercite (sem ela, 46 de 46 verdes); fica declarado no código e no teste, e vai ao Portão 2.

## guardiao-appsec

O guardião não escreve: o líder técnico registra o relatório em uma tela por passagem, com a lista
de achados inteira; a saída de comando e o aceite do Gabriel vão literais.

### Passagem 1 · 15/12/2026 · modo diff · checklist inteiro (levantamento)

- **Veredito:** APROVADO, provisório, à espera de P1 e P2 · bloqueante 0 · alta 0 · média 0 · baixa
  0 · informativa 2 · conferência completa. Rodou em paralelo com o `revisor`, não depois dele
  (desvio de ordem do líder técnico: nenhum dos dois lê o resultado do outro).
- **Conferido:** 17 de 18 caminhos (o `relatorio.md` fora, pela regra). AS-01, AS-02, AS-03, AS-05,
  AS-06, AS-08, AS-16 sem achado; AS-09 com A1; AS-10 sem achado no que leu, dependendo do P2;
  AS-04, AS-07, AS-11 a AS-15 e AS-17 não se aplicam. A §3 da R1 foi atualizada.
- **Achados:**
  - **A1 · AS-09 · informativa · confirmado** · `docs/SEGURANCA.md:513` cita o processo filho de
    `tests/barreiras/tipos-do-banco.test.mjs:785`, que está na `:833` (o `env:` na `:835`) desde a
    passagem 4 do `qa` · cenário: quem audita depois lê outro trecho e conclui errado que o processo
    mudou ou sumiu · critério: a linha citada é a do `spawnSync` com `env:` explícito, e bate com o
    arquivo como ele entra no commit.
  - **A2 · AS-01 · informativa · confirmado** · `scripts/manter-banco-acordado/funcoes.mjs:73`
    mascara só o começo de um token `sbp_oauth_…` · cenário: nesta change nenhum, o script não
    recebe esse token · critério: valor falso `sbp_oauth_` + 40 caracteres não deixa caractere na
    máscara deste script nem na de `scripts/verificar-rls.mjs:63`, e a busca antes do envio o acusa
    com código 1. É o achado já conhecido, com destino na `lancamento-r1`.
- **Pedidos de comando,** rodados pelo líder técnico:
  - `P1 · AS-01 · git grep -c -a --untracked -e 'sbp_oauth_[A-Za-z0-9]' -- 'openspec/changes/banco-acordado-e-tipos/relatorio.md'`
    → código 1, saída vazia. **Passa.**
  - `P2 · AS-10 · git diff main -- 'src/lib/supabase/tipos.ts'` → código 0; as linhas com `+` ou
    `-`, fora os cabeçalhos: `-    PostgrestVersion: "14.15"`, `+    PostgrestVersion: "14.18"` e
    13 vezes `+        ComputedFields: never`. **Passa.**
- **Riscos aceitos pelo Gabriel:** nenhum.

### Passagem 2 · 15/12/2026 · modo diff · checklist inteiro (invocação nova, depois da correção)

- **Veredito:** APROVADO · bloqueante 0 · alta 0 · média 0 · baixa 0 · informativa 1 ·
  conferência completa
- **Conferido:** 17 de 18 caminhos (o `relatorio.md` fora, pela regra). AS-01 sem achado no diff,
  com a cadeia de conexão no relatório dependendo do P1; AS-02, AS-03, AS-05, AS-06, AS-08, AS-09,
  AS-10 e AS-16 sem achado; AS-04, AS-07, AS-11 a AS-15 e AS-17 não se aplicam. Os 9 `arquivo:linha`
  da §5 para esta change batem. O identificador do projeto aparece pela primeira vez em arquivo
  versionado (`design.md:18`); o código já o trata como público e ele sai no log do CI, que é
  público: não vira achado. A chave `anon` não publicada confere pelos imports; o pacote compilado
  não foi conferido. A regra só `main` com a agenda continua inferência, e a rotina falha fechada se
  ela for falsa.
- **Achados:**
  - **A1 · AS-01 · informativa · confirmado** · `scripts/manter-banco-acordado/funcoes.mjs:80` usa
    `/sbp_[A-Za-z0-9]+/g`, que num `sbp_oauth_…` deixa o resto à mostra (a conferência dos tipos já
    cobre, em `scripts/verificar-tipos-do-banco/funcoes.mjs:104`) · cenário: nenhum hoje, a rotina
    não recebe token pessoal no CI nem na máquina · critério: na `lancamento-r1`, junto com o achado
    conhecido, as máscaras de `verificar-rls.mjs:63`, `manter-banco-acordado/funcoes.mjs:80` e a
    expressão de `buscar-segredo-antes-do-envio/funcoes.mjs:29` cobrem o valor inteiro, cada uma com
    caso de teste montado na hora. Nada nesta change muda o destino na `lancamento-r1`.
- **Pedidos de comando,** rodado pelo líder técnico:
  - `P1 · AS-01 · git grep -c -a --untracked -e 'postgres[a-z]*://[^[:space:]]*@' -- 'openspec/changes/banco-acordado-e-tipos/relatorio.md'`
    → código 1, saída vazia. **Passa.**
- **Riscos aceitos pelo Gabriel:** nenhum. O achado do `sbp_oauth_` é ressalva com destino, não
  risco aceito.

### Passagem 3 · 15/12/2026 · modo diff · checklist inteiro (invocação nova, depois da correção)

- **Veredito:** APROVADO · bloqueante 0 · alta 0 · média 0 · baixa 0 · informativa 1 ·
  conferência completa
- **Conferido:** 17 de 18 caminhos (o `relatorio.md` fora, pela regra; 12 inteiros, 5 em parte).
  AS-01 com A1; AS-02, AS-03, AS-05, AS-06, AS-08, AS-09, AS-10 e AS-16 sem achado; AS-04, AS-07,
  AS-11 a AS-15 e AS-17 não se aplicam. Os `arquivo:linha` da §5 para esta change e a referência de
  `manter-banco-acordado.mjs:85` ao teste `:965` batem. Busca própria de formatos de chave nos
  arquivos do diff: 0.
- **Achados:**
  - **A1 · AS-01 · informativa · confirmado** · `scripts/manter-banco-acordado/funcoes.mjs:80`,
    `/sbp_[A-Za-z0-9]+/g`, a mesma forma estreita de `buscar-segredo-antes-do-envio/funcoes.mjs:29` e
    `verificar-rls.mjs:63`; esta change corrige a de `verificar-tipos-do-banco/funcoes.mjs:104`, o
    único script com o token ao alcance · cenário: nenhum concreto, a rotina nunca recebe token
    pessoal · critério, na `lancamento-r1`: as quatro expressões cobrem o token com e sem `oauth_`
    até o fim do valor; a busca mantém comprimento mínimo depois do prefixo; um caso por arquivo com
    token falso montado na hora; até lá, o relatório de toda change que transcreve saída da CLI do
    Supabase passa pela busca `git grep -c -a --untracked -e 'sbp_oauth_[A-Za-z0-9]'`, código 1.
    Observação do guardião: a expressão da busca não acusa nenhum trecho de um `sbp_oauth_…`.
- **Pedidos de comando:** nenhum.
- **Não verificado:** a frase "mesmos argumentos e opções" da §5 sobre
  `verificar-tipos-do-banco.mjs:61`, sem o diff contra a `main`; a configuração da plataforma (o
  ambiente, a regra só `main` com a agenda), que só se vê depois do merge e fecha seguro se faltar;
  a chave `anon` fora do pacote compilado.
- **Riscos aceitos pelo Gabriel:** nenhum.

### Passagem 4 · 15/12/2026 · só o diff da rodada da Q7 (c) (invocação nova)

- **Veredito:** APROVADO · bloqueante 0 · alta 0 · média 0 · baixa 0 · informativa 0
- **Conferido:** 8 arquivos nos trechos da rodada (o `relatorio.md` fora, pela regra). AS-01 sem
  achado (nenhum comentário novo com valor de chave); AS-06 e AS-09 sem achado: o texto novo da §5
  bate com o código (a chave mascarada inteira em `funcoes.mjs:194-195` e em toda linha, o host
  vindo do identificador, de variável `NEXT_PUBLIC_`); AS-09 no README sem achado (desativar e
  reativar, ou commit no `cron` por alteração proposta; nada de permissão, ambiente ou proteção da
  `main`). As linhas `banco-acordado.test.mjs:937`/`:941` e `:1021`/`:1022`,
  `tipos-do-banco.test.mjs:843`/`:845` e a referência de `manter-banco-acordado.mjs:85` à `:975`
  batem. Os outros códigos não se aplicam à rodada.
- **Achados:** nenhum.
- **Pedidos de comando:** nenhum.
- **Não verificado:** o "0 linha fora de comentário" por arquivo e o texto anterior do README, do
  design e da proposta, porque as cópias de antes estão fora do Git; apoiado na saída do líder
  técnico, que o que leu não contradiz.
- **Riscos aceitos pelo Gabriel:** nenhum.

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

**Depois do `dev-frontend`, tarefas 1.1 e 3.1, 14/12/2026.** `git status --porcelain
--untracked-files=all`: `src/lib/supabase/tipos.ts` alterado e 3 arquivos novos
(`.github/workflows/banco-acordado.yml`, `scripts/manter-banco-acordado.mjs` e
`scripts/manter-banco-acordado/funcoes.mjs`), todos da exceção do D1, mais os 4 documentos da
change (3 alterados pelo líder técnico antes da passagem, e o `relatorio.md`) ·
`git diff --cached --name-only` vazio · `HEAD` `f7c3a8658239d407ad48fc0a4a177475ac0b1baa`,
`git rev-list --all` com 140 linhas e os dois `git ls-remote` iguais aos de antes · conferência do
ambiente, código 0 (20 comparados, 20 iguais, 0 diferentes) · nenhum `*.stackdump`. Refeito pelo
líder técnico, com o mesmo resultado do agente: `git diff --numstat main` do arquivo de tipos,
`14 1`; as 15 linhas agrupadas, 13 `ComputedFields: never`, 1 `PostgrestVersion: "14.18"` a mais e
1 `PostgrestVersion: "14.15"` a menos; `npm run banco:tipos:check`, código 0, VERIFICADO, 692
linhas; `npm run verificar:acoes`, código 0, 2 arquivos e 14 referências; as contagens do fluxo
novo, iguais às da seção do `dev-frontend`; e `ci.yml`, `package.json`, `package-lock.json` e
`scripts/verificar-tipos-do-banco.mjs` iguais à `main`.

**Depois do `qa-acessibilidade`, tarefa 3.2, 14/12/2026.** `git status --porcelain
--untracked-files=all`: um arquivo a mais, `tests/barreiras/banco-acordado.test.mjs`, do escopo
dele, e o `relatorio.md`; os outros 7 iguais aos de antes da passagem, e `git diff --stat` de
`scripts/` e `.github/` sem mudança em arquivo rastreado · índice vazio · `HEAD`, 140 linhas e os
dois `git ls-remote` iguais · conferência do ambiente, código 0 (20, 20, 0) · nenhum `*.stackdump`.
Refeito pelo líder técnico: `npm test`, código 0, 541 testes em 26 arquivos, 0 falhas.

**Fonte conferida pelo líder técnico, 14/12/2026.** A página "HTTP status codes" da documentação do
Supabase (`https://supabase.com/docs/guides/troubleshooting/http-status-codes`), lida numa busca
separada da do `dev-frontend`: traz "540 project paused", com "The project the request was being
made against has been paused", e não diz o que a API de dados responde em particular. É a base da
frase que a rotina acrescenta à resposta 540; a resposta de verdade não foi vista.

**Tarefa 3.3, documentação da rotina, pelo líder técnico, 14/12/2026.**

- `README.md`: passo 5 da configuração inicial com os três ambientes; o quadro do CI e o item
  "Fork" citando o fluxo `Banco acordado`; e, em "Quando o site fica esquisito num domingo", a
  subseção "A rotina que mantém o banco acordado" (onde ver, os três resultados, o que fazer no
  vermelho, a execução manual, a execução na máquina, quem recebe o aviso, a troca de diretoria, o
  limite dos 60 dias e como desligar). `git grep -c 'F25' -- README.md`: de 2 para 1 ·
  `chave-publica-da-main`: 5 no README e 1 no arquivo do fluxo.
- `docs/SEGURANCA.md`: versão 3.8 (`git grep -c '^\*\*Versão 3.8'`, 1); a linha "Desde a
  `banco-acordado-e-tipos`" na §3; na §5, a rotina no inventário de leitura por nome fixo
  (`scripts/manter-banco-acordado.mjs:59` e `:60`), o processo filho do teste novo
  (`tests/barreiras/banco-acordado.test.mjs:924`, com `env:` explícito) e o terceiro ambiente em
  "Um ambiente por segredo". `banco-acordado-e-tipos`: 6 ocorrências. Os 6 trechos do
  `git diff -U0 main` caem no cabeçalho (linha 3), na §3 (107 a 118) e na §5 (479 a 513, e 682 a
  689); nenhum na §4, na §6 nem na §7. **As 21 referências `arquivo:linha` do inventário da §5
  foram lidas uma a uma e conferem.** As duas do script dos tipos (`:56` e `:88`) mudam com a
  tarefa 2.1, e a 2.3 as refaz.
- `docs/PLANO-DE-DESENVOLVIMENTO.md`: a linha 11 da R1 é esta change, a `lancamento-r1` passa a 12,
  e a linha `banco-sempre-acordado` da R2 diz o que sobra. Os 2 trechos do diff caem na tabela da R1
  e nessa linha da R2. O texto é sugestão: o plano é do gestor.
- `npm run formatar:check`, código 0.
- **Fatos do GitHub usados no README**, conferidos pelo líder técnico na documentação oficial
  (docs.github.com) em 14/12/2026: o aviso do fluxo agendado vai a quem o criou e, depois, a quem
  mudou a linha `cron` por último; o caminho das preferências de notificação; os botões de execução
  manual (que pede permissão de escrita), de desativar e de reativar; e a desativação automática
  depois de 60 dias sem atividade em repositório público.
- **Correção no `design.md`, D7:** ele dizia que reativar o fluxo também muda quem recebe o aviso. A
  documentação só diz isso do commit que muda a agenda. O README segue a documentação, e o D7 foi
  corrigido, com a nota.

**Depois do `dev-frontend`, tarefa 2.1, 15/12/2026.** `git status`: dois caminhos a mais, os dois
da exceção do D1 (`scripts/verificar-tipos-do-banco.mjs` alterado e
`scripts/verificar-tipos-do-banco/funcoes.mjs` novo), mais o `relatorio.md` · índice vazio ·
`HEAD`, 140 linhas e `git ls-remote` iguais · conferência do ambiente, código 0 (20, 20, 0) ·
nenhum `*.stackdump` · `git diff --numstat main` dos tipos, `14 1` · `npm run banco:tipos:check`,
código 0, VERIFICADO, 692 linhas. Linhas novas lidas no script: `:36` (variável), `:39` (`.env`),
`:61` e `:67` (processo filho com `shell: true`), `:83` (arquivo de tipos). **Uma recusa da
barreira, registrada pelo agente:** um comando só de leitura com um rótulo `echo "--- git"` foi
recusado como "git sem operação"; refeito uma vez, igual, sem o rótulo, pela exceção estreita de
falso positivo, e passou. Nenhuma escrita no Git foi tentada.

**Pontos que vão ao Portão 2 como decisão do Gabriel, os 6 comportamentos além da spec:** o
trecho `access token not provided` lido no binário da CLI, e não na documentação nem capturado
rodando; os rótulos `OUTRA_CAUSA`, além das quatro causas da spec; da 3.1, a chave que não cabe num
cabeçalho dar NAO EXECUTADA; achado pelo `revisor` na passagem 1, o erro que a rotina não previu
sair como NAO EXECUTADA, que a spec reserva à falta da chave ou do endereço (o `catch` de
`scripts/manter-banco-acordado.mjs`); e, achados pelo `revisor` na passagem 3 e declarados pela Q7
(c), o corte de cada linha da mensagem da ferramenta em 300 caracteres com a retirada dos
caracteres de controle, onde a spec pede a mensagem literal, e a barra no fim do endereço aceita
pela rotina, onde o D5 diz só `https://<identificador>.supabase.co`. Os ponteiros de linha atuais
estão na passagem 5 do `dev-frontend`. Também ao Portão 2: as leituras da rotina deram 0 linhas da
`faq` nas duas execuções na máquina, e o painel do Supabase precisa ser aberto até o merge. **Achado
fora do escopo, com destino:** a CLI aceita token pessoal com `oauth_` depois de `sbp_`, e a busca
de segredo antes do envio não o acha (`scripts/buscar-segredo-antes-do-envio/funcoes.mjs:29`,
medido pelo `dev-frontend` com valor falso); as máscaras de `scripts/verificar-rls.mjs:63` e da
rotina cobrem só o começo dele. **Destino:** fica fora desta change; o gestor o anotou para a
`lancamento-r1` (Gabriel, 15/12/2026).

**Tarefa 2.3, pelo líder técnico, 15/12/2026.** README, seção "O banco de dados": a subseção
"Quando `banco:tipos:check` (ou o job `Tipos do banco`) fica vermelho", com os três resultados, o
que fazer por causa e o passo manual quando o gerador muda. `docs/SEGURANCA.md` §5: as referências
do script dos tipos passam de `:56` e `:88` para `:36` e `:61`, lidas no arquivo; o teste novo da
2.2 entra na lista se rodar processo, depois da passagem do `qa`. `npm run formatar:check`, código
0. Os trechos do `git diff -U0 main -- docs/SEGURANCA.md` caem no cabeçalho, na §3 e na §5.

**Depois do `qa-acessibilidade`, tarefa 2.2, 15/12/2026.** `git status`: um arquivo a mais,
`tests/barreiras/tipos-do-banco.test.mjs`, do escopo dele · índice vazio · `HEAD` e 140 linhas
iguais · conferência do ambiente, código 0 (20, 20, 0) · nenhum `*.stackdump` · `git diff --numstat
main` dos tipos, `14 1`, depois da linha plantada e restaurada (`sha256sum -c` OK, pelo agente). O
processo do teste novo (`:785`, `env:` com um valor só, em `:787`) entrou no inventário da §5.

**Tarefa 4.2, pelo líder técnico, 15/12/2026, sobre a árvore depois da 4.1.**

| Comando | Código | Contadores |
| --- | --- | --- |
| `npm run verificar` | 0 | ações: 2 arquivos, 14 referências, 0 fora da regra · specs: 15 passed, 0 failed · artefatos e chave de serviço: VERIFICADO |
| `openspec validate --all --strict` | 0 | 15 passed, 0 failed (15 items) |
| `git diff --exit-code main -- src ':(exclude)src/lib/supabase/tipos.ts' public tests/e2e playwright.config.ts next.config.ts package.json package-lock.json .github/workflows/ci.yml .claude CLAUDE.md openspec/config.yaml openspec/specs` | 0 | nenhuma tela muda |
| `git grep -c --untracked 'sim, estao desligados'` no `relatorio.md` | 0 | 1 |
| `node scripts/buscar-segredo-antes-do-envio.mjs` | 0 | `commits: 1 · mensagens: 1 · arquivos: 22 (dos commits: 7 · da árvore: 15 · do índice: 0) · linhas: 8276 · formatos: 6 · achados: 0` |
| `git grep -c -a --untracked -e '_vercel_share=[A-Za-z0-9_-]' -- .` | 1 | saída vazia |
| conferência do ambiente | 0 | 20 comparados, 20 iguais, 0 diferentes |

`git status --porcelain --untracked-files=all`: 15 caminhos, todos do D1 ou da pasta da change ·
índice vazio · `HEAD` `f7c3a86`, 140 linhas · nenhum `*.stackdump`.

**Para o guardião:** `git diff -G 'process\.env|NEXT_PUBLIC_' --name-only main` dá `README.md`,
`docs/SEGURANCA.md`, os 4 documentos da change e `scripts/verificar-tipos-do-banco.mjs`. Nos não
rastreados, `git grep -c --untracked -e 'process\.env' -e 'NEXT_PUBLIC_'`:
`.github/workflows/banco-acordado.yml` 2 · `scripts/manter-banco-acordado.mjs` 2 ·
`scripts/manter-banco-acordado/funcoes.mjs` 2 · `tests/barreiras/banco-acordado.test.mjs` 2 ·
`tests/barreiras/tipos-do-banco.test.mjs` 3; `scripts/verificar-tipos-do-banco/funcoes.mjs` 0.

**Depois do `qa-acessibilidade`, passagem 4 (o texto real da Q4 (a)), 15/12/2026.** Só
`tests/barreiras/tipos-do-banco.test.mjs` mudou, fora o relatório: 15 caminhos no estado da árvore,
os mesmos de antes · índice vazio · `HEAD`, 140 linhas e o remoto iguais · conferência do ambiente,
código 0 (20, 20, 0) · nenhum `*.stackdump` · `scripts/` sem mudança na passagem. Refeito pelo
líder técnico: `npm test`, código 0, 587 testes em 27 arquivos, `casos da conferência dos tipos:
45`. RP-12, pelo agente, numa cópia fora do repositório: com o trecho da pausa quebrado, 8 testes
vermelhos e a causa saindo `não reconhecida`; com o acesso reconhecendo também `failed to retrieve
generated types` (o erro antigo), 10 vermelhos, a causa `acesso recusado ou ausente` e a orientação
de `npx supabase login`; sem mutação, 46 de 46 verdes. **A 2.1 e a 2.2 foram marcadas** depois
desta conferência.

**Rodada de correção da passagem 1 do `revisor` e do `guardiao-appsec`, 15/12/2026.** O
`dev-frontend` (passagem 3) marcou no código os comportamentos além da spec e corrigiu o comentário
da Q4; o `qa-acessibilidade` (passagem 5) deu dois casos ao ramo do erro não previsto, vistos
falhando e de volta ao verde; o líder técnico corrigiu a §5 do `docs/SEGURANCA.md` com as linhas
dos três processos filhos como ficaram (`banco-acordado.test.mjs:927`/`:931` e `:1011`/`:1012`;
`tipos-do-banco.test.mjs:833`/`:835`, lidas no arquivo). Depois de cada passagem: 15 caminhos, os
mesmos · índice vazio · `HEAD` `f7c3a86`, 140 linhas e o remoto iguais · conferência do ambiente,
código 0 · nenhum `*.stackdump`. **Sobre a árvore final**, pelo líder técnico: `npm run verificar`,
código 0 (ações 2 / 14 / 0 fora da regra; specs 15 passed) · `npm test`, código 0, 589 testes em 27
arquivos (`casos da conferência dos tipos: 45`, `casos da rotina do banco: 101`) · `openspec
validate --all --strict`, código 0, 15 passed · `npm run banco:tipos:check`, código 0, VERIFICADO,
692 linhas · busca de segredo, código 0, `linhas: 8702 · achados: 0` · busca do link da Vercel,
código 1, saída vazia · `git diff --exit-code main` do `ci.yml`, `package.json`,
`package-lock.json`, `src/app`, `src/componentes` e `src/estilos`, código 0. **Não refeito:**
`npx playwright test` (a 4.1 o rodou com `src/` igual ao de hoje; nenhuma passagem depois tocou em
`src/`).

**Recusa da barreira do Git ao líder técnico, 15/12/2026:** um comando `node -e` que só escrevia
este parágrafo no relatório foi recusado ("aspas simples sem par"), porque o texto citava comandos
de leitura do Git. Não refeito por script: o parágrafo entrou pela ferramenta de edição.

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

## Líder técnico — archive, 15/12/2026

`openspec archive banco-acordado-e-tipos --yes`, código 0: `camada-de-dados` com 5 requisitos
acrescentados (de 6 para 11; cenários de 8 para 31) e `fundacao-e-ci` com 2 modificados (15
requisitos; cenários de 54 para 55, nenhum tirado), arquivada como
`2026-12-15-banco-acordado-e-tipos`. Aviso não bloqueante da ferramenta: a proposta não tem as
seções `## Why` e `## What Changes` em inglês, como as outras changes do projeto. Depois:
`openspec validate --all --strict`, código 0, 14 passed · `npm run verificar`, código 0 ·
`npx --no-install prettier --check` das specs e da pasta arquivada, código 0 · conferência do
ambiente, código 0 (20, 20, 0) · busca de segredo, código 0, `arquivos: 27 · linhas: 10027 ·
achados: 0` · `_vercel_share`, código 1, saída vazia.

## Portão 2 — decisão do Gabriel, 15/12/2026

**Q9. Os seis comportamentos além da spec ficam?** (a) ficam os seis, com a lacuna declarada de que
nenhum caso de teste cobre a retirada dos caracteres de controle; (b) saem, um a um, os que o
Gabriel indicar. O líder técnico recomendou (a).

**Decisão, literal:**

```
Decisão do Gabriel, 15/12/2026, Portão 2 da banco-acordado-e-tipos. Registre literal no
relatorio.md arquivado (openspec/changes/archive/2026-12-15-banco-acordado-e-tipos/).

Q9 (a): ficam os seis comportamentos além da spec. O caso de teste que falta, o da
retirada dos caracteres de controle (verificar-tipos-do-banco/funcoes.mjs), vai para a
primeira tarefa da próxima change, junto com os registros de depois do merge (CI verde
nos quatro jobs, o botão do fluxo, a primeira execução agendada, o aviso chegando e a
confirmação dos três ambientes).

Só texto, sem passagem de agente (o gestor confere no disco):
1. Nos comentários do código e dos testes, troque "ALÉM DA SPEC, À ESPERA DE DECISÃO DO
   GABRIEL" por "ALÉM DA SPEC, mantido pela Q9 (a) do Gabriel, 15/12/2026", nos seis.
2. A Q9 e a decisão no relatório arquivado, e o destino do caso de teste na lista do que
   fica para depois do merge.
Prova: o diff desta rodada nos .mjs só com linhas de comentário; npm test com 589 testes
e 0 falhas; openspec validate --all --strict com 0; conferir-ambiente-local com 0;
git status --porcelain --untracked-files=all com as mesmas 27 entradas.

Não rode comando de escrita no Git. Depois disso o Gabriel roda a lista Git do Portão 2.
```

**O que o líder técnico fez, 15/12/2026.** A marca foi trocada nas 17 linhas de comentário em que
aparecia: 1 em `scripts/manter-banco-acordado.mjs`, 3 em
`scripts/manter-banco-acordado/funcoes.mjs`, 4 em `scripts/verificar-tipos-do-banco/funcoes.mjs`, 6
em `tests/barreiras/banco-acordado.test.mjs` e 3 em `tests/barreiras/tipos-do-banco.test.mjs`;
nenhuma ficou com a forma antiga, e nenhum arquivo mudou de número de linhas (as linhas que a §5 do
`docs/SEGURANCA.md` cita não se deslocaram). O caso de teste que falta, e o aviso chegando, entraram
na lista do que fica para depois do merge, no `tasks.md` arquivado. **Não trocado, por ser código e
não comentário:** o título dos casos marcados, montado em `tests/barreiras/banco-acordado.test.mjs:68`
e `tests/barreiras/tipos-do-banco.test.mjs:98`, ainda diz
`[além da spec, à espera de decisão do Gabriel]`; fica para a próxima change, junto com o caso que
falta.

**Recusa da barreira do Git ao líder técnico, 15/12/2026:** um comando que só escrevia este registro
e a linha do `tasks.md` foi recusado, porque o texto literal da decisão cita "a lista Git do Portão
2". Não refeito por script: entrou pela ferramenta de edição.
