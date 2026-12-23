# Relatório — inicio-com-agenda-e-noticias

Cada agente escreve a própria seção; a do agente que não entrou recebe uma linha dizendo por quê. Número quando houver
número. Incompleto declarado incompleto.

## especificador

- **Artefatos:** `proposal.md`, `design.md`, `tasks.md` e os deltas `specs/pagina-inicial/spec.md`,
  `specs/leitura-de-noticias-e-eventos/spec.md`, `specs/pagina-eventos/spec.md` e `specs/pagina-noticias/spec.md`, em
  `openspec/changes/inicio-com-agenda-e-noticias/` · 14 requisitos (11 novos, 3 modificados) · 14 tarefas
- **Questões em aberto:** Q1 (banco lento; recomendo (c), parar de esperar em 1,5 s e deixar a leitura terminar) · Q2 (cartão
  de evento; (a), a linha do protótipo com as regras do cartão firmado) · Q3 (estados; (a), uma linha calma em cada bloco)
- **Decidido no design, a confirmar no Portão 1:** variante nova do botão, de contorno para fundo escuro; um evento só fica
  centrado na altura do texto ao lado, no computador
- **Contestado:** a prévia não mede a Q1 (c), porque lê um banco que responde rápido; o `after` na Vercel fica não medido
- **Incompleto:** `openspec validate --all --strict` e o Prettier não rodados (sem terminal); os contrastes sobre a linha
  creme a 8% não medidos

## dev-dados

Tarefa 2.1, 22/12/2026. Sem migração, sem tabela e sem acesso a banco: `banco:rls`, `banco:tipos:check` e testes de política
não se aplicam (0 células).

- **Arquivos:** `src/lib/supabase/{leitura,servidor}.ts`, `leitura.test.ts` (novo) e `README.md`;
  `src/features/{eventos,noticias}/dados.ts` e os testes deles.
- **Sem novas tentativas:** `db: { retry: false }` em `criarClienteDeLeituraPublica`, e não `.retry(false)` em cada consulta:
  vale para toda leitura pública.
- **A espera:** `esperaMaxima` nas três funções de listar, e `ESPERA_MAXIMA_DA_INICIAL = 1_500`. Os 5 s contam do início.
- **O `after`, chamado no fim da espera, com uma função.** Verificado com o `AfterContext` do Next instalado, num script fora
  do repositório, sem servidor: chamado depois de um `setTimeout`, funciona, com o pedido aberto ou já fechado. Com uma
  **promessa** no lugar da função, o servidor é solto antes de a gravação no cache acabar (307 ms, cache não gravado; com a
  função, 419 ms, gravado): o Next grava à parte e só espera isso na forma de função. A gravação foi simulada.
- **Vermelhos vistos contra o código de hoje (RP-12), 12 de 80:** 503 e falha de rede (4 pedidos em vez de 1) · a falha que
  não fica guardada · a constante ausente · banco em 3 s, indisponível em 1,5 s sem cancelar · banco mudo, cancelado aos 5 s
  · erro e rejeição depois da espera, só a linha fixa · `after` fora de um pedido · `esperaMaxima` nas três funções. O caso
  "sem espera pedida, 5 s" passa antes e depois, como devia: é o que não muda.
- **Comandos:** os meus 4 arquivos de teste 80/80 · `npx tsc --noEmit` 0 · `npx eslint` e `npx prettier --check` nos meus
  arquivos 0. `npm test` inteiro **não está verde**: 15 casos e 2 arquivos vermelhos. São os testes
  novos do `dev-frontend`, ainda sem o código, e o `producao-sem-exemplo`, que levou 6,9 s nessa rodada e passou na seguinte
  (`tests/barreiras`, 2880/2880); a causa provável é a máquina ocupada, não confirmada.
- **Registro:** se a leitura passa da espera e depois dá certo, nada é registrado, embora aquela visita tenha visto
  "indisponível". Se falha, sai uma linha só, a do fim.
- **Incompleto:** `npm run verificar` não rodado (outro agente editava ao mesmo tempo); o enchimento do cache com build e na
  Vercel não medido (4.2 e 4.3). `tests/banco/leitura-publica.test.ts` cria o próprio cliente, sem `retry: false`: o caso do
  endereço fora ainda espera as tentativas da biblioteca, e não prova o cliente real. Fora do meu escopo.

## dev-frontend

- **Arquivos (tarefas 2.2 a 2.5):** eventos: `AgendaDaInicial`, `LinhaDoEvento`, `EstadoDaAgenda` e `LinkDaInscricao` novos;
  `QuadroDaData` com a aparência `linha`; `CartaoDoEvento` com o ícone; `AbasDaAgenda.module.css` até 480 px. Notícias:
  `NoticiasDaInicial` novo; `CartaoDaNoticia` com o nível do título. Base: a variante `contorno` do botão, na vitrine;
  `TituloDeSecao` com o tamanho `maior`. Rota: `page.tsx` da inicial. Saíram `CarregandoNoticias`, `CartaoFantasmaDaNoticia` e
  o texto `carregando`. Maior componente: 105 linhas.
- **Tokens novos (8), nenhum existente mudado:** do protótipo, `--font-size-titulo-da-agenda-da-inicial` 36 px,
  `--font-size-titulo-das-noticias-da-inicial` 38 px, `--colunas-da-linha-da-agenda`, `--font-size-dia-da-linha-da-agenda`
  28 px, `--font-size-titulo-da-linha-da-agenda` 19 px e `--color-fundo-da-linha-da-agenda` (creme a 8%);
  `--color-borda-sobre-escuro` (creme a 60%; **adaptação**: os 40% do protótipo medem 2,80:1); `--color-fundo-hover-sobre-escuro`
  (creme a 7%, o par claro do `--color-fundo-hover`).
- **Vermelhos vistos (RP-12):** antes do código, 14 testes falhos e 2 arquivos sem o componente (`AgendaDaInicial`, com
  00h00, sem local, outro ano, com e sem inscrição; `NoticiasDaInicial`), entre eles o ícone, as abas, o contorno e o §2.0.
  Com o código pronto, por mutação desfeita: sem a pergunta à lista, 5 falhos (a leitura é chamada com a R2 desligada);
  leituras em série, 1; nível 3 ignorado, 4.
- **Contrastes, calculados pela fórmula do WCAG sobre a cor composta.** Seção `--color-accent-800` #4e3260: creme #f5ead8
  9,05:1, `--color-accent-200` 8,52:1, `--color-accent-300` 6,77:1, anel creme 9,05:1. Linha em repouso (creme a 8%): título
  7,34:1, local e hora 6,90:1, mês 5,49:1, ícone 3,44:1. Linha no mouse, no foco e pressionada (creme a 14%): título e local
  6,25:1, mês e título pressionado 5,88:1, ícone 3,10:1. Etiqueta 9,73:1. Botão, em repouso, hover e pressionado: texto 9,05,
  7,53 e 6,25:1; borda contra a seção 4,37, 4,63 e 4,90:1, e contra o próprio fundo 4,37, 3,85 e 3,38:1.
- **Comandos:** `npm test` código 0, 3488 de 3488 em 71 arquivos · `npm run verificar` código 0 · `playwright` **não rodado**, a
  pedido do líder técnico (é a parte 3).
- **Olhado no navegador**, com o banco falso, em 390, 768, 900 e 1280 px: normal, vazio e indisponível, sem rolagem
  horizontal; todo link dos dois blocos com 44 px ou mais; linha de 84,6 px. Com dois eventos, em 1280 px, o conjunto
  centrado na altura do texto (182,4 px em 224 px), **simulado no navegador**, porque o banco falso ainda não tem esse modo.
  Abas em 390 px: 175,9 px cada.
- **Decidido aqui:** a frase dos estados é `role="status"`, como no `EstadoDaLista`; ela também fica centrada na altura do
  texto. Três colunas de notícias acima de 768 px (D4), onde o protótipo passa a duas até 1024 px.
- **Melhorias propostas:** no celular, a etiqueta "Inscrição prévia" com a largura do texto, e não esticada como no
  protótipo, porque esticada parece um campo ou uma barra.
- **Achado, não mudado:** o ícone sobre o cartão claro mede 2,76:1 (`--color-accent-800` a 55% sobre `--color-surface`), em
  `/noticias`, que já era assim, e agora em `/eventos`. É decorativo, e o texto diz o mesmo.
- **Tokens sem uso, deixados (RP-03):** `--proporcao-do-traco-fantasma`, `--altura-do-traco-fantasma` e
  `--largura-traco-fantasma-quase-cheia`, `-media` e `-curta`.
- **Correção, a inicial com a R2 desligada tinha mudado (regra A).** Vermelho, medido pelo líder técnico: em 390 px, de 3074
  para 3012 px de altura; em 1280 px, de 2057 para 2054. Causa confirmada: o `.botao` do hero e o do `Botao.module.css` têm a
  mesma especificidade, e vencia o que viesse depois no pacote. Prova: na `main`, só invertendo a ordem dos módulos no
  navegador, o botão do hero e o da 404 mudam. Corrigidos três seletores, com o pai na frente: `.botoes .botao` e, até 1024 px,
  `.hero .borboletaPequena` (o `display: block` da `BorboletaDaLiga` a faria reaparecer), no hero; `.conteudo .botao`, na 404.
- **Depois da correção:** os quatro sha256 da inicial iguais aos da "Tarefa 1.1". A 404 publicada, em 390, 900 e 1280 px, igual
  byte a byte (`cmp` dos prints) à da `main`, compilada numa cópia fora do repositório. Com a ordem dos módulos invertida, 0
  elementos mudam de estilo em 390, 900 e 1280 px: a inicial e a 404 com a R2 desligada e, com ela ligada, essas duas e as
  outras sete páginas públicas. Nada mais precisou mudar. `npm test` e `npm run verificar` de novo com código 0.
- **Correção, estados da inicial:** o anel do @liacup.unb cobria o ponto final em 6 pixels; agora envolve o link e o ponto, que não
  se separam: 0 em 390 e 1280 px, ponto colado no nome. Sem `:has()`, que o Firefox 111 da base não tem. As frases dos dois
  blocos usam `text-wrap: balance`, e nenhuma palavra fica sozinha. Visto no Chromium e no WebKit, em 390 e 1280 px.
