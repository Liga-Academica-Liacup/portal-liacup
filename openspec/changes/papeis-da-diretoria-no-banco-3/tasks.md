# Tarefas · papeis-da-diretoria-no-banco-3

15 tarefas, no limite. Supõem a opção recomendada na Q1 a Q6. Comandos em sintaxe de bash. Depois de **cada** passagem de
subagente, o líder técnico faz as leituras do `CLAUDE.md`, as do lado do GitHub e a conferência do ambiente.

**Em todas as tarefas:** nenhuma escrita em produção, nenhuma conta e nenhum dado pessoal em produção; objeto plantado só
no banco local, nunca no projeto de teste nem em migração; `banco:semear` só com `--projeto teste`; nenhum valor de chave
ou token, nem o identificador do projeto de teste, em arquivo versionado. Se algo pedir produção, a change para e vai ao
gestor.

**Ordem de corte, se a sessão não couber (Q5):** a 5.4, depois a 5.3, depois as trocas da Q8 na 5.2, para a
`leitura-de-noticias-e-eventos`.

## 1. Registro

- [x] 1.1 **Líder técnico:** no `relatorio.md`, literal e com a fonte, a entrega final da `-2` e da
      `tipos-do-banco-graphql-public` (ponte, 20/12/2026 17:55) e a conferência do gestor de que o token de produção foi
      apagado (ponte, 18:05); na §6, a ampliação do Gabriel na linha da chave secreta de produção; e as decisões do
      Portão 1, literais. Verificar: `grep -c -F` de `53f69f6`, `49c26a3`, `50673032722`, `50677693105`, `EXECUTADO`,
      `VERIFICADO` e `supabase_admin` no relatório dá pelo menos 1 cada; `grep -c -F 'também volta a bloquear antes de ir
      ao ar a primeira página que lê o banco de produção' docs/SEGURANCA.md` dá 1.

## 2. Medida

- [x] 2.1 **`dev-dados`, só leitura:** M1 a M4 do `design.md`, no banco local e no projeto de teste. Verificar: as quatro
      respostas no relatório, com a consulta e a saída, o identificador do teste mascarado; a resposta que decide se a Q3 e
      a Q6 valem ou caem; nenhum comando de escrita contra o teste (a lista dos comandos rodados vai ao relatório).

## 3. Barreiras da chave

- [x] 3.1 **`dev-dados`:** o leitor único do arquivo de variáveis e os cinco scripts passando a usá-lo (D1, Q2 (c)).
      **RP-12:** vistos falhando contra os leitores de hoje o valor entre aspas simples, o comentário no fim da linha e o
      `export`, comparados com o carregador do site; e o mesmo nome no `.env.local`. Verificar: o teste novo em
      `tests/barreiras/` com código 0 e o número de casos; `grep -rlF '.replace(/^"|"$/g' scripts` sem saída; `npm test`
      com código 0.
- [x] 3.2 **`dev-frontend`:** a barreira 3 lendo todo arquivo do build como bytes, com a contagem do que não leu, e o
      valor de prova no passo `Build` e num passo novo do `Verificacoes` (D2). **RP-12:** no teste, um build falso com o
      valor numa extensão fora da lista de hoje, verde contra o código de hoje e vermelho no novo; e o `ci.yml` com valores
      diferentes nos dois passos, vermelho. Verificar: testes com código 0; `npm run verificar:acoes` com código 0; nenhum
      `secrets.` no job `Verificacoes`; `git diff main -- package.json` sem dependência nova.
- [x] 3.3 **`dev-frontend`:** a prova da prop, só na máquina (D7). Uma página estática plantada que recebe o valor de
      prova por prop, compilada com ele no ambiente do processo. Verificar: a barreira com FALHA, nomeando o arquivo, e
      depois, com a página tirada, o `.next` apagado e o build de novo, VERIFICADO com o número de arquivos lidos; as duas
      saídas no relatório; `git status --porcelain -- src/app` vazio no fim.
- [x] 3.4 **`dev-frontend`:** o seletor novo da barreira 2 e a exceção de `tests/**` com o motivo (D3). **RP-12:** os dois
      casos do LB-11, desestruturação e apelido, vermelhos num teste que passa o texto ao lint como arquivo de `src/`.
      Verificar: o teste com código 0; `npm run lint` com código 0; o número de arquivos de `tests/` que a regra pegaria
      sem a exceção, no relatório.

## 4. Verificador de acesso

- [x] 4.1 **`dev-dados`:** todo esquema exposto na consulta e na lista nominal, conforme M2 e M3 (D4). **RP-12:** com
      catálogo simulado, uma tabela sem RLS no `graphql_public` e um esquema exposto desconhecido, vermelhos contra o
      código de hoje; no banco local, a tabela plantada por SQL avulso dá FALHA nomeando a tabela, e apagada dá
      VERIFICADO. Verificar: testes com código 0; as duas saídas no relatório, com a contagem por esquema.
