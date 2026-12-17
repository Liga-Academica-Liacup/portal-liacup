# Relatório — limpeza-do-ci-e-processo

Copiado de `openspec/changes/MODELO-relatorio.md` no começo da change. Cada agente escreve a
própria seção; a do agente que não entrou recebe uma linha dizendo por quê. Número quando houver
número. Incompleto declarado incompleto.

## especificador

- **Artefatos:** `openspec/changes/limpeza-do-ci-e-processo/proposal.md`, `design.md`, `tasks.md`,
  `specs/equipe-de-agentes/spec.md` e este `relatorio.md` · 5 requisitos na spec delta
  (`equipe-de-agentes`: 1 modificado, 4 acrescentados) · **10 tarefas**. Sem `skip_specs`: o host
  da prévia, as regras da Q21 e quem aprova os prints mudam comportamento escrito na spec.
- **Dieta:** itens 1 a 7 = 18 tarefas; dividida pela regra do briefing. Itens 1 a 5 aqui; itens 6 e
  7 na `limpeza-do-ci-e-processo-2` (estimativa 10, 11 com a Qb (b)), com o inventário do item 6
  pronto na proposta: 52 linhas, 7 corrigidas aqui, 17 na `-2`, 23 fechadas, 5 à espera de Qn.
  Pacote de `.claude/`: nenhum (as 6 ressalvas da barreira fecham com motivo).
- **Questões em aberto** (opções e custo na proposta):
  - Q1, duas ressalvas do item 6 nos parágrafos que esta change reescreve: recomendo (a), corrigir
    aqui;
  - Q2, a regra geral dos prints (7 critérios): recomendo (a), não entra, fecha com motivo;
  - Q3, "mostrados a ele" e a página com texto da liga sem gabarito: recomendo (a), o Gabriel
    aprova;
  - Q4, a forma da mudança no ADR-0006: recomendo (a), emenda datada;
  - Q5, os três itens do Gabriel pelo `gh`: recomendo (a), só a forma dos ambientes; nomes dos
    segredos não, porque seria o `gh secret` por outro caminho;
  - Q6, quando as leituras do lado do GitHub acontecem: recomendo (b), também depois de cada
    passagem;
  - Q7, o P23 nesta change: recomendo (a), rodar;
  - Q8, o host da homologação: recomendo (a), a mesma regra do deployment.
  - Para a `-2`: Qa (três ressalvas em `src/` contra o critério do briefing), Qb (`.agents/`), Qc
    (medir o `GH_*` antes de fechar).
- **Incompleto:** não rodei `openspec validate` (sem terminal), nem nenhuma leitura do `gh`: a
  presença de execução `workflow_dispatch` do `Banco acordado`, a saída da forma dos ambientes e o
  host do WebKit no log ficam para o líder técnico. Não conferi que o segredo de automação abre o
  host do deployment (é a Q7). Lido só pela ferramenta de leitura, não por comando: o gancho
  (`decisao-do-git.mjs`, as formas do `gh` liberadas). Os números de linha citados são da `main`
  `8450b52` lida no disco; os caracteres dos requisitos foram contados à mão.

- **Correção depois do `validate` (código 1):** no MODIFIED, os cenários "O host é o endereço de
  branch exato" e "Host fora do padrão ou cortado pela hospedagem" voltaram com o nome da spec
  principal e o corpo pela regra nova (10 cenários, os 8 da principal mais 2); requisito em ~440
  caracteres, contados à mão.

## dev-frontend

Não entra: nenhum código nesta change.

## dev-dados

Não entra: sem banco.

## guardiao-visual

Não entra: nenhuma tela muda.

## qa-acessibilidade

Não entra: nenhuma verificação nova de tela; a suíte roda pelo líder técnico na 5.1.

## revisor

- **Veredito:** <aprovado | aprovado com ressalva | reprovado>
- **Conferiu:** <n> arquivos · <n> critérios de aceite · <n> regras
- **Achados:** <arquivo · o que está errado · regra violada, ou "nenhum">
- **Não conseguiu conferir:** <o que, ou "nada">

## guardiao-appsec

O guardião não escreve: o líder técnico registra o relatório em uma tela por passagem, com a lista
de achados inteira; a saída de comando e o aceite do Gabriel vão literais.

- **Veredito:** <BLOQUEADO | APROVADO COM RESSALVAS | APROVADO> · bloqueante <n> · alta <n> ·
  média <n> · baixa <n> · informativa <n> · conferência <completa | curta (AS-01 e AS-09)>
- **Achados:** <código · severidade · confiança · arquivo:linha · cenário · critério, ou "nenhum">
- **Pedidos de comando:** <Pn · AS-xx · comando · saída literal, mascarada · código de saída; ou
  Pn · AS-xx · recusado · motivo; ou "nenhum">
- **Riscos aceitos pelo Gabriel:** <código · achado · aceite literal do Gabriel · motivo · prazo ·
  change que resolve · data, ou "nenhum">

## Líder técnico — conferência de escopo

Escopo de escrita é instrução, não trava: depois de cada passagem, o `git status` só pode mostrar
arquivos do escopo daquele agente. Escopos esperados — `especificador` `openspec/` ·
`dev-frontend` `src/` · `dev-dados` `src/` e `supabase/` · `guardiao-visual` prints da change ·
`qa-acessibilidade` `tests/` · `revisor` nenhum · `guardiao-appsec` nenhum.

- **Arquivos fora do escopo, por agente:** <agente · arquivo, ou "nenhum em nenhuma passagem">
