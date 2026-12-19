# Tarefas · banco-acordado-e-tipos

9 tarefas, uma de folga: o briefing limita a 10. Seguem as decisões do Gabriel no Portão 1,
14/12/2026: Q1 (a), Q2 (a), Q3 (a), Q4 (a), Q5 (a) e Q6 (a).

Comandos em sintaxe de bash (Git Bash). Escopos no `design.md`, D1; os nomes de arquivo são os
sugeridos nas "Questões em aberto" dele. Antes de qualquer `npm`, `test -e .npmrc` dá 1 e
`npm config get registry` devolve `https://registry.npmjs.org/`. Depois de **cada** passagem de
subagente, o líder técnico faz as leituras do `CLAUDE.md` e roda
`node scripts/conferir-ambiente-local.mjs --change banco-acordado-e-tipos`.

**Nenhum valor de chave ou de token entra em arquivo, em relatório nem em comando registrado.**
Chave falsa de teste é montada por concatenação.

## 1. Os tipos regerados

- [x] 1.1 **dev-frontend:** regerar os tipos por `npm run banco:tipos`, nunca à mão (D2).
      Verificar, com cada saída no relatório:
      - antes de regerar, o conteúdo de `supabase/.temp/project-ref` é o identificador da
        `NEXT_PUBLIC_SUPABASE_URL`; se não for, para;
      - `git diff --numstat main -- src/lib/supabase/tipos.ts` dá `14` e `1`;
      - as 15 linhas de `git diff -U0 main -- src/lib/supabase/tipos.ts`, agrupadas pelo conteúdo:
        13 `ComputedFields: never`, 1 `PostgrestVersion` nova (o número do dia) e 1
        `PostgrestVersion: "14.15"` retirada;
      - **regra de parada:** qualquer outra linha, ou outra contagem, para a change antes da 2.1, e
        o líder técnico leva as linhas literais ao Gabriel como Qn;
      - `npm run banco:tipos:check` com VERIFICADO e o número de linhas; `npm run verificar:tipos`
        com código 0.

## 2. A conferência dos tipos

- [x] 2.1 **dev-frontend:** a causa da falha e a comparação por conteúdo, com as funções puras num
      módulo ao lado do script (D3, D4). **Dado de entrada:** o texto da Q4 (a), colado pelo
      Gabriel e registrado mascarado no relatório pelo líder técnico, antes da passagem.
      Verificar:
      - antes de escrever o reconhecimento, as mensagens reais da ferramenta com acesso recusado e
        com falha de rede, capturadas na máquina e registradas mascaradas no relatório; a que não
        puder ser capturada fica declarada, e a causa dela se reconhece só pelo que a documentação
        da ferramenta disser, com a fonte;
      - `npm run banco:tipos:check` com código 0, VERIFICADO, e o mesmo número de linhas da 1.1;
      - a saída do não verificado traz `causa:` e `linhas comparadas: 0`, e a do divergente traz as
        duas contagens, conferidas na 2.2;
      - `git diff --exit-code main -- package.json package-lock.json` com código 0;
      - `npm run lint` e `npm run formatar:check` com código 0;
      - no relatório, o `arquivo:linha` novo da leitura da variável e do processo filho, para a
        2.3.
- [x] 2.2 **qa-acessibilidade:** os testes das funções, em `tests/barreiras/`, e as falhas vistas
      de verdade (D3, D4). Verificar:
      - `npm test` com código 0, imprimindo `casos da conferência dos tipos: N`. Os casos: as
        quatro causas, cada uma com resposta simulada (a do projeto pausado, com o texto da Q4
        (a)); a causa não reconhecida sem a palavra autenticação; a mensagem literal e mascarada;
        uma linha no meio de 700 (1 só no banco, 0 só no versionado); o caso medido em 14/12 (14 e
        1); uma linha de coluna; só o fim de linha; e o regerado vazio;
      - **RP-12 de verdade, na máquina,** já com o script novo, com a saída literal e mascarada no
        relatório: acesso recusado e falha de rede, cada um com NAO VERIFICADO, a causa certa e
        código 1. O que não puder ser visto de verdade fica declarado "só com resposta simulada";
      - **RP-12 da comparação:** com uma linha plantada no arquivo de tipos, DIVERGENTE, com 1
        linha só no versionado e 0 só no banco; restaurado, `sha256sum -c` com OK e VERIFICADO;
      - `git status --porcelain` igual antes e depois das demonstrações.