- **Sem evento futuro, os últimos (3.6, D3b).** `listarEventosDaInicial`, em `dados.ts`: os próximos e, só se vierem vazios, os
  anteriores, no que sobrou da mesma espera. `AgendaDaInicial` com "Últimos eventos" (provisório), a frase acima das linhas,
  em texto corrido e sem `role="status"`, e a aba "Anteriores". Vermelho antes: 22 casos falhos. Depois: `npm test` e
  `npm run verificar` com código 0; os quatro sha256 da "Tarefa 1.1" iguais e 0 consultas com a R2 desligada. Visto em 390 e
  1280 px com dois anteriores; com um e três, **simulado no navegador**. A segunda leitura lenta só foi medida em unidade.
- **Painéis, frase e etiqueta (3.7, D5b).** `EstadoDaLista` ganhou `apresentacao` (`PainelDoEstado.module.css`); a das páginas
  não mudou. Altura do painel: 83,2 px em 1280 (a linha da agenda tem 84,6); em 390, 240,1 no vazio da agenda, 220 no das
  notícias e 219,2 nos indisponíveis. `EventosDaInicial` diz `nenhumEvento`, e só então "Ver agenda completa" sai. Frase dos
  últimos eventos na largura dos cartões, em uma linha em 1280. Etiqueta com 101 px, a largura do texto, em 390 e 1280.
  Tokens novos: `--tamanho-circulo-do-painel` 48 px e `--font-size-titulo-do-painel` 18 px. Vermelho antes: 16 casos. Os
  quatro sha256 iguais e 0 consultas com a R2 desligada. **Corrigido depois:** em 1100 px, o vazio da
  agenda ia a 121,7 px; com um estado, o painel só fica ao lado do texto se couber com
  800 px, o que acontece entre 1220 e 1240 px de janela. **Desvio do pedido** (uma coluna até 1279): o `verificar:tokens` só
  aceita os cortes 480, 768 e 1024. Mais dois tokens: `--largura-do-texto-ao-lado-do-painel` 320 px e
  `--largura-minima-do-painel-ao-lado` 800 px. O vão do painel desceu a `--space-4`, e o apoio
  das notícias cabe em uma linha em 1024 px. Painel com 83,2 px em 1024, 1025, 1100, 1279 e 1280, nos dois blocos, vazio e
  indisponível. **Fora da medida:** borda do botão pressionado contra o próprio fundo, 2,98:1 no escuro
  e 2,45:1 no claro (contra o painel, 4,19 e 3,21:1).
- **Depois do CI vermelho em `b8dcda5` (substituem os de cima; a coluna mudou de novo às 16:05):** `--largura-do-texto-ao-lado-do-painel` 272 px,
  `--largura-minima-do-painel-ao-lado` 890 px, vão do painel `--space-3` acima de 768 px. O painel da agenda fica ao lado do texto a
  partir de 1250 px de janela, com "Próximos eventos" em duas linhas. O painel vazio das notícias perdeu o botão; o `@` da frase é
  link pelo componente novo `FraseComInstagram`, que a frase dos últimos eventos também usa. Vazio das notícias em 390 px: 162,8 px.
- **Incompleto:** a inversão da ordem foi medida só em repouso, sem hover nem foco, e não na vitrine. Um evento, três notícias
  e mais de três não foram vistos no navegador, nem Safari nem leitor de tela.

## qa-acessibilidade

Tarefas 3.1 a 3.4 e a parte do QA na 3.6 e na 3.7, 22/12/2026, em cinco passagens. **Suíte verde, 0 defeito aberto.**

- **5ª passagem, a coluna do texto da agenda igual em todos os estados.** Suíte inteira no Windows (`npx playwright test --trace
  off`, 10,3 min): código 0, **887 passaram, 0 falharam, 28 pulados**. No Linux, em container, com o mesmo build, 7 testes da
  inicial: código 0, **7 passaram**.
- **Teste novo da coluna, em 1280 px, 4 de 4 estados** (com eventos, últimos eventos, vazio e indisponível): texto com 336 px a
  partir de 40 px, cartões ou painel com 828,8 px a partir de 411,2 px, e o título em uma linha. Iguais no Windows e no Linux.
  Vermelho contra o CSS de `a7be2e9`: 272 px nos dois estados com painel, contra 320 px, e o título em 2 linhas.
- **A margem do painel, dita no teste:** a linha de evento (84,6 px) mais uma linha do texto de apoio (20,9 px), as duas medidas na
  hora, e no máximo uma quebra. O motivo: o título do painel cabe numa linha por pouco no Linux. Com título, apoio e botão 10% mais
  largos, em 1024, 1025, 1100, 1260, 1279 e 1280 px, 30 de 30 nas duas máquinas, 6 delas com uma quebra: a agenda sem evento, de 1260
  a 1280 px, com 100,8 px. Sem alargar, nenhum quebra: 83,2 px, com sobra no título de 13,2% no Windows e 2,1% no Linux.
- **A margem vista vermelha:** com o texto do painel espremido em 220 px (de 120,97 a 163,6 px, nos dois testes) e com o texto 35% mais
  largo (2 quebras, 121,7 px).
- **Notícias vazias sem botão:** a ação é o `@liacup.unb` da frase: destino certo, nova aba, `window.opener` nulo, alvo de 74,95 ×
  44 px, anel com 0 pixels em comum com letra em 390 e 1280 px. "Acompanhar no Instagram" aparece uma vez com os dois vazios.
  Vistos vermelhos: o botão de volta, e o anel sem a descida e sem o respiro (1 pixel em comum).
- **Defeito 2, corrigido:** o painel da agenda chegava a 121,7 px entre 1025 e 1230 px, e a 100,8 px em 1280 px no CI.
- **Defeito 1, corrigido:** o anel do `@liacup.unb` não cruza letra: 0 pixels em comum, em 390 e 1280 px; 9,05:1; alvo de 44 px.
- **20 estados, `larguras verificadas: 7 de 7` em cada um:** axe 0 · rolagem 0 · 146 a 160 alvos por estado, 0 abaixo de 44 px ·
  painel com h3, apoio e uma ação só, na largura da coluna, em linha acima de 768 px e empilhado até ali · "Ver agenda completa"
  e "Todas as notícias" ausentes só com o vazio confirmado · a frase dos últimos eventos em 1 linha em 1280 px · a etiqueta com a
  largura do texto. Tempo da resposta, na 3ª passagem:

| Caso                                                     | Resposta         | Consultas: próximos + anteriores / notícias |
| -------------------------------------------------------- | ---------------- | ------------------------------------------- |
| Com evento futuro (5 casos)                              | 37 a 72 ms       | 1+0/1                                       |
| Sem futuro, com 1, 2, 3 e mais de 3 anteriores           | 31 a 43 ms       | 1+1/1                                       |
| Os dois blocos vazios · anteriores em 503                | 48 · 29 ms       | 1+1/1                                       |
| Anteriores em 3 s · anteriores mudo                      | 1.521 · 1.536 ms | 1+1/1 · cancelada só no mudo                |
| Próximos em 1 s e anteriores em 1 s                      | 1.528 ms         | 1+1/1, todas até o fim                      |
| Só eventos fora · só notícias fora · as duas em 503      | 27 a 35 ms       | 1+0/1                                       |
| Banco em 1 s, com futuro: os itens aparecem              | 1.031 ms         | 1+0/1                                       |
| Banco em 3 s · banco mudo: indisponível                  | 1.529 · 1.534 ms | 1+0/1 · canceladas só no mudo               |

- **Painéis em 390 e 1280 px:** 32 de 32 estados da ação, com anel no foco, diferente do mouse; 8 de 8 com `role="status"` e h3.
  Altura em 1280, 83,2 px (a linha de evento, 84,6); em 390, 162,8 px nas notícias vazias e de 219,2 a 240,1 px nos outros. "Tentar de novo" recarrega a inicial, 2 de 2
  com JavaScript e 2 de 2 sem; o Instagram abre outra aba sem acesso à de origem, 2 de 2.
- **Contraste no pixel da captura, 78 medidas** (o painel das notícias vazias não tem mais borda nem anel de botão):

| Par, contra o painel      | Escuro, #5a4069                            | Claro, #ebddc5                              |
| ------------------------- | ------------------------------------------ | ------------------------------------------- |
| título · apoio            | 7,43 · 6,99:1                              | 8,04 · 7,39:1                               |
| ação, texto               | 7,43 · mouse 6,27 · pressionado 5,25:1     | 12,39 · mouse 10,80 · pressionado 9,37:1    |
| ação, borda               | 3,79 · mouse 3,98 · foco 3,79 · pressionado 4,22:1 | 3,20:1 nos quatro estados           |
| ação, anel de foco        | 7,43:1                                     | 6,14:1                                      |
| `@` da frase, texto       | não há                                     | 6,02 · mouse 5,27 · foco 6,02 · pressionado 4,58:1 |
| `@` da frase, anel        | não há                                     | 6,14:1                                      |

- **Com itens:** contraste de 41 pares em 390 e 41 em 1280 px, o menor texto 5,56:1, ícone 3,11:1 e borda 3,38:1; WebKit em 390 e
  1280 px, axe 0. Repetidos nesta passagem, com a regra A: 43 passaram, 10 pulados.
- **Regra A:** retrato sem regravação · 45 pedidos, 0 consultas · os 4 sha256 da inicial iguais aos da tarefa 1.1, antes da
  correção da grade.
- **Vistos vermelhos, por mutação desfeita (sha256 de todo o `src/` iguais no fim).** 3.7: o link sempre visível, a etiqueta
  esticada (sobra de 180 px em 360) e a ação trocada. 3.6: sem dividir a espera (2.082 ms), anteriores sempre lidos, título
  trocado. 3.2 a 3.4: botões do hero, blocos ausentes, limite 4, abas, ícone, espera de 5 s, texto do banco e a pergunta à lista.
- **Teste instável, com causa:** `producao-sem-exemplo.test.mjs` levou 5.467 ms sozinho na primeira vez, e 175 e 169 ms depois.
  Limite de 30 s só nesse caso.
- **Conferências que mudaram:** o estado deixou de ser uma frase e virou painel; o anel do link é medido acima dos últimos
  eventos e no painel das notícias vazias. `leitura-publica.test.ts` não rodou contra banco.
- **Desvio da D8:** os estados rodam no fim do projeto `eventos-estados`, e não num projeto próprio.
- **Sem cobertura:** a borda da ação contra o fundo do próprio botão, que não é par exigido (calculada das cores
  lidas: escuro, 2,99:1 pressionado; claro, 2,79:1 no mouse e 2,42:1 pressionado) · painéis e últimos eventos no WebKit · conexão recusada, só na unidade · a 2ª visita depois do banco em 3 s
  (medida pelo líder técnico) · leitor de tela real.

