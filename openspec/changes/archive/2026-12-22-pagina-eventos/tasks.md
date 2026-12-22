# Tarefas · pagina-eventos

14 tarefas. Supõem a opção recomendada da Q1 à Q5. Comandos em sintaxe de bash. Depois de **cada** passagem de subagente, o
líder técnico faz as leituras do `CLAUDE.md`, as do lado do GitHub e a conferência do ambiente.

**Em todas as tarefas:** a R1 idêntica com a R2 desligada; nenhuma escrita em produção, nenhuma conta, nenhum dado pessoal,
nenhum evento real; `banco:semear` só com `--projeto teste`; nada plantado entra em commit; nenhum valor de chave ou token
em arquivo versionado. No máximo 2 rodadas por agente; a 3ª vai ao gestor antes de rodar.

## 1. Registro

- [x] 1.1 **Líder técnico:** no `relatorio.md`, literal e com a fonte, a entrega final da `pagina-noticias` (ponte,
      21/12/2026 20:12), a conferência do gestor (ponte, 20:20), os passos 3 a 5 do Gabriel (seção 3 da entrega e o arquivo
      de saídas) e as decisões deste Portão 1. Verificar: `grep -c -F` de `2664489`, `e692af6`, `50918562467` e
      `2026-12-21-1945-pagina-noticias-saidas-do-gabriel.txt` no relatório dá pelo menos 1 cada; `npm run formatar:check`
      com código 0.

## 2. Dados de exemplo

- [x] 2.1 **`dev-dados`:** o evento 401 (próximo) ganha um link de inscrição em `exemplo.invalid`; o 402 (anterior) fica sem.
      As datas continuam relativas à carga. Verificar: `git diff main --stat -- supabase` só com o
      `dados-de-exemplo.sql`; `npm test` e `npm run test:banco:local` com código 0.
- [x] 2.2 **Líder técnico, só no projeto de teste:** `npm run banco:semear -- --projeto teste`, duas vezes. Verificar: código
      0 e a mesma soma de linhas nas duas; `npm run test:banco` e `npm run banco:rls` com código 0.

## 3. Página, pendências e testes

- [x] 3.1 **`dev-frontend`:** as regras de data, hora, ano e aba (D3, D2), os textos (Q3), o cartão (D4), as abas e os
      estados (D5). **RP-12:** os testes de unidade vistos vermelhos com as funções e os componentes ausentes, inclusive a
      hora às 00h00, o ano diferente, um fuso de servidor que não é o de Brasília e o anterior com link gravado.
      Verificar: `npm test` e `npm run verificar` com código 0; nenhum componente com mais de 150 linhas (`wc -l`).
- [x] 3.2 **`dev-frontend`:** a rota `/eventos` (D1), a entrada na lista única com a marca "R2" e a descrição da Q2 (D10), a
      segunda trava nas duas páginas (D7) e o README. **RP-12:** o teste da segunda trava visto vermelho contra a página de
      Notícias de hoje. Verificar: `npm test` e `npm run verificar` com código 0; o teste diz que a leitura não foi chamada
      nas duas páginas; `grep -c -F '/eventos' README.md` dá pelo menos 1.
- [x] 3.3 **`dev-frontend`:** o sinal na troca de aba e de filtro, nas duas páginas (D6), e os comentários do `tokens.css` e
      do `CarregandoNoticias` (D9, D11). **RP-12:** o teste de unidade do sinal visto vermelho sem ele. Verificar: `npm test`
      e `npm run verificar` com código 0; `git diff main -- src/estilos/tokens.css` sem valor de token existente mudado;
      `git grep -n -E '<Suspense|loading.tsx' -- src/app src/features` só com comentário.
- [x] 3.4 **`qa-acessibilidade`:** o banco falso com eventos de data relativa (D8) e o e2e de `/eventos` com a R2 ligada nas
      7 larguras: axe, rolagem, alvos, pedidos externos, abas pelo teclado, cartão no mouse, no foco e parado, movimento
      reduzido, e o sinal na troca nas duas páginas. **RP-12:** visto vermelho com a página ausente e com o sinal
      removido, só na máquina. Verificar: `npx playwright test` com código 0, com `páginas verificadas: 8 de 8`, axe 0, 0
      larguras com rolagem e 0 alvos abaixo de 44 px.
