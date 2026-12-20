# Relatório — papeis-da-diretoria-no-banco-3

Copie para `openspec/changes/<change>/relatorio.md` no começo da change. Cada agente escreve a
própria seção; a do agente que não entrou recebe uma linha dizendo por quê. Número quando houver
número. Incompleto declarado incompleto.

## especificador

- **Artefatos:** `openspec/changes/papeis-da-diretoria-no-banco-3/proposal.md`, `design.md`, `tasks.md`,
  `specs/camada-de-dados/spec.md` e `specs/fundacao-e-ci/spec.md` · 6 requisitos, todos ADDED (3 em `camada-de-dados`,
  3 em `fundacao-e-ci`), 21 cenários · 15 tarefas, no limite
- **Questões em aberto:** Q1 a forma do LB-10 no CI, recomendo (a), um valor de prova no build do `Verificacoes`; Q2 o
  arquivo que os scripts leem, recomendo (c), o `.env`, parando quando o `.env.local` traz o mesmo nome; Q3 o GraphQL no
  banco local, só se a medida o achar ligado, recomendo (a), o script do banco local desliga, sem migração; Q4 o
  `.claude/agents/dev-dados.md:34`, recomendo (b), fecha com motivo até a próxima change que tocar o `.claude/`; Q5 o
  tamanho, recomendo (a), uma change, com o corte já ordenado; Q6 a função do `graphql_public`, só se a medida a achar com
  poder do dono, recomendo (a), uma exceção nomeada que vale com o GraphQL desligado
- **Incompleto:** não rodei `openspec instructions` nem `openspec validate`, porque não rodo comando. Segui o template e
  as regras lidas no `schema.yaml` instalado, e a forma da `-2`. M1 a M4 (GraphQL no banco local, objetos do
  `graphql_public`, onde fica a lista de esquemas expostos, alcance do token de teste) não foram medidas: são a tarefa 2.1,
  e a Q3 e a Q6 dependem delas. O cenário "A mesma variável em dois arquivos" supõe a Q2 (c). Não li o carregador de
  variáveis do Next no código: as regras de aspas e comentário do D1 vêm do que se sabe dele, e o teste da 3.1 é quem
  compara

## dev-frontend

- **Arquivos:** M `scripts/verificar-chave-de-servico.mjs`, `eslint.config.mjs`, `.github/workflows/ci.yml` · A
  `tests/barreiras/chave-no-pacote.test.mjs` (10), `valor-de-prova-no-ci.test.mjs` (7), `lint-do-ambiente.test.mjs` (11) ·
  **tokens novos:** nenhum · nenhuma tela
- **Tarefas:** 3.2 feita · 3.3 feita · 3.4 feita
- **Comandos:** `npm run verificar` 0 · `npm test` 0, 45 arquivos, 3071 testes, 0 falhas · `npm run verificar:acoes` 0 ·
  `npm run lint` 0 · `npx playwright test` 0, 747 passaram, 18 pulados ·
  `git diff --exit-code main -- src/app public src/lib/supabase/tipos.ts` 0 · `git status --porcelain -- src/app` vazio ·
  `git diff main -- package.json` vazio · `secrets.` no `ci.yml` só nas linhas 291 e 345 (jobs `Tipos do banco` e
  `Chave fora do pacote`), nenhum no `Verificacoes`
- **Melhorias de UI ou UX propostas:** nenhuma
- **Incompleto:** o CI do PR ainda não rodou o passo novo (só roda com o PR). O `playwright` (747 passaram, 18
  pulados) rodou antes da ampliação do lint, que não muda tela nem build. O `verificar-chave-de-servico.mjs` tem 190
  linhas; o líder técnico decidiu não dividir (o limite de 150 é de componente)

### 3.2 · A barreira 3 lê todo arquivo como bytes, e o valor de prova no `Verificacoes` (D2, Q1 (a))

A barreira lê todo arquivo do `.next` como bytes. Arquivo comprimido (extensão ou primeiros bytes: gzip, zstd, zip, woff,
woff2, png, `.sst` do Turbopack e outras imagens) é procurado só nos bytes crus e entra em "nao lidos por inteiro", com o
caminho; arquivo que não abre também. No `ci.yml`, o passo `Build` do `Verificacoes` e o passo novo logo depois
(`Valor de prova fora do pacote compilado`, `node scripts/verificar-chave-de-servico.mjs`) trazem o mesmo literal
`valor-de-prova-da-barreira-3-nao-e-segredo-liacup-ci-7d41c9a2e86f`: 65 caracteres, sem `sb_secret_`, `eyJ` nem `sbp_`.
O job `Chave fora do pacote` não mudou; ganhou só o comentário do alcance.

RP-12, build falso, vermelho contra o código de hoje (o valor num `.body`; a barreira de antes dizia VERIFICADO):

```text
     × o valor num .body, fora da lista de antes: FALHA, com o arquivo 69ms
+ === VERIFICADO — chave de servico no pacote ===
      Tests  8 failed | 2 passed (10)
```

Verde no código novo: `chave-no-pacote.test.mjs`, `Tests  10 passed (10)`.

RP-12, `ci.yml` com o literal do passo da barreira trocado, e depois devolvido:

```text
     × traz o mesmo valor de prova nos dois passos, sem segredo no job 9ms
+   "os dois passos trazem valores diferentes",
      Tests  1 failed | 6 passed (7)
```

Devolvido: `Tests  7 passed (7)`. Antes do passo novo o mesmo teste dava `"falta o passo Valor de prova fora do pacote
compilado"`.

### 3.3 · A prova da prop, só na máquina (D7)

Página plantada `src/app/prova-da-barreira-3/` (`page.tsx` com `force-static`, que passa
`process.env.SUPABASE_SERVICE_ROLE_KEY` por prop a um componente de cliente). `.next` apagado antes. Build com o valor de
prova no ambiente do processo (código 0, a rota saiu como `○ /prova-da-barreira-3`), e a barreira com o mesmo valor,
código 1:

