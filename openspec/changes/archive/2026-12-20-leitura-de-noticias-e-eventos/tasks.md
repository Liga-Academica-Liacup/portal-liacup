# Tarefas · leitura-de-noticias-e-eventos

12 tarefas. Supõem a opção recomendada da Q1 à Q6. Comandos em sintaxe de bash. Depois de **cada** passagem de subagente,
o líder técnico faz as leituras do `CLAUDE.md`, as do lado do GitHub e a conferência do ambiente.

**Em todas as tarefas:** nenhuma escrita em produção, nenhuma conta e nenhum dado pessoal; nenhuma página nem rota passa a
ler o banco; nenhuma migração nova; `banco:semear` só com `--projeto teste`; nada plantado entra em commit; nenhum valor de
chave ou token, nem o identificador do projeto de teste, em arquivo versionado. Se algo pedir produção, a change para e vai
ao gestor.

## 1. Registro e heranças da -3

- [x] 1.1 **Líder técnico:** no `relatorio.md`, literal e com a fonte, a entrega final da `papeis-da-diretoria-no-banco-3`
      (ponte, 20/12/2026 20:25), a conferência do gestor (ponte, 20/12/2026 21:35), a Q7 (b) e a Q8 (a) da -3 (ponte,
      20/12/2026 20:05) e as decisões deste Portão 1. Verificar: `grep -c -F` de `8aacc50`, `acbac07`, `50692270664`,
      `Q7: (b)` e `Q8: (a)` no relatório dá pelo menos 1 cada.
- [x] 1.2 **Líder técnico:** o passo do Gabriel da Q7 (b) da -3, pela Q5 (a), antes da tarefa 2.1, e a linha no PLANO.
      Verificar: `git diff --cached --name-only` dá só `.env.example`; `git diff --cached -- .env.example` igual ao texto
      conferido pelo gestor em `copiar/` (o da Q6 (a), se for a escolhida); `grep -c -F 'Copie este arquivo para \`.env\`'
      .env.example` dá 1; a linha da Q7 (b) no PLANO.
- [x] 1.3 **Líder técnico:** as duas ressalvas da Q8 (a) da -3 no `SEGURANCA.md` (design, D9). Verificar: o
      `chave-no-pacote.test.mjs:64` fora da lista "sem `env:` explícito" e dentro da lista com `env:` (as duas linhas
      citadas no relatório); `grep -c -F 'new Function' docs/SEGURANCA.md` dá pelo menos 1 na linha do LB-11;
      `npm run formatar:check` com código 0.

## 2. Dados de exemplo e a suíte de banco, antes da camada

- [x] 2.1 **`dev-dados`:** `supabase/seed.sql` passa a `supabase/dados-de-exemplo.sql`, com os eventos de exemplo em data
      relativa à carga e com fuso, e todas as referências trocadas (D7, Q3 (a)). **RP-12:** o teste dos dados iniciais,
      apontado para o nome novo, visto vermelho antes de o arquivo existir; e um caso novo que exige o evento futuro depois
      do dia da carga, vermelho contra a data fixa de hoje. Verificar: `npm test` com código 0;
      `git grep -n -F 'seed.sql' -- scripts tests .github supabase/config.toml` sem saída (o
      `supabase/verificacoes/retirar-exemplos-antigos-do-teste.sql` cita o nome antigo como história, e fica); `npm run test:banco:local` com código 0, com
      a mesma soma de linhas nas duas cargas; `npm run banco:semear -- --projeto teste` com código 0; os caminhos novo e
      antigo registrados pelo líder técnico com `git add` de cada um.
- [x] 2.2 **`dev-dados`:** a suíte de leitura em `tests/banco/`, escrita antes da camada (D6). Ela cobre rascunho e
      arquivada fora, ordem, limite e colunas das notícias; os casos da virada e a ordem dos eventos; e o banco fora, com
      endereço numa porta fechada. As linhas da suíte são criadas e apagadas por ela, no ano distante. **RP-12:** vista
      vermelha contra a camada de hoje. Verificar: `npm run test:banco:local` e `npm run test:banco` com código diferente
      de 0, e o número de casos vermelhos de cada um no relatório; nenhuma linha da suíte sobrando no teste depois da
      execução (contagem no relatório).

## 3. A camada