- [x] 3.5 **`qa-acessibilidade`:** os três estados de `/eventos`, a página sem JavaScript e o evento do dia nos dois lados da
      meia-noite (hoje às 00h00 em próximos, ontem às 22h00 em anteriores). **RP-12:** visto vermelho com a fronteira do dia
      trocada para o horário universal, só na máquina. Verificar: `npx playwright test` com código 0, com
      `larguras verificadas: 7 de 7` em cada estado; os testes de unidade e de banco da fronteira continuam verdes e são
      citados pelo nome no relatório.
- [x] 3.6 **`qa-acessibilidade`:** a regra A com `/eventos`, `/eventos/x` e `/eventos.rsc`, nos dois modos do
      `SITE_PUBLICADO`, sem regravar o retrato. **RP-12:** visto vermelho sem a marca "R2" da entrada, só na máquina,
      nomeando `/eventos`. Verificar: `npx playwright test` com código 0, com `páginas verificadas: 6 de 6` nos dois modos;
      `git diff main --stat -- tests/e2e/retrato-da-r1` sem saída.
- [x] 3.7 **`qa-acessibilidade`:** os três e2e mais fortes, em `/noticias` e `/eventos` (D8). **RP-12:** cada um visto
      vermelho com a violação que ele procura: o modo lento trocado pelo normal; o "Tentar de novo" sem recarregar; o texto
      do banco plantado na página. Verificar: `npx playwright test` com código 0; a saída imprime o tempo e as consultas do
      banco lento, as consultas antes e depois do "Tentar de novo" e o status de cada caso sem JavaScript.
- [x] 3.8 **`guardiao-visual`:** `/eventos` com a R2 ligada ao lado do print do protótipo, em 390 e 1280 px; e os prints das
      duas abas, dos três estados, do sinal de troca e do cartão (parado, mouse, foco, sem link). Verificar: os arquivos em
      `openspec/changes/pagina-eventos/prints/`; cada diferença classificada no relatório, incluindo as da Q1, o ano, as abas
      e a linha da Q5.

## 4. Documentos, conferência e prévia

- [x] 4.1 **Líder técnico:** `SEGURANCA.md` (§3, §5 e §7), com versão nova, e o PLANO (D11). Verificar:
      `grep -c -F 'escrever-no-banco.test.mjs:217' docs/SEGURANCA.md` dá 0; as linhas do inventário conferidas com
      `grep -n` nos dois arquivos de teste; `grep -c -F 'rodadas 5 e 6' docs/SEGURANCA.md` dá pelo menos 1; o total da §7
      igual ao anterior (200) mais os PNG da change; `npm run formatar:check` com código 0.
- [x] 4.2 **Líder técnico, depois `revisor` e `guardiao-appsec`**, nessa ordem; o guardião com o checklist inteiro; depois
      de correção, os dois de novo, só sobre o diff da rodada. Verificar: `npm run verificar`, `npm test`,
      `npx playwright test`, `npm run test:banco`, `npm run test:banco:local`, `npm run banco:rls` e
      `npx --no-install openspec validate --all --strict` com código 0 e os contadores;
      `R2_PUBLICADA=true npm run test:desempenho` com `/eventos` ≥ 90 em desempenho e 100 em acessibilidade e em SEO; o
      veredito de cada agente no relatório; nenhum BLOQUEADO aberto.
- [ ] 4.3 **Líder técnico:** o PR aberto antes do archive; na prévia da branch, com a R2 ligada, o P23 em `/eventos`, nas
      duas abas, e em `/noticias`, o cabeçalho de não indexar e a página sem JavaScript. Verificar: o CI do PR verde, com o
      tempo do job `Verificacoes` comparado com o da `main`; o P23 registrado e commitado.

## Workflow follow-up

- `npx --no-install openspec archive pagina-eventos` na branch do PR; `openspec validate --all --strict` com código 0; as
  três conferências de antes do commit; commit; push; CI do PR verde no topo novo.
- Portão 2; para. Com a aprovação, o merge preso ao sha aprovado, a releitura do PR e o CI da `main` nos 4 jobs. Sem
  contagem do banco: a change não cria conta nem grava dado pessoal em produção.
- Na próxima atualização da homologação pedida pelo gestor: `/eventos` e `/noticias` respondem 404 nela.
