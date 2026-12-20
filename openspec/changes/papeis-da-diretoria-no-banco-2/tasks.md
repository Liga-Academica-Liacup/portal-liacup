# Tarefas · papeis-da-diretoria-no-banco-2

15 tarefas, no limite. Supõem a opção recomendada na Q1 a Q7. Os "passos" são os da lista única do Gabriel, no
`design.md`. Comandos em sintaxe de bash. Depois de **cada** passagem de subagente, o líder técnico faz as leituras
do `CLAUDE.md`, as do lado do GitHub e a conferência do ambiente. Nenhuma tarefa cria conta ou dado pessoal em
produção, e nenhum valor de token ou chave, nem o identificador do projeto de teste, entra em arquivo versionado.

**Escopo do `dev-dados`, por esta proposta:** `supabase/`, `src/`, `scripts/`, `tests/`, `.github/workflows/ci.yml` e
`package.json` (só comandos).

## 1. Registro

- [x] 1.1 **Líder técnico:** conferir o registro da entrega final da change anterior no `relatorio.md` e pôr as
      decisões do Portão 1, literais. Verificar: `grep -c -F` de `50647335760` e de `50649603148` no relatório dá
      pelo menos 1 cada; as decisões da Q1 a Q7 com a data.

## 2. Código, com o teste junto

- [x] 2.1 **`dev-dados`:** a identidade do projeto (D3) e o script único de semear e migrar (D2). **RP-12:** vistos
      falhando contra o código de hoje os blocos do `.env` trocados por inteiro e a suíte de políticas apontada
      para produção; e contra o script sem a guarda, semear em produção. Verificar: testes com código 0; um prova
      que, em cada recusa, nem a CLI nem a rede são chamadas; `grep -c -F -- '--linked' package.json` dá no máximo
      1, o do `banco:tipos`.
- [x] 2.2 **`dev-dados`:** o `seed.sql` com identificadores fixos e limpeza só por eles (D2). **RP-12:** o teste
      novo visto falhando contra o `seed.sql` de hoje. Verificar: `npx vitest run
      tests/barreiras/dados-iniciais.test.mjs` com código 0; `grep -c -E '^delete from [a-z_.]+;' supabase/seed.sql`
      dá 0; os textos dos `insert` iguais aos da `main`.
- [x] 2.3 **`dev-dados`:** a parada da retirada (D4) e o formato `sbp_` com sublinhado (D9). **RP-12:** vistos
      falhando a segunda tabela apagada depois de uma diferença na primeira, e um token falso com sublinhado que
      escapa nos três lugares. Verificar: testes com código 0; um prova que o segundo pedido de apagar não é feito.
- [x] 2.4 **`dev-dados`:** a migração do papel e as células (D1). Verificar: `npm run verificar:tipos` e `npm run
      lint` com código 0; `git diff --exit-code main -- src/lib/supabase/tipos.ts` com código 0; as quatro contas
      da tabela do D1, e a de `colaborador`, nas 35 combinações de tabela e operação. O vermelho e o verde são da
      3.2.
- [x] 2.5 **`dev-dados`:** a migração dos endereços e a leitura de notícias (D5). **RP-12:** o teste da leitura visto
      falhando com `javascript:` e `http:` contra o código de hoje; as células do banco, na 3.2. Verificar: teste da
      leitura com código 0; 10 colunas na migração.
- [x] 2.6 **`dev-dados`:** a migração das concessões (D6) e o verificador com a lista nominal (D7). **RP-12:** vistos
      falhando, com catálogo simulado, uma visão a mais, um TRUNCATE a mais, uma política trocada, um item que
      falta e uma função `security definer` sem `search_path`. Verificar: testes com código 0; a saída traz as
      contagens de tabelas, visões, funções, políticas e privilégios.
- [x] 2.7 **`dev-dados`:** o `config.toml`, o script do banco local e o passo do CI (D8). **RP-12:** vistos falhando um
      endereço que não é local aceito e um banco que não sobe saindo verde. Verificar: testes com código 0; nenhum
      `secrets.` no job `Verificacoes`; `timeout-minutes: 30` nele; `npm run verificar:acoes` com código 0; `git
      diff main -- package.json` sem mudança de dependência.

## 3. Parada, projeto de teste e CI

