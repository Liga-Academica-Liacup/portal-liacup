# Tarefas · papeis-da-diretoria-no-banco

15 tarefas, no limite. Seguem a Q1 a Q7, decididas em (a) no Portão 1. Os "passos" são os da lista única do Gabriel, no
`design.md`. Comandos em sintaxe de bash. Depois de **cada** passagem de subagente, o líder técnico faz as
leituras do `CLAUDE.md`, as do lado do GitHub e a conferência do ambiente. Nenhuma tarefa roda
`npm run banco:semear`, e nenhum valor de chave entra em arquivo, saída ou entrega.

**Ordem:** 1.1; 2.1 a 2.4; 3.1 a 3.5; 1.2, 1.3 e 4.1; 4.2 e 4.3.

## 1. Registro e documentos

- [x] 1.1 **Líder técnico:** no `relatorio.md`, literal e com a fonte, o item 1 do briefing: a conferência
      dos quatro prints do foco (18/12, 21:40), o P23 do topo `8f49ad3`, a entrega final da
      `preparar-lancamento-2`, a atualização da `release/1.0.0` (`a62e345`) com o P23 dela, e a primeira
      execução agendada do `Banco acordado` com as ações novas (19/12, 09:23 UTC), ou **"não visto"**.
      Verificar: os cinco itens no relatório, cada um com a fonte; `grep -c -F 'a62e345'` nele dá pelo
      menos 1.
- [ ] 1.2 **Líder técnico:** `README.md`, `DADOS-PESSOAIS.md` e `.env.example`, pelo D6. Verificar:
      `grep -c -F 'O passo do banco ainda não existe' README.md docs/DADOS-PESSOAIS.md` dá 0 nos dois; a
      §6.3 cita a `0009` e a `0012`; o README traz a renovação do token, o comando da contagem, o que
      para com a CLI do Supabase deslogada e a conferência da lista de dispensa no painel antes de cada
      release (Q7); o `.env.example` diz que `ANON_KEY` guarda a chave publicável (Q4); `npm run
      formatar:check` com código 0.
- [ ] 1.3 **Líder técnico:** `SEGURANCA.md` §3 e §5 e `CLAUDE.md`, pelo D6 e D7, com o sha256 do
      `CLAUDE.md` no `ambiente-decidido.txt`. Verificar: `grep -c -F 'Transição (Q15' CLAUDE.md` dá 0; a
      regra 10 e a §5 dizem "não lida", com a conferência do Gabriel no painel antes de cada release; a §5 lista as duas formas novas, sem a opção de retirar; `node
      scripts/conferir-ambiente-local.mjs --change papeis-da-diretoria-no-banco` com código 0.

## 2. Código

- [x] 2.1 **`dev-dados`:** a rotina `Banco acordado` só com o `apikey`, pelo D2. **RP-12:** o teste da
      ausência do `Authorization` visto falhando contra o código de hoje. Verificar: as duas execuções no
      relatório; `npx vitest run tests/barreiras/banco-acordado.test.mjs` com código 0; `grep -c -F
      'Bearer' scripts/manter-banco-acordado/funcoes.mjs` dá 0.
- [x] 2.2 **`dev-dados`:** o `conferir-chaves-do-banco`, pelo D1. **RP-12:** testes vistos falhando com uma
      chave antiga ainda aceita na fase depois, uma nova recusada, a M1 aceita e uma falha de rede tratada
      como recusa. Verificar: testes com código 0; os três códigos de saída exercidos; um teste prova que
      nenhum valor aparece na saída e que todo pedido é `HEAD`; `package.json` sem mudança de dependência.
- [x] 2.3 **`dev-dados`:** o `nomes-no-banco`, pelo D4. **RP-12:** testes vistos falhando com a contagem
      diferente da esperada, a recontagem maior que 0 e uma contagem que falhou saindo como 0. Verificar:
      testes com código 0; um deles prova que, com quantidade diferente, nenhum pedido de apagar é feito;
      outro, que nome e conteúdo não saem.
- [x] 2.4 **`dev-dados`:** o `seed.sql`, pelo D5, com o teste dele, e o mascaramento do `verificar-rls`,
      pelo D3. **RP-12:** os dois testes vistos falhando contra o código de hoje. Verificar: `grep -c -E
      'insert into public\.(ligantes|docentes)' supabase/seed.sql` dá 0; nenhum dos sete nomes das seções
      4.1 e 4.2 do documento de conteúdo no arquivo; os 11 `delete` iguais aos da `main`; `git diff
      --exit-code main -- supabase/migrations` com código 0.