- [x] 2.3 **Líder técnico:** a documentação da conferência (D8). Verificar:
      - o README, em "O banco de dados", diz as causas e o passo manual quando o `Tipos do banco`
        fica vermelho por mudança do gerador; `npm run formatar:check` com código 0;
      - na §5 do `SEGURANCA.md`, cada `arquivo:linha` do script dos tipos confere com o arquivo, e
        o teste novo entra na lista se rodar processo; a lista conferida vai ao relatório;
      - `git diff --word-diff main -- docs/SEGURANCA.md` mostra mudança só no inventário da §5.

## 3. A rotina que mantém o banco acordado

- [x] 3.1 **dev-frontend:** o script da rotina, com o módulo de funções, e o arquivo de fluxo novo
      (D5, D6). Verificar:
      - `npm run verificar:acoes` com código 0, 2 arquivos de fluxo lidos, 2 referências a mais que
        na `main` e nenhuma fora da regra; as duas linhas `uses:` do arquivo novo são iguais, letra
        por letra, a linhas do `ci.yml`;
      - lido em `.github/workflows/banco-acordado.yml`, fora das linhas de comentário, com cada
        contagem no relatório: `permissions:` 1 vez, com `contents: read`;
        `persist-credentials: false` tantas vezes quantas `actions/checkout@`; `secrets.` 1 vez e
        `environment:` 1 vez; `workflow_dispatch` 1 vez; e 0 vez `pull_request`, `push:`,
        `continue-on-error` e `cache:`; nenhuma linha `run:` chama `npm` nem `npx`;
      - a agenda é diária, num minuto diferente de 0;
      - no relatório, a lista de passos do job: antes do passo da chave, só baixar o código e
        preparar o Node;
      - `git diff --exit-code main -- .github/workflows/ci.yml package.json package-lock.json` com
        código 0; `npm run lint` e `npm run formatar:check` com código 0.
- [x] 3.2 **qa-acessibilidade:** os testes da rotina, em `tests/barreiras/`, e a rotina vista
      rodando uma vez (D5). Verificar:
      - `npm test` com código 0, imprimindo `casos da rotina do banco: N`. Os casos, cada falha com
        resposta simulada: chave recusada; falha de rede; tempo esgotado; resposta inesperada
        (outro código, e 200 sem lista); uma de três leituras falha; sem a chave, sem o endereço e
        endereço fora do formato, com não executada e nenhum pedido feito; lista vazia como
        sucesso; os três códigos de saída diferentes; todo pedido é `GET`, de uma coluna e uma
        linha; e nenhuma saída traz a chave falsa nem o corpo da resposta;
      - **a rotina vista rodando uma vez, na máquina:** `node scripts/manter-banco-acordado.mjs`,
        com a chave do `.env` local, código 0, e a saída literal no relatório, com
        `leituras: 3 · com sucesso: 3`; a saída não traz nenhum trecho no formato da chave;
      - `node scripts/buscar-segredo-antes-do-envio.mjs` com código 0.
- [x] 3.3 **Líder técnico:** a documentação da rotina (D7, D8, Q6 (a)). Verificar:
      - `grep -c 'F25' README.md` cai de 2 para 1 (fica a da purga, fora de escopo);
      - o README nomeia os três ambientes no passo 5, e
        `grep -c 'chave-publica-da-main' README.md .github/workflows/banco-acordado.yml` dá pelo
        menos 1 em cada; "Quando o site fica esquisito num domingo" traz os passos 3, 6 e 8 do
        Plano de implantação, que a visita ao painel conta como atividade, o limite dos 60 dias, a
        preferência de notificação e a frase de que não foi medido que a leitura evita a pausa;
      - `grep -c '^\*\*Versão 3.8' docs/SEGURANCA.md` dá 1, e
        `grep -c 'banco-acordado-e-tipos' docs/SEGURANCA.md` dá pelo menos 2 (cabeçalho e §3);
      - `git diff --word-diff main -- docs/SEGURANCA.md` mostra mudança só no cabeçalho, na §3 e na
        §5; nenhuma linha da §4, da §6 nem da §7;
      - `grep -c 'banco-acordado-e-tipos' docs/PLANO-DE-DESENVOLVIMENTO.md` dá pelo menos 1, e
        `git diff --word-diff main -- docs/PLANO-DE-DESENVOLVIMENTO.md` mostra mudança só na tabela
        da R1 e na linha `banco-sempre-acordado` da R2;
      - `npm run formatar:check` com código 0.