- [x] 4.2 **`dev-dados`:** a regra do papel em visão, visão materializada e função, com o mapa de exceções (D5, Q6).
      **RP-12:** com catálogo simulado, os três casos vermelhos mesmo com o objeto na lista nominal; no banco local, os três
      plantados dão FALHA nomeando cada um, e apagados dão VERIFICADO. Verificar: testes com código 0; as saídas no
      relatório; o mapa de exceções vazio, ou só com a função do GraphQL e o motivo.
- [x] 4.3 **`dev-dados`:** o GraphQL ligado acusado, e o banco local como a hospedagem, se M1 pedir (D6, Q3 (a)).
      **RP-12:** no banco local, a extensão ligada dá FALHA, "GraphQL ligado"; desligada, VERIFICADO dizendo que está
      desligada. Verificar: as duas saídas no relatório; `npm run test:banco:local` com código 0, com o número de testes e
      de fatos; `ls supabase/migrations | wc -l` dá 16, como na `main`.
- [x] 4.4 **Líder técnico, só leitura no teste:** `npm run banco:rls` e `npm run test:banco` no projeto de teste.
      Verificar: `banco:rls` VERIFICADO, código 0, com a contagem por esquema e "GraphQL desligado"; `test:banco` com código
      0 e o número de células. Nenhum comando mira produção nesta tarefa.

## 5. Textos

- [x] 5.1 **Líder técnico:** `SEGURANCA.md` §5 (inventário refeito com as linhas novas, o que já cobre a primeira troca da
      Q8) e §6 (LB-10, LB-11 e LB-21 em "Saíram da lista", com a evidência), versão nova; README e `.env.example` com o
      arquivo que se preenche (Q2); o PLANO. Verificar: `grep -c -F 'papeis-da-diretoria-no-banco-3' docs/SEGURANCA.md`
      na tabela de riscos em aberto dá 0; 3 linhas novas em "Saíram da lista"; `grep -c -F 'tipos-do-banco.test.mjs:928' docs/SEGURANCA.md` dá 0;
      `npm run formatar:check` com código 0.
- [x] 5.2 **Líder técnico:** `SEGURANCA.md` §3: na R2, os esquemas expostos, o GraphQL desligado e a conferência, a regra do
      papel em visão e função com o limite, e a autoria gravada por outra pessoa; na R3, a página feita a cada pedido fora
      da barreira 3. Verificar: `grep -c -F 'graphql_public' docs/SEGURANCA.md` dá pelo menos 1 na §3; as frases citadas no
      relatório, com a linha.
- [x] 5.3 **Líder técnico:** o ADR novo, o próximo número livre, sobre o papel em `app_metadata` no lugar da tabela
      `perfis`. Verificar: `git diff --exit-code main -- docs/ADR-0001-stack.md` com código 0; o ADR novo cita a Q3 (a) da
      `-2` e o ADR-0001.
- [x] 5.4 **Líder técnico:** o `dev-dados.md:34` pela Q4. Em (b), a linha no PLANO com o motivo, e o escopo do agente na
      mesma linha. Em (a), o pacote em `C:\Projetos\liacup-ponte\copiar\`, conferido pelo gestor, e o PEDE AO GABRIEL.
      Verificar: em (b), `git diff --exit-code main -- .claude` com código 0 e a linha no PLANO; em (a), o sha256 novo no
      `ambiente-decidido.txt`, posto pelo líder técnico, e `node scripts/conferir-ambiente-local.mjs --change
      papeis-da-diretoria-no-banco-3` com código 0.

## 6. Conferência

- [x] 6.1 **Líder técnico, depois `revisor` e `guardiao-appsec`**, nessa ordem, com o checklist inteiro; depois de correção,
      os dois de novo, só sobre o diff da rodada. Verificar: `npm run verificar`, `npm test`, `npx playwright test`,
      `npm run test:banco`, `npm run test:banco:local` e `npx --no-install openspec validate --all --strict` com código 0 e
      os contadores; `git diff --exit-code main -- src/app public src/lib/supabase/tipos.ts` com código 0; o veredito de
      cada agente no relatório; nenhum BLOQUEADO aberto; as leituras iguais antes e depois de cada passagem.

## Workflow follow-up

- O PR aberto antes do archive, para o CI do PR provar o passo novo do `Verificacoes` e o banco local. Nenhum commit com
  página ou SQL plantado.
- `npx --no-install openspec archive papeis-da-diretoria-no-banco-3` na branch do PR, com os caminhos da §6 trocados no
  mesmo diff; `openspec validate --all --strict` com código 0; as três conferências de antes do commit; commit; push; CI
  do PR verde no topo novo.
- Portão 2; para. Com a aprovação, o merge preso ao sha aprovado, a releitura do PR e o CI da `main` nos 4 jobs. Sem
  contagem do banco: a change não cria conta nem grava dado pessoal em produção.