- [x] 3.1 **Líder técnico:** a parada. A lista única vai à ponte como PEDE AO GABRIEL, com os comandos prontos em bash.
      Verificar: os 6 passos, cada um com "muda", "conferir" e "voltar atrás"; nenhum painel mudado antes da
      resposta.
- [ ] 3.2 **Gabriel (passos 1 a 3) e líder técnico, só no projeto de teste, nesta ordem:** a medida do LB-31; a saída
      das 27 linhas antigas, só se a soma for 27; `npm run test:banco` **antes** das migrações, com as células novas
      do papel, dos endereços e da autoria falhando (**RP-12**); as migrações; a suíte de novo; o seed duas vezes; o
      `banco:rls`; a consulta ao catálogo do LB-29. Verificar: as duas execuções da suíte no relatório, a primeira
      com o número de células vermelhas, a segunda com código 0 e o contador; `banco:rls` com código 0; a mesma
      quantidade de linhas depois de cada seed; um comando contra produção com o token de teste recusado; as
      permissões que o `db push` pediu, anotadas; as palavras do Gabriel no passo 1.
- [ ] 3.3 **Líder técnico:** o PR aberto antes do archive (D8) e a política plantada, em dois commits. Verificar:
      **RP-12**, a execução vermelha no passo do banco, nomeando a tabela, e a seguinte verde, com o número das
      duas; os minutos do passo e do job medidos e comparados com a estimativa; `git diff main` sem a migração
      plantada; a busca de segredo com código 0 antes de cada envio.

## 4. Documentos e conferência

- [ ] 4.1 **Líder técnico:** `SEGURANCA.md` §3, §5 e §6, com versão nova, e o PLANO (D11, Q7). Verificar: em "Riscos
      aceitos em aberto", 0 linhas apontam para `papeis-da-diretoria-no-banco-2` e 3 para a `-3`; 8 linhas novas em
      "Saíram da lista", com evidência, e as que dependem da migração dizendo que a evidência de produção vem na
      entrega final; a decisão do LB-29 escrita; o `rel` do LB-19 na linha da `pagina-noticias`.
- [ ] 4.2 **Líder técnico:** `CLAUDE.md` (só a contagem, D10, com o sha256 no `ambiente-decidido.txt`), `README.md`,
      `supabase/README.md` e `DADOS-PESSOAIS.md` (D11). Verificar: `grep -l -F 'nomes-no-banco.mjs' CLAUDE.md
      README.md docs/SEGURANCA.md` devolve os três; o README traz `--projeto`, a renovação em 90 dias e o banco
      local; `npm run formatar:check` e `node scripts/conferir-ambiente-local.mjs --change
      papeis-da-diretoria-no-banco-2` com código 0.
- [ ] 4.3 **Líder técnico:** a suíte. Verificar: `npm run verificar`, `npm test`, `npx playwright test`, `npm run
      test:banco` e `npx --no-install openspec validate --all --strict` com código 0, com os contadores; `git diff
      --exit-code main -- src/app public` com código 0.
- [ ] 4.4 **`revisor` e `guardiao-appsec`**, nessa ordem, com o checklist inteiro; depois de correção, só sobre o diff da
      rodada. Verificar: o veredito de cada um no relatório; nenhum BLOQUEADO aberto; as leituras iguais antes e
      depois de cada passagem.

## Workflow follow-up

- `npx --no-install openspec archive papeis-da-diretoria-no-banco-2` na branch do PR já aberto, com os caminhos da §6
  trocados no mesmo diff; `openspec validate --all --strict` com código 0; as três conferências; commit; push; CI do
  PR verde no topo novo.
- Portão 2; para. Com a aprovação, a contagem de produção, o merge preso ao sha aprovado, a releitura do PR e o CI da
  `main` nos 4 jobs.
- No mesmo dia, os passos 4 a 6 do Gabriel: contagem, migração em produção, verificador de produção, contagem de novo e
  o token apagado. Nenhum agente trabalha enquanto isso.
- `Banco acordado` pelo botão, pelo Gabriel, depois da migração; a contagem final do líder técnico, com produção em 0
  contas e 0 dado pessoal; a entrega final na ponte. Se a migração não acontecer no dia, as linhas do LB-01, LB-19,
  LB-20 e LB-30 voltam para a §6 (Q7).