## guardiao-visual

Tarefa 3.5, 22/12/2026. **30 diferenças: 2 ditas ao Gabriel antes do aval das 18:59 (29 e 30), 12 aprovadas pelo Gabriel nesta change, 8 resolvidas,
7 já aprovadas antes, 1 correção obrigatória, 0 defeito.**

- **Método:** build refeito com o banco falso, depois da última correção de CSS; servidores 3003 (R2 ligada), 3000 e 3001 (R2
  desligada). Chromium, movimento reduzido, fontes carregadas. O protótipo em 390 e 1280 px é o print do repositório; em 768 e
  1024 px, o `Portal-LIACUP.html`, sem rede e sem gravar print. Os "antes" de `/eventos` são os prints arquivados.
- **Comparado:** a inicial inteira em 4 larguras e 12 estados do banco; em `/eventos`, só as abas e o cartão com inscrição, em 390
  e 1280 px. 26 PNG em `prints/`, 4,5 MB, todos olhados.
- **Passagem 4, sobre o painel (D5b):** build e capturas refeitos, também em 1100 px. 7 prints novos (`antes-e-depois-*` e
  `inicial-vazia-*`), 10 mudaram, 9 iguais byte a byte, e `proposta-etiqueta-390.png` apagado.
- **Passagem 5, sobre a correção da 25 e da 26:** build e capturas refeitos, em 10 larguras de 390 a 1280 px. Mudaram os 6 prints de
  1280 px com o painel; os outros 20 saíram iguais, byte a byte.
- **Passagem 6, depois do aval:** build e capturas refeitos, em 10 larguras de 390 a 1280 px. Mudaram 10 prints: `agenda-1280`,
  `ultimos-eventos-1280` e, em 390 e 1280, `noticias`, `antes-e-depois-estados`, `inicial-vazia` e `vazios-e-indisponivel`. Os outros
  16 saíram iguais, byte a byte; os "antes" são os mesmos.
- **Passagem 7, sobre a coluna única da agenda:** build e capturas refeitos, nas mesmas 10 larguras. Mudaram 10 prints, todos de 1280 px:
  `agenda`, `antes-e-depois-estados`, `antes-e-depois-etiqueta`, `antes-e-depois-frase`, `inicial-vazia`, `lado-a-lado-inicio`,
  `linha-estados`, `noticias`, `ultimos-eventos` e `vazios-e-indisponivel`. Em `noticias`, só o arredondamento do desenho da borboleta e do
  título do painel vazio, porque o bloco mudou de altura na página. Os outros 16, com todos os de 390, saíram iguais, byte a byte.
- **R2 desligada:** 0 pixels diferentes nos 4 pares (5.334.820 comparados), e os 4 sha256 iguais aos da tarefa 1.1.

**Aval do Gabriel**, 22/12/2026 14:44, literal, pela ponte: "aprovo suas recomendaçoes". Vale para 2, 4 a 9, 12, 21, 23, 24 e 27, esta
com a mudança descrita nela.

**Aprovadas pelo Gabriel ou resolvidas:**

1. **Resolvida.** Sem evento, o ponto final ficava solto, "@liacup.unb .". Agora fica colado, e o anel de foco envolve o nome e o
   ponto, sem cruzar letra, em 390 e 1280 px; o alvo continua com 44 px.
2. **Cartão de `/eventos` em 1280 · o ícone tira largura do título**: o do exemplo passou de uma para duas linhas, e o ícone fica
   longe do texto, encostado no local. Em 390, nada muda de linha.
3. **Resolvida**, a pedido do Gabriel (22/12/2026). A etiqueta tem a largura do texto em todas as larguras. Em 1280, já tinha.
4. Linha com inscrição · clicável inteira, com ícone, fundo mais claro no mouse e no foco, e anel creme (Q2 (a)).
5. "Inscrição prévia" no lugar do tipo, só na linha com link; as outras ficam sem etiqueta (Q2 (a)).
6. "Ver agenda completa" · borda creme a 60%, contra 40% no protótipo, pelo contraste; mouse, pressionado e foco novos.
7. Um ou dois eventos em 1280 · centrados na altura do texto ao lado (D3 e gestor).
8. Uma ou duas notícias em 1280 · à esquerda, com as colunas da direita vazias (D4).
9. Notícias em 1024 px · três colunas, onde o protótipo tem duas e deixa a terceira notícia sozinha (D4).
10. **Resolvida.** A frase solta no vazio e no indisponível deu lugar ao painel (24).
11. **Resolvida.** Indisponível em 1280, "minutos." ficava sozinho na segunda linha. Agora nenhuma palavra sobra, em 4 larguras.
12. Abas de `/eventos` em 390 · metade da largura cada uma (D7).

**Já aprovadas, e onde:**

13. Notícias sem a área de imagem até a R3 (aval na `pagina-noticias`, Q6 (a) e Q8).
14. Evento só com a hora de início, sem a de fim, e com o ano quando não é o corrente (aval de 22/12/2026 na `pagina-eventos`).
15. Botões dos dois blocos com 44 px em 1280, contra cerca de 36 (`REFERENCIA-VISUAL.md` §3).
16. Sem o bloco "Conteúdo educativo", que é da R5 (proposta desta change). Por isso notícias e faixa ficam no mesmo fundo, com cerca
    de 144 px entre elas.
17. Hero, números, faixa e contato, como na R1 (§3 e §7).
18. Cabeçalho e rodapé · só as páginas no ar, sem "Painel" (como na R1).
19. Vãos a até 2 px do protótipo; linha do evento com 84,6 px, contra 85,6 (regra do `tokens.css`).

**Correção obrigatória:** 20. e-mail e campus certos (§6).

**Da passagem 3 (sem evento futuro, há anteriores; sem par no protótipo):**

21. O bloco "Últimos eventos" · até três anteriores, do mais recente ao mais antigo, sem link, etiqueta nem destaque, com a frase
    acima. O título é provisório, e vai à liga.
22. **Resolvida na largura**, que é o pedido do Gabriel: a frase tem a largura dos cartões, e uma linha em 1024 e 1280 px. A posição
    não mudou: em 390 são três linhas, e os eventos ainda começam 103 px mais abaixo que os futuros.
23. Em 1280 · com um anterior, o conjunto fica centrado na altura do texto; com três, passa 108 px dele (três futuros passam 56), e
    sobra roxo vazio embaixo do botão. Não parece quebrado.

**Da passagem 4 (painel, sem par no protótipo):**

24. O painel nos dois blocos, vazio e indisponível. Em 1280, 83,2 px de altura, contra 84,6 da linha do evento; mesma
    superfície e mesmo raio dos cartões. Deixou de parecer largado, e sou a favor. Sem o botão, o vão do título ou do texto ao painel é
    de 31 a 37 px em 390, e não parece buraco. Em 768, empilhado e centrado, fica largo e um pouco vazio, mas acompanha a data centrada.
25. **Resolvida.** Em 1100 px, o painel da agenda vazia ia a 121,7 px, com o texto espremido. Agora ele desce para baixo do texto quando
    não cabe ao lado; desde a passagem 6, a virada é em 1250 px (em 1249, embaixo). De 1024 a 1280 px, o painel tem 83,2 px nos dois blocos, vazio e
    indisponível, com título e apoio em uma linha cada. Os cartões continuam ao lado do texto em 1100 px, e só o painel desce.
26. **Resolvida.** Em 1024 px, o apoio das notícias vazias cabe em uma linha. Sem o botão, a folga passou de 1,4 para cerca de 265 px.
27. **Aprovada com mudança:** o painel vazio das notícias não tem botão, e o @liacup.unb da frase é o link, em nova aba, com 44 px de
    alvo. O "Acompanhar no Instagram" não se repete mais. Em 390, o painel caiu de 220 para 162,8 px, e em 768, de 199 para 141,9: compacto
    e equilibrado. Em 1280, sobram cerca de 530 px vazios à direita da frase; lê-se como aviso, e não parece largado. No indisponível,
    "Todas as notícias" e "Tentar de novo" continuam um sobre o outro, agora com as bordas a 17,6 px.

**Das passagens 6 e 7:**

28. **Resolvida**, por recomendação do gestor, aprovada pelo Gabriel (22/12/2026 16:03, "aprovo com sua recomendaçao", pela ponte). A coluna do texto da agenda tem 336 px
    em todos os estados, e "Próximos eventos" fica em uma linha. A partir de 1250 px, o painel começa e termina onde os cartões começam e
    terminam, com 83,2 px de altura e uma linha de título e uma de apoio, medidas nesta máquina.
29. Aceita (gestor, e dita ao Gabriel antes do aval das 18:59), gosto · o link da frase das notícias em 390 px: o fundo do mouse, com a altura do alvo, cobre parte da linha de cima, por
    trás do texto; e o anel de foco encosta na perna do "q" de "Enquanto", sem cruzar letra. Em 1280, a frase tem uma linha, e nada encosta.
30. Aceita (gestor, e dita ao Gabriel antes do aval das 18:59) · coluna do texto de 336 px e vão de 35,2, contra 320 e 48 no protótipo, para o título caber em uma linha também no Linux.
    No computador, os cartões começam 3 px mais à direita e ficam 3 px mais estreitos. No lado a lado, não se vê. Sou a favor.

- **Painel, conferido:** no vazio somem "Ver agenda completa" e "Todas as notícias"; no indisponível, e quando só os anteriores
  falham, ficam. Ação com 44 px; mouse e foco visíveis em 390 e 1280 px, nos dois fundos.
- **"artigos." sozinha na última linha do apoio da agenda, em 1280 px:** o protótipo quebra igual. Não é diferença.
- **Sem diferença:** ordem dos blocos, cores, títulos (36 px na agenda; 23 px em 390), data centrada no celular e a linha em três
  colunas a partir de 1024 px. Rolagem horizontal 0 na inicial, em 10 larguras, com 0, 1, 2 e 3 eventos,
  futuros ou anteriores.
- **Últimos eventos, em 4 larguras:** as cores são as das linhas futuras, com os contrastes da seção do `dev-frontend`; o anel do
  @liacup.unb envolve o nome e o ponto, sem cruzar letra nem tocar a primeira linha; alvo de 44 px; a linha não muda no mouse.