```text
  arquivos varridos: 389
  arquivos lidos por inteiro: 370
  nao lidos por inteiro: 19
  ocorrencias do VALOR (em todo o build): 4
=== FALHA — chave de servico no pacote ===
  VALOR da chave em: .next\server\app\prova-da-barreira-3.html
  VALOR da chave em: .next\server\app\prova-da-barreira-3.rsc
  VALOR da chave em: .next\server\app\prova-da-barreira-3.segments\prova-da-barreira-3\__PAGE__.segment.rsc
  VALOR da chave em: .next\server\app\prova-da-barreira-3.segments\_full.segment.rsc
```

Os 19 não lidos: 14 `.sst` do cache do Turbopack, 4 `.woff2` e 1 `.body` (a imagem de compartilhamento, png). O valor
não apareceu cru no cache. Página apagada, `.next` apagado, build de novo com o mesmo valor (código 0), barreira código 0:

```text
  arquivos varridos: 364
  arquivos lidos por inteiro: 345
  nao lidos por inteiro: 19
  ocorrencias do VALOR (em todo o build): 0
=== VERIFICADO — chave de servico no pacote ===
```

`git status --porcelain -- src/app` vazio no fim.

### 3.4 · O lint da desestruturação e do apelido (D3, LB-11)

Seletor novo na barreira 2: `MemberExpression[object.name='process'][property.name='env']:not(MemberExpression >
MemberExpression.object)`. Os dois seletores de antes viraram constantes, sem mudar o texto. Em `tests/**`, a regra vale
só com os dois de antes, com o motivo no bloco. Os dois testes novos que precisam do nome da chave em texto têm um
`eslint-disable-next-line` com o motivo.

RP-12, vermelho contra a configuração de antes (`lint-do-ambiente.test.mjs`, texto passado como `src/lib/qualquer.ts`):

```text
     × a desestruturação: 1 erro, na linha 1 2133ms
     × o apelido: 1 erro, na linha 1 7ms
     × os dois no mesmo arquivo: 2 erros 10ms
AssertionError: expected [] to have a length of 2 but got +0
      Tests  4 failed | 3 passed (7)
```

Verde: `Tests  7 passed (7)`; `npm run lint` 0. Sem a exceção, a regra pega **2 arquivos de `tests/`** (de 59 lidos),
2 ocorrências: `ambiente-dos-testes-de-politica.test.ts:67` (`nome in process.env`), que já existia, e o novo
`chave-no-pacote.test.mjs` (`{ ...process.env }`).

### 3.4, ampliação · `process` fora de leitura de membro (pedido do líder técnico)

O seletor do D3 olhava só `process.env`. Entrou um quarto seletor, no mesmo bloco, com a mesma mensagem do RP-09 e as
mesmas exceções (`servidor.ts` e `scripts/**` desligados; em `tests/**`, só os dois de antes): todo identificador
`process` que não seja o objeto de uma leitura de membro é recusado. Ficam de fora só `obj.process` e a chave
`{ process: 1 }`, onde `process` é nome de propriedade. `process.env.X`, `process.exit()` e `process.cwd()` passam.

RP-12, vermelho contra a configuração de antes da ampliação:

```text
     × const { env } = process: 1 erro, na linha 1 9ms
     × const p = process; p.env.X: 1 erro, na linha 1 5ms
     × o processo passado como argumento: recusado 6ms
      Tests  3 failed | 8 passed (11)
```

Verde: `Tests  11 passed (11)`. Sem a exceção, este seletor pega 0 arquivos de `tests/` (de 59 lidos). Depois da
ampliação: `npm run lint` 0 · `npm test` 0, 45 arquivos, 3071 testes, 0 falhas · `npm run verificar` 0 ·
`git diff --exit-code main -- src/app public src/lib/supabase/tipos.ts` 0.


### Rodada 2 (correções do revisor, achados 1, 4 e 7)

- **Achado 1, `eslint.config.mjs`:** 4 seletores novos no bloco da barreira 2, com a mensagem do RP-09:
  `PROCESSO_POR_LEITURA_COMPUTADA` (`process['env']`), `MODULO_DO_PROCESSO_EM_TEXTO` (o texto `process` ou
  `node:process` em literal: `import`, `export`, `require()`, `import()` e `globalThis['process']`; falso positivo aceito,
  escrito no comentário), `PROCESSO_PELO_OBJETO_GLOBAL` (`globalThis`, `global`, `window` e `self`) e
  `PROCESSO_DESESTRUTURADO` (`const { process: p } = globalThis`). As 4 valem também em `tests/**`, onde não pegam nada.
  RP-12 contra a configuração da rodada 1: `Tests 15 failed | 13 passed (28)`; o 16º caso, com o seletor comentado:
  `Tests 1 failed | 28 skipped (29)`; verde: `Tests 29 passed (29)`.
- **Achado 4, barreira 3:** caso novo em `chave-no-pacote.test.mjs`, com `.env` e `.env.local` trazendo o nome e valores
  falsos. Contra uma cópia do script sem a linha 83: `=== PARCIALMENTE VERIFICADO` no lugar de `=== NAO VERIFICADO`,
  `Tests 2 failed | 9 passed (11)`; verde: `Tests 11 passed (11)`.
- **Achado 7, `ci.yml`:** o comentário diz "O script importa node:fs, node:path e o ./arquivo-de-variaveis/funcoes.mjs,
  que so importa node:fs e node:path".
- **Comandos:** `npm run lint` 0 · `npm test` 0, 45 arquivos, 3102 testes · `npm run verificar` 0, barreira 3 local com
  373 varridos, 350 lidos por inteiro, 23 não lidos por inteiro, VERIFICADO · `npm run formatar:check` 0.
- **Fica dito:** `process.env[nome]`, com nome montado numa variável, passa no lint; a barreira 3 é quem pega.

