# Relatório — papeis-da-diretoria-no-banco-2

## Registro

**Item 1 do briefing.** A entrega final da `papeis-da-diretoria-no-banco`, literal. Fonte:
`C:\Projetos\liacup-ponte\historico\2026-12-20-1323-papeis-da-diretoria-no-banco-entrega-final.md`, copiada em
20/12/2026.

> Change: papeis-da-diretoria-no-banco · Etapa: entrega final · Data: 2026-12-20 13:23
>
> ### Entrega final · papeis-da-diretoria-no-banco
>
> **Estado:** merge feito no sha aprovado; CI da `main` verde nos 4 jobs; `Banco acordado` verde com o código novo; change encerrada · **Pede ao gestor:** conferir e mandar o próximo briefing
>
> **1. Decisões do gestor**
>
> Nenhuma. A Q12 (a) fica para o briefing da `papeis-da-diretoria-no-banco-2`.
>
> **2. Para o gestor conferir**
>
> Branch `main` · HEAD `e88f0f39a189fb4633156ab8a20ee064b08aec58`, igual ao remoto, árvore limpa · PR 36 · artefatos: `openspec/changes/archive/2026-12-20-papeis-da-diretoria-no-banco/`
>
> Para reproduzir: `git log -1 --format=%B e88f0f3`, `git diff --stat 0f205dc e88f0f3` (vazio), `gh run view 50647335760`, `gh run view 50649603148 --log`
>
> Lado do GitHub, antes do merge: `main` remota `7f981f20f49eb0f4e4403313d5ba9d52442fa7db` · PR 36 `headRefOid` `0f205dcbbb364869ad03f604e6645c726d4c26c2` base `main` · conjunto `21128245` `active · 0 (o campo veio) · never · deletion,non_fast_forward,pull_request,required_status_checks`
>
> Lado do GitHub, depois: `main` remota `e88f0f39a189fb4633156ab8a20ee064b08aec58` · PR 36 `MERGED`, `headRefOid` `0f205dcbbb364869ad03f604e6645c726d4c26c2`, igual ao aprovado, base `main` · conjunto `21128245` igual ao de antes
>
> **3. Evidência**
>
> | Conferência | Resultado | Contadores |
> | --- | --- | --- |
> | CI do PR, `50645981311`, antes do merge | verde | `Verificacoes` 11m47s; 747 passam, 18 pulados |
> | Merge, 13:00, com `--match-head-commit` no sha aprovado | feito | commit `e88f0f3`, pais `7f981f2` e `0f205dc`; conteúdo igual ao do sha aprovado |
> | Mensagem do merge | só a linha padrão do GitHub e o título do PR | sem atribuição de agente |
> | CI do push na `main`, `50647335760` | verde nos 4 jobs | `Verificacoes`, `Tipos do banco`, `Build para a barreira da chave`, `Chave fora do pacote`; 747 passam, 18 pulados |
> | `Banco acordado` pelo botão, pelo Gabriel, `50649603148`, 13:21 | verde, no commit `e88f0f3` | `leituras: 3 · com sucesso: 3` |
> | Produção, deployment `8707287608` | `success`, `vercel[bot]` | |
> | `HEAD /` em `https://www.liacup.com.br`, 13:19 | 200 | `X-Matched-Path: /em-construcao`; cinco cabeçalhos |
>
> **`guardiao-appsec`:** sem passagem nova depois do Portão 2; vale a última, APROVADO COM RESSALVAS (baixa 1, a G1, que vai para a `-2` pela Q12).
>
> **4. Mudanças**
>
> As do PR: A 18 · M 12 · R 0 · D 0. Nada depois do merge.
>
> **5. Desvios do briefing e incompleto**
>
> - As duas primeiras respostas do Gabriel sobre o `Banco acordado` vieram antes de existir execução nova: só havia a agendada das 12:20, anterior ao merge. Pedi de novo, e vale a `50649603148`.
> - `gh pr merge` funcionou com o token novo, e a branch da change foi apagada no merge. `gh run view --log-failed` continua não medida.
> - Os dados do merge estão só aqui, e não no `relatorio.md` arquivado: escrever lá pediria outro PR.
>
> **6. Próximo passo**
>
> Nenhum meu. Não começo outra change antes do seu briefing. Datas para as suas notas: o token vence em 19/06/2027, e o risco aceito dele sai na `seguranca-do-painel` (R3).

## especificador

