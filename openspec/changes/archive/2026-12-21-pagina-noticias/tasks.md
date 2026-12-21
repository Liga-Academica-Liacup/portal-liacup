# Tarefas · pagina-noticias

13 tarefas. Supõem a opção recomendada da Q1 à Q7. Comandos em sintaxe de bash. Depois de **cada** passagem de
subagente, o líder técnico faz as leituras do `CLAUDE.md`, as do lado do GitHub e a conferência do ambiente.

**Em todas as tarefas:** nenhuma conta, nenhum dado pessoal e nenhuma notícia em produção; nenhum comando mira produção
(a produção é só dos passos do Gabriel); `banco:semear` e `banco:migrar` só com `--projeto teste`; nada plantado entra em
commit; nenhum valor de chave ou token, nem o identificador do projeto de teste, em arquivo versionado. Se a página puder
aparecer em produção antes do lançamento da R2, a change para e vai ao gestor.

## 1. Registro e passos do Gabriel

- [x] 1.1 **Líder técnico:** no `relatorio.md`, literal e com a fonte, a entrega final da
      `leitura-de-noticias-e-eventos` (ponte, 20/12/2026 23:40), a conferência do gestor (ponte, 20/12/2026 23:55), a
      decisão do Gabriel sobre a chave (20/12/2026 23:52) e as decisões deste Portão 1; e a linha da chave secreta de
      produção na §6 do `SEGURANCA.md`, com a decisão literal e a fonte. Verificar: `grep -c -F` de `18fd344`,
      `bd60746`, `50713569788` e `pode ser o momento 2` no relatório dá pelo menos 1 cada;
      `grep -c -F 'pode ser o momento 2' docs/SEGURANCA.md` dá pelo menos 1, na linha da chave; `npm run formatar:check` com código 0.
- [x] 1.2 **Líder técnico:** os passos 1 e 2 do Gabriel (design, "Passos do Gabriel") à ponte, conferidos pelo gestor, e
      a resposta do passo 1 registrada antes da 2.1. Verificar: a resposta do Gabriel literal no relatório, com a data; se
      ela contradisser a Q2 aprovada, a change para e vai ao gestor.

## 2. Banco

- [x] 2.1 **`dev-dados`:** a migração `0017`, a concessão, o verificador, os dados de exemplo e os tipos (D3). **RP-12:**
      as células novas (leitura das duas colunas, recusa de escrita pela chave publicável, valor fora dos dois códigos
      recusado) vistas vermelhas antes da migração. Verificar: `npm run test:banco:local` com código 0 e o número de
      células; `ls supabase/migrations | wc -l` dá 17; `git diff main -- src/lib/supabase/tipos.ts` só com as duas
      colunas; `npm test` com código 0.
- [x] 2.2 **Líder técnico, só no projeto de teste:** a suíte antes da migração (vermelha nas células novas), a migração,
      os dados de exemplo duas vezes e a suíte de novo. Verificar: `npm run test:banco` vermelho e depois verde, com os
      contadores das duas execuções no relatório; `npm run banco:rls` com código 0 e VERIFICADO; a mesma soma de linhas
      depois de cada carga.

## 3. Leitura, interruptor e página

- [x] 3.1 **`dev-frontend`:** a leitura com categoria e fonte e o filtro opcional (D4), e as duas mensagens do item 8
      (D12). **RP-12:** os casos novos vistos vermelhos contra a leitura de hoje. Verificar: `npm test` com código 0 e o
      número de casos; `git grep -n -F '.env.local' -- src/lib/supabase` sem saída; `npm run verificar` com código 0.
- [x] 3.2 **`dev-frontend`:** o interruptor da R2 (D1), a marca na lista única, a função das páginas no ar lida por menu,
      rodapé, metadados e mapa do site, e o README (D10). **RP-12:** a tabela do interruptor com a R2, vista vermelha
      contra o interruptor de hoje. Verificar: `npm test` com código 0; `grep -c 'R2' README.md` sobe;
      `npm run verificar` com código 0.