- **Limite dos prints:** o conteúdo é de exemplo, e só um evento e uma notícia têm link. Os "antes" de `/eventos` são de 21/12, com a data de um dia antes.
- **Não comparado:** a linha pressionada; mouse e foco do cartão de notícia; mouse no link do Instagram; toque em celular real; WebKit;
  360, 430 e 480 px.

## Líder técnico

### Registro da pagina-eventos (item 1 do briefing)

Fonte: `historico/2026-12-22-0133-pagina-eventos-entrega-final.md`, na ponte (22/12/2026 01:33).

- PR 42 mergeado em 22/12/2026 01:00:49, com `headRefOid` `efe0db6e88aea66bd8e6287af21df1b6a6435596`, igual ao sha
  aprovado; commit de merge `3911f55f757dabd0862f391706430bab44c2c467`, pais `2664489` e `efe0db6`; base `main`.
- CI do push na `main`, execução `50968165412`, verde nos quatro jobs: `Verificacoes` 22m4s (839 passed, 18 skipped) ·
  `Build para a barreira da chave` 1m25s · `Tipos do banco` 1m5s · `Chave fora do pacote` 10s.
- Aprovação do gestor, literal (`historico/2026-12-22-0100-pagina-eventos-portao-2-aprovado.md`): "Portão 2 da
  `pagina-eventos` **aprovado para o sha `efe0db6e88aea66bd8e6287af21df1b6a6435596`**."
- Aval do Gabriel às 11 melhorias, 22/12/2026 00:57, literal (mesmo arquivo): "pode seguir com sua recomendacao".

### Medição da espera da inicial (item 2 do briefing), 22/12/2026

**Como.** Um app Next mínimo, fora do repositório, com o `node_modules` do portal (Next 16.4.6 e o mesmo supabase-js), o
layout com `await connection()`, como o do portal, e uma página que faz as duas leituras da inicial em paralelo, com a mesma
forma de `leitura.ts` e o mesmo cache. `next build` e `next start`. Um banco falso em `127.0.0.1` responde normal, em 1 s,
em 3 s, 503, 540, nunca (`mudo`) ou com a porta fechada (`fora`). O tempo é o do primeiro byte e o do fim da resposta; `c`
são as consultas que chegaram ao banco. No `quente`, o cache é de 2 s, para medir também a resposta vencida.

**Saída literal**, sem as linhas repetidas, como a última linha diz:

```
## hoje (5 s, com novas tentativas)
frio  normal     1a: 16/17 ms disponivel/disponivel 2c | 2a visita: 10/11 ms disponivel/disponivel 0c
frio  lento1000  1a: 1021/1022 ms disponivel/disponivel 2c | 2a visita: 15/15 ms disponivel/disponivel 0c
frio  lento3000  1a: 3015/3016 ms disponivel/disponivel 2c | 2a visita: 9/9 ms disponivel/disponivel 0c
frio  503        1a: 5017/5017 ms indisponivel/indisponivel 6c | 2a visita: 5025/5026 ms indisponivel/indisponivel 6c
frio  540        1a: 7/8 ms indisponivel/indisponivel 2c | 2a visita: 8/9 ms indisponivel/indisponivel 2c
frio  mudo       1a: 5018/5018 ms indisponivel/indisponivel 2c | 2a visita: 5016/5016 ms indisponivel/indisponivel 2c
frio  fora       1a: 5014/5015 ms indisponivel/indisponivel 0c | 2a visita: 5013/5014 ms indisponivel/indisponivel 0c
quente lento3000 valido: 7 ms disponivel/disponivel | vencido: 7/7 ms disponivel/disponivel | vencido de novo: 7/7 ms disponivel/disponivel
quente 503       valido: 6 ms disponivel/disponivel | vencido: 7/8 ms disponivel/disponivel | vencido de novo: 9/9 ms disponivel/disponivel
quente 540       valido: 7 ms disponivel/disponivel | vencido: 7/8 ms disponivel/disponivel | vencido de novo: 5/6 ms disponivel/disponivel
quente mudo      valido: 11 ms disponivel/disponivel | vencido: 6/7 ms disponivel/disponivel | vencido de novo: 7/7 ms disponivel/disponivel
quente fora      valido: 13 ms disponivel/disponivel | vencido: 8/8 ms disponivel/disponivel | vencido de novo: 9/10 ms disponivel/disponivel

## 5 s, sem novas tentativas
frio  normal     1a: 8/9 ms disponivel/disponivel 2c | 2a visita: 5/5 ms disponivel/disponivel 0c
frio  lento1000  1a: 1015/1016 ms disponivel/disponivel 2c | 2a visita: 7/8 ms disponivel/disponivel 0c
frio  lento3000  1a: 3015/3016 ms disponivel/disponivel 2c | 2a visita: 7/7 ms disponivel/disponivel 0c
frio  503        1a: 7/8 ms indisponivel/indisponivel 2c | 2a visita: 6/7 ms indisponivel/indisponivel 2c
frio  540        1a: 6/7 ms indisponivel/indisponivel 2c | 2a visita: 7/8 ms indisponivel/indisponivel 2c
frio  mudo       1a: 5016/5017 ms indisponivel/indisponivel 2c | 2a visita: 5015/5016 ms indisponivel/indisponivel 2c
frio  fora       1a: 8/8 ms indisponivel/indisponivel 0c | 2a visita: 11/11 ms indisponivel/indisponivel 0c

## 1,5 s, com novas tentativas
frio  lento3000  1a: 1519/1520 ms indisponivel/indisponivel 2c | 2a visita: 1511/1512 ms indisponivel/indisponivel 2c
frio  503        1a: 1519/1520 ms indisponivel/indisponivel 4c | 2a visita: 1506/1506 ms indisponivel/indisponivel 4c
frio  540        1a: 7/8 ms indisponivel/indisponivel 2c | 2a visita: 8/8 ms indisponivel/indisponivel 2c
frio  mudo       1a: 1512/1512 ms indisponivel/indisponivel 2c | 2a visita: 1520/1521 ms indisponivel/indisponivel 2c
frio  fora       1a: 1515/1515 ms indisponivel/indisponivel 0c | 2a visita: 1513/1513 ms indisponivel/indisponivel 0c

## 1,5 s, sem novas tentativas
frio  lento1000  1a: 1007/1008 ms disponivel/disponivel 2c | 2a visita: 7/7 ms disponivel/disponivel 0c
frio  lento3000  1a: 1509/1510 ms indisponivel/indisponivel 2c | 2a visita: 1522/1523 ms indisponivel/indisponivel 2c
frio  503        1a: 6/7 ms indisponivel/indisponivel 2c | 2a visita: 6/6 ms indisponivel/indisponivel 2c
frio  540        1a: 6/6 ms indisponivel/indisponivel 2c | 2a visita: 5/6 ms indisponivel/indisponivel 2c
frio  mudo       1a: 1519/1520 ms indisponivel/indisponivel 2c | 2a visita: 1516/1517 ms indisponivel/indisponivel 2c
frio  fora       1a: 5/6 ms indisponivel/indisponivel 0c | 2a visita: 7/8 ms indisponivel/indisponivel 0c

## 1,5 s, sem novas tentativas, sem cancelar
frio  lento1000  1a: 1020/1022 ms disponivel/disponivel 2c | 2a visita: 21/22 ms disponivel/disponivel 0c
frio  lento3000  1a: 1518/1519 ms indisponivel/indisponivel 2c | 2a visita: 6/7 ms disponivel/disponivel 0c
frio  503        1a: 7/8 ms indisponivel/indisponivel 2c | 2a visita: 7/8 ms indisponivel/indisponivel 2c
frio  540        1a: 6/7 ms indisponivel/indisponivel 2c | 2a visita: 6/7 ms indisponivel/indisponivel 2c
frio  mudo       1a: 1513/1513 ms indisponivel/indisponivel 2c | 2a visita: 1520/1522 ms indisponivel/indisponivel 2c
frio  fora       1a: 7/7 ms indisponivel/indisponivel 0c | 2a visita: 6/7 ms indisponivel/indisponivel 0c

(nas quatro últimas configurações, as linhas "quente" deram de 4 a 10 ms, todas disponivel/disponivel; as linhas
omitidas do "frio" são as do banco normal e em 1 s, iguais às de cima)
```

**O que isso diz:**

1. **Cache quente, ou vencido: 5 a 13 ms em todo caso.** A última resposta boa é servida, com o banco fora ou não.
2. **Cache frio, como o site é hoje: 5,0 s em branco** com o banco em 503, mudo ou inalcançável. As duas leituras correm
   juntas, então são 5 s, e não 10. Cada visita espera de novo: a falha não fica guardada.
3. **As novas tentativas são a causa da espera no 503 e no inalcançável.** Sem elas, a resposta sai em 6 a 11 ms. A
   biblioteca repete no 503, no 520 e na falha de rede, com esperas de 1, 2 e 4 s (`postgrest-js`, `RETRYABLE_STATUS_CODES` e
   `getRetryDelay`); no 540, não repete.
4. **Sem as tentativas, só o banco lento ou mudo espera**, e aí quem decide é o tempo limite: 1,5 s, com o limite de 1,5 s.
5. **Cancelar no tempo limite tem um custo.** Com o banco respondendo em 3 s e o limite de 1,5 s, a leitura cancelada nunca
   enche o cache, e a 2ª visita espera e falha de novo (1.522 ms, indisponível). Sem cancelar, a leitura termina depois da
   resposta, e a 2ª visita já tem os dados (6 ms).

**O cache dos eventos esfria todo dia.** Lido no código, não medido: a consulta dos próximos leva a meia-noite de Brasília no
endereço (`dados.ts`, `fronteira`), e o endereço é a chave do cache. Depois da meia-noite a consulta é outra e o cache está
frio. Com o banco fora, o bloco de eventos fica indisponível no dia seguinte, mesmo com a última resposta boa guardada; o de
notícias continua com ela. A consulta da inicial, com limite 3, também não aproveita o cache de `/eventos`, que pede 50.

**Limites, ditos.** Medido nesta máquina, com o cache em disco. Na Vercel não foi medido: o cache de dados é o dela, e o
trabalho depois da resposta depende do `after`, do Next. O que o Supabase devolve quando o projeto está pausado também não
foi medido: 503 e 540 são simulações.

### Passagem 1 do `especificador` (Portão 1, 22/12/2026)