### Rodada 3 (achado A1 do guardião)

- **Feito:** o seletor de `NOME_DA_CHAVE_EM_TEXTO` no `eslint.config.mjs` passou a casar também o `TemplateElement` com o nome da chave (`Literal[value='SUPABASE_SERVICE_ROLE_KEY'], TemplateElement[value.cooked='SUPABASE_SERVICE_ROLE_KEY']`); mesma mensagem e mesmas exceções.
- **RP-12:** contra a configuração de antes, `AssertionError: src/lib/qualquer.ts: expected [] to deeply equal [ 1 ]` · `Tests 1 failed | 1 passed | 29 skipped (31)`; depois, `Tests 2 passed | 29 skipped (31)`.
- **Comandos:** `npm run lint` 0 · `npm test` 0, 45 arquivos, 3104 testes · `npm run formatar:check` 0 · o teste do lint com 31 de 31.
- **Arquivos:** `eslint.config.mjs` e `tests/barreiras/lint-do-ambiente.test.mjs`.

## dev-dados

- **Migrações:** nenhuma (`ls supabase/migrations | wc -l` = 16) · **tabelas:** nenhuma mudou
- **Tarefas:** 2.1 feita · 3.1 feita · 4.1 feita · 4.2 feita · 4.3 feita (a Q3 caiu: nada foi mudado no banco local)
- **Acesso por linha:** `npm run banco:rls` (teste) 0, VERIFICADO, 326 fatos · `npm run test:banco:local` 0:
  374 testes, 412 células (90 de permissão, 322 de recusa), verificador VERIFICADO com 326 fatos
- **Testes:** `npm test` 0, 42 arquivos, 3043 testes · novos: `arquivo-de-variaveis.test.mjs` 43,
  `verificar-rls-esquemas.test.mjs` 22
- **Tipos:** `banco:tipos:check` não rodado: sem mudança de esquema, e o token de teste não alcança produção (Q4)
- **Incompleto:** o `graphql_public` de produção não foi lido; o carregador do Next troca `$` pelo valor de outra
  variável, e o leitor recusa em vez de copiar isso; esquema exposto só pelo painel da hospedagem não é visto (M3)

### 2.1 · Medida, só leitura

Comandos contra o teste, todos de leitura: `supabase db query --linked` com um `select` só, rodado 2 vezes (na primeira
o banco recusou a consulta por um erro de tipo, código 400, e nada rodou) e `npm run banco:rls` 1 vez. Nenhum comando
contra produção. Identificador do teste mascarado como `<TESTE>`.

| Medida | Banco local | Teste |
| --- | --- | --- |
| M1 GraphQL | `pg_graphql` não instalado, disponível 1.6.1 | não instalado, disponível 1.6.3 |
| M2 `graphql_public` | 1 função, nenhuma tabela: `graphql_public.graphql("operationName" text, query text, variables jsonb, extensions jsonb)`, dono `supabase_admin`, `prosecdef = f`, sem `proconfig`, EXECUTE para PUBLIC, anon, authenticated e service_role, corpo md5 `4b822d188772a248642fbe43342f9f17` | igual, o mesmo md5 |
| M3 lista exposta | não está no banco: nenhum `pgrst.*` em `pg_db_role_setting`, nenhum esquema `pgrst`, nenhuma função `pre_config` | igual |
| M4 consulta nova | — | roda com o token de teste, como `postgres`: VERIFICADO |

- **Q3 caiu:** o GraphQL nasce desligado no banco local. O script do banco local não mudou.
- **Q6 caiu:** `graphql_public.graphql` roda com os direitos de quem chama. O mapa `ABERTOS_A_API_POR_DECISAO` nasce
  vazio.
- **M3 sem lugar no banco:** segui o "se não achar" do D4. Um teste exige que `ESQUEMAS_EXPOSTOS` seja igual ao
  `[api] schemas` do `config.toml`, e a saída diz "a lista da hospedagem nao fica no banco e nao foi lida".

### 3.1 · Leitor único (D1, Q2 (c))

`scripts/arquivo-de-variaveis/funcoes.mjs`, só com `node:fs` e `node:path`. Usa a expressão de linha do dotenv 16.3.1
embutido no `@next/env` 16.4.6. Recusa a linha repetida e o valor com `$`. Os cinco leitores (`verificar-chave-de-servico`,
`manter-banco-acordado/funcoes`, `verificar-tipos-do-banco`, `purgar-dado-pessoal`, `projetos-do-banco/funcoes`)
passam a usar o módulo, e também os cinco scripts que passavam o texto do `.env` adiante. `grep -rlF '.replace(/^"|"$/g'
scripts` não acha nada (código 1).

RP-12, vermelho: a tabela de 21 casos passada pelos leitores de hoje e comparada com o `@next/env`, num arquivo
temporário que apaguei depois da prova. O `valorDaLinha` tem o mesmo código dos três leitores que não dá para importar:

```text
 ❯ tests/barreiras/lb21-vermelho.test.mjs (43 tests | 25 failed)
     × aspas simples                      (valorDaLinha)
     × comentário no fim da linha         (os dois)
     × export na frente                   (os dois)
     × os leitores de hoje nem olham o .env.local
      Tests  25 failed | 18 passed (43)
```

Verde: `tests/barreiras/arquivo-de-variaveis.test.mjs`, 43 testes, código 0. Inclui a comparação com o `@next/env`, o
`.env.local` com o mesmo nome (a falta nomeia a variável e os dois arquivos, sem valor) e dois processos de verdade
(`verificar-tipos-do-banco` NAO VERIFICADO, purga NAO EXECUTADA). `chaves-do-banco.test.mjs` tinha um caso que contava com
o defeito (`<chave> # nota` fora do formato). Agora o comentário sai, como no site. Troquei o caso por `<chave> nota`.

Nesta máquina, o `.env.local` só traz `SITE_PUBLICADO` (li só os nomes): nenhum script para.

