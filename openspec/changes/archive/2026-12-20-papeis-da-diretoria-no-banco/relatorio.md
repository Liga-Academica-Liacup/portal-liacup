# Relatório — papeis-da-diretoria-no-banco

Cada agente escreve a própria seção. Número quando houver número. Incompleto declarado incompleto.

## especificador

- **Artefatos:** em `openspec/changes/papeis-da-diretoria-no-banco/`: `proposal.md`, `design.md` (com a
  lista de 14 passos do Gabriel), `tasks.md`, `specs/camada-de-dados/spec.md` (3 requisitos novos, 13
  cenários) e `specs/equipe-de-agentes/spec.md` (1 novo e 1 modificado, 9 cenários) · 5 requisitos, 22
  cenários · 15 tarefas, no limite.
- **Questões em aberto:** Q1 a Q7, na proposta, todas com a recomendação (a). Q2 e Q3 são do Gabriel.
- **Contradições achadas:**
  - a spec `camada-de-dados` diz que conteúdo do site "SHALL ser arquivado em vez de removido", e as
    tabelas `ligantes` e `docentes` são tratadas como conteúdo no código. A proposta trata o nome de pessoa
    como dado pessoal, que a mesma spec manda remover em definitivo;
  - a §3 do `DADOS-PESSOAIS.md` chama a purga de única operação que remove de verdade (corrigida no D6);
  - o PLANO fala em "10 achados de banco", e a §6 do `SEGURANCA.md` tem 11.
- **Incompleto:** os 11 achados LB não são atendidos aqui (Q1). As páginas de documentação foram lidas
  por agente de leitura a pedido do líder técnico, duas delas em parte por resumo; o que depende disso está
  dito no `design.md`.

## Líder técnico — antes da proposta, 18/12/2026

**A homologação.** A `release/1.0.0` foi atualizada pelo Gabriel, no terminal dele, pela nota "Transição"
do `CLAUDE.md`: `a62e34557c94f15b5e9023f77420641e3d43a1b5`, com os pais
`132e5c5aef6a63796588ecf3e34a3c6875745f49` e `7f981f20f49eb0f4e4403313d5ba9d52442fa7db`. A diferença dela
para a `main` (`git diff --stat`) saiu vazia.

**O P23 dela**, nas seis rotas, medido duas vezes com o mesmo resultado: na sessão anterior (registro na
ponte, `historico/2026-12-18-2200-homologacao-atualizada-e-p23.md`) e nesta. `curl 8.7.1`. Linha do `.env`
contada antes do uso, com `grep -c`: nome 1, aspas duplas 0, aspas simples 0, `#` 0, vazio ou espaço depois
do `=` 0, espaço no fim 0, as duas últimas depois de tirar o `\r`. Nesta sessão, a busca do valor do segredo
em `a62e345` e na árvore: código 1 e saída vazia nas duas.

```
deployments?sha=a62e34557c94f15b5e9023f77420641e3d43a1b5  ->  8678737291 · Preview · vercel[bot] · o mesmo sha
deployments/8678737291/statuses  ->  success	https://portal-liacup-5co275eyy-liacup1.vercel.app	vercel[bot]	2026-12-19T00:56:29Z
```

`/`, `/sobre`, `/equipe`, `/projetos`, `/processo-seletivo` e `/contato`: `HTTP/1.1 200 OK`, sem `Location`,
com o `X-Matched-Path` da própria rota, `X-Robots-Tag: noindex` e os cinco cabeçalhos de segurança.

**O link compartilhável acompanha a branch.** O líder técnico pediu ao Gabriel que o abrisse numa janela
anônima e conferisse a Equipe nova. Resposta literal, em 18/12/2026, 22:02: "conferi, ta atualizado". O
link não está em arquivo nenhum.

**O resto do item 1 do briefing** está em "Tarefa 1.1", abaixo.

## Portão 1 — aprovado pelo gestor em 18/12/2026, 22:12

Fonte: ponte, `historico/2026-12-18-2212-papeis-da-diretoria-no-banco-portao-1-aprovado.md`. Trechos
literais.

> Portão 1 da `papeis-da-diretoria-no-banco` **aprovado**. Conferido pelo gestor no disco: branch
> `claude/project-thread-h84k5u`, HEAD `3f1ae4f8b5dca1f272b7a852d23dd9ea45b04a34` igual ao remoto; base
> `7f981f2` (`main` local e remota); 8 arquivos novos, todos em
> `openspec/changes/papeis-da-diretoria-no-banco/`; árvore limpa; 15 tarefas; a lista única do Gabriel lida.
> A `release/1.0.0` em `a62e345`, com o P23 nas seis rotas e o link conferido pelo Gabriel.
>
> Desvios aceitos: a `release/1.0.0` atualizada pelo Gabriel, pela nota "Transição" do `CLAUDE.md`, que sai
> nesta change; o nome da branch; commit e push da proposta antes do portão; os passos do Gabriel antes do
> merge.
>
> - **Q1: (a).** Três changes: esta (chaves, `gh`, nomes, textos); a `papeis-da-diretoria-no-banco-2`
>   (LB-01, 03, 09, 19, 20, 29, 30 e 31); a `-3` (LB-10, 11 e 21). Atualize o PLANO com as três linhas.
> - **Q2: (a)**, decisão do Gabriel abaixo.
> - **Q3: (a)**, decisão do Gabriel abaixo.
> - **Q4: (a).** Os nomes das variáveis ficam; a spec e o `.env.example` dizem que `ANON_KEY` guarda a chave
>   publicável.
> - **Q5: (a).** Revogar o segredo JWT legado nos dois projetos, como na lista (passos 7, 8 e 14).
> - **Q6: (a)**, com o aceite do Gabriel abaixo. Concordo com a leitura: o nome de pessoa é dado pessoal e
>   sai, não é arquivado como conteúdo do site. Registre essa leitura na spec, com a origem.
> - **Q7: (a).** Meça primeiro se o campo some com o token novo. Se sumir, a leitura diz "não lida", e o
>   Gabriel confere a lista de dispensa no painel antes de cada release; acrescente esse passo ao checklist
>   de release.
> - **Achado novo (GitHub Desktop e CLI do Supabase): entra nesta change**, decisão do Gabriel abaixo. Na
>   lista dele, logo depois do passo 12: sair do GitHub Desktop nesta máquina e revogar o OAuth App "GitHub
>   Desktop" em _Settings › Applications_; sair da CLI do Supabase (`supabase logout`). Se o fluxo local
>   precisar da CLI logada (`npm run banco:tipos`, por exemplo), diga qual passo e traga a saída com um token
>   restrito, sem parar o resto. **A medição do alcance não lê valor nenhum:** só a existência da entrada
>   (por exemplo, a lista do Gerenciador de Credenciais sem segredos, ou a presença do arquivo de token da CLI
>   sem abri-lo), antes e depois. Nenhum valor de credencial em saída, relatório ou log. Se a dieta passar de
>   15 tarefas, os textos (item 6 do briefing) saem para a `-2`.
> - **LB-09:** o banco local no CI fica para a `-2`, como você propõe.