- **Leituras, antes e depois iguais:** índice vazio · `HEAD` `3911f55f757dabd0862f391706430bab44c2c467` · `git rev-list --all`
  com 210 linhas · branch `claude/project-thread-prpzlu` ausente no remoto · `main` remota
  `3911f55f757dabd0862f391706430bab44c2c467` · conjunto `21128245` `active · 0 · never ·
deletion,non_fast_forward,pull_request,required_status_checks`, `updated_at` igual · `conferir-ambiente-local` código 0.
- **`git status --porcelain`:** só `?? openspec/changes/inicio-com-agenda-e-noticias/`. Arquivos fora do escopo: nenhum.
- **O que o agente deixou sem rodar, rodado por mim:** `openspec validate --all --strict` código 0, 19 de 19 ·
  `npm run formatar:check` código 0.

### Portão 1 aprovado pelo gestor (22/12/2026 10:20, com o acréscimo das 10:50), literal

Fonte: `para-o-dev.md`, na ponte (cópias `2026-12-22-1020-…-portao-1-aprovado.md` e `2026-12-22-1050-…-acrescimo.md`).
As questões Q1 a Q3, literais, estão no `proposal.md`. O acréscimo entrou na spec `pagina-inicial`, no design, na proposta
e nas tarefas 3.3 e 3.5.

> Change: inicio-com-agenda-e-noticias · Etapa: Portão 1 aprovado · Data: 2026-12-22 10:20
>
> # Para o líder técnico
>
> Portão 1 da `inicio-com-agenda-e-noticias` **aprovado**, com as 14 tarefas. Conferido pelo gestor no disco: branch `claude/project-thread-prpzlu`, só local, em `3911f55` (a `main`); só a pasta da change, sem commit.
>
> ## Decisões
>
> - **Q1: (c).** Sem as novas tentativas da biblioteca em toda a leitura pública, e a inicial para de esperar em 1,5 s, com a leitura terminando depois da resposta para a visita seguinte já ter os dados. Duas condições: (1) a prévia da Vercel mostra que o `after` funciona lá (a leitura termina e a 2ª visita vem do cache); se não funcionar, o comportamento cai para o da (b), e isso vem no Portão 2 dito, com a medida; (2) o que roda depois da resposta não registra nem devolve mensagem do banco, como o resto da camada.
> - **Q2: (a).** A linha compacta do protótipo, com as regras do cartão firmado: data de Brasília, cartão inteiro como link, ícone de link externo, "Inscrição prévia".
> - **Q3: (a).** Uma linha calma no lugar dos cartões, com o título e o botão do bloco mantidos, e as frases que já existem.
>
> As decisões de design ficam: a variante nova de botão de contorno para fundo escuro (com os contrastes de todos os estados medidos e dentro do ADR-0003, e o contrato do ADR-0006); um evento só centrado na altura do texto; o `CarregandoNoticias` e o cartão fantasma dele retirados.
>
> O achado da meia-noite no endereço da consulta dos próximos eventos fica registrado para a `banco-sempre-acordado`. Os três "não medidos" (a espera na Vercel, o projeto pausado de verdade, os contrastes sobre a linha creme e o `/noticias.html`) entram nas tarefas, como você listou.
>
> ## Acréscimo das 10:50: casos que faltam cobrir
>
> O Gabriel perguntou se estão pensados os casos de 0, 1, 2 e 3 ou mais eventos, e o mesmo para as notícias. Conferi a spec `pagina-inicial` e o design: estão cobertos 0, 1, 3 e mais de 3 eventos; 0, 1 ou 2, e mais de 3 notícias; só um bloco falhando; e o banco fora. Faltam três coisas, que entram nesta change:
>
> 1. **Dois eventos:** um cenário na spec e no e2e (as duas linhas do mais perto ao mais distante, sem espaço reservado para a terceira, e o bloco equilibrado ao lado do texto no computador), e o print.
> 2. **Exatamente três notícias** como cenário próprio, ao lado de "mais de três" e "uma ou duas".
> 3. **Os prints para o Gabriel** passam a incluir: eventos com 0, 1, 2, 3 e mais de 3; notícias com 0, 1, 2 e 3; e a inicial com os dois blocos vazios ao mesmo tempo, que é como ela ficaria se a R2 fosse lançada sem conteúdo.
>
> ## O que fazer
>
> 1. `/opsx:apply` a partir do registro das decisões, até o Portão 2 na ponte (PR, CI, prévia com a R2 ligada e a linha "Lado do GitHub"). Para.
> 2. No Portão 2, os prints para o Gabriel: a inicial com a R2 ligada (0, 1, 3 e mais de 3 eventos; sem notícias; indisponível), o lado a lado com o protótipo, a inicial com a R2 desligada idêntica, e as abas de `/eventos` no celular e o ícone no cartão de evento.
> 3. Lembretes: no máximo 2 rodadas por agente, e a 3ª vem para mim antes de rodar; merge na forma do acordo §3, sem o número do PR; nenhuma escrita em produção.

### Tarefa 1.1, o "antes" da inicial (22/12/2026)

`git diff main --stat -- src` sem saída na hora da captura. Build com o banco falso e `R2_PUBLICADA=false`; movimento
reduzido; página inteira. Capturado duas vezes, com os mesmos sha256 nas duas. Os arquivos ficam fora do repositório.

| Modo          | Largura | sha256                                                             |
| ------------- | ------- | ------------------------------------------------------------------ |
| publicado     | 390     | `d36e0eba62af45fd25f5e19d25b720ddf1b01640c7f8d45c96fe7c65eae0d364` |
| publicado     | 1280    | `6f37ca3d866232d99645ce80bf4100ccb1601c4491c98a9d4de552a4d659fbdf` |
| não publicado | 390     | `6485676b225bb24cc2e1b347d8d94539079ce6683438ac951ba05fb192f8b8ec` |
| não publicado | 1280    | `6cb22eb199c5eee51f48d30c851fdf3dd6cf53daf76e863347c2502e43049e4f` |

### Passagem 2, `dev-dados` (tarefa 2.1, 22/12/2026)

- **Escopo:** só `src/lib/supabase/`, os dois `dados.ts`, os testes deles, `tasks.md` e a seção dele. O resto do `git status`
  é do `dev-frontend`, em curso, e do líder técnico (`README.md`, `docs/`, `ci.yml`, `medir-desempenho.mjs`).
- **Leituras depois:** índice vazio; `HEAD` e `main` remota `3911f55f757dabd0862f391706430bab44c2c467`; 210 commits
  alcançáveis; branch ausente no remoto; conjunto `21128245` `active · 0 · never`, as mesmas quatro regras e a mesma data;
  `conferir-ambiente-local` com código 0.

**A espera, repetida com a camada desta change** (sonda fora do repositório: cópia literal de `leitura.ts`, `servidor.ts` e dos
`dados.ts`, build de produção, banco falso, duas leituras em paralelo, endereço novo em cada caso, uma amostra):

| Banco             | 1ª visita                 | Pedidos                 | 2ª visita                |
| ----------------- | ------------------------- | ----------------------- | ------------------------ |
| responde          | 18 ms, disponível         | 2, até o fim            | 11 ms, disponível        |
| em 1 s            | 1.015 ms, disponível      | 2, até o fim            | 11 ms, disponível        |
| em 3 s            | 1.516 ms, indisponível    | 2, até o fim            | 10 ms, disponível        |
| 503               | 10 ms, indisponível       | 2 (um por leitura)      | 14 ms, indisponível      |
| 540               | 13 ms, indisponível       | 2                       | 10 ms, indisponível      |
| mudo              | 1.507 ms, indisponível    | 2, cancelados até 6 s   | 1.521 ms, indisponível   |
| fora do ar        | 10 ms, indisponível       | nenhum chega ao banco   | 8 ms, indisponível       |

A mensagem plantada no banco falso não apareceu no registro do servidor (0 ocorrências), que só teve a linha fixa.
Na Vercel, não medido até aqui (tarefa 4.3).

**`/noticias.html` com a R2 ligada, que estava "não medido":** 404, como `/eventos.html`, com o build da `main` local
(`iniciar-site-com-r2.mjs`, sem banco falso).

### Passagens 3 e 4, `dev-frontend` (tarefas 2.2 a 2.5, e a correção da regra A, 22/12/2026)

- **Escopo:** só `src/`, fora da camada de leitura, `tasks.md` e a seção dele. Saíram três arquivos, os do cartão fantasma.
- **Vermelho achado pelo líder técnico depois da passagem 3:** com a R2 desligada, a inicial publicada mudou (390 px: 3.074
  para 3.012 px de altura; 1280 px: 2.057 para 2.054), porque os botões do hero perderam o tamanho deles. Causa, correção e
  prova na seção do `dev-frontend`. Depois da passagem 4, os quatro sha256 são os da tarefa 1.1.
- **Leituras depois das duas:** índice vazio; `HEAD` e `main` remota `3911f55f757dabd0862f391706430bab44c2c467`; 210 commits
  alcançáveis; branch ausente no remoto; conjunto `21128245` igual; `conferir-ambiente-local` com código 0.

### Passagens 5 a 8 (22/12/2026)

- **5, `qa-acessibilidade` (3.1 a 3.4):** só `tests/`, `relatorio.md`. Achou o anel de foco do `@liacup.unb` sobre o ponto
  final. Um caso de unidade falhou numa das cinco execuções do agente, sem nome; o líder técnico repetiu três vezes
  (`npm test`, 3488 de 3488, código 0 em cada) e não o reproduziu.
- **6, `dev-frontend`:** o anel corrigido com margem, que deixou o ponto solto na frase.
- **7, `guardiao-visual` (3.5):** só `prints/`, `tasks.md` e `relatorio.md`. 0 defeito; o líder técnico mandou corrigir o
  ponto solto e a palavra sozinha na última linha.
- **8, `dev-frontend`:** as duas correções, só em `src/features/{eventos,noticias}`. O guardião refez os prints afetados.
- **Leituras (depois da 5 e da 6 juntas, da 7 e da 8):** índice vazio; `HEAD` e `main` remota `3911f55f757dabd0862f391706430bab44c2c467`; 210 commits
  alcançáveis; branch ausente no remoto; `conferir-ambiente-local` com código 0; conjunto `21128245` igual.
- **Banco:** `npm run banco:rls` código 0, 328 fatos; `npm run test:banco` código 0, 405 de 405; `npm run test:banco:local`
  código 0, 405 de 405 e 328 fatos. Produção não foi tocada.

