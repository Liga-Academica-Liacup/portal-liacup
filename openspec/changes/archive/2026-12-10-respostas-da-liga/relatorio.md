# Relatório — respostas-da-liga

Copiado de `openspec/changes/MODELO-relatorio.md` no começo da change. Cada agente escreve a
própria seção; a do agente que não entrou recebe uma linha dizendo por quê. Número quando houver
número. Incompleto declarado incompleto.

## Decisões do Gabriel no Portão 1 (07/12/2026), literal

> Portão 1 da respostas-da-liga: aceito. Commit da proposta enviado (o Gabriel usou uma
> mensagem própria, por /tmp). Pode começar o /opsx:apply.
>
> Q1 (a), com limite escrito: o protótipo só muda com o aval da liga e a autorização do
> Gabriel, e só no conteúdo; o desenho continua não mudando. Escreva essa regra no
> prototipo/README.md e na REFERENCIA-VISUAL.md §1, no lugar de "sem nenhuma alteração",
> citando esta troca (07/12/2026, os dois números da inicial, aprovada pelo Christian).
> Q2 (a). Q3 (a). Q4 (a). Q5 (a). Q6 (a). Q7 (a). Q8 (b).
>
> Os dois desvios (Equipe em 4 colunas, como o protótipo novo; o h1 do Sobre "A borboleta
> não é enfeite") estão aceitos.
>
> Acréscimo ao apply: meça o cartão "100%" em 360 px, no site e no print do protótipo,
> e confira que o número e o rótulo não quebram linha. O resultado vai no relatório; se
> quebrar, pare e traga como Qn.
>
> Daqui para frente, a mensagem de commit vai no bloco de comandos, com cat > /tmp/...
> <<'EOF', e não num arquivo da sua pasta temporária: o gestor precisa ver o texto.

Commit da proposta: `e2dccb7`, igual ao `git ls-remote origin refs/heads/feat/respostas-da-liga`.
Linha de base do apply: `git rev-list --all` com 129 linhas, índice vazio, árvore limpa.

## Decisões do Gabriel depois do lado a lado (08/12/2026), literal

> Q9 (a): registrado na §7 como diferença de quebra de linha vinda da regra do degrau;
> em 360 px o título quebra em duas linhas, como no protótipo.
>
> Q10 (b): o nome passa para a Figtree, em --color-accent-700, no mesmo tamanho; o cargo
> continua o título do cartão (Q6 (a)). O dev-frontend corrige, e o qa-acessibilidade e o
> guardiao-visual rodam de novo só sobre a Equipe. Se algum dos dois pedir outra
> correção, pare e traga ao Gabriel.
>
> Os três desvios da seção 5 estão aceitos. Depois: as verificações completas, o revisor
> e o guardião no checklist inteiro, o archive e o Portão 2, com a mensagem de commit no
> bloco de comandos (cat > /tmp/... <<'EOF').

Q9 é o h1 "A borboleta não é enfeite" numa linha em 390 px (folga de 0 px; no protótipo, duas
linhas). Q10 é a fonte do nome de quem ocupa o cargo. Os três desvios aceitos: o `numstat` 5/1 de
`processo-seletivo/conteudo.ts`; a mensagem de `numeros-da-liga/conteudo.test.ts` e o comentário de
`NumerosDaLiga.tsx`; o contraste 8,51:1 medido contra 8,52 escrito.

## Decisões do Gabriel na parada antes do Portão 2 (10/12/2026), literal

> Q11 (a). O qa-acessibilidade passa o teste de contraste da faixa do Sobre a exigir
> 4,5:1 e mostra o teste falhando, e corrige a busca dos nomes do §4.2 para a página
> inteira, não só o <main>. Junto, na mesma rodada: Q15 (a) e o "de conteúdo" que falta
> na linha 3 do prototipo/README.md. Autorizo a quarta passagem do revisor e a terceira
> do guardiao-appsec, só sobre o diff desta rodada, não sobre a change inteira. Se algum
> dos dois pedir outra correção, pare e traga ao Gabriel.
>
> Q12 (a): o Gabriel abriu os 12 PNG e aprova. Escreva "Gabriel, 10/12/2026, Q12 (a)"
> na linha da §7.
>
> Q13 (a): a entrada no DADOS-PESSOAIS.md (prazo ligado ao mandato, quem retira o nome,
> autorização da liga pelo Christian em 07/12) vai para a lancamento-r1; registre o
> destino no relatório.
> Q14 (a): o token --font-size-nome-do-fundador fica registrado como órfão, com destino
> lancamento-r1.
>
> Correção de destino: o comentário de supabase/seed.sql:17-20 vai para a
> papeis-da-diretoria-no-banco (R2), não para a R3.
>
> Depois: o archive e o Portão 2, com os comandos Git e a mensagem de commit no bloco
> (cat > /tmp/... <<'EOF').

**Destinos registrados (fora desta change):**

- **`lancamento-r1`:** a entrada no `docs/DADOS-PESSOAIS.md` para os nomes publicados no site
  (diretoria e docentes), com prazo ligado ao mandato, quem retira o nome na passagem de gestão e a
  autorização da liga pelo Christian em 07/12/2026 (Q13 (a); achado A2 da passagem 1 do
  `guardiao-appsec`).
- **`lancamento-r1`:** o token órfão `--font-size-nome-do-fundador` (`src/estilos/tokens.css:412`),
  sem uso desde a saída do bloco "Fundadores discentes" e com o mesmo valor e origem de
  `--font-size-nome-do-ocupante` (Q14 (a)).
- **`papeis-da-diretoria-no-banco` (R2):** o comentário de `supabase/seed.sql:17-20`, que diz que
  o documento não registra quem ocupa os cargos, desatualizado pelo §4.3 de 07/12/2026.

**Data do archive:** o archive roda em 10/12/2026. O caminho da linha da §7 do `SEGURANCA.md` passa
de `archive/2026-12-08-respostas-da-liga` para `archive/2026-12-10-respostas-da-liga` no mesmo
diff (critério do I1).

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

Tarefas 3.1, 3.2 e 3.3 (07/12/2026).

- **Arquivos:** D 2 · M 24, todos em `src/`. **3.1:** `features/equipe/` (`tipos.ts`, `conteudo.ts`,
  `regras.ts`, `conteudo.test.ts`, `CartoesDaDiretoria.tsx` e `.module.css`, `TituloDoBloco.tsx`, só
  o comentário que citava o bloco); `FundadoresDiscentes.tsx` e `.module.css` apagados; rota
  `equipe/page.tsx` e `page.module.css`, só o comentário. **3.2:** `features/sobre/` (`tipos.ts`,
  `conteudo.ts`, `regras.ts`, `conteudo.test.ts`, `FaixaDoSobre.*`, `HistoriaDaLiga.*`); rota
  `sobre/page.tsx`. **3.3:** `processo-seletivo/conteudo.ts`, `numeros-da-liga/conteudo.ts`,
  `paginas-publicas.json`, `paginas-publicas.test.ts`; `numeros-da-liga/conteudo.test.ts` (desvio,
  abaixo). `tokens.css`: 8 linhas acrescentadas, 0 removidas.
- **Token novo:** `--font-size-nome-do-ocupante: 15.5px`. Origem: o nome de cada ligante no
  protótipo (15,5 px, fonte dos títulos). É a letra de nome de pessoa menor que o `h3` de 18 px do
  cartão (D3).
- **Comandos:** `npm test` código 0, 25 arquivos, 441 testes, 0 falhas, imprimindo
  `Equipe · cargos: 6 · ocupantes: 6 (5 pessoas) · docentes: 2`, `Sobre · história: 2 parágrafos ·
itens: 4 · parágrafos: 5` e `números: 4`. `npm run verificar` 0 (specs 15 de 15; prettier, lint,
  tokens com 167 arquivos e tipos sem achado). `npm run lint` 0, `verificar:tokens` 0,
  `verificar:tipos` 0. `git diff --exit-code main --` nos componentes e tipos do processo seletivo
  e dos números: 0. `grep -r -c -F 'Fundadores discentes' src`: nenhum arquivo acima de 0.
  `grep -c -F 'A borboleta não é enfeite' src/features/sobre/conteudo.ts`: 1.
  `npx playwright test`, a suíte inteira: **código 1, 0 testes rodados**. A coleta para em
  `sobre-e-equipe.ts:126`, "não achei o título principal do Sobre na §7". O leitor do e2e ainda lê
  a §7 antiga, e corrigir isso é a tarefa 4.1. Sem os 5 specs que importam esse leitor
  (`listas-anunciadas`, `menu-por-teclado`, `paginas-publicas`, `processo-seletivo`, `vitrine`):
  código 0, 231 passaram, 0 falharam.
- **Contraste, medido no pixel, nas 7 larguras** (360 a 1280). O texto é o pixel de maior contraste
  no recorte do elemento, e o fundo é a cor mais frequente; o valor bate com o calculado pelo estilo.
  Na faixa do Sobre, sobre `--color-accent-800` `#4e3260`:
  - sobretítulo `--color-accent-300` `#dcc5e8`, 12 px: **6,77:1** (6,76 arredondado para baixo);
  - título `--color-bg` `#f5ead8`: **9,05:1**;
  - frase `--color-accent-200` `#eee0f4`, 19 px: **8,52:1**.

  Na Equipe, o nome `--color-accent-800` `#4e3260` sobre o fundo do cartão, `--color-bg` `#f5ead8`:
  **9,05:1** nos 6 nomes, em cada largura. Nenhum par abaixo de 4,5.
- **Borboleta da faixa do Sobre:** 0 sobreposição com as linhas de texto nas 7 larguras (de 4
  linhas em 1280 a 7 linhas em 360).
- **Cartão "100%" em 360 px, no site:** cartão de 155,8 px (área interna de 111,8 px). "100%" mede
  87,6 px, em 1 linha, e "eventos gratuitos", 105,8 px, em 1 linha. Nenhum passa da área interna.
  Nas outras 6 larguras também ficam numa linha, sem rolagem horizontal. Bate com o protótipo
  (156 / 87,6 / 105,8).
- **Desvios:**
  - `git diff --numstat main -- src/features/processo-seletivo/conteudo.ts` dá `5	1`, e não `1	1`.
    A linha nova passa dos 100 caracteres, e o Prettier do `verificar` quebra o item em 5 linhas.
    Só o item da etapa 2 mudou.
  - `numeros-da-liga/conteudo.test.ts`: uma mensagem esperada passou de "cursos representados"
    para "eventos gratuitos". Sem isso, o `npm test` fica vermelho.
  - `paginas-publicas.test.ts`: troquei o `p` também na linha 141, que a D7 não lista.
  - Arquivos acima de 150 linhas, já acima antes: `tokens.css` (509, eram 501) e
    `paginas-publicas.test.ts` (337, eram 337).
- **Melhorias de UI ou UX propostas:**
  - Em 390 px, o nome (15,5 px, fonte dos títulos) fica perto do peso do `h3` do cargo. Proponho
    olhar o lado a lado antes de decidir se o nome vai na letra do texto. Motivo: a hierarquia entre
    cargo e nome.
  - Dois comentários antigos ficaram fora do meu escopo: `NumerosDaLiga.tsx:38` ("21 membros
    ativos") e `ObjetivosDaLiga.module.css:40` ("como nos fundadores da Equipe").
- **Correção pedida pelo líder técnico:** os dois comentários foram corrigidos, só eles
  (`git diff --numstat` dá `1	1` em `NumerosDaLiga.tsx` e `1	1` em `ObjetivosDaLiga.module.css`).
  Depois, `npm run verificar` deu 0 e `npm test` deu 0, com 441 testes e 0 falhas.
- **Incompleto:** a suíte e2e inteira não foi medida (0 de N), porque depende da 4.1. O
  `docs/SEGURANCA.md` aparece modificado no `git status`, e não fui eu que mudei.

### Correção Q10 (08/12/2026)

- **Arquivo:** só `src/features/equipe/componentes/CartoesDaDiretoria.module.css`. O `.tsx` não
  mudou. Em `.ocupante`: `--font-heading` virou `--font-body` (Figtree), `--line-height-titulo`
  (1,12) virou `--line-height-body` (1,55), o `letter-spacing` de título saiu (não há token de
  espaçamento do texto; o computado é `normal`, o mesmo do corpo), e a cor passou a
  `--color-accent-700`. Tamanho igual, `--font-size-nome-do-ocupante`. Comentário do topo e da
  classe atualizados. O par `#683f74` sobre `#f5ead8` dá **6,91:1** (6,914, calculado pelo estilo,
  não medido no pixel).
- **Token:** o comentário de `--font-size-nome-do-ocupante` não mudou e continua verdadeiro como
  origem do tamanho (o protótipo); ele não cita a fonte. A linha 114 desta seção ("fonte dos
  títulos") descreve a passagem de 07/12.
- **Comandos:** `npm test` código 0, 25 arquivos, 441 testes, 0 falhas. `npm run verificar` 0
  (tokens: 167 arquivos, nenhuma cor ou medida à mão). `npm run lint` 0. `npx playwright test` 0,
  581 passaram, 0 falharam.
- **Medido no `next dev` na porta 3107** (encerrado depois; porta 3107 livre, e 3000 e 3001 livres
  depois do e2e). Em 390 e 360 px, nos 6 nomes: fonte `Figtree`, peso 400, `15.5px`, altura de
  linha `24.025px`, espaçamento `normal`, cor `rgb(104, 63, 116)` (`#683f74`); o cargo segue em
  `Caprasimo`. Linhas do nome:

  | Cargo                           | 390 px | 360 px |
  | ------------------------------- | ------ | ------ |
  | Presidente                      | 1      | 2      |
  | Vice-presidente                 | 2      | 2      |
  | Diretor(a) financeiro(a)        | 2      | 2      |
  | Secretário(a)-Geral             | 2      | 2      |
  | Diretor(a) de ensino e extensão | 2      | 2      |
  | Diretor(a) de pesquisa e mídia  | 2      | 2      |

- **Incompleto:** o contraste não foi medido no pixel nesta passagem, só calculado.

### Correção pedida pelo revisor (08/12/2026)

- **Arquivo:** só `src/features/equipe/conteudo.test.ts`. O teste dos ocupantes deixou de repetir
  os 6 nomes e passou a conferir a estrutura (D3): 6 ocupantes, nenhum vazio (nomeando o cargo) e 5
  pessoas distintas. Nenhum nome da diretoria no teste; os outros testes não mudaram. O "Ágata" da
  linha 117 é do teste das iniciais, com nome inventado, e ficou.
- **Falhando uma vez (RP-12),** com alteração temporária em `features/equipe/conteudo.ts`:
  ocupante vazio na linha 68 deu `cargos sem ocupante: expected [ 'Diretor(a) de ensino e
extensão' ] to deeply equal []`; um nome a mais na linha 58 deu `pessoas distintas nos seis
  cargos: expected 6 to be 5` (1 falha, 9 passaram). `sha256sum` de `conteudo.ts` (`a8164ffc…`) e
  do teste (`23aa5290…`) iguais antes e depois.
- **Comandos:** `npm test` código 0, 25 arquivos, 441 testes, 0 falhas, imprimindo
  `Equipe · cargos: 6 · ocupantes: 6 (5 pessoas) · docentes: 2`. `npm run lint` 0.
- **Incompleto:** o "5 pessoas" ainda depende da diretoria: se a próxima tiver 6 pessoas, o teste
  muda nessa linha. `npm run verificar` e `npx playwright test` não rodados (fora do pedido).

### Correções da segunda revisão (08/12/2026)

- **`features/sobre/componentes/HistoriaDaLiga.tsx`:** comentário "Carregando, erro e vazio" no
  padrão do `ObjetivosDaLiga`, e `if (paragrafos.length === 0) return null`. Decisão: sem
  parágrafo, o bloco inteiro some, título e quadro incluídos, como Objetivos, Diretoria e Docentes.
- **`app/(site)/(publicas)/equipe/page.tsx`:** a condição dos docentes passou a envolver a `div`
  da faixa de superfície; o comentário diz que a faixa some junto. Sem mudança visual com dado.
- **`features/equipe/componentes/TituloDoBloco.tsx`:** só a quebra do comentário (até 80 colunas).
- **`features/sobre/conteudo.test.ts`:** o teste da faixa passou a conferir a frase do §2.7
  (`toMatch(/^A metamorfose das borboletas .+\.$/)`). Falhando uma vez (RP-12), com o começo da
  frase apagado temporariamente em `conteudo.ts`: `1 failed | 7 passed (8)`, código 1.
  `sha256sum` de `conteudo.ts` `62b2a0c3…` igual antes e depois.
- **Comandos:** `npm test` código 0, 25 arquivos, 441 testes, 0 falhas. `npm run lint` código 0.
  `npx prettier --check` nos 4 arquivos código 0.
- **Incompleto:** `npm run verificar` e `npx playwright test` não rodados (fora do pedido; sem
  servidor).

## dev-dados

- **Migrações:** `<números>` · **tabelas:** `<nomes>`
- **Acesso por linha:** `banco:rls` <código> · políticas: <n permissões, n recusas>
- **Tipos:** `banco:tipos:check` <código>
- **Incompleto:** <o que, ou "nada">

## guardiao-visual

Tarefa 5.1, 08/12/2026, árvore de trabalho da `feat/respostas-da-liga` sobre `e2dccb7`.
`npm run build` código 0; `iniciar-servidor.mjs` publicado na 3000 e não publicado na 3001,
derrubados no fim (3000 a 3002 livres). **Método:** o da `inicio-completo`: Chromium do Playwright,
escala 1, 390 × 844 e 1280 × 800, página inteira, movimento reduzido, depois das fontes e imagens;
posições dos blocos lidas no DOM; recorte, contagem e montagem com o `sharp` do projeto, por scripts
na pasta temporária do sistema (scratchpad), fora do repositório. Contagem: pixel diferente é
qualquer canal RGB diferente. Referência do arquivo: o miolo da moldura `#888888` da direita de
`lado-a-lado-inicio-*` (x 453, y 60, 390 × 3070; x 1343, y 60, 1280 × 2057). **Origem dos PNG
(RP-13):** `lado-a-lado-<página>-*`: `prototipo/prints/<página>-*` à esquerda e a captura da 3000 à
direita; `lado-a-lado-inicio-arquivo-*`: o recorte arquivado, a captura e a máscara de diferença;
`raiz-nao-publicada-*`: a captura da 3001. O `tasks.md` não foi marcado.

- **Comparado:** 4 páginas (`/`, `/equipe`, `/sobre`, `/processo-seletivo`) × 390 e 1280 contra o
  gabarito de 07/12; `/` contra o arquivo; a raiz não publicada · **12 PNG** em
  `openspec/changes/respostas-da-liga/prints/`, cada montagem conferida contra as fontes (0 pixel)
  · rolagem horizontal 0 nas 10 capturas
- **Inicial contra o arquivo, por bloco.** 1280 (2057 = 2057): cabeçalho 0 de 160.000 · hero 0 de
  759.040 · números **3.689** de 209.920, só nos cartões 1 (1.389) e 2 (2.300), 3 e 4 com 0 · faixa
  0 de 509.440 · contato 0 de 552.960 · rodapé 0 de 441.600. **390** (3049 contra 3070): os dois
  primeiros cartões passaram de 128,64 para 107,72 px, **deslocamento de 20,92 px** de tudo abaixo
  deles. Cabeçalho 0 de 24.180 · hero 0 de 349.050 · números **5.424** de 111.150, só nos cartões 1
  (2.134) e 2 (3.290); do fim deles até o fim do bloco, com o arquivo +21 linhas, 0 (cartões 3 e 4:
  0 e 0) · faixa 1.021 de 171.600 · contato 3.076 de 204.360 · rodapé 1.551 de 328.770, alinhados
  pelo topo +21. Esses 5.648 são o meio pixel: com +20, o `h2` do contato e a última linha dão 0, e
  o aviso, o botão e o e-mail não. **Controle:** no navegador, sem tocar no código, os dois
  cartões voltam a "21 membros ativos" e "7 cursos representados": **0 de 1.197.300** (390) e
  **0 de 2.632.960** (1280) contra o arquivo. Toda diferença vem dos dois cartões
- **Raiz não publicada:** 390 × 844 e 1280 × 800, iguais ao arquivo: **0 de 329.160** e **0 de
  1.024.000**; sha256 iguais
- **`/processo-seletivo` contra o arquivo da `inicio-completo`:** com o texto antigo da etapa 2
  posto no navegador, 0 de 1.296.360 (390) e 0 de 2.942.720 (1280). A etapa 2 tem 2 linhas a mais
  em 390 (+44,94 px) e 1 em 1280 (+22,47)
- **Diferenças: 36**: 16 adaptação aprovada (A, §3 ou §7) · 8 correção obrigatória (C, §6) · 10
  decisão do Gabriel (G) · 1 melhoria a aprovar (M) · **1 defeito (D)**
  - Todas: cabeçalho 1280 com 125,2 contra 114,4 px (A §3) · só os destinos que existem, sem
    "Painel" (G, §4, R3) · botões em `#82558f` e bordas mais escuras (A §3) · página atual
    sublinhada (A §3) · rodapé só com os destinos que existem, sem "Painel da diretoria" (G §4) ·
    e-mail e campus certos (C §6) · ícones, "liacup.unb" e passo de 44 (A §7) · última linha
    centralizada (A §7)
  - Início: números e rótulos **iguais** ao gabarito novo; preenchimento 22 contra 24 (A §7) ·
    borboleta no hero, lema `#82558f` (A §7) · agenda, notícias e conteúdo educativo ausentes,
    3049 contra 7321 e 2057 contra 3624 px (G, R2/R5) · faixa fechada (A §7) · contato sem frase
    nem botão (A §7) · logo e Gmail agora no gabarito também; o site não tem as legendas (C §6) ·
    `liacup.unb@gmail.com` (C §6) · rótulo `#645c50` e vão de 22 (A §7)
  - Equipe: sem a frase da faixa (A §7) · 6 cargos contra 8 pessoas (C §6) · sem círculo (A §7) ·
    cargo como `h3` e nome abaixo; no gabarito o nome é o título e o cargo vem em letra menor
    (G, Q6 (a)) · 4 colunas, 4 + 2 em 1280 (G, desvio aceito) · sem "Ligantes" (A §7) · iniciais MC
    e KG (A §7) · "Kerolyn Ramos Garcia" (C §6) · texto das docentes do §4.1 (G)
  - Equipe, proposta do `dev-frontend` (M): em 390, nome em Caprasimo 15,5 px, mesma cor
    `#4e3260`, colado no `h3` de 18 px. Em 4 dos 6 cartões o cargo tem 2 linhas e o nome mais 2: 4
    linhas na mesma letra e cor, separadas só por 2,5 px de tamanho. Lê-se o cargo e o nome como um
    título só. Em 1280, cada um numa linha, e a diferença se vê melhor. Sem decisão minha
  - Sobre: §2.1 e §2.2 em "Como a Liga começou" (G, Q5 (a)) · quadro com borboleta (G) · 4
    objetivos com `h3` (G) · 01 a 04 em `#683f74` (G, Q12 (a)) · faixa igual ao gabarito em 1280 (312
    = 312 px)
  - **Sobre, 390 (D):** o `h1` "A borboleta não é enfeite" cabe numa linha no site e quebra em duas
    no gabarito; faixa de 336 contra 367 px. Causa medida: o título mede 354,8 px numa linha; a
    coluna tem 354,8 px no site (17,6 px de margem, `--space-4`, regra do degrau) e 354 no
    protótipo (18). Folga de 0 px: outra fonte ou outro navegador pode quebrar. A margem tem regra;
    a quebra diferente não tem aval
  - Processo seletivo: faixa fechada, sem datas nem botões (C §6) · "Etapas" (A §7) · etapas do §5.5,
    a 2 com o produto (C §6, Q3 e Q4 (a)) · requisitos e FAQ do §5 (C §6) · selo "Inscrições
    fechadas" (A §7)
- **Não comparado:** nada. Não medido: hover, foco e menu aberto; as larguras sem gabarito; contraste
  (é do `qa-acessibilidade`). **Barreira:** nenhuma recusa

### Rodada da Equipe depois da Q10 (08/12/2026)

Só a `/equipe`, depois da correção do `.ocupante` (Q10 (b)). `npm run build` código 0;
`iniciar-servidor.mjs publicado` na 3000, derrubado no fim (3000 a 3002 livres). Mesmo método da
rodada anterior (Chromium do Playwright, escala 1, 390 × 844 e 1280 × 800, página inteira,
movimento reduzido; `sharp` do projeto, scripts na scratchpad). Refeitos só
`lado-a-lado-equipe-390.png` (874 × 4234) e `lado-a-lado-equipe-1280.png` (2654 × 2038), com o
gabarito de `prototipo/prints/` à esquerda; montagem conferida contra as fontes: 0 pixel.

- **DOM, 6 cartões × 2 larguras:** nome em `Figtree` 15,5 px, peso 400, linha 24,025 px,
  espaçamento `normal`, `rgb(104, 63, 116)` (`#683f74`); cargo `h3` em Caprasimo 18 px. Rolagem
  horizontal 0 nas 2 (`scrollWidth` igual a `clientWidth`).
- **Altura:** página de 2309 para 2349 px (390) e de 1354 para 1367 (1280). Cada linha do nome
  passa de 17,36 para 24,03 px (+6,66). 390: cartões de 144,2 para 157,5 px, 3 linhas da grade ×
  13,31 = +39,9. 1280: de 106,7 para 113,4 e de 86,6 para 93,2, 2 × 6,66 = +13,3. As contas fecham
  sem sobra: nenhuma quebra de linha nova (390: 1 linha na Presidente, 2 nos outros 5; 1280: 1).
- **Grade:** colunas no mesmo x de antes (390: 17,6 e 201,6, largura 170,8; 1280: 40 · 346,6 ·
  653,2 · 959,8, largura 280,2), 4 + 2 em 1280, vão entre linhas igual (13,19 em 390; 26,39 em
  1280), cartões da mesma linha com a mesma altura. As duas linhas da grade de 1280 têm alturas
  diferentes (113,4 e 93,2) como antes (106,7 e 86,6): a descrição da Presidente tem 3 linhas.
- **Pixel, captura nova contra a anterior:** acima da grade 0 de 107.250 (390) e 0 de 471.040
  (1280); do topo do cartão até o nome, 0 nos cartões 1 a 4 e cerca de 2.000 nos 5 e 6 (topo
  fracionário, meio pixel); abaixo da diretoria, alinhado por +40 e +13 linhas, 406 e 8.031 (meio
  pixel: deslocamentos de 39,94 e 13,31). **Controle:** no navegador, sem tocar no código, o nome
  volta à fonte dos títulos, `--color-accent-800`, `--line-height-titulo` e
  `--letter-spacing-titulo`: **0 de 900.510** (390) e **0 de 1.733.120** (1280) contra a captura
  anterior. Toda diferença da rodada vem do estilo do nome.
- **Reclassificação:** a diferença do nome sai de M e passa a **G, Q10 (b)**: nome em Figtree 15,5
  px, `--color-accent-700`, abaixo do `h3` do cargo; no gabarito, o nome é o título em Caprasimo e
  o cargo vem em Figtree menor. As outras 9 da Equipe não mudam. **Diferença nova: nenhuma.** A
  altura maior dos cartões é efeito da própria Q10 (b) e entra na mesma linha.
- **Contagem: 36**, como antes: 16 A · 8 C · **11 G** (+1) · **0 M** (−1) · 1 D. Mudou 1. O D é o
  `h1` do Sobre em 390, fora desta rodada; a Q9 (a) trata dele, e a reclassificação fica para quem
  refizer o Sobre.
- **Não medido:** as outras páginas; contraste no pixel (é do `qa-acessibilidade`); larguras sem
  gabarito; hover e foco. **Barreira:** nenhuma recusa.

## qa-acessibilidade

Tarefas 4.1 e 4.2 (08/12/2026). M 8, todos em `tests/e2e/`: `sobre-e-equipe.ts`, `sobre.spec.ts`,
`equipe.spec.ts`, `leitura-da-inicial.ts`, `pagina-inicial.spec.ts`, `processo-seletivo.spec.ts`,
e só a D7 em `listas-anunciadas.spec.ts` e `paginas-publicas.spec.ts`.
`git diff --exit-code main --` em `interruptor`, `contato`, `projetos` e `playwright.config.ts`: 0.

- **Cobertura:** as 6 páginas da lista (publicado, 3000) e a raiz não publicada (3001) × 360, 390,
  430, 480, 768, 1024 e 1280. `npx playwright test` inteiro: **código 0, 581 passaram, 0
  falharam**. Dos 581, 91 vão ao modo não publicado (42 do grupo "site NAO publicado" do
  interruptor, mais os da raiz não publicada e do 307), e 490 só ao publicado.
- **Medições:** axe 0 violações (63 linhas "Violacoes de acessibilidade", todas 0) · `páginas
  verificadas: 6 de 6` nas 7 larguras · rolagem horizontal 0 de 91 medidas · alvos 119 medidos por
  largura até 1024 e 101 em 1280 / 0 abaixo de 44 px · foco 77 controles por largura até 1024 e 101
  em 1280 / 0 sem foco visível.
- **Leitores do documento (D8, 1 a 4), por largura, 7 de 7:**
  - Equipe: `cargos lidos: 6 · ocupantes: 6 (5 pessoas) · docentes: 2`. Cada nome do §4.3 é
    conferido como o elemento logo depois do `h3` do cargo. "Fundadores discentes", título do §4.2 e
    bloco que a §7 diz que saiu, mais os 5 nomes como item de lista próprio: 0 achados.
  - Sobre: o `h1` e a frase conferidos com o §2.7, 1 `h1`, 0 divergências. O §2.1 é o 1º parágrafo
    da história. Parágrafos lidos: §2.1 1 · §2.2 1 · §2.3 2 · §2.4 1 · §2.5 1 · **§2.6 1** · §2.7
    2 itens.
  - Inicial: `números lidos do documento: 4` (4, 100%, 4, 2026). "membros ativos" e "cursos
    representados", lidos da §1 da REFERENCIA ("... viraram ..."), procurados dentro e fora do
    `<main>`: 0 achados.
  - Processo seletivo: "Começo do semestre", lido da nota do §5.1, está entre os 34 termos
    procurados, com 0 achados. A etapa 2 é lida do §5.5 com a explicação.
- **Contraste (RP-09), 7 de 7 larguras:** na faixa do Sobre, sobre `--color-accent-800`
  `#4e3260`: sobretítulo `--color-accent-300` `#dcc5e8` 6,76:1; título `--color-bg` `#f5ead8`
  9,05:1; frase `--color-accent-200` `#eee0f4` **8,51:1** (8,5188, arredondado para baixo; o D4 e o
  comentário do CSS dizem 8,52). Na Equipe: nome `--color-accent-800` `#4e3260` sobre `--color-bg`
  `#f5ead8` 9,05:1 nos 6 cartões (42 medidas).
- **Verificação nova demonstrada falhando (RP-12), as 9 do D8**, em 390 px (a 2 no `vitest`).
  Antes: `sha256sum` de 8 arquivos de `src/` e 14 de `tests/e2e/`. Depois: `sha256sum -c` com 22
  OK, `git status --porcelain` igual, `git grep -c --untracked DEMO-RP12 -- src tests/e2e` com
  código 1. `src/proxy.ts` ficou fora. O verde é a suíte inteira, 581 de 581, e o `vitest` com 10
  de 10.
  1. Ocupante trocado → `§4.3, quem ocupa "Presidente"`: esperado "Eloah Pires de Almeida",
     recebido "Helena de Souza Fernandes" · verde.
  2. Cargo sem ocupante → `cargo "Secretário(a)-Geral" sem ocupante` · verde, com 10 de 10.
  3. Fundadores de volta → `"Fundadores discentes" em <h2> na <section> "Fundadores discentes"`,
     mais os 5 nomes como `<li>` · verde.
  4. Na frase, "radicais" trocada por "profundas" → `§2.7, frase logo abaixo do título`, com o
     esperado e o recebido · verde.
  5. Apresentação de volta à faixa → "a apresentação do §2.1 não é o primeiro parágrafo da
     história" e "está na faixa do topo" · verde.
  6. Sobretítulo em `--color-accent-600` → `--color-accent-600 #82558f sobre --color-accent-800
     #4e3260: 1,87:1`, e o axe acusa `color-contrast` · verde.
  7. Etapa 2 sem a explicação → `§5.5, etapa 2, caráter`: esperado com o produto, recebido
     "Etapa eliminatória." · verde.
  8. "100%" trocado por "100" → `número 2 (§9)`: esperado "100%", recebido "100" · verde.
  9. "membros ativos" de volta no rótulo → `"membros ativos" em seção 2 (números)` · verde.
- **Defeitos:** nenhum no produto. Observação: o 8,52 do D4 e de `FaixaDoSobre.module.css` não é
  arredondado para baixo (o valor certo é 8,51). Continua acima de 4,5. · **Sem cobertura:** as
  demonstrações rodaram só em 390 px; as outras larguras ficam cobertas pelo verde. O
  `sobre-e-equipe.ts` tem 770 linhas (eram 528). Não mediu leitor de tela real, nem Safari ou
  Firefox: só o Chromium do Playwright.

### Rodada da Equipe depois da Q10 (08/12/2026)

Só a `/equipe`, depois da correção do `.ocupante` em `CartoesDaDiretoria.module.css`. Nenhum arquivo
de `tests/` mudou: nenhum teste nem texto de teste nomeia a cor antiga do nome nem a fonte dos
títulos para ele (busca por `4e3260`, `accent-800`, `font-heading`, `fonte dos títulos`,
`ocupante` em `tests/`; o único `#4e3260` é o exemplo de formato do `nomeDaCor`, em
`sobre-e-equipe.ts:674`, que não fala do nome).

- **Specs que cobrem a rota** (por busca de `equipe` em `tests/`): `equipe.spec.ts`,
  `paginas-publicas.spec.ts` (a lista tem `/equipe`), `listas-anunciadas.spec.ts` e
  `interruptor.spec.ts` (`/equipe` entre as quatro rotas: 307 no não publicado, 200 no publicado).
  `npx playwright test tests/e2e/equipe.spec.ts tests/e2e/paginas-publicas.spec.ts
tests/e2e/listas-anunciadas.spec.ts tests/e2e/interruptor.spec.ts`, com `next build` novo (3000
  e 3001 livres antes): **código 0, 238 passaram, 0 falharam** · equipe 42 · paginas-publicas 126
  · listas-anunciadas 7 · interruptor 63, dos quais 42 no grupo "site NAO publicado (3001)" e 7 nos
  dois modos.
- **Contraste do nome, no teste** ("o nome de quem ocupa cada cargo é legível…"): `nomes medidos
nos cartões: 6 · abaixo do mínimo: 0` nas 7 larguras; as **42 medidas** dizem `15.5px peso 400,
  texto normal, mínimo 4,5:1): --color-accent-700 #683f74 sobre --color-bg #f5ead8 … 6,91:1`. O
  teste lê o estilo computado, não o pixel.
- **Contraste do nome, no pixel** (script fora do repositório, na pasta temporária; `next start`
  publicado na 3000, escala 1, captura de cada nome, fundo = cor mais frequente, texto = pixel de
  maior contraste): **42 de 42** com texto `#683f74` sobre `#f5ead8` = **6,91:1** (de 4.300 a 11.825
  px lidos por nome); estilo `Figtree 15.5px rgb(104, 63, 116)` nos 42.
- **axe na `/equipe`:** 0 violações nas 7 larguras (25 regras aplicadas até 1024, 23 em 1280), e 0
  também no `paginas-publicas` com o menu aberto. **Rolagem horizontal:** `scrollWidth` igual a
  `clientWidth` nas 7 (360 a 1280).
- **Alvos de toque só da `/equipe`** (mesmo seletor do `paginas-publicas`, menu aberto onde há
  botão): **17 medidos** por largura de 360 a 1024 (10 na página, 7 no menu) e **14** em 1280 · **0
  abaixo de 44 px** · menor lado 44,00 px. No conteúdo da Equipe, 0 alvos (não há link nem botão).
  Nas 6 páginas: 119 alvos até 1024 e 101 em 1280, 0 abaixo de 44 px; foco 77 controles (101 em
  1280), 0 sem foco visível; listas 35 de 35 com `role="list"`.
- **Servidores:** o do Playwright e a 3000 do script, encerrados; 3000, 3001 e 3002 livres no fim.
- **Defeitos:** nenhum. **Sem cobertura:** o contraste no pixel não é teste do repositório (é
  medida avulsa desta rodada); nenhuma verificação nova, então nada a demonstrar falhando (RP-12).
  Só o Chromium do Playwright.

### Correções pedidas pelo revisor (08/12/2026)

M 3, todos em `tests/e2e/`: `sobre.spec.ts`, `sobre-e-equipe.ts`, `pagina-inicial.spec.ts`. Nada
em `src/` (`src/features/equipe/conteudo.test.ts` com o mesmo `sha256sum` antes e depois).
`git status --porcelain` igual ao de antes (50 linhas). `tsc` 0, `eslint` 0, `prettier --check` 0.

- **1. Posição do quadro da história** (`sobre.spec.ts`): mede a caixa que junta **todos** os
  parágrafos depois do `h2` (§2.1 e §2.2), e não só o primeiro. "Ao lado" = à direita da caixa e
  começando acima do fim dela; "abaixo" = depois do último parágrafo. Novo: o número de parágrafos
  medidos tem de ser o do documento. Na suíte: `parágrafos da história medidos: 2 de 2` nas 7
  larguras; ao lado em 1280, abaixo em 360 a 1024 (em 390: texto y 545–1030, quadro y 1065–1331).
- **2. `CONTAGEM_DA_EQUIPE`** (`sobre-e-equipe.ts`): `ocupantes:` passa a ser `DOC.ocupantes`, o
  tamanho da lista "Quem ocupa cada cargo" lida do §4.3, e não `DOC.cargos.length`. O texto não
  mudou (`ocupantes: 6 (5 pessoas)`), igual ao do teste de unidade; nenhum teste compara as duas
  saídas como texto.
- **3. Nomes de uma letra** (`pagina-inicial.spec.ts`): contra a `main`, só os dois `(t) =>` das
  linhas 1025 e 1039 são desta change; viraram `(rotulo) =>`. Os `(s)`, `(n, grupo)`, `(g)` e
  `(b)` já estavam na `main` (linhas 1018 a 1025 dela) e ficaram. `git diff main -- tests/` sem
  nenhum nome de uma letra novo.
- **4. RP-12, demonstrado falhando**, em 390 px (o 1 também em 1280). Método do D8, com uma
  diferença: o defeito foi posto **pelo teste, no navegador** (DOM ou estilo injetado), e não em
  `src/`, porque o `dev-frontend` mexe em `src/` ao mesmo tempo. Antes: cópia e `sha256sum` dos 29
  arquivos de `tests/`. Depois: `sha256sum -c` 29 OK, mesma lista de arquivos,
  `git grep -c --untracked DEMO-RP12 -- src tests/e2e` código 1.
  - A. Quadro movido para entre os dois parágrafos → 390: `o quadro não está abaixo do texto: 2
    parágrafos x 18-372 y 545-1283 · quadro x 18-372 y 719-985`; 1280: `não está ao lado` · verde.
  - B. Nome na Equipe em `--color-accent-300` → `abaixo do mínimo: 6`, `--color-accent-300 #dcc5e8
    sobre --color-bg #f5ead8 (superfície <body>): 1,33:1` · verde, `abaixo do mínimo: 0`.
  - C. "Próximo processo: Começo do semestre." no `<main>` do Processo seletivo → `achados: 1`,
    `a página mostra: Começo do semestre` · verde, `achados: 0`.
  - D. "12 membros ativos" no `<footer>` da raiz → `achados: 1`, só `rótulos que saíram dos
    números: "membros ativos" fora do <main>` (a busca no `<main>` não acusou, como devia) · verde.
- **Suíte inteira**, `next build` novo, 3000 a 3002 livres antes: **código 0, 581 passaram, 0
  falharam**, duas vezes (a segunda depois do `prettier --write`, que só juntou uma linha do
  `sobre.spec.ts`) · axe 63 linhas, todas 0 · nomes na Equipe 6 por largura, 0 abaixo do mínimo.
  Servidores encerrados; 3000, 3001 e 3002 livres no fim.
- **Defeitos:** nenhum no produto. **Sem cobertura:** as demonstrações rodaram só em 390 (e 1280
  no 1); simulam o defeito no navegador, não no código-fonte. Não medi se a medida antiga (só o
  1º parágrafo) passaria com o quadro entre os dois. Só o Chromium do Playwright.

### Demonstrações pedidas pela segunda revisão (08/12/2026)

Nenhuma mudança permanente fora desta seção; nenhuma verificação quebrada, nada corrigido em
`tests/`. Documentos: violação numa **cópia** de `REFERENCIA-VISUAL.md`, `conteudo-institucional.md`,
protótipo e `tokens.css` na pasta temporária, com o Playwright rodado de lá
(`--config` do repositório, `--list`, `largura-390`); o leitor usa `process.cwd()`, então lê a
cópia. Páginas: DOM mexido pelo próprio teste (marca `DEMO-RP12`), em 390, contra `next build` desta
rodada. Depois: `sha256sum -c` 32 OK (29 de `tests/`, os 2 docs e o protótipo), mesma lista de 29
arquivos em `tests/`, `git grep -c --untracked DEMO-RP12 -- src tests/e2e` código 1,
`git status --porcelain` igual (50 linhas). Verde real: `pagina-inicial`, `equipe` e `sobre` em 390
contra os docs verdadeiros, **código 0, 29 de 29**. 3000, 3001 e 3002 livres no fim.

| Verificação | Vermelho (código 1; mensagem e contador) | Verde |
| --- | --- | --- |
| `leitura-da-inicial.ts:150` | frase repetida na §1 → `2 frases "os números da inicial ... viraram", e não 1` · 0 testes listados | código 0 · 17 testes |
| `leitura-da-inicial.ts:166` | "frentes de trabalho" → "frentes de ação" na §1 → `rótulos novos fora da linha "Inicial, números": frentes de ação` | código 0 · 17 |
| `leitura-da-inicial.ts:285` | "100%" → "90%" na §1 → `números novos fora do parêntese do §9: 90%` | código 0 · 17 |
| `sobre-e-equipe.ts:294` | "- Presidente: …" duas vezes → `o cargo "Presidente" … aparece 2 vezes …, e não 1` | código 0 · 6 |
| `sobre-e-equipe.ts:303` | Secretário(a)-Geral e Ensino e extensão trocados na lista → os dois textos da ordem, lista e tabela | código 0 · 6 |
| `sobre-e-equipe.ts:315` (a) | 7º cargo na tabela e na lista → `2 docentes, 5 fundadores, 7 cargos e 7 ocupantes lidos, e não 2, 5, 6 e 6` | código 0 · 6 |
| `sobre-e-equipe.ts:315` (b) | "- Presidente:" sem nome → `… 6 cargos e 6 ocupantes lidos, e não 2, 5, 6 e 6, cada cargo com ocupante` | código 0 · 6 |
| `sobre-e-equipe.ts:344` | título do §2.7 "A borboleta é mais que enfeite" → `"A borboleta não é enfeite" na REFERENCIA-VISUAL.md §7 e "A borboleta é mais que enfeite" no §2.7` | código 0 · 6 |
| `sobre-e-equipe.ts:348` | §4.2 "Fundadores da liga" → `"Fundadores discentes" na §7 e "Fundadores da liga" no §4.2` | código 0 · 6 |
| `sobre.spec.ts:400` | 2º parágrafo da história num `<div>` → `mediu 1 parágrafos da história, e o §2.1 e o §2.2 têm 2` · `medidos: 1 de 2` | 1 passou · `2 de 2` |
| `equipe.spec.ts:188` | `h3` do 1º cartão no fim do cartão → `5 cartões com o nome logo abaixo do cargo, e não 6` (e o trecho "quem ocupa Presidente") | 1 passou · `6 (5 pessoas)` |

- **Defeitos:** nenhum no produto. **Observações sobre os testes (não quebrados):** em
  `sobre-e-equipe.ts:312`, `ocupantes.length !== 6` nunca decide sozinho (lista de tamanho diferente
  da tabela já para na ordem, linha 303); em 315 (b) a mensagem não nomeia o cargo sem ocupante.
- **Sem cobertura:** os vermelhos de documento são de coleta (`--list`), sem navegador; os de página
  só em 390. O `next build` pegou o `src/` do momento, com o `dev-frontend` trabalhando.

### Q11 (10/12/2026)

**Veredito: as duas verificações passam a medir o que a spec exige; vistas falhando e verdes nas
sete larguras; nenhum defeito no produto.** Arquivos: `tests/e2e/sobre-e-equipe.ts`,
`tests/e2e/sobre.spec.ts`, `tests/e2e/equipe.spec.ts`. Nada fora de `tests/` além desta seção.

1. **Contraste da faixa do Sobre.** `medirContrasteDeTextos` ganhou um 2º parâmetro opcional,
   `minimoFixo`; sem ele vale a regra de antes (4,5:1, ou 3:1 no texto grande), então o uso da
   Equipe (`equipe.spec.ts`, cartões) não muda. A faixa passa `4.5` e o teste confere que o mínimo
   aplicado foi 4,5 nos três. Medido: **3 pares × 7 larguras = 21 · abaixo de 4,5:1: 0**
   (sobretítulo 6,76:1, título 9,05:1, frase 8,51:1, todos sobre `--color-accent-800` `#4e3260`).
2. **Nomes do §4.2 na Equipe.** Saiu a busca de `<li>` de texto igual no `<main>`. Agora cada nome
   é contado no texto da página inteira (nós de texto do `<body>`, fora de `script`/`style`,
   rodapé incluído) e no texto dos cartões; os dois números precisam ser iguais ao de cartões da
   pessoa, lido da lista "Quem ocupa cada cargo" do §4.3 (Christian 2, os outros 1; soma conferida
   = 6). Cada ocorrência diz onde está e se é cartão. Medido: **5 nomes × 7 larguras = 35 · fora
   da conta: 0** (1.709 caracteres lidos, 1 `<footer>`, 6 cartões, por largura).

| RP-12 | Vermelho (código 1) | Verde (código 0) |
| --- | --- | --- |
| 1 | `h1` pintado `#a0a0a0` pelo teste: **7 de 7 falharam** · `título … #a0a0a0 sobre --color-accent-800 #4e3260: 4,12:1` · abaixo do mínimo: 1 por largura (passaria na regra antiga de 3:1) | 7 de 7 · abaixo: 0 |
| 2 | `<p>Helena de Souza Fernandes</p>` posto no `<footer>` pelo teste: **7 de 7 falharam** · `"Helena …": 2 vez(es) no texto da página inteira, 1 nos cartões, e a pessoa tem 1 … · <p> … no <footer>, fora do <main> (FORA DOS CARTÕES)` | 7 de 7 · fora da conta: 0 |

- **Limpeza:** marca `DEMO-RP12`, uma demonstração por vez; `sha256sum -c` dos 29 arquivos de
  `tests/` contra o retrato tirado depois da mudança e antes das demonstrações: código 0;
  `git grep -c --untracked DEMO-RP12 -- src tests/e2e`: código 1. Contra o retrato de antes de
  tudo, só os 3 arquivos acima mudaram.
- **Suíte inteira:** `npx playwright test`, build novo pelo próprio Playwright: **código 0 · 581
  passed · 0 failed · 0 skipped · 0 flaky** (1,7 min). `tsc --noEmit` 0, `eslint` 0, `prettier
  --check` 0 nos 3 arquivos. Servidores encerrados; 3000, 3001 e 3002 livres no fim.
- **Sem cobertura:** só o Chromium do Playwright. A contagem dos nomes lê nós de texto, inclusive os
  escondidos por CSS (é mais rígida que o que se vê); não lê atributos (`alt`, `aria-label`,
  `title`). As demonstrações mexem no DOM no navegador, não no código-fonte.

## revisor

Registro do líder técnico; o revisor não escreve.

**Passagem 1 (08/12/2026)**

- **Veredito:** aprovado com ressalva. Conferiu 45 arquivos de texto, 5 critérios de aceite e 14
  regras. Achados: 1 importante e 8 menores.
- **Importante:** `tests/e2e/sobre.spec.ts`, posição do quadro medida só contra o primeiro
  parágrafo (RP-12). Corrigido pelo `qa-acessibilidade`.
- **Menores corrigidos:**
  - `CONTAGEM_DA_EQUIPE` imprimia o número de cargos no lugar do de ocupantes;
  - `(t) =>` novo em `pagina-inicial.spec.ts`;
  - 3 verificações não demonstradas (RP-12);
  - os nomes escritos à mão em `equipe/conteudo.test.ts` (Princípio 1, corrigido pelo
    `dev-frontend`).
- **Menores que vão para a entrega:**
  - o token órfão `--font-size-nome-do-fundador`;
  - o `TituloDoBloco.tsx`, fora da lista do D9;
  - a frase "foto dos ligantes" da `REFERENCIA-VISUAL.md` §5;
  - a linha da §7 do `SEGURANCA.md` "A aprovar pelo Gabriel no Portão 2".

**Passagem 2 (08/12/2026), invocação nova**

- **Veredito:** aprovado com ressalva. Conferiu 43 arquivos, 5 critérios e 12 regras. Achados: 3
  importantes e 6 menores.
- **Importante 1 (RP-12):** verificações novas de `leitura-da-inicial.ts`, `sobre-e-equipe.ts`,
  `sobre.spec.ts` e `equipe.spec.ts` sem demonstração. O `qa-acessibilidade` faz as demonstrações.
- **Importante 2:** a suíte não tinha sido rodada de novo depois das correções. Rodei: `npm run
  verificar` 0, `npm test` 0 (441), `npx playwright test` 0 (581 passaram).
- **Importante 3 (PADROES §2.6):** a `HistoriaDaLiga.tsx` sem o comentário e sem tratar o vazio.
  Corrige o `dev-frontend`.
- **Menores:**
  - linha de mais de 100 colunas em `TituloDoBloco.tsx`, e o arquivo fora da lista do D9;
  - `prototipo/README.md:5` também mudou, e o D1 só previa a linha 3: desvio declarado;
  - o token órfão, de novo;
  - a redação "no tamanho do nome do protótipo" na §7 da REFERENCIA (corrigida para "do nome dos
    ligantes do protótipo (15,5 px)");
  - o nome do teste da frase em `sobre/conteudo.test.ts:80`;
  - a faixa de superfície vazia em `equipe/page.tsx` com zero docentes.
- **Não conseguiu conferir:** nenhum número de execução, os PNG, o conteúdo comprimido do protótipo
  e o `openspec validate`.

**Passagem 3 (08/12/2026), invocação nova**

- **Veredito:** aprovado com ressalva. Conferiu 50 arquivos, 5 critérios, 8 requisitos e 12
  regras. Achados: 1 importante e 4 menores. O texto da tela confere com o documento, palavra por
  palavra; o placar do §8 confere.
- **Importante (pede mudança de teste):** `tests/e2e/sobre.spec.ts:434` com
  `sobre-e-equipe.ts:754-755`. O teste da faixa aceita 3:1 no `h1`, por ser texto grande, e o
  cenário "A faixa é legível" pede 4,5:1 nos três textos. Hoje o `h1` mede 9,05:1, então a tela
  não tem defeito.
- **Menor (teste):** `tests/e2e/equipe.spec.ts`, linha 238 ou perto. Os 5 nomes do §4.2 só são
  procurados como `<li>` dentro do `<main>`; um nome solto no rodapé passaria.
- **Menores (registro):**
  - `prototipo/README.md:3` diz "a única troca"; a REFERENCIA §1 registra também os quadros de
    contato;
  - `supabase/seed.sql:17-20` ficou desatualizado pelo §4.3 novo; está fora do escopo e vai para a
    change do banco (R3);
  - a 5.3 não dizia em que árvore rodou. Rodei de novo na árvore final, abaixo.
- **Terceira rodada com pedido de correção:** pela dieta de processo, item 4, o líder técnico para
  e leva ao Gabriel.

**Passagem 4 (10/12/2026), invocação nova, só o diff da rodada da Q11 (autorizada pelo Gabriel)**

- **Veredito:** aprovado com ressalva. Nenhum achado pede correção. Conferiu 7 de 7 arquivos, 5 de
  5 critérios das decisões, 2 cenários de spec e 6 regras.
- **Só registro:**
  - `tests/e2e/equipe.spec.ts:32`: um comentário passa de 100 colunas;
  - o `expect` "os cinco nomes do §4.2 somam os seis cartões do §4.3" descreve o documento de
    hoje e vai falhar na primeira diretoria com alguém que não é fundador, mesmo com a página
    certa. Fica para quem mantém o site, na troca de gestão;
  - no `console.log` de `sobre.spec.ts`, "mínimo exigido: 4,5:1" está escrito à mão, e não lido de
    `MINIMO_DA_FAIXA`.
- **Não conseguiu conferir:** os números de execução, os 12 PNG, a data do archive e o `openspec
  validate`.

## guardiao-appsec

O guardião não escreve: o líder técnico registra o relatório em uma tela por passagem, com a lista
de achados inteira; a saída de comando e o aceite do Gabriel vão literais.

**Passagem 1 (08/12/2026)**

- **Veredito:** APROVADO COM RESSALVAS (provisório até P1 a P7) · bloqueante 0 · alta 0 · média 0
  · baixa 2 · informativa 0 · conferência completa (passo 1, checklist inteiro).
- **Arquivos conferidos:** 67.
- **Classificação:** o guardião concorda com a classificação. A busca
  `-G 'process\.env|NEXT_PUBLIC_'` deu código 0 com `design.md` e `tasks.md`, que casam só por
  texto que cita os termos, sem código novo. O critério "a busca vazia" da 5.4 não se cumpre ao pé
  da letra por isso.
- **Achados:**
  - **A1 · AS-01 · baixa · confirmado · `docs/SEGURANCA.md:761`.** A linha dos 12 PNG diz "A
    aprovar pelo Gabriel no Portão 2", e o push vem antes do Portão 2, num repositório público.
    Critério: antes de os PNG entrarem no índice, a linha diz quem aprovou e quando, depois de o
    Gabriel ver os 12; o caminho é o do archive real; o total continua igual à soma (127).
  - **A2 · AS-16 · baixa · confirmado · `src/features/equipe/conteudo.ts:47,53,58,63,68,73`.**
    Estão publicados os nomes completos de 5 estudantes, ligados a cargo de mandato de 1 ano. O
    `docs/DADOS-PESSOAIS.md` não traz finalidade, base legal, prazo nem quem retira o nome na
    troca de gestão, e não há registro da autorização do nome completo (a liga mandou só os
    primeiros nomes). Critério, até a `lancamento-r1`: uma entrada no `DADOS-PESSOAIS.md` para os
    nomes publicados, e a autorização registrada, com a fonte, no §4.3.
- **Pedidos de comando:** antes, `curl --version` deu `curl 8.7.1`. A forma da linha no `.env` foi
  conferida por contagem (`tr -d '\r' < .env | grep -c`), sem ler o valor: 1 linha com o nome, 0
  com aspas, `#`, vazio, espaço ou tab logo depois do `=`, e 0 com espaço ou tab no fim.
  - `P1 · AS-01 · git grep -c -a --untracked -e 'eyJhbGci[A-Za-z0-9_-]\{20,\}' -- 'openspec/changes/respostas-da-liga/relatorio.md' · codigo 1 · saida: []`
  - `P2 · AS-01 · git grep -c -a --untracked -e 'sb_secret_[A-Za-z0-9_-]\{10,\}' -- (o mesmo arquivo) · codigo 1 · saida: []`
  - `P3 · AS-01 · git grep -c -a --untracked -e 'sbp_[A-Za-z0-9]\{20,\}' -- (o mesmo arquivo) · codigo 1 · saida: []`
  - `P4 · AS-01 · git grep -c -a --untracked -e 'github_pat_[A-Za-z0-9_]\{60,\}' -- (o mesmo arquivo) · codigo 1 · saida: []`
  - `P5 · AS-01 · git grep -c -a --untracked -e 'ghp_[A-Za-z0-9]\{30,\}' -- (o mesmo arquivo) · codigo 1 · saida: []`
  - `P6 · AS-01 · git grep -c -a --untracked -e 'PRIVATE KEY-----' -- (o mesmo arquivo) · codigo 1 · saida: []`
  - `P7 · AS-01 · sed -n 's/^VERCEL_AUTOMATION_BYPASS_SECRET=//p' .env | tr -d '\r\n' | git grep -c -a -F --untracked -f - · codigo 1 · saida: []`
- **Riscos aceitos pelo Gabriel:** nenhum até aqui.

**Passagem 2 (08/12/2026), invocação nova, depois das correções**

- **Veredito:** APROVADO, provisório até P1 a P16 · bloqueante 0 · alta 0 · média 0 · baixa 0 ·
  informativa 1 · conferência completa (passo 1, checklist inteiro, conferido pela lista).
- **Arquivos conferidos:** 67.
- **AS-16:** "não se aplica", ao contrário do A2 da passagem 1. Motivo do guardião: são nomes de
  conteúdo institucional que a liga autorizou, e os cinco já estavam no site desde a
  `pagina-sobre-e-equipe`. As duas leituras vão ao Gabriel.
- **Achado I1 · AS-01 · informativa · confirmado · `docs/SEGURANCA.md:761`.** É o mesmo ponto do
  A1: sem o aceite do Gabriel, os 12 PNG não entram no commit. Se o archive cair em outra data, o
  caminho muda no mesmo diff.
- **Pedidos de comando:** T é `eyJhbGci\|sb_secret_\|sbp_\|github_pat_\|ghp_\|PRIVATE KEY`, rodado
  com `MSYS_NO_PATHCONV=1`.
  - `P1 · git grep -c -a --untracked -e T -- 'docs/SEGURANCA.md' · codigo 0 · saida: [docs/SEGURANCA.md:1]`.
    É o controle, e passa.
  - `P2 · git grep -c -a --untracked -e T -- 'openspec/changes/respostas-da-liga/relatorio.md' · codigo 0 · saida: [openspec/changes/respostas-da-liga/relatorio.md:6]`.
  - Na forma `git grep -n -I --untracked -e T -- '<o mesmo>'`, código 0, as 6 ocorrências são as
    linhas 578 a 583 do relatório na hora do pedido: as citações do formato nos registros de P1 a P6 da passagem
    1. Nenhum valor aparece, e por isso não há nada a mascarar.
  - `P3 · git grep -c -a -e T e2dccb7 -- '…/relatorio.md' · codigo 1 · saida: []`
  - `P4 · git grep -c -a --untracked -e T -- 'prototipo/prints' · codigo 1 · saida: []`
  - P5 a P16, um por PNG de `openspec/changes/respostas-da-liga/prints/`, na ordem pedida
    (equipe-1280, equipe-390, inicio-1280, inicio-390, inicio-arquivo-1280, inicio-arquivo-390,
    processo-seletivo-1280, processo-seletivo-390, sobre-1280, sobre-390,
    raiz-nao-publicada-1280, raiz-nao-publicada-390): os 12 com `codigo 1 · saida: []`.

**Passagem 3 (10/12/2026), só o diff da rodada da Q11 (autorizada pelo Gabriel), levantamento e
decisão**

- **Veredito (invocação de decisão):** APROVADO · bloqueante 0 · alta 0 · média 0 · baixa 0 ·
  informativa 2 · checklist inteiro sobre os 7 arquivos da rodada (passo 1, pelo `SEGURANCA.md`).
- **Achados:**
  - **I1 · AS-01 · informativa · confirmado · `docs/SEGURANCA.md:761`.** O caminho
    `archive/2026-12-10-respostas-da-liga` ainda não existe. Critério: depois do archive, a pasta
    tem exatamente os 12 PNG e a antiga, nenhum; se a data for outra, o caminho muda no mesmo diff.
  - **I2 · AS-01 · informativa · provável, sem segredo.** A forma `-n` cortou as linhas em 150
    caracteres. Critério: a busca de segredo antes do envio sai com 0, com o `relatorio.md` entre
    os arquivos.
- **Pedidos de comando:** 9, rodados com `MSYS_NO_PATHCONV=1` e com a forma da linha do `.env`
  registrada antes, por contagem: 1 linha com o nome, 0 fora da forma. Os 9 foram contados no
  `relatorio.md`; o P9 é o segredo da Vercel na árvore inteira.
  - P1, P7, P8 e P9: `codigo 1 · saida: []`.
  - P2 a P6 (cinco prefixos de chave): `codigo 0 · saida: [openspec/changes/respostas-da-liga/relatorio.md:2]`
    cada um.
  - Na forma `git grep -n -I --untracked`, código 0, as ocorrências são as linhas 673 a 677 e 692.
    São citações do formato nos registros dos pedidos das passagens 1 e 2, sem valor.
  - As saídas literais estão em
    `C:\Users\gabri\AppData\Local\Temp\claude\s\691035604944\scratchpad\rodada4\saidas-p1-p9.txt`,
    fora do repositório.
- **Critério do I2, rodado pelo líder técnico:** `node scripts/buscar-segredo-antes-do-envio.mjs`
  deu código 0: `NADA ACHADO`, 1 commit, 68 arquivos (59 da árvore), 31.774 linhas, 6 formatos e
  0 achados.
- **Riscos aceitos pelo Gabriel:** nenhum. A entrada no `DADOS-PESSOAIS.md` (A2 da passagem 1) tem
  destino na `lancamento-r1` (Q13 (a)).

## Líder técnico — rodada final na árvore final (08/12/2026)

Depois das últimas correções em `src/` (`HistoriaDaLiga.tsx`, `equipe/page.tsx`,
`TituloDoBloco.tsx`, `sobre/conteudo.test.ts`) e das demonstrações do `qa-acessibilidade`:

- **Comandos:** `npm run verificar` 0 (specs 15 de 15). `npm test` 0 (25 arquivos, 441 testes).
  `npx playwright test` 0 (581 passaram). `npm run build` 0. `npm run test:desempenho` 0, com
  `páginas medidas: 6 de 6` no publicado e `1 de 1` no não publicado.
- **Lighthouse:** `/`, `/equipe`, `/sobre` e `/processo-seletivo` com desempenho 100,
  acessibilidade 100 e SEO 100 nas 3 rodadas.
- **`curl` na 3000:** os quatro termos que saíram dão 0 nas quatro páginas, e "A borboleta não é
  enfeite" dá 1 em `/sobre`.
- **`curl` na 3001:** as três rotas respondem 307 com `location: /`, e `/` responde 200 com "Portal
  em construção" 1 vez.
- **`h1` do Sobre:** 2 linhas em 360 px e 1 em 390 px.
- **Ambiente:** portas 3000 a 3002 livres no fim. `DEMO-RP12` em `src` e `tests/e2e`: código 1.

## Líder técnico — archive (10/12/2026)

- **Antes do archive:** `npx openspec validate respostas-da-liga --strict` deu código 0.
- **Archive:** `npx openspec archive respostas-da-liga --yes` deu código 0. A pasta ficou
  `2026-12-10-respostas-da-liga`, com 13 de 14 tarefas; a 5.5, o P23, é depois do push. A
  telemetria ficou desligada.
- **Specs atualizadas:** `pagina-equipe` (3 requisitos), `pagina-inicial` (2),
  `pagina-processo-seletivo` (1) e `pagina-sobre` (2). O `## Purpose` de `pagina-equipe` e o de
  `pagina-sobre` foram reescritos à mão.
- **Depois do archive:**
  - `npx openspec validate --all --strict` deu 0, com 14 de 14.
  - Os 12 PNG estão em `archive/2026-12-10-respostas-da-liga/prints/`, igual ao caminho da §7 do
    `SEGURANCA.md` (I1).
  - `npm run verificar` 0, `npm test` 0 (441) e `npx playwright test` 0 (581 passaram).
  - `node scripts/buscar-segredo-antes-do-envio.mjs` deu 0 antes e depois do archive (depois: 78
    arquivos, 33.287 linhas, 0 achados).
  - `node scripts/conferir-ambiente-local.mjs --change respostas-da-liga` deu 0, com 20 de 20 iguais
    à `main` e 18 chaves no `.git/config`.
- **Linha de base para o Gabriel:** `HEAD` `e2dccb7`, `git rev-list --all` com 129 linhas, índice
  vazio. O `git status --porcelain --untracked-files=all` tem 80 linhas: 48 M, 11 D (9 do commit da
  proposta, movidos para o archive, e os 2 de `FundadoresDiscentes`) e 21 não rastreados (os 9
  movidos e os 12 PNG).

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

### Apply (07 e 08/12/2026)

- **Fora do escopo, por agente:** `dev-frontend` (2 passagens), `qa-acessibilidade` (2),
  `guardiao-visual` (3, a primeira parada pelo Gabriel antes de escrever): nenhum. Depois de cada
  uma: índice vazio, `HEAD` `e2dccb7`, `git rev-list --all` 129 linhas, `ls-remote` `e2dccb7`,
  conferência do ambiente com código 0. O `.git/config` foi de 15 para 18 chaves, pela seção
  `[branch "feat/respostas-da-liga"]` do `push -u` do Gabriel; as 18 estão na lista permitida.
- **1.1 a 2.1 (docs e protótipo):** o placar do §8 recontado à mão dá 22 itens, 14 resolvidos, 1
  encerrado e 7 restantes. A contagem por `awk` dá 15 resolvidos, porque conta como resolvida a
  linha "Descrição das frentes", que é mista. O md5 da cópia em `prototipo/Portal-LIACUP.html` é
  `dd5655d2e1c8761340a8b18bff41a3a6`, igual ao do original.
- **Isolamento do e2e quebrado:** a coleta parou em `sobre-e-equipe.ts:126` depois das edições
  dos docs. Com as três versões da `main` repostas por um momento (`git show main:...`), a suíte
  deu 245 de 245; os docs voltaram com `sha256sum -c` OK. A causa era a §7, e não o protótipo; o
  `qa-acessibilidade` corrigiu os leitores.
- **"100%" em 360 px (acréscimo do Portão 1):** no protótipo, cartão de 156 px, "100%" com 87,6 px
  e "eventos gratuitos" com 105,8 px, cada um numa linha. No site, cartão de 155,8 px, as mesmas
  larguras, uma linha cada nas 7 larguras. Não quebra.
- **5.2:** `grep -n -F '<script type="__bundler/manifest">' prototipo/Portal-LIACUP.html` deu
  `244:`. Releitura da linha 245 com `node -e` (JSON.parse, contagem por `mime` e `compressed`):
  `linha 245: 1.240.037 caracteres · 10 entradas ·
  {"image/png compressed:false":1,"text/javascript compressed:true":4,"font/woff2 compressed:false":4,"application/json compressed:true":1}`.
  `grep -c -F '1.192.346' docs/SEGURANCA.md`: `0`. `git diff --numstat main -- docs/SEGURANCA.md`:
  `14 8`, com os blocos `@@ -3,2`, `@@ -318,5`, `@@ -755,0` e `@@ -763`, que caem no cabeçalho, na
  §5 e na §7. A soma da coluna "Arquivos" da §7 dá 127, igual ao total. `npm run
  verificar:artefatos`: código 0, 612 arquivos rastreados.
- **5.3:** `npm run verificar` deu código 0 (specs 15 de 15; 524 arquivos varridos nos tokens). `npm
  test` deu 0, com 25 arquivos e 441 testes. `npx playwright test` deu 0, com 581 passaram e 0
  falharam. `npm run build` deu 0. `npm run test:desempenho` deu 0, com `páginas medidas: 6 de 6`
  no publicado e `1 de 1` no não publicado.
  - **Lighthouse:** nas 4 páginas da change, desempenho entre 99 e 100, acessibilidade 100 e SEO
    100.
  - **`curl -s` na 3000:** "Fundadores discentes", "membros ativos", "cursos representados" e
    "Começo do semestre" dão 0 em `/`, `/equipe`, `/sobre` e `/processo-seletivo`. "A borboleta
    não é enfeite" dá 1 em `/sobre`.
  - **Na 3001:** `/equipe`, `/sobre` e `/processo-seletivo` respondem `307 Temporary Redirect` com
    `location: /`. `/` responde 200 e traz "Portal em construção" 1 vez.
  - **Arquivos protegidos:** `git diff --exit-code main -- package.json package-lock.json
    src/proxy.ts lighthouserc.json playwright.config.ts .github/ scripts/ docs/PADROES-DE-CODIGO.md
    docs/constitution.md openspec/specs src/componentes` deu 0.
  - **Servidores:** encerrados; 0 portas escutando entre 3000 e 3002.
- **Q9, conferida:** no site publicado, o `h1` "A borboleta não é enfeite" (29 px, altura de linha
  30,74 px) ocupa 2 linhas em 360 px e 1 linha em 390, 430 e 480 px. Com a Q9 (a), o único defeito
  da contagem do `guardiao-visual` passa a decisão do Gabriel: 36 diferenças, 16 adaptações, 8
  correções, 12 decisões, 0 melhorias e 0 defeitos.
- **Desvios aceitos pelo Gabriel em 08/12/2026:** os três da seção "Decisões do Gabriel depois do
  lado a lado".
- **Desvios registrados sem decisão (só registro):** o comentário de
  `ObjetivosDaLiga.module.css:40` e a linha 141 de `paginas-publicas.test.ts`. `tokens.css` (509
  linhas) e `paginas-publicas.test.ts` (337) já passavam de 150 linhas antes da change.

## P23 (tarefa 5.5)

Registrado pelo líder técnico antes do merge, 11/12/2026, 00:55 UTC (10/12, 21:55 em Brasília), no
terminal Bash do Windows, com `MSYS_NO_PATHCONV=1`.

**Confirmado pelo Gabriel no painel da Vercel, literal (antes do `curl`):**

> portal-liacup-git-feat-respostas-da-liga-liacup1.vercel.app
> https://github.com/Liga-Academica-Liacup/portal-liacup/commit/0f2dd6a3f8a4db2581b1bbe2c53dde07bf8298f4

| Comando | Código | Resultado |
| --- | --- | --- |
| Host montado pela regra da §5, contra o painel | — | `portal-liacup-git-feat-respostas-da-liga-liacup1.vercel.app` nos dois, `IGUAL` pela comparação de texto; 48 caracteres antes de `.vercel.app`, 0 fora de `[a-z0-9-]` |
| Commit da prévia contra a branch | — | `0f2dd6a3f8a4db2581b1bbe2c53dde07bf8298f4` = `rev-parse HEAD` = `ls-remote origin refs/heads/feat/respostas-da-liga`; índice vazio; `rev-list --all`: 130; `status --porcelain`: 1 (este relatório) |
| `curl --version` | 0 | `curl 8.7.1` (o `-H @-` existe desde a 7.55) |
| Forma da linha do `.env`, só por contagem | — | `grep -c '^VERCEL_AUTOMATION_BYPASS_SECRET='` depois de `tr -d '\r'`: 1 · fora da forma (valor vazio, aspas, `#`, espaço ou tab logo depois do `=`, ou espaço ou tab no fim): 0 |
| `conferir-ambiente-local --change respostas-da-liga` | 0 | 20 comparados · 20 iguais · 0 diferentes · 18 chaves do `.git/config`, 0 fora da lista · ganchos do Claude Code ligados |
| `rev-parse main` e `ls-remote origin refs/heads/main` | — | `616a4dce0d6953ee599fc08a091abe42ed82e2fa` nos dois; `main..HEAD`: `0f2dd6a` e `e2dccb7` |
| P23, forma com o segredo, em `/` | 0 | `HTTP/1.1 200 OK`, sem `Location`, `X-Matched-Path: /`, `X-Robots-Tag: noindex`, `X-Vercel-Cache: HIT`, `X-Nextjs-Prerender: 1`; 19 linhas de cabeçalho, 0 `Location`, 0 `set-cookie` |
| P23, forma com o segredo, em `/equipe` | 0 | `HTTP/1.1 200 OK`, sem `Location`, `X-Matched-Path: /equipe`, `X-Robots-Tag: noindex`, `X-Vercel-Cache: PRERENDER`, `X-Nextjs-Prerender: 1`; 19 linhas, 0 `Location`, 0 `set-cookie` |
| P23, forma com o segredo, em `/sobre` | 0 | `HTTP/1.1 200 OK`, sem `Location`, `X-Matched-Path: /sobre`, `X-Robots-Tag: noindex`, `X-Vercel-Cache: PRERENDER`, `X-Nextjs-Prerender: 1`; 19 linhas, 0 `Location`, 0 `set-cookie` |
| P23, forma com o segredo, em `/processo-seletivo` | 0 | `HTTP/1.1 200 OK`, sem `Location`, `X-Matched-Path: /processo-seletivo`, `X-Robots-Tag: noindex`, `X-Vercel-Cache: PRERENDER`, `X-Nextjs-Prerender: 1`; 19 linhas, 0 `Location`, 0 `set-cookie` |
| Forma 2, `<rev>` = `0f2dd6a` | 1 | saída vazia |
| Forma 2, `<rev>` = `e2dccb7` | 1 | saída vazia |
| Forma 3, segredo na árvore de trabalho | 1 | saída vazia |
| Forma 4, segredo no índice | 1 | saída vazia |
| Nome da variável fora dos quatro caminhos (`git grep -c --untracked`) | 1 | saída vazia |
| Produção, `curl -I https://www.liacup.com.br/` | 0 | `200`, `X-Matched-Path: /em-construcao` |
| Produção, `curl -I https://www.liacup.com.br/equipe` | 0 | `307`, `Location: /` |

Cabeçalhos do P23 que não identificam nada, literais, iguais nas quatro rotas: `Cache-Control:
public, max-age=0, must-revalidate` · `Content-Type: text/html; charset=utf-8` · `Server: Vercel` ·
`Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`. `Content-Length`: 43092
(`/`), 36764 (`/equipe`), 48934 (`/sobre`) e 43892 (`/processo-seletivo`). `Etag`, `Age`, `Date` e
`X-Vercel-Id` não são transcritos: mudam a cada pedido e não são critério.

- **AS-15 da prévia:** as quatro respostas trazem `X-Robots-Tag: noindex`. Os cabeçalhos de
  segurança da produção continuam sob o LB-07, para a `lancamento-r1`.
- **`X-Matched-Path` da própria rota** nas quatro quer dizer que a prévia, com o site publicado,
  serve cada página, e não a `/em-construcao`. A produção segue com a página "Portal em
  construção", e `/equipe` lá responde 307 para `/`.