- **Artefatos:** `proposal.md`, `design.md`, `tasks.md`, `specs/camada-de-dados/spec.md`,
  `specs/fundacao-e-ci/spec.md` e `specs/equipe-de-agentes/spec.md` · 10 requisitos (7 novos, 3 modificados) · 15
  tarefas
- **Questões em aberto:** Q1 a Q7, na proposta. A Q2 é do Gabriel.
- **Contradições e acréscimos, para o líder técnico decidir:**
  1. O briefing pede os comandos `banco:*` de volta na máquina. Com a Q2 (a), `banco:rls:producao`, `banco:tipos` e
     `banco:tipos:check`, que miram produção, não voltam para os agentes. Está dito na proposta, sem virar questão.
  2. A chave de serviço de produção já está no `.env`, ao alcance dos agentes. A Q2 (a) limita o SQL livre, e não o
     acesso às linhas. A spec fala em credencial de **gerenciamento** do banco, para não dizer algo falso.
  3. O CI só roda com PR aberto: a política plantada exige abrir o PR antes do archive, ao contrário do ciclo do
     `CLAUDE.md`.
  4. Acréscimo meu ao D7: a lista nominal traz também as políticas. Sem isso, a parte do LB-09 que pede comparar
     produção com as migrações antes de cada release ficaria sem resposta.
  5. As 27 linhas antigas do teste têm de sair antes do primeiro seed novo: as fotos antigas prendem o álbum.
  6. O teste que hoje exige os 11 `delete` sem filtro fixa o defeito do LB-03, e muda com ele.
- **Incompleto:** nada foi rodado. A validação estrita do OpenSpec não foi rodada; só o limite de 500 caracteres por
  requisito foi conferido, por busca de texto. As medidas pendentes estão no `design.md`, "Não medido".

## Líder técnico — conferência da proposta, 20/12/2026

- **Escopo do `especificador`:** o `git status` só mostra arquivos desta pasta; nenhum fora do escopo.
- **Leituras iguais antes e depois da passagem:** `HEAD` `e88f0f39a189fb4633156ab8a20ee064b08aec58`; 182 commits
  alcançáveis; índice vazio; `main` remota igual ao `HEAD`; a branch não existe no remoto; conjunto `21128245`
  `active`, 0 dispensas (o campo veio), 4 regras. Sem PR.
- **Rodado depois:** `openspec validate --all --strict`, código 0, 16 passam; `prettier --check` desta pasta, código 0;
  `conferir-ambiente-local.mjs`, código 0, 21 comparados e 1 aceito; `buscar-segredo-antes-do-envio.mjs`, código 0,
  0 achados; a busca do link da Vercel, código 1, saída vazia; identificador do projeto de teste nos artefatos, 0.
- **Os seis pontos do `especificador`:** aceitos como estão na proposta; o 1, o 2 e o 3 vão ditos na entrega.
- **Não rodado:** `npm run verificar`, `npm test`, `npx playwright test` e `npm run test:banco`; nenhum código mudou.

## Decisões do Portão 1, 20/12/2026

**Aprovação do gestor**, na ponte, em 20/12/2026 13:55, literal: "Portão 1 da `papeis-da-diretoria-no-banco-2`
**aprovado**, com as 15 tarefas."

Literais, do mesmo texto:

> - **Q1: (a).** Uma change. Se o LB-09 não fechar, só ele vai para a `-3`.
> - **Q2: (a)**, decisão do Gabriel abaixo.
> - **Q3: (a).** O papel nos metadados da conta que só a chave de serviço escreve, lido a cada consulta.
> - **Q4: (a).** Administrador e editor; colaborador recusado até a R3 ou a R5 definir.
> - **Q5: (a).** Passo no `Verificacoes`, com o tempo medido antes e depois no relatório. Se passar de 8 minutos a mais, traga como desvio.
> - **Q6: (a)**, com a consulta ao catálogo antes de registrar. Se não confirmar, a questão volta.
> - **Q7: (a).** As migrações vão a produção pelo Gabriel, no mesmo dia do merge. As linhas do LB-01, LB-19, LB-20 e LB-30 saem no PR, com a frase de que voltam à §6 se a migração não acontecer no dia.
> - **A chave secreta de produção no `.env`:** aceita pelo Gabriel, abaixo. Linha nova na §6, ao lado da do token: origem (o seu "dito sem solução" deste Portão 1), o aceite literal, prazo `seguranca-do-painel`, e a mesma condição da Q11 (volta a bloquear se a produção ganhar conta ou dado pessoal antes).
> - **A ligação da CLI a produção:** a change deixa a CLI ligada ao projeto de TESTE por padrão, e o `banco:semear` recusa produção (o seu LB-03 já tira o padrão dos comandos que escrevem). Se ligar ao TESTE pedir passo do Gabriel, entra na lista dele. Se custar tarefa nova e passar de 15, me diga antes.