### Decisão do Gabriel durante a implementação (ponte, 22/12/2026 12:20), literal

Entrou na spec `pagina-inicial`, no design (D3b), na proposta (só no critério 1), na tarefa 3.6 e na `REFERENCIA-VISUAL.md` §7.

> Change: inicio-com-agenda-e-noticias · Etapa: decisão do Gabriel durante a implementação · Data: 2026-12-22 12:20
>
> # Para o líder técnico
>
> Vale tudo o que está em `historico/2026-12-22-1020-…-portao-1-aprovado.md` e no acréscimo das 10:50 (`historico/2026-12-22-1050-…-portao-1-acrescimo.md`): dois eventos, três notícias e os prints de todos os casos. Isto é novo e muda o caso "nenhum evento futuro".
>
> ## Decisão do Gabriel
>
> Ele viu o print do bloco sem eventos e escreveu, 22/12/2026 12:08, literal: "quando nao há proximos eventos, na verdade a tela tem que mostrar os ultimos eventos."
>
> Conferi o protótipo: o bloco da inicial só filtra os próximos (`eventosHome` = próximos, até três) e não tem caso de lista vazia; a regra de hoje vem da linha "Inicial, Próximos eventos" da REFERENCIA-VISUAL §7. A decisão do Gabriel substitui essa regra para o caso de nenhum evento futuro.
>
> ## Como fica (decisão do gestor sobre a forma; os prints vão ao Gabriel no Portão 2)
>
> 1. **Com pelo menos um evento futuro:** como está hoje (até três próximos, do mais perto ao mais distante). Os anteriores não entram para completar.
> 2. **Sem evento futuro e com eventos anteriores:** o bloco mostra os **três mais recentes** que já aconteceram, do mais recente ao mais antigo.
>    - O título do bloco não pode dizer "Próximos eventos" em cima de evento que passou: troca para "Últimos eventos" (provisório, vai à liga).
>    - A frase do §2.0, "Nosso próximo encontro está sendo preparado. Enquanto isso, acompanhe a Liga no Instagram @liacup.unb.", continua no bloco, inteira, acima das linhas, para dizer que não há evento marcado.
>    - As linhas seguem a regra de "Anteriores" da `pagina-eventos` (Q4 (a)): sem link de inscrição, sem "Inscrição prévia", sem destaque no mouse; o ano aparece quando não é o corrente.
>    - "Ver agenda completa" continua e leva a `/eventos` na aba "Anteriores".
> 3. **Sem nenhum evento, nem futuro nem anterior:** como está hoje (só a frase do §2.0).
> 4. **Banco indisponível:** como está hoje.
>
> A leitura dos anteriores na inicial só acontece quando a dos próximos volta vazia, e entra no mesmo limite de 1,5 s da Q1 (c). Mostre a medida. Na REFERENCIA-VISUAL §7, a linha da inicial passa a ter a regra nova, com a frase do Gabriel e a data como fonte. Na spec `pagina-inicial`, os cenários: sem futuro com anteriores (0, 1 e mais de 3 anteriores), e sem nenhum evento.
>
> A rodada do `dev-frontend` para isso está autorizada por mim, por ser decisão do Gabriel, mesmo que seja a 3ª. O `revisor` e o `guardiao-appsec` só no diff dela.
>
> Os prints do Portão 2 passam a incluir: sem evento futuro com 1, 2 e 3 anteriores; sem nenhum evento; e a inicial com os dois blocos vazios.

### Primeira rodada da revisão, e a rodada dos últimos eventos (22/12/2026)

- **Primeira versão, antes da decisão do Gabriel:** `npx playwright test` código 0, 874 passaram e 28 pulados · os 4 sha256 da
  regra A iguais · Lighthouse código 0, com 100 em desempenho, acessibilidade e SEO em `/` com a R2 desligada e ligada, em
  `/noticias` e em `/eventos` (no site não publicado, SEO 66, sem mínimo, como antes) · `npm run verificar` código 0 · `npm test`
  código 1 na primeira vez, por um tempo esgotado de 5 s em `producao-sem-exemplo.test.mjs:219`, com a máquina ocupada.
- **`revisor`, rodada 1: aprovado com ressalva**, 0 correção obrigatória, 7 observações: o Propósito da spec `pagina-inicial`
  (no archive) · a frase do README de `src/lib/supabase` · dois comentários do `playwright.config.ts` · a D8 do design · os
  arquivos fora do "Impacto" · a borda a 60% e as frases na `REFERENCIA-VISUAL.md` §7 (depois do aval dos prints) · as
  seções de QA e do guardião visual com itens já resolvidos. Corrigidas a 2, a 3, a 4 e a 7; a 5 vai na entrega.
- **`guardiao-appsec`, rodada 1: APROVADO COM RESSALVAS**, bloqueante 0, alta 0, média 0, baixa 2, informativa 1:
  - 1 · AS-01 · baixa · a origem dos prints sem quem aprovou; sai com o aval do Gabriel, antes do merge · **texto com a saída**
  - 2 · AS-02 · baixa · o risco da exceção da `release/1.0.0` não citava os blocos da inicial · **corrigido**
  - 3 · AS-13 · informativa · com o banco lento e nada guardado, cada visita repete os pedidos e segura o servidor ·
    **escrito na §3 e no PLANO, para a `banco-sempre-acordado`**
  - Pedidos P1 a P7 (sete formatos de segredo, só no `relatorio.md`): saída vazia, código 1 em cada.
- **Passagem 9, `dev-frontend` (3.6):** `src/features/eventos/`, `page.tsx` e o teste dele. Rodada autorizada pelo gestor na ponte.
- **Passagem 10, `qa-acessibilidade` (3.6):** só `tests/`, `tasks.md` e a seção dele. O caso do tempo esgotado ganhou 30 s, e o que
  ele confere não mudou.
- **Leituras depois das duas:** índice vazio; `HEAD` e `main` remota `3911f55f757dabd0862f391706430bab44c2c467`; 210 commits
  alcançáveis; branch ausente no remoto; `conferir-ambiente-local` com código 0; conjunto `21128245` igual.

### Segunda rodada da revisão, só sobre os últimos eventos (22/12/2026)

- **`revisor`, rodada 2: aprovado com ressalva**, 0 correção obrigatória, 5 observações: O1, dois requisitos da `pagina-inicial`
  sem a condição "havendo evento futuro" (o título e o link da agenda; o cartão clicável com inscrição), que o requisito novo
  contradiz quando só há anteriores · O2, "O que muda" da proposta não cita os últimos eventos · O3, números velhos (14
  tarefas, e são 15; 7 requisitos novos, e são 8) · O4, o teto de 1.950 ms do caso "1 s e 1 s" pode falhar num CI lento · O5, o
  contraste dos últimos eventos medido só pelo axe. **Nenhuma foi corrigida:** mudar o texto pediria a 3ª rodada, que é do
  gestor. A O1 vai a ele na entrega (Q4).
- **`guardiao-appsec`, rodada 2: APROVADO COM RESSALVAS**, bloqueante 0, alta 0, média 0, baixa 1, informativa 1:
  - 1 · AS-13 · baixa · com o banco lento e nada guardado, cada visita deixa até três pedidos e ocupa o servidor até cerca de
    6,5 s · **sem correção aqui**; saída antes de ligar a R2 em produção: a `banco-sempre-acordado` limita os pedidos
    simultâneos, com teste, ou o Gabriel aceita por escrito
  - 2 · AS-09 · informativa · o caso de `producao-sem-exemplo` com 30 s; asserções iguais · **nada a fazer**
  - Pedidos P1 a P6 (seis formatos de segredo, só no `relatorio.md`): saída vazia, código 1 em cada.
- **Passagens 11 (`revisor`), 12 (`guardiao-visual`) e 13 (`guardiao-appsec`):** a árvore só mudou em `prints/` e na seção do
  guardião visual. Índice vazio; `HEAD` e `main` remota `3911f55f757dabd0862f391706430bab44c2c467`; 210 commits alcançáveis;
  branch ausente no remoto; `conferir-ambiente-local` com código 0; conjunto `21128245` igual.
- **Segunda visita, medida no site compilado**, com um banco de mentira que responde próximos vazio na hora e anteriores em
  3 s: 1ª visita 1.559 ms, só com a frase; 2ª, 5 s depois, 28 ms, com "Últimos eventos" e o evento, sem nenhum pedido novo
  (1 de próximos, 1 de anteriores, 1 de notícias, 0 cancelado).

### Conferência final, sobre o código da entrega (22/12/2026)

| Comando | Código | Contadores |
| --- | --- | --- |
| `npx playwright test` | 0 | 883 passaram, 0 falharam, 28 pulados |
| `R2_PUBLICADA=true npm run test:desempenho` | 0 | 100, 100 e 100 em `/` com a R2 desligada e ligada, em `/noticias` e `/eventos`, 3 vezes cada |
| `npm run test:banco` | 0 | 405 de 405 |
| `npm run test:banco:local` | 0 | 405 de 405, antes dos últimos eventos; a camada de banco não mudou depois |
| `npm run banco:rls` | 0 | 328 fatos |

`npm run verificar`, `npm test` e a validação rodaram de novo logo antes do commit.

### PR, prévia e pedidos do Gabriel antes do Portão 2 (22/12/2026)

- **PR 43**, `headRefOid` `952b9633a4f7d4a1dde1ab81cb80ec97be789d0e`, base `main`. A prévia e o archive ficam para o topo final:
  a ponte trouxe estes pedidos, gravados às 12:59, antes do Portão 2. O archive, feito só na árvore local, foi desfeito.
- As observações O1, O2 e O3 da rodada 2 do `revisor` foram corrigidas aqui, porque o texto mudou de novo e ele revisa o diff.