### 4.1 a 4.3 · Verificador (D4, D5, D6)

RP-12 no banco local, com o código de hoje, objetos plantados por SQL avulso fora do repositório:

```text
tabela sem RLS em graphql_public + pg_graphql ligado:
  lidas do catalogo — tabelas: 13 · visoes: 0 · funcoes: 3 · politicas: 47 · privilegios: 259
  lista nominal: 322 · sobram: 0 · faltam: 0 · regras quebradas: 0
=== VERIFICADO — LOCAL — banco local ===        (código 0: o defeito)
visão do dono + materializada + função do dono, abertas a anon:
  lista nominal: 322 · sobram: 16 · faltam: 0 · regras quebradas: 0
=== FALHA — LOCAL ===   só SOBRA; na lista nominal, ficariam verdes
```

Com o código novo, um objeto por vez, cada um apagado depois:

```text
tabela:  REGRA  graphql_public.plantada_sem_rls: sem controle de acesso por linha. Ative na migracao dela (RP-11).
visão:   REGRA  public.plantada_visao: visao com os direitos do dono, alcancavel por anon: ...
materializada: REGRA  public.plantada_materializada: visao materializada alcancavel por authenticated: ...
função:  REGRA  public.plantada_funcao(): funcao com o poder do dono, executavel por anon, authenticated. ...
GraphQL: REGRA  pg_graphql: GraphQL ligado (ligado 1.6.1). ...
         (cada um: === FALHA — LOCAL ===, código 1)
visão com security_invoker = true: regras quebradas: 0 (só SOBRA, porque não está na lista)
sem plantados (0 tabelas, 0 funções, 0 extensões restantes):
  entrada GraphQL: desligado
  lista nominal: 326 · sobram: 0 · faltam: 0 · regras quebradas: 0
=== VERIFICADO — LOCAL — banco local ===
  326 fatos do catalogo, iguais aos da lista nominal.
  esquemas lidos: public, graphql_public, privado · GraphQL desligado
```

Catálogo simulado, `tests/barreiras/verificar-rls-esquemas.test.mjs`, contra o código de hoje: `Tests 21 failed | 1
passed (22)`. O único verde foi a tabela sem RLS, porque o JavaScript de hoje já acusa a tabela quando ela chega até ele.
O defeito estava na consulta, e foi provado acima. Com o código novo: 22 de 22.

Projeto de teste, `npm run banco:rls`, código 0:

```text
  lidas do catalogo — tabelas: 13 · visoes: 0 · funcoes: 4 · politicas: 47 · privilegios: 262
    public (exposto): tabelas 13 · visoes 0 · funcoes 2 · politicas 47 · privilegios 257
    graphql_public (exposto): tabelas 0 · visoes 0 · funcoes 1 · politicas 0 · privilegios 3
    privado (nao exposto): tabelas 0 · visoes 0 · funcoes 1 · politicas 0 · privilegios 2
  entrada GraphQL: desligado
  lista nominal: 326 · sobram: 0 · faltam: 0 · regras quebradas: 0
=== VERIFICADO — TESTE — projeto <TESTE> ===
  326 fatos do catalogo, iguais aos da lista nominal.
```

Os avisos passam de 16 para 32: os privilégios padrão de `supabase_admin` agora saem por esquema (`em public` e
`em graphql_public`, 16 cada). Nenhuma migração alcança esses privilégios. Lista nominal: 322 → 326 (a função do
`graphql_public` e as 3 concessões de EXECUTE).

- **Desvio:** o leitor confere todos os arquivos que o site lê antes do `.env` (`.env.local`, `.env.development*`,
  `.env.production*`), e não só o `.env.local`. Assim o script nunca usa um valor diferente do que o site usaria sem
  avisar. Testes fora de `tests/barreiras/` que mudei: nenhum. Arquivos mudados em `tests/barreiras/` que já existiam:
  `chaves-do-banco`, `migracoes-de-acesso` (a função da plataforma fica fora da comparação com as migrações) e
  `verificar-rls` (o catálogo simulado ganha as linhas de esquema e de GraphQL, e a função conta 4).


### Rodada 2 (correção do revisor, achado 4)

- **Feito:** 12 casos novos em `tests/barreiras/banco-acordado.test.mjs`, grupo "NAO EXECUTADA: o nome também num
  arquivo que o site lê antes do .env": 5 casos, um por arquivo de `OUTROS_ARQUIVOS`; 1 com os dois nomes no
  `.env.local`; 1 com endereço e chave prontos para uso, que prova a `funcoes.mjs:281`; e 5 que rodam o script de verdade
  como processo, numa cópia em pasta temporária, com `env: {}` e o `fetch` falso que só conta. Todos exigem código 2,
  NAO EXECUTADA, `leituras: 0 · com sucesso: 0`, 0 pedido, a variável e os dois arquivos nomeados, sem o valor.
- **RP-12, vermelho** (cópia com a linha 281 trocada por `faltasAntesDoPedido(destino, segredo)`, pasta apagada depois):

```text
     × com endereço e chave em forma de uso, a falta do arquivo ainda impede todo pedido 2ms
AssertionError: expected [ +0, 'EXECUTADA', 3, 3 ] to deeply equal [ 2, 'NAO EXECUTADA', +0, +0 ]
 Test Files  1 failed (1)
      Tests  12 failed | 103 passed (115)      código 1
```

- **Verde:** `Tests 115 passed (115)`, código 0. `npm test` com código 0, 45 arquivos e 3102 testes (a primeira
  execução deu 1 falha em `lint-do-ambiente.test.mjs`, gravado pelo `dev-frontend` durante a execução; sozinho, 29 de 29).
- **Arquivos:** só `tests/barreiras/banco-acordado.test.mjs`.
- **Incompleto:** nenhum caso de processo para o endereço repetido no outro arquivo (coberto só pelo teste unitário).

## guardiao-visual