**O aceite do Gabriel.** A linha foi redigida pelo gestor e aceita pelo Gabriel.

- Pergunta do gestor, 20/12/2026 13:50, literal: "Você aceita as duas? Se sim, mande esta linha ou as suas palavras:
  "Q2 (a), e aceito a chave secreta de produção no .env, ao alcance dos agentes, até a seguranca-do-painel, voltando a
  bloquear se a produção ganhar conta ou dado pessoal antes""
- As duas recomendações, literais: "(1) a Q2 (a), dois tokens da CLI do Supabase, o de TESTE na máquina por 90 dias e o
  de PRODUÇÃO criado no dia, só no terminal dele, e apagado em seguida; (2) aceitar a chave secreta de produção no
  `.env`, ao alcance dos agentes, até a `seguranca-do-painel`, voltando a bloquear se a produção ganhar conta ou dado
  pessoal antes, porque a produção está vazia e a chave se troca no painel."
- Resposta do Gabriel, 20/12/2026 13:53, literal: "aceito"

Desvios aceitos pelo gestor: o PR aberto antes do archive; o LB-09 no banco local; o `rel="noopener noreferrer"` na
`pagina-noticias`; os comandos que miram produção fora do alcance dos agentes.

## dev-dados — tarefas 2.2, 2.4, 2.5 e 2.6, 20/12/2026

- **Migrações, nunca executadas ainda:** `0014` (esquema `privado`, `privado.abre_o_banco()` e 35 políticas trocadas com
  `alter policy`); `0015` (10 restrições `https://`; texto vazio também é recusado, vazio é nulo); `0016` (`revoke all`
  de `anon` e `authenticated` e concessão de novo só do que usam; o anônimo lê 11 tabelas por coluna, sem `autor_id`).
- **Seed:** 27 identificadores fixos, 9 `delete`, todos por eles, num bloco só.
- **Verificador:** lista nominal com 322 fatos (13 tabelas, 0 visões, 3 funções, 47 políticas, 259 privilégios).
- **Testes locais:** 76 de 76 nos 4 arquivos; depois da troca para o módulo comum da CLI, 40 no do verificador.
- **RP-12, vermelho e depois verde:** leitura de notícias, 12 de 14 falham no código de antes; `seed.sql` da `main`, 3
  de 7; verificador com o defeito plantado (visão, TRUNCATE, política, item que falta, `search_path`), 12 de 41; `sbp_`
  com sublinhado, 1; quem respondeu (LB-31), 2; `0016` com `autor_id` e `0015` sem uma coluna, 1 em cada. Os vermelhos
  do verificador não foram repetidos depois da troca para o módulo comum.
- **Células do banco, escritas e não rodadas (3.2):** pela leitura do código, 322 de recusa e 90 de permissão; 206
  testes devem falhar antes das migrações (175 do papel, 20 dos endereços, 11 da autoria).
- **Desvios:** o `revoke all` pega também o MAINTAIN do Postgres 17; a conta `diretoria.teste@example.com` passa a ser
  criada e apagada a cada execução, então o teste termina com 0 contas; o SQL de uso único confere tabela por tabela.
- **Previsões a confirmar no banco:** o texto das condições das políticas, os 8 privilégios do `service_role` e o
  EXECUTE das funções de gatilho.

## dev-dados — tarefas 2.1, 2.3 e 2.7, 20/12/2026

- **2.1:** `IDENTIFICADOR_DE_PRODUCAO` e a conferência nos dois endereços; `scripts/escrever-no-banco.mjs`, com
  `--projeto` obrigatório; a CLI roda sem shell, em pasta temporária e com o ambiente por lista
  (`scripts/cli-do-supabase/`); `banco:tipos` gera de produção pelo identificador, e não mais pelo projeto ligado.
