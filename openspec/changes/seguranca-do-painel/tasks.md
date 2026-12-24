# Tarefas · seguranca-do-painel

14 tarefas. Supõem a opção recomendada da Q1 à Q8; onde outra opção muda a tarefa, está dito. Comandos em sintaxe de bash. Depois de
**cada** passagem de subagente, o líder técnico faz as leituras do `CLAUDE.md`, as do lado do GitHub e a conferência do ambiente.

**Em todas as tarefas:** nada muda para o visitante; nenhuma conta, dado pessoal ou escrita em produção por agente; nenhum valor de
chave nem a credencial do protótipo em arquivo, saída ou conversa; nada plantado entra em commit; o CI não é afrouxado. No máximo 2
rodadas por agente; a 3ª vai ao gestor antes de rodar.

## 1. Registro e passo do Gabriel

- [x] 1.1 **Líder técnico:** no `relatorio.md`, antes da primeira linha de código, literais e com a fonte: a entrega final da
      `banco-sempre-acordado` (merge `03a0b61`, sha aprovado `ddd0055`, CI `51438237512` nos 4 jobs, a aprovação do gestor); a primeira
      execução da agenda da Vercel, ou "não verificada"; e as decisões da Q1 à Q8. Verificar: as três partes no relatório, com a data;
      `git diff main --stat -- src tests scripts supabase` sem saída nessa hora.
- [ ] 1.2 **Gabriel, com a mensagem do líder técnico:** a conta, o token e a regra da `main`, antes de abrir o PR **do grupo** (com a
      `entrar-no-painel`; gestor, 23/12/2026 23:25). A chave
      fica (Q2 revista). Verificar: a confirmação dele,
      literal; a resposta sobre a chave `ci`; `npm run verificar:chave` com código 0;
      `gh auth status` com a conta nova; o conjunto `21128245` lido, com a saída no relatório e seis valores: ativo, 1 aprovação, revisão do
      dono do código, aprovação do envio mais recente, aprovação antiga derrubada a cada envio e lista de dispensa vazia; os três pontos do D2 respondidos. **Q3 (b) ou
      (c):** saem a conta e a regra; entra o aceite literal.

## 2. Scripts

- [x] 2.1 **`dev-dados`:** os três scripts de produção com a chave só do terminal, e a conferência nova do `conferir-ambiente-local`
      (D1). **RP-12:** vistos vermelhos contra o código de hoje: a chave com forma de segredo no `.env` recusada antes de qualquer
      pedido, por cada script; a chave aceita do terminal; a conferência reprovando a chave de volta ao `.env`, também com outro nome.
      Verificar: `npm test` com código 0; nenhuma saída traz o valor, por teste; `node scripts/nomes-no-banco.mjs` sem chave no terminal
      sai com 2 e 0 pedidos; `node scripts/conferir-ambiente-local.mjs --change seguranca-do-painel` com código 0, com os arquivos
      mudados registrados pelo líder técnico. **Q2 revista (Q11):** a chave aceita ignorada pelos scripts, e dita e aceita pela conferência
      só com a linha do registro; vermelhos: sem a linha, repetida, em outro nome e em outro arquivo.

## 3. Banco

- [x] 3.1 **`dev-dados`:** as células de recusa e de permissão do D4, e as antigas sem mandar `id`. **RP-12:** vistas vermelhas no
      banco local e no projeto de teste, sem a `0018`; a da conta apagada, no banco local, marcando só `deleted_at`. Verificar: no
      relatório, quantas falharam, por grupo; as células antigas continuam verdes sem o `id`, e ficam vermelhas com a política aberta
      no banco local.
- [x] 3.2 **`dev-dados`:** a migração `0018` e a lista nominal no mesmo diff (D3), aplicada só no banco local e, com
      `npm run banco:migrar -- --projeto teste`, no de teste. **RP-12:** o teste das migrações visto vermelho com uma das quatro colunas
      concedida e com o md5 antigo. Verificar: `npm run test:banco:local`, `npm run test:banco`, `npm run banco:rls` e `npm test` com
      código 0, com o número de células e de fatos; os tipos gerados do banco local comparados com os versionados, com o número de linhas
      diferentes. **Q6 (b):** sem as mensagens.

## 4. Escrita

- [x] 4.1 **`dev-dados`:** o contrato e os motivos (D5, D6). **RP-12:** vistos vermelhos contra o código de hoje: `autor_id` e um campo
      inventado gravados; coleção sem contrato aceita; texto um caractere acima do limite; a mensagem do banco no resultado. Verificar:
      `npm test`, `npm run test:banco:local` e `npm run verificar` com código 0; 0 pedidos ao banco na recusa por contrato; arquivar e
      restaurar nas onze coleções; a mensagem do banco ausente do resultado e do registro, por teste.
- [x] 4.2 **`dev-dados`:** a data do evento (D7). **RP-12:** visto vermelho com −3 fixo, numa data de horário de verão anterior a 2019.
      Verificar: `npm test` com código 0, com ida e volta por `quandoDoEvento`, o servidor em quatro fusos, a data sem hora e o dia que
      não existe.

## 5. Barreiras

