# Relatório — pagina-eventos

Cada agente escreve a própria seção; a do agente que não entrou recebe uma linha dizendo por quê. Número quando houver
número. Incompleto declarado incompleto.

## especificador

- **Artefatos:** `proposal.md`, `design.md`, `tasks.md`, `specs/pagina-eventos/spec.md`, `specs/pagina-noticias/spec.md`,
  `specs/seo/spec.md`, `specs/publicacao-do-site/spec.md` e `.openspec.yaml`, em `openspec/changes/pagina-eventos/` · 12
  requisitos (10 novos, 2 modificados) · 14 tarefas
- **Questões em aberto:** Q1 (tipo, hora de fim e observação sem coluna; recomendo (a), sem os três até a R3) · Q2
  (descrição para o buscador; (a), a frase do §2.0) · Q3 (textos e abas nos estados; (a), abas sempre na tela) · Q4 (link de
  inscrição em evento anterior; (a), sem link) · Q5 (dizer na tela que o link é de inscrição; (a), "Inscrição prévia")
- **Decidido no design, a confirmar no Portão 1:** 00h00 não mostra hora; o ano só quando não é o corrente; o
  `CarregandoNoticias` fica até a próxima change
- **Incompleto:** `openspec validate --all --strict` não rodado (sem terminal); o
  registro dos itens 1 e 2 do briefing é da tarefa 1.1, do líder técnico

## dev-frontend

- **3.1:** `src/features/eventos/` (`tipos.ts`, `regras.ts`, `conteudo.ts` e 7 componentes, o maior com 73 linhas) · 16
  tokens novos: 13 do protótipo e 3 do sinal, com origem no D6; nenhum valor existente mudou, só o comentário da vitrine
- **3.2:** `src/app/(site)/(publicas)/eventos/page.tsx`, entrada na lista única, segunda trava nas duas páginas, comentários
  e README. No build, `/eventos` e `/noticias` saem dinâmicas. R2 desligada na mesma compilação: 404 e 0 consultas ao banco
- **3.3:** `src/componentes/padroes/SinalDeEspera.tsx`, nas abas e no filtro de Notícias; comentário do `CarregandoNoticias`
- **Comandos:** `verificar` código 0 · `npm test` código 0, 3435/3435 em 67 arquivos · `playwright` código 1: 769 passaram,
  13 falharam, 18 pulados, 5 não rodaram. Os 5 são do `noticias-estados`, que depende dos outros; à parte
  (`--project=noticias-estados --no-deps`), 5/5
- **As 13 falhas, para o `qa-acessibilidade`:** 7 em `noticias.spec.ts:55` (uma por largura: "8 páginas, e não 7", na lista e
  no mapa) e 6 em `noticias.spec.ts:185` (390 a 1280: "banco falso: 0 recusadas, n desconhecidas"; causa provável, não
  isolada: o banco falso só conhece `noticias`, e o teste das 7 páginas agora também abre `/eventos`)