- **2.3:** a retirada para na primeira diferença (D4); `sbp_` com sublinhado (D9).
- **2.7:** `supabase/config.toml`, `scripts/banco-local.mjs` e o passo no `Verificacoes`, com limite de 30 min.
- **RP-12, vermelho e depois verde:** blocos do `.env` trocados, 2 falhas (30 e 10 pedidos falsos no código de antes);
  suíte apontada para produção, 2; semear em produção sem a guarda, 3; segunda tabela apagada, 3; `sbp_`, 2; endereço
  não local, 4; banco que não sobe saindo verde, 17. Nas 34 recusas, nem a CLI nem a rede são chamadas.
- **Desvios:** no banco local o seed vai pelo `psql` do contêiner, porque o `db query --local` não aceita vários
  comandos (lido no código da CLI); o `db push` leva `--yes`.
- **Recusa da barreira:** um comando com Git embutido num script do Node. Não foi repetido.
- **Não medido:** o `db push` e o `db query` sem projeto ligado, as permissões que pedem, e o banco local inteiro.

## Líder técnico — conferência da seção 2, 20/12/2026

- As duas passagens rodaram ao mesmo tempo, em arquivos separados. **Arquivos fora do escopo do D12:** nenhum.
- **Leituras iguais antes e depois:** `HEAD` `e88f0f39a189fb4633156ab8a20ee064b08aec58`, 182 commits alcançáveis, índice
  vazio, `main` remota igual, branch ausente no remoto, conjunto `21128245` igual (0 dispensas, o campo veio). Sem PR.
- **Rodado pelo líder técnico:** `npm run verificar`, código 0; `npm test`, código 0, 40 arquivos e 2947 testes;
  `conferir-ambiente-local.mjs`, código 0; busca de segredo, código 0, 97 arquivos e 0 achados; link da Vercel, código 1;
  `git diff --exit-code main -- src/app public src/lib/supabase/tipos.ts`, código 0; `package.json` só com comandos;
  identificador do projeto de teste em arquivo do repositório, 0.
- **Acréscimo ao token da Q2 (a), para o gestor conferir:** "Connection pooling", só leitura. A documentação diz que ler
  a configuração do pooler pede essa permissão, e a CLI a lê em rede sem IPv6. O token não se edita depois de criado.
- **Formato do token:** a CLI 2.115.0 só aceita `sbp_` seguido de 40 caracteres de `0` a `9` e `a` a `f`. O comando do
  passo 2 confere isso sem mostrar o valor.
- **A ligação da CLI ao projeto de TESTE:** fica na 3.2, com o líder técnico, depois da medida do LB-31, que precisa da
  pasta ainda ligada a produção. O `supabase link` pede ler as chaves secretas, então a troca é nos arquivos locais de
  `supabase/.temp/`, fora do repositório. Não é passo do Gabriel nem tarefa nova.
- **Recusa da barreira:** um comando do líder técnico que gravava este relatório citando o Git no texto. O texto foi
  gravado pela ferramenta de edição.

## Parada 3.1 e passos do Gabriel, 20/12/2026

- **Liberação do gestor**, na ponte, 20/12/2026 14:50, literal: "**Passos 1 a 3 liberados.**" Aceitas também a permissão
  "Connection pooling" e os três desvios da parada. Ajustes dele: os tokens partem da predefinição "No access"; o passo 3
  só vale se o Docker Desktop já estiver instalado; os passos 4 a 6 voltam ao gestor antes.
- **Passo 1, feito.** Palavras do Gabriel, 20/12/2026 14:33, literais: "20/12/2026: cadastro público e login anônimo
  desligados nos dois projetos, e 0 contas em produção, e 1 em teste". A conta em teste é a que a contagem de hoje já
  mostrava.

## Líder técnico — tarefa 3.2, só no projeto de teste, 20/12/2026

- **Passos 2 e 3, feitos.** Palavras do Gabriel, 20/12/2026 14:43: "passos 2 e 3 feitos". A lista de nomes do Windows traz
  a entrada da CLI do Supabase; o Docker responde, 29.2.1. O token casou com o formato `sbp_` e 40 caracteres.
- **Banco local, antes de tocar no teste:** `npm run test:banco:local`, código 0, 1m30s, com as imagens baixadas. 16
  migrações; 27 linhas depois de cada uma das duas cargas do seed; 374 testes; verificador com 322 fatos iguais.
- **LB-31, medido.** Com a pasta ainda ligada a produção, `db query --linked --project-ref <teste>` respondeu com as linhas
  do teste (noticias 3, faq 8; em produção são 0): o `--project-ref` vence o projeto ligado.