Não entrou: a change não tem tela (`design.md`, D9). O diff de `src/app`, `public` e `src/lib/supabase/tipos.ts` contra a `main` saiu vazio, código 0.

## qa-acessibilidade

Não entrou: a change não tem tela nem teste de ponta a ponta novo; ele só entraria com a Q1 (b), e o gestor decidiu (a). O líder técnico rodou `npx playwright test`: 747 passaram, 18 pulados, código 0.

## revisor

### Passagem 1 · REPROVADO

- **Conferiu:** 32 arquivos do diff e os 7 da change · 5 critérios de aceite e 21 cenários · 9 regras.
- **Achados:** (1) `eslint.config.mjs:141-166`: o lint deixa passar `process['env']`, `import` de `node:process` e `globalThis.process.env`, e a §6 dá o LB-11 como fechado (Princípio 10); (2) `SEGURANCA.md:626`: a linha do host na falha de rede é `:191-192`, não `:196-197`; (3) README e `.env.example` falam só do `.env.local`, e o leitor para também com `.env.development*` e `.env.production*`, desvio a declarar; (4) a parada do `.env.local` sem teste em processo no banco acordado e na barreira 3 (RP-12, parcial); (5) as linhas da §6 citam o guardião antes dele rodar, e a do LB-10 depende do CI do PR; (6) seções `guardiao-visual`, `qa-acessibilidade` e a conferência de escopo em branco; (7) `ci.yml:335`, o comentário dos imports da barreira 3 inexato; (8) ADR-0007, o custo da (b) parafraseado como transcrição.
- **Não conseguiu conferir:** o lado da `main` linha a linha (sem leitura do repositório); 8 arquivos lidos só por busca; nada rodado; o passo novo no CI.
- **Correções:** 1, 4 (barreira 3) e 7 pelo `dev-frontend`; 4 (banco acordado) pelo `dev-dados`; 2, 3, 6 e 8 pelo líder técnico; 5 fica pendente por natureza até o guardião e o CI do PR, e a entrega diz isso.

### Passagem 2 · APROVADO COM RESSALVA (só a rodada de correções)

- **Conferiu:** 10 arquivos da rodada, os 8 achados e 4 regras. Achados 1 a 4, 7 e 8 fechados; 6 fechado nas duas seções; 5 pendente por natureza.
- **Achados novos:** (a) `SEGURANCA.md` §6 (LB-11) e §3 declaravam só o `process.env[nome]` como limite, e também passam o objeto global por apelido (`const g = globalThis; g.process.env.X`) e o nome montado em texto (`require('pro' + 'cess')`, `globalThis['pro' + 'cess']`, `Reflect.get`) · Princípio 10 · basta declarar; (b) a conferência de escopo do relatório ainda com o texto do modelo.
- **Não conseguiu conferir:** nada rodado; o diff contra a `main` linha a linha; o `spawnSync` com `env: {}` no CI; o passo novo no CI.
- **O que o líder técnico fez:** (a) e (b) eram só texto, e foram escritos pelo líder técnico depois desta passagem, sem uma terceira passagem do `revisor` (dieta, item 4; lembrete do gestor: "achado de texto que não bloqueia vira desvio"). Vai à entrega como desvio. O `guardiao-appsec`, que roda depois, lê esse texto.

### Passagem 3 · APROVADO COM RESSALVA (só a rodada do A1 e dos textos)

- **Conferiu:** 7 arquivos, os 5 itens da rodada (o seletor do A1 e o teste; as linhas do inventário; a volta do LB-10; o "Fica dito" do LB-11 e da §3; a conferência de escopo), 4 regras. Os 5 fechados; nenhum falso positivo em `src/`.
- **Achados novos, informativos:** (1) `SEGURANCA.md:651-652`: `chave-no-pacote.test.mjs:64` está em "processo filho sem `env:` explícito", mas passa `env: ambiente`, uma cópia inteira do ambiente; a categoria está errada · Princípio 10; (2) `SEGURANCA.md:1169` e `:224-225`: o "Fica dito" não cobre código montado em texto e executado (`new Function`, `eval`), e o LB-11 diz "todo uso [...] que não seja leitura de membro por nome" antes de declarar o `process.env[nome]` · Princípio 10 · basta declarar.
- **Não conseguiu conferir:** nada rodado; o `eslint.config.mjs` contra a `main` linha a linha; se `no-eval` e `no-new-func` vêm dos conjuntos do Next; o passo novo no CI.
- **O que o líder técnico fez:** é a terceira passagem do `revisor` com pedido de correção, e os dois achados são de texto e não bloqueiam. Pela dieta (item 4) e pelo lembrete do gestor ("na 3ª a decisão vem para mim"; "achado de texto que não bloqueia vira desvio"), não foram corrigidos: vão ao Portão 2 como desvio, para o gestor decidir.

## guardiao-appsec

O guardião não escreve: o líder técnico registra o relatório em uma tela por passagem, com a lista
de achados inteira; a saída de comando e o aceite do Gabriel vão literais.

### Passagem 1 · levantamento · conferência completa