## 3. Passos do Gabriel e medições

- [x] 3.1 **Líder técnico:** a parada. A lista dos 15 passos vai à ponte como PEDE AO GABRIEL, com os
      comandos prontos em bash, inclusive o do passo 14. Verificar: a entrega tem os 15 passos, cada um com
      "muda", "conferir" e "voltar atrás"; nenhuma mudança em painel antes da resposta.
- [ ] 3.2 **Gabriel e líder técnico:** passos 1 a 6. Verificar: o cadastro público e o login anônimo
      desligados, nas palavras do Gabriel; `--fase antes` com código 0, nos dois projetos; a rotina com
      código 0 com a chave antiga (antes do passo 3) e com a nova (no passo 4); a contagem de produção igual à esperada do D4 (B1); o
      `Banco acordado` e os 4 jobs do CI da `main` verdes, com o número das execuções.
- [ ] 3.3 **Gabriel e líder técnico:** passos 7 a 9 e 15. Verificar: `--fase depois` com código 0, primeiro
      só no teste e depois nos dois projetos, com a M1 recusada; depois do passo 7, `npm run test:banco`,
      que só alcança o projeto de teste, com código 0; o `Banco acordado` e os 4 jobs verdes de
      novo; produção e prévia respondendo 200 em `/`; a confirmação escrita do Gabriel, literal e com data.
- [ ] 3.4 **Gabriel:** passos 10 e 11, com a contagem já vista pelo gestor. Verificar: `node
      scripts/nomes-no-banco.mjs` mostra 0 em `ligantes` e `docentes`, nos dois projetos, e as outras
      tabelas de produção iguais às da 3.2; `grep -c '_ANTIGA=' .env` dá 0.
- [ ] 3.5 **Gabriel e líder técnico:** passos 12 a 14. Verificar: a recusa 403 literal, sem token; as
      entradas `GitHub - https://api.github.com/g-andradd` e `Supabase CLI:supabase` presentes antes e
      ausentes depois em `cmdkey /list`, só pelo nome, sem ler valor nenhum; uma
      tabela com cada forma do `gh` da lista fechada e o resultado, e as que só se medem no PR e no merge
      ditas assim; a branch enviada com a credencial nova; se a lista de dispensa veio ou não, pelo D7, e o
      Gabriel confirma no painel que ela está vazia. O que falhar vai ao gestor.

## 4. Conferência

- [ ] 4.1 **Líder técnico:** a §6 do `SEGURANCA.md`, com a versão nova, e o PLANO. Verificar: na tabela de
      riscos em aberto, 0 linhas apontam para `papeis-da-diretoria-no-banco` exata, 8 para a `-2` e 3 para
      a `-3`; a linha A e a do Achado 1 em "Saíram da lista", com a evidência; o PLANO com as três changes;
      a linha da `-2` diz que ela precisa da CLI do Supabase com um token restrito (D10).
- [ ] 4.2 **Líder técnico:** a suíte. Verificar: `npm run verificar`, `npm test`, `npx playwright test` e
      `npx --no-install openspec validate --all --strict` com código 0, com os contadores; `git diff
      --exit-code main -- src/app public` com código 0; a raiz não publicada idêntica à da `main`.
- [ ] 4.3 **`revisor` e `guardiao-appsec`**, nessa ordem, com o checklist inteiro; depois de correção, só
      sobre o diff da rodada. Verificar: o veredito de cada um no relatório; nenhum BLOQUEADO aberto; as
      leituras iguais antes e depois de cada passagem.

## Workflow follow-up

- `npx --no-install openspec archive papeis-da-diretoria-no-banco` antes do PR, com os caminhos da §6
  trocados no mesmo diff; `openspec validate --all --strict` com código 0.
- As três conferências antes do commit; push; a busca de segredo com o corpo do PR; `gh pr create`, já com
  a credencial nova; CI do PR verde.
- Portão 2; para. Com a aprovação, o merge preso ao sha aprovado, a releitura do PR, o CI da `main` nos 4
  jobs, o `Banco acordado` pelo botão com o código novo (pedido ao Gabriel) e a entrega final na ponte.