- **O token de teste contra produção:** recusado, 403, com `--project-ref` de produção e também só com `--linked`.
- **LB-29, confirmado.** O dono das 13 tabelas é `postgres`, que não é superusuário e tem `rolbypassrls` verdadeiro:
  forçar não acrescentaria proteção. Vale a Q6 (a).

| Suíte `npm run test:banco`, no teste | Código | Testes | Células |
| --- | --- | --- | --- |
| **Antes** das migrações (RP-12) | 1 | 206 falham, 168 passam | 361 (90 de permissão, 271 de recusa) |
| **Depois** das migrações | 0 | 374 passam | 412 (90 de permissão, 322 de recusa) |

- As 206 falhas são 175 do papel, 20 dos endereços e 11 da autoria, o número previsto.
- **Migrações no teste:** `npm run banco:migrar -- --projeto teste`, código 0, `0014` a `0016`. As três permissões do token
  bastaram, sem projeto ligado. Não foi medido se "Connection pooling" era necessária.
- **`npm run banco:rls`**, código 0: 322 fatos, 0 sobram, 0 faltam. Os 16 avisos são das concessões padrão do
  `supabase_admin`, que a migração não alcança (D6).
- **Contagem**, código 0, 32 de 32: produção com 0 em tudo; teste com as 27 linhas antigas, 1 mensagem, 1 registro de origem
  e 0 contas.
- **A CLI desta máquina está ligada ao projeto de TESTE.** Trocados `project-ref` e `linked-project.json` em
  `supabase/.temp/`, e retirado o `pooler-url`, que era o de produção. Conferido: `--linked` responde com as linhas do teste.
- **Parado nesta data e hora:** a saída das 27 linhas antigas e o seed novo no projeto de teste, pela regra do gestor de
  que ninguém roda `npm run banco:semear` até a change fechar. Liberado e feito depois: última seção.

## Líder técnico — tarefa 3.3, o CI visto barrando, 20/12/2026

PR 37, aberto antes do archive (D8), com base `main`. Commit `00bcaa9`, com a migração `0017_plantada.sql`, que reabria
a leitura das mensagens a toda conta. Ela nunca foi a projeto hospedado.

- **Vermelho:** execução `50659245070`, job `Verificacoes`, falha no passo "Politicas e verificador num banco local". 5
  testes falham, um por conta sem papel válido, todos "NAO le mensagens", e o verificador nomeia a tabela. Literal:
  `SOBRA (achado)    politica · public.mensagens · authenticated · SELECT permissive using true check -`.
- O passo levou 61 segundos no CI, com as imagens baixadas na hora.
- O log do passo não traz nenhuma chave (0 linhas nos formatos `sb_secret_`, `sbp_` e JWT).
- **Verde:** execução `50659723789`, no commit `6111638`, já sem a migração plantada (retirada no `725abc8`). Job
  `Verificacoes` verde, com os 747 testes de navegador.
- **Tempo (Q5):** o job levou 12m22s; antes do passo novo, 11m47s. São 35 segundos a mais, contra o limite de 8 minutos.

## Líder técnico — tarefas 4.1 a 4.3, 20/12/2026

- **Documentos:** `SEGURANCA.md` 3.15, PLANO, `CLAUDE.md` (regra 11 das "Regras de Git"), README,
  `supabase/README.md` e `DADOS-PESSOAIS.md`. Em "Riscos aceitos em aberto", nenhuma linha aponta mais para esta change
  e 3 apontam para a `-3`; 8 linhas novas em "Saíram da lista", 4 delas com a frase da Q7; e a linha nova da chave
  secreta de produção no `.env`.
- **A barreira recusou dois comandos meus** que só citavam o nome dessa regra dentro do texto a gravar. Não contornei:
  o texto foi escrito com a ferramenta de edição.
- **Suíte, no conteúdo do commit `6111638`:** `npm run verificar` 0; `npm test` 0, 2947 testes; `npx playwright test` 0,
  747 passam e 18 pulados; `npm run test:banco` 0, 374 testes e 412 células; `openspec validate --all --strict` 0, 16 de
  16; `git diff --exit-code main -- src/app public src/lib/supabase/tipos.ts` 0.

## `revisor` — passagem 1, 20/12/2026, sobre o commit `6111638`

**Veredito: CORRIGIR.** Nenhum defeito no código, nas migrações nem nos testes que impeça o merge; 57 arquivos lidos,
nenhum fora do escopo, nenhuma verificação afrouxada. As leituras de antes e depois da passagem ficaram iguais.