**A decisão e o aceite do Gabriel, literais.** Pergunta do gestor, 18/12/2026, 22:08:

> "Você aceita os quatro? Se sim, mande "sim" ou esta linha: "sim: token restrito no gh e no git push, saio do
> GitHub Desktop e da CLI do Supabase nesta máquina, e os nomes podem sair do banco sem volta""
>
> Os quatro eram as recomendações do gestor: (1) no `gh`, um token de granularidade fina só no repositório do
> portal, renovado a cada 180 dias (Q2 (a)); (2) o mesmo token na credencial do `git push` (Q3 (a)); (3) sair
> do GitHub Desktop e da CLI do Supabase nesta máquina, entrando de novo só quando ele precisar (achado novo);
> (4) os nomes saem das duas tabelas do banco de produção, sem volta (Q6 (a)).

Resposta do Gabriel, 18/12/2026, 22:09, literal:

> "sim"

## Tarefa 1.1 — o registro pedido pelo briefing

**A conferência do gestor dos quatro prints do foco**, na aprovação do Portão 2 da `preparar-lancamento-2` no
sha `8f49ad3ed1940a5d96af79b2573898c3c9ee7033` (ponte,
`historico/2026-12-18-2140-preparar-lancamento-2-portao-2-aprovado.md`), literal:

> - **os quatro prints do foco, vistos pelo gestor em 18/12/2026 21:35:** a inicial em 390 px é o "depois" que
>   o Gabriel aprovou; a inicial em 1280 e o topo de `/processo-seletivo` em 390 e 1280 mostram o mesmo anel
>   2 px por fora, com o respiro de 1 px, sem tocar letra, e o texto com as mesmas quebras do "antes". Isso
>   fecha o desvio do `revisor` 3 e o I1 do guardião sobre os três prints que não estavam na pergunta ao
>   Gabriel. Registre esta conferência na primeira tarefa da próxima change, porque mudar o relatório agora
>   mudaria o sha.

**O P23 do topo `8f49ad3`** (ponte, `historico/2026-12-18-2120-preparar-lancamento-2-portao-2.md`): deployment
`8677934878`, do sha `8f49ad3…`, `success` por `vercel[bot]`, host
`portal-liacup-9mk1acu6r-liacup1.vercel.app`.

| Rota                 | Resposta          | `X-Matched-Path`     | Cinco cabeçalhos | `X-Robots-Tag` |
| -------------------- | ----------------- | -------------------- | ---------------- | -------------- |
| `/`                  | `HTTP/1.1 200 OK` | `/`                  | presentes        | `noindex`      |
| `/processo-seletivo` | `HTTP/1.1 200 OK` | `/processo-seletivo` | presentes        | `noindex`      |
| `/equipe`            | `HTTP/1.1 200 OK` | `/equipe`            | presentes        | `noindex`      |

**A entrega final da `preparar-lancamento-2`** (ponte,
`historico/2026-12-18-2148-preparar-lancamento-2-entrega-final.md`):

- PR 35 na `main` pelo sha aprovado, `MERGED` em 2026-12-19T00:32:15Z, commit de merge
  `7f981f20f49eb0f4e4403313d5ba9d52442fa7db`, pais `20ac1b4…` e `8f49ad3…`.
- CI do push na `main`, execução `50418776753`, verde nos quatro jobs: Verificacoes (747 passam, 18
  pulados), Build para a barreira da chave, Tipos do banco e Chave fora do pacote.
- Produção, deployment `8678379065`: `/` em 200 na página em construção, `/equipe` e `/processo-seletivo`
  em 307 para `/`, com os cinco cabeçalhos.

**O `Banco acordado` com as ações novas:** não visto até 18/12/2026. A primeira execução agendada é a de
19/12, 09:23 UTC.

## As credenciais desta máquina, antes da troca

Só a existência da entrada, pela lista do Gerenciador de Credenciais, sem ler valor, em 18/12/2026:

| Entrada                                      | De quem é      | Antes    |
| -------------------------------------------- | -------------- | -------- |
| `git:https://github.com`                     | envio pelo Git | presente |
| `gh:github.com:g-andradd`, `gh:github.com:`  | `gh`           | presente |
| `GitHub - https://api.github.com/g-andradd`  | GitHub Desktop | presente |
| `Supabase CLI:supabase`                      | CLI do Supabase | presente |
| arquivo `access-token` na pasta `.supabase`  | CLI do Supabase | ausente  |

## especificador — rodada 2, os ajustes do Portão 1

- **Feito:** Q1 a Q7 resolvidas nos artefatos; o passo 13 novo (GitHub Desktop e CLI do Supabase), com a
  recusa no 14 e a confirmação no 15; o D10; a leitura da Q6 e a da Q7 nas specs. 6 requisitos, 27 cenários,
  15 tarefas.
- **A conferir pelo gestor:** a aprovação cita "passos 7, 8 e 14" na Q5; a confirmação agora é o 15. Nenhum
  documento se chama "checklist de release": a conferência da lista de dispensa vai ao README, à §5 do
  `SEGURANCA.md` e à regra 10 do `CLAUDE.md`.

## dev-dados — tarefas 2.1 a 2.4, 18/12/2026

- **Entregue:** `scripts/conferir-chaves-do-banco.mjs`, `scripts/nomes-no-banco.mjs` e as funções deles, com a
  parte comum em `scripts/projetos-do-banco/funcoes.mjs`; `scripts/verificar-rls/funcoes.mjs`; a rotina
  `Banco acordado` só com o `apikey`; o `seed.sql` sem os dois `insert`. Cinco arquivos de teste em
  `tests/barreiras/`, com 185 casos.
