# Tarefas · banco-sempre-acordado

14 tarefas. Supõem a opção recomendada da Q1 à Q4. Comandos em sintaxe de bash. Depois de **cada** passagem de subagente, o líder
técnico faz as leituras do `CLAUDE.md`, as do lado do GitHub e a conferência do ambiente.

**Em todas as tarefas:** a R1 idêntica com a R2 desligada; nenhuma escrita em produção, nenhuma conta, nenhum dado pessoal; nada
plantado entra em commit; nenhum valor de chave em arquivo versionado; o CI não é afrouxado. No máximo 2 rodadas por agente; a 3ª
vai ao gestor antes de rodar.

## 1. Registro

- [x] 1.1 **Líder técnico:** no `relatorio.md`, as decisões do Portão 1, literais e com a data, antes da primeira linha de código.
      Verificar: Q1 a Q4 com a resposta do gestor; `git diff main --stat -- src tests` sem saída nessa hora;
      `npm run formatar:check` com código 0.

## 2. Código

- [x] 2.1 **`dev-dados`:** as três regras na camada comum, o que se guarda e o registro (D1 a D3), com o README da pasta.
      **RP-12:** vistos vermelhos contra o código de hoje: 20 leituras juntas, 1 pedido; o cancelamento aos 5 s na atualização por
      trás; 0 pedidos nos 30 s depois da falha e 1 depois deles; a data do servidor andando para trás sem mudar a pausa; a 203
      servida e não guardada; a falha sem substituir a resposta boa. Verificar: `npm test` e `npm run verificar` com código 0; os
      testes da `esperaMaxima` e do `after` continuam passando; nenhum erro leva linhas ou mensagem do banco, por teste.
- [x] 2.2 **`dev-dados`:** os eventos numa leitura só (D4), e os comentários de `eventos/tipos.ts` e da rota da inicial. **RP-12:**
      vistos vermelhos: nenhuma data no pedido; a mesma resposta às 23h59 e às 00h01 de Brasília, com o evento do dia mudando de
      lista; dois eventos na mesma data, na ordem da diretoria, nas duas listas; o limite de 100 no pedido e o teto de 50 por lista.
      Verificar: `npm test` e `npm run verificar` com código 0; `git diff main --stat -- src/features/eventos/componentes` sem saída.
- [x] 2.3 **`dev-dados`:** as notícias numa leitura de 50 por lista (D5). **RP-12:** visto vermelho: a leitura de 3 e a de 50, juntas,
      fazem 1 pedido; as de categorias diferentes, um cada. Verificar: `npm test` e `npm run verificar` com código 0;
      `git diff main --stat -- src/features/noticias/componentes` sem saída.

## 3. Testes

- [ ] 3.1 **`qa-acessibilidade`:** o banco falso com a consulta sem data, o relógio de teste, os casos que mudam e a suíte de banco
      (D7). Verificar: `npx playwright test`, `npm run test:banco:local` e `npm run test:banco` com código 0;
      `git diff main -- src` sem nada do relógio de teste; no relatório, a lista dos 4 casos que saíram e dos 3 que entraram, e
      nenhuma outra conferência retirada (`git diff main -- tests`, lido pelo `revisor`).
- [ ] 3.2 **`qa-acessibilidade`:** 20 visitas juntas à inicial, com o banco em 3 s, em 503 e mudo; a pausa em `/`, `/noticias` e
      `/eventos`; e "Tentar de novo" dentro dela, que repete o aviso, e depois dela, que traz a lista. **RP-12:** visto vermelho sem
      o pedido único e sem a pausa, só na máquina. Verificar: `npx playwright test` com código 0; a saída imprime, por caso, os
      pedidos (no máximo 1 por lista) e o tempo, com a inicial em menos de 2,5 s; na pausa, 0 pedidos.