| Achado | O que se fez |
| --- | --- |
| 1. README e §3 diziam que a conta sem papel vê o que o público vê; ela não lê nada | Corrigido |
| 2. A §5 ainda dizia que a CLI do Supabase fica sem conta na máquina | Corrigido |
| 3. LB-29: o verificador não acusa troca de dono | Frase corrigida |
| 4. Falta a execução verde e o tempo do job | Na conclusão da 3.3, abaixo |
| 5. A ajuda do `banco:tipos:check` mandava entrar com a conta inteira | Entregue ao `dev-dados` |
| 6. O README não dizia o que fazer se o projeto de produção for recriado | Corrigido |
| 7. O token de produção sem as permissões | Corrigido |
| 8. Linha do inventário deslocada | Corrigido |
| 9. A linha nova da §6 sem severidade | Média, pelo guardião |

**`dev-dados`, correção da passagem 1.** Sem migração nova; leituras iguais antes e depois.

- **O corpo das funções entra na lista nominal**, como md5 sem depender do fim de linha. Antes, com
  `privado.abre_o_banco()` trocada no banco local para aceitar outro papel, o verificador dizia VERIFICADO, código 0;
  agora diz FALHA, código 1. Vermelhos vistos: 2 testes. Medido depois no projeto de teste: `banco:rls` 0, 322 fatos.
- **A ajuda da recusa de acesso** do `banco:tipos:check` aponta a seção do token no README, e reconhece a recusa real do
  token restrito ("Your account does not have the necessary privileges"), medida pelo líder técnico. Vermelhos vistos: 2.
- `npm run test:banco:local` 0, 374 testes e 322 fatos; `npm test` 0, 2951 testes; lint, formatação e tipos 0.
- A barreira recusou um comando do agente por aspas sem par, sem escrita no Git; ele refez com a ferramenta de edição.
- Fora do verificador, dito e não feito: gatilho apagado ou desligado não aparece no catálogo lido.

Sugestões aceitas: o corpo das funções no verificador (`dev-dados`) e a predefinição "No access" no README. Ficam para o
gestor decidir: `.claude/agents/dev-dados.md:34` manda rodar o `banco:tipos:check`, que o token de teste não alcança; e o
ADR-0001 traz a tabela `perfis`, enquanto o papel foi para `app_metadata`.

## `revisor` — passagem 2, 20/12/2026, só a correção

**Veredito: APROVADO.** 10 arquivos contra o disco. Pendência de registro: marcar as tarefas feitas e dizer o que rodou no
conteúdo final. Sugestões, todas aceitas e feitas na rodada seguinte: nomear no README os comandos que recusam, dar força
de volta a uma asserção de teste, e escrever na spec o cenário do corpo da função. Ficou uma, sem mudança: o teste do
md5 só lê `create function` em minúsculas com `$$`; o verificador no banco local acusaria o resto.

## `guardiao-appsec` — passagem 1, 20/12/2026, checklist inteiro, sobre o commit `39ff01a`

**Veredito: APROVADO COM RESSALVAS.** Bloqueante 0, alta 0, média 1, baixa 3, informativa 3. 66 arquivos na lista. Conta
sem papel válido não lê nem escreve nada; o comando de escrita não alcança produção por engano; a saída das 8 linhas da §6
foi aceita. Nenhum pedido de comando. Leituras iguais antes e depois.

| Achado | O que se fez |
| --- | --- |
| A1 · AS-01 com AS-10 · média: a chave secreta de produção no `.env`. A condição do aceite não dispara quando uma página publicada passar a ler o banco, e aí a chave põe aviso falso no site sem conta nem dado pessoal | Severidade na §6. **Ampliar a condição é só do Gabriel:** vai na entrega |
| A2 · AS-11 com AS-12 · baixa: conta banida com papel e sessão aberta ainda entra, por até 1 h | No PLANO, `seguranca-do-painel`, antes da primeira conta; e o README diz que quem sai perde primeiro o papel |
| A3 · AS-10 · baixa: política aberta copiada para a lista nominal deixaria o CI verde | Regra própria no verificador, pelo `dev-dados`; texto da §3 corrigido |
| A4 · AS-11 · baixa: conta com papel grava a autoria de outra pessoa | No PLANO, `seguranca-do-painel` |
| A5 · AS-10 · informativa: o verificador não lê as restrições da `0015` | A entrega final traz a saída da migração de produção com a `0015` aplicada |
| A6 · AS-09 · informativa: imagens do banco local por versão, e não por sha | Declarado na §3 |
| A7 · AS-01 · informativa: o README não dizia para fechar os agentes antes do token de produção | Corrigido |

