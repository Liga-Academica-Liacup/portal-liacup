# Relatório — pagina-noticias

Copie para `openspec/changes/<change>/relatorio.md` no começo da change. Cada agente escreve a
própria seção; a do agente que não entrou recebe uma linha dizendo por quê. Número quando houver
número. Incompleto declarado incompleto.

## especificador

- **Artefatos:** `openspec/changes/pagina-noticias/proposal.md`, `design.md`, `tasks.md`,
  `specs/pagina-noticias/spec.md` (nova, 6 requisitos, 18 cenários), `specs/publicacao-do-site/spec.md` (1 requisito
  novo, 8 cenários), `specs/camada-de-dados/spec.md` (1 novo, 5 cenários), `specs/leitura-de-noticias-e-eventos/spec.md`
  (1 novo, 4 cenários) · **9 requisitos · 35 cenários · 13 tarefas** (dentro do limite; sem divisão)
- **Questões em aberto:**
  - Q1. Forma de esconder até a R2: recomendo (a), segundo interruptor com o texto exato `true`; (c) se o gestor não
    aceitar a janela da homologação.
  - Q2. Banco das prévias de branch: recomendo (a), projeto de teste, para ver os cartões e medir o cache na Vercel.
  - Q3. As duas categorias (só no protótipo): recomendo (b), provisórias, levadas à liga antes da R2.
  - Q4. Textos sem fonte (título, abertura, descrição, vazio, categoria vazia, indisponível, carregando): recomendo (a),
    provisórios, levados à liga com a Q3.
  - Q5. Linha de fonte e texto alternativo: recomendo (b), coluna de fonte na mesma migração.
  - Q6. Imagens: recomendo (a), sem imagem até a R3; política de conteúdo igual.
  - Q7. Migração em produção: recomendo (a), antes do merge, depois do Portão 2, para o `Tipos do banco` sair verde.
- **Decisões no design, sem Qn:** D1 a trava também por prefixo (`/noticias/…`, `/noticias.<ext>`) e a página sem rodar
  com a R2 desligada; D2 "idêntico" = status, links, mapa, robôs e retrato de acessibilidade gravado antes da change;
  D3 categoria por código fechado com rótulo no código, padrão retirado na migração; D4 filtro na consulta, limite por
  categoria; D5 filtro por link com endereço próprio, em vez dos botões do protótipo; D6 título como link, data sem fuso;
  D7 estados; D8 até 50, sem paginação; D9 lugar no menu e no rodapé pelo protótipo; D10 variável só no README, sem
  `.env.example`; D11 testes; D12 item 8; D13 documentos; D14 quem entra.