- **Veredito:** APROVADO COM RESSALVAS · bloqueante 0 · alta 0 · média 0 · baixa 1 · informativa 3 · conferência completa (41 arquivos; 29 lidos inteiros, 10 em parte, o `relatorio.md` e o `.openspec.yaml` não abertos).
- **Achados:**
  - **A1** · AS-10 (com AS-01) · baixa · provável · `eslint.config.mjs:124-130` · o nome da chave num template sem expressão (`process.env[` + crase + nome + crase + `]`) não casa com nenhuma das 8 regras da barreira 2; o lint fica verde e só a barreira 3 pega, se a página estiver no build · critério: a barreira 2 recusa o nome também em template sem expressão, com caso vermelho antes e verde depois; ou a forma entra pelo nome nos limites da §3 e da linha do LB-11.
  - **A2** · AS-01 · informativa · `scripts/verificar-rls/funcoes.mjs:382,478` · o verificador imprime o identificador do projeto sem máscara, e a tarefa 4.4 leva a saída ao relatório · critério: o relatório sem o identificador de teste sem máscara, conferido antes do commit.
  - **A3** · AS-09 · informativa · `SEGURANCA.md:651-652` e `:667-674` · o inventário da §5 com as linhas de `chave-no-pacote.test.mjs` e `banco-acordado.test.mjs` desatualizadas, e o `spawnSync` novo de `banco-acordado.test.mjs:980` fora da lista · critério: as linhas batem com os arquivos.
  - **A4** · AS-10 · informativa · `SEGURANCA.md:1165` · o LB-10 sai da §6 antes do passo novo rodar no CI, sem dizer que volta se a evidência faltar · critério: a linha diz que volta aos riscos em aberto se o passo não aparecer verde no CI do PR, no topo aprovado, e o Portão 2 registra a saída do passo.
- **Pedidos de comando** (rodados pelo líder técnico, todos na lista fechada da §5):

```text
P1 · AS-01 · git grep -c -a --untracked -e 'sb_secret_[A-Za-z0-9]' -- '<relatorio.md da change>' · saída vazia · código 1
P2 · AS-01 · git grep -c -a --untracked -e 'sbp_[A-Za-z0-9]' -- '<relatorio.md da change>' · saída vazia · código 1
P3 · AS-01 · git grep -c -a --untracked -e 'eyJhbGci' -- '<relatorio.md da change>' · saída vazia · código 1
P4 · AS-01 · git grep -c -a --untracked -e 'gh[pousr]_[A-Za-z0-9]' -- '<relatorio.md da change>' · saída vazia · código 1
P5 · AS-01 · git grep -c -a --untracked -e 'github_pat_[A-Za-z0-9]' -- '<relatorio.md da change>' · saída vazia · código 1
P6 · AS-01 · git grep -c -a --untracked -e 'PRIVATE KEY' -- '<relatorio.md da change>' · saída vazia · código 1
P7 · AS-01 · git grep -c -a --untracked -e 'postgres[a-z]*://' -- '<relatorio.md da change>' · saída vazia · código 1
P8 · AS-01 · git grep -c -a --untracked -e 'sb_publishable_[A-Za-z0-9]' -- '<relatorio.md da change>' · saída vazia · código 1
P9 · AS-08 · git diff main -- 'package.json' · saída vazia · código 0
P10 · AS-08 · git diff main -- 'package-lock.json' · saída vazia · código 0
```

- **Riscos aceitos pelo Gabriel:** nenhum novo. Tocados sem mudança de exposição: a chave secreta de produção no `.env` (a ampliação escrita), o LB-13 (só a leitura do `.env` da purga mudou) e o token dos agentes (o `ci.yml` sem segredo nem ambiente novo).
- **O que o líder técnico fez:** A1 pelo `dev-frontend` (rodada 3); A2 conferido: o identificador do projeto de teste aparece 0 vezes no relatório e no `SEGURANCA.md`, e a saída da 4.4 está mascarada; A3 e A4 escritos no `SEGURANCA.md`. A conferência da ampliação literal na §6 contra a fonte, que o guardião não abre: igual, letra por letra, à frase do briefing do gestor.

### Passagem 2 · nova invocação, só a rodada de correção · conferência completa sobre a rodada

- **Veredito:** APROVADO · bloqueante 0 · alta 0 · média 0 · baixa 0 · informativa 0 novos. A1, A3 e A4 fechados; A2 fechado pelos pedidos abaixo.
- **Achados:** nenhum novo.
- **Pedidos de comando** (rodados pelo líder técnico, na lista fechada da §5):

```text
P1 · AS-01 · git grep -c -a --untracked -e '[a-z]\{20\}' -- 'openspec/changes/papeis-da-diretoria-no-banco-3/relatorio.md'
openspec/changes/papeis-da-diretoria-no-banco-3/relatorio.md:2
código 0
P2 · AS-01 · git grep -c -a --untracked -e '<identificador de produção>' -- 'openspec/changes/papeis-da-diretoria-no-banco-3/relatorio.md'
openspec/changes/papeis-da-diretoria-no-banco-3/relatorio.md:2
código 0
```

  As duas contagens são iguais: toda linha com o formato de identificador de projeto é a de produção, que já é pública no código. O A2 fecha.
- **Riscos aceitos pelo Gabriel:** nenhum tocado. A saída do LB-10 da §6 ainda depende do passo do CI verde no Portão 2.

## Líder técnico — conferência de escopo

Escopo de escrita é instrução, não trava: depois de cada passagem, o `git status` só pode mostrar
arquivos do escopo daquele agente. Escopos esperados — `especificador` `openspec/` ·
`dev-frontend` `src/` · `dev-dados` `src/` e `supabase/` · `guardiao-visual` prints da change ·
`qa-acessibilidade` `tests/` · `revisor` nenhum · `guardiao-appsec` nenhum.

- **Escopo desta change:** o D9 do `design.md`, aprovado no Portão 1, dá ao `dev-dados` `scripts/`, `supabase/verificacoes/`,
  `supabase/config.toml`, o script do banco local e `tests/barreiras/`, e ao `dev-frontend`
  `scripts/verificar-chave-de-servico.mjs`, `eslint.config.mjs`, `.github/workflows/ci.yml` e `tests/barreiras/`. Os
  escopos acima são os do modelo, e valem onde a proposta não diz outro.