**`dev-dados`, correção do A3.** O verificador ganhou uma regra própria: política que alcança conta autenticada precisa
exigir `privado.abre_o_banco()`, mesmo constando na lista; `OR`, `NOT`, condição vazia e forma não reconhecida falham. A
lista de exceções está vazia. Vermelhos vistos: 20 testes contra o código de antes. A asserção fraca da revisão também
ganhou força. `npm run test:banco:local` 0, 374 testes e 322 fatos; `npm test` 0, 2978 testes; lint, formatação e tipos 0.
Limite dito: a regra não vê política dada a um papel próprio do qual `authenticated` seja membro; hoje não há nenhum.

## `revisor` — passagem 3, 20/12/2026, só a segunda correção

**Veredito: APROVADO**, sem correção obrigatória. Não achou expressão do Postgres que contorne a regra do papel. Das quatro
sugestões, feitas as duas de texto: o README dizia que apagar a conta não fecha a sessão na hora, e a função recusa conta
que não existe mais; e a §3 passa a dizer o limite da regra. Ficam para depois: dois casos de teste que provem a leitura
do texto entre aspas, e uma frase no `supabase/README.md`.

## `revisor` — passagem 4, 20/12/2026, só as duas frases

**Veredito: APROVADO.** Sugestão, sem mudança: a frase da §3 sobre política dada a outro papel pode ser lida como se ela
escapasse sempre; fora da lista nominal, ela é acusada como sobra.

## `guardiao-appsec` — passagem 2, 20/12/2026, sobre a rodada `39ff01a..4b1a39e`

**Veredito: APROVADO COM RESSALVAS.** Desta rodada: 1 informativa. De antes: 1 média, aceita na §6, 3 baixas e 1
informativa. Nenhum bloqueante e nenhuma alta. As seis correções foram conferidas no código. Nenhum pedido de comando. As
leituras de antes e depois ficaram iguais.

- **Achado 1 · AS-01 com AS-10 · média:** a condição do aceite da chave secreta de produção não cobre a primeira página
  pública que lê o banco. Decisão do Gabriel. O aceite dele não trazia a severidade: vai dita na entrega.
- **Achado 2 · AS-11 · baixa** (conta banida com papel) e **achado 3 · AS-11 · baixa** (autoria gravada por outra pessoa):
  no PLANO, `seguranca-do-painel`. A §3 ainda não cita o achado 3.
- **Achado 4 · AS-10 · baixa, hipótese, novo:** a regra do papel vale só para política. Uma visão, ou uma função que roda com
  poder do dono, posta na lista no mesmo diff, ficaria verde. Hoje não há visão. Critério: a regra antes da primeira visão
  ou função nova exposta à API, e até lá o limite escrito na §3.
- **Achado 5 · AS-17 · informativa:** o inventário da §5 cita `tipos-do-banco.test.mjs:928` e `:930`; agora são `:931` e
  `:933`.
- **Achado 6 · AS-09 · informativa:** as imagens do banco local vêm por versão. Declarado.

**Parado aqui:** os achados 3, 4 e 5 pedem três trocas de texto no `SEGURANCA.md`. O limite é de duas passagens por agente,
e a terceira vai ao gestor. O `revisor` já passou quatro vezes, as três últimas só sobre a correção da rodada e com
APROVADO. As trocas esperam a decisão dele (Q8).

## Líder técnico — o registro dos tokens e a suíte no conteúdo final, 20/12/2026

- **Token de teste**, como o gestor o registrou na ponte: `cli-teste-liacup-2026-12`, só o projeto de teste, "Project
  settings" e "Connection pooling" com leitura, "Database" com leitura e escrita, vence em 20/03/2027. O gestor preencheu
  o formulário a pedido do Gabriel ("te dou permissao, faça o passo 2 pra mim no meu lugar"); o Gabriel o criou e entrou
  no terminal dele, e o valor não passou pelo gestor.
- **Dois tokens antigos da CLI apagados pelo gestor**, com a confirmação do Gabriel ("sim, faça isso", 14:42): tinham
  acesso total à conta e não venciam. Ficaram na lista o de teste e o do CI.
- **Suíte, no conteúdo do commit `4b1a39e`:** `npm run verificar` 0; `npm test` 0, 2978 testes; `npm run test:banco` 0,
  374 testes e 412 células, repetida depois das cargas com o mesmo resultado; `npm run banco:rls` 0, 322 fatos. A de
  navegador está na última seção.