> Change: inicio-com-agenda-e-noticias · Etapa: pedidos do Gabriel sobre os prints, antes do Portão 2 · Data: 2026-12-22 13:15
>
> # Para o líder técnico
>
> Vale tudo o que já está na ponte desta change (10:20, 10:50 e 12:20). O Gabriel viu os prints novos (`ultimos-eventos`, `vazios-e-indisponivel`, `agenda`, `proposta-etiqueta`) e pediu mudanças. Se o PR já estiver aberto, siga com commits novos nele; o Portão 2 vem depois desta rodada.
>
> ## O que o Gabriel escreveu (22/12/2026 12:57, literal)
>
> "acho que o texto "nosso proximo encontro está..." nao deveria quebrar a linha ali no enquanto, ele deveria ter o mesmo tamanho que o card do evento. a etiqueta do event deveria ser do tamanho do texto como na proposta visto que as outras etiquetas tbm sao do tamanho do texto. E as etiquetas estao componentizadas? E nao gostei do texto largado de nenhuma noticia e nenhum evento. nao achei que ficou bonito. seguindo o design, o padrao, o branding, a proposta do site, UX e UI, vc ve alaguma forma de melhorar?"
>
> ## O que fazer (a forma é minha; os prints vão a ele no Portão 2)
>
> 1. **A frase do §2.0 no caso "Últimos eventos":** a largura dela passa a ser a da coluna dos cartões, igual à linha do evento; no computador ela não quebra em "Enquanto".
> 2. **A etiqueta "Inscrição prévia":** com a largura do texto, como na sua proposta, em toda largura. Ela já usa o componente `Etiqueta` (`src/componentes/ui`); o que estica é o invólucro dela na grade da `LinhaDoEvento`. Confira também que nenhuma outra etiqueta do site estica, e responda no Portão 2 à pergunta dele: onde cada etiqueta usa o componente e onde não.
> 3. **Os estados da inicial deixam de ser uma frase solta.** A Q3 (a) do Portão 1 ("uma linha calma") fica substituída por isto, que segue o padrão dos estados que ele aprovou nas páginas, em tamanho de bloco:
>    - um **painel compacto** no lugar dos cartões, com a largura da coluna dos cartões, o mesmo raio e a mesma superfície dos cartões daquele bloco (na agenda, o creme a 8% das linhas sobre o roxo; nas notícias, a superfície dos cartões sobre o creme);
>    - dentro dele, a **borboleta da liga num círculo pequeno** (o lilás no vazio, o verde-sálvia no indisponível, como nas páginas), um **título curto** em Caprasimo de tamanho moderado, a **frase de apoio** em Figtree e **uma ação**;
>    - no computador, numa linha só (borboleta, texto, ação); no celular, empilhado;
>    - sem texto novo: no vazio da agenda, "Nosso próximo encontro está sendo preparado." com "Enquanto isso, acompanhe a Liga no Instagram @liacup.unb." e "Acompanhar no Instagram"; no vazio das notícias, "Nenhuma notícia publicada ainda." com "As notícias da Liga vão aparecer aqui. Enquanto isso, acompanhe a Liga no Instagram @liacup.unb." e "Acompanhar no Instagram"; no indisponível, os títulos e o apoio que já existem, com "Tentar de novo";
>    - o painel não pode pesar mais que um cartão: altura de um cartão, no máximo.
> 4. **Sem link para página vazia:** com o bloco vazio de verdade (nenhuma notícia; nenhum evento, nem futuro nem anterior), "Todas as notícias" e "Ver agenda completa" saem, porque levariam a uma página vazia. No indisponível e nos casos com conteúdo, ficam.
> 5. Contraste de cada par novo medido (texto 4,5:1, borda, ícone e foco 3:1), axe 0, alvos de 44 px, R1 idêntica com a R2 desligada.
>
> Esta rodada do `dev-frontend` está autorizada por mim, por ser pedido do Gabriel, qualquer que seja o número dela. O `revisor` e o `guardiao-appsec` só no diff dela.
>
> ## Prints no Portão 2
>
> Os de antes e os novos lado a lado: a frase no "Últimos eventos" (1280); a etiqueta em 390 e 1280; os dois vazios e os dois indisponíveis da inicial, em 390 e 1280; e a inicial inteira com os dois blocos vazios.

### A rodada dos pedidos do Gabriel (22/12/2026, tarde)

- **Passagem 14, `dev-frontend`:** `src/` (vitrine, `EstadoDaLista`, `LinkDoInstagram`, `tokens.css` com tokens novos, eventos e
  notícias). **15, `guardiao-visual`:** `prints/`; 1 defeito, o painel da agenda com 121,7 px em 1100 px. **16,
  `qa-acessibilidade`:** `tests/e2e/`. **17, `dev-frontend`:** o defeito e o apoio das notícias em 1024 px corrigidos; o painel
  tem 83,2 px em 1024, 1025, 1100, 1279 e 1280 px. A 3ª do QA e a 4ª do guardião visual foram avisadas na ponte antes.
- **Leituras depois de cada uma:** índice vazio; `HEAD` e branch remota `952b9633a4f7d4a1dde1ab81cb80ec97be789d0e`; `main` remota
  `3911f55f757dabd0862f391706430bab44c2c467`; 211 commits alcançáveis; `conferir-ambiente-local` com código 0; conjunto
  `21128245` igual.
- **A pergunta do Gabriel sobre as etiquetas** ("as etiquetas estao componentizadas?"), medida em 390 e 1280 px: usam o componente
  `Etiqueta` a linha da agenda ("Inscrição prévia") e o cartão de notícia (a categoria). Não usam, e têm estilo próprio, os selos
  "Inscrições fechadas" da faixa da inicial e do topo de `/processo-seletivo`. No cartão de `/eventos`, "Inscrição prévia" é
  texto, sem etiqueta, e o cartão de Projetos não tem etiqueta. Nenhuma estica: todas têm a largura do texto.
- **`revisor`, rodada 3 (só este diff): aprovado com ressalva**, 1 correção obrigatória, de texto: o requisito das notícias exigia
  "Todas as notícias" também sem notícia nenhuma. 6 observações. **Corrigidas** a obrigatória, a O1 (o painel é da altura de um
  cartão só no computador), a O2 (evento "de hoje em diante" no cenário), a O3 e a O4 (sobra e comentário nos testes), a O5
  (seções desatualizadas) e a O6 (a resposta acima). O `revisor` e o guardião rodam depois delas.
- **`npx playwright test`, com o código final:** código 0, 886 passaram, 0 falharam, 28 pulados. Depois dela só mudaram, nos testes,
  uma sobra (`dentro`, em `pixel-da-tela.ts`) e um comentário.
- **`revisor`, rodada 4 (depois das correções): aprovado com ressalva**, 1 correção obrigatória, de texto: "A inicial não espera o
  banco…" tratava a agenda como uma leitura só, e contradizia os últimos eventos quando só os anteriores não chegam a tempo.
  **Corrigida**, com a O1 (o título do painel) e a O2 (a altura do painel vale a partir de 1024 px, onde foi medida). A O3 (o
  84,6 px do teste não é comparado com a medida) fica. A passagem seguinte foi avisada na ponte antes.
- **Passagem 18, `guardiao-visual`:** só `prints/` e a seção dele; 0 defeito aberto.
- **`revisor`, rodada 5: aprovado**, 0 correção obrigatória, 4 observações, nenhuma corrigida: os requisitos dos itens não
  ressalvam o banco indisponível, que está em outros dois requisitos; a altura do painel em 1024 px e nas notícias só está
  medida, sem teste; a constante de 84,6 px; diferença de até 0,11 entre o contraste calculado e o do pixel.
- **`guardiao-appsec`, rodada desta parte: APROVADO**, bloqueante 0, alta 0, média 0, baixa 0, informativa 1: "Tentar de novo"
  repete a carga da inicial, como recarregar a página; a `banco-sempre-acordado` leva isso em conta ao limitar os pedidos. P1 a
  P6 no `relatorio.md`: saída vazia, código 1 em cada. **Rodou duas vezes:** na primeira, também APROVADO, o diff que entreguei
  trazia este `relatorio.md`, que ele não deve ler; erro meu, e a passagem válida é a segunda, com o diff sem ele.
- **Prints:** 26; os 4 sha256 da regra A iguais.
- **Depois das últimas correções:** `npx playwright test inicial`, código 0, 145 passaram, 16 pulados ·
  `R2_PUBLICADA=true npm run test:desempenho`, código 0, 100, 100 e 100 em `/` com a R2 desligada e ligada, `/noticias` e
  `/eventos` · `npm run verificar` e `npm test` logo antes do commit.

### 4.3, a prévia com a R2 ligada e o archive (22/12/2026)

- **Commit da rodada:** `741eda098237b74a5ddf443da78d5ad984353bdb`, no PR 43. Antes dele: `conferir-ambiente-local` 0 · busca de
  segredo 0, 0 achados · busca do link da Vercel código 1, vazia.
- **A prévia do commit**, pela API de deployments (só GET): 1 deployment, `8765399470`, `Preview`; 1 status, `success`,
  `vercel[bot]`, `2026-12-22T16:58:27Z`, host `portal-liacup-aa3pg8uqu-liacup1.vercel.app` (forma conferida).
- **P23 em `/`, `/eventos` e `/noticias`,** igual nas três: `HTTP/1.1 200 OK` · `X-Robots-Tag: noindex` · `Content-Security-Policy`
  com `img-src 'self' data:`, `connect-src 'self'` e `frame-ancestors 'none'` · `Permissions-Policy` · `Referrer-Policy:
  strict-origin-when-cross-origin` · `Strict-Transport-Security: max-age=63072000` · `X-Content-Type-Options: nosniff` ·
  `X-Matched-Path` da própria rota.