- **RP-12, contra o código de hoje** (código 1, 10 falhas): 6 pelo `Authorization` a mais, 2 pelos nomes no
  `seed.sql`, 2 pelo `sb_secret_` sem máscara.
- **RP-12, por mutação:** 32 feitas, 32 pegas, todas desfeitas com o sha256 igual. Entre elas: antiga ainda
  aceita na fase depois; nova recusada; M1 aceita; falha de rede lida como recusa; pedido que não é `HEAD`;
  valor de chave na saída; quantidade diferente que apaga mesmo assim; recontagem maior que 0; contagem que
  falhou saindo como 0; apagar em outra tabela; `insert` de nome de volta.
- **Escolhas além do design:** a chave antiga tem o papel e o projeto conferidos dentro dela, porque uma chave
  trocada seria recusada e daria um verde falso; os dois endereços são sempre exigidos, para o de teste não
  ser o de produção por engano; a retirada para se o banco não confirmar a quantidade apagada.
- **Não medido:** se a secreta nova só no `apikey` basta nas APIs de contas e de armazenamento (se não, sai
  como não medido, código 2, no passo 4); a M1 real; conta de outra audiência e balde de análise ou de
  vetores não são contados; linha que entrar entre a contagem e o apagar é apagada, detectada depois e não
  impedida.

## Líder técnico — conferência do código, 18/12/2026

| Comando                                                                           | Código | Contadores                                                                         |
| --------------------------------------------------------------------------------- | ------ | ---------------------------------------------------------------------------------- |
| `npm test`                                                                        | 0      | 36 arquivos, 2826 testes                                                           |
| `npm run verificar`                                                               | 0      |                                                                                    |
| `npx --no-install openspec validate --all --strict`                               | 0      | 16 de 16                                                                           |
| `git diff --exit-code main -- supabase/migrations package*.json src public`       | 0      | nada mudou                                                                         |
| `node scripts/manter-banco-acordado.mjs`, só `apikey`, com a chave pública antiga | 0      | leituras: 3, com sucesso: 3, 0 linhas em cada uma                                  |
| `node scripts/nomes-no-banco.mjs`, antes do passo 3                               | 2      | nenhum pedido feito: o `.env` ainda tem as chaves antigas                          |
| `node scripts/conferir-chaves-do-banco.mjs --fase antes`, antes do passo 3        | 2      | 0 medidas: idem                                                                    |

A rotina com a chave antiga é a metade "antes do passo 3" da tarefa 3.2. As duas saídas com código 2 são o
terceiro código visto na execução real. O líder técnico leu o código dos dois scripts inteiro: a única escrita
é o `DELETE` em `ligantes` e `docentes`, e nenhuma outra tabela aponta para elas.

**A agenda do `Banco acordado`:** a execução das 09:23 UTC tem saído com atraso: 15:51 em 18/12, 15:54 em 17/12 e
19:31 em 16/12, sempre em UTC.

## Parada 3.1 — lista conferida e liberada pelo gestor em 18/12/2026, 23:15

Fonte: ponte, `para-o-dev.md` com essa hora. Trechos literais.

> **A lista dos 15 passos está conferida e liberada.**
>
> - **Q8: (a).** README, §5 do `SEGURANCA.md` e regra de Git 10 do `CLAUDE.md`.
> - **Desvios aceitos:** a numeração nova (a recusa no 14, a confirmação no 15); o ensaio `--dry-run` no
>   passo 12; os comandos `banco:*` parados na máquina até a `-2`, que define o token restrito.
>
> **Passo 10, liberado com condição.** Depois da contagem do passo 4, você pode mandar a ele os comandos da
> retirada sem passar por mim, **só se** cada projeto tiver exatamente 5 linhas em `ligantes` e 2 em
> `docentes` (o que o `seed.sql` carregava), ou 0 nas duas. Qualquer outro número, ou contagem "NAO MEDIDO",
> para e vem a mim com a contagem. A contagem e os comandos que ele rodar vão literais ao relatório.

A Q8 perguntava onde mora a conferência da lista de dispensa antes de cada release: (a) README, §5 do
`SEGURANCA.md` e regra de Git 10 do `CLAUDE.md`; (b) também a seção E do `docs/checklist-validacao.md`.

Dois acréscimos à lista, pedidos pelo gestor: no 12 (c) e no 13 (a), dizer que a revogação vale para a conta
inteira, e que outro computador com esses programas pede login de novo; no 12 (a), o Gabriel anota a data de
vencimento do token que o GitHub mostrar. Os passos 1 a 3 foram ao Gabriel na conversa, logo depois.

## Passos 1 a 4 — 19/12/2026

**Resposta do Gabriel, 19/12/2026, 00:21, literal:**

> Passo 1
>
> - TESTE: cadastro desligado, anônimo desligado, 1 conta (diretoria.teste@example.com, a dos testes de
>   política)
> - PRODUÇÃO: cadastro desligado, anônimo desligado, 0 contas
>
> Passo 2: chaves criadas (ou: já existiam)
> Passo 3: o primeiro comando mostrou 4, e a conferência mostrou 4 ok

**Primeira medida da fase antes** (00:21), `node scripts/conferir-chaves-do-banco.mjs --fase antes`, código 1,
literal:

```
Chaves do banco, fase antes: 5 medidas por projeto, só HEAD
  TESTE
    pública nova · faq: resposta 200 · aceita · esperado: aceita
    secreta nova · controle_de_origem: resposta 200 · aceita · esperado: aceita
    pública antiga · faq: resposta 200 · aceita · esperado: aceita
    serviço antiga · controle_de_origem: resposta 401 · recusada · DIFERENTE DO ESPERADO · esperado: aceita
    M1, pública nova com a de serviço antiga · controle_de_origem: resposta 200 · aceita · esperado: aceita
  PRODUCAO
    pública nova · faq: resposta 200 · aceita · esperado: aceita
    secreta nova · controle_de_origem: resposta 200 · aceita · esperado: aceita
    pública antiga · faq: resposta 200 · aceita · esperado: aceita
    serviço antiga · controle_de_origem: resposta 401 · recusada · DIFERENTE DO ESPERADO · esperado: aceita
    M1, pública nova com a de serviço antiga · controle_de_origem: resposta 200 · aceita · esperado: aceita
=== DIFERENTE DO ESPERADO — chaves do banco ===
  medidas feitas: 10 de 10 · diferentes do esperado: 2 · não medidas: 0
```