## Líder técnico — tarefa 3.2, o fim: os exemplos no projeto de teste, 20/12/2026

**Liberação do gestor, na ponte, 20/12/2026 15:25, literal:** "**Liberado:** apagar as 27 linhas de exemplo antigas do
projeto de TESTE e rodar `npm run banco:semear -- --projeto teste` duas vezes, como a tarefa 3.2 pede." Motivo dele: a
regra de ninguém semear protegia produção enquanto a CLI estava ligada a ela e o comando não tinha trava. Para todos os
outros, ela continua até a change fechar.

As 27 linhas antigas saíram, e as duas cargas deram a mesma quantidade. Produção ficou com 0 em tudo, e nenhuma saída
citou o identificador dela. Saída literal, com o identificador do teste mascarado:

```text
## contagem: antes
Contagem do banco: só quantidades, sem nome nem conteúdo. Nada é alterado.
  TESTE
    noticias: 3
    eventos: 2
    conteudos_educativos: 2
    projetos: 4
    materiais: 2
    leituras: 3
    faq: 8
    ligantes: 0
    docentes: 0
    galeria_albuns: 1
    galeria_fotos: 2
    mensagens: 1
    controle_de_origem: 1
    contas: 0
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
cod 0
## retirada
Initialising login role...
[]
A new version of Supabase CLI is available: v3.7.0 (currently installed v2.115.0)
We recommend updating regularly for new features and bug fixes: https://supabase.com/docs/guides/cli/getting-started#updating-the-supabase-cli
cod 0
## carga 1

> portal-liacup@0.1.0 banco:semear
> node scripts/escrever-no-banco.mjs semear --projeto teste

semear, no projeto de TESTE
    Initialising login role...
    A new version of Supabase CLI is available: v3.7.0 (currently installed v2.115.0)
    We recommend updating regularly for new features and bug fixes: https://supabase.com/docs/guides/cli/getting-started#updating-the-supabase-cli
=== EXECUTADO — semear, TESTE ===
cod 0
## contagem: depois da carga 1
Contagem do banco: só quantidades, sem nome nem conteúdo. Nada é alterado.
  TESTE
    noticias: 3
    eventos: 2
    conteudos_educativos: 2
    projetos: 4
    materiais: 2
    leituras: 3
    faq: 8
    ligantes: 0
    docentes: 0
    galeria_albuns: 1
    galeria_fotos: 2
    mensagens: 1
    controle_de_origem: 1
    contas: 0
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
cod 0
## carga 2

> portal-liacup@0.1.0 banco:semear
> node scripts/escrever-no-banco.mjs semear --projeto teste

semear, no projeto de TESTE
    Initialising login role...
    A new version of Supabase CLI is available: v3.7.0 (currently installed v2.115.0)
    We recommend updating regularly for new features and bug fixes: https://supabase.com/docs/guides/cli/getting-started#updating-the-supabase-cli
=== EXECUTADO — semear, TESTE ===
cod 0
## contagem: depois da carga 2
Contagem do banco: só quantidades, sem nome nem conteúdo. Nada é alterado.
  TESTE
    noticias: 3
    eventos: 2
    conteudos_educativos: 2
    projetos: 4
    materiais: 2
    leituras: 3
    faq: 8
    ligantes: 0
    docentes: 0
    galeria_albuns: 1
    galeria_fotos: 2
    mensagens: 1
    controle_de_origem: 1
    contas: 0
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
cod 0
```

## Líder técnico — a suíte de navegador e o archive, 20/12/2026

- **`npx playwright test`, primeira vez no `4b1a39e`: código 1**, com 747 testes passando e 18 pulados. A ferramenta acusou
  dois erros fora de teste: "worker-75 process did not exit within 300000ms after stop, force-killed it". Um processo do
  WebKit não fechou sozinho; a suíte de banco e outras conferências rodavam ao mesmo tempo. **Repetida sozinha, com a
  change já arquivada: código 0**, 747 passam e 18 pulados, 2,4 minutos. A causa do processo preso não foi investigada.
- **Archive** em `2026-12-20-papeis-da-diretoria-no-banco-2`: 7 requisitos novos e 3 mudados em `camada-de-dados`,
  `equipe-de-agentes` e `fundacao-e-ci`. Os 9 caminhos da §6 foram trocados no mesmo diff. `openspec validate --all
  --strict` 0, 15 de 15.
