# Relatório — respostas-da-liga

Copie para `openspec/changes/<change>/relatorio.md` no começo da change. Cada agente escreve a
própria seção; a do agente que não entrou recebe uma linha dizendo por quê. Número quando houver
número. Incompleto declarado incompleto.

## especificador

- **Artefatos:** em `openspec/changes/respostas-da-liga/`: `proposal.md` (270 linhas),
  `design.md` (354), `tasks.md` (147), `specs/pagina-equipe/spec.md` (130),
  `specs/pagina-sobre/spec.md` (91), `specs/pagina-processo-seletivo/spec.md` (71),
  `specs/pagina-inicial/spec.md` (64) e esta seção. **8 requisitos MODIFIED**, 0 ADDED, 0 REMOVED,
  **35 cenários**: `pagina-equipe` 3 (13 cenários), `pagina-sobre` 2 (9), `pagina-processo-seletivo`
  1 (6), `pagina-inicial` 2 (7). **14 tarefas** de 15 (13 com a Q8 (a)). `seo`, `referencia-visual`
  e as outras não mudam (motivo na proposta, Capabilities).
- **Questões em aberto** (opções, custo e recomendação na proposta; specs, design e tarefas seguem
  a recomendação):
  - Q1. Protótipo novo × constitution §4 ("o design não muda") e `prototipo/README.md`: (a) trocar,
    registrando; (b) não trocar. Recomendo (a).
  - Q2. Descrição de SEO da Equipe: (a) a do gestor, 102 caracteres; (b) manter a de hoje; (c)
    outra. Recomendo (a).
  - Q3. Texto do produto: (a) como veio, com ponto final; (b) sem ponto; (c) versão do Gabriel.
    Recomendo (a).
  - Q4. Lugar do produto: (a) no parágrafo do caráter da etapa 2; (b) parágrafo próprio; (c) nota
    abaixo da lista. Recomendo (a).
  - Q5. O §2.1 no Sobre: (a) primeiro parágrafo de "Como a Liga começou"; (b) segundo parágrafo da
    faixa; (c) sai; (d) bloco novo. Recomendo (a).
  - Q6. Nome no cartão: (a) cargo `h3`, nome abaixo; (b) nome `h3`, como o gabarito; (c) (b) sem a
    linha. Recomendo (a).
  - Q7. Título dos cargos: (a) forma do Estatuto; (b) flexionada. Recomendo (a).
  - Q8. Documentos desatualizados: (a) §1 e quatro linhas da §7; (b) (a) mais três trechos do plano;
    (c) só o do briefing. Recomendo (b).
- **Apontado sem decidir:** o gabarito não pede 3 colunas (4, `data-resp4`, vão 26 px); o círculo
  da diretoria não conflita com a §7; no gabarito, o nome é o `h3`; o `h1` do Sobre passa a ser "A
  borboleta não é enfeite"; a inicial pode ficar mais curta em 390 px; três testes leem o protótipo.
- **Conferido:** no protótipo novo, por busca de texto, o sobretítulo, o `h1` e a frase da faixa do
  Sobre (literais no `design.md`, Context), a grade e o cartão da diretoria e a etapa. As linhas da
  Q22 (b) andaram: `paginas-publicas.test.ts:110` e `:120` (eram `:116`) e
  `paginas-publicas.spec.ts:603`, `:605` e `:613-614` (eram `:602-610`); as outras duas são as
  registradas. `valor` dos números é `string`: o "100%" não muda o tipo, mas o leitor do e2e
  (`/\d+/`) muda. A tabela do §4.3 é lida por três colunas: os nomes vão numa lista abaixo dela.
- **Classificação prevista do guardião:** passo 1, checklist inteiro (`docs/SEGURANCA.md` no
  gatilho; `prototipo/` fora da lista de tela).
- **Incompleto:**
  - Validação: o líder técnico rodou `node scripts/validar-specs.mjs` e saiu com código 1, com 2
    erros. Os blocos MODIFIED não tinham os cenários "Os seis cargos da diretoria", "Os fundadores
    discentes" (Equipe) e "A história e o quadro da foto" (Sobre). **Passagem 2:** os nomes
    antigos voltaram, com o corpo novo. "Os fundadores discentes" agora diz que o bloco não
    aparece e que os cinco nomes só estão nos cartões. O comportamento não mudou. A segunda
    rodada do validador **não foi feita por mim** (não tenho terminal).
  - Não medidos, deixados para quem implementa: a linha do manifesto, os caracteres e as entradas
    do protótipo novo (tarefa 5.2); se o "100%" cabe no cartão em 360 px; o contraste no pixel. O
    6,76:1 do sobretítulo do Sobre e os 102 caracteres da descrição foram calculados à mão; o
    placar do §8 (22 itens, 14 resolvidos) foi contado à mão.
  - A proposta tem 270 linhas, mais que os cinco minutos de leitura: as oito Qn e a lista das
    edições do documento ocupam espaço. O texto exato das edições ficou no `design.md`, D1.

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

- **Arquivos fora do escopo, por agente:** `especificador` · nenhum nas 2 passagens (07/12/2026).
- **Linha de base antes do especificador:** `HEAD` `616a4dc`, `git rev-list --all` 128 linhas,
  `ls-remote origin refs/heads/main` `616a4dc`, índice vazio, conferência do ambiente com código 0
  (20 arquivos comparados, 20 iguais à `main`).
- **Depois de cada passagem:** `git status` só com 9 arquivos não rastreados em
  `openspec/changes/respostas-da-liga/`; `git diff --cached --name-only` vazio; `HEAD`, as 128
  linhas e o `ls-remote` iguais; conferência do ambiente com código 0.
- **Validação das specs:** `node scripts/validar-specs.mjs` deu código 1 na primeira passagem (2
  erros, cenários renomeados em `pagina-equipe` e `pagina-sobre`) e código 0 na segunda (15 de 15).
- **Protótipo novo:** o md5 de `C:\Projetos\prototipo-2026-12-07.html` é
  `dd5655d2e1c8761340a8b18bff41a3a6`, igual ao do briefing, com 1.445.177 bytes; a cópia é a tarefa
  2.1.