- [x] 3.1 **`dev-frontend`:** o resultado da leitura, o tempo limite e o endereço seguro comuns (D1, D5), e as notícias
      reescritas (D2, D3), com a leitura das arquivadas fora. **RP-12:** em `dados.test.ts`, vistos vermelhos contra a
      leitura de hoje: limite, desempate por `ordem`, coluna a mais que não sai, as quatro formas de `indisponivel`, o
      vazio diferente do `indisponivel`, nenhum texto do banco no resultado, nenhuma exceção e o cliente de serviço nunca
      chamado. Verificar: `npm test` com código 0 e o número de casos; `git grep -n listarNoticiasArquivadas -- src` sem
      saída; `npm run verificar` com código 0.
- [x] 3.2 **`dev-frontend`:** `inicioDoDiaEmBrasilia` em `src/features/eventos/regras.ts` (D4, Q2 (a)). **RP-12:** os casos
      da virada, vermelhos com o módulo ausente; e, só na máquina, uma versão que usa o dia UTC, vermelha no caso das 22h de
      Brasília. Verificar: `npm test` com código 0; a saída da versão errada no relatório; `git status --porcelain` sem a
      versão errada.
- [x] 3.3 **`dev-frontend`:** `listarProximosEventos` e `listarEventosAnteriores` (D4). **RP-12:** em `dados.test.ts` dos
      eventos, os mesmos casos de 3.1 mais a fronteira e a ordem de cada lista, vistos vermelhos com o módulo ausente.
      Verificar: `npm test` com código 0 e o número de casos; `npm run verificar` com código 0;
      `git grep -n -e 'features/noticias' -- src/features/eventos` sem saída.
- [x] 3.4 **Líder técnico:** a suíte da 2.2, agora verde, no banco local e no projeto de teste. Verificar:
      `npm run test:banco:local` e `npm run test:banco` com código 0, cada um com o número de casos e de células; os casos
      que estavam vermelhos na 2.2, agora verdes, um a um no relatório; nenhuma linha da suíte sobrando. Nenhum comando mira
      produção.

## 4. Produção nunca lê exemplo

- [x] 4.1 **`dev-frontend`:** o teste de `tests/barreiras/` que prova que produção nunca lê dado de exemplo (D8, Q4 (a)).
      **RP-12:** vermelho com a árvore falsa (três violações) e, só na máquina, com o import plantado em
      `src/features/noticias/dados.ts`, nomeando os dois arquivos; verde sem ele. Verificar: `npm test` com código 0; as
      duas saídas no relatório, com os contadores de arquivos, migrações e citações; `git status --porcelain -- src` sem o
      import plantado.

## 5. Textos

- [x] 5.1 **Líder técnico:** `SEGURANCA.md` §3 R2 (D9), versão nova; `src/lib/supabase/README.md`; `README.md` e
      `supabase/README.md` com o nome do arquivo de exemplo; o PLANO com a categoria como pendência da `pagina-noticias`.
      Verificar: `grep -c -F 'Ainda vazio' src/lib/supabase/README.md` dá 0;
      `grep -c -F 'leitura-de-noticias-e-eventos' docs/SEGURANCA.md` dá pelo menos 1 na §3; `grep -c -F 'seed.sql'
      README.md supabase/README.md` dá 0; `npm run formatar:check` com código 0.

## 6. Conferência

- [x] 6.1 **Líder técnico, depois `revisor` e `guardiao-appsec`**, nessa ordem; o guardião com a lista da "Conferência
      proporcional" da §5 pelo diff; depois de correção, os dois de novo, só sobre o diff da rodada; a 3ª rodada de
      qualquer agente vai ao gestor antes de rodar. Verificar: `npm run verificar`, `npm test`, `npx playwright test`,
      `npm run test:banco`, `npm run test:banco:local`, `npm run banco:rls` e
      `npx --no-install openspec validate --all --strict`, com código 0 e os contadores;
      `git diff --exit-code main -- src/app public src/lib/supabase/tipos.ts` com código 0; `ls supabase/migrations | wc -l`
      dá 16; o veredito de cada agente no relatório; nenhum BLOQUEADO aberto.

## Workflow follow-up

- O PR aberto antes do archive, para o CI do PR rodar a suíte nova no banco local.
- `npx --no-install openspec archive leitura-de-noticias-e-eventos` na branch do PR; `openspec validate --all --strict` com
  código 0; as três conferências de antes do commit; commit; push; CI do PR verde no topo novo.
- Portão 2; para. Com a aprovação, o merge preso ao sha aprovado, a releitura do PR e o CI da `main` nos 4 jobs. Sem
  contagem do banco: a change não cria conta nem grava dado pessoal em produção.