- **A inicial sem JavaScript**, pelo corpo, com os scripts retirados: "Próximos eventos" com 1 evento ("20 JAN 2027", "Inscrição
  prévia", link em outra aba com `noopener noreferrer`), "O que anda acontecendo" com 2 notícias, um título de nível 1.
- **Tempo até o primeiro byte:** 1ª visita 1,66 s, 2ª (4 s depois) 0,74 s, 3ª 0,69 s. Na prévia de `952b963`: 2,32 s, 0,60 s,
  0,43 s e 0,58 s. Nas duas, a 1ª visita já trouxe os itens.
- **Condição 1 da Q1 (c), não provada:** como o banco de teste respondeu dentro de 1,5 s, o `after` não chegou a rodar na
  Vercel. Forçar a lentidão pede um commit com código plantado, que o briefing proíbe. Fora da Vercel, no site compilado, ele
  foi medido: 1ª visita em 1.559 ms sem os itens, 2ª em 28 ms com eles. Vai ao gestor como Q4. Se não funcionar lá, vale a (b).
- **Não visto na prévia:** os estados vazio, indisponível e últimos eventos, porque o banco de teste tem itens; estão no e2e.
- **Archive:** `Totals: + 13, ~ 3, - 0, → 0`, em `2026-12-22-inicio-com-agenda-e-noticias`; o `Purpose` da `pagina-inicial`
  ajustado por mim. Depois: `verificar` 0, `npm test` 3509 de 3509, validação 18 de 18.
- **CI do PR:** a conferência do verde fica para o topo final e vai na entrega do Portão 2; por isso a 4.3 vai sem a marca.

### Portão 2 não aprovado, CI vermelho e aval do Gabriel (22/12/2026, 14:50)

Fonte: `historico/2026-12-22-1450-inicio-com-agenda-e-noticias-ci-vermelho-e-aval.md`, na ponte.

- **CI de `b8dcda5`, vermelho:** execução `51117067844`, `Verificacoes` 29m31s, 1 falha, 881 passaram, 28 pulados, 4 não rodaram.
  Literal: "vazio, "Próximos eventos", 1280 px: painel de 100.8125 px, e a linha de evento tem 84.625". Na minha máquina, 83,2 px:
  no executor o título do painel quebra em mais uma linha (visto depois, no Linux local).
- **Aval do Gabriel**, 22/12/2026 14:44, literal: "aprovo suas recomendaçoes". Segundo o gestor, vale para os prints e as 12
  diferenças da entrega das 14:10, com o item 12 mudado: "o painel vazio das notícias fica sem botão, e o `@liacup.unb` da frase
  de apoio dele vira link para o Instagram, em nova aba, com nome acessível que diga o destino e alvo de 44 px".
- **Gestor, Q4: (a)** e **Q5: (a)**, literais: "O `after` fica como não provado na Vercel, com a medida do site compilado
  registrada; se lá falhar, vale o comportamento da (b), já aceito." · "Fica: com o banco a 1 s por leitura e sem evento futuro, o
  painel vazio aparece, e os últimos eventos vêm na visita seguinte."
- **Gestor, o teste do painel**, literal: "a intenção é "não pesar mais que um cartão", não um número de pixel que muda com a
  máquina. […] Se o texto ainda puder quebrar numa máquina e não na outra, o teste passa a aceitar até a altura da linha do evento
  mais uma linha do texto de apoio, dito no teste e na spec."
- **Gestor, a borda do botão**, literal: "aceito se o limite do botão contra o fundo do bloco ficar em pelo menos 3:1 em todos os
  estados. Mostre essa medida."
- **Rodada autorizada** pelo gestor: "Uma rodada só, autorizada por mim".

### A rodada do painel robusto e das notícias sem botão (22/12/2026, tarde)

- **Medido num Linux local** (container `mcr.microsoft.com/playwright:v1.62.0-noble`, já na máquina, contra o site compilado com o
  banco falso): lá a letra sai mais larga. O primeiro ajuste dava 17% de sobra ao título da agenda vazia no Windows, e 5,7% no
  Linux: o teste novo falhou lá, com 100,8 px. O segundo, com a coluna do texto em 272 px, dá 16,4% no Linux e 28,6% no Windows.
- **O teste** deixou o número fixo: alarga o texto do painel 10% e pede título e apoio em uma linha e a altura de até uma linha de
  evento, medida na hora. O CSS de `b8dcda5` falha nele. A tolerância que o gestor permitiu não foi usada.
- **Com o código final:** `npx playwright test`, código 0, 886 passaram, 28 pulados · no Linux local, os 6 testes dos painéis, dos
  links e dos últimos eventos, código 0 · `verificar` 0 · `npm test` 3514 de 3514 · os 4 sha256 da regra A iguais.
- **Borda do botão contra o fundo do painel**, no pixel, igual nas duas máquinas: escuro 3,79 parado, 3,98 no mouse, 3,79 no foco e
  4,22 pressionado; claro 3,20 nos quatro.
- **Prints:** 10 dos 26 refeitos; os outros 16 iguais, byte a byte.
- **`revisor`, primeira passagem desta rodada: aprovado com ressalva**, 2 correções obrigatórias, de texto: a spec dizia que o painel
  tem a largura dos cartões, o que deixou de valer na agenda; e a §7 do `SEGURANCA.md` atribuía ao Gabriel mais do que a ponte diz.
  **`guardiao-appsec`: APROVADO COM RESSALVAS**, 1 baixa (AS-01), a mesma da §7. **Corrigidas:** a §7 agora separa o que o relato
  cobre do que foi refeito ou não foi citado, e põe a aprovação destes como condição do merge.
- **Segunda passagem, depois das correções. `revisor`: aprovado**, 0 obrigatória, 4 observações. **`guardiao-appsec`: APROVADO**,
  bloqueante 0, alta 0, média 0, baixa 0, informativa 2: a palavra do Gabriel sobre os prints pendentes precisa ir a um `relatorio.md`
  versionado (nesta change ou na seguinte, dito na entrega); e `FraseComInstagram` perderia texto numa frase com o `@` duas vezes, o
  que nenhuma frase atual tem. P1 a P6 no `relatorio.md`: saída vazia, código 1 em cada.
- **Não corrigido naquela rodada:** o comentário do CSS diz que no Linux a letra é cerca de 8% mais larga, o que está certo (415 e
  448 px, medidos depois); o do `EstadoDaLista` diz que as ações ficam sempre fora da região `status`, e o link da frase fica dentro.
- **Leituras depois de cada subagente:** só o escopo de cada um, índice vazio, HEAD `b8dcda5`, 213 commits, remoto e conjunto
  `21128245` iguais.

### A coluna da agenda igual em todos os estados (22/12/2026, 16:05)

Fonte: `historico/2026-12-22-1605-inicio-com-agenda-e-noticias-coluna-da-agenda.md`, na ponte.

- O gestor levou os 10 prints refeitos em `a7be2e9` ao Gabriel, com a recomendação de corrigir antes de aprovar o título "Próximos
  eventos" em duas linhas nos estados vazio e indisponível. Resposta do Gabriel, 22/12/2026 16:03, literal: "aprovo com sua
  recomendaçao".
- **Pedido do gestor**, literal: "A coluna do texto da agenda com a **mesma largura em todos os estados** (com eventos, últimos
  eventos, vazio e indisponível), e o título "Próximos eventos" em uma linha no computador em todos eles. Se o texto de apoio do
  painel não couber em uma linha, ele quebra: vale a margem de uma linha que eu liberei às 14:50, dita no teste e na spec, com o
  teste visto falhando antes." · "Não grave na §7 um aval que ainda não existe." · "Esta rodada está autorizada por mim."
- **Feito pelo `dev-frontend`:** a coluna do texto em 336 px (`--largura-do-texto-da-agenda`) e o vão em 35,2 px (`--space-8`), nos
  quatro estados; `--largura-minima-do-painel-ao-lado` 826 px. No Linux "Próximos eventos" mede 322,4 px, e não cabia nos 320 px do
  protótipo. A coluna dos cartões fica 3 px mais estreita. O painel fica ao lado do texto a partir de 1250 px.
- **O título do painel vazio** sobra 13,2% no Windows e 2,1% no Linux (1,5% em 1250 px). Nada quebra hoje; se quebrar noutra
  máquina, vale a margem de uma linha do gestor, que está no teste e na spec.
- **O requisito da spec** passou de 500 caracteres, o que a validação recusa: a altura do painel virou um cenário próprio.
- **Com o código final:** `npx playwright test`, código 0, 887 passaram, 28 pulados · Linux local, 7 de 7, código 0.
- **Prints:** 10 dos 26 refeitos, todos de 1280 px: `agenda`, `antes-e-depois-estados`, `antes-e-depois-etiqueta`,
  `antes-e-depois-frase`, `inicial-vazia`, `lado-a-lado-inicio`, `linha-estados`, `noticias`, `ultimos-eventos` e
  `vazios-e-indisponivel`. O aval do Gabriel aos 26 finais está pendente; diferenças 29 e 30, a mostrar a ele.
- **Leituras depois de cada subagente:** só o escopo de cada um, índice vazio, HEAD `a7be2e9`, 214 commits, remoto e conjunto
  `21128245` iguais.
- **`revisor`: aprovado**, 0 obrigatória, 5 observações. **`guardiao-appsec`: APROVADO**, bloqueante 0, alta 0, média 0, baixa 0,
  informativa 1. P1 a P4 no `relatorio.md`: saída vazia, código 1 em cada.
- **Das observações, sem mudar arquivo:** a coluna igual foi recomendação do gestor, aprovada pelo Gabriel às 16:03, e não pedido
  dele, como a §7 e a diferença 28 resumem; de 1025 a 1249 px, com painel, o texto ocupa a largura toda e o painel fica embaixo; e
  em `antes-e-depois-etiqueta-1280` o título diz "nada muda", o que vale para a etiqueta: os cartões andaram 3 px.

### Aval do Gabriel aos 26 prints finais (22/12/2026, 18:59)

Fonte: `historico/2026-12-22-1900-inicio-com-agenda-e-noticias-aval-aos-prints.md`, na ponte.

- **CI de `53f2958`:** execução `51152894518`, success, 29m19s.
- **Pergunta do gestor ao Gabriel:** "Você aprova os 26 prints finais da página inicial?" **Resposta, literal, 22/12/2026 18:59:**
  "aprovo". Vale para os 26 do commit `53f2958`, citados pelo nome na §7 do `docs/SEGURANCA.md`.
- **Dito a ele antes do aval,** e aceito também pelo gestor: a diferença 30 (coluna de 336 px com vão de 35, cartões 3 px para a
  direita); a 29 (em 390 px, o fundo do `@liacup.unb` com o mouse cobre parte da linha de cima, e nenhum print mostra); o "nada
  muda" de `antes-e-depois-etiqueta-1280`, que vale só para a etiqueta; e o painel embaixo do texto de 1025 a 1249 px.
- **Corrigido:** a coluna igual foi recomendação do gestor, aprovada pelo Gabriel às 16:03, e não pedido dele.
- **Esta rodada só muda texto:** nenhum print e nenhum código.
- **`revisor`: aprovado**, 0 obrigatória, 2 observações. **`guardiao-appsec`: APROVADO**, bloqueante 0, alta 0, média 0, baixa 0,
  informativa 0. P1 a P4 no `relatorio.md`: saída vazia, código 1 em cada. O P5, `git diff --stat` só com três arquivos de texto,
  é conferido depois do commit e vai na entrega.
- **Leituras depois de cada subagente:** nada escrito, índice vazio, HEAD `53f2958`, remoto e conjunto `21128245` iguais.