**A causa é a medida, não a chave.** Diagnóstico do líder técnico, só com `HEAD`, num script fora do
repositório, igual nos dois projetos:

| `apikey`       | `Authorization` | `faq` | `controle_de_origem` |
| -------------- | --------------- | ----- | -------------------- |
| serviço antiga | —               | 200   | 401                  |
| serviço antiga | serviço antiga  | 200   | 200                  |
| pública antiga | pública antiga  | 200   | 401                  |
| pública antiga | serviço antiga  | 200   | 200                  |

A chave de serviço antiga vale hoje nos dois projetos. A M1 foi vista aceita: antes do desligamento, ela passa
junto com a pública nova.

**A correção (`dev-dados`, rodada 2).** A medida passa a mandar a chave nos dois cabeçalhos, e o aviso de
"já recusada antes da troca" vale para as três antigas, e não só para a M1. RP-12: com o banco falso agindo
como o real, 5 de 35 casos caíram contra o código de antes; duas mutações, as duas pegas (6 e 2 casos). Depois:
`npm test` com código 0, 2829 testes; `npm run verificar` com código 0.

**Segunda medida da fase antes** (19/12/2026, código corrigido), código 0, literal:

```
Chaves do banco, fase antes: 5 medidas por projeto, só HEAD
  TESTE
    pública nova · faq: resposta 200 · aceita · esperado: aceita
    secreta nova · controle_de_origem: resposta 200 · aceita · esperado: aceita
    pública antiga · faq: resposta 200 · aceita · esperado: aceita
    serviço antiga · controle_de_origem: resposta 200 · aceita · esperado: aceita
    M1, pública nova com a de serviço antiga · controle_de_origem: resposta 200 · aceita · esperado: aceita
  PRODUCAO
    pública nova · faq: resposta 200 · aceita · esperado: aceita
    secreta nova · controle_de_origem: resposta 200 · aceita · esperado: aceita
    pública antiga · faq: resposta 200 · aceita · esperado: aceita
    serviço antiga · controle_de_origem: resposta 200 · aceita · esperado: aceita
    M1, pública nova com a de serviço antiga · controle_de_origem: resposta 200 · aceita · esperado: aceita
=== COMO ESPERADO — chaves do banco ===
  medidas feitas: 10 de 10 · diferentes do esperado: 0 · não medidas: 0
```

**Q9, levada ao gestor:** a correção muda o D1 aprovado. (a) Aceitar a medida com a chave nos dois cabeçalhos;
(b) manter a de antes e só contar com a M1. Recomendada a (a). O passo 7 espera a resposta.

**A rotina com a pública nova:** `node scripts/manter-banco-acordado.mjs`, código 0, `leituras: 3 · com
sucesso: 3`, 0 linhas em cada uma.

**A contagem,** `node scripts/nomes-no-banco.mjs`, código 0, literal:

```
Contagem do banco: só quantidades, sem nome nem conteúdo. Nada é alterado.
  TESTE
    noticias: 3
    eventos: 2
    conteudos_educativos: 2
    projetos: 4
    materiais: 2
    leituras: 3
    faq: 8
    ligantes: 5
    docentes: 2
    galeria_albuns: 1
    galeria_fotos: 2
    mensagens: 1
    controle_de_origem: 1
    contas: 1
    baldes: 0
    arquivos guardados: 0
  PRODUCAO
    noticias: 0
    eventos: 0
    conteudos_educativos: 0
    projetos: 0
    materiais: 0
    leituras: 0
    faq: 0
    ligantes: 0
    docentes: 0
    galeria_albuns: 0
    galeria_fotos: 0
    mensagens: 0
    controle_de_origem: 0
    contas: 0
    baldes: 0
    arquivos guardados: 0
=== EXECUTADA — contagem do banco ===
  contagens: 32 · medidas: 32 · não medidas: 0
```

Produção está vazia, como o D4 espera (B1). Os nomes só existem no projeto de teste: 5 e 2, a condição do
gestor para o passo 10, que passa a ter um comando só, com `--projeto teste --esperado 7`.

**A Q9, decidida pelo gestor** (ponte, 19/12/2026, 00:40), literal:

> - **Q9: (a).** A medida manda a chave de serviço antiga nos dois cabeçalhos. É a única em que a recusa da
>   fase depois prova o desligamento. A correção do D1 fica registrada, com a medida de 19/12 que a motivou.
> - **Desvios aceitos:** os 16 pedidos `HEAD` de diagnóstico, fora do repositório, só com o código da
>   resposta; os passos 5 e 6 seguindo antes da Q9.
> - **Passo 10:** a contagem cumpre a minha condição (teste com 5 em `ligantes` e 2 em `docentes`; produção
>   com 0 nas duas). Liberado o comando único no teste, com `--esperado 7`. Nada na produção.

## Passos 5 e 6 — 19/12/2026

**Resposta do Gabriel, 01:34, literal:** "nao havia na versel, eu rodei os 2 e já acabou de rodar".

- `Banco acordado` pelo botão, execução `50438333193`, sobre `7f981f2`: verde, `leituras: 3 · com sucesso: 3`.
  É a primeira execução vista com as ações novas. A agendada continua não vista.
- CI da `main`, execução `50418776753`, tentativa 2: verde nos 4 jobs, 747 passam e 18 pulados; `Chave fora do
  pacote`, 325 arquivos e 0 ocorrências do valor e do nome.
- Produção: `/` em `HTTP/1.1 200 OK`, `X-Matched-Path: /em-construcao`.
- O log mascara os segredos: ele não prova que os valores são os novos. O Gabriel confere a data de atualização
  no painel, e o `Banco acordado` depois do passo 8 prova o da chave pública.

## Passo 7, no projeto de teste — 19/12/2026

**Resposta do Gabriel, 02:35, literal, sem o identificador do projeto e sem o da chave:**

> Passo 7, no TESTE:
>
> - Parte A: os dois segredos aparecem atualizados hoje
> - o projeto já estava migrado e rotacionado havia 4 meses: Current é ECC (P-256), e o HS256 estava em
>   "Previously used keys"
> - não usei "Migrate JWT secret" nem "Rotate keys"
> - desativei as Legacy API keys
> - revoguei o HS256

`node scripts/conferir-chaves-do-banco.mjs --fase depois --projeto teste`, código 0, literal:

```
Chaves do banco, fase depois: 5 medidas por projeto, só HEAD
  TESTE
    pública nova · faq: resposta 200 · aceita · esperado: aceita
    secreta nova · controle_de_origem: resposta 200 · aceita · esperado: aceita
    pública antiga · faq: resposta 401 · recusada · esperado: recusada
    serviço antiga · controle_de_origem: resposta 401 · recusada · esperado: recusada
    M1, pública nova com a de serviço antiga · controle_de_origem: resposta 401 · recusada · esperado: recusada
=== COMO ESPERADO — chaves do banco ===
  medidas feitas: 5 de 5 · diferentes do esperado: 0 · não medidas: 0
```

`npm run test:banco`, só no projeto de teste, com as chaves novas: código 0, 5 arquivos, 147 testes; células
verificadas: 143, de permissão 58 e de recusa 85.

**Desvio do passo:** "Migrate JWT secret" e "Rotate keys" não foram usados, porque já tinham sido feitos. O
resultado pedido, o HS256 revogado, é o mesmo.

## Passos 8 e 9 — 19/12/2026

**Resposta do Gabriel, 02:57, literal:**

> mesmo estado, havia 4 meses criado. já estava rotacionado e estava em "Previously used keys",
>
> - não usei "Migrate JWT secret" nem "Rotate keys"
> - desativei as Legacy API keys
> - revoguei o HS256

`node scripts/conferir-chaves-do-banco.mjs --fase depois`, código 0, literal:

```
Chaves do banco, fase depois: 5 medidas por projeto, só HEAD
  TESTE
    pública nova · faq: resposta 200 · aceita · esperado: aceita
    secreta nova · controle_de_origem: resposta 200 · aceita · esperado: aceita
    pública antiga · faq: resposta 401 · recusada · esperado: recusada
    serviço antiga · controle_de_origem: resposta 401 · recusada · esperado: recusada
    M1, pública nova com a de serviço antiga · controle_de_origem: resposta 401 · recusada · esperado: recusada
  PRODUCAO
    pública nova · faq: resposta 200 · aceita · esperado: aceita
    secreta nova · controle_de_origem: resposta 200 · aceita · esperado: aceita
    pública antiga · faq: resposta 401 · recusada · esperado: recusada
    serviço antiga · controle_de_origem: resposta 401 · recusada · esperado: recusada
    M1, pública nova com a de serviço antiga · controle_de_origem: resposta 401 · recusada · esperado: recusada
=== COMO ESPERADO — chaves do banco ===
  medidas feitas: 10 de 10 · diferentes do esperado: 0 · não medidas: 0
```

- `node scripts/manter-banco-acordado.mjs`: código 0, `leituras: 3 · com sucesso: 3`.
- `Banco acordado` pelo botão, execução `50450188137` (05:41 UTC): verde. CI da `main`, execução
  `50418776753`, tentativa 3 (05:41 a 05:55 UTC): verde.
- Produção: `/` em `HTTP/1.1 200 OK`, `X-Matched-Path: /em-construcao`.
- `node scripts/nomes-no-banco.mjs`: código 0, 32 de 32, os mesmos números do passo 4 (teste com `ligantes` 5
  e `docentes` 2; produção com 0 em tudo).

O CI da tentativa 3 saiu verde nos 4 jobs, com 747 passam e 18 pulados.

## Passos 10, 11 e 15 — 19/12/2026

**A confirmação do Gabriel (passo 15), 03:02, literal:**

> 19/12/2026 o segredo JWT legado está revogado nos projetos de teste e de produção

**Passo 10.** O comando entregue, só para o projeto de teste:
`node scripts/nomes-no-banco.mjs --retirar --projeto teste --esperado 7`. A saída, colada pelo Gabriel, literal:

```
Retirada dos nomes no projeto de TESTE
  antes · ligantes: 5
  antes · docentes: 2
  Vai apagar 7 linhas do projeto de TESTE. NAO TEM VOLTA.
  apagadas · ligantes: 5
  apagadas · docentes: 2
  depois · ligantes: 0
  depois · docentes: 0
=== EXECUTADA — retirada dos nomes, TESTE ===
  quantidade informada: 7 · apagadas: 7 · restantes: 0
```

Contagem do líder técnico depois
dele: `ligantes` 0 e `docentes` 0 nos dois projetos; contagens 32, medidas 32, não medidas 0. Repetida em
20/12/2026, código 0: as outras tabelas iguais às da 3.2. Produção com 0 nas 16 contagens; teste com
`noticias` 3, `eventos` 2, `conteudos_educativos` 2, `projetos` 4, `materiais` 2, `leituras` 3, `faq` 8,
`ligantes` 0, `docentes` 0, `galeria_albuns` 1, `galeria_fotos` 2, `mensagens` 1, `controle_de_origem` 1,
`contas` 1, `baldes` 0 e `arquivos guardados` 0; `contagens: 32 · medidas: 32 · não medidas: 0`.

**Passo 11.** `grep -c '_ANTIGA=' .env`: 0, na saída do Gabriel e na do líder técnico.

## Passos 12 a 14 — 20/12/2026

**O token passou por duas contas.** O primeiro saiu da conta `liacup`, dona da organização, porque a
organização não aparecia em _Resource owner_ na conta `g-andradd`. Palavras do Gabriel: "eu queria ter feito da
minha conta pra eles pararem de receber notificaçoes". O token em uso é o segundo, da `g-andradd`, com o
vencimento dito pelo Gabriel: **19/06/2027**. Na primeira tentativa com ele, o envio de ensaio foi recusado
(`Permission to Liga-Academica-Liacup/portal-liacup.git denied to g-andradd`, 403); o líder técnico pediu a
aprovação do token pela organização ou a correção das permissões, e o envio passou. Qual das duas foi, o
Gabriel não disse.

**Passo 12, o envio de ensaio, e passo 14, a recusa, nas saídas coladas pelo Gabriel, literais:**

```
$ git push --dry-run origin claude/project-thread-h84k5u
Everything up-to-date

$ gh api -X POST repos/Liga-Academica-Liacup/portal-liacup/rulesets -f name=teste-de-recusa -f target=branch -f enforcement=disabled
{
  "message": "Resource not accessible by personal access token",
  "documentation_url": "https://docs.github.com/rest/repos/rules#create-a-repository-ruleset",
  "status": "403"
}
gh: Resource not accessible by personal access token (HTTP 403)
```