- [x] 5.1 **`qa-acessibilidade`:** os testes da AS-11, da LB-22 e da AS-12 (D7), e o do valor do `.env.example` igual ao do `ci.yml`.
      **RP-12:** cada um visto vermelho: ação e rota sem a guarda, e com ela depois de outra chamada; a credencial copiada para fora de
      `prototipo/`; o cadastro ligado; valores diferentes. Verificar: `npm test` com código 0, com a contagem de arquivos lidos, de
      ações, de rotas e de exceções (1); a saída do vermelho da LB-22 sem o valor.
- [x] 5.2 **`qa-acessibilidade`:** no e2e, o valor de prova e o `Access-Control-Allow-Origin` (D7). **RP-12:** visto vermelho, só na
      máquina, com uma página que mostra o valor, com um cabeçalho que o leva, e com o cabeçalho de origem ligado. Verificar:
      `npx playwright test` com código 0, com o número de rotas e de respostas (HTML, RSC e cabeçalhos) por servidor.
- [x] 5.3 **`qa-acessibilidade`:** a regra A, com o site publicado e não publicado e a R2 ligada e desligada. Verificar:
      `npx playwright test` com código 0; `git diff main --stat -- src/app src/componentes tests/e2e/retrato-da-r1` e o dos
      `componentes/` de `src/features` sem saída.

## 6. Documentos

- [ ] 6.1 **Líder técnico:** `SEGURANCA.md` (§3 da R2 e da R3, §5 e §6, com versão nova), PLANO com a divisão da R3 e o edital, README
      (a chave de produção e o "Lançar", a contagem, a purga, o token), `DADOS-PESSOAIS.md` (a `fonte`), regra 11 do `CLAUDE.md`, o comentário do
      `ci.yml` e o `.env.example`, este com o `git add .env.example` do **Gabriel**. Verificar: `npm run formatar:check` com código 0;
      `grep -c -E '^chave secreta do .\.env' README.md` dá 0 (hoje, 1); as linhas do inventário da §5 conferidas com `grep -n`;
      `git diff main -- .github/workflows` só com linha de comentário; cada linha da §6 desta change com destino.

## 7. Conferência e prévia

- [x] 7.1 **Líder técnico:** a conferência final. Verificar: `npm run verificar`, `npm test`, `npx playwright test`,
      `npm run test:banco`, `npm run test:banco:local`, `npm run banco:rls` e `npx --no-install openspec validate --all --strict` com
      código 0 e os contadores.
- [ ] 7.2 **`revisor`, depois `guardiao-appsec`**, com o checklist inteiro; depois de correção, os dois de novo. Verificar: o veredito de
      cada um, com a contagem por severidade; nenhum BLOQUEADO aberto; cada linha da §6 e cada LB desta change dita saída, ou com o
      aceite literal do Gabriel (LB-22 e LB-34, pela Q4 (a)).
- [ ] 7.3 **No fim do grupo, e não desta change** (gestor, 23/12/2026 23:25). **Líder técnico:** o PR, pela conta nova, e o P23 da prévia, com o `Access-Control-Allow-Origin`. Verificar: o CI do PR verde;
      0 ocorrências do cabeçalho em páginas, redirecionamentos e rotas; o que os arquivos estáticos trazem, registrado; o PR lido como
      bloqueado enquanto não há aprovação.

## Workflow follow-up

**Mudou em 23/12/2026** (direção do Gabriel, aplicada pelo gestor): esta change fecha sem PR. O PR é do grupo, com a `entrar-no-painel`.

**No fim desta change:**

- `npx --no-install openspec archive seguranca-do-painel` na branch; o propósito da spec nova escrito; `openspec validate --all --strict`
  com código 0; as três conferências de antes do commit; commit, com o `.env.example` que o Gabriel adicionou; push.
- **Portão 2 local**, na ponte, com o sha e a suíte inteira na máquina; para. A `entrar-no-painel` só começa com a aprovação do gestor.

**No fim do grupo:**

- As tarefas 1.2 e 7.3; o CI do PR verde no topo; o Portão 2 do grupo; para. Com a aprovação do gestor, o Gabriel aprova o PR no GitHub
  (Q3 (a)), e vem o merge preso ao sha aprovado, a releitura do PR e o CI da `main` nos 4 jobs.
- **A `0018` em produção, pelo Gabriel, no mesmo dia do merge:** antes, ver se produção tem evento fora dos limites, que faria a `0018` não
  se aplicar; sessões fechadas; token do dia; contagem; `npm run banco:migrar -- --projeto producao`; `npm run banco:rls:producao`;
  `npm run banco:tipos:check`; contagem de novo, igual à primeira; token do dia apagado. O líder técnico registra as saídas. Sem isso no
  mesmo dia, as linhas da §6 que dependem de produção voltam aos riscos em aberto.

**Depois do merge do grupo:**

- No primeiro PR seguinte, registrar que o GitHub reconhece o `CODEOWNERS`, que só vale depois do merge: o PR tem de pedir a revisão do
  Gabriel como dono do código (guardião, achado 1).
- Registrar a execução da agenda da Vercel, se ficou "não verificada".