- **Arquivos fora do escopo, por agente:** nenhum em nenhuma passagem. `especificador`: só a pasta da change. `dev-dados`,
  rodada 1: `scripts/` (o leitor único, os scripts que o usam e o verificador), `supabase/verificacoes/catalogo-de-acesso.sql`
  e `tests/barreiras/`; rodada 2: só `tests/barreiras/banco-acordado.test.mjs`. `dev-frontend`, rodadas 1 a 3: só os
  quatro caminhos do D9; a página plantada da 3.3 foi apagada, e `git status --porcelain -- src/app` saiu vazio.
  `revisor`, passagens 1 e 2: `git status` igual antes e depois. Depois de cada passagem: índice vazio, `HEAD`
  `49c26a3`, 194 commits alcançáveis, a branch ausente no remoto, a `main` remota em `49c26a3`, o conjunto `21128245`
  igual e a conferência do ambiente com código 0.
- **`.git/config`:** a chave nova `branch.claude/project-thread-5zqt7f.vscode-merge-base` (ver a seção dos textos).

## Líder técnico — decisões do Portão 1, literais

Fonte: `C:\Projetos\liacup-ponte\para-o-dev.md`, "Portão 1 aprovado", 20/12/2026 18:30, do gestor.

> Portão 1 da `papeis-da-diretoria-no-banco-3` **aprovado**, com as 15 tarefas.
>
> Desvios aceitos: a palavra corrigida na Q5 (b); o PR antes do archive, para o CI provar o passo novo; nenhum delta em
> `equipe-de-agentes`; os três limites ditos sem solução (página feita a cada pedido, leitura por nome montado em variável,
> o `graphql_public` de produção lido só pelo verificador do Gabriel antes da release), cada um escrito na §3.
>
> - **Q1: (a).** Valor de prova sem segredo no passo `Build` do `Verificacoes` e um passo que o procura no build inteiro. A
>   página feita a cada pedido fica dita na §3, com destino na R3.
> - **Q2: (c).** Os scripts leem o `.env`; README e `.env.example` mandam os valores para ele; e o script para como não
>   verificado se o `.env.local` trouxer um nome que ele usa.
> - **Q3: (a)**, se a medida da 2.1 achar o GraphQL ligado no banco local. Se não achar, a questão cai, e o relatório diz.
> - **Q4: (b).** Fecha com motivo até a próxima change que tocar o `.claude/`, com uma linha no PLANO que leve também o
>   escopo de escrita do `dev-dados` (`scripts/` e `tests/`). Nada vai ao Gabriel nesta change.
> - **Q5: (a).** Uma change. Se não couber, saem a 5.4, a 5.3 e as trocas da Q8 na 5.2, para a
>   `leitura-de-noticias-e-eventos`, nessa ordem.
> - **Q6: (a)**, se a 2.1 confirmar: exceção nomeada para `graphql_public.graphql`, válida só enquanto o verificador vir o
>   GraphQL desligado, conferida pelo `revisor` e pelo guardião.

## Líder técnico — tarefa 1.1, o registro literal

### A entrega final da `papeis-da-diretoria-no-banco-2` e da `tipos-do-banco-graphql-public`

Fonte: `C:\Projetos\liacup-ponte\historico\2026-12-20-1755-papeis-da-diretoria-no-banco-2-e-tipos-entrega-final.md`,
entrega do líder técnico ao gestor, 20/12/2026 17:55. Trechos literais:

> Lado do GitHub: `main` remota `49c26a3211eda3cf02635a4c0eec03f2d5bc5541` · PR 37 `MERGED`, `headRefOid`
> `89f13b1514280d48447ecb845d8008ba601bfc15`, merge `53f69f623f54c9187e4e53bbe95693f5c62a260d` · PR 38 `MERGED`,
> `headRefOid` `b578bfe9e2caf276e16d227fa931fa87a145c5f6`, igual ao sha aprovado, merge
> `49c26a3211eda3cf02635a4c0eec03f2d5bc5541` · conjunto `21128245` `active · 0 (o campo veio) · never ·
> deletion,non_fast_forward,pull_request,required_status_checks`, igual em todas as leituras do dia

| O que | Resultado |
| --- | --- |
| CI da `main` no merge do PR 38, execução `50673032722` | `Tipos do banco` 1m9s · `Verificacoes` 13m38s · `Build para a barreira da chave` 56s · `Chave fora do pacote` 7s, os 4 verdes |
| `Banco acordado` pelo botão, execução `50677693105`, rodado pelo Gabriel | verde, 7s no job |
| Contagem em produção antes do merge do PR 38, pelo líder técnico | 32 de 32, 0 em tudo |

Passos 4 a 6, rodados pelo Gabriel no terminal dele, 20/12/2026, saídas coladas por ele (o valor do token não aparece):

> Contagem antes, PRODUCAO: as 16 contagens em 0, `contagens: 32 · medidas: 32 · não medidas: 0`.

```text
migrar, no projeto de PRODUCAO
    Finished supabase db push.
    Initialising login role...
    Connecting to remote database...
    Do you want to push these migrations to the remote database?
     • 0014_papel_da_diretoria.sql
     • 0015_enderecos_https.sql
     • 0016_concessoes_por_coluna.sql
     [Y/n] y
    Applying migration 0014_papel_da_diretoria.sql...
    Applying migration 0015_enderecos_https.sql...
    Applying migration 0016_concessoes_por_coluna.sql...
=== EXECUTADO — migrar, PRODUCAO ===
```

```text
Controle de acesso por linha — PRODUCAO — projeto yrmingntgzsojwnqfhmn
  13 tabelas com rls ativo; controle_de_origem sem politica por decisao; mensagens com 3 politicas, as outras 11 com 4
  lidas do catalogo — tabelas: 13 · visoes: 0 · funcoes: 3 · politicas: 47 · privilegios: 259
  lista nominal: 322 · sobram: 0 · faltam: 0 · regras quebradas: 0
  16 avisos "fora do alcance das migracoes: tabela nova de supabase_admin", anon e authenticated, 8 privilégios cada
=== VERIFICADO — PRODUCAO — projeto yrmingntgzsojwnqfhmn ===
  322 fatos do catalogo, iguais aos da lista nominal.
```