- **Onde procurei as categorias e os textos:** `docs/conteudo-institucional.md` (só "Notícias — quadros 2 e 3 idênticos —
  Pendente", §8), `docs/REFERENCIA-VISUAL.md`, `docs/RELATORIO-DIVERGENCIAS.md`, `prototipo/README.md`: não achei. Estão
  só em `prototipo/Portal-LIACUP.html` e nos prints. O documento de aceite (nível 2) não está no repositório; não o li.
- **Incompleto:** não rodei nenhum comando (esta passagem não tinha ferramenta de terminal): `openspec instructions`,
  `openspec validate pagina-noticias --strict` e `prettier --check` **não rodados**; segui o formato das changes
  arquivadas. O `.prettierignore` ignora `openspec/`, então o `prettier --check` pode sair com "nenhum arquivo" em vez de 0. Não conferidos: se a Vercel aplica a variável de ramo por cima da geral; se o mecanismo de tipos gera do banco
  local; se o mecanismo do e2e aguenta as combinações de modo sem o banco local cair no job; os textos e as categorias
  pelo documento de aceite. A especificação do cenário "três colunas em 1280 px" vem do print, não do CSS do protótipo.
- **Rodada 2 · delta da spec `seo`, pedido pelo revisor (Q4 (a))** — `specs/seo/spec.md`, 1 requisito modificado (4 cenários de antes, iguais, e 2 novos); `openspec validate --strict` não rodado (sem terminal); a tensão do "lista" com a R2 desligada em 7 requisitos da `seo` ficou dita ao líder técnico, sem mexer.

## dev-frontend

### Passagem 1 · tarefas 3.1, 3.2 e 3.4 (21/12/2026)

- **Arquivos:** 3.1 `src/features/noticias/{dados,tipos,regras}.ts`, `src/lib/supabase/{tipos,servidor,navegador}.ts` (tipos: só as 6 linhas, `git diff main --numstat` = `6 0`) · 3.2 `src/lib/utils/{r2-publicada,paginas-publicas}.ts`, `paginas-publicas.json` (entrada `/noticias` com `"release": "R2"`, depois de Sobre), `src/proxy.ts`, `src/app/sitemap.ts`, `src/lib/utils/metadados.ts`, `README.md` (seção `R2_PUBLICADA`), `playwright.config.ts` (`R2_PUBLICADA: 'false'` nos dois servidores, D11) · 3.4 `src/app/(site)/(publicas)/noticias/page.tsx`, `src/features/noticias/conteudo.ts`, `componentes/{TopoDasNoticias,FiltroDeCategorias,CartaoDaNoticia,ResultadoDasNoticias,SecaoDasNoticias,CarregandoNoticias,LeituraDasNoticias}.tsx` + CSS, `src/componentes/ui/Icone.tsx` (variante `externo`, o símbolo do protótipo) · testes: `proxy.test.ts`, `r2-publicada.test.ts`, `mensagens-de-configuracao.test.ts`, `regras.test.ts`, `conteudo.test.ts`, 5 de componentes, e os de `dados`, `paginas-publicas`, `metadados` e `Icone` acrescidos.
- **Tokens novos** (só acréscimo, 0 linha removida): `--font-size-abertura-das-noticias` 17 px, `--largura-texto-das-noticias` 58ch, `--espaco-fim-da-secao-de-noticias` 76 px, `--colunas-das-noticias` (3) e `-tablet` (2), `--font-size-titulo-da-noticia` 20 px, `--font-size-resumo-da-noticia` 14 px, `--font-size-data-da-noticia` 12 px, `--tamanho-icone-do-link-da-noticia` 15 px, `--opacidade-icone-do-link-da-noticia` 0.55; origem: protótipo, página Notícias.
- **RP-12, vermelho antes:** 3.1 `Tests 9 failed | 24 passed (33)` · 3.2 tabela do interruptor `Tests 21 failed | 29 passed (50)` (+ `r2-publicada` ausente) e lista `Tests 21 failed | 18 passed (39)` · 3.4 `Test Files 5 failed | 2 passed (7)`, os 5 por componente ausente. **Verde depois:** `Linhas da tabela do interruptor conferidas: 50 de 50`; `Valores de R2_PUBLICADA conferidos: 9`.
- **Comandos:** `npm run verificar` código 0 (`218 arquivo(s) varrido(s)` nos tokens; Prettier e lint limpos) · `npm test` código 0, `Test Files 58 passed (58) · Tests 3303 passed (3303)` · `git grep -n -F '.env.local' -- src/lib/supabase` sem saída, código 1 · `npx playwright test` inteiro: 1ª execução `1 failed · 760 passed`, a falha sendo `worker process exited unexpectedly (code=3221226505)` no `webkit-390` (queda do processo do WebKit, sem asserção; isolado, `8 passed`); 2ª execução inteira código 0, `761 passed · 18 skipped`, regra A `ok` 14 de 14 sem regravar nada, `rotas verificadas: 6` e `páginas verificadas: 6 de 6` nos dois modos · `wc -l`: Carregando 16, Cartao 55, Filtro 64, Leitura 22, Resultado 65, Secao 15, Topo 26, page 40.
- **Vista na máquina com a R2 ligada:** `next dev` com o banco apontado para um servidor falso local (127.0.0.1, 3 linhas [EXEMPLO]), nenhum projeto consultado: 200 em `/noticias`, `?categoria=liga` e `?categoria=xyz`; título `Notícias · LIACUP`, canônico `https://liacup.com.br/noticias`, mapa com 7 endereços; filtro 44 px de altura nas 3 opções, títulos com link 72 a 96 px; `scrollWidth` 390/1280. Com o banco recusando: a frase de indisponível, status 200.
- **Decisões de implementação:** (1) `PAGINAS_PUBLICAS` passa a ser as páginas no ar **do processo que a carregou** (os testes e2e a importam e continuam com 6 sem editar nada); o site usa `paginasNoAr()`, que lê `R2_PUBLICADA` a cada chamada, e menu, rodapé, destaque, botões e mapa partem dela; `TODAS_AS_PAGINAS` é a lista inteira. (2) `montarMetadados` procura em todas: o metadado é da página, quem a tira do ar é o proxy, e assim a compilação não quebra sem a variável. (3) O proxy confere o caminho como veio e decodificado (`/noti%63ias` também dá 404). (4) Com `?categoria=` e nenhuma notícia, mostra "categoria vazia" com o filtro, sem uma segunda consulta para saber se a outra categoria tem notícia. (5) Código de categoria desconhecido sai como nulo, sem etiqueta, e a notícia fica. (6) Exceção dita pelo nome no teste da lista: a descrição de `/noticias` é provisória (Q4 (a)), e o `conteudo.test.ts` confere que é igual à abertura.
- **Melhorias de UI ou UX propostas:** nenhuma aplicada. Diferenças para o `guardiao-visual` classificar: o título é o link, e não o cartão inteiro (D6), sem o levantar do cartão no hover; o link do título tem 44 px no mínimo (RP-04); "data · fonte" em `--color-neutral-700` (o `neutral-600` do protótipo mede 3,21:1); a opção escolhida do filtro ganha sublinhado (contrato do botão, página atual).
- **Incompleto:** (a) **o Lighthouse e os prints do site vão quebrar com a R2 desligada:** `scripts/medir-desempenho.mjs` e `scripts/prints-do-site.mjs` leem o JSON cru e passam a pedir `/noticias`, que responde 404; precisam filtrar pela marca `release` (fora do meu escopo; `test:desempenho` não foi rodado). (b) O e2e com a R2 ligada (3.5) precisa de um terceiro servidor com `R2_PUBLICADA=true` e de dados de exemplo; o banco local do `test:banco:local` é apagado no fim, então não vi a página contra o banco local (não medido). (c) O nome acessível do filtro, "Filtrar notícias por categoria", é rótulo de interface que não estava na Q4: provisório como os outros, a levar à liga. (d) O `regras.test.ts` nasceu depois do `regras.ts`, então não foi visto vermelho.

### Rodada 2 · correção da suíte de banco (21/12/2026)

- **Motivo:** a 3.1 fez a leitura devolver `categoria` e `fonte`, e `tests/banco/leitura-publica.test.ts:280` ("cada notícia sai só com os campos públicos") esperava as chaves sem elas: `Tests 1 failed | 404 passed (405)` (líder técnico).
- **Arquivo, por escopo ampliado pelo líder técnico:** só `tests/banco/leitura-publica.test.ts`, acrescentando `categoria` e `fonte` à lista esperada, na ordem do `sort()`. É o único caso do arquivo que lista os campos da notícia; o da linha 362 é de eventos.
- **Comandos:** `npm run test:banco:local` código 0, `Test Files 10 passed (10) · Tests 405 passed (405)`, `=== VERIFICADO — LOCAL — banco local ===`, banco derrubado no fim (nenhum contêiner do Supabase de pé) · `npm test` código 0, `Test Files 58 passed (58) · Tests 3303 passed (3303)` · `npm run test:banco` não rodado (projeto de teste é do líder técnico).

### Rodada 3 · README pedido pelo revisor (21/12/2026)

- **Arquivo:** só `README.md`, seção `R2_PUBLICADA`. (1) Novo parágrafo: a página lê o banco, e onde a R2 estiver ligada o mesmo ambiente precisa de `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY` já na montagem do site (Preview geral: projeto de teste, Q2 (a); Production: projeto de produção, só no lançamento da R2), senão a página abre sempre em "indisponível"; a chave secreta nunca vai para a Vercel. "Lançar a R2" passa a conferir as duas antes de criar `R2_PUBLICADA`; "Voltar atrás" diz que as duas podem ficar. (2) "Na sua máquina": aviso de que, com a R2 ligada, a página lê o banco das `NEXT_PUBLIC_SUPABASE_*` do `.env`, e que para ver os exemplos elas apontam ao projeto de teste. Só nomes, nenhum valor.
- **Comando:** `npx --no-install prettier --check README.md` código 0, `All matched files use Prettier code style!`.

### Rodada 4 · cartão inteiro clicável (Q8, Gabriel) (21/12/2026)

- **`CartaoDaNoticia.tsx`:** o artigo com `linkExterno` leva a variante `comDestino`; o resto, igual. O link continua sendo o do título, e é o único elemento interativo do cartão. Cabeçalho atualizado. 60 linhas.
- **`CartaoDaNoticia.module.css`:** `.cartao` em `position: relative`; `.link::after` (`inset: 0`, `--radius-xl`) estende o link sobre o cartão inteiro; o anel de foco sai do título (`.link:focus-visible { outline: none }`) e vai para o `::after`, em volta do cartão. `.comDestino`: a transição do protótipo (`transform` e `box-shadow`, .18s ease); `:has(.link:hover)` (dentro de `@media (hover: hover)`) e `:has(.link:focus-visible)`: `translateY(-3px)` e `--shadow-lg`, o `style-hover` do protótipo. `prefers-reduced-motion: reduce`: `transition: none` e `transform: none`; a sombra e o sublinhado ficam. Cartão sem link: sem variante, sem `::after`, parado.
- **`tokens.css`, 3 tokens novos, nenhum alterado:** `--duracao-destaque-do-cartao: 0.18s`, `--curva-destaque-do-cartao: ease`, `--elevacao-destaque-do-cartao: -3px` (origem: o cartão de notícia do protótipo). A sombra é o `--shadow-lg` existente.
- **Negrito: não usado.** Medido no site com o resumo e "data · fonte" em 700: 904 px de texto viram 927 px (+2,5 %), 280 viram 287, 166 viram 171. Nos dois resumos do banco falso a quebra não muda, mas numa linha que já encosta na margem muda, e com ela a altura do cartão. **A marca escolhida é o sublinhado do título**, que já era o hover do link (ADR-0006) e agora aparece com o mouse em qualquer ponto do cartão e no foco de teclado: não mexe na largura das letras nem na quebra.
- **Contraste no destaque (fórmula do WCAG, pixel lido no print):** o fundo do cartão não muda (`#ebddc5`, lido `235,221,197`): título `--color-accent-800` 8,04:1, sublinhado também; título pressionado `--color-accent-700` 6,15:1; resumo e "data · fonte" `--color-neutral-700` 4,92:1; etiqueta igual. Anel `#683f74` (lido `104,63,116`): contra o cartão 6,15:1; contra o fundo da página com a `--shadow-lg` por baixo, 5,95:1 à esquerda (`228,218,201`) e 5,34:1 embaixo, no pior ponto da sombra (`217,207,191`). Tudo acima de 4,5:1 (ADR-0003).
- **Medido no navegador (390 e 1280):** parado `none` e `--shadow-sm`; mouse no meio do resumo: o elemento no ponto é o `A`, `translateY(-3px)`, `--shadow-lg`, título `underline`; foco por Tab: o mesmo, `outline` do link `none`, do `::after` `solid 2px rgb(104, 63, 116)`, offset 2 px; movimento reduzido: `transform none`, transição `0s`, sombra `--shadow-lg`; cartão sem link com o mouse em cima: `transform none`, cursor `auto`. RP-04: a caixa do link do título mede 72 px (390) e 48 px (1280), e o alvo agora é o cartão inteiro.
- **RP-12, vermelho antes da mudança** (`npx vitest run src/features/noticias/componentes/CartaoDaNoticia.test.tsx`, 6 testes novos): `Tests 5 failed | 6 passed (11)`. Falharam: "com link, o link do título é o único elemento interativo, e o cartão leva a variante com destino", "o link se estende sobre o cartão: o artigo é a referência e o ::after do link o cobre inteiro", "o anel de foco vai para a camada do link, em volta do cartão inteiro, e não fica no título", "o movimento do protótipo, por token, só no cartão com destino: no hover e no foco de teclado", "com movimento reduzido, sem transform nem transição; a sombra fica". O sexto, "sem link, o cartão não leva a variante com destino nem nenhum elemento interativo", passou antes e depois: é a guarda do caso sem link. Depois: `Tests 11 passed (11)`.
- **Prints** (R2 ligada, `iniciar-site-com-r2.mjs 3003` sobre o banco falso do e2e, build do e2e: `212 arquivo(s), 0 com projeto do Supabase`): `prints/cartao-{parado,mouse,foco}-{390,1280}.png`, recortados em volta do cartão com link. O print não mostra o ponteiro do mouse.
- **Comandos:** `npm run verificar` código 0 (`17 passed, 0 failed`; tipos, `eslint` e `prettier` limpos; tokens `218 arquivo(s)`, nenhuma cor ou medida escrita à mão; chave `655 arquivo(s)`, nenhuma ocorrência) · `npm test` código 0, `Test Files 58 passed (58) · Tests 3309 passed (3309)` (na primeira vez, junto com o build do e2e, `1 failed | 3308 passed`: `producao-sem-exemplo.test.mjs` estourou os 5 s; sozinho `4 passed (4)`, e a suíte inteira de novo, verde) · `npx playwright test` código 0, `778 passed · 18 skipped`, sem ajuste no `tests/e2e/noticias.spec.ts` (o link continua dentro do `h2`, com o mesmo nome). Nenhum servidor de pé no fim.
- **Não medido:** o axe com o cartão em hover ou em foco. O e2e passa o axe na página parada nas sete larguras; as cores do destaque são as mesmas do repouso, mais o anel medido acima.
- **Proposta, não aplicada:** nenhuma.

## dev-dados

Tarefa 2.1, 21/12/2026. Só no banco local; nenhum comando contra produção nem contra o projeto de teste.

- **Migrações:** `0017` (`categoria` obrigatória com `check in ('liga','paliativos')`, padrão `liga` retirado na mesma
  migração; `fonte` opcional, `check length between 1 and 120`; `grant select (categoria, fonte)` a `anon`, nenhuma
  escrita) · **tabelas:** `noticias` · `ls supabase/migrations | wc -l`: `17`
- **Verificador:** `scripts/verificar-rls/lista-nominal.mjs` com as duas colunas em `COLUNAS_DO_PUBLICO.noticias`.
- **Dados de exemplo:** 301 `liga` com fonte `[EXEMPLO] Diretoria de Comunicação`, 302 `paliativos`, 303 `liga`
  (arquivada); mesmos identificadores e mesma limpeza.
- **Células novas** (`tests/politicas/categoria-e-fonte.test.ts`): 21, 7 de permissão e 14 de recusa. Fixtures ajustados
  para a coluna obrigatória: `colecoes.ts` (`linhaMinima` de `noticias`), `tests/banco/ciclo-de-vida.test.ts`,
  `tests/banco/leitura-publica.test.ts`.
- **RP-12, `npm run test:banco:local` antes da 0017:** código 1 · `migrações aplicadas: 16` ·
  `Tests  16 failed | 389 passed (405)` · as 16 falhas são todas de `categoria-e-fonte.test.ts`.
- **Depois da 0017:** código 0 · `migrações aplicadas: 17` · seed `27` e `27` linhas ·
  `celulas verificadas: 433 · de permissao: 97 · de recusa: 336` · `Tests  405 passed (405)` ·
  `lista nominal: 328 · sobram: 0 · faltam: 0 · regras quebradas: 0` · `=== VERIFICADO — LOCAL — banco local ===`.
- **Acesso por linha:** `npm run banco:rls` não rodado (o padrão não é o banco local); o verificador rodou com `--local`
  dentro do `test:banco:local`, VERIFICADO acima.
- **Tipos:** NÃO GERADOS. `npm run banco:tipos` só grava da produção (`IDENTIFICADOR_DE_PRODUCAO`, em
  `scripts/verificar-tipos-do-banco.mjs`). Parei nesse item, como o pedido mandava. `git diff main -- src/lib/supabase/tipos.ts`
  vazio.
- **`npm test`:** código 1 · `Tests  2 failed | 3167 passed (3169)`. As duas falhas são de `tests/barreiras/`, fora do
  meu escopo: `migracoes-de-acesso.test.mjs` lê as concessões só da 0016 e não vê as da 0017;
  `producao-sem-exemplo.test.mjs` espera `16` migrações. Correção proposta ao líder técnico, não aplicada.
- **Incompleto:** os tipos em `src/lib/supabase/tipos.ts`; `npm test` vermelho até o ajuste das duas barreiras.

**Rodada 2** (21/12/2026, o líder técnico ampliou o escopo para os tipos e as duas barreiras).

- **Barreiras:** `tests/barreiras/migracoes-de-acesso.test.mjs` lê as concessões por coluna de todas as migrações (da
  0016 em diante); `tests/barreiras/producao-sem-exemplo.test.mjs:224` espera `17`. Nada mais em `tests/barreiras/`.
- **Tipos: PAREI, não gravados.** Gerei para fora do repositório (scratchpad), com
  `npx --no-install supabase gen types typescript --local`, sem `--schema`, como o script faz na regeração, a partir de um banco local
  com as 17 migrações. `diff` contra `main:src/lib/supabase/tipos.ts`: as duas colunas aparecem (+7 linhas em `noticias`:
  `categoria` e `fonte` em Row, Insert e Update), mas a diferença também traz o que não vem delas. O gerador local
  não escreve o bloco `__InternalSupabase` (`PostgrestVersion: "14.18"`, -5 linhas) nem `ComputedFields: never` (-13
  linhas, uma por tabela), e escreve sem parênteses os genéricos `TableName`, `EnumName` e `CompositeTypeName` (10
  linhas alteradas). Pela regra da rodada, parei. `tipos.ts` sem mudança.
- **`npm run banco:tipos:check`:** não rodado. Ele confere contra o projeto da `NEXT_PUBLIC_SUPABASE_URL`, que é a
  produção, e não contra o banco local.
- **`npm test`:** código 0 · `Test Files 49 passed (49)` · `Tests 3169 passed (3169)`. **`npx tsc --noEmit`:** código 0.
- **`npm run test:banco:local`:** código 0 · `migrações aplicadas: 17` · seed `27` e `27` ·
  `celulas verificadas: 433 · de permissao: 97 · de recusa: 336` · `Tests 405 passed (405)` ·
  `lista nominal: 328 · sobram: 0 · faltam: 0 · regras quebradas: 0` · VERIFICADO — LOCAL.
- **Incompleto:** os tipos de `categoria` e `fonte` em `src/lib/supabase/tipos.ts` (decisão do líder técnico: gravar
  só as 7 linhas das colunas na `main`, ou outra saída).

## guardiao-visual

### Passagem 1 · tarefa 3.6 (21/12/2026)

- **Método:** `npm run build` (código 0) com o banco apontado para o banco falso do e2e
  (`127.0.0.1:3990`, nenhum projeto do Supabase; o build lido acusa 0 arquivo com projeto real);
  `npm run prints:site` com `R2_PUBLICADA=true` (`páginas: 7 · larguras: 2 · prints: 14`) e sem a
  variável (`páginas: 6 · larguras: 2 · prints: 12`); Chromium, escala 1, 390 × 844 e 1280 × 800,
  página inteira, movimento reduzido. Contagem de pixel com o `sharp` do projeto (qualquer canal RGB
  diferente). Servidores derrubados no fim (nenhuma porta 3000, 3002, 3003 ou 3990 em escuta).
- **Comparado:** 7 páginas × 390 e 1280 px (14 lados a lado) em `openspec/changes/pagina-noticias/prints/`:
  `/noticias` com a R2 ligada contra `prototipo/prints/noticias-*.png`; as 6 páginas da R1 com a R2
  desligada contra o miolo do site nos lados a lado arquivados (abaixo, "Não comparado").
- **Diferenças em `/noticias`:** 10 — 6 adaptação aprovada · 1 correção obrigatória · 3 melhoria a
  aprovar · 0 defeito
- **Cada diferença, uma linha:**
  1. Cartões, 390 e 1280 · sem a área de imagem tracejada do topo · melhoria a aprovar (decidida no
     Portão 1, Q6 (a); falta o aval do Gabriel ao lado a lado)
  2. Filtro, opção escolhida, 390 e 1280 · ganha sublinhado; ela já se distingue das outras pelo
     preenchimento, então o traço não é exigido pela WCAG, e a tabela da §3 só cobre o menu · melhoria
     a aprovar (D5)
  3. Cartão, interação (não aparece no print) · o título é o link, e não o cartão inteiro; o cartão não
     levanta no hover · melhoria a aprovar (D6)
  4. Filtro, opção escolhida · fundo `--color-accent-600` no lugar do lilás `#9B6AAF` · adaptação
     aprovada (fundo do botão primário)
  5. Filtro, 390 e 1280 · as três opções com 44 px de altura, mais altas que no protótipo · adaptação
     aprovada (alvo de toque)
  6. Cartão · linha "data · fonte" em `--color-neutral-700`, mais escura · adaptação aprovada (texto
     secundário)
  7. Cartão · o link do título com pelo menos 44 px; o espaço do bloco do título muda pouco · adaptação
     aprovada (alvo de toque)
  8. Topo, 1280 · sobretítulo e título 11 px mais abaixo: o cabeçalho tem 125 px contra 114, pelos alvos
     de 44 px do menu, como em toda página da R1 · adaptação aprovada (alvo de toque, herdada da R1)
  9. Cabeçalho e rodapé · só as páginas no ar (R1 e Notícias), sem "Painel"; ícones no rodapé, "©"
     centralizado; "Notícias" sublinhada no rodapé como página atual · adaptação aprovada (§3, página
     atual; §4, painel só na R3; §7, rodapé), igual às páginas da R1
  10. Rodapé · `liacup.unb@gmail.com` e "FCTS · Campus UnB Ceilândia" no lugar de `liacup@unb.br` e
      "Campus Darcy Ribeiro" · correção obrigatória (§6)
  - Não conta como diferença de desenho: 2 cartões [EXEMPLO] do banco falso no lugar dos 5 do
    protótipo; o segundo sem fonte e sem link, logo sem ícone.
- **Seis páginas da R1, R2 desligada:** 0 diferença vinda desta change. Contra a referência arquivada:
  Sobre, Equipe e Contato com **0 pixel diferente** nas duas larguras (Sobre 0 de 1.901.640 e
  3.489.280; Equipe 0 de 938.730 e 1.766.400; Contato 0 de 574.860 e 1.204.480). Inicial (390: 25 px a
  mais de altura, o aviso da faixa quebra em 4 linhas; 1280: 4.013 px nas linhas 1136 a 1151) e
  Processo seletivo (1.713 e 1.297 px, nas linhas do aviso da faixa): o respiro de 1 px no link do aviso,
  `ba03f1b` (18/12), que já está na `main`. Projetos (390: 10.089 px no rodapé; 1280: 647 px no menu e
  no rodapé): o link "Contato", da `pagina-contato`, que entrou depois da referência e está na `main`.
  O diff de `src/` contra o HEAD não toca CSS de página da R1 (só tokens acrescentados e a variante
  `externo` do `Icone`).
- **Achado de ferramenta, fora da comparação:** o primeiro `/noticias` depois de subir o servidor sai
  de `npm run prints:site` com "Carregando as notícias." (o evento `load` chega antes de a leitura
  trocar o carregando; reproduzido 1 de 1 no acesso frio, 0 de 2 nos seguintes). O print de
  `noticias-390` do script mostrou só o carregando; o do lado a lado foi tirado de novo, esperando o
  primeiro cartão. A prévia de prints do CI pode trazer o mesmo carregando.
- **Não comparado:** os prints da `main`. A barreira recusou a operação `archive` sobre o HEAD, e o
  agente não pode trocar de branch nem usar worktree. As seis páginas foram comparadas contra o site
  arquivado em `2026-12-10-respostas-da-liga` (Inicial, Sobre, Processo seletivo),
  `2026-12-18-preparar-lancamento-2` (Equipe), `2026-11-23-pagina-projetos` (Projetos) e
  `2026-11-23-pagina-contato` (Contato). Que não há nenhum pixel diferente contra a `main` fica **não
  medido**; a árvore de acessibilidade e os links idênticos ficam com o `regra-a-r1-identica.spec.ts`.
  Também não medidos: o hover, o foco e o pressionado do cartão e do filtro (o print é só do repouso).

### Passagem 2 · lado a lado refeito (Q8) (21/12/2026)

- **Método:** `npm run build` (código 0) com `NEXT_PUBLIC_SUPABASE_*` do banco falso (`127.0.0.1:3990`);
  `iniciar-site-com-r2.mjs 3003` leu `211 arquivo(s), 0 com projeto do Supabase, 1 com o banco falso`.
  Chromium, escala 1, 390 × 844 e 1280 × 800, página inteira, movimento reduzido, print só depois do
  primeiro cartão visível. Hover do protótipo medido no `Portal-LIACUP.html` (mouse no cartão, 600 ms) e
  hover do site sem movimento reduzido, com `getComputedStyle`. Servidores derrubados no fim (nenhuma
  porta 3000, 3002, 3003 ou 3990 em escuta).
- **Comparado:** `/noticias` × 390 e 1280 px; `prints/lado-a-lado-noticias-{390,1280}.png` regravados.
  Os 6 prints do cartão do `dev-frontend` contra o cartão do protótipo parado, com o mouse e com foco.
- **Página em repouso:** igual à passagem 1. As diferenças 1, 2 e 4 a 10 continuam, com a 1 e a 2 já
  aprovadas pelo Gabriel (Q8); a rodada 4 não muda nada visível em repouso.
- **Movimento e sombra, medidos:** protótipo e site iguais, nas duas larguras. Parado: `transform none`,
  sombra `0 1px 2px` a 14 %. Mouse: `translateY(-3px)` (`matrix(1,0,0,1,0,-3)`), sombra `0 12px 32px`
  a 22 % (`--shadow-lg`), transição `transform .18s, box-shadow .18s`, cursor `pointer`. Cartão sem
  link: 0 link, sem variante, parado. Bate.
- **Diferenças do cartão em interação:** 4 — 1 adaptação aprovada · 0 correção obrigatória · 3 melhoria
  a aprovar · 0 defeito
  1. Mouse, 390 e 1280 · o título ganha sublinhado; no protótipo o título não muda (`text-decoration`
     `none`, mesmo peso) · melhoria a aprovar: a marca nova, no lugar do negrito "talvez" (não muda a
     quebra nem a altura do cartão, medido na rodada 4)
  2. Foco de teclado, 390 e 1280 · o cartão sobe 3 px e ganha `--shadow-lg` e o sublinhado do título;
     no protótipo o foco só desenha o anel, sem subir · melhoria a aprovar (pedida pelo gestor na Q8,
     fora da frase literal do Gabriel)
  3. Foco · anel `#683f74` (`--color-accent-700`) em volta do cartão, no lugar do lilás da marca do
     protótipo · adaptação aprovada (ADR-0003 e ADR-0006, o mesmo anel da R1)
  4. Movimento reduzido · sem subir nem animar, só sombra e sublinhado; o protótipo sobe sempre ·
     melhoria a aprovar (o ADR-0006 manda respeitar a redução; a tabela da §3 não lista o caso)
- **Não comparado:** o pressionado do cartão e do filtro (o protótipo não tem print desse estado); o
  hover num aparelho de toque de verdade (o `(hover: hover)` foi lido no CSS, não testado num celular).

### Passagem 3 · rodada 5, estados e cartão (21/12/2026)

- **Método:** o build do e2e já em `.next` (lido: 213 arquivos, 0 com projeto do Supabase, 1 com o banco falso;
  nenhum arquivo de `src/` ou `tests/` mais novo que o build); banco falso em `127.0.0.1:3990` e
  `iniciar-site-com-r2.mjs 3003`; nenhum projeto real. Chromium, escala 1, página inteira, movimento reduzido nos prints;
  cartão medido com `getComputedStyle` com e sem movimento reduzido (parado, mouse, pressionado, foco por Tab); o hover
  do protótipo medido no `prototipo/Portal-LIACUP.html`. Estados em 360 px tirados fora de `prints/` (rascunho, não é
  entrega). Servidores derrubados no fim (nenhuma porta 3000 a 3003 nem 3990 em escuta).
- **Comparado:** `/noticias` × 390 e 1280 px, `prints/lado-a-lado-noticias-{390,1280}.png` regravados (0 bloco
  tEXt/zTXt/iTXt nos 2); o cartão em 4 estados × 2 larguras; os 16 prints da rodada contra o briefing e os 8 `antes-*`;
  os 5 estados em 360 px.
- **Diferenças:** 20 — 7 adaptação aprovada · 1 correção obrigatória · 12 melhoria (2 já aprovadas na Q8, 10 a aprovar)
  · 0 defeito
- **Lista em repouso:**
  1. Cartões sem a área de imagem · melhoria já aprovada (Q8)
  2. Filtro, opção escolhida com sublinhado · melhoria já aprovada (Q8)
  3. 4 a 9 da passagem 1 (fundo `--color-accent-600` no filtro, alvos de 44 px no filtro e no título, "data · fonte" em
     `--color-neutral-700`, cabeçalho 11 px mais alto, menu e rodapé da R1) · 6 adaptações aprovadas
  4. Rodapé, e-mail e campus certos · correção obrigatória (§6)
  5. Cartão, vão entre resumo e "data · fonte": 17,6 px contra 10 px no protótipo (D10; +8,8 px na altura do cartão,
     281 px em 390 e 235 px em 1280) · melhoria a aprovar (pedido do Gabriel)
- **Cartão com destino, em interação** (o subir de 3 px e a sombra `0 12px 32px` a 22 % continuam iguais ao protótipo;
  o título sem sublinhado e no mesmo peso 400 em todo estado, agora igual ao protótipo): 6. Mouse, foco e pressionado · fundo `#ebddc5` → `rgb(240, 227.5, 206.5)`; no protótipo o fundo **não** muda no
  hover (medido: `rgb(235, 221, 197)` parado e com o mouse) · melhoria a aprovar. Segue a paleta: é a mistura meio a
  meio de `--color-surface` e `--color-bg`, sem matiz nova; não é um degrau de rampa existente, é mistura de duas
  cores da paleta 7. Mouse, foco e pressionado · resumo e "data · fonte" `#645c50` → `#474238` (`--color-neutral-800`, degrau da rampa
  existente), peso 400 mantido · melhoria a aprovar; segue a paleta 8. Pressionado · título em `--color-accent-700` · melhoria a aprovar (o protótipo não tem estado pressionado) 9. Foco de teclado · o cartão sobe e ganha sombra, fundo e texto do destaque; no protótipo o foco só desenha o anel ·
  melhoria a aprovar (vem da rodada 4) 10. Foco · anel `#683f74` em volta do cartão · adaptação aprovada (ADR-0003, ADR-0006) 11. Movimento reduzido · não sobe; sombra, fundo e texto na hora; o protótipo sobe sempre · melhoria a aprovar
  - Cartão sem destino: parado e sem cursor de mão com o mouse em cima, como no protótipo (`n.temLink`). Sem diferença.
- **Os quatro estados** (sem tela no protótipo; composição nova sobre a moldura aprovada): 12. Vazio · borboleta da liga num círculo `--color-accent-200`, título Caprasimo, apoio Figtree, botão primário
  "Acompanhar no Instagram" · melhoria a aprovar (rótulo para o Gabriel) 13. Categoria vazia · filtro na tela, borboleta menor, botão secundário "Ver todas as notícias" · melhoria a aprovar 14. Indisponível · círculo sálvia `--color-accent-2-100`, borboleta a 0,55, "Tentar de novo" primário e Instagram
  secundário · melhoria a aprovar 15. Carregando · filtro na tela e três cartões fantasma com o fundo, o raio e a sombra do cartão real, na grade real
  (3 colunas em 1280, 1 em 360 e 390), traços em tons da superfície · melhoria a aprovar
- **Contra o briefing, nos 16 prints e em 360 px:** os quatro estados parecem da família do site (borboleta da liga em
  círculo chapado, como a 404 e os contatos; Caprasimo + Figtree; botões do contrato existente); nenhuma caixa com borda
  de cartão vazio (os `antes-*` tinham; os novos não têm); nada de vermelho nem alarme, só creme, lilás claro, sálvia
  clara, roxo e neutros da paleta; a borboleta fica acima do título, nunca por cima de texto, em 360, 390 e 1280; sem
  rolagem horizontal visível em 360. Observações, não defeitos: (a) em 360 e 390 o título do vazio quebra deixando
  "ainda." sozinho na segunda linha; (b) o fantasma tem 235 px de altura e o cartão de exemplo 281 px em 360 e 390
  (medido pelo `dev-frontend`: +45,69 px), então o começo da lista não pula, mas o que vem abaixo do primeiro cartão se
  move quando a lista chega; o "não pode pular" do briefing só vale para o começo, porque a altura depende do texto de
  cada notícia.
- **Não comparado:** o hover num aparelho de toque de verdade; o carregando com o brilho em movimento (prints com
  movimento reduzido); os estados contra o protótipo, que não tem tela de estado nenhum (comparados contra o briefing e
  os `antes-*`); a prévia da Vercel (é do líder técnico).

## qa-acessibilidade

### Passagem 1 · tarefa 3.3 (retrato antes do código)

- **Arquivos:** `tests/e2e/regra-a-r1-identica.spec.ts` (novo) · `tests/e2e/retrato-da-r1/` (14 retratos: 2 modos ×
  7 larguras, gravados da `main` `18fd344`, `src/` igual ao HEAD; o cabeçalho do spec diz a origem e que só se regravam
  numa change que mude a R1, com o motivo em `REGRAVAR_RETRATO_R1`; rodada de gravação grava e falha, nunca sai verde;
  gravação recusada com `src/` diferente do HEAD).
- **Cobertura:** 6 rotas da R1 × 7 larguras × 2 modos do `SITE_PUBLICADO`, R2 desligada (servidor sem a variável nova).
  Comparado com o retrato: primeira resposta das 6 rotas, de `/noticias`, `/noticias/x`, `/noticias.rsc` e de
  `/endereco-que-nao-existe` (as três da R2 iguais ao inexistente, ao vivo); links por região (cabeçalho com menu e
  destaque, menu lateral, conteúdo com o hero, rodapé), nenhum para `/noticias`; `sitemap.xml` e `robots.txt`; árvore de
  acessibilidade (`ariaSnapshot`, texto) de cada página.
- **`npx playwright test regra-a-r1-identica`:** código 0 · 14 passed. Por largura: publicado `rotas verificadas: 6` ·
  `3 de 3 iguais a /endereco-que-nao-existe (404 → sem Location)` · `2 de 2 iguais` · `páginas verificadas: 6 de 6` ·
  129 links · 433 linhas de árvore (529 em 1280); não publicado `rotas verificadas: 6` · `3 de 3 ... (307 → /)` ·
  `2 de 2` · `páginas verificadas: 6 de 6` · 12 links · 72 linhas.
- **Prova vermelha de hoje (só na máquina, desfeita):** `"rotulo": "Sobre"` → `"Sobre a Liga"` em
  `src/lib/utils/paginas-publicas.json`; `--project=largura-1280`: código 1 · 1 failed (publicado), 1 passed (não
  publicado, que não mostra menu). Saída: `páginas verificadas: 0 de 6` ·
  `/: link sumiu: cabeçalho · "Sobre" → /sobre` · `/: link novo: cabeçalho · "Sobre a Liga" → /sobre` (idem menu
  lateral e rodapé, nas 6 páginas) · `/: árvore de acessibilidade diferente: 2 linha(s) diferente(s); a primeira, linha
12: gravado "- link \"Sobre\":" · agora "- link \"Sobre a Liga\":"`. Restaurado com `sed`;
  `git diff --exit-code -- src` código 0, sem saída.
- **`npx playwright test` inteiro:** código 0 · 761 passed · 18 skipped · 0 failed (2,7 min), com o build refeito
  depois da prova.
- **`git diff --exit-code -- src` no fim:** código 0, sem saída.
- **Verificação nova demonstrada falhando:** a regra A, diante de um rótulo do menu trocado. **O RP-12 com a trava do
  D1 removida fica para depois da 3.2** (hoje não há trava).
- **Defeitos:** nenhum (não é medição de axe/rolagem/alvos; essas ficam com a 3.5). **Sem cobertura:** a árvore da
  página de não encontrada não está no retrato (só o status e o destino); `/noticias.html` não foi pedido (o briefing
  pediu `.rsc`); não medido no WebKit.

### Passagem 2 · tarefas 3.3 (RP-12) e 3.5 (21/12/2026)

- **Veredito:** 3.3 e 3.5 cumpridas. Nenhum defeito no produto.
- **Arquivos:** novos `tests/e2e/noticias.spec.ts`, `noticias-estados.spec.ts`, `r2-ligada.ts`, `banco-falso/`
  (`servidor.mjs`, `constantes.mjs` + `.d.mts`, `iniciar-site-com-r2.mjs`, `subir.mjs`) · alterados
  `playwright.config.ts`, `scripts/medir-desempenho.mjs`, `scripts/prints-do-site.mjs` e o passo do Lighthouse do
  `ci.yml` (`R2_PUBLICADA: 'true'`).
- **O banco do e2e: um banco falso, e não o local.** O `banco-local.mjs` sempre apaga o banco no fim, e mantê-lo de pé
  pediria mudar o script e os passos do CI, além do Docker no e2e. O banco falso é um servidor Node em `127.0.0.1:3990`
  com as 3 notícias [EXEMPLO] do SQL. Duas diferenças declaradas: a 301 ganha `link_externo` em `exemplo.invalid`, e o
  sucesso volta como 203 (o Next só guarda o 200 no cache de dados, e o modo precisa trocar entre os testes). **Achado:**
  o `next build` grava `NEXT_PUBLIC_SUPABASE_URL` no código do servidor. Antes, o build local do e2e levava o endereço
  do `.env`; agora o build do e2e recebe o endereço do banco falso, e o servidor da R2, o Lighthouse e os prints não
  sobem se o build trouxer um projeto do Supabase (recusa vista: build plantado no scratchpad, `comProjetoReal: 1`).
- **A, vermelho (trava do D1 removida só na máquina: `paginasNoAr` com `|| true`):** `regra-a`, 390 e 1280, código
  1 · `2 failed · 2 passed` (o não publicado passa: o 307 cobre). Publicado: `páginas verificadas: 0 de 6` ·
  `/: link novo: cabeçalho · "Notícias" → /noticias` (e menu lateral e rodapé, nas 6) · `/sitemap.xml cita /noticias` ·
  `/noticias: primeira resposta 200 → sem Location (gravado 404 → sem Location)`. Restaurado por cópia:
  `git diff -- src | md5sum` = `427ca0d5…` antes e depois (o `status --porcelain -- src` e os arquivos novos de `src/`
  também batem).
- **B, vermelho (página ausente só na máquina: `page.tsx` com `notFound()`; tirar a pasta derruba o build pelos tipos
  velhos de `.next/dev/types`):** código 1 · `4 failed` · `páginas verificadas: 6 de 7` ·
  `/noticias: primeira resposta 404` · `opções do filtro pelo teclado com aria-current: 0 de 3`; estados:
  `larguras verificadas: 0 de 7` · `status 404, e não 200`. Restaurado por cópia, hashes iguais.
- **B, verde, por largura (7 de 7):** `páginas verificadas: 7 de 7` · `/noticias no menu: 7 de 7` · mapa 7 endereços ·
  axe 0 · 1057 alvos medidos, 0 abaixo de 44 px · 0 larguras com rolagem · 204 pedidos, 0 externos ·
  `títulos de nível 1: 1` · link do título `1 de 1` (`_blank`, `noopener noreferrer`, "(abre em nova aba)") · filtro
  `3 de 3` pelo teclado com `aria-current` só na escolhida · foco `solid 2px` contra `sem contorno` no hover, `3 de 3`.
  Estados (vazio · categoria vazia · indisponível): `7 de 7` larguras cada, status 200, a frase, 0 texto do banco, axe 0,
  267 alvos, 0 abaixo.
- **Comandos:** `npx playwright test` código 0 · antes `761 passed · 18 skipped`, 165 s · depois
  `778 passed · 18 skipped`, 218 s (+53 s; uma segunda rodada deu 220 s) · `R2_PUBLICADA=true npm run test:desempenho`
  código 0 · `/noticias` nas 3 execuções: desempenho 100/100/97, acessibilidade 100, SEO 100 (a tela final mostra os 2
  cartões) · `npm run prints:site` código 0, `páginas: 6 · prints: 12` (R2 desligada) e `7 · 14` (ligada) ·
  `npm test` código 0, `58 passed · 3303 passed` · `npm run verificar` código 0.
- **Retrato e regra A:** `git diff --stat` dos dois vem vazio, mas não prova nada, porque eles não estão rastreados. O
  md5 dos 15 arquivos é `1e18d8f4…` antes e depois, e a data de modificação é de 00:55, de antes desta passagem.
- **Instável, fora do produto:** `ECONNRESET` em `localhost:3000` (seo e ícones), 1 teste em 2 das 5 rodadas cheias
  ou filtradas com 4 servidores; 0 nas duas rodadas finais. O CI tem 1 nova tentativa, mas falha num projeto de
  largura pula o `noticias-estados`.
- **Sem cobertura:** `/noticias` no WebKit; o caminho do cache de 200; os estados com dados reais do banco local; no CI,
  o Lighthouse das 6 da R1 agora roda com a R2 ligada (menu com 7), e a R1 com a R2 desligada não tem mais Lighthouse
  (decisão para o líder técnico); prints do CI continuam com a R2 desligada (passo fora do meu escopo).

### Passagem 3 · correção do revisor (21/12/2026)

- **1. Lighthouse nos dois estados:** escolhi o mais simples, um passo só. O `scripts/medir-desempenho.mjs` mede a
  R1 (6 páginas) e o site não publicado **sempre com a R2 desligada** (`R2_PUBLICADA=false` explícito no servidor),
  como antes da change. Com `R2_PUBLICADA=true` no processo, ele acrescenta o modo "site publicado, R2 ligada", só com
  `/noticias`, lendo o banco falso. O passo do `ci.yml` continua com `R2_PUBLICADA: 'true'` e mede as duas
  configurações. O comentário de `ci.yml:186` foi corrigido: o build medido é o do passo do e2e (o Playwright compila
  de novo, com o banco falso), e não o do passo Build. `R2_PUBLICADA=true npm run test:desempenho`: código 0 ·
  `R2 desligada: páginas medidas: 6 de 6` · as 6, nas 3 execuções: desempenho 100, acessibilidade 100, SEO 100 ·
  não publicado `1 de 1`: 100 / 100 / SEO 66 (só impresso) · `R2 ligada: páginas medidas: 1 de 1` · `/noticias`:
  desempenho 97/100/100, acessibilidade 100, SEO 100.
- **2. RP-12 que faltava (só na máquina, desfeito):**
  - (a) `supabase/migrations/9999_prova_rp12_desfazer.sql` com `add column prova_rp12` em `noticias`, sem concessão.
    `migracoes-de-acesso.test.mjs`: código 1 · `1 failed | 15 passed (16)` ·
    `noticias: o público lê todas as colunas menos autor_id` · `-   "prova_rp12"`. Apaguei o arquivo (0 arquivos
    `prova` na pasta) e o teste deu `16 passed`.
  - (b) `regras.ts` com `'Notícias da liga'` trocado por `'Notícias da Liga'`: código 1 · `1 failed | 21 passed (22)` ·
    `os rótulos provisórios da Q3 (b)`.
  - (c) `conteudo.ts` com `vazio` trocado por `'Nenhuma notícia publicada.'`: código 1 · `1 failed | 1 passed (2)` ·
    `são os aprovados na Q4 (a)`.
  - Restaurei por cópia. `git diff -- src | md5sum` deu `427ca0d5343b7a0ee677c0909cc7f8ef` antes e depois, e o
    `status --porcelain -- src` e os arquivos novos de `src/` também batem.
- **3.** Corrigi só o comentário do cabeçalho de `regra-a-r1-identica.spec.ts` (a 3000 e a 3001 sobem com
  `R2_PUBLICADA='false'` explícito). Nenhuma asserção mudou. O md5 dos 14 retratos é `3456daa7…` antes e depois.
- **Comandos:** `npx playwright test` código 0 · `778 passed · 18 skipped` · 212 s · `páginas verificadas: 7 de 7` nas 7
  larguras, regra A `6 de 6` nas 14, estados `7 de 7` nos 3 · `npm test` código 0, `58 passed · 3303 passed` ·
  `npm run verificar` código 0, depois de o Prettier devolver o fim de linha LF ao `ci.yml`.
- **Sem cobertura:** não rodei o `test:desempenho` sem a variável, que mede só as duas primeiras configurações.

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

### Leitura de antes da passagem do `especificador` (Portão 1, 21/12/2026)

| Leitura                                                                                      | Saída                                                                                                                                                                                                                                 |
| -------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `git status --porcelain` (antes de criar a pasta da change)                                  | vazia                                                                                                                                                                                                                                 |
| `git diff --cached --name-only`                                                              | vazia                                                                                                                                                                                                                                 |
| `git rev-parse HEAD`                                                                         | `18fd344acfd36bff10376809815c7c2174581e7f`                                                                                                                                                                                            |
| `git rev-list --all --count`                                                                 | `199`                                                                                                                                                                                                                                 |
| `git ls-remote origin claude/project-thread-bnu3rp`                                          | vazia (a branch é só local)                                                                                                                                                                                                           |
| `git ls-remote origin refs/heads/main`                                                       | `18fd344acfd36bff10376809815c7c2174581e7f	refs/heads/main`                                                                                                                                                                             |
| conjunto `21128245` (`gh api 'repos/Liga-Academica-Liacup/portal-liacup/rulesets/21128245'`) | `active · 0 · never · deletion,non_fast_forward,pull_request,required_status_checks`; `has("bypass_actors")` = `true`                                                                                                                 |
| `node scripts/conferir-ambiente-local.mjs --change pagina-noticias`                          | código 0 · `arquivos comparados: 21 · iguais à main: 20 · diferentes: 1 (aceitos por decisão: 1) · regras de exclusão: 0 · ganchos do Git ativos: 0 · chaves do .git/config: 18 (fora da lista: 0) · ganchos do Claude Code: ligados` |

## Líder técnico — item 2 do briefing: que projeto do banco cada ambiente da Vercel lê

Leitura feita em 21/12/2026, só leitura, sem imprimir valor de chave.

- **Não consegui ler pela máquina.** Não há CLI da Vercel instalada (`which vercel`: ausente; `npx --no-install vercel`:
  `npx canceled due to missing packages`), não há pasta `.vercel/` no repositório, e instalar a CLI e entrar na conta é
  passo do Gabriel (painéis externos e conta, acordo §2). Nenhuma forma da lista fechada da §5 lê as variáveis da Vercel.
- **O site também não entrega o endereço.** A política de conteúdo (`src/lib/utils/politica-de-conteudo.ts`) tem
  `connect-src 'self'`, sem o host do Supabase, e nenhuma página da `main` lê o banco, então nem os cabeçalhos da forma do
  `curl` nem o pacote do navegador dizem que projeto cada ambiente usa.
- **O que a máquina diz, para comparar com o painel.** O `.env` local tem dois projetos, pelos quatro primeiros
  caracteres do ref (o endereço não é segredo, `.env.example`): `NEXT_PUBLIC_SUPABASE_URL` = `yrmi…` (produção) e
  `SUPABASE_TESTE_URL` = `obzl…` (teste). O README (linhas 992 a 997) e o `.env.example` (linhas 26 a 29) registram só o
  `SITE_PUBLICADO` por ambiente da Vercel, e nada sobre o banco.
- **Conclusão:** não verificado. Vai como pedido ao Gabriel no Portão 1: no painel da Vercel, _Settings › Environment
  Variables_, para `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY`, dizer em que ambiente cada uma existe
  (Production, Preview geral, Preview só da `release/1.0.0`) e os quatro primeiros caracteres do ref no endereço de cada
  uma. A homologação lendo `obzl…` quer dizer que a liga vê os dados de exemplo no link compartilhável.

## Líder técnico — item 3 do briefing: o cache da leitura (Q1 (a) da change anterior)

**Leitura do código, Next 16.4.6, `node_modules/next/dist/server/lib/patch-fetch.js`:**

- linha 430: `const hasUnCacheableHeader = initHeaders.get('authorization') || initHeaders.get('cookie');`
- linha 450: `let autoNoCache = Boolean((hasUnCacheableHeader || isUnCacheableMethod) && (revalidateStore == null ? void 0 : revalidateStore.revalidate) === 0);`
- O cabeçalho `authorization` só desliga o cache (`autoNoCache`) quando o `revalidate` da rota é `0`. O cliente de
  leitura pública passa `next: { revalidate: 300 }` no próprio `fetch` (`src/lib/supabase/servidor.ts`), e com valor
  explícito o motivo do cache fica `revalidate: 300`.
- O `@supabase/supabase-js` 2.112.3 manda o cabeçalho: `fetchWithAuth` (`dist/index.cjs`, linhas 296 a 299) põe
  `Authorization: Bearer <token>`, e sem sessão o token é a própria chave (`_getAccessToken`, linha 799).

**Medição (21/12/2026), fora do repositório.** Um app Next mínimo em
`C:\Users\gabri\AppData\Local\Temp\claude\s\926767136490\scratchpad\sonda-cache`, com o `node_modules` do portal (mesmo
Next 16.4.6 e mesmo supabase-js), o layout com `await connection()` (como o layout do portal), a página com
`createClient` e o mesmo `fetch` com `next: { revalidate }` do cliente de leitura pública, e um banco falso em
`127.0.0.1:54999` que conta os acessos, registra se o pedido veio com `authorization` e responde `[{"id": <contador>}]`.
`next build --webpack` (o Turbopack recusou o `node_modules` ligado por junção; o cache do `fetch` é do servidor, e não do
empacotador) e `next start`. Saída literal:

```
A. cache frio, banco fora: ERRO  TypeError: fetch failed
B1. banco no ar: DADOS [{"id":1}]
B2. banco no ar, de novo: DADOS [{"id":1}]
C. banco fora, cache quente (<300s): DADOS [{"id":1}]
acessos ao banco:
1 GET /rest/v1/noticias?select=id com-authorization
```

Com `revalidate` de 5 s, para ver a resposta vencida:

```
D1. banco no ar: DADOS [{"id":101}]
D2. banco fora, vencida: DADOS [{"id":101}]
D3. banco fora, de novo: DADOS [{"id":101}]
D4. banco de volta: DADOS [{"id":101}]
D5. de novo: DADOS [{"id":201}]
101 GET /rest/v1/noticias?select=id com-authorization
201 GET /rest/v1/noticias?select=id com-authorization
```

Com o banco respondendo 503 (como um projeto pausado):

```
E0. frio, banco responde 503: ERRO  pausado
E1. banco no ar: DADOS [{"id":301}]
E2. banco com 503, vencida: DADOS [{"id":301}]
E3. banco com 503, de novo: DADOS [{"id":301}]
E4. banco com 503, vencida de novo: DADOS [{"id":301}]
1 GET /rest/v1/noticias?select=id com-authorization
2 GET /rest/v1/noticias?select=id com-authorization
3 GET /rest/v1/noticias?select=id com-authorization
4 GET /rest/v1/noticias?select=id com-authorization
301 GET /rest/v1/noticias?select=id com-authorization
401 GET /rest/v1/noticias?select=id com-authorization
402 GET /rest/v1/noticias?select=id com-authorization
403 GET /rest/v1/noticias?select=id com-authorization
```

**O que isso diz:**

1. O Next guarda o `fetch` com `authorization` numa rota dinâmica: dois pedidos, um acesso ao banco (B1, B2).
2. Cache quente, banco fora: a página mostra a última resposta boa (C).
3. Cache vencido, banco fora ou com 503: a página continua mostrando a última resposta boa, e a atualização falha em
   segundo plano (D2, D3, E2 a E4). Volta o banco, o primeiro pedido ainda serve a antiga e dispara a atualização, e o
   seguinte já mostra a nova (D4, D5). Resposta que não é 200 não substitui a guardada.
4. Cache frio, banco fora ou com 503: a leitura falha (A, E0), e a camada devolve `indisponivel`. No 503, o supabase-js
   refez o pedido 4 vezes (acessos 1 a 4); a camada da change anterior corta em 5 s.
5. **O cache de 5 min vale. Não há Qn.**

**Limites, ditos:** medido com `next start` local, com o cache em disco (`.next/cache/fetch-cache`), que sobrevive a
reinício. Na Vercel o cache de dados é o dela, e não foi medido lá; a medida na prévia fica como tarefa da change, com a
página. O "cache frio" na Vercel acontece logo depois de implantar ou quando o cache dela expira.

### Passagem 1 do `especificador` (Portão 1, 21/12/2026)

- **Depois da passagem:** `git status --porcelain` só `?? openspec/changes/pagina-noticias/` (10 arquivos, todos da
  pasta da change) · índice vazio, igual · `HEAD` `18fd344acfd36bff10376809815c7c2174581e7f`, igual · `git rev-list --all
--count` `199`, igual · branch ausente no remoto, igual · `main` remota `18fd344acfd36bff10376809815c7c2174581e7f`,
  igual · conjunto `21128245` `active · 0 · never · deletion,non_fast_forward,pull_request,required_status_checks`,
  `has("bypass_actors")` `true`, igual · `conferir-ambiente-local` código 0, mesma saída de antes.
- **Arquivos fora do escopo:** nenhum.
- **O que corrigi depois:** o agente não tinha terminal e não validou. O `openspec validate --all --strict` deu 1 falha (dois
  requisitos com mais de 500 caracteres); encurtei os dois textos, sem tirar regra que os cenários não cubram. O Prettier
  oscilava no `tasks.md` (código entre crases partido entre linhas); juntei os quatro trechos numa linha cada.

## Líder técnico — tarefa 1.1, o registro literal

### A entrega final da `leitura-de-noticias-e-eventos` (ponte, 20/12/2026 23:40)

Fonte: `C:\Projetos\liacup-ponte\historico\2026-12-20-2340-leitura-de-noticias-e-eventos-entrega-final.md`, seções 2, 3 e 5, literais:

```markdown
**2. Para o gestor conferir**

Branch `main` · HEAD `18fd344acfd36bff10376809815c7c2174581e7f` · PR 40 incorporado · artefatos: `openspec/changes/archive/2026-12-20-leitura-de-noticias-e-eventos/`

Lado do GitHub: `main` remota `18fd344acfd36bff10376809815c7c2174581e7f` · PR 40 `MERGED`, `headRefOid` `bd60746cdde4c45e2c884c085ff143d84dc9cb2b` (igual ao sha aprovado), commit de merge `18fd344acfd36bff10376809815c7c2174581e7f`, base `main` · conjunto `21128245` `active · 0 (o campo veio) · never · deletion,non_fast_forward,pull_request,required_status_checks`, igual às leituras anteriores.

**3. Evidência**

| Comando                                                                                            | Código de saída | Contadores                                                                                                     |
| -------------------------------------------------------------------------------------------------- | --------------- | -------------------------------------------------------------------------------------------------------------- |
| `gh pr view 40`, antes do merge                                                                    | 0               | `bd60746cdde4c45e2c884c085ff143d84dc9cb2b main OPEN`                                                           |
| `gh pr merge --merge --delete-branch --match-head-commit bd60746cdde4c45e2c884c085ff143d84dc9cb2b` | 0               | `8aacc50..18fd344`, avanço rápido local, 37 arquivos                                                           |
| `gh pr view 40`, depois do merge                                                                   | 0               | `MERGED bd60746cdde4c45e2c884c085ff143d84dc9cb2b 18fd344acfd36bff10376809815c7c2174581e7f main`                |
| pais do commit de merge                                                                            | 0               | `8aacc50cacedc34d15d8c5e8ace3df70b756deef bd60746cdde4c45e2c884c085ff143d84dc9cb2b`                            |
| `git ls-remote origin refs/heads/claude/project-thread-ohp006`                                     | 0               | saída vazia: a branch remota foi apagada                                                                       |
| CI do push na `main`, execução `50713569788`, `18fd344`                                            | `success`       | Verificacoes (16m13s) · Build para a barreira da chave · Chave fora do pacote · Tipos do banco: os 4 `success` |
| `git status --porcelain` na `main`                                                                 | 0               | 0 linhas; HEAD igual ao remoto                                                                                 |

Sem contagem do banco: a change não cria conta nem grava dado pessoal.

**5. Desvios do briefing e incompleto**

- Dito: no `Verificacoes` da `main`, o Playwright marcou 1 teste como instável (`flaky`): `tests/e2e/interruptor.spec.ts:287`, largura 1280, o `GET /vitrine` com `socket hang up` na primeira tentativa, verde na repetição; 746 passaram, 18 pulados. A change não mexe no interruptor nem em tela; no PR (`50711198338`) e na máquina (747 passaram) ele passou. Não corrigi nada: fica anotado, e se voltar a aparecer vira change.
- Dito: a referência local `origin/claude/project-thread-ohp006` fica no disco até o próximo `git fetch --prune`, que a barreira não libera.
```

### A conferência do gestor (ponte, 20/12/2026 23:55)

Fonte: `C:\Projetos\liacup-ponte\historico\2026-12-20-2355-pagina-noticias-briefing-acrescimo.md`, primeiro parágrafo, literal:

> A `leitura-de-noticias-e-eventos` está fechada. Conferido pelo gestor: `main` local e remota em `18fd344acfd36bff10376809815c7c2174581e7f`, com os pais `8aacc50` e `bd60746` (o sha aprovado); árvore limpa; PR 40 `merged` com esse commit; pela API pública, a execução `50713569788` da `main` com os 4 jobs verdes. O teste instável do interruptor (`interruptor.spec.ts:287`, `socket hang up`) fica anotado: se voltar a aparecer em qualquer CI desta change, registre no relatório com a execução, e na segunda vez vira Qn.

### A decisão do Gabriel sobre a chave (20/12/2026 23:52, trazida pelo gestor na ponte, 20/12/2026 23:55)

Fonte: o mesmo arquivo, seção "Decisão do Gabriel (acréscimo de 20/12/2026 23:55)", literal:

> A condição da chave secreta de produção no `.env` (Gabriel, 20/12/2026 15:38: "a chave secreta de produção no .env também volta a bloquear antes de ir ao ar a primeira página que lê o banco de produção") ficou com o momento esclarecido. Perguntei se "ir ao ar" vale como a página aparecer em produção, no lançamento da R2, ou como o merge na `main`. Resposta do Gabriel, 20/12/2026 23:52, literal: "pode ser o momento 2".
>
> Momento 2 é o lançamento da R2, com a página visível ao público em produção. Então o merge da `pagina-noticias` não espera a chave sair do `.env`; a chave sai do alcance dos agentes antes do lançamento da R2 ou da `seguranca-do-painel`, o que vier primeiro. Entra no registro da primeira tarefa e na linha da chave secreta na §6 do `SEGURANCA.md`, literal e com a fonte. A regra A do briefing (a página escondida até a R2) é o que sustenta essa leitura: se a página puder aparecer em produção antes do lançamento da R2, vem a mim.

Escrita na §6 do `docs/SEGURANCA.md`, linha da chave secreta de produção (versão 3.18).

### O Portão 1 aprovado, com as decisões e a leitura do item 2 pelo gestor (ponte, 21/12/2026 00:35)

Fonte: `C:\Projetos\liacup-ponte\historico\2026-12-21-0035-pagina-noticias-portao-1-aprovado.md` (igual ao `para-o-dev.md`, `diff` vazio), seções "Item 2", "Decisões" e o parágrafo dos desvios, literais:

```markdown
## Item 2 (passo 1 do Gabriel): lido pelo gestor

Li eu mesmo, em 21/12/2026 por volta de 00:30, no painel da Vercel (time `liacup1`, projeto `portal-liacup`, _Settings › Environment Variables_, abas Project e Shared), sem abrir valor nenhum. **Não existe `NEXT_PUBLIC_SUPABASE_URL` nem `NEXT_PUBLIC_SUPABASE_ANON_KEY` em nenhum ambiente.** A única variável do projeto é `SITE_PUBLICADO`, só em Preview. Não há variável compartilhada ligada. O "Enable access to System Environment Variables" está marcado.

Então hoje nenhum ambiente da Vercel lê banco nenhum: nem produção, nem homologação, nem prévias de branch. Registre isso na 1.1 no lugar da resposta do passo 1, que sai da lista do Gabriel.

## Decisões

- **Q1: (a).** Um segundo interruptor, só da R2, que liga só com `true`. Regra junto: antes de qualquer atualização da `release/1.0.0` que leve esta change, você confere na prévia da homologação que `/noticias` responde 404 e que o menu é o de hoje. Se a exceção da `release/1.0.0` não valer por cima da geral, para e vem a mim; aí a (c) entra.
- **Q2: (a).** As prévias leem o projeto de teste. Como hoje elas não leem nada, o passo 2 do Gabriel passa a ter também as duas variáveis do banco na Preview geral, com o projeto de teste (`obzl…`). Produção continua sem as duas até o lançamento da R2.
- **Q3: (b).** As duas categorias ficam provisórias. Eu levo à liga pelo documento de solicitação de insumos, junto com os textos da Q4, depois do Portão 2, com os textos finais.
- **Q4: (a).** Os textos ficam provisórios e vão à liga com a Q3, com a exceção dita na spec `seo` para a descrição de `/noticias`.
- **Q5: (b).** A coluna de fonte, texto livre e opcional, na mesma migração.
- **Q6: (a).** Sem imagem até a R3. A política de conteúdo fica igual.
- **Q7: (a).** A migração em produção depois do Portão 2 e antes do merge, a partir do sha aprovado. Se qualquer coisa mudar no PR depois da migração, para e vem a mim antes de outro commit.

Desvios aceitos: o `validate --strict` acertado por você; o item 8 pela metade (o inventário fica para a próxima change que o tocar); o registro na 1.1; o filtro por links com endereço próprio, a data sem conversão de fuso, o limite de 50 e a variável nova no README sem tocar o `.env.example`.
```

A leitura do item 2 pelo gestor fica no lugar da resposta do passo 1 do Gabriel, que sai da lista dele (gestor, acima). Com ela, a Q2 (a) aprovada não é contradita: hoje nenhum ambiente lê banco, e o passo 2 ganha as duas variáveis do banco na Preview geral, com o projeto de teste.

## Líder técnico — passagens do `dev-dados` (tarefa 2.1, duas rodadas)

- **Depois das duas rodadas:** `git status --porcelain` com `scripts/verificar-rls/lista-nominal.mjs`,
  `supabase/dados-de-exemplo.sql`, `supabase/migrations/0017_categoria_e_fonte_das_noticias.sql`,
  `tests/banco/ciclo-de-vida.test.ts`, `tests/banco/leitura-publica.test.ts`, `tests/politicas/colecoes.ts`,
  `tests/politicas/categoria-e-fonte.test.ts` e, na rodada 2, com o escopo ampliado por mim,
  `tests/barreiras/migracoes-de-acesso.test.mjs` e `tests/barreiras/producao-sem-exemplo.test.mjs`; mais
  `docs/SEGURANCA.md` e a pasta da change, que eram meus antes · índice vazio · `HEAD` `18fd344`, 199 commits, branch
  ausente no remoto, `main` remota `18fd344`, conjunto `21128245` igual (`active · 0 · never ·
deletion,non_fast_forward,pull_request,required_status_checks`, campo presente) · `conferir-ambiente-local` código 0.
- **Arquivos fora do escopo:** nenhum. Os dois de `tests/barreiras/` entraram por decisão minha na rodada 2: são a
  consequência direta da 0017 (a contagem de migrações e a leitura das concessões só da 0016).
- **Os tipos não foram gravados pelo `dev-dados`.** O `npm run banco:tipos` só regera da produção; o gerador local
  (`supabase gen types typescript --local`, CLI 2.115.0) trouxe, além das 6 linhas das duas colunas, diferenças de versão do
  gerador (sem o bloco `__InternalSupabase`, sem `ComputedFields: never` em 13 tabelas, genéricos sem parênteses). Ele
  parou, como mandei. Decisão minha, pelo D3 ("os tipos são escritos para conferir com o banco local"): as 6 linhas das
  colunas entram à mão sobre o arquivo da `main`, na 3.1, pelo `dev-frontend` (escopo `src/`), porque o `dev-dados` já
  usou as duas rodadas. A conferência contra a produção é o job `Tipos do banco`, depois da migração do Gabriel (Q7 (a)).

## Líder técnico — tarefa 2.2, o projeto de teste

| Comando                                                        | Código | Contadores                                                                                                                                                                                                                                                                                         |
| -------------------------------------------------------------- | ------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run test:banco`, antes da migração (vermelho esperado)    | 1      | `Test Files 8 failed \| 2 passed (10)` · `Tests 24 failed \| 37 passed \| 344 skipped (405)`; os 16 de `categoria-e-fonte.test.ts` e os arquivos que gravam notícia com `categoria` (preparação falha sem a coluna, e o arquivo pula o resto)                                                      |
| `npm run banco:migrar -- --projeto teste`                      | 0      | `Applying migration 0017_categoria_e_fonte_das_noticias.sql...` · `=== EXECUTADO — migrar, TESTE ===`                                                                                                                                                                                              |
| `npm run banco:semear -- --projeto teste`, duas vezes seguidas | 0 e 0  | `=== EXECUTADO — semear, TESTE ===` nas duas                                                                                                                                                                                                                                                       |
| `node scripts/nomes-no-banco.mjs`, depois das duas cargas      | 0      | TESTE: noticias 3, eventos 2, conteudos_educativos 2, projetos 4, materiais 2, leituras 3, faq 8, ligantes 0, docentes 0, galeria_albuns 1, galeria_fotos 2, mensagens 1, controle_de_origem 1, contas 0, baldes 0, arquivos 0 · PRODUCAO: tudo 0 · `contagens: 32 · medidas: 32 · não medidas: 0` |
| `npm run test:banco`, depois                                   | 0      | `celulas verificadas: 433 · de permissao: 97 · de recusa: 336` · `Test Files 10 passed (10)` · `Tests 405 passed (405)`                                                                                                                                                                            |
| `npm run banco:rls`                                            | 0      | `=== VERIFICADO — TESTE — projeto obzl… ===` · `328 fatos do catalogo, iguais aos da lista nominal.` · `esquemas lidos: public, graphql_public, privado · GraphQL desligado`                                                                                                                       |

- **Desvio:** a soma de linhas foi contada só depois da segunda carga, e não depois de cada uma. As notícias (3) e os
  eventos (2) são os do arquivo de exemplo, sem duplicata, então a segunda carga não somou linha.
- O identificador do projeto de teste vai mascarado (`obzl…`), como pede a regra das tarefas.

## Líder técnico — passagem do `qa-acessibilidade` (tarefa 3.3, retrato antes do código)

- **Depois da passagem:** `git status --porcelain` acrescenta só `tests/e2e/regra-a-r1-identica.spec.ts` e
  `tests/e2e/retrato-da-r1/` (14 retratos) · `git diff --exit-code -- src` código 0 · índice vazio · `HEAD` `18fd344`,
  199 commits, branch ausente no remoto, `main` remota `18fd344`, conjunto `21128245` igual · `conferir-ambiente-local`
  código 0, com `chaves do .git/config: 19 (fora da lista: 0)`, antes 18.
- **A chave a mais do `.git/config`:** `branch.claude/project-thread-bnu3rp.vscode-merge-base = origin/main`, escrita pelo
  VS Code aberto na máquina (as outras branches têm a mesma chave), e não por agente. Está na lista aceita do script.
- **Arquivos fora do escopo:** nenhum.
- **Dito:** o agente tentou restaurar pelo Git o `src/lib/utils/paginas-publicas.json` depois da prova vermelha; a
  barreira recusou antes de rodar (subagente só lê o Git), e ele restaurou com `sed`. `git diff --exit-code -- src` saiu
  0 depois. A recusa funcionou como devia; nenhuma escrita no Git aconteceu.
- **A 3.3 fica aberta:** falta o RP-12 com a trava do D1 removida, depois da 3.2.

## Líder técnico — passagem do `dev-frontend` (tarefas 3.1, 3.2 e 3.4)

- **Depois da passagem:** `git status --porcelain` acrescenta `README.md`, `playwright.config.ts` e arquivos de `src/`
  (21 alterados ou novos, entre eles `src/proxy.ts`, `src/lib/supabase/`, `src/lib/utils/`, `src/features/noticias/`,
  `src/app/(site)/(publicas)/noticias/`, `src/estilos/tokens.css` só com 21 linhas acrescentadas e 0 removidas) · os
  retratos e o teste da regra A sem mudança (`git diff --stat` vazio neles) · índice vazio · `HEAD` `18fd344`, 199 commits,
  branch ausente no remoto, `main` remota `18fd344`, conjunto `21128245` igual · `conferir-ambiente-local` código 0.
- **Arquivos fora do escopo:** nenhum. O `playwright.config.ts` (`R2_PUBLICADA: 'false'` nos dois servidores) é a
  configuração do e2e que o D14 dá ao `dev-frontend`.
- **Dito:** na primeira execução do `npx playwright test`, o projeto `webkit-390` caiu
  (`worker process exited unexpectedly (code=3221226505)`), sem asserção falhando; a execução inteira seguinte deu
  `761 passed · 18 skipped`. Não é o teste instável do interruptor anotado pelo gestor (`interruptor.spec.ts:287`).
- **Decisão minha, para a 3.5:** o `scripts/medir-desempenho.mjs` e o `scripts/prints-do-site.mjs` leem a lista única
  crua e passariam a pedir `/noticias` com a R2 desligada. A correção vai à `qa-acessibilidade` na 3.5, com o escopo
  ampliado a esses dois scripts e às partes de e2e e Lighthouse do `ci.yml` e do `playwright.config.ts`.

## Líder técnico — passagem 2 da `qa-acessibilidade` (tarefas 3.3, RP-12, e 3.5)

- **Depois da passagem:** `git status --porcelain` acrescenta `.github/workflows/ci.yml` (6 linhas, só o passo do
  Lighthouse com `R2_PUBLICADA: 'true'`), `scripts/medir-desempenho.mjs`, `scripts/prints-do-site.mjs`, o
  `playwright.config.ts` e, em `tests/e2e/`, `noticias.spec.ts`, `noticias-estados.spec.ts`, `r2-ligada.ts` e
  `banco-falso/` · `git diff -- src | md5sum` `427ca0d5343b7a0ee677c0909cc7f8ef`, igual ao que o agente registrou antes das
  provas · índice vazio · `HEAD` `18fd344`, 199 commits, branch ausente no remoto, `main` remota `18fd344`, conjunto
  `21128245` igual · `conferir-ambiente-local` código 0.
- **Arquivos fora do escopo:** nenhum; os dois scripts, o `ci.yml` e o `playwright.config.ts` pelo escopo que ampliei.
- **Desvio:** o e2e e o Lighthouse com a R2 ligada usam um banco falso local (`tests/e2e/banco-falso/`, `127.0.0.1:3990`),
  com as 3 notícias [EXEMPLO] do arquivo de exemplo, e não o banco local (o D11 dizia "banco local com exemplos"): o
  `scripts/banco-local.mjs` sempre apaga o banco no fim. O banco de verdade é coberto pela suíte de banco (2.1, 2.2).
- **Achado do agente, que fica:** o `next build` grava o `NEXT_PUBLIC_SUPABASE_URL` no código do servidor; o build do e2e
  agora recebe o endereço do banco falso, e o servidor da R2, o Lighthouse e os prints recusam subir com build que traga
  um projeto do Supabase.
- **Desvio:** no CI, o Lighthouse das seis páginas da R1 passa a rodar com a R2 ligada (menu com 7 links); a R1 com a R2
  desligada é coberta pelo teste da regra A.
- **Instável, registrado:** `ECONNRESET` em `localhost:3000` em 1 teste, em 2 de 5 rodadas cheias (testes de seo e de
  ícones), na máquina; as duas rodadas finais limpas. Não é o `interruptor.spec.ts:287`.

## Líder técnico — tarefa 4.1 e passagem do `guardiao-visual` (tarefa 3.6)

- **4.1, feita por mim antes da passagem do guardião:** `docs/SEGURANCA.md` versão 3.18 (§3 R2: a primeira rota que lê
  o banco, o interruptor da R2, as colunas, a política de conteúdo igual, a conferência do gestor sobre a Vercel e os
  dois riscos novos) e a linha da `pagina-noticias` no PLANO, com as pendências da liga (Q3, Q4). Verificar:
  `grep -c -F 'pagina-noticias' docs/SEGURANCA.md` = 5; `prettier --check` nos dois, 0.
- **Depois da passagem do guardião:** `git status --porcelain` só acrescenta a pasta `prints/` da change (14 lados a
  lado), dentro da pasta da change · os dois documentos com o mesmo md5 de antes (`910f8d91…`, `6ae13461…`) ·
  `git diff -- src | md5sum` `427ca0d5…`, igual · índice vazio · `HEAD` `18fd344`, 199 commits, branch ausente no
  remoto, `main` remota `18fd344`, conjunto `21128245` igual · `conferir-ambiente-local` código 0.
- **Arquivos fora do escopo:** nenhum. O `npm run build` do guardião trocou o `.next/`, que o Git ignora.
- **Dito:** a barreira recusou ao guardião um `git archive` do `HEAD` (para fotografar a `main`), e ele comparou as seis
  páginas da R1 com os prints arquivados das últimas changes de tela; as diferenças achadas vêm de commits que já estão
  na `main` (`ba03f1b`, `pagina-contato`). A prova em pixel contra a `main` fica não medida; a árvore e os links, pelo
  teste da regra A.
- **Três melhorias a aprovar**, que vão ao Portão 2 como Qn (mudar a estrutura visual do protótipo é decisão do Gabriel):
  sem área de imagem (Q6 (a), já decidida pelo gestor), o sublinhado na opção escolhida do filtro, e o título como link
  em vez do cartão inteiro, sem levantar no hover.
- **Achado do guardião:** no primeiro acesso depois de o servidor subir, o `prints:site` fotografou "Carregando as
  notícias." no lugar dos cartões (1 em 1 a frio, 0 em 2 depois). Não é defeito da página; o script não espera o
  conteúdo. Fica como desvio dito para os prints do CI.

## Líder técnico — tarefa 4.2, as verificações inteiras (antes do `revisor`)

| Comando                                                                                                                               | Código | Contadores                                                                                                                                                                                                      |
| ------------------------------------------------------------------------------------------------------------------------------------- | ------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run verificar`                                                                                                                   | 0      | barreira 3: `660 arquivo(s) varridos, 31 deles entregues ao navegador` · `nenhuma ocorrencia do valor nem do nome da chave de servico`                                                                          |
| `npm test`                                                                                                                            | 0      | `Test Files 58 passed (58)` · `Tests 3303 passed (3303)`                                                                                                                                                        |
| `npx playwright test`                                                                                                                 | 0      | `778 passed (3.7m)` · `18 skipped`                                                                                                                                                                              |
| `npm run test:banco:local`, primeira vez                                                                                              | 1      | `Tests 1 failed \| 404 passed (405)`: `leitura-publica.test.ts:280` esperava as chaves da notícia sem `categoria` e `fonte` (consequência da 3.1)                                                               |
| `npm run test:banco`, primeira vez                                                                                                    | 1      | o mesmo caso, `Tests 1 failed \| 404 passed (405)`                                                                                                                                                              |
| correção: rodada 2 do `dev-frontend`, escopo ampliado por mim só a `tests/banco/leitura-publica.test.ts` (3 linhas a mais, 1 a menos) | —      | depois: `git diff -- src \| md5sum` igual (`427ca0d5…`), índice vazio, `HEAD` `18fd344`, 199 commits, branch ausente no remoto, `main` remota `18fd344`, conjunto `21128245` igual, `conferir-ambiente-local` 0 |
| `npm run test:banco:local`, depois (pelo agente)                                                                                      | 0      | `Tests 405 passed (405)` · `=== VERIFICADO — LOCAL — banco local ===`                                                                                                                                           |
| `npm run test:banco`, depois                                                                                                          | 0      | `celulas verificadas: 433 · de permissao: 97 · de recusa: 336` · `Test Files 10 passed (10)` · `Tests 405 passed (405)`                                                                                         |
| `npm run banco:rls`                                                                                                                   | 0      | `=== VERIFICADO — TESTE — projeto obzl… ===` · `328 fatos do catalogo, iguais aos da lista nominal.`                                                                                                            |
| `npx --no-install openspec validate --all --strict`                                                                                   | 0      | `Totals: 17 passed, 0 failed (17 items)`                                                                                                                                                                        |

## Líder técnico — revisor, rodada 1 (reprovado) e correções

- **Veredito do `revisor`, rodada 1:** reprovado, 2 achados que bloqueiam e 7 que não bloqueiam (resumo; o relatório não
  transcreve a resposta do agente):
  1. Bloqueia: `ci.yml`, o Lighthouse só com a R2 ligada deixava as seis páginas da R1 sem medida na configuração de
     produção (verificação do CI afrouxada). **Corrigido** pela passagem 3 da `qa-acessibilidade`: o
     `medir-desempenho.mjs` mede a R1 sempre com a R2 desligada, e `/noticias` à parte quando a R2 vem ligada; 6 de 6
     páginas da R1 com 100 nas três notas.
  2. Bloqueia: faltava o delta da spec `seo` com a exceção da descrição de `/noticias` (Q4 (a)). **Corrigido** pela
     rodada 2 do `especificador` (`specs/seo/spec.md`, 1 requisito modificado, 6 cenários); `openspec validate --all
--strict` 17 passed.
  3. RP-12 sem vermelho em `regras.test.ts`, `conteudo.test.ts` e `migracoes-de-acesso.test.mjs`: **feito** na passagem 3
     da `qa-acessibilidade` (os três vistos vermelhos e restaurados; `git diff -- src | md5sum` igual).
  4. "Filtrar notícias por categoria" fora da lista da Q4: já está nas pendências da liga, na linha do PLANO ("o nome do
     filtro"). Sem mudança.
  5. README sem as duas variáveis do banco: **corrigido** pela rodada 3 do `dev-frontend`.
  6. Três pontos só na unidade (`/noticias.html`, banco não consultado, R2 ligada com site não publicado): ficam na
     unidade (`proxy.test.ts`), dito como não coberto por e2e.
  7. `PAGINAS_PUBLICAS` congelada pelo ambiente na importação: fica, dito; o site usa `paginasNoAr()` e o e2e da R1 sobe
     com `R2_PUBLICADA=false` explícito.
  8. Registros: a 3.3 marcada, o modelo que sobrava na seção da `qa` apagado, o comentário da regra A e o do `ci.yml`
     corrigidos.
  9. Segunda trava na página: não feita, porque o D1 aprovado põe a trava no proxy; fica como observação.
- **Avaliado pelo `especificador` e decidido por mim:** os sete requisitos da spec `seo` que falam em "lista única" ficam
  como estão (opção (a) dele), porque o requisito da `publicacao-do-site` desta change diz, mais específico, que a página
  fora do ar não aparece no mapa nem no menu; vai ao Portão 2 como desvio dito.
- **Depois das três passagens de correção:** índice vazio · `HEAD` `18fd344`, 199 commits · branch ausente no remoto ·
  `main` remota `18fd344` · conjunto `21128245` igual · `conferir-ambiente-local` 0 · `git diff -- src | md5sum`
  `427ca0d5…`, igual · os dois documentos com o mesmo md5 · nenhuma migração plantada em `supabase/migrations/` (a última
  é a `0017`). Arquivos fora do escopo: nenhum.

## Líder técnico — revisor, rodada 2 (aprovado)

- **Veredito do `revisor`, rodada 2, invocação nova e só sobre a correção:** aprovado, 0 que bloqueia, 1 observação
  (`scripts/medir-desempenho.mjs:108-111`: quando o banco falso não sobe, a mensagem diz "NÃO VERIFICADO — desempenho
  com a R2 ligada", mas o script sai antes de medir também a R1; o código de saída 1 está certo). Fica, dita.
- **Conferido por mim, que o revisor não tem terminal:** `git diff -- .github/workflows/ci.yml` só muda o comentário e
  acrescenta `env: R2_PUBLICADA: 'true'` ao passo do Lighthouse; `lighthouserc.json` sem diff; nenhuma linha retirada do
  `medir-desempenho.mjs` cita mínimo, `assert` ou `exit`.
- **Antes do `guardiao-appsec`:** `git status` igual ao de depois das correções, `git diff -- src | md5sum` `427ca0d5…`.

## Líder técnico — `guardiao-appsec`, passagem 1 (BLOQUEADO) e correções

- **Veredito, passagem 1, checklist inteiro:** BLOQUEADO · bloqueante 0 · alta 1 · média 0 · baixa 1 · informativa 1.
  Achados (a lista inteira):
  - **A1 · AS-01 · alta · confirmado:** os 14 PNG de `openspec/changes/pagina-noticias/prints/` sem linha na §7 do
    `docs/SEGURANCA.md`, e o total em 157. **Corrigido por mim:** linha nova na §7 com o caminho do archive, 14
    arquivos e a origem (o `guardiao-visual`, tarefa 3.6, método no relatório), a aprovar pelo gestor no Portão 2; o
    total passa a 171, e a nota dos prints que vão de pasta no archive cita a change. Os 14 PNG sem bloco de texto:
    `grep -c -a -E "tEXt|zTXt|iTXt"` deu 0 nos 14.
  - **A2 · AS-01 · baixa · confirmado:** o inventário dos processos filhos da §5 com linhas velhas
    (`medir-desempenho.mjs:82`, `prints-do-site.mjs:159` e `:100`) e sem os processos novos do e2e. **Corrigido por
    mim:** `medir-desempenho.mjs:121` (`env:` na `:130`), `prints-do-site.mjs:171` (`env:` na `:174`) e
    `tests/e2e/banco-falso/iniciar-site-com-r2.mjs:38` (`env:` na `:40`) na categoria "ambiente repassado inteiro",
    com a nota de que o `next start` carrega o `.env`; `prints-do-site.mjs:108`, `tests/e2e/banco-falso/subir.mjs:65`
    e `:72` e os `execFileSync` de leitura do Git em `tests/e2e/regra-a-r1-identica.spec.ts:180` e `:185` entre os sem
    `env:`. A busca por `spawn`, `execFile` e `taskkill` nos arquivos do diff fecha com o inventário.
  - **A3 · AS-01 · informativa:** a lacuna `<data>` na fonte do momento da chave, na §6. Fica para o archive, como
    previsto.
- **Pedidos de comando do guardião, rodados por mim (lista fechada da §5), com a saída literal:**

| Pedido | Comando                                                                                                                   | Código | Saída                                                                                                                                                                                                           |
| ------ | ------------------------------------------------------------------------------------------------------------------------- | ------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| P1     | `git grep -c -a --untracked -e 'obzl[a-z0-9][a-z0-9][a-z0-9][a-z0-9]' -- 'openspec/changes/pagina-noticias/relatorio.md'` | 1      | vazia                                                                                                                                                                                                           |
| P2     | `git grep -c -a --untracked -e '[a-z0-9]\{20\}\.supabase\.\(co\|in\)' -- 'openspec/changes/pagina-noticias/relatorio.md'` | 1      | vazia                                                                                                                                                                                                           |
| P3     | `git grep -c -a --untracked -e 'sb_secret_[A-Za-z0-9]' -- 'openspec/changes/pagina-noticias/relatorio.md'`                | 1      | vazia                                                                                                                                                                                                           |
| P4     | `git grep -c -a --untracked -e 'sbp_[A-Za-z0-9]' -- 'openspec/changes/pagina-noticias/relatorio.md'`                      | 1      | vazia                                                                                                                                                                                                           |
| P5     | `git grep -c -a --untracked -e '_vercel_share=[A-Za-z0-9_-]' -- 'openspec/changes/pagina-noticias/relatorio.md'`          | 1      | vazia                                                                                                                                                                                                           |
| P6     | `git diff main -- '.github/workflows/ci.yml'`                                                                             | 0      | um trecho só, no passo "Desempenho e acessibilidade por pagina": o comentário (2 linhas retiradas, 9 acrescentadas) e `env:` com `R2_PUBLICADA: 'true'`; nenhum `secrets.`, `permissions`, gatilho ou ação nova |

- **Depois das correções:** `npm run verificar` 0 · `vitest run tests/barreiras` 22 arquivos, 2880 testes, 0 · a versão
  3.18 cita a §5 e a §7.
- **Desvio do lembrete do gestor (no máximo 2 rodadas por agente):** o `dev-frontend` teve 3 rodadas (a implementação,
  a correção da suíte de banco e a do README pedida pelo revisor), sem a terceira passar antes pelo gestor. Dito no
  Portão 2. O `revisor` e o `guardiao-appsec` rodam de novo depois desta correção (regra da §5, que o limite não
  dispensa): o `revisor` na terceira passagem, sem nunca ter pedido correção mais de uma vez.

## Líder técnico — revisor (passagem 3) e `guardiao-appsec` (passagem 2) depois da correção

- **`revisor`, invocação nova, só sobre a correção da §5 e da §7:** aprovado, 0 que bloqueia; 2 observações: a linha da
  §7 já traz o caminho do archive com `2026-12-21` (se o archive cair em outro dia, a linha muda no mesmo diff, pela nota
  da §7); e os quatro `webServer` do `playwright.config.ts` não estão no inventário da §5, nem antes desta change (não
  são `spawn` do código do projeto). Ficam, ditas.
- **`guardiao-appsec`, passagem 2, invocação nova, sem relatório anterior, checklist inteiro:** APROVADO provisório,
  pendente dos pedidos · bloqueante 0 · alta 0 · média 0 · baixa 0 · informativa 2. Achados (a lista inteira):
  - **I1 · AS-02 · informativa:** a página `/noticias` não confere a R2 sozinha; a única trava é o interruptor do
    `src/proxy.ts`. Sem cenário concreto hoje; uma segunda trava (`notFound()` na página com a R2 desligada) protegeria
    contra mudança futura do `matcher`. Não feita: o D1 aprovado no Portão 1 põe a trava no proxy. Vai ao Portão 2.
  - **I2 · AS-16 · informativa, hipótese:** a coluna `fonte` ("quem assina") pode receber nome de pessoa da liga quando o
    painel (R3) gravar notícias reais, sem linha no `docs/DADOS-PESSOAIS.md`. Hoje não há linha em produção. Vai ao
    Portão 2, para antes da primeira escrita real pelo painel.
- **Pedidos de comando do guardião, rodados por mim, com a saída literal:**

| Pedido | Comando                                                                                                    | Código | Saída                                                                                                                  |
| ------ | ---------------------------------------------------------------------------------------------------------- | ------ | ---------------------------------------------------------------------------------------------------------------------- |
| P1     | `git diff main -- '.github/workflows/ci.yml'`                                                              | 0      | o mesmo trecho único da passagem 1; contagem de `secrets.`, `permissions`, `environment` e `on:` nas linhas do diff: 0 |
| P2     | `git grep -n -I --untracked -e 'sb_secret_[A-Za-z0-9]' -- 'openspec/changes/pagina-noticias/relatorio.md'` | 1      | vazia                                                                                                                  |
| P3     | `git grep -n -I --untracked -e 'sbp_[A-Za-z0-9]' -- (mesmo arquivo)`                                       | 1      | vazia                                                                                                                  |
| P4     | `git grep -n -I --untracked -e 'eyJhbGci' -- (mesmo arquivo)`                                              | 1      | vazia                                                                                                                  |
| P5     | `git grep -n -I --untracked -e 'gh[pousr]_[A-Za-z0-9]' -- (mesmo arquivo)`                                 | 1      | vazia                                                                                                                  |
| P6     | `git grep -n -I --untracked -e 'github_pat_[A-Za-z0-9]' -- (mesmo arquivo)`                                | 1      | vazia                                                                                                                  |
| P7     | `git grep -n -I --untracked -e '_vercel_share=[A-Za-z0-9_-]' -- (mesmo arquivo)`                           | 1      | vazia                                                                                                                  |
| P8     | `git grep -n -I --untracked -e 'postgres://' -- (mesmo arquivo)`                                           | 1      | vazia                                                                                                                  |
| P9     | `git grep -n -I --untracked -e 'sb_publishable_[A-Za-z0-9]' -- (mesmo arquivo)`                            | 1      | vazia                                                                                                                  |
| P10    | `git grep -n -I --untracked -e 'supabase.co' -- (mesmo arquivo)`                                           | 1      | vazia                                                                                                                  |

- **Todos os pedidos passaram pelo critério do próprio guardião.** O veredito final vem na invocação de decisão, com
  essas saídas.

## Líder técnico — veredito final do `guardiao-appsec` (invocação de decisão)

- **APROVADO** · bloqueante 0 · alta 0 · média 0 · baixa 0 · informativa 2 (I1 · AS-02: a página sem segunda trava além
  do interruptor do proxy; I2 · AS-16: `noticias.fonte` sem linha no `docs/DADOS-PESSOAIS.md` antes da primeira escrita
  pelo painel da R3). Riscos aceitos: nenhum. Pedidos de comando: nenhum.
- **Não verificado pelo guardião:** AS-15 na prévia (P23, tarefa 4.3), o painel da Vercel (passo 2 do Gabriel), os passos
  do Gabriel em produção (Q7 (a)) e o AS-01 dentro dos 14 PNG (cobertos pela origem declarada na §7).

## Líder técnico — tarefa 4.3, o PR, o CI, a prévia sem a R2 e o archive

- **Antes do commit, nesta ordem:** `conferir-ambiente-local --change pagina-noticias` código 0 ·
  `buscar-segredo-antes-do-envio` código 0, `=== NADA ACHADO — busca de segredo ===`, `arquivos: 161` · `git grep -c -a
--untracked -e '_vercel_share=[A-Za-z0-9_-]' -- .` código 1, saída vazia. Commit `77e3fbe` (105 arquivos), push da
  branch, e a busca de segredo de novo com o corpo do PR gravado (código 0, `commits: 1 · mensagens: 1 · arquivos: 162`,
  `achados: 0`). [PR 41](https://github.com/Liga-Academica-Liacup/portal-liacup/pull/41), base `main`.
- **Não feito:** pôr o Gabriel como responsável e pedir a revisão dele no PR (a barreira recusa a edição do PR e o
  `gh api` com método de escrita).
- **CI do PR em `77e3fbe`:** `Verificacoes` pass, 16m16s, contra 16m13s na `main` `18fd344` (execução `50713569788`,
  02:20:29 a 02:36:42); `Vercel` pass; os três jobs de push na `main` pulados, como em todo PR.
- **A prévia do commit**, pela API de deployments (só GET): `deployments?sha=77e3fbeb00645aaa966ff109c28dd467613c4ed6`
  devolve 1 deployment, `8718955345`, `Preview`, `vercel[bot]`; os status dele: 1, `success`, `vercel[bot]`,
  `2026-12-21T06:12:09Z`, host `portal-liacup-r5i14oit9-liacup1.vercel.app` (forma conferida: sem hífen no meio).
  `curl --version`: 8.7.1.
- **P23 em `/noticias`, antes do passo 2 do Gabriel** (a prévia ainda sem `R2_PUBLICADA`), saída literal dos cabeçalhos
  que pesam: `HTTP/1.1 404 Not Found` · `X-Matched-Path: /_not-found` · `X-Robots-Tag: noindex` ·
  `Content-Security-Policy` com `img-src 'self' data:`, `connect-src 'self'` e `frame-ancestors 'none'` ·
  `Permissions-Policy`, `Referrer-Policy: strict-origin-when-cross-origin`, `Strict-Transport-Security`,
  `X-Content-Type-Options: nosniff`. A variável ausente na Vercel deixa a página fora do ar, como a regra A pede. O P23
  com a R2 ligada e a medida do cache esperam o passo 2.
- **Archive:** `openspec archive pagina-noticias --yes`, `Totals: + 9, ~ 1, - 0, → 0`, arquivado como
  `2026-12-21-pagina-noticias`; o `Purpose` da spec nova `pagina-noticias` escrito por mim; a lacuna `<data>` da §6 do
  `SEGURANCA.md` preenchida (A3 do guardião); o caminho do design no comentário de `src/lib/utils/r2-publicada.ts`
  trocado pelo do archive. `openspec validate --all --strict` 17 passed · `npm run verificar` 0.

## Líder técnico — Portão 2 parcial: decisões do gestor e do Gabriel, literal (ponte, 21/12/2026 10:25)

Cópia literal de `para-o-dev.md`, idêntica a `historico/2026-12-21-1025-pagina-noticias-q8-e-passo-2.md`:

```markdown
Change: pagina-noticias · Etapa: Portão 2 parcial, decisões e passo 2 feito · Data: 2026-12-21 10:25

# Para o líder técnico

Conferido pelo gestor: branch em `30cb602`, árvore limpa, os dois commits sem coautoria, `.claude/` e `.env.example` iguais à `main`, migração `0017` (categoria fechada em `liga`/`paliativos`, fonte de 1 a 120, leitura das duas colunas concedida ao público); pela API pública, PR 41 aberto no topo `30cb602`, `Verificacoes` verde e os três jobs da `main` pulados.

## Passo 2 do Gabriel: feito

Gabriel, 21/12/2026 10:14, literal: "pode fazer a minha parte por mim no meu chrome". Fiz no Chrome dele as entradas 1 a 3 da sua tabela, todas do tipo "Config" (não "Secret"), e deixei o formulário da 4 com o valor vazio; o Gabriel colou a chave publicável do teste e salvou ("feito", 10:21). Conferi a lista recarregada às 10:23, com os valores mascarados:

| Nome                            | Ambiente                                              |
| ------------------------------- | ----------------------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`      | Preview (todos os ramos), endereço do projeto `obzl…` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Preview (todos os ramos)                              |
| `R2_PUBLICADA` = `false`        | Preview, só `release/1.0.0`                           |
| `R2_PUBLICADA` = `true`         | Preview (todos os ramos)                              |
| `SITE_PUBLICADO`                | Preview, como antes                                   |

Nenhuma em Production. Nenhuma implantação foi refeita: o seu próximo push gera a prévia já com as variáveis.

## Q8: decisão do Gabriel

Gabriel, 21/12/2026 10:14, literal: "a parte de tirar o movimento do cartao ao passar o mouse em cima do cartao e a parte de só o titulo ser link eu nao gostei. Acho que todo o cartao deve ser clicavel e tem que ter o movimento no cartao ao passar por cima. talvez até deixar a fontes bold com o intuito de evidenciar que é aquele cartao que está "selecionado". agora as outras diferenças eu aprovo."

Então: a diferença 1 (sem área de imagem) e a 2 (sublinhado no filtro escolhido) estão aprovadas; a 3 volta ao protótipo. O que fazer, sem perder o que a D6 protegia:

- O cartão inteiro clicável pelo próprio link do título estendido sobre o cartão (pseudo-elemento), para o leitor de tela continuar anunciando só o título. Nenhum outro elemento interativo dentro do cartão. Cartão sem destino continua sem link, como hoje.
- O movimento do protótipo ao passar o mouse, e o mesmo destaque quando o link recebe foco pelo teclado, com o anel de foco em volta do cartão inteiro. Com `prefers-reduced-motion`, sem movimento, só o outro sinal.
- O negrito é um "talvez" do Gabriel: o título já é em negrito. Se o destaque em negrito em outro texto do cartão mudar a quebra de linha ou a altura do cartão, não use; proponha outra marca que não mexa no texto. Nos dois casos, prints do cartão parado e com o mouse em cima, em 390 e 1280, no Portão 2, para o Gabriel ver.
- Contraste de tudo no estado de destaque medido e dentro do ADR-0003; axe 0.

Esta rodada do `dev-frontend` está autorizada por mim, por ser decisão do Gabriel. Depois dela, o `revisor` e o `guardiao-appsec` só no diff da rodada.

## Decisões do gestor

- **Q9: (b)**, na `pagina-eventos`: `notFound()` na página com a R2 desligada, com o teste, nas duas páginas.
- **Q10: (a).** A regra da `fonte` (setor ou veículo, nunca pessoa) fica registrada para o painel da R3, antes da primeira escrita.
- **Q11: (b)**, na `pagina-eventos`: o requisito da spec `seo` que define "página da lista" como "página no ar".

Desvios aceitos: o banco falso local no e2e e no Lighthouse; a R1 comparada com os prints arquivados; o PR sem responsável; o `ECONNRESET` local (se aparecer no CI, registre com a execução, e na segunda vez vira Qn).

**Dieta:** é a segunda change seguida em que o `dev-frontend` vai à 3ª rodada sem passar por mim. Daqui em diante, ao chegar à 3ª rodada de qualquer agente, você para e grava na ponte antes de rodar. A rodada do cartão, acima, é a única exceção, e já vem autorizada.

## O que fazer

1. A rodada do cartão, o `revisor` e o `guardiao-appsec` na rodada, as verificações, o commit (sem coautoria) e o push.
2. Na prévia nova da branch: o P23 em `/noticias` com 200, o `noindex`, e o cache, como você descreveu (a notícia de conferência criada e apagada só no projeto de teste).
3. O Portão 2 completo na ponte, com o sha novo, os prints do cartão e o lado a lado refeito. Para. Os passos 3 a 5 do Gabriel e o merge só com a minha liberação.
```

## Líder técnico — a rodada do cartão (Q8), o revisor e o guardião na rodada

- **Rodada 4 do `dev-frontend`, autorizada pelo gestor na ponte de 21/12/2026 10:25.** Depois da passagem: `git status`
  só com os quatro arquivos de `src/` (`CartaoDaNoticia.{tsx,module.css,test.tsx}` e `tokens.css`, numstat `7 0`), o
  relatório e os 6 prints `cartao-*` · índice vazio · `HEAD` `30cb602`, 201 commits · branch no remoto em `30cb602`,
  `main` remota `18fd344` · conjunto `21128245` igual · `conferir-ambiente-local` 0.
- **`guardiao-visual`, passagem 2:** 0 defeito; o movimento e a sombra iguais aos do protótipo (`getComputedStyle`: sobe
  3 px, `0 12px 32px` a 22%, 0,18 s); 3 melhorias a aprovar no cartão em interação (o sublinhado do título no lugar do
  negrito, o mesmo destaque no foco de teclado, o cartão parado com movimento reduzido). Regravou os 2 lados a lado de
  `/noticias`. O `docs/SEGURANCA.md` que ele viu modificado é meu: a linha da §7 dos 6 prints do cartão (total 177) e o
  cabeçalho; os 6 PNG sem bloco de texto (`tEXt`, `zTXt`, `iTXt`: 0 nos 6).
- **`revisor`, na rodada:** aprovado com ressalva, 0 que bloqueia. Ressalvas, ditas no Portão 2: o axe não rodou com o
  cartão em hover ou em foco; o teste do cartão sem link não foi visto vermelho (guarda); o primeiro `:has()` do projeto
  (sem `:has()`, o cartão não sobe, mas o anel e o sublinhado ficam); o clique fora do título medido à mão, sem e2e; a
  camada do link sobre o cartão impede selecionar e copiar o resumo, custo conhecido do padrão.
- **`guardiao-appsec`, na rodada, checklist inteiro** (o diff toca o `docs/SEGURANCA.md`): provisório e, na invocação de
  decisão, **APROVADO** · bloqueante 0 · alta 0 · média 0 · baixa 0 · informativa 1 (I1 · AS-01, processo: mostrei ao
  guardião, junto dos pedidos, a saída de um `grep -o` com até 12 caracteres depois do prefixo, forma fora da lista
  fechada; mostrou só texto de expressão regular, sem vazamento; daqui em diante, só as formas da lista). Riscos
  aceitos: nenhum.
- **Pedidos do guardião, rodados por mim:** P1 `git grep -c -a --untracked -e 'sb_secret_' -- 'openspec/changes/archive/2026-12-21-pagina-noticias'`
  código 0, `relatorio.md:2` · P2 `'eyJhbGciOi'` código 1, vazia · P3 `'github_pat_'` código 0, `relatorio.md:1` · P4
  `'sbp_[0-9a-f]'` código 1, vazia · P5 `'_vercel_share=[A-Za-z0-9_-]'` código 1, vazia · P6 `git diff HEAD -- 'docs/SEGURANCA.md'`:
  só o cabeçalho, a linha nova da §7 e a frase do total. As ocorrências de P1 e P3 são o texto das expressões regulares
  dos pedidos de auditorias anteriores, registrados neste relatório (fora da lista fechada, como diz o I1).

## Líder técnico — tarefa 4.3, a prévia com a R2 ligada: P23 e cache

- **Passo 2 do Gabriel feito** (ponte, 21/12/2026 10:25, literal acima): `R2_PUBLICADA` `true` na Preview geral e `false`
  só na `release/1.0.0`; `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY` na Preview geral, do projeto de
  teste; nenhuma em Production.
- **A prévia do commit `a39f9a6`**, pela API de deployments (só GET):
  `deployments?sha=a39f9a6b6126d09eba60b1ae14995d5345168a63` devolve 1 deployment, `8728168293`, `Preview`,
  `vercel[bot]`; os status: 1, `success`, `vercel[bot]`, `2026-12-21T13:39:53Z`, host
  `portal-liacup-i8u4xhnkd-liacup1.vercel.app` (forma conferida: sem hífen no meio).
- **P23 em `/noticias`, com a R2 ligada**, saída literal dos cabeçalhos que pesam: `HTTP/1.1 200 OK` ·
  `X-Matched-Path: /noticias` · `X-Robots-Tag: noindex` · `Content-Security-Policy` com `img-src 'self' data:`,
  `connect-src 'self'` e `frame-ancestors 'none'` · `Permissions-Policy`, `Referrer-Policy:
strict-origin-when-cross-origin`, `Strict-Transport-Security: max-age=63072000`, `X-Content-Type-Options: nosniff`.
- **O conteúdo:** o corpo da mesma forma, sem `-I`, traz as notícias [EXEMPLO] do projeto de teste ("[EXEMPLO] Título de
  notícia para desenhar a listagem", "[EXEMPLO] Segunda notícia…", a fonte "[EXEMPLO] Diretoria de Comunicação") e 0
  ocorrência da frase de indisponível. As prévias leem o projeto de teste (Q2 (a)).
- **O cache na Vercel**, com uma notícia de conferência só no projeto de teste, criada e apagada por um script temporário
  fora do repositório (lê só `SUPABASE_TESTE_URL` e `SUPABASE_TESTE_SERVICE_ROLE_KEY` do `.env`, recusa endereço que não
  seja o do projeto de teste, não imprime valor):
  - criada `2026-12-21T13:44:15Z` ("[EXEMPLO] Conferência do cache 13:44:15", publicada, categoria `liga`);
  - a prévia lida a cada 30 s: ausente de 13:44:23 a 13:49:05, **presente às 13:49:36** (5 min 20 s depois);
  - apagada `2026-12-21T13:49:43Z` (`apagadas: 1`);
  - presente de 13:49:51 a 13:54:32, **ausente às 13:55:04** (5 min 21 s depois).
  - Leitura: a resposta guardada vale 5 minutos, e a primeira visita depois disso já traz a nova. Contagem depois:
    `nomes-no-banco` com `noticias: 3` no teste (os exemplos) e `noticias: 0` em produção.

## Líder técnico — Portão 2 em espera: pedidos do Gabriel, literal (ponte, 21/12/2026 14:20)

Cópia literal de `para-o-dev.md`:

```markdown
Change: pagina-noticias · Etapa: Portão 2 em espera, pedidos do Gabriel · Data: 2026-12-21 14:20

# Para o líder técnico

O Portão 2 em `3cb78b4` **ainda não está aprovado**. Conferi o que você entregou (CI verde no topo, commits sem coautoria, `supabase/`, `.claude/` e `.env.example` iguais desde `30cb602`, só 4 arquivos em `src/`), mas o Gabriel viu a página e pediu mudanças. Os passos 3 a 5 dele continuam presos.

## O que o Gabriel viu

Ele rodou o site na máquina com a R2 ligada e o banco de teste, e disse que o cartão não reage ao mouse nem ao clique. Conferi na prévia da branch, pelo Chrome dele: as duas notícias publicadas no projeto de teste estão **sem link externo**, então os dois cartões são o caso "sem destino" (parado, sem ícone, sem link), como no protótipo (`n.temLink`). Os prints `cartao-*` saíram do banco falso do e2e, que tem link. Não é defeito do código; é o dado de exemplo.

**Decisão do gestor:** cartão sem link continua parado, como no protótipo (não há página própria da notícia no escopo). Nos dados de exemplo, pelo menos uma notícia publicada passa a ter link externo e pelo menos uma continua sem, para a prévia mostrar os dois casos. Carga só com `--projeto teste`.

## Pedidos do Gabriel (21/12/2026 14:04, literal)

"o cartao tem que dar um aspecto de ativado. alem dele subiu, a cor do fundo tem que ficar um pouco mais clara tambem (acredito que isso acontece no prototipo tambem). O bold do cartao nao precisa ser no titulo, pode ser só na descriçao, data e no texto extra que tem lá que nao sei o que é "[EXEMPLO] Diretoria de Comunicação". e nao precisa necessariamente ser um bold, mas tem que dar a intençao de selecionado, pode ser aumentar um pouco a espessura da fonte e/ou deixar mais escura a font. quero que aumente o espaçamento minimo entre o rodapé do cartao: "01 ago 2026 · [EXEMPLO] Diretoria de Comunicação" e a descricao do cartao para nao ficarem tao colados"

"Queria dar uma olhada no carregamento tbm, no carregando noticias, tira o print de como fica e mando pra mim, acho que quero mudanças nele tbm"

Como eu leio, para o cartão com destino, no mouse e no foco:

1. Sobe, como já faz, e o fundo fica um pouco mais claro (no protótipo o hover é só o movimento e a sombra; o fundo mais claro é pedido novo). Contraste de todo texto sobre o fundo novo medido e dentro do ADR-0003.
2. O sinal de "selecionado" passa para o resumo e a linha "data · fonte": texto mais escuro e, se não mudar a quebra de linha nem a altura do cartão, fonte um pouco mais grossa. Se a espessura mexer no texto, só o escurecimento. O sublinhado do título sai, porque o destaque foi para os outros textos (eu aviso o Gabriel; se ele quiser o sublinhado de volta, eu trago).
3. Com `prefers-reduced-motion`: sem subir, com o fundo e o texto.
4. O espaço mínimo entre o resumo e a linha "data · fonte" aumenta, nos dois tipos de cartão, pela escala de espaço do `tokens.css`.

## O que fazer, nesta ordem

1. **Primeiro, sem mudar código:** prints dos quatro estados da página (carregando, vazio, categoria vazia, indisponível), em 390 e 1280, gravados na pasta `prints/` da change arquivada. Para o carregando, segure a resposta do banco falso local. Grave na ponte e pare: eu levo ao Gabriel, e as mudanças que ele pedir nos estados entram na mesma rodada do cartão.
2. Depois da resposta dele, uma rodada só do `dev-frontend` com o cartão (itens 1 a 4), os dados de exemplo e o que ele pedir nos estados. Esta rodada (a 5ª) está autorizada por mim, por ser decisão do Gabriel. O `revisor` e o `guardiao-appsec` só no diff da rodada.
3. Prints `cartao-{parado,mouse,foco}-{390,1280}` refeitos, mais um cartão sem link ao lado, e a prévia nova conferida com um cartão com link reagindo ao mouse.
4. Portão 2 de novo na ponte, com o sha novo. Para.
```

## Líder técnico — prints dos quatro estados de /noticias (pedido 1 da ponte de 14:20, sem mudar código)

- `prints/estado-{carregando,vazio,categoria-vazia,indisponivel}-{390,1280}.png`, 8 arquivos, tirados por um script
  temporário fora do repositório: o build do e2e (lido antes: 211 arquivos, 0 com projeto do Supabase, 1 com o banco
  falso), o site com a R2 ligada sobre o banco falso em 127.0.0.1:3990, um servidor novo do site por estado e o banco no
  modo do estado. O carregando: no lugar do banco falso, um servidor local que recebe o pedido e não responde, e o print
  tirado com o `status` "Carregando as notícias." na tela. Movimento reduzido, página inteira. 0 bloco de texto nos 8.
- Nada de projeto real; nenhum arquivo de código mudou. Os 8 entram no commit da próxima rodada, com a linha da §7.

## Líder técnico — rodada de design dos estados e do cartão, literal (ponte, 21/12/2026 14:55)

Cópia literal de `para-o-dev.md`:

```markdown
Change: pagina-noticias · Etapa: rodada de design dos estados e do cartão · Data: 2026-12-21 14:55

# Para o líder técnico

Conferi os 8 prints dos estados no disco e levei ao Gabriel. Resposta dele, 21/12/2026 14:40, nas palavras dele: nesta entrega ele quer alguém trabalhando **como designer** (não precisa ser um agente novo, basta um papel de design), porque hoje os estados são "só uma caixa junto com o texto". Quer algo que siga o tom da liga, os componentes, o design e a estética que a liga aprovou (protótipo, paleta, borboletas), e pediu que eu, como gestor, desse as diretrizes de UX e UI pensando em quem usa o site.

## Como montar o papel de design

- Sem arquivo novo no `.claude/`. Use o `dev-frontend` com o briefing de design abaixo, ou uma invocação com esse papel, se a barreira permitir. Primeiro ele **desenha e justifica**, depois implementa.
- Antes do código: uma nota de design curta no `relatorio.md` (as decisões D, cada uma com o motivo em uma linha, ligado ao público ou à marca) e os prints do que vai fazer. Depois, a implementação na mesma rodada.
- Esta é a 5ª rodada do `dev-frontend`, autorizada por mim. O `revisor` e o `guardiao-appsec` só no diff dela. O `guardiao-visual` tira os prints finais.

## Briefing de design

**Quem usa.** Estudantes e professores da saúde, profissionais, e pessoas vivendo o adoecimento de alguém próximo (constitution). A maioria chega pelo celular, vinda do Instagram, muitas vezes com internet móvel. Num site de cuidados paliativos, nenhum estado pode soar como erro técnico, alarme ou brincadeira: nada de "Ops", ponto de exclamação, emoji, vermelho de erro ou ilustração engraçada. O tom é calmo, acolhedor e direto, o mesmo da frase que a agenda usa quando não há evento (`conteudo-institucional.md` §2.0): "Nosso próximo encontro está sendo preparado. Enquanto isso, acompanhe a Liga no Instagram @liacup.unb."

**A marca.** Creme de fundo, superfície `#ebddc5`, roxo escuro nos títulos, o lilás só em área decorativa ou título grande (ADR-0003), o verde sálvia como apoio, Caprasimo nos títulos e Figtree no texto, e as **borboletas** como símbolo. Antes de desenhar, olhe o que o site já tem: a arte da página 404 (`ArteDaPaginaNaoEncontrada`), a página em construção, o hero da inicial (borboleta grande em opacidade baixa) e o `EstadoVazio`. Os estados devem parecer parte dessa família. Só tokens existentes; se precisar de um token novo, ele sai da rampa que já existe, sem cor nova.

**Os quatro estados como um padrão só.** Um componente com quatro variantes, pensado para ser reusado na `pagina-eventos` e nos blocos da inicial. Nenhum deles é uma caixa com borda igual a um cartão vazio: o estado é um momento da página, não um cartão.

1. **Carregando.** Os filtros continuam na tela (eles não dependem do banco, então saem da área que espera). No lugar da lista, cartões "fantasma" no formato exato do cartão real (etiqueta, duas linhas de título, resumo, linha de data), na grade real: um por linha no celular, como a lista fica no computador. Tons da superfície sobre o creme, com um brilho lento e suave; com `prefers-reduced-motion`, parados. Os fantasmas ficam escondidos do leitor de tela, e uma região de status anuncia "Carregando as notícias.". Quando a lista chega, a página não pode pular (mesmas medidas).
2. **Vazio** (nenhuma notícia publicada). Composição acolhedora e centrada, com uma borboleta da liga decorativa (texto alternativo vazio, nunca por cima do texto), a frase curta em destaque moderado e um caminho para seguir: acompanhar a liga no Instagram, como na frase da agenda. É o estado que o público vai ver no lançamento, então é o mais importante dos quatro.
3. **Categoria vazia.** Os filtros na tela, a frase e uma ação para "Ver todas as notícias" (link para `/noticias`), com o estado de botão secundário que o site já tem.
4. **Indisponível.** Honesto e calmo, sem detalhe técnico. Uma ação para tentar de novo que funcione sem JavaScript (um link para o mesmo endereço) e, como saída, o Instagram.

**Tipografia dos estados.** A frase longa sai da fonte de título em negrito: título curto em Caprasimo, num tamanho moderado, e a frase de apoio em Figtree. Hierarquia de títulos correta dentro da página (a página já tem o `h1`).

**Regras que valem para tudo.** Celular primeiro, conferido em 360 e 390; alvos de toque de 44 px; estados de interação do ADR-0006 nos links e botões; foco visível; WCAG AA medido em cada par novo; nenhum pedido externo novo (o Instagram é só um link, com `rel="noopener noreferrer"` em nova aba); nenhum texto inventado como se fosse da liga. As frases novas ficam no `conteudo.ts` como provisórias (eu levo à liga com as categorias), e os rótulos de botão passam pelo Gabriel no Portão 2.

## Também nesta rodada (pedidos do Gabriel das 14:04, ponte das 14:20)

O cartão com destino, no mouse, no foco e pressionado: sobe e o fundo fica um pouco mais claro; o resumo e a linha "data · fonte" ficam mais escuros (mais grossos só se não mudarem a quebra de linha); o sublinhado do título sai; com movimento reduzido, sem subir. Mais espaço mínimo entre o resumo e a linha "data · fonte", nos dois tipos de cartão. Nos dados de exemplo do teste, uma notícia publicada com link e outra sem; carga só com `--projeto teste`.

## O que entregar no Portão 2

- A nota de design no relatório.
- Prints dos quatro estados e do cartão (parado, mouse, foco, sem link), em 390 e 1280, mais o lado a lado da lista com o protótipo. Os 8 prints de hoje entram como "antes".
- A prévia nova conferida: um cartão com link reagindo ao mouse e um sem link.
- O de sempre: verificações, as duas passagens, o CI e a linha "Lado do GitHub". Para. Eu confiro os prints antes de levar ao Gabriel.
```

## dev-frontend — Rodada 5 · design dos estados e do cartão

Nota de design escrita antes do código (briefing da ponte de 21/12/2026 14:55). Cada decisão em uma linha, e o motivo,
ligado ao público ou à marca, na linha de baixo. As medidas e o resultado dos comandos estão no fim, em "Rodada 5 ·
implementação".

**D1.** Um componente só, `EstadoDaLista`, em `src/componentes/padroes/`, ao lado do `EstadoVazio` (sem estendê-lo), com
quatro variantes: `carregando`, `vazio`, `sem-resultado` e `indisponivel`.
Motivo: o `EstadoVazio` é a "caixa junto com o texto" que o Gabriel recusou, e a vitrine e a feature `exemplo` o usam;
mudá-lo mudaria telas fora desta change. Em `padroes/` porque não conhece notícia, rota nem banco: a `pagina-eventos` e
os blocos da inicial passam os próprios textos e ações (proposta no fim: aposentar o `EstadoVazio` depois).

**D2.** A arte é a `BorboletaDaLiga` (o símbolo do protótipo, já usado no hero, na Sobre e na 404), dentro de um círculo
de cor chapada, acima do título, nunca por cima do texto, escondida do leitor de tela. Vazio: círculo lilás claro
(`--color-accent-200`). Sem resultado: o mesmo, menor. Indisponível: círculo sálvia claro (`--color-accent-2-100`) e a
borboleta com a opacidade da borboleta do quadro sem foto (0,55), parada.
Motivo: a borboleta é a marca da liga, e o círculo é o da logo nos blocos da 404 e dos contatos, então o estado parece da
mesma família; o lilás fica em área decorativa (ADR-0003); a sálvia e a borboleta mais clara dizem "pausa" sem vermelho
nem alarme.

**D3.** O título do estado é `h2` (a página já tem o `h1`, e os cartões que ele substitui são `h2`), em Caprasimo,
`--font-size-h3` (25 px; 20 px até 480 px), `--color-accent-800`; a frase de apoio é parágrafo em Figtree, no tamanho do corpo do site (`--font-size-body`, 15 px),
`--color-neutral-800`, até 40 caracteres por linha, centrada. O nível do título é prop (`2` ou `3`) para os blocos da
inicial.
Motivo: título curto e moderado, frase longa fora da fonte de título (briefing); hierarquia correta para o leitor de
tela.

**D4.** Os textos. Os títulos são as frases da Q4, sem mudança. A do indisponível se divide no ponto: título "Não
conseguimos carregar as notícias agora." e apoio "Tente de novo em alguns minutos.", as duas literais da Q4. Frases
novas, PROVISÓRIAS, no `conteudo.ts`, no tom da frase da agenda (`conteudo-institucional.md` §2.0, que não muda):
vazio "As notícias da Liga vão aparecer aqui. Enquanto isso, acompanhe a Liga no Instagram @liacup.unb."; sem
resultado "Escolha outra categoria acima ou veja todas as notícias de uma vez.".
Motivo: nada reescrito do que a liga ou o gestor aprovaram; o novo é pouco, calmo, sem "Ops", sem exclamação.

**D5.** As ações, com o contrato de botão que o site já tem (`aparenciaDeBotao`), cada uma um link (navega). Rótulos
para o Gabriel aprovar no Portão 2:

| Estado        | Ação                        | Variante   | Destino                                                          |
| ------------- | --------------------------- | ---------- | ---------------------------------------------------------------- |
| Vazio         | **Acompanhar no Instagram** | primário   | o perfil (`contato-da-liga.ts`), nova aba, `noopener noreferrer` |
| Sem resultado | **Ver todas as notícias**   | secundário | `/noticias`                                                      |
| Indisponível  | **Tentar de novo**          | primário   | o mesmo endereço (`<a href>` comum: recarrega, sem JavaScript)   |
| Indisponível  | **Acompanhar no Instagram** | secundário | o perfil, nova aba                                               |

Motivo: quem chega pelo Instagram tem para onde voltar; o "tentar de novo" funciona com a internet móvel ruim e sem
script; o Instagram é só link, nenhum pedido externo novo. O link do Instagram diz "(abre em nova aba)" ao leitor de
tela, como os quadros de contato.

**D6.** Os três estados com mensagem usam `role="status"` (educado), inclusive o indisponível, que deixa o
`role="alert"` de antes.
Motivo: num site de cuidados paliativos o aviso não interrompe quem usa leitor de tela; ele é lido na ordem, logo
depois do título da página.

**D7.** O carregando: o filtro na tela e, no lugar da lista, três cartões fantasma na grade real (três colunas no
computador, duas no tablet, uma no celular), com a classe do cartão real (mesmo preenchimento, vão, raio, sombra e fundo
`--color-surface`), e as linhas com a altura da caixa de linha de cada texto real: etiqueta, título em duas linhas,
resumo em três, "data · fonte". Os traços são tons da superfície (`--color-fundo-hover` e `--color-fundo-pressionado`,
tokens existentes), com um brilho lento (2 s) que para com `prefers-reduced-motion`. Os fantasmas ficam com
`aria-hidden`, e uma região `status` só para leitor de tela diz "Carregando as notícias.".
Motivo: a pessoa vê a forma do que vem, e a página não pula quando a lista chega; nada pisca nem gira; quem usa leitor
de tela ouve uma frase, não três cartões vazios.

**D8.** O filtro aparece no carregando, na lista e no sem resultado, no mesmo lugar; não aparece no vazio nem no
indisponível (D7 da change, sem mudança).
Motivo: o filtro não depende do banco, então não some enquanto espera; sem notícia nenhuma, ou sem banco, ele só
levaria a outra tela vazia.

**D9.** O cartão com destino, no mouse, no foco de teclado e pressionado: sobe (como já faz), o fundo vai para
`--color-fundo-do-cartao-em-destaque` (token novo, a mistura meio a meio de `--color-surface` e `--color-bg`, sem cor
nova), o resumo e "data · fonte" passam de `--color-neutral-700` para `--color-neutral-800`, e o sublinhado do título
sai; pressionado, o título continua em `--color-accent-700`. Com movimento reduzido, não sobe; o resto fica. A
espessura da fonte não muda (medida no fim).
Motivo: o "aspecto de ativado" que o Gabriel pediu, com mais de um sinal além do movimento; o Figtree do site só tem 400,
600 e 700, e 600 é o negrito que ele disse que não precisa, além de mudar a largura das palavras.

**D10.** O espaço mínimo entre o resumo e "data · fonte" sobe de 8,8 px (`--space-2`) para 17,6 px (`--space-2` de vão
mais `--space-2` de margem, o degrau `--space-4`), nos dois tipos de cartão.
Motivo: o pedido do Gabriel; a linha de rodapé do cartão se separa do texto sem mudar a escala.

**D11.** Contrastes, cada par com as duas cores e a superfície (RP-09; WCAG AA, 4,5:1 para texto e 3:1 para borda):

| Texto                                                          | Fundo                                                                  | Contraste               |
| -------------------------------------------------------------- | ---------------------------------------------------------------------- | ----------------------- |
| título `--color-accent-800` #4e3260                            | cartão em destaque (mistura de #ebddc5 e #f5ead8, rgb 240 227,5 206,5) | 8,54:1                  |
| título pressionado `--color-accent-700` #683f74                | cartão em destaque                                                     | 6,52:1                  |
| resumo e "data · fonte" `--color-neutral-800` #474238          | cartão em destaque                                                     | 7,91:1                  |
| resumo e "data · fonte" `--color-neutral-700` #645c50 (parado) | `--color-surface` #ebddc5                                              | 4,92:1                  |
| etiqueta `--color-accent-2-800` #3d472b                        | `--color-accent-2-100` #f0fae1 (fundo próprio, não muda)               | 9,12:1                  |
| título do estado `--color-accent-800` #4e3260                  | `--color-bg` #f5ead8                                                   | 9,05:1                  |
| apoio do estado `--color-neutral-800` #474238                  | `--color-bg` #f5ead8                                                   | 8,38:1                  |
| botão primário `--color-bg` #f5ead8                            | `--color-accent-600` #82558f                                           | 4,84:1                  |
| borda do secundário `--color-neutral-600` #82796a              | `--color-bg` #f5ead8                                                   | 3,61:1                  |
| texto do secundário `--color-text` #201e1d                     | `--color-bg`, hover (7%) e pressionado (14%)                           | 13,95 · 12,20 · 10,60:1 |
| anel de foco `--color-accent-700` #683f74                      | `--color-bg` #f5ead8 (fora do cartão)                                  | 6,91:1                  |

Os traços do fantasma e o círculo da borboleta são decorativos, escondidos do leitor de tela, e não pedem contraste.

**D12.** Dados de exemplo: em `supabase/dados-de-exemplo.sql`, a notícia publicada `...0301` ganha `link_externo`
`https://exemplo.invalid/noticia-de-exemplo` (o do banco falso; domínio que não existe pela RFC 2606) e a `...0302`
continua sem; o comentário do banco falso deixa de dizer que o SQL não traz link.
Motivo: a prévia mostra os dois cartões, com e sem destino. A carga no projeto de teste é do líder técnico.

### Rodada 5 · implementação (21/12/2026)

- **Arquivos novos:** `src/componentes/padroes/EstadoDaLista.{tsx,module.css,test.tsx}` (D1 a D7),
  `src/componentes/padroes/LinkDoInstagram.{tsx,module.css,test.tsx}` (D5), `src/componentes/ui/Fantasma.{tsx,module.css,test.tsx}`
  (D7), `src/features/noticias/componentes/CartaoFantasmaDaNoticia.{tsx,module.css}`, `EstadoDasNoticias.tsx`,
  `src/app/(interno)/vitrine/EstadoDaListaDemo.tsx` (FR-013: o padrão nas quatro variantes, na vitrine).
- **Arquivos mudados:** `CarregandoNoticias.tsx` (filtro e três fantasmas), `ResultadoDasNoticias.tsx` (os estados pelo
  padrão), `CartaoDaNoticia.{module.css,tsx}` (D9, D10), `FiltroDeCategorias.tsx` e `regras.ts` (`enderecoDaCategoria`, um
  lugar só para o filtro e o "Tentar de novo"), `conteudo.ts` (`estadosDaLista`, marcados PROVISÓRIOS), a página
  `noticias/page.tsx` (o carregando recebe a categoria), a vitrine, e os testes de unidade da feature.
- **Tokens novos** (`src/estilos/tokens.css`, só acréscimo, origem na nota de design): `--color-fundo-do-cartao-em-destaque`
  (mistura de `--color-surface` e `--color-bg`), `--tamanho-circulo-do-estado` 104 px, `--tamanho-circulo-do-estado-compacto`
  72 px, `--largura-borboleta-no-circulo-do-estado` 58%, `--opacidade-borboleta-do-estado-em-pausa` 0,55,
  `--largura-texto-do-estado` 40ch, `--duracao-brilho-do-fantasma` 2 s, `--fundo-do-traco-fantasma` (gradiente de
  `--color-fundo-pressionado` e `--color-fundo-hover`), `--tamanho-do-brilho-do-fantasma`, `--proporcao-do-traco-fantasma`
  0,7. Nenhuma cor nova; nenhum token existente mudou.
- **Fora de `src/`, dentro do escopo da rodada:** `supabase/dados-de-exemplo.sql` (só a 0301 ganha `link_externo`, e a lista
  de colunas do insert; nada rodado contra banco), `tests/e2e/banco-falso/servidor.mjs` (o comentário do link e o modo
  `lento`, que segura a resposta 3 s, abaixo dos 5 s da camada), `tests/e2e/r2-ligada.ts` (o tipo do modo),
  `tests/e2e/noticias-estados.spec.ts` (título, apoio e ações de cada estado; o carregando nas 7 larguras, com a medida do
  pulo) e `tests/e2e/noticias.spec.ts` (o destaque do cartão no mouse e no foco, com axe).
- **RP-12, visto vermelho antes do código:** testes de unidade novos, primeira execução `Test Files 4 failed (4) · Tests 8
failed | 12 passed (20)` (EstadoDaLista, Fantasma, LinkDoInstagram sem o componente; 8 regras novas do CSS do cartão); os
  da feature, `Test Files 6 failed | 13 passed (19) · Tests 14 failed | 176 passed (190)`. Depois do código, verdes. Os
  e2e novos não foram vistos falhar diante de uma violação plantada (só por um seletor errado meu, corrigido).
- **Medidas:**
  - Altura do cartão com link, antes (margem de "data · fonte" zerada no navegador) e depois: 390 px 272 → 281 px; 1280 px
    226 → 235 px (+8,8 px, a margem do D10). No mouse e no foco a altura não muda, nas 7 larguras (e2e).
  - Espessura 600 no resumo e na data, medida e não aplicada: com o texto de exemplo, as linhas não mudam (390 px: resumo
    4 linhas e data 1, nas duas espessuras; 1280 px: 3 e 1). Não aplicada porque com outra notícia a palavra mais larga
    pode quebrar a linha e o cartão cresceria debaixo do mouse; vai como proposta.
  - O pulo do carregando para a lista, nas 7 larguras: o filtro 0,00 px e o começo do 1º cartão 0,00 px em todas. A
    altura do 1º cartão contra a do fantasma: igual em 430, 480, 1024 e 1280 px; +45,69 px em 360 e 390 px (o título de
    exemplo quebra em 3 linhas e o resumo em 4); −25,69 px em 768 px (título em 1 linha e resumo em 2). O que fica abaixo
    do 1º cartão depende do tamanho de cada notícia.
- **Prints** (build do e2e, banco falso local, porta 3992; nenhum projeto real): `prints/estado-{carregando,vazio,
categoria-vazia,indisponivel}-{390,1280}.png` (movimento reduzido, página inteira; o carregando com o banco no modo
  lento e a região status na tela) e `prints/cartao-{parado,mouse,foco,sem-link}-{390,1280}.png` (os 6 `cartao-*` de antes
  substituídos; o sem link com o mouse em cima). 16 PNG, 0 bloco tEXt/zTXt/iTXt em cada.
- **Comandos:** `npm run verificar` código 0 (tokens: 231 arquivos varridos; specs 17/17; prettier limpo); `npm test`
  código 0, `Test Files 61 passed (61) · Tests 3340 passed (3340)`; `npx playwright test` código 0, `786 passed, 18
skipped, 0 failed` (6,0 min). Estados: vazio 7/7 larguras, 89 alvos, axe 0; categoria vazia 7/7, 110 alvos, axe 0;
  indisponível 7/7, 96 alvos, axe 0; carregando 7/7, 103 alvos, axe 0; destaque do cartão, axe 0 no mouse e no foco, 7/7.
- **Melhorias propostas (para o Gabriel):** (1) espessura 600 no resumo e na data do cartão em destaque: o pedido dele, e
  medido sem mudar a quebra com o texto de exemplo, mas com risco de o cartão crescer com notícia real; (2) migrar a
  feature `exemplo` e a vitrine para o `EstadoDaLista` e aposentar o `EstadoVazio`, para o site ter um padrão de estado só.
- **Incompleto:** o lado a lado da lista com o protótipo não foi refeito (é do `guardiao-visual`); a prévia com o projeto
  de teste não foi conferida (a carga é do líder técnico); o leitor de tela real não foi usado (só a árvore de
  acessibilidade e o axe); o "Tentar de novo" sem JavaScript foi conferido pelo `href` e pela ausência de `target`, não com
  o JavaScript desligado no navegador.

## Líder técnico — rodada 5: leituras, revisor, guardião e o que achei sem JavaScript

- **Depois do `dev-frontend` (rodada 5) e do `guardiao-visual` (passagem 3):** `git status` só com arquivos do escopo
  pedido (62 entradas: `src/` da feature, `src/componentes/{padroes,ui}`, a vitrine, `tokens.css` com numstat `25 0`,
  `supabase/dados-de-exemplo.sql`, `tests/e2e/`, os PNG e o relatório) · índice vazio · `HEAD` `3cb78b4`, 203 commits ·
  branch no remoto `3cb78b4`, `main` remota `18fd344` · conjunto `21128245` igual · `conferir-ambiente-local` 0. O
  `docs/SEGURANCA.md` é meu: na §7, a linha do cartão passa a 8 arquivos (com `sem-link`), uma linha nova de 16 prints dos
  estados (antes e depois), total 195; e o cabeçalho.
- **`guardiao-visual`, passagem 3:** 0 defeito; 20 diferenças: 7 adaptações aprovadas, 1 correção obrigatória (o
  rodapé, §6), 2 melhorias já aprovadas (Q8) e 10 a aprovar (o espaço de 17,6 px antes de "data · fonte"; o fundo mais
  claro, que o protótipo não tem; o texto em `neutral-800`; o título pressionado; o destaque no foco; o movimento
  reduzido; e os quatro estados). Observações: "ainda." sozinha na 2ª linha do título do vazio em 360 e 390; o fantasma
  tem 235 px e o cartão de exemplo 281 px em 360 e 390.
- **`revisor`, na rodada:** aprovado com ressalva, 0 que bloqueia. Ressalvas: (1) RP-12, os e2e novos dos estados, do
  carregando e do destaque do cartão não foram vistos vermelhos diante de uma violação plantada; (2) "a página não pode
  pular" cumprido só no topo da lista (o cartão real fica 45,69 px mais alto em 360 e 390 e 25,69 px mais baixo em 768);
  (3) a spec `pagina-noticias` ficou para trás (o "mostra 'Carregando as notícias.'" virou só para leitor de tela, e as
  frases de apoio e os rótulos são novos); (4) medidas em `em` e `%` fora do `tokens.css` no fantasma e na vitrine; (5)
  os títulos dos estados duplicados no `conteudo.ts`, os antigos só lidos pelo teste; (6) o e2e do carregando não conta
  os pedidos externos. E, não conferido por ele: a página sem JavaScript.
- **A página sem JavaScript, conferida por mim** (script temporário fora do repositório, Chromium com
  `javaScriptEnabled: false`, banco falso local, 390): nos quatro modos do banco, a página fica nos cartões fantasma e
  nunca mostra o estado. A lista chega pelo streaming do `Suspense`, e a troca do fallback pelo conteúdo depende de
  script. O "Tentar de novo" sem JavaScript do briefing não se cumpre, e a lista também não aparece sem JavaScript. Vem
  de antes da rodada (o fallback antigo era a caixa "Carregando as notícias."), mas agora é visível. Vai ao gestor.
- **`guardiao-appsec`, na rodada, checklist inteiro:** provisório e, na invocação de decisão, **APROVADO** · bloqueante
  0 · alta 0 · média 0 · baixa 0 · informativa 0. Riscos aceitos: nenhum. Não verificado: o AS-15 na prévia (P23 na
  seção 6). Pedidos, rodados por mim: P1 a P6 sobre o `relatorio.md` (`sb_secret_` 3, `sbp_` 3, `eyJhbGciOi` 1,
  `github_pat_` 2, todas no texto de comandos de busca transcritos, vistas pela forma `git grep -n -I` da lista com a
  saída mascarada; `gh[pousr]_[A-Za-z0-9]` e `_vercel_share=` código 1, vazias); P7 a P12, as mesmas seis formas sobre
  `prints/`: todas código 1, saída vazia.

## Líder técnico — rodada 5 na prévia de `1f8c49e`

- `npm run banco:semear -- --projeto teste`: `=== EXECUTADO — semear, TESTE ===` (a 0301 com link `exemplo.invalid`, a
  0302 sem).
- Deployment `8735675198`, `Preview`, `vercel[bot]`, status `success` às `2026-12-21T18:36:13Z`, host
  `portal-liacup-6mokdkmp5-liacup1.vercel.app`.
- P23: `/noticias` `HTTP/1.1 200 OK`, `X-Matched-Path: /noticias`, `X-Robots-Tag: noindex`, CSP igual; `/`, `/sobre`,
  `/equipe`, `/projetos`, `/contato` e `/processo-seletivo`: 200, CSP e `noindex`.
- O cartão na prévia (Chromium, script temporário fora do repositório, 390 e 1280): 2 cartões; o com link, no mouse,
  passa de `none | rgb(235, 221, 197)` a `matrix(1, 0, 0, 1, 0, -3) | color(srgb 0.941176 0.892157 0.809804)`; o sem
  link fica igual. Pedido a outro host: só `vercel.live`, a barra da Vercel que só existe em prévia.
- CI do PR em `1f8c49e`: `Verificacoes` pass, 17m30s; `Vercel` pass.

## Líder técnico — rodada 5 aprovada pelo Gabriel, Q13 e Q14, literal (ponte, 21/12/2026 16:15)

Cópia literal de `para-o-dev.md`:

```markdown
Change: pagina-noticias · Etapa: rodada 5 aprovada pelo Gabriel, decisões Q13 e Q14 · Data: 2026-12-21 16:15

# Para o líder técnico

Conferido pelo gestor: branch em `1f8c49e`, um commit novo desde `3cb78b4`, sem coautoria; `supabase/migrations`, `.claude/` e `.env.example` sem mudança na rodada; só o `relatorio.md` modificado fora do commit, como você disse. Vi os 20 prints da rodada 5: estão dentro da marca e do tom do briefing de design.

## Aprovação do Gabriel

Levei a ele os estados (sem notícia, carregando, categoria vazia, indisponível) e o cartão (parado, mouse, foco, sem link), com os três rótulos ("Acompanhar no Instagram", "Ver todas as notícias", "Tentar de novo") e as melhorias que o protótipo não tem (fundo mais claro e texto mais escuro no destaque, título pressionado, destaque no foco, movimento reduzido, o espaço de 17,6 px e os quatro estados). Resposta do Gabriel, 21/12/2026 16:10, literal: "massa, gostei. aprovo tbm".

A espessura 600 no resumo e na data fica de fora, como você propôs. As frases dos estados continuam provisórias: eu levo à liga com as categorias.

## Decisões do gestor

- **Q13: (a).** A lista sai do `Suspense`: a página espera a leitura no servidor e chega pronta, com JavaScript ou sem. O padrão dos quatro estados e o `Fantasma` ficam no código, prontos para a `pagina-eventos` e a inicial. Critério: com o JavaScript desligado, a lista, o vazio, a categoria vazia e o indisponível aparecem, e o "Tentar de novo" funciona; o print `sem-javascript-*` refeito.
- **Q14: (a).** A 6ª rodada do `dev-frontend`, autorizada por mim, com a Q13 e os itens 1, 3, 4, 5 e 6 do `revisor`. O item 2 deve sumir com a Q13; se não sumir, vai declarado. Junto, `text-wrap: balance` (ou o equivalente) no título dos estados, para o "ainda." não ficar sozinho na 2ª linha em 360 e 390. Depois, o `revisor` e o `guardiao-appsec` só no diff da rodada.

## O que fazer

1. A 6ª rodada, as verificações, as duas passagens, o commit (sem coautoria, com o registro da prévia que está fora do commit) e o push.
2. Os prints que mudarem e a prévia nova conferida (um cartão com link reagindo ao mouse, um sem link, e a página sem JavaScript).
3. O Portão 2 na ponte, com o sha novo. Para. Os passos 3 a 5 do Gabriel e o merge continuam esperando a minha liberação.
```

## dev-frontend — Rodada 6

**Veredito:** feito, as três verificações com código 0. Rodada autorizada pelo gestor na ponte de 21/12/2026 16:15 (Q13
(a) e Q14 (a)).

- **Q13 (a), a página chega pronta.** `noticias/page.tsx` sem `<Suspense>`: a página espera o `LeituraDasNoticias` no
  servidor (no máximo os 5 s da camada). Com o JavaScript desligado, a lista, o vazio, a categoria vazia e o indisponível
  aparecem, e o "Tentar de novo" recarrega e traz a lista quando o banco volta. O `EstadoDaLista` (com a variante
  carregando), o `Fantasma`, o `CartaoFantasmaDaNoticia` e o `CarregandoNoticias` ficam no código, com os testes de
  componente e a vitrine; o comentário do `CarregandoNoticias` diz que /noticias não o usa. **Nenhum `loading.tsx`:** ele
  é um `<Suspense>` em volta da página inteira, e traria de volta o streaming que, sem script, deixa a página no
  carregando. Só faria sentido num bloco secundário que carregue depois do conteúdo principal (um bloco da inicial).
- **e2e novos** (`tests/e2e/noticias-estados.spec.ts`): "sem JavaScript" (`javaScriptEnabled: false`, 390 px, modos
  normal, vazio, categoria-vazia e indisponível: conteúdo, ações, `href` e clique do "Tentar de novo") e "banco lento chega
  pronta" (no lugar do e2e do carregando: nas 7 larguras, o documento já chega com os 2 cartões, sem "Carregando as
  notícias.", sem `data-fantasma` e sem região status; conta os pedidos externos).
- **Ressalva 1 (RP-12), vermelhos vistos**, cada um com o comando e a saída curta, e a violação desfeita depois
  (`git diff` vazio nos dois arquivos plantados):
  - Antes da mudança da página: `npx playwright test --project=noticias-estados --no-deps -g "lento|sem JavaScript"` →
    `1 failed` ("360 px: o documento traz o carregando", "... traz cartões fantasma", nas 7 larguras); `-g "sem
JavaScript"` → `1 failed`, 22 problemas ("lista: a página ficou nos cartões fantasma", "lista: 0 cartões, e não 2",
    "indisponível (banco recusando): sem o \"Tentar de novo\" para clicar", ...).
  - Plantado `role="alert"` no lugar de `role="status"` na mensagem do `EstadoDaLista`: `-g "estado vazio"`, `-g "estado
categoria vazia"` e `-g "estado indisp"`, cada um `1 failed` ("360 px: 0 regiões status, e não 1", "360 px: o estado
    usa role=\"alert\"").
  - Plantado o fundo do cartão em destaque igual ao parado (`--color-surface`): `npx playwright test
--project=largura-390 --project=largura-1280 --no-deps -g "destaque"` → as duas larguras vermelhas ("mouse: o fundo
    não mudou (rgb(235, 221, 197))", "foco: o fundo não mudou ...").
  - O e2e do carregando saiu (ressalva 6 resolvida junto: o que o substitui conta os pedidos externos). O teste de unidade
    do `text-wrap: balance` foi visto vermelho antes do CSS: `Tests 1 failed | 106 passed (107)`.
- **Ressalva 2, o pulo:** sumiu. Nenhum caminho de /noticias mostra carregando; o e2e do banco lento confere que o
  documento já chega com a lista, nas 7 larguras. Na navegação pelo filtro com JavaScript, a página antiga fica na tela até
  a nova chegar (sem pulo e sem aviso; ver proposta).
- **Ressalva 3, spec principal** (`openspec/specs/pagina-noticias/spec.md`): o requisito dos estados virou dois — "chega
  pronta do servidor, sem depender de JavaScript" (cenários "Sem JavaScript" e "A leitura demora"; a variante carregando
  com "Carregando as notícias." só ao leitor de tela, para uso fora de /noticias) e "diz quando não há notícia e quando o
  banco não responde" (títulos da Q4, frases de apoio PROVISÓRIAS e os três rótulos aprovados pelo Gabriel).
  `openspec validate --all --strict`: `17 passed, 0 failed`.
- **Ressalva 4, tokens** (`tokens.css`, só acréscimo, sem cor): `--altura-do-traco-fantasma`, `--largura-etiqueta-fantasma`
  (8em), `--largura-traco-fantasma-quase-cheia` (92%), `--largura-traco-fantasma-media` (64%),
  `--largura-traco-fantasma-curta` (48%). O traço da vitrine passa de 12em ao `--largura-etiqueta-fantasma` (8em): a
  demonstração fica um pouco mais curta. Ficam os `100%` de largura cheia, como no cartão real e no `EstadoDaLista`.
- **Ressalva 5, `conteudo.ts`:** saiu o objeto `estados` (vazio, categoria vazia e indisponível eram cópia dos títulos);
  "Carregando as notícias." passou para `estadosDaLista.carregando`. Cada frase mora num lugar só, e o `conteudo.test.ts`
  confere as da Q4 contra o texto literal escrito no teste, inclusive a do indisponível inteira, juntando título e apoio.
- **`text-wrap: balance`** no `.titulo` do `EstadoDaLista`. Medido no build do e2e: em 360 px o vazio passa de
  "Nenhuma notícia publicada / ainda." a "Nenhuma notícia / publicada ainda."; em 390 e 1280 px o título do vazio cabe numa
  linha (o print de 390 não mudou, sha igual); mudaram a quebra da categoria vazia e do indisponível em 390.
- **Prints** (build do e2e, banco falso local na 3990, site na 3003, movimento reduzido; nenhum projeto real), 0 bloco
  tEXt/zTXt/iTXt em cada: novos `sem-javascript-{lista,vazio,categoria-vazia,indisponivel}-390.png` e
  `estado-vazio-360.png`; refeitos `estado-categoria-vazia-390.png` e `estado-indisponivel-390.png`. Sem mudança (sha
  igual): `estado-vazio-{390,1280}`, `estado-categoria-vazia-1280`, `estado-indisponivel-1280`. Os
  `estado-carregando-*` ficam como registro da rodada 5; /noticias não os mostra mais.
- **Comandos:** `npm run verificar` código 0 (specs 17/17; tokens: 231 arquivos varridos; prettier limpo; chave de serviço
  0); `npm test` código 0, `Test Files 61 passed (61) · Tests 3341 passed (3341)`; `npx playwright test` código 0,
  `787 passed, 18 skipped, 0 failed` (4,0 min). Estados: vazio 7/7, 89 alvos, axe 0; categoria vazia 7/7, 110 alvos, axe
  0; indisponível 7/7, 96 alvos, axe 0; banco lento 7/7, 0 pedido externo; sem JavaScript 4/4, 0 pedido externo.
- **Proposta (para o Gabriel):** um aviso discreto no filtro durante a navegação com JavaScript (por exemplo,
  `aria-busy` e o link escolhido marcado), porque, sem o `Suspense`, a troca de categoria fica até 5 s sem sinal com
  internet ruim.
- **Incompleto:** não medi a espera real na prévia nem com internet lenta de celular; o "Tentar de novo" sem JavaScript
  só foi conferido no Chromium (não no WebKit); o leitor de tela real não foi usado.

## Líder técnico — rodada 6: leituras, revisor e guardião

- **Depois do `dev-frontend` (rodada 6):** `git status` só com arquivos do escopo pedido (15 modificados e 5 PNG novos;
  `tokens.css` com numstat `11 0`) · índice vazio · `HEAD` `1f8c49e`, 204 commits · branch no remoto `1f8c49e`, `main`
  remota `18fd344` · conjunto `21128245` igual · `conferir-ambiente-local` 0. O `docs/SEGURANCA.md` é meu: na §7, uma
  linha de 5 PNG (`sem-javascript-*-390` e `estado-vazio-360`), total 200; e o cabeçalho.
- **`revisor`, 1ª invocação:** aprovado com ressalva, 0 que bloqueia: a conferência do endereço depois do "Tentar de
  novo" sempre passa (a prova é o número de cartões, e aceita ≥ 1); o e2e do banco lento não roda axe nem mede alvos (a
  tela é a lista já medida no `noticias.spec.ts`); o Lighthouse depois da mudança não estava medido.
- **`guardiao-appsec`, provisório:** APROVADO, informativa 1 (I1: o cabeçalho dizia "os 5 sem JavaScript", e um dos 5 é
  o vazio em 360, com JavaScript). **Corrigi a frase do cabeçalho**, só ela.
- **Depois da correção, as duas passagens de novo, cada uma numa invocação nova:**
  - `revisor`: aprovado com ressalva, 0 que bloqueia: o comentário de `tokens.css:585-587` diz "com os mesmos valores",
    mas o traço da vitrine passou de 12em para 8em; o e2e do banco lento não prova que o modo lento estava valendo (não
    conta consultas nem mede tempo); o e2e sem JavaScript não confere o status 200 nem o texto do banco (os outros
    cobrem); tensão com o §2.6 dos padrões: com JavaScript, ao trocar de categoria, a tela fica até 5 s sem sinal (a
    decisão é da Q13 (a); o `dev-frontend` propôs um aviso); o `CarregandoNoticias` ficou só nos testes.
  - `guardiao-appsec`, invocação de decisão, checklist inteiro: **APROVADO** · bloqueante 0 · alta 0 · média 0 · baixa 0
    · informativa 1 (I1 novo: a linha da §7 dos 16 estados diz "rodada 5", e 2 deles, `estado-categoria-vazia-390` e
    `estado-indisponivel-390`, foram refeitos na rodada 6; mesma origem e método). Não corrigido, para não abrir outra
    volta das duas passagens por uma palavra; vai declarado no Portão 2. Riscos aceitos: nenhum.
- **Pedidos do guardião, rodados por mim:** P1 a P7, `MSYS_NO_PATHCONV=1 git grep -c -a --untracked -e 'sb_secret_'`
  sobre cada um dos 7 PNG: os 7 com código 1, vazia · P8 `sb_secret_` no relatório: código 0, `relatorio.md:4` · P9
  `eyJhbGciOi`: código 0, `relatorio.md:2` · P10 `_vercel_share=`: código 1, vazia · as linhas de P8 e P9, pela forma
  `git grep -n -I` com a saída mascarada: 778, 809, 931, 932 e 1236, todas texto de comandos de busca transcritos · P11
  `git diff 1f8c49e -- 'docs/SEGURANCA.md'`: só o cabeçalho, a linha nova da §7 e a frase do total.

- **Lighthouse depois da Q13 (a)**, `R2_PUBLICADA=true npm run test:desempenho`, código 0: `/noticias` (R2 ligada, banco
  falso) desempenho 100, acessibilidade 100, SEO 100 nas 3 execuções; as 6 páginas da R1 com a R2 desligada, 100 nos
  três; o site não publicado, desempenho e acessibilidade 100.

## Líder técnico — rodada 6 na prévia de `0c81ea9`

- Deployment `8737335694`, `Preview`, `vercel[bot]`, status `success` às `2026-12-21T19:48:27Z`, host
  `portal-liacup-qd8r17cpg-liacup1.vercel.app`.
- P23: `/noticias`, `/`, `/sobre`, `/equipe`, `/projetos`, `/contato` e `/processo-seletivo`: `HTTP/1.1 200 OK`,
  `X-Robots-Tag: noindex`, `Permissions-Policy`, `Referrer-Policy: strict-origin-when-cross-origin`,
  `Strict-Transport-Security: max-age=63072000`, `X-Content-Type-Options: nosniff`; CSP de `/noticias` igual.
- O cartão na prévia (script temporário, 390 e 1280): o com link, no mouse, sobe 3 px e clareia; o sem link fica igual.
- Sem JavaScript na prévia (Chromium, `javaScriptEnabled: false`, 390): status 200, 2 cartões (o com link e o sem),
  nenhum pedido a outro host.
- CI do PR em `0c81ea9`: `Verificacoes` pass, 17m19s; `Vercel` pass.