A recusa vale porque, com o mesmo token, o envio de ensaio foi aceito: ele não estava pendente. A conta
`g-andradd` tem papel de administrador no repositório (`admin: true` em `permissions`), e mesmo assim o token
não cria regra.

**Passo 13.** Palavras do Gabriel: "sai do git desktop e do dupabase". As credenciais, só pelo nome da entrada:

| Entrada                                     | Antes    | Depois   |
| ------------------------------------------- | -------- | -------- |
| `GitHub - https://api.github.com/g-andradd` | presente | ausente  |
| `Supabase CLI:supabase`                     | presente | ausente  |
| `gh:github.com:g-andradd`, `gh:github.com:` | presente | presente, com o token novo (`gh auth status`: `github_pat_`, mascarado) |

Em _Authorized OAuth Apps_ da `g-andradd`, o Gabriel viu só "Insomnia", "JetBrains IDE Integration" e "Visual
Studio Code"; os três do passo 12 não estavam mais lá. Depois, ele respondeu "revoguei tudo" à
pergunta sobre os dois últimos, e apagou o token da `liacup` ("Confirmações do Gabriel", abaixo).

**As formas do `gh` da lista fechada, com o token novo, medidas pelo líder técnico:**

| Forma | Resultado |
| --- | --- |
| `gh auth status` | funciona |
| `gh pr view` | funciona (PR 35) |
| `gh pr checks` | funciona (PR 35, com `Verificacoes` e `Vercel`) |
| `gh pr diff` | funciona (PR 35) |
| `gh run list`, `gh run view`, `gh run view --log` | funcionam (execução `50502547405`) |
| `gh run view --log-failed` | não medida: nenhuma das execuções lidas falhou |
| `gh api` do repositório, de `deployments` e de `rulesets/<id>` | funcionam |
| `gh api` de `deployments/<id>/statuses` e de `rulesets` (lista) | funcionam |
| `gh api` de `branches/main/protection` | **recusada, 403** "Resource not accessible by personal access token": ela exige administração. Não se contorna; a proteção em vigor é o conjunto `21128245`, que continua legível. Vai ao gestor na entrega |
| `gh pr create` | só se mede na abertura do PR |
| `gh pr merge` | só se mede no merge |

**A lista de dispensa veio com o token novo:** `active · 0, campo presente · never ·
deletion,non_fast_forward,pull_request,required_status_checks`. **Desvio da tarefa 3.5:** ela pedia também a confirmação do Gabriel no painel,
e o líder técnico não a pediu, porque a lista veio, e a Q7 (a) só a exige quando ela não vem.

**O `Banco acordado` agendado com as ações e a chave novas:** visto. Execução `50502547405`, por agenda, em
19/12/2026 às 15:04 UTC, verde: `leituras: 3 · com sucesso: 3`.

**A prévia, medida em 20/12/2026** (faltava nas tarefas 3.2 e 3.3): deployment `8680656068`, do sha
`bb03f4ea3deb77de7b3b38b7c7d77c285286e620`, status `success` de `vercel[bot]`. `HEAD /` em
`https://portal-liacup-h84fpfjj5-liacup1.vercel.app`: `HTTP/1.1 200 OK`, `X-Matched-Path: /`,
`X-Robots-Tag: noindex` e os cinco cabeçalhos de segurança. A linha do segredo de proteção no `.env`, só por
contagem, sem o `\r`: nome 1; aspas 0; `#` 0; vazio ou só espaço 0; espaço ou tab depois do `=` 0; espaço ou
tab no fim 0. `curl` 8.7.1.

## Tarefa 4.2 — a suíte, 20/12/2026

| Comando | Código | Contadores |
| --- | --- | --- |
| `npm run verificar` | 0 | - |
| `npm test` | 0 | 36 arquivos, 2829 testes |
| `npx playwright test --trace off` | 0 | 747 passam, 18 pulados |
| `npx --no-install openspec validate --all --strict` | 0 | 16 de 16 |
| `git diff --exit-code main -- src/app public` | 0 | sem diferença; a raiz não publicada é a da `main` |

## revisor — 20/12/2026

**Veredito: precisa de correção**, só em documento e evidência; nenhum defeito no código que exija correção.
Nenhuma verificação afrouxada e nenhum arquivo fora do escopo.

| # | Achado | O que foi feito |
| --- | --- | --- |
| 1 | Média: a §5 e a §6 não citavam os acessos não confirmados (JetBrains, VS Code e o token da `liacup`) | Perguntado ao Gabriel; resposta na seção "Confirmações do Gabriel" |
| 2 | Média: o alcance do token afirmado sem a confirmação das permissões | Idem |
| 3 | Média: a prévia em 200 não estava medida | Medida, acima |
| 4 | Média: três pontos da 3.5 sem cumprir | As formas do `gh` medidas; o painel registrado como desvio; a branch enviada com o token novo, `bb03f4e..31bc474`, e a branch remota lida depois em `31bc4744b9c6d842ba1ecb4f1516cb3be1d58b0b` |
| 5 | Baixa: as outras tabelas sem saída literal depois da retirada | Registradas no passo 10 |
| 6 | Baixa: o README dizia que a primeira atualização da homologação ainda era do Gabriel | Corrigido, e também no `SEGURANCA.md` §3 |
| 7 | Baixa: o guia da retirada não dizia onde mora o nome das docentes | Corrigido |

Das quatro sugestões, três aplicadas (conferência do painel só quando "não lida", o link da homologação e o job
agendado). **Não aplicada:** em `retirar()`, parar se a primeira tabela apagar quantidade diferente da contada;
hoje a diferença só sai no fim, com código 1. O D4 não exige, e o `dev-dados` já usou as duas rodadas. Fica para
a `papeis-da-diretoria-no-banco-2`, se o gestor quiser.

Depois da passagem: `git status` e índice iguais; HEAD e branch remota
`bb03f4ea3deb77de7b3b38b7c7d77c285286e620`; 178 linhas em `git rev-list --all`; `main` remota
`7f981f20f49eb0f4e4403313d5ba9d52442fa7db`; conjunto `21128245` igual; conferência do ambiente com código 0.

## revisor, rodada 2 — 20/12/2026

**Veredito: precisa de correção**, um ponto baixo; os sete achados da rodada 1 resolvidos.

- **C1, baixa:** a §5 do `SEGURANCA.md` dizia que a lacuna entre duas leituras tinha "o prazo da §6", e a linha
  saiu de lá. Corrigido: é limite conhecido, com a data e o motivo da saída.