> As linhas das tabelas e dos avisos estão resumidas aqui. A saída inteira está na mensagem dele no chat do projeto.
>
> Contagem depois, PRODUCAO: as 16 contagens em 0, `contagens: 32 · medidas: 32 · não medidas: 0`. Teste sem mudança: as
> 27 linhas de exemplo, 1 mensagem, 1 registro de origem, 0 contas.
>
> **Os 16 avisos:** rodei o `npm run banco:rls` no teste, e ele mostra os mesmos 16, também com VERIFICADO. Vêm dos
> privilégios padrão do papel `supabase_admin` da plataforma, que nenhuma migração alcança. Não são novos.

### A conferência do gestor de que o token de produção foi apagado

Fonte: `C:\Projetos\liacup-ponte\historico\2026-12-20-1805-papeis-da-diretoria-no-banco-3-briefing.md`, do gestor,
20/12/2026 18:05, literal:

> **O token de produção, conferido pelo gestor em 20/12/2026 17:56**, numa aba nova da página de tokens do Supabase, com
> os valores mascarados: `migracao-producao-2026-12-20` não está mais na lista. Ficaram só o `cli-teste-liacup-2026-12`
> (vence em 20/03/2027) e o `ci-portal-liacup-2026-11` (vence em 21/11/2027). Isso responde a pergunta que você fez ao
> Gabriel.

### A ampliação do Gabriel na linha da chave secreta de produção

Palavras do Gabriel, 20/12/2026 15:38, literais, trazidas pelo briefing do gestor (ponte, 20/12/2026 18:05): "a chave
secreta de produção no .env também volta a bloquear antes de ir ao ar a primeira página que lê o banco de produção".
Escritas na condição da linha "Chave secreta de produção no `.env`" da §6 do `docs/SEGURANCA.md`.

## Líder técnico — tarefa 4.4, só leitura no projeto de teste

`npm run banco:rls`, 20/12/2026, código 0, final da saída literal (o identificador do projeto mascarado):

```text
=== VERIFICADO — TESTE — projeto <projeto> ===

  326 fatos do catalogo, iguais aos da lista nominal.
  esquemas lidos: public, graphql_public, privado · GraphQL desligado
```

Antes do final, 32 avisos "fora do alcance das migracoes: tabela nova de supabase_admin", os mesmos 16 da `-2`, agora
contados por esquema (`em public` e `em graphql_public`).

`npm run test:banco`, 20/12/2026, código 0: `celulas verificadas: 412 · de permissao: 90 · de recusa: 322` ·
`Test Files 8 passed (8)` · `Tests 374 passed (374)`. Nenhum comando mirou produção.

## Líder técnico — tarefas 5.1 a 5.4, os textos

- **5.1:** `docs/SEGURANCA.md` versão 3.16. §5: o inventário de leitura do ambiente refeito com as linhas de hoje (o
  leitor único, os scripts que o usam, os três testes novos com processo filho); a primeira troca da Q8 sai junto,
  `tipos-do-banco.test.mjs:928` e `:930` viraram `:931` e `:933`. §6: LB-10, LB-11 e LB-21 em "Saíram da lista", com a
  evidência; nenhuma linha dos riscos em aberto com esta change como prazo. o README manda os valores
  para o `.env` (Q2 (c)). O `.env.example` foi editado e depois devolvido ao texto da `main`: a barreira recusou o
  `git add .env.example` ("caminho com parte .env é recusado (A1)"), e a recusa não se contorna. A troca vai ao Portão 2
  como decisão.
- **5.2:** §3, R2: os esquemas expostos, o GraphQL desligado, a regra do papel em visão e função, as três barreiras, e,
  em "Pode dar errado", o esquema exposto só pelo painel, o `graphql_public` de produção, o nome montado numa variável e
  a autoria gravada por outra pessoa (a segunda e a terceira trocas da Q8). §3, R3: a página feita a cada pedido fora da
  barreira 3 (Q1 (a)).
- **5.3:** `docs/ADR-0007-papel-em-app-metadata.md`, com a Q3 (a) da `-2`; o ADR-0001 sem mudança; a linha no README.
- **5.4:** Q4 (b): a linha no `docs/PLANO-DE-DESENVOLVIMENTO.md`, na linha da change, com o `dev-dados.md:34` e o escopo
  de escrita do `dev-dados`. Nada no `.claude/`.
- **Achado da 3.4, fechado por pedido do líder técnico:** o `dev-frontend` relatou que `const { env } = process` e
  `const p = process` passavam no lint. A barreira 2 passou a recusar também o `process` fora de leitura de membro
  (segunda rodada do `dev-frontend`, só sobre o `eslint.config.mjs` e o teste do lint).
- **Decisão do líder técnico:** o `scripts/verificar-chave-de-servico.mjs` tem 190 linhas; o limite de 150 linhas do
  padrão é de componente, e o script fica inteiro.
- **`.git/config` com 19 chaves** a partir da passagem do `dev-dados` (eram 18 no Portão 1): a chave nova é
  `branch.claude/project-thread-5zqt7f.vscode-merge-base = origin/main`, a mesma que o editor grava nas outras branches.
  Está na lista da conferência, que saiu com 0 em todas as leituras.

## Líder técnico — tarefa 6.1, as verificações depois da última correção

| Comando | Código de saída | Contadores |
| --- | --- | --- |
| `npm run verificar` | 0 | barreira 3 local VERIFICADO |
| `npm test` | 0 | 45 arquivos, 3104 testes |
| `npx playwright test` | 0 | 747 passaram, 18 pulados |
| `npm run test:banco` (teste, só leitura de política) | 0 | 374 testes, 412 células (antes da rodada 2, que não tocou banco) |
| `npm run test:banco:local` | 0 | 374 testes, VERIFICADO, GraphQL desligado |
| `npx --no-install openspec validate --all --strict` | 0 | 16 passam |
| `git diff --exit-code main -- src/app public src/lib/supabase/tipos.ts` | 0 | |
