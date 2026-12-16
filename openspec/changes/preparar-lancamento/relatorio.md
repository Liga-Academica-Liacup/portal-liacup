# Relatório — <nome-da-change>

Copie para `openspec/changes/<change>/relatorio.md` no começo da change. Cada agente escreve a
própria seção; a do agente que não entrou recebe uma linha dizendo por quê. Número quando houver
número. Incompleto declarado incompleto.

## especificador

- **Artefatos:** `openspec/changes/preparar-lancamento/proposal.md`, `design.md`, `tasks.md`,
  `specs/cabecalhos-de-seguranca/spec.md` (nova, 4 requisitos), `specs/seo/spec.md` (6 acrescentados),
  `specs/navegacao-publica/spec.md` (1 acrescentado) e `.openspec.yaml` · **11 requisitos** · **14
  tarefas**. Dieta: itens 1 a 4 = 14 tarefas; itens 1 a 8 = 22; os itens 5 a 8 foram para a seção
  "Para a preparar-lancamento-2" da proposta (estimativa 10 tarefas), sem spec delta.
- **Questões em aberto:** Q1 política de script (recomendo (a) nonce); Q2 texto da 404 (recomendo
  (a) "Página não encontrada" / "Voltar para a página inicial"); Q3 robots e sitemap não publicados
  (recomendo (a) `Disallow: /` e 404); Q4 composição da imagem de compartilhamento (recomendo (a)
  logo sobre creme); Q5 host do canônico e do mapa, que hoje redireciona 308 (recomendo (a) manter e
  levar a inversão do redirecionamento à `lancamento-r1`); Q6 o que o cenário da prévia cobre
  (recomendo (a) cabeçalho da hospedagem pelo P23). Conflitos: Purpose da spec `seo`; tabela da R1 do
  PLANO sem linha para R1-14 e R1-15; para a `-2`, token contra RP-03 e nota de privacidade contra o
  princípio 5 e a spec da lista única.
- **Incompleto:** não rodei `openspec instructions` nem `openspec validate` (esta passagem não tem
  terminal); segui o `schema.yaml` e os modelos de `node_modules/@fission-ai/openspec/schemas/spec-driven/`.
  Códigos de saída do `validate --strict` e do `validate --all --strict`: **não medidos**, para o
  líder técnico rodar. Não conferidos: se o cabeçalho do config chega à resposta 307; se o estilo
  embutido do framework exige `'unsafe-inline'`; as medidas de `assets/logo-liacup.png`; quais
  respostas trazem `Access-Control-Allow-Origin: *`. O `.openspec.yaml` foi criado por mim (não
  existia).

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

- **Arquivos fora do escopo, por agente:** <agente · arquivo, ou "nenhum em nenhuma passagem">
