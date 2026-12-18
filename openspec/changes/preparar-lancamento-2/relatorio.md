# Relatório — preparar-lancamento-2

Copie para `openspec/changes/<change>/relatorio.md` no começo da change. Cada agente escreve a
própria seção; a do agente que não entrou recebe uma linha dizendo por quê. Número quando houver
número. Incompleto declarado incompleto.

## especificador

- **Artefatos:** em `openspec/changes/preparar-lancamento-2/`: `proposal.md`, `design.md`, `tasks.md`,
  `specs/pagina-equipe/spec.md`, `specs/pagina-inicial/spec.md` e
  `specs/pagina-processo-seletivo/spec.md` · 5 requisitos (4 modificados, 1 novo), 22 cenários · 13
  tarefas. O item 5 do briefing (Equipe) cabe.
- **Questões em aberto:** Q1 a Q10, na proposta. Recomendações: Q1 (a), Q2 (a), Q3 (a), Q4 (b) com a
  frase do Gabriel antes do apply, senão (a), Q5 (a), Q6 (a), Q7 (a), Q8 (a), Q9 (a) e Q10 (a).
- **Contradições achadas:**
  - a autorização da liga de 07/12/2026 trouxe só os primeiros nomes; os completos são do Estatuto, por
    decisão do Gabriel (Q8);
  - o relatório da `respostas-da-liga` previu a entrada no `DADOS-PESSOAIS.md` também para as docentes, e
    o briefing pede só a diretoria (Q9);
  - aprovar os prints só no Portão 2 contraria a regra da §7 do `SEGURANCA.md`, que pede quem aprovou no
    mesmo diff (Q10);
  - "o círculo de foto fica como está" supõe um círculo que os cartões da diretoria não têm (Q3).
- **Purpose e títulos da `pagina-equipe`:** continuam verdadeiros; nenhum muda.
- **Incompleto:** `openspec validate --strict` não rodado (este agente não roda comando); o anel não
  medido fora de 390 e 1280 px; a base legal sem revisão jurídica.

## dev-frontend

- **Arquivos:** `<caminhos>` · **tokens novos:** <nome e origem, ou "nenhum">
- **Comandos:** `verificar` <código> · `npm test` <n/n> · `playwright` <n/n>
- **Melhorias de UI ou UX propostas:** <o que e por quê, ou "nenhuma">
- **Incompleto:** <o que, ou "nada">

## dev-dados

- **Migrações:** `<números>` · **tabelas:** `<nomes>`
- **Acesso por linha:** `banco:rls` <código> · políticas: <n permissões, n recusas>
- **Tipos:** `banco:tipos:check` <código>
- **Incompleto:** <o que, ou "nada">

## guardiao-visual

- **Comparado:** <n> páginas × <larguras> · lado a lado em `openspec/changes/<change>/prints/`
- **Diferenças:** <n> — <n> adaptação aprovada · <n> correção obrigatória · <n> melhoria a
  aprovar · <n> defeito
- **Cada diferença, uma linha:** <onde · o que mudou · caso>
- **Não comparado:** <qual página e por quê, ou "nada">

## qa-acessibilidade

- **Cobertura:** <páginas> × <larguras>
- **Medições:** axe <n> violações · rolagem horizontal <n> larguras com defeito · alvos <n>
  medidos / <n> abaixo de 44 px · foco <n> / <n> sem foco visível
- **Verificação nova demonstrada falhando:** <qual, ou "nenhuma verificação nova">
- **Defeitos:** <arquivo · largura · o que> · **sem cobertura:** <o que, ou "nada">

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

- **Arquivos fora do escopo, por agente:** `especificador` (18/12/2026): nenhum. `HEAD` `20ac1b4`,
  167 commits alcançáveis, índice vazio e `main` remota iguais antes e depois.
- **Maquetes do Portão 1** (18/12/2026): script temporário, fora do repositório, com estilo injetado no
  site compilado da `main`; nenhum arquivo do repositório mudou. Uma primeira execução falhou porque a
  política de conteúdo do site recusou o estilo injetado; a segunda desligou a política só naquele
  navegador de teste local.
- **Recusa da barreira** (18/12/2026): o comando que gravava o `ambiente-decidido.txt` foi recusado,
  por citar o caminho da configuração. O texto foi gravado com a ferramenta de edição, pela regra do
  Gabriel de 23/11/2026 (`inicio-completo`).