- [x] 3.3 **`qa-acessibilidade`:** o teste da regra A (D2), com a R2 desligada, nos dois modos do `SITE_PUBLICADO`,
      com o retrato das seis páginas gravado antes da 3.2, com o código ainda igual ao da `main` (o líder técnico chama o
      `qa-acessibilidade` para gravá-lo antes de chamar o `dev-frontend` na 3.2). **RP-12:** visto vermelho com a trava do D1 removida
      só na máquina, nomeando `/noticias` no menu e no mapa. Verificar: `npx playwright test` com código 0, com
      `rotas verificadas: 6` e `páginas verificadas: 6 de 6` nos dois modos; a saída vermelha no relatório;
      `git status --porcelain -- src` sem a trava removida.
- [x] 3.4 **`dev-frontend`:** a página `/noticias` (D5 a D9), com os textos aprovados na Q4. **RP-12:** os testes de
      unidade dos componentes nos três estados, vistos vermelhos com os componentes ausentes. Verificar: `npm test` e
      `npm run verificar` com código 0; nenhum componente novo com mais de 150 linhas (`wc -l`); nenhum valor de cor,
      espaço ou tipografia fora de token (`npm run verificar` inclui a verificação de tokens).
- [x] 3.5 **`qa-acessibilidade`:** o e2e de `/noticias` com a R2 ligada, nas 7 larguras, e a medição de desempenho
      (D11). **RP-12:** visto vermelho com a página ausente. Verificar: `npx playwright test` com código 0, com
      `páginas verificadas: 7 de 7`, axe 0, 0 larguras com rolagem horizontal, 0 alvos abaixo de 44 px, o link com
      `rel="noopener noreferrer"` e outra aba; a medição com `/noticias` ≥ 90 em desempenho, ≥ 95 em acessibilidade e
      ≥ 95 em SEO, os números no relatório.
- [x] 3.6 **`guardiao-visual`:** `/noticias` com a R2 ligada (banco local com exemplos) ao lado do print do protótipo, em
      390 e 1280 px; e as seis páginas da R1 com a R2 desligada ao lado dos prints da `main`. Verificar: os lados a lado
      em `openspec/changes/pagina-noticias/prints/`; cada diferença classificada no relatório; nenhuma diferença nas
      seis páginas da R1.

## 4. Documentos, conferência e prévia

- [x] 4.1 **Líder técnico:** `SEGURANCA.md` §3 R2, com versão nova, e o PLANO (D13). Verificar:
      `grep -c -F 'pagina-noticias' docs/SEGURANCA.md` dá pelo menos 1 na §3; a linha da `pagina-noticias` no PLANO com as
      pendências da Q3 e da Q4; `npm run formatar:check` com código 0.
- [x] 4.2 **Líder técnico, depois `revisor` e `guardiao-appsec`**, nessa ordem; o guardião com o checklist inteiro;
      depois de correção, os dois de novo, só sobre o diff da rodada; a 3ª rodada de qualquer agente vai ao gestor antes
      de rodar. Verificar: `npm run verificar`, `npm test`, `npx playwright test`, `npm run test:banco`,
      `npm run test:banco:local`, `npm run banco:rls` e `npx --no-install openspec validate --all --strict` com código 0
      e os contadores; o veredito de cada agente no relatório; nenhum BLOQUEADO aberto.
- [x] 4.3 **Líder técnico:** o PR aberto antes do archive; na prévia da branch, o P23 em `/noticias` com a R2 ligada, o
      cabeçalho de não indexar e o cache (com a Q2 (a): uma notícia de conferência criada e apagada no projeto de teste
      pela suíte de banco, vista na prévia só depois de até 5 minutos). Verificar: o CI do PR verde, com o tempo do job
      `Verificacoes` comparado com o da `main`; o P23 registrado e commitado; a medida do cache no relatório, ou "não
      medido na Vercel", com o motivo, se a Q2 for (b).

## Workflow follow-up

- `npx --no-install openspec archive pagina-noticias` na branch do PR; `openspec validate --all --strict` com código 0;
  as três conferências de antes do commit; commit; push; CI do PR verde no topo novo.
- Portão 2; para. Com a aprovação e a liberação do gestor, os passos 3 a 5 do Gabriel (Q7 (a)), nenhum agente
  trabalhando enquanto isso. Depois, o merge preso ao sha aprovado, a releitura do PR e o CI da `main` nos 4 jobs, com o
  `Tipos do banco` verde. Sem contagem do líder técnico: a change não cria conta nem grava dado pessoal em produção.
- Na próxima atualização da homologação pedida pelo gestor: `/noticias` responde 404 nela, antes de o gestor falar com a
  liga.
