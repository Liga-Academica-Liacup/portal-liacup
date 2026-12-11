# Relatório — homologacao-r1

Copie para `openspec/changes/<change>/relatorio.md` no começo da change. Cada agente escreve a
própria seção; a do agente que não entrou recebe uma linha dizendo por quê. Número quando houver
número. Incompleto declarado incompleto.

## especificador

- **Artefatos:** `openspec/changes/homologacao-r1/proposal.md`, `design.md`, `tasks.md`,
  `specs/publicacao-do-site/spec.md`, `specs/fundacao-e-ci/spec.md` · 4 requisitos (3 novos, 1
  modificado), 12 cenários · 14 tarefas (13 com a Q1 (b))
- **Specs delta:** `publicacao-do-site`, 2 requisitos novos e 5 cenários (homologação fechada e
  `noindex`; guia para atualizá-la, pela Q7 (a)). `fundacao-e-ci`, 1 requisito modificado (3
  cenários: o motor do iPhone, pela Q1 (c)) e 1 novo (4 cenários: 320 px e zoom de 200%).
  `pagina-inicial` sem delta: enxugar teste não muda requisito.
- **Questões em aberto:** Q1 navegadores (recomendo (c)); Q2 P23 na homologação e emenda da §5 do
  `SEGURANCA.md` (a); Q3 defeito achado em 320 px, zoom, WebKit ou roteiro (a); Q4 `anelNoPixel` sai
  (a); Q5 linha 10 da R1 no plano (a); Q6, nova, o §10 do plano cita 5 larguras e não 7 (a); Q7,
  nova, o passo manual da homologação no README, pelo princípio 1 (a). Opções e custos na proposta.
- **Decisões de desenho que o briefing não pediu, removíveis no Portão 1:** o `curl` sem o segredo
  na raiz da homologação (prova da Standard Protection, D8); a raiz não publicada também no WebKit e
  no teste de 320 px (é o que a produção mostra); o axe com o menu aberto no WebKit em 390 px (D4).
- **Apontado, sem mudar:** a verificação 4 (`Botao.test.tsx`, variante `claro`) não pode sair como
  as outras, porque o requisito "O botão da faixa segue o contrato único do botão do site" da spec
  `pagina-inicial` exige cobertura de unidade da aparência nova; se não ficar vermelha, Qn na hora
  (D3). O `contato.spec.ts:776` repete o laço das 7 larguras em cada projeto, como o teste da ordem
  da inicial: fora de escopo.
- **Incompleto:** os custos de CI da Q1 são estimativa, não medida. "Um link por conta; criar outro revoga o anterior"
  e o código de resposta da Standard Protection vêm do briefing, não conferidos.
- **Correção depois da primeira passagem:** o `apoio.ts` tem 62 linhas, e não 63, pelo `wc -l` do
  líder técnico. A soma passou de 2.203 para 2.202, e a meta da soma de 2.053 para 2.052; a do spec
  continua 1.652. Corrigido no `proposal.md` (critério 2), no `design.md` (Contexto e D2, item 5) e
  no `tasks.md` (nota de abertura e 2.2). A nota de abertura do `tasks.md` não pede mais a medição
  nem o `openspec validate`, que o líder técnico já fez (`validar-specs.mjs` com código 0).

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
