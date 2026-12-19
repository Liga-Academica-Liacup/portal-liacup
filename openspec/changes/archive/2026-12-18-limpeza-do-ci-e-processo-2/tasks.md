# Tarefas · limpeza-do-ci-e-processo-2

15 tarefas, no limite da dieta. Se entrar mais uma, a 2.3 sai para a `lancamento-r1`. Seguem as
recomendações de Q1 a Q6. Comandos em sintaxe de bash. Depois de **cada** passagem de subagente, o
líder técnico faz as leituras do `CLAUDE.md`, as do lado do GitHub e a conferência do ambiente.

**Ordem:** grupos 2 e 3; 1.1 a 1.4; 4.1, 4.2 e 5.1; a primeira passagem da 5.3; a cópia pelo Gabriel;
4.3, 5.2 e a segunda passagem da 5.3. Nenhum comando cita `.claude/settings` nem `.claude/ganchos`.

## 1. Registros e textos

- [x] 1.1 **Líder técnico:** no `relatorio.md`, a entrega final da `limpeza-do-ci-e-processo` (ponte,
      17/12, 23:26), literal e com a fonte; a tabela única confirmada linha a linha; e o destino de A1
      a A4 e dos desvios C, D e E, dizendo que o D6 arquivado não foi editado. Verificar:
      `grep -c -F` no relatório dá pelo menos 1 para `50207014266`,
      `38655fcdc1bc31dc80272eaf427457c983a87048` e `8651562791`; a tabela tem 52 linhas e a soma por
      destino dá 52; `git diff --exit-code main -- openspec/changes/archive` com código 0.
- [x] 1.2 **Líder técnico:** a forma nova do merge (D1) no `CLAUDE.md`, na §5, no
      `EQUIPE-DE-AGENTES.md` e no `README.md`; no diagrama do ciclo do `EQUIPE-DE-AGENTES.md`, o
      `headRefOid`, a base e a releitura (A4); o sha256 do `CLAUDE.md` no `ambiente-decidido.txt`.
      Verificar: `grep -c -F 'match-head-commit'` dá pelo menos 1 em cada um dos quatro; `grep -n -F
      'gh pr merge'` nos quatro, no relatório, sem nenhuma linha que ensine a forma sem o sha;
      `node scripts/conferir-ambiente-local.mjs --change limpeza-do-ci-e-processo-2` com código 0.
- [x] 1.3 **Líder técnico:** a §6 e a §5 pelo D4 (A1, A2, A3, a saída do Achado 2 pela Q1 (a), o
      motivo pela Q5, os desvios C e E), e no PLANO a linha da `papeis-da-diretoria-no-banco` com a
      troca da conta do `gh`, a 12 com as três ressalvas de `src/` e a 15-2 com o escopo desta change.
      Verificar: `grep -c -F 'A definir na R2' docs/SEGURANCA.md` dá 0; `awk '/^## 6\./,/^### Saíram
      da lista/' docs/SEGURANCA.md | grep -c -F 'Achado 2 da passagem 2'` dá 0, e o mesmo entre
      "Saíram da lista" e a §7 dá 1; o diff do PLANO só nas linhas citadas e na da PP-1.
- [x] 1.4 **Líder técnico, depois dos grupos 2 e 3:** os textos do D5, o H3 do checklist (Q6 (a)), a
      versão 3.12 do `SEGURANCA.md` e o inventário de leitura de ambiente da §5 relido. Verificar:
      `grep -c -F 'plan.md' docs/PADROES-DE-CODIGO.md docs/checklist-validacao.md` dá 0 nos dois;
      `grep -c -F 'Implementado na branch' docs/PLANO-DE-DESENVOLVIMENTO.md` dá 0; cada
      `arquivo:linha` do inventário da §5 aberto, com a contagem no relatório; `npm run
      formatar:check` com código 0.

## 2. Scripts e CI

- [x] 2.1 **`dev-frontend`:** a busca de segredo pelo D6 (A-R2, C-R1-3). Verificar:
      `node scripts/buscar-segredo-antes-do-envio.mjs` com código 0 e `formatos: 12`; nenhum arquivo
      novo casa com a busca do link da regra de Git 2 (código 1, saída vazia).
- [x] 2.2 **`dev-frontend`:** as ações em várias linhas, a validação das specs, a porta dos prints e o
      anexo de falha, pelo D6 (C-R1-4, C-R1-11, C-R1-12, C-R1-7). Verificar: `npm run
      verificar:acoes`, `npm run verificar:specs` e `npm run prints:site` (depois do build) com código
      0 e os contadores no relatório; `include-hidden-files: true` no passo do anexo, lido no
      `ci.yml`, e **"não visto"** no relatório, com essas palavras.
- [x] 2.3 **`dev-frontend`** (item 5, Q3 (a); a primeira a sair): as notas de versão das quatro ações
      lidas antes, com as mudanças que tocam o nosso uso numa linha cada; depois, os shas do D7 nos dois
      fluxos e `package-manager-cache: false` nos quatro usos sem cache. Verificar: cada sha igual ao
      que `git ls-remote --tags` do repositório oficial devolve, lido de novo; `npm run
      verificar:acoes` com código 0, `arquivos: 2` e `presas por commit: 14`; `grep -c -F '# v4'` dá 0
      nos dois fluxos; `persist-credentials: false` nos cinco checkouts.