## 4. Conferência final

- [x] 4.1 **qa-acessibilidade:** as suítes inteiras. Verificar: `npm test` e `npx playwright test`
      com código 0, com o número de testes de cada uma no relatório, `Violacoes de
      acessibilidade: 0` e nenhuma rolagem horizontal.
- [x] 4.2 **Líder técnico:** as verificações do briefing e as provas de que nada fora do escopo
      mudou. Verificar, com o código e os contadores no relatório:
      - `npm run verificar` e `openspec validate --all --strict` com código 0;
      - **nenhuma tela muda:** `git diff --exit-code main -- src
        ':(exclude)src/lib/supabase/tipos.ts' public tests/e2e playwright.config.ts next.config.ts
        package.json package-lock.json .github/workflows/ci.yml .claude CLAUDE.md
        openspec/config.yaml openspec/specs` com código 0;
      - `git status --porcelain` só mostra arquivos do D1;
      - o registro da pausa está no relatório: `grep -c 'sim, estao desligados'` no `relatorio.md`
        dá 1;
      - `git diff -G 'process\.env|NEXT_PUBLIC_' --name-only main` e, nos não rastreados,
        `git grep -c --untracked`, com a saída para o guardião;
      - `node scripts/buscar-segredo-antes-do-envio.mjs` com código 0;
      - a entrega do Portão 2 traz os passos do Gabriel do Plano de implantação, na ordem, com o
        passo 3 antes do merge.

## Workflow follow-up

- `revisor` sobre o diff e `guardiao-appsec` pelo checklist inteiro (D10). O líder técnico manda ao
  guardião a lista do diff e a classificação: passo 1. Nenhum BLOQUEADO aberto; depois de toda
  correção, os dois de novo, cada um numa invocação nova; `git status` igual antes e depois de cada
  passagem dos dois.
- `openspec validate banco-acordado-e-tipos --strict` com código 0.
- `openspec archive banco-acordado-e-tipos` antes do PR, e `openspec validate --all --strict`: na
  `camada-de-dados`, 5 requisitos novos; na `fundacao-e-ci`, 2 modificados.
- Entrega ao Gabriel no modelo do `CLAUDE.md`. Na seção 6, a conferência do ambiente e a busca de
  segredo; logo depois, em bloco próprio, a busca do link compartilhável da Vercel,
  `git grep -c -a --untracked -e '_vercel_share=[A-Za-z0-9_-]' -- .`, que precisa dar código 1 e
  saída vazia (ajuste 2 do Portão 1, 14/12/2026); e só então `git add`, `git commit -F` e
  `git push`. Antes do merge, o Gabriel faz o passo 3 do Plano de implantação.
- No PR: `Verificacoes` verde, os três jobs do push pulados, e o fluxo novo fora da execução.
- Depois do merge, registrado na primeira tarefa da change que vier logo depois desta, seja qual
  for (a próxima provável é a `ajustes-da-homologacao`), como na Q9 (a) da
  `completar-ci-do-novo-fluxo` (ajuste 1 do Portão 1, 14/12/2026):
  - o CI da `main` verde nos quatro jobs, inclusive o `Tipos do banco`, confirmado pelo Gabriel na
    aba Actions;
  - o fluxo novo acionado pelo botão, verde, com a linha `leituras: 3 · com sucesso: 3`;
  - a primeira execução agendada, que confirma ou desmente a inferência da regra do ambiente;
  - a confirmação escrita do Gabriel: três ambientes, um segredo em cada, a regra só `main` nos
    três, nenhum segredo no repositório nem na organização;
  - o aviso de falha chegando à conta de quem recebe;
  - o caso de teste que falta, o da retirada dos caracteres de controle da mensagem da ferramenta
    (`scripts/verificar-tipos-do-banco/funcoes.mjs`), visto falhando sem a retirada e de volta ao
    verde (Q9 (a) do Gabriel, Portão 2, 15/12/2026).

  Vermelho em qualquer um: correção imediata, antes de qualquer outra change.