- **Vermelho antes (RP-12):** `npx vitest run src/features/eventos` 18 falhas · `segunda-trava` 5 falhas em `/noticias` ("a
  página abriu") · `sinal-de-espera` 2 falhas (`expected [] to deeply equal [['Anteriores', 'true']]`) · CSS do sinal 2
  falhas (arquivo ausente). A trava de `/eventos` nasceu com a página: não foi vista vermelha
- **Tela, com banco temporário já apagado:** 360, 390, 768, 1024 e 1280, nas duas abas: 0 violações do axe, 0 rolagem
  horizontal, alvos de 44 px ou mais; os estados só em 1280; sem JavaScript, os cartões aparecem
- **Sinal, com o banco em 3 s:** aparece em 78 ms (abas) e 33 ms (filtro), a opção não muda de tamanho, e com movimento
  reduzido fica parado. O `aria-busy` está no `<span>` dentro do link; no Chromium, a árvore traz um `generic` ocupado, filho
  do `link`. Leitor de tela real não testado: não dá para afirmar que ele anuncia
- **Decisões:** o cartão não divide código com o de notícia, porque os testes daquele leem as regras no próprio CSS · borda
  das abas em `neutral-600` (3,61:1) · dia 1 por extenso é "1º" · data inválida deixa o cartão sem quadro
- **Melhorias propostas (não feitas):** abas dividindo a largura toda no celular, porque hoje sobra um vão à direita, como no
  protótipo · ícone de link externo no cartão com inscrição, como nas notícias, para avisar que sai do site
- **Incompleto:** WebKit não conferido; `/eventos` sem e2e próprio, que é do `qa-acessibilidade`

## dev-dados

- **Tarefa 2.1:** só `supabase/dados-de-exemplo.sql` (+5 −3): o evento 401 com `inscricao_url` em `exemplo.invalid`, o 402
  com `null`; ids, textos e datas relativas iguais
- **Migrações:** nenhuma · **tabelas:** `eventos`, só o dado de exemplo
- **Testes:** `npm test` código 0, 3341/3341 em 61 arquivos · `npm run test:banco:local` código 0, 405/405 em 10 arquivos,
  27 linhas depois da primeira e da segunda carga
- **Acesso por linha, no banco local:** verificador com 328 fatos iguais à lista nominal, 0 regras quebradas · 433 células:
  97 de permissão, 336 de recusa
- **Tipos:** `banco:tipos:check` não rodado; o esquema não mudou
- **Incompleto:** a carga no projeto de teste, com `test:banco` e `banco:rls` nele, é da 2.2, do líder técnico

## guardiao-visual

Passagem 1, tarefa 3.8 (21/12/2026).

- **Método:** o build do e2e já em `.next` (228 arquivos lidos, 0 com projeto do Supabase; nenhum arquivo de `src/` mais novo que
  ele), banco falso na 3990 e R2 ligada na 3003. Chromium, escala 1, 390 × 844 e 1280 × 800, página inteira, movimento reduzido.
  "Anteriores" do protótipo saiu do `Portal-LIACUP.html`, porque não há print arquivado dessa aba
- **Comparado:** `/eventos`, 2 abas × 2 larguras, 4 lados a lado; 32 PNG em `openspec/changes/pagina-eventos/prints/`
- **Diferenças:** 17 — 5 adaptação aprovada · 1 correção obrigatória · 11 melhoria a aprovar · 0 defeito
- **Melhoria, à espera do aval do Gabriel:**
  1. Cartão · sem a etiqueta de tipo; em 1280 ele fica com 122 px de altura, contra 139 (Q1)
  2. Cartão · só a hora de início, sem a de fim (Q1)
  3. Cartão · sem a observação ("Aberto ao público"); em "Anteriores", o protótipo mostra ali "Ver registro" e "Ver material",
     textos que a Q1 não cita (Q1)
  4. Quadro da data · o ano ao lado do mês quando não é o corrente, "JAN 2027"; cabe numa linha (D3)
  5. Abas · a escolhida sublinhada; a §3 só cobre o menu; mesmo padrão aprovado no filtro de Notícias
  6. Abas · borda em `--color-neutral-600`, mais escura; a §3 não a lista; é a do botão secundário do site
  7. Cartão com link · clicável inteiro; no mouse e no foco, sobe 3 px, com sombra, fundo claro e texto mais escuro, e anel roxo no
     foco; no protótipo o cartão não reage. Padrão aprovado nas notícias; com movimento reduzido, não sobe
  8. Estado sem próximos · tela nova, sem par no protótipo (Q3)
  9. Estado sem anteriores · tela nova; "Ver os próximos eventos" legível nas duas larguras (Q3)
  10. Estado indisponível · tela nova (Q3)
  11. Sinal de espera · linha tracejada sob a opção tocada, nas abas e no filtro de `/noticias` (D6)
- **Adaptação aprovada:**
  12. Aba escolhida em `--color-accent-600` no lugar do lilás (ADR-0003)
  13. Abas em 1280 · opção de 44 px, contra 34,8; em 390 já era 44
  14. Cartão com link em 1280 · linha do título com 44 px: a descrição fica 8,4 px mais longe do título que nos outros cartões
  15. Topo em 1280 · 11 px mais abaixo, pelo cabeçalho mais alto, como nas páginas da R1
  16. Cabeçalho e rodapé · só as páginas no ar, sem "Painel", ícones, "©" centralizado, "Eventos" sublinhado no rodapé
- **Correção obrigatória:** 17. Rodapé · e-mail e campus certos (§6)
- **Sem diferença:** "Inscrição prévia", com o texto, o lugar e a cor do protótipo (Q5), agora só no cartão com link; cartão
  anterior sem link (Q4), porque no protótipo nenhum cartão reage ao mouse. Vãos a até 2 px do protótipo seguem a regra do
  `tokens.css`
- **Observações, não defeitos:** no filtro de `/noticias`, o tracejado encosta na perna do "g" de "liga" · em 1280, o apoio do sem
  anteriores deixa "aqui." sozinho na segunda linha, e o do sem próximos deixa "@liacup.unb." · a diferença 14 se nota quando
  cartões com e sem link se alternam
- **Melhorias propostas pelo `dev-frontend`:** abas na largura toda: a favor, só até 480 px, porque o vão parece uma terceira opção
  vazia · ícone de link externo: a favor, porque parado, e no celular, nada mostra que o cartão é clicável
- **Pedido × spec:** o pedido citava a ação "Ver os eventos anteriores" no sem próximos; ela não existe na Q3, na spec nem no código. A
  tela segue a Q3, só com "Acompanhar no Instagram"
- **Não comparado:** pressionado do cartão e das abas · mouse e foco das abas · o sinal em movimento · toque em celular real · WebKit ·
  outras larguras · as páginas da R1 e o resto de `/noticias`, fora do pedido

## qa-acessibilidade

- **Comandos:** `verificar` código 0 · `npm test` código 0, 3435/3435 em 67 arquivos · `npx playwright test` inteiro código
  0: 839 passaram, 18 pulados (testes de uma largura só), 10,7 min · Lighthouse código 0 (abaixo)
- **As 13 falhas de partida:** causa isolada. Uma visita a `/eventos` somava 1 às desconhecidas do banco falso; uma a
  `/noticias`, 0. As outras 7 eram o número 7 escrito no teste, agora 8
- **`/eventos`, 7 larguras × 3 endereços** (duas abas e `?lista=nao-existe`): axe 0 · rolagem 0 de 21 · 326 alvos, 0 abaixo de
  44 px · 491 pedidos, 0 externos · abas pelo teclado 14 de 14, anel de foco 6,91:1 e, na atual, 4,84:1 · cartão no mouse, no
  foco e pressionado, com e sem movimento reduzido, 42 de 42 · sem link e parados 28 de 28, um deles anterior com link
  gravado · a inscrição abre por 5 jeitos em cada largura, sem `opener` nem referer
- **R2 ligada:** páginas verificadas 8 de 8 nas 7 larguras, 1320 alvos, axe 0; menu e rodapé na ordem; mapa com 8 canônicos
- **Estados e banco lento de `/eventos`:** 5 casos × 7 larguras, axe 0, 569 alvos, 0 abaixo; abas à vista nos estados. Lento:
  3066 a 3212 ms, 1 consulta por visita (`/noticias`: 3068 a 3168 ms, 1 por visita)
- **Evento do dia:** hoje às 00h00 em próximos, sem hora; ontem às 22h00 em anteriores. Fronteira também em
  `regras.test.ts` ("inicioDoDiaEmBrasilia"), verde; a de `tests/banco/leitura-publica.test.ts` ("a leitura dos eventos, no
  banco, pelo dia de Brasília") não rodei, porque fala com o projeto de teste
- **"Tentar de novo":** 4 de 4 (185→186, 189→190, 103→104, 107→108 consultas) · **sem JavaScript:** 200 em 6 de 6 casos de
  `/eventos` e 4 de 4 de `/noticias`, 0 com texto do banco; troca pelo clique 2 de 2
- **Sinal:** 7 larguras × 2 páginas; aparece em 35 a 67 ms, a opção não muda de tamanho, axe 0 na região das opções
- **Regra A:** 6 de 6 páginas nos dois modos, e também no não publicado com a R2 ligada; retrato sem mudança; 45 pedidos em 3
  servidores, 0 consultas ao banco
- **Lighthouse (antecipa a 4.2):** `/eventos` e `/noticias` 100/100/100 em desempenho, acessibilidade e SEO, 3 execuções cada
- **Vermelho antes (RP-12), só na máquina, código 1 em cada:** página ausente ("/eventos: primeira resposta 404") · sinal
  removido (7 larguras, nas 2 páginas) · fronteira universal ("Evento de hoje" em anteriores) · sem a marca "R2" (`/eventos`
  no menu, no rodapé e no mapa; "2 consultas ao banco, e não 0") · `/eventos` liberado no não publicado · lento sem atraso
  ("321 ms, menos que 3000") · "Tentar de novo" sem recarregar ("0 consultas a mais") · texto do banco na página · aba de 39
  px e sem anel · `rel` aberto · cartão largo, sem contraste, subindo com movimento reduzido · canônico, texto do estado e
  anterior com link. Desfeito: 258 de 258 arquivos de `src/` com o mesmo sha256 de antes
- **Fora de `tests/`:** `playwright.config.ts`, com o projeto `eventos-estados` e o servidor 3004 (não publicado, R2 ligada)
- **Defeitos de `/eventos`:** nenhum. **Para decidir, anterior à change:** com o banco em 503, a página leva 5,0 s e faz 3
  consultas, nas duas páginas, porque o `supabase-js` tenta de novo sozinho até o tempo limite de `leitura.ts`
- **Para o líder técnico:** as linhas do `regra-a-r1-identica.spec.ts` mudaram (inventário da §5); o projeto novo soma cerca de
  3,7 min ao e2e
- **Sem cobertura em teste:** WebKit, 320 px e zoom de 200% em `/eventos` (medidos à mão uma vez, nas duas abas: axe 0,
  rolagem 0, 0 links do conteúdo abaixo de 44 px) · sinal no WebKit · banco lento em "Anteriores" · sem JavaScript fora de 390 px
  · leitor de tela real · internet de celular real

## revisor

### Passagem 1 (22/12/2026)

- **Veredito:** aprovado com ressalva; nenhum achado bloqueia
- **Conferiu:** 26 arquivos modificados e 24 novos de código e teste, os documentos da change e 3 dos 32 PNG · 6 critérios de
  aceite (3 e 4 no código; 1, 2 e 5 com parte só relatada; 6 em aberto, é a 4.3) · as 11 perguntas do roteiro dele
- **Achados, todos de texto:**
  1. `docs/SEGURANCA.md` §3 · "lida num lugar só" é falso: a variável é lida em `src/proxy.ts:95` e em
     `paginas-publicas.ts:217` · princípio 10 · **corrigido**
  2. `src/features/eventos/dados.ts:6-7` · o comentário diz que a página chama as duas leituras; ela chama só a da aba ·
     princípios 1 e 10 · arquivo fora do diff · **desvio**
  3. `README.md` · a tabela dizia que `/eventos/...` abre com a R2 ligada; dá 404 · princípio 10 · **corrigido**
  4. `scripts/medir-desempenho.mjs:35-36` e `.github/workflows/ci.yml:192` · o comentário diz que o modo da R2 mede só
     `/noticias`; mede as duas · fora do diff, e o segundo é do CI · **desvio**
  5. `docs/SEGURANCA.md` §7 · o caminho dos prints depende da data do archive · **a conferir no archive**
  6. `relatorio.md` · linha do escopo com o texto do modelo · **preenchida**
- **Não conseguiu conferir:** o diff contra a `main` (o líder técnico conferiu: retrato da R1 sem mudança, e no `tokens.css`
  só linha de comentário saiu) · a execução dos comandos · os contrastes · 29 PNG · WebKit, leitor de tela, celular, CI e
  prévia
- **Leituras do líder técnico depois da passagem:** `git status` com as mesmas 38 linhas · índice vazio · `HEAD` `2664489`, 207
  commits · `main` remota `2664489`, branch ainda fora do remoto · conjunto `21128245` igual · `conferir-ambiente-local` 0.
- O guardião roda já sobre os textos corrigidos, e o `revisor` volta depois dele, para os dois verem o estado final em no
  máximo 2 rodadas cada.

## guardiao-appsec

O guardião não escreve: o líder técnico registra o relatório em uma tela por passagem, com a lista
de achados inteira; a saída de comando e o aceite do Gabriel vão literais.

### Passagem 1, levantamento (22/12/2026)

- **Veredito provisório:** APROVADO · bloqueante 0 · alta 0 · média 0 · baixa 0 · informativa 4 · conferência completa, 92
  arquivos (60 de texto, 32 PNG)
- **Achados:**
  - **I1 · AS-01 · informativa · confirmado** · `docs/SEGURANCA.md` §7 · as três linhas dos prints apontavam para
    `archive/2026-12-21-…`, e a pasta sai com a data do archive · critério: o caminho igual ao da pasta criada, 32 PNG nela e
    total de 232 · **data trocada para 22/12; conferir no archive**
  - **I2 · AS-02 · informativa · confirmado** · `docs/SEGURANCA.md` §3 e `paginas-publicas.ts:225-230`, `:263-268` · a segunda
    trava só confere `R2_PUBLICADA`, e não `SITE_PUBLICADO`, e o texto citava AS-15 no lugar de AS-02 · sem cenário hoje ·
    critério: o texto dizer que ela cobre só a R2 desligada, ou ela cobrir também o site não publicado · **texto corrigido**
  - **I3 · AS-01 · informativa · provável** · `playwright.config.ts:134-179` · o inventário da §5 não listava os servidores do
    `webServer`, com o da 3004 novo · critério: nomeá-los, com as linhas e o que recebem · **corrigido**; o repasse do ambiente
    inteiro foi conferido no pacote (`playwright/lib/runner/index.js:860`)
  - **I4 · AS-01 · informativa · confirmado, anterior à change** · `README.md:1081-1082` · diz que o
    `tests/politicas/ambiente.ts` carrega o `.env` inteiro; o código leva só três nomes · critério: a frase descrever o
    código · **desvio**
- **Pedidos de comando, rodados pelo líder técnico:**
  - P1 a P7 · AS-01 · a busca, só no `relatorio.md`, dos formatos `eyJ`, `sb_secret_`, `sbp_`, `github_pat_`, `gh[pousr]_`,
    chave privada e link da Vercel · saída vazia · código 1 em cada
  - P8 · AS-08 · `npm audit --omit=dev` · código 1 · `source-map-js  1.0.0 - 1.2.1`, `Severity: high`,
    `1 high severity vulnerability` (a da LB-27, já aceita pelo Gabriel em 20/11/2026)
  - P9 · AS-17 · `git diff main -- 'docs/SEGURANCA.md'` · código 0 · saída inteira entregue ao guardião; as linhas retiradas são
    só as substituídas por texto novo na versão, na §3, no inventário e no total da §7
- **Leituras do líder técnico depois da passagem:** `git status` com as mesmas 38 linhas · índice vazio · `HEAD` `2664489`, 207
  commits · `main` remota `2664489`, branch ainda fora do remoto · conjunto `21128245` igual · `conferir-ambiente-local` 0.

### Passagem 2, decisão (22/12/2026)

- **Veredito definitivo: APROVADO** · bloqueante 0 · alta 0 · média 0 · baixa 0 · informativa 3 · conferência completa, 92
  arquivos
- **Achados:**
  - **1 · AS-08 · informativa · confirmado, anterior à change** · `package-lock.json:10919-10920`, `source-map-js` 1.2.1 · sem
    cenário: só atua na compilação · coberto pela LB-27, com prazo na `lancamento-r1` · critério: lá, sem aviso alto, e a LB-27
    citando o identificador do aviso
  - **2 · AS-09 · informativa · confirmado, texto anterior agravado pela change** · `README.md:68-72` fala em dois servidores no
    e2e, e são cinco processos · sem cenário de ataque · critério: o README citar todos · **desvio**
  - **3 · AS-01 · informativa · confirmado** · `docs/SEGURANCA.md:1262-1264` · a aprovação dos 32 prints está pendente ·
    critério: registrada antes do merge, ou as linhas e os arquivos saem · **é o que o Portão 2 pede**
- **Não verificado:** AS-15 na prévia (4.3) · o conteúdo visual de 29 PNG · a execução dos testes, que ele não roda
- **Riscos aceitos novos:** nenhum
- **Leituras do líder técnico depois das duas últimas passagens:** `git status` com as mesmas 38 linhas · índice vazio · `HEAD`
  `2664489`, 207 commits · `main` remota `2664489`, branch ainda fora do remoto · conjunto `21128245` igual ·
  `conferir-ambiente-local` 0.

## revisor, passagem 2 (22/12/2026, só os textos corrigidos)

- **Veredito:** aprovado com ressalva; nenhum achado bloqueia e nenhum texto afrouxa regra
- **Achados, todos de texto (princípio 10); viram desvio, porque corrigi-los pediria uma 3ª rodada:**
  1. `docs/SEGURANCA.md:686-687` · "como todo servidor do e2e" não vale para o banco falso, que não carrega o `.env`
  2. `README.md:1033` · com a R2 ligada, `/noticias.html` fica sem resposta na célula
  3. `docs/SEGURANCA.md:3-4` · o cabeçalho da 3.19 diz 21/12, e a rodada acrescentou texto de 22/12
- **Não conseguiu conferir:** o diff literal · o caminho do archive, que ainda não existia · o que `/noticias.html` e
  `/noticias.rsc` respondem com a R2 ligada

## Líder técnico — conferência de escopo

Escopo de escrita é instrução, não trava: depois de cada passagem, o `git status` só pode mostrar
arquivos do escopo daquele agente. Escopos esperados — `especificador` `openspec/` ·
`dev-frontend` `src/` · `dev-dados` `src/` e `supabase/` · `guardiao-visual` prints da change ·
`qa-acessibilidade` `tests/` · `revisor` nenhum · `guardiao-appsec` nenhum.

- **Arquivos fora do escopo, por agente:** nenhum em nenhuma passagem. O `playwright.config.ts`, na raiz, é do `qa-acessibilidade` e
  estava previsto na tabela de escopos do `design.md`.

## Líder técnico — passagem 1 do especificador (21/12/2026)

- **Leituras depois da passagem:** `git status` só com `openspec/changes/pagina-eventos/` · índice vazio · `HEAD`
  `2664489`, 207 commits em `git rev-list --all`, iguais aos de antes · `main` remota `2664489`; a branch
  `claude/project-thread-qmg15z` ainda não está no remoto · conjunto `21128245` `active`, 0 dispensas, `never`, regras
  `deletion,non_fast_forward,pull_request,required_status_checks`, igual · `conferir-ambiente-local` código 0.
- **Validação:** `npx --no-install openspec validate --all --strict`, código 0, `18 passed, 0 failed`.
- **Conferi à parte:** os dois requisitos modificados mantêm todos os cenários da spec principal (interruptor da R2: 8, mais
  1 novo; mapa do site: 3).
- As Q1 a Q5 estão literais na `proposal.md`; entram aqui com a decisão do gestor, na tarefa 1.1.

## Líder técnico — registro da pagina-noticias (tarefa 1.1)

### Entrega final, literal (ponte, 21/12/2026 20:12; `historico/2026-12-21-2012-pagina-noticias-entrega-final.md`)

`````text
Change: pagina-noticias · Etapa: entrega final · Data: 2026-12-21 20:12

### Entrega final · pagina-noticias

**Estado:** mergeado no sha aprovado; `main` com os quatro jobs verdes, `Tipos do banco` incluído; produção migrada com a `0017`, com 0 notícias e 0 contas; a branch foi apagada · **Pede ao gestor:** nada. Pode encerrar a change.

**1. Decisões do gestor**

Nenhuma.

**2. Para o gestor conferir**

PR 41, relido depois do merge:

- `state` `MERGED`;
- `headRefOid` `e692af690e54ff712acd692676c94bb08a0a76ec`, igual ao sha aprovado;
- commit de merge `266448902daa7713d57b3ef5cea97761ae1ee9e1`;
- base `main`.

Antes do merge, o `headRefOid` era igual letra por letra e a base era `main`. O merge foi feito com `gh pr merge --merge --delete-branch --match-head-commit e692af690e54ff712acd692676c94bb08a0a76ec`. A `main` local avançou só por fast-forward, de `18fd344` para `2664489`.

Lado do GitHub:

- `main` remota: `266448902daa7713d57b3ef5cea97761ae1ee9e1`;
- a branch `claude/project-thread-bnu3rp` não existe mais no remoto, e a local também já tinha saído com o merge;
- conjunto `21128245`: `active`, 0 dispensas (o campo veio), `never`, regras `deletion,non_fast_forward,pull_request,required_status_checks`, igual.

Nesta máquina: `main` em `2664489`, árvore limpa.

**3. Evidência**

| Comando | Código | Contadores |
| --- | --- | --- |
| Passos do Gabriel (`historico/2026-12-21-1945-pagina-noticias-saidas-do-gabriel.txt`, conferido por você) | — | sha `e692af6` e árvore limpa · `EXECUTADO — migrar, PRODUCAO` (só a `0017`) · `VERIFICADO — PRODUCAO`, 328 fatos, `public`, `graphql_public` e `privado` · contagens antes e depois com tudo em 0 · token apagado |
| `gh run view 50918562467` (CI do push na `main`, `2664489`) | ✓ | `Verificacoes` 19m59s (787 passed, 18 skipped) · `Build para a barreira da chave` 1m20s · `Tipos do banco` 1m4s · `Chave fora do pacote` 7s |
| `node scripts/nomes-no-banco.mjs`, depois do merge | 0 | PRODUCAO com tudo em 0 (`noticias: 0`, `contas: 0`) · TESTE com `noticias: 3`, `eventos: 2`, `contas: 0` · 32 contagens, 0 não medidas |

**Registro dos passos 3 a 5, para o relatório da próxima change** (você pediu; o PR não mudou depois do Portão 2):

- A aprovação do Portão 2 (18:50) e a liberação do merge (19:50) estão em `historico/2026-12-21-1850-…` e em `para-o-dev.md` de 19:50.
- As saídas do Gabriel estão em `historico/2026-12-21-1945-pagina-noticias-saidas-do-gabriel.txt`.
- Os comandos estão em `historico/2026-12-21-1858-pagina-noticias-passos-3-a-5.md`.
- Os avisos do verificador: 32 linhas "tabela nova de supabase_admin", sendo 16 em `public`, como na `-2`, e 16 em `graphql_public`, lido desde a `-3`. Estão fora do alcance das migrações e não quebram regra.
- A CLI avisou que há versão nova (v3.7.0, contra a v2.115.0 instalada). Fica só como registro.
- O token foi criado pelo formulário que você preencheu a pedido do Gabriel ("faça pra mim", 19:38) e apagado a pedido dele ("apague o token", 19:44). Na lista ficaram o `cli-teste-liacup-2026-12` e o `ci-portal-liacup-2026-11`.

**4. Mudanças**

No merge: 154 arquivos, + 13643 e − 85 linhas, contra a `main` `18fd344`. Depois do Portão 2, nenhuma mudança no repositório.

**5. Desvios e incompleto**

- Ficam para a `pagina-eventos`, como você decidiu:
  - o sinal na troca de filtro;
  - os três e2e mais fortes, e o axe e os alvos onde faltou;
  - o comentário de `tokens.css:585-587`;
  - o destino do `CarregandoNoticias`;
  - o I1 da §7 ("rodada 5");
  - a Q9 (b) e a Q11 (b).
- Também para a próxima change: copiar o registro acima para o relatório dela.
- A página continua escondida em produção e na homologação, porque a R2 está desligada. Ela só vai ao ar no lançamento da R2.

**6. Próximo passo**

Nada da `pagina-noticias`. Fico à espera do briefing da próxima change na ponte.
`````

### Conferência do gestor, literal (ponte, 21/12/2026 20:20; `historico/2026-12-21-2020-pagina-eventos-briefing.md`)

`````text
A `pagina-noticias` está fechada. Conferido pelo gestor: `main` local e remota em `266448902daa7713d57b3ef5cea97761ae1ee9e1`, com os pais `18fd344` e `e692af6` (o sha aprovado); árvore limpa; PR 41 `merged` com esse commit; pela API pública, os quatro jobs da `main` em `success`, com o `Tipos do banco`. Produção com a `0017` e tudo em 0.
`````

### Passos 3 a 5 do Gabriel, saídas literais (`historico/2026-12-21-1945-pagina-noticias-saidas-do-gabriel.txt`)

`````text
gabri@gabiru MINGW64 /c/Projetos/portal-liacup (claude/project-thread-bnu3rp)
$ cd /c/Projetos/portal-liacup

gabri@gabiru MINGW64 /c/Projetos/portal-liacup (claude/project-thread-bnu3rp)
$ git rev-parse HEAD
e692af690e54ff712acd692676c94bb08a0a76ec

gabri@gabiru MINGW64 /c/Projetos/portal-liacup (claude/project-thread-bnu3rp)
$ git status --porcelain

gabri@gabiru MINGW64 /c/Projetos/portal-liacup (claude/project-thread-bnu3rp)
$ read -rsp 'Cole o token de PRODUCAO e tecle Enter: ' SUPABASE_ACCESS_TOKEN; echo; if [[ $SUPABASE_ACCESS_TOKEN =~ ^sbp_[a-f0-9]{40}$ ]]; then export SUPABASE_ACCESS_TOKEN; echo 'TOKEN CARREGADO'; else unset SUPABASE_ACCESS_TOKEN; echo 'FORMATO NAO ACEITO: pare e avise'; fi
Cole o token de PRODUCAO e tecle Enter: 
TOKEN CARREGADO

gabri@gabiru MINGW64 /c/Projetos/portal-liacup (claude/project-thread-bnu3rp)
$ node scripts/nomes-no-banco.mjs
Contagem do banco: só quantidades, sem nome nem conteúdo. Nada é alterado.
  TESTE
    noticias: 3
    eventos: 2
    conteudos_educativos: 2
    projetos: 4
    materiais: 2
    leituras: 3
    faq: 8
    ligantes: 0
    docentes: 0
    galeria_albuns: 1
    galeria_fotos: 2
    mensagens: 1
    controle_de_origem: 1
    contas: 0
    baldes: 0
    arquivos guardados: 0
  PRODUCAO
    noticias: 0
    eventos: 0
    conteudos_educativos: 0
    projetos: 0
    materiais: 0
    leituras: 0
    faq: 0
    ligantes: 0
    docentes: 0
    galeria_albuns: 0
    galeria_fotos: 0
    mensagens: 0
    controle_de_origem: 0
    contas: 0
    baldes: 0
    arquivos guardados: 0
=== EXECUTADA — contagem do banco ===
  contagens: 32 · medidas: 32 · não medidas: 0

gabri@gabiru MINGW64 /c/Projetos/portal-liacup (claude/project-thread-bnu3rp)
$ npm run banco:migrar -- --projeto producao

> portal-liacup@0.1.0 banco:migrar
> node scripts/escrever-no-banco.mjs migrar --projeto producao

migrar, no projeto de PRODUCAO
    Finished supabase db push.
    Initialising login role...
    Connecting to remote database...
    Do you want to push these migrations to the remote database?
     • 0017_categoria_e_fonte_das_noticias.sql
     [Y/n] y
    Applying migration 0017_categoria_e_fonte_das_noticias.sql...
    A new version of Supabase CLI is available: v3.7.0 (currently installed v2.115.0)
    We recommend updating regularly for new features and bug fixes: https://supabase.com/docs/guides/cli/getting-started#updating-the-supabase-cli
=== EXECUTADO — migrar, PRODUCAO ===

gabri@gabiru MINGW64 /c/Projetos/portal-liacup (claude/project-thread-bnu3rp)
$ npm run banco:rls:producao

> portal-liacup@0.1.0 banco:rls:producao
> node scripts/verificar-rls.mjs --producao


Controle de acesso por linha — PRODUCAO — projeto yrmingntgzsojwnqfhmn

  rls ativo    public.conteudos_educativos    politicas: 4 · concessoes: 21
  rls ativo    public.controle_de_origem      politicas: 0 · concessoes: 8  (sem politica por decisao)
  rls ativo    public.docentes                politicas: 4 · concessoes: 21
  rls ativo    public.eventos                 politicas: 4 · concessoes: 22
  rls ativo    public.faq                     politicas: 4 · concessoes: 19
  rls ativo    public.galeria_albuns          politicas: 4 · concessoes: 21
  rls ativo    public.galeria_fotos           politicas: 4 · concessoes: 20
  rls ativo    public.leituras                politicas: 4 · concessoes: 21
  rls ativo    public.ligantes                politicas: 4 · concessoes: 22
  rls ativo    public.materiais               politicas: 4 · concessoes: 21
  rls ativo    public.mensagens               politicas: 3 · concessoes: 12
  rls ativo    public.noticias                politicas: 4 · concessoes: 25
  rls ativo    public.projetos                politicas: 4 · concessoes: 20

  lidas do catalogo — tabelas: 13 · visoes: 0 · funcoes: 4 · politicas: 47 · privilegios: 264
  esquemas lidos, com os objetos de cada um:
    public (exposto): tabelas 13 · visoes 0 · funcoes 2 · politicas 47 · privilegios 259
    graphql_public (exposto): tabelas 0 · visoes 0 · funcoes 1 · politicas 0 · privilegios 3
    privado (nao exposto): tabelas 0 · visoes 0 · funcoes 1 · politicas 0 · privilegios 2
  esquemas expostos: os do [api] schemas do supabase/config.toml; a lista da hospedagem nao fica no banco e nao foi lida
  entrada GraphQL: desligado
  lista nominal: 328 · sobram: 0 · faltam: 0 · regras quebradas: 0
  aviso, fora do alcance das migracoes: aviso · tabela nova de supabase_admin em graphql_public · anon · DELETE
  aviso, fora do alcance das migracoes: aviso · tabela nova de supabase_admin em graphql_public · anon · INSERT
  aviso, fora do alcance das migracoes: aviso · tabela nova de supabase_admin em graphql_public · anon · MAINTAIN
  aviso, fora do alcance das migracoes: aviso · tabela nova de supabase_admin em graphql_public · anon · REFERENCES
  aviso, fora do alcance das migracoes: aviso · tabela nova de supabase_admin em graphql_public · anon · SELECT
  aviso, fora do alcance das migracoes: aviso · tabela nova de supabase_admin em graphql_public · anon · TRIGGER
  aviso, fora do alcance das migracoes: aviso · tabela nova de supabase_admin em graphql_public · anon · TRUNCATE
  aviso, fora do alcance das migracoes: aviso · tabela nova de supabase_admin em graphql_public · anon · UPDATE
  aviso, fora do alcance das migracoes: aviso · tabela nova de supabase_admin em graphql_public · authenticated · DELETE
  aviso, fora do alcance das migracoes: aviso · tabela nova de supabase_admin em graphql_public · authenticated · INSERT
  aviso, fora do alcance das migracoes: aviso · tabela nova de supabase_admin em graphql_public · authenticated · MAINTAIN
  aviso, fora do alcance das migracoes: aviso · tabela nova de supabase_admin em graphql_public · authenticated · REFERENCES
  aviso, fora do alcance das migracoes: aviso · tabela nova de supabase_admin em graphql_public · authenticated · SELECT
  aviso, fora do alcance das migracoes: aviso · tabela nova de supabase_admin em graphql_public · authenticated · TRIGGER
  aviso, fora do alcance das migracoes: aviso · tabela nova de supabase_admin em graphql_public · authenticated · TRUNCATE
  aviso, fora do alcance das migracoes: aviso · tabela nova de supabase_admin em graphql_public · authenticated · UPDATE
  aviso, fora do alcance das migracoes: aviso · tabela nova de supabase_admin em public · anon · DELETE
  aviso, fora do alcance das migracoes: aviso · tabela nova de supabase_admin em public · anon · INSERT
  aviso, fora do alcance das migracoes: aviso · tabela nova de supabase_admin em public · anon · MAINTAIN
  aviso, fora do alcance das migracoes: aviso · tabela nova de supabase_admin em public · anon · REFERENCES
  aviso, fora do alcance das migracoes: aviso · tabela nova de supabase_admin em public · anon · SELECT
  aviso, fora do alcance das migracoes: aviso · tabela nova de supabase_admin em public · anon · TRIGGER
  aviso, fora do alcance das migracoes: aviso · tabela nova de supabase_admin em public · anon · TRUNCATE
  aviso, fora do alcance das migracoes: aviso · tabela nova de supabase_admin em public · anon · UPDATE
  aviso, fora do alcance das migracoes: aviso · tabela nova de supabase_admin em public · authenticated · DELETE
  aviso, fora do alcance das migracoes: aviso · tabela nova de supabase_admin em public · authenticated · INSERT
  aviso, fora do alcance das migracoes: aviso · tabela nova de supabase_admin em public · authenticated · MAINTAIN
  aviso, fora do alcance das migracoes: aviso · tabela nova de supabase_admin em public · authenticated · REFERENCES
  aviso, fora do alcance das migracoes: aviso · tabela nova de supabase_admin em public · authenticated · SELECT
  aviso, fora do alcance das migracoes: aviso · tabela nova de supabase_admin em public · authenticated · TRIGGER
  aviso, fora do alcance das migracoes: aviso · tabela nova de supabase_admin em public · authenticated · TRUNCATE
  aviso, fora do alcance das migracoes: aviso · tabela nova de supabase_admin em public · authenticated · UPDATE

=== VERIFICADO — PRODUCAO — projeto yrmingntgzsojwnqfhmn ===

  328 fatos do catalogo, iguais aos da lista nominal.
  esquemas lidos: public, graphql_public, privado · GraphQL desligado


gabri@gabiru MINGW64 /c/Projetos/portal-liacup (claude/project-thread-bnu3rp)
$ node scripts/nomes-no-banco.mjs
Contagem do banco: só quantidades, sem nome nem conteúdo. Nada é alterado.
  TESTE
    noticias: 3
    eventos: 2
    conteudos_educativos: 2
    projetos: 4
    materiais: 2
    leituras: 3
    faq: 8
    ligantes: 0
    docentes: 0
    galeria_albuns: 1
    galeria_fotos: 2
    mensagens: 1
    controle_de_origem: 1
    contas: 0
    baldes: 0
    arquivos guardados: 0
  PRODUCAO
    noticias: 0
    eventos: 0
    conteudos_educativos: 0
    projetos: 0
    materiais: 0
    leituras: 0
    faq: 0
    ligantes: 0
    docentes: 0
    galeria_albuns: 0
    galeria_fotos: 0
    mensagens: 0
    controle_de_origem: 0
    contas: 0
    baldes: 0
    arquivos guardados: 0
=== EXECUTADA — contagem do banco ===
  contagens: 32 · medidas: 32 · não medidas: 0

gabri@gabiru MINGW64 /c/Projetos/portal-liacup (claude/project-thread-bnu3rp)
$ unset SUPABASE_ACCESS_TOKEN
`````

## Líder técnico — Portão 1: questões e decisões (tarefa 1.1)

### As questões, literais da `proposal.md`

**Q1. O tipo, a hora de fim e a observação do cartão.** O protótipo mostra uma etiqueta ("Roda de conversa"), o horário de
início e fim ("19h00 – 21h00") e uma observação ("Aberto ao público"). A tabela `eventos` não tem nenhum dos três.

- (a) Sem os três até a R3: o cartão mostra só a hora de início · custo: três diferenças visuais a classificar; a migração
  entra com o painel, que é quem vai preencher os campos, e o PLANO registra a pendência.
- (b) Migração agora, com as três colunas · custo: um passo do Gabriel em produção; concessão, tipos, verificador e células
  de banco, o que passa de 15 tarefas e divide a change; a lista de tipos precisaria da liga.
- Recomendo (a), porque não há evento real antes do painel e é o cartão que o briefing descreve.

**Q2. A descrição de `/eventos` para o buscador.** O protótipo não tem abertura. A spec `seo` pede de 70 a 160 caracteres,
tirados do documento de conteúdo.

- (a) A frase do §2.0, da revisão da liga: "Roda de conversa, Cine Paliativo, ações na Semana Universitária da UnB e
  discussões de artigos." (95 caracteres) · custo: ela não diz "agenda" nem
  "LIACUP"; o título da aba, "Eventos · LIACUP", diz.
- (b) Uma frase nova, provisória · custo: mais uma exceção pelo nome na spec e mais um texto para a liga aprovar.
- Recomendo (a), porque é texto da liga, cabe e dispensa exceção.

**Q3. Os textos e as abas nos estados.** Do protótipo, a confirmar com a liga: "Eventos" e "Agenda da Liga". Proponho,
todos provisórios:

| Estado          | Título                                           | Apoio                                                        | Ações                                         |
| --------------- | ------------------------------------------------ | ------------------------------------------------------------ | --------------------------------------------- |
| nenhum próximo  | "Nosso próximo encontro está sendo preparado."   | "Enquanto isso, acompanhe a Liga no Instagram @liacup.unb."  | "Acompanhar no Instagram"                     |
| nenhum anterior | "Nenhum evento anterior por aqui ainda."         | "Os encontros da Liga que já aconteceram vão aparecer aqui." | "Ver os próximos eventos"                     |
| indisponível    | "Não conseguimos carregar os eventos agora."     | "Tente de novo em alguns minutos."                           | "Tentar de novo" e "Acompanhar no Instagram"  |

O primeiro é a frase do §2.0 dividida no ponto, sem mudar palavra. O nome das abas para o leitor de tela: "Escolher entre
próximos e anteriores".

- (a) Esses textos, com as abas na tela nos três estados · custo: difere das notícias, que escondem o filtro no vazio e no
  indisponível.
- (b) Os mesmos textos, com as abas escondidas só no indisponível · custo: com uma aba fora e a outra ainda guardada no
  cache, quem visita não chega à que funciona.
- (c) Os mesmos textos, com as abas escondidas nos três, como nas notícias · custo: sem próximos, os anteriores ficam sem
  caminho.
- Recomendo (a), porque uma aba vazia ou fora não diz nada sobre a outra.

**Q4. O link de inscrição num evento anterior.** O briefing diz "com destino, o cartão inteiro clicável", sem separar as
abas.

- (a) Em "Anteriores", o cartão nunca tem link, mesmo com endereço gravado · custo: exceção à letra do item 4 do briefing.
  O evento do dia segue em "Próximos", com link, até a meia-noite.
- (b) O link vale nas duas abas · custo: leva a uma inscrição que já passou.
- Recomendo (a), porque o convite para se inscrever em algo que já aconteceu frustra quem clica.

**Q5. Dizer na tela que o link é de inscrição.** Sem a observação (Q1 (a)), nada no cartão avisa que clicar leva à
inscrição: o título só diz "(abre em nova aba)" ao leitor de tela.

- (a) No cartão com link, a linha "Inscrição prévia", que é a observação do protótipo, no lugar dela · custo: rótulo
  provisório; se um evento só tiver inscrição opcional, "prévia" pode soar obrigatória.
- (b) Só o ícone de link ao lado do título, como nas notícias · custo: quem visita descobre o destino depois de clicar.
- Recomendo (a), porque aproxima do protótipo e não pede coluna.

### A aprovação do gestor, literal (ponte, 21/12/2026 20:35; `historico/2026-12-21-2035-pagina-eventos-portao-1-aprovado.md`)

`````text
Change: pagina-eventos · Etapa: Portão 1 aprovado · Data: 2026-12-21 20:35

# Para o líder técnico

Portão 1 da `pagina-eventos` **aprovado**, com as 14 tarefas e os 12 requisitos. Conferido pelo gestor no disco: branch `claude/project-thread-qmg15z`, só local, em `2664489` (a `main`); só a pasta da change, sem commit.

## Decisões

- **Q1: (a).** Tipo, hora de fim e observação ficam fora do cartão até a R3. As três diferenças vão classificadas no lado a lado, com o motivo.
- **Q2: (a).** A descrição para o buscador é a frase da liga do §2.0, literal.
- **Q3: (a).** Os textos da tabela, provisórios, com as abas visíveis nos três estados. A primeira frase continua sendo a do §2.0 sem mudar palavra; as outras eu levo à liga com as das notícias.
- **Q4: (a).** Em "Anteriores", o cartão nunca tem link, mesmo com inscrição gravada. O evento do dia segue com link até a meia-noite de Brasília.
- **Q5: (a).** A linha "Inscrição prévia", do protótipo, no cartão com link, como rótulo provisório (a liga confirma se "prévia" serve).

As três decisões de design ficam como estão: o evento às 00h00 sem hora, o ano só quando não é o corrente, e o `CarregandoNoticias` até a `inicio-com-agenda-e-noticias`.

Desvios aceitos: a exceção ao item 4 pela Q4 (a); o inventário da §5 entrando, com as linhas do `escrever-no-banco.test.mjs`; a segunda trava provada por teste de unidade; a aba escolhida no roxo mais escuro, pelo ADR-0003 (adaptação de acessibilidade, entra sem perguntar); o registro na 1.1.

## O que fazer

1. `/opsx:apply` a partir da 1.1, até o Portão 2 na ponte (PR, CI, a prévia com a R2 ligada e a linha "Lado do GitHub"). Para.
2. No Portão 2, os prints para o Gabriel: as duas abas, os estados, o cartão (parado, mouse, foco, sem link, anterior) em 390 e 1280, o lado a lado com o protótipo, e o rótulo novo "Ver os próximos eventos".
3. Lembretes: no máximo 2 rodadas por agente, e a 3ª vem para mim antes de rodar; merge na forma do acordo §3, sem o número do PR; nenhuma escrita em produção.
`````

## Líder técnico — depois do dev-dados (2.1) e a carga no projeto de teste (2.2)

- **Leituras:** `git status` com `supabase/dados-de-exemplo.sql` e a pasta da change, mais nada · índice vazio · `HEAD`
  `2664489`, 207 commits · `main` remota `2664489`, branch ainda fora do remoto · conjunto `21128245` igual ·
  `conferir-ambiente-local` 0. O `dev-frontend` estava em curso e ainda não tinha gravado em `src/`.
- **Carga, só no projeto de teste:** `npm run banco:semear -- --projeto teste`, três vezes, código 0. Contagem antes e
  depois da terceira, iguais: `noticias: 3`, `eventos: 2`, `contas: 0`. Produção com tudo em 0, só lida.
- `npm run test:banco`: código 0, 405 de 405, 433 células (97 de permissão, 336 de recusa), 0 linhas da suíte sobrando ·
  `npm run banco:rls`: código 0, VERIFICADO, 328 fatos, 0 regras quebradas.

## Líder técnico — depois do dev-frontend, passagem 1 (3.1 a 3.3)

- **Leituras:** `git status` só com `src/`, `README.md`, o `supabase/dados-de-exemplo.sql` da 2.1 e a pasta da change ·
  índice vazio · `HEAD` `2664489`, 207 commits · `main` remota `2664489`, branch ainda fora do remoto · conjunto
  `21128245` igual (`active`, 0 dispensas) · `conferir-ambiente-local` 0.
- **A segunda trava de `/eventos`, vista vermelha por mim** (o agente declarou que não a tinha visto): sem a linha do
  `estaNaLista`, `segunda-trava.test.tsx` dá 10 falhas e 8 passando ("a página abriu", com a leitura chamada). A linha
  voltou, o arquivo ficou igual byte a byte (`cmp`), e o teste dá 18 de 18.
- O e2e fica vermelho até a 3.4 e a 3.6: 13 falhas em `noticias.spec.ts`, 7 pela contagem fixa de páginas e 6 pelo banco
  falso, que ainda não conhece `eventos` (causa provável, a confirmar pelo `qa-acessibilidade`).

## Líder técnico — depois do qa-acessibilidade, passagem 1 (3.4 a 3.7)

- **Leituras:** a mais no `git status`, só `tests/` e o `playwright.config.ts`; `docs/SEGURANCA.md` e
  `docs/PLANO-DE-DESENVOLVIMENTO.md` são meus, da 4.1, editados durante a passagem · índice vazio · `HEAD` `2664489`, 207
  commits · `main` remota `2664489`, branch ainda fora do remoto · conjunto `21128245` igual (`active`, 0 dispensas, `never`,
  quatro regras, `updated_at` igual) · `conferir-ambiente-local` 0 · `tests/e2e/retrato-da-r1` sem mudança.
- A primeira leitura do conjunto foi recusada pela barreira, porque pus um filtro com espaços ("gh api pede um endereço, e só
  um"); a leitura saiu pela forma da lista fechada, sem filtro.
- **Diff de `tests/` lido inteiro:** nenhuma verificação afrouxada; o banco falso passou a recusar o que não entende.
- `npm run test:banco`, que o agente não rodou: código 0, 405 de 405, 433 células (97 e 336), 0 linhas da suíte sobrando.

## Líder técnico — depois do guardiao-visual, passagem 1 (3.8), e a 4.1

- **Leituras:** a mais no `git status`, nada fora da pasta da change (32 PNG em `prints/`, 2,9 MB) · índice vazio · `HEAD`
  `2664489`, 207 commits · `main` remota `2664489`, branch ainda fora do remoto · conjunto `21128245` igual (`active`, 0
  dispensas, `never`, `updated_at` igual) · `conferir-ambiente-local` 0.
- Vi os lados a lado, o estado sem anteriores e o sinal em `/noticias`: batem com o relato, sem defeito. A ação "Ver os
  eventos anteriores" foi erro meu no pedido ao agente; a tela segue a Q3.
- **4.1:** `docs/SEGURANCA.md` 3.19 (§3, §5, §7, com 200 + 32 = 232 arquivos) e o PLANO.

## Líder técnico — 4.2, os comandos completos (21 e 22/12/2026)

| Comando | Código | Contadores |
| --- | --- | --- |
| `npm run verificar` | 0 | 757 arquivos varridos, 0 ocorrências da chave |
| `npm test` | 0 | 3435 de 3435, em 67 arquivos |
| `npx playwright test` | 0 | 839 passaram, 18 pulados (testes de uma largura só), 10,7 min |
| `R2_PUBLICADA=true npm run test:desempenho` | 0 | `/eventos` e `/noticias`: 100, 100 e 100 nas 3 execuções |
| `npm run test:banco` | 0 | 405 de 405, 433 células (97 e 336) |
| `npm run test:banco:local` | 0 | PASSOU: migrações, carga, suíte e verificador |
| `npm run banco:rls` | 0 | VERIFICADO, 328 fatos |
| `npx --no-install openspec validate --all --strict` | 0 | 18 passaram, 0 falharam |

A sequência foi interrompida no banco local, com as cinco primeiras já concluídas; as três últimas rodaram depois, sem
nenhuma mudança de arquivo no meio. Depois delas mudaram só o `docs/SEGURANCA.md`, o `README.md`, o `tasks.md` e este relatório.

## Líder técnico — 4.3, o PR e a prévia com a R2 ligada (22/12/2026)

- **Antes do commit:** `conferir-ambiente-local` 0 · busca de segredo 0 (157 arquivos, 12 formatos, 0 achados) · busca do link da
  Vercel código 1, vazia. De novo antes do PR, com o corpo gravado: 0 (1 commit, 1 mensagem, 0 achados).
- **PR:** [PR 42](https://github.com/Liga-Academica-Liacup/portal-liacup/pull/42), base `main`, `headRefOid`
  `7298849840460cca851216643b09144487dff056`, igual ao `HEAD` e ao remoto. Sem responsável nem pedido de revisão: a barreira
  recusa a edição do PR.
- **A prévia do commit**, pela API de deployments (só GET): 1 deployment, `8746502867`, `Preview`; 1 status, `success`,
  `vercel[bot]`, `2026-12-22T03:22:18Z`, host `portal-liacup-7i1fsnua4-liacup1.vercel.app` (forma conferida: sem hífen no meio).
- **P23 em `/eventos`, `/eventos?lista=anteriores` e `/noticias`,** igual nas três: `HTTP/1.1 200 OK` · `X-Robots-Tag: noindex` ·
  `Content-Security-Policy` com `img-src 'self' data:`, `connect-src 'self'` e `frame-ancestors 'none'` · `Permissions-Policy`
  · `Referrer-Policy: strict-origin-when-cross-origin` · `Strict-Transport-Security: max-age=63072000` ·
  `X-Content-Type-Options: nosniff` · `X-Matched-Path` `/eventos`, `/eventos` e `/noticias`. A aba "Anteriores" vai com o
  parâmetro no endereço, que a lacuna `<rota>` da §5 não prevê; o host é o mesmo.
- **Sem JavaScript**, pelo corpo da mesma forma, sem `-I`, com os scripts retirados antes de ler:
  - Próximos: 1 cartão, "20 JAN 2027", "19h00", "Inscrição prévia", com o link para `exemplo.invalid` em outra aba e
    `rel="noopener noreferrer"`;
  - Anteriores: 1 cartão, "21 NOV", "19h00", nenhum link no cartão;
  - Notícias: 2 cartões, um com link e um sem. Um título de nível 1 em cada uma.
- **Não feito na prévia:** o clique, o mouse e o sinal de espera num navegador; estão no e2e, com o banco falso.
- **Archive:** `openspec archive pagina-eventos --yes`, `Totals: + 10, ~ 2, - 0, → 0`, em `2026-12-22-pagina-eventos`, com os 32
  PNG no caminho que a §7 do `SEGURANCA.md` cita; o `Purpose` da spec nova escrito por mim. A validação estrita recusou o
  requisito das páginas da R2 da `publicacao-do-site`, com mais de 500 caracteres depois da fusão: a frase da segunda trava e o
  cenário dela viraram um requisito próprio, com o mesmo texto. Depois: `verificar` 0, `npm test` 3435 de 3435, validação 18 de 18.
- **CI do PR:** a conferência do verde e do tempo do job `Verificacoes` fica para o topo final, depois do archive, e vai na
  entrega do Portão 2. Por isso a 4.3 vai ao archive sem a marca de feita: marcá-la depois mudaria o sha conferido.