## 3. Testes

- [x] 3.1 **`qa-acessibilidade`:** os casos da 2.1 e da 2.2 em `tests/barreiras/`, com o valor falso do
      link montado em tempo de execução, para o arquivo não casar com a busca. **RP-12:** cada caso novo
      visto falhando contra o script de antes; a porta 3002 ocupada por um servidor de teste dá código 1
      nomeando a porta, e livre dá 0. Verificar: `npx vitest run` nos arquivos tocados com código 0; as
      duas execuções e os contadores no relatório.
- [x] 3.2 **`qa-acessibilidade`:** o interruptor pela lista única e o detector do console, pelo D8
      (PP-7, P-rev5). **RP-12:** o interruptor desligado temporariamente deixa vermelhas as 6 rotas,
      nomeadas; uma linha de console plantada, que cita script sem ser a recusa do embutido, deixa o
      detector vermelho; as duas voltam ao verde. Verificar: `rotas verificadas: 6` nos dois modos; `npx
      playwright test` nos arquivos tocados com código 0; `git diff --exit-code main -- src` com código
      0 no fim.

## 4. A barreira

- [x] 4.1 **`dev-frontend`:** o módulo do pacote pelo D1 e o `COMANDOS-PARA-O-GABRIEL.md` novo, com os
      dois blocos do D2. Antes, o líder técnico guarda o antigo em `historico\`. Verificar: o diff
      descrito no relatório toca só `conferirPrMerge` e o comentário da forma; os blocos, lidos pelo
      líder técnico, sem `rm`, sem escrita do Git, com um `cp` só, depois do `sha256sum -c`.
- [x] 4.2 **`qa-acessibilidade`:** os casos do D1 no teste de tabela, rodados contra o pacote pela
      configuração temporária do D2. **RP-12:** a mesma tabela contra o módulo do repositório, o antigo,
      falha nos casos da forma, com a contagem; contra o do pacote, código 0. Verificar: as duas
      execuções, o contador por grupo e a configuração literal no relatório; a configuração apagada.
- [x] 4.3 **Líder técnico, depois da cópia e antes de existir PR:** o sha256 no
      `ambiente-decidido.txt`, com o aceite do Gabriel literal no relatório, e a demonstração (D2).
      Verificar: o sha256 da saída do Gabriel igual ao do registro; a conferência do ambiente com código
      0; `gh pr merge --merge` e `gh pr merge --merge --delete-branch` recusadas **pela barreira**, com
      a mensagem literal; a forma nova com 39 caracteres recusada; a forma nova com o sha do `HEAD`
      passando na barreira, com a resposta literal do `gh`; `npm test` com código 0 e o total.

## 5. Conferência

- [x] 5.1 **Líder técnico:** o host do download do WebKit no CI, por `gh run view 50207014266 --log`
      (forma da lista fechada), e a linha do WebKit na §7 com o host, a execução e a data. Verificar: a
      linha do log, literal, no relatório; se o log não trouxer o endereço, a §7 continua dizendo "não
      conferida", e o relatório diz "não visto".
- [x] 5.2 **Líder técnico:** a suíte, depois da cópia. Verificar: `npm run verificar`, `npm test`, `npx
      playwright test` e `npx --no-install openspec validate --all --strict` com código 0, com os
      contadores; `git diff --exit-code main -- src public` com código 0; `git diff --name-only main` só
      com os arquivos do D9.
- [x] 5.3 **`revisor` e `guardiao-appsec`**, checklist inteiro (passo 1 da conferência proporcional),
      nessa ordem: antes da cópia, sobre o diff e o pacote; depois dela, só sobre o diff da rodada. O
      guardião confere a saída do Achado 2 e o A1. Verificar: o veredito de cada um no relatório;
      nenhum BLOQUEADO aberto; as leituras iguais antes e depois de cada passagem.

## Workflow follow-up

- Entrega "pronta para a cópia" na ponte, com o bloco 1 e, pela Q5 (b), o pedido do motivo, como
  PEDE AO GABRIEL; para. O bloco 2 só depois da conferência do gestor.
- `npx --no-install openspec archive limpeza-do-ci-e-processo-2` antes do PR, com o caminho do archive
  em "Saíram da lista" no mesmo diff; `openspec validate --all --strict` com código 0.
- As três conferências antes do commit; push; a busca de segredo com o corpo do PR; `gh pr create`. CI
  do PR verde e sem o aviso do Node.js 20 no `Verificacoes`. Portão 2; para.
- Com o Portão 2 aprovado, o merge pelo D3: primeiro com o sha do commit anterior, que o GitHub
  recusa, com a saída e as leituras literais; depois com o aprovado.
- CI do push na `main` nos 4 jobs, sem o aviso; a entrega final na ponte.
- Para a primeira tarefa da change seguinte: a recusa do sha errado, o merge, o CI da `main` e a
  primeira execução agendada do `Banco acordado` com as ações novas.