- [ ] 3.3 **`qa-acessibilidade`:** no site à parte (D7), com a resposta guardada: a virada do dia com o banco fora, em `/` e nas duas
      abas de `/eventos`; e a atualização por trás com o banco mudo. **RP-12:** visto vermelho com a data de volta ao pedido e sem o
      limite por trás, só na máquina. Verificar: `npx playwright test` com código 0; o evento do dia em "Próximos" às 23h59 e em
      "Anteriores" às 00h01 de Brasília, com 0 respostas novas do banco; o pedido por trás cancelado em até 5,5 s; na saída do site,
      0 ocorrências do texto do banco, do endereço e da chave, com o número de linhas lidas; a cópia do build apagada no fim.
- [ ] 3.4 **`qa-acessibilidade`:** a regra A, nos dois modos do `SITE_PUBLICADO`. Verificar: `npx playwright test` com código 0, com
      `páginas verificadas: 6 de 6` e 0 consultas com a R2 desligada; `git diff main --stat -- tests/e2e/retrato-da-r1` sem saída.

## 4. Agenda, medidas e documentos

- [ ] 4.1 **`qa-acessibilidade`, depois líder técnico:** o teste de barreira da agenda e, em seguida, o `vercel.json` (D6). **RP-12:** o
      teste visto vermelho sem o arquivo, com um endereço fora da lista e com duas visitas por dia. Verificar: `npm test` com código
      0, com `endereços da agenda: 3 de 3`; `git diff main -- .github/workflows` só com linha de comentário e o mesmo número de linhas.
- [ ] 4.2 **Líder técnico:** as medidas de `medidas/` repetidas com o código da change e o mesmo roteiro, com a saída em
      `medidas/depois.txt`, ao lado de `hoje.txt`. Verificar, na tabela do relatório: 20 visitas juntas com no máximo 2 pedidos nos 6
      casos; ocupado no máximo 5,5 s; a 2ª visita depois da falha com 0 pedidos; os eventos na virada do dia; 0 pedidos com a R2
      desligada. Número fora disso vai ao gestor, e não se ajusta o critério.
- [ ] 4.3 **Líder técnico:** `README.md`, `SEGURANCA.md` com versão nova, PLANO e o comentário do `banco-acordado.yml` (D8). Verificar:
      `grep -c -F 'A forma definitiva da rotina e o aviso na tela' README.md` dá 0 (hoje, 1); o README diz o que acontece aos 60 dias, quem recebe cada aviso e a
      R5; as linhas do inventário da §5 conferidas com `grep -n`; `npm run formatar:check` com código 0.

## 5. Conferência e prévia

- [ ] 5.1 **Líder técnico:** a conferência final. Verificar: `npm run verificar`, `npm test`, `npx playwright test`,
      `npm run test:banco`, `npm run test:banco:local`, `npm run banco:rls` e `npx --no-install openspec validate --all --strict` com
      código 0 e os contadores; axe 0; `npm run test:desempenho`, com a R2 desligada e com `R2_PUBLICADA=true`, sem nota abaixo da
      `main`.
- [ ] 5.2 **`revisor`, depois `guardiao-appsec`**, com o checklist inteiro; depois de correção, os dois de novo. Verificar: o veredito
      de cada um no relatório, com a contagem por severidade; nenhum BLOQUEADO aberto; o achado da §3 da R2 dito resolvido ou não.
- [ ] 5.3 **Líder técnico:** o PR; na prévia, com a R2 ligada, o P23 em `/`, `/noticias` e `/eventos`, com o tempo da primeira e da
      segunda visita; e a rotina do GitHub. Verificar: o CI do PR verde; as três páginas em 200 na prévia;
      `gh run list --workflow banco-acordado.yml` com a execução mais recente em `success`; no relatório, o que só se vê depois do
      merge e fica para a change seguinte.

## Workflow follow-up

- `npx --no-install openspec archive banco-sempre-acordado` na branch do PR; `openspec validate --all --strict` com código 0; as três
  conferências de antes do commit; commit; push; CI do PR verde no topo novo.
- Portão 2; para. Com a aprovação, o merge preso ao sha aprovado, na forma do acordo §3, a releitura do PR e o CI da `main` nos 4
  jobs. Sem contagem do banco: a change não cria conta nem grava dado pessoal.
- **Na change seguinte:** registrar a primeira execução da agenda da Vercel. Depois do lançamento da R2, a primeira que leu o banco.