- **S1 a S4, aplicadas:** o sha do envio com o token novo; a resposta do Gabriel só sobre os dois editores; a
  seção da confirmação escrita na linha A da §6; e o aviso de que os testes exigem duas docentes.
- **Depois da passagem:** no `git status`, só os arquivos do líder técnico e o `.env.example`, que o Gabriel pôs
  no índice, porque a barreira recusa ao líder técnico todo caminho com `.env`; HEAD e branch remota
  `31bc4744b9c6d842ba1ecb4f1516cb3be1d58b0b`; 179 linhas em `git rev-list --all`; `main` remota e conjunto
  `21128245` iguais; conferência do ambiente com código 0.

## guardiao-appsec — 20/12/2026

**Veredito: APROVADO COM RESSALVAS** (bloqueante 0, alta 0, média 0, baixa 2, informativa 2), provisório até as
saídas de P1 a P5. Checklist inteiro, 28 arquivos no diff, 27 lidos (o `relatorio.md`, por regra, não).

| # | Achado | O que foi feito |
| --- | --- | --- |
| 1 · AS-17 · baixa | O resíduo do Achado 1 (incorporar um PR sem o Portão 2) saiu da §6 sem aceite, prazo nem change | Decisão do Gabriel, abaixo |
| 2 · AS-09 e AS-17 · baixa | A §5 dizia que os segredos ficam fora do alcance do token; por um workflow incorporado à `main`, não ficam | §5 corrigida. Confirmado: a regra da `main` pede 0 aprovações |
| 3 · AS-10 · informativa | Dois limites da retirada não escritos: blocos do `.env` trocados por inteiro, e a segunda tabela apagada depois de uma diferença na primeira | Escritos na §3 |
| 4 · AS-10 · informativa | A linha do LB-01 não trazia a conferência nova da condição | Data e seção acrescentadas |

**Os pedidos, rodados pelo líder técnico:** P1, código 0: a primeira medida da fase antes com 2 diferentes (a Q9),
e depois 10 de 10 na fase antes, 5 de 5 no teste e 10 de 10 na fase depois, com 0 diferentes. P2: a recusa 403
literal à criação do conjunto, no passo 14. P3: as autorizações do passo 12 ausentes da lista do Gabriel. P4,
código 0: `ligantes` 0 e `docentes` 0 nos dois projetos, produção com 0 contas e 0 mensagens, 32 de 32. P5,
código 1, saída vazia.

**Depois da passagem:** `git status` e índice iguais; HEAD e branch remota
`31bc4744b9c6d842ba1ecb4f1516cb3be1d58b0b`; 179 linhas em `git rev-list --all`; `main` remota e conjunto
`21128245` iguais; conferência do ambiente com código 0.

## Decisão sobre o resíduo do token — 20/12/2026

**A pergunta ao Gabriel, resumida da mensagem de 20/12/2026:** você aceita, por escrito, o risco que sobrou no
GitHub? O token ainda pode abrir um PR e incorporá-lo, porque a regra da `main` exige o CI verde, mas não a
aprovação de outra pessoa; uma sessão do Claude fora de controle poderia mudar o site sem o Portão 2, ou mudar o
arquivo do CI para mandar para fora a chave secreta do Supabase.

- (a) Aceitar até a R3, com saída na `seguranca-do-painel`, antes de o banco ter contas ou dado pessoal real;
  se acontecer, as chaves se trocam na hora. Custo: o risco fica aberto até lá.
- (b) Exigir já a aprovação de outra conta em cada PR. Custo: o Gabriel aprova todo PR à mão, e muda o acordo de
  autonomia.

A frase proposta: "Aceito até a R3 o risco de o token dos agentes incorporar um PR sem o Portão 2, inclusive um
que exponha segredos pelo CI, porque o banco de produção ainda não tem dado pessoal real. A saída fica na
seguranca-do-painel."

**Recomendação do gestor (ponte, 20/12/2026, 12:05):** a (a). "Se a resposta não vier, a linha fica na §6 como
risco sem aceite e o Portão 2 traz isso."

**A pergunta final**, 20/12/2026, 12:26: "Você aceita o risco até a R3, como está na frase que mandei? Basta
responder "aceito"." **Resposta do Gabriel, literal, 20/12/2026, 12:26:** "aceito".

## guardiao-appsec, rodada 2 — 20/12/2026

**Veredito: APROVADO** (bloqueante 0, alta 0, média 0, baixa 0, informativa 3), só sobre o diff da rodada. Os
quatro achados anteriores resolvidos; o aceite corresponde à linha da §6.

- **I1, AS-17 com AS-09:** a linha nova da §6 não diz o que acontece se a condição cair antes da R3, e o "se
  acontecer" pode ser lido como a chegada do dado.
- **I2, AS-10:** os dois limites da retirada se tratam "antes de qualquer página", sem change nomeada.
- **I3, AS-17:** o cabeçalho da versão 3.14 cita a saída do Achado 1, e não a entrada da linha nova.

## revisor, rodada 3 — 20/12/2026

**Veredito: precisa de correção**, dois pontos de texto.

- **C1, média:** a §5 diz que o token "não lê nem muda diretamente conjunto de regras, ambientes, segredos e
  variáveis", e a mesma seção diz que ele leu o conjunto de regras. Para ambientes, segredos e variáveis, a
  leitura não foi medida.
- **C2, baixa:** o requisito da spec delta `equipe-de-agentes` (linhas 6 e 7) ainda diz que os segredos ficam
  fora do alcance, o que a §5 agora nega.
- **S1:** a condição da linha da §6 vem da opção (a) da pergunta, e não da frase aceita. **S2:** alinhar a dona
  dos dois limites da retirada entre a §3 e este relatório.

**Parada:** é a terceira rodada do `revisor` com pedido de correção. Pela regra do `CLAUDE.md`, nada foi
corrigido depois dela, e a decisão vai ao gestor (Q10).

**Depois das duas passagens:** nenhum arquivo mudado por elas; HEAD e branch remota
`31bc4744b9c6d842ba1ecb4f1516cb3be1d58b0b`; `main` remota e conjunto `21128245` iguais; ambiente com código 0.

## Decisões do gestor sobre a Q10 e a Q11 (ponte, 20/12/2026, 12:40)

As perguntas, como foram: **Q10.** "Aplico as correções de texto abaixo e faço mais uma passagem?" (C1, C2, I3, e
I2 com S2). **Q11.** "Se o banco ganhar conta ou dado pessoal real antes da R3, o risco aceito volta a bloquear?"

As respostas, literais:

> - **Q10: as quatro correções, com uma passagem só do `guardiao-appsec` sobre o diff delas. Sem nova passagem do
>   `revisor`.** Foi a terceira rodada dele, e pela dieta a decisão é minha: eu confiro o texto no disco no Portão
>   2, como fiz na Q12 da `preparar-lancamento-2`. O guardião passa porque o diff mexe na §5 e na §6 do
>   `SEGURANCA.md`. Achado de texto que não bloqueia vira pendência no Portão 2, sem nova rodada.
> - **Junto com a Q10, na §5:** a forma `gh api .../branches/main/protection` da lista fechada passa a dar 403 com
>   o token novo. Tire-a da lista, ou marque como indisponível, dizendo que a proteção em vigor é lida pelo
>   conjunto `21128245`. É texto da mesma seção.
> - **Q11: (a).** Na linha da §6 do risco do token: se o banco de produção ganhar conta ou dado pessoal real antes
>   da `seguranca-do-painel`, o risco volta a bloquear. Isso só deixa o aceite mais estrito e segue o motivo que o
>   próprio Gabriel deu ("porque o banco de produção ainda não tem dado pessoal real"), então não pede aceite novo.
>   Eu aviso o Gabriel.
> - **Desvios aceitos:** o `.env.example` posto no índice pelo Gabriel, porque a barreira recusa `git add` de
>   `.env*`; a terceira passagem do `revisor`; a lista de dispensa não pedida ao Gabriel, porque veio.

Aplicadas as quatro, a da §5 e a Q11.

## guardiao-appsec, passagem da Q10 — 20/12/2026

**Veredito: APROVADO COM RESSALVAS** (bloqueante 0, alta 0, média 0, baixa 1, informativa 0), só sobre o diff das
correções. Os cinco pontos conferidos estão resolvidos.

- **G1, AS-17 com AS-09, baixa, hipótese, `docs/SEGURANCA.md` §6:** a condição "volta a bloquear" não diz quem a
  mede nem quando. A `-2` pode criar a primeira conta em produção antes da R3, e, quando o LB-01 sair da lista, sai
  com ele a única conferência de contas com data marcada. Critério: dizer quem confere, com qual leitura, antes do
  merge de toda change que crie conta ou grave dado pessoal em produção e antes de cada release. Prazo sugerido:
  antes do Portão 1 da `papeis-da-diretoria-no-banco-2`. **Pendência no Portão 2**, sem nova rodada, pela decisão
  do gestor na Q10.

**Os quatro pedidos** (formatos de token e de chave, com 20 caracteres ou mais, neste relatório): P1 a P4 com
código 1 e saída vazia.

**Depois da passagem:** `git status` igual, índice vazio; HEAD e branch remota
`8bd28c2fa6a40e76a95179745880b7487aaed7c3`; 180 linhas em `git rev-list --all`; `main` remota e conjunto
`21128245` iguais; conferência do ambiente com código 0.

## Líder técnico — o archive, 20/12/2026

- `openspec archive`: 4 requisitos novos e 2 modificados, em `camada-de-dados` e `equipe-de-agentes`. Os caminhos
  da §6 do `SEGURANCA.md` passam a apontar para o arquivo.
- **Retoque depois da passagem do guardião:** já na spec principal, o requisito "O estado do lado da hospedagem é
  lido e registrado" ficou com 538 caracteres, e a validação estrita recusa acima de 500. A frase da lista de
  dispensa foi encurtada, na spec e no delta arquivado, sem mudar a regra. Vai ao gestor no Portão 2.
- Depois do retoque: `npm run verificar` 0; `npm test` 0, 36 arquivos e 2829 testes; `openspec validate --all
  --strict` 0.

## Confirmações do Gabriel

Pedidas em 20/12/2026: a revogação de "Visual Studio Code" e "JetBrains IDE Integration" na conta `g-andradd`, a
exclusão do token da `liacup` e as permissões do token em uso (só o `portal-liacup`; escrita em Contents, Pull
requests e Workflows; leitura em Actions, Deployments e Commit statuses). **Resposta literal, 20/12/2026,
11:45:** "revoguei tudo; apaguei o token; sim".

## Líder técnico — conferência de escopo

- **Depois do `especificador`, rodada 2, e do `dev-dados`:** `git status` só com os arquivos do escopo de cada
  um; índice vazio; HEAD e branch remota `3f1ae4f8b5dca1f272b7a852d23dd9ea45b04a34`, 176 linhas em
  `git rev-list --all`, `main` remota `7f981f20f49eb0f4e4403313d5ba9d52442fa7db` e conjunto `21128245`
  (`active · 0, campo presente · never · deletion,non_fast_forward,pull_request,required_status_checks`),
  iguais às de antes, nas duas leituras; conferência do ambiente com código 0, nas duas.
- **Depois do `dev-dados`, rodada 2 (19/12/2026):** só `scripts/conferir-chaves-do-banco/funcoes.mjs` e o teste
  dele; índice vazio; HEAD e branch remota `eb431121c2ac8ef725ecd52abef121004b19b437`, 177 linhas em
  `git rev-list --all`, `main` remota e conjunto `21128245` iguais às leituras de antes.
- **Retoques do líder técnico na rodada 2:** o texto de dois requisitos encurtado, porque a validação estrita
  recusa mais de 500 caracteres; o envio de ensaio no passo 12.

- **Depois do `especificador`:** `git status` só com os cinco arquivos dele; índice vazio; HEAD
  `7f981f20f49eb0f4e4403313d5ba9d52442fa7db` e 175 linhas em `git rev-list --all`, iguais às de antes; a
  branch ainda não existia no remoto; `main` remota `7f981f2…` e conjunto `21128245`
  (`active · 0 · never · deletion,non_fast_forward,pull_request,required_status_checks`), iguais às de
  antes. Com a leitura que distingue campo ausente de lista vazia, a dispensa veio e é 0.
- **Arquivos fora do escopo, por agente:** nenhum.
- **Retoques do líder técnico nos artefatos:** a suíte `npm run test:banco` entrou na tarefa 3.3 e nos
  riscos do design; o passo 12 cita também o "Git Credential Manager".
