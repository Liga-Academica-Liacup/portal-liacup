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
- **Incompleto:** a inversão da ordem foi medida só em repouso, sem hover nem foco, e não na vitrine. Um evento, três notícias
  e mais de três não foram vistos no navegador, nem Safari nem leitor de tela.

## qa-acessibilidade

Tarefas 3.1 a 3.4 e a parte do QA na 3.6, 22/12/2026, em duas passagens. **Suíte verde, 0 defeito aberto.**

- **Suíte inteira** (`npx playwright test --trace off --workers=10`, 7,8 min): código 0, **883 passaram, 0 falharam, 28
  pulados** (18 de antes e 10 novos, medidos só em 390 e 1280 px). `npm run verificar`: código 0. `npm test`: código 0, 3506 de
  3506.
- **Defeito 1, corrigido:** sem evento, o anel do `@liacup.unb` cobria o ponto final. Agora, 0 pixels em comum com letra, com e
  sem os últimos eventos, em 390 e 1280 px; contraste do anel 9,05:1; alvo com 44 px.
- **Inicial com a R2 ligada, 7 larguras:** axe 0 · rolagem 0 · 160 alvos medidos, 0 abaixo de 44 px · 0 pedidos externos · 10
  focos com anel, na ordem de leitura. WebKit em 390 (toque) e 1280: axe 0, 50 alvos.
- **20 estados em série, `larguras verificadas: 7 de 7` em cada um, axe 0, 146 a 160 alvos por estado.** Tempo da resposta:

| Caso                                                           | Resposta   | Consultas: próximos + anteriores / notícias |
| -------------------------------------------------------------- | ---------- | ------------------------------------------- |
| Com evento futuro (5 casos)                                    | 26 a 32 ms | 1+0/1                                       |
| Sem futuro, com 1, 2, 3 e mais de 3 anteriores                 | 26 a 29 ms | 1+1/1                                       |
| Os dois blocos vazios · anteriores em 503                      | 29 · 28 ms | 1+1/1                                       |
| Próximos vazio rápido, **anteriores em 3 s**: só a frase       | 1.524 ms   | 1+1/1, todas até o fim                      |
| Próximos vazio rápido, **anteriores mudo**: só a frase         | 1.530 ms   | 1+1/1, a de anteriores cancelada nos 5 s    |
| **Próximos em 1 s e anteriores em 1 s**: só a frase            | 1.532 ms   | 1+1/1, todas até o fim                      |
| Só eventos fora · só notícias fora · as duas em 503            | 27 a 32 ms | 1+0/1                                       |
| Banco em 1 s, com futuro: os itens aparecem                    | 1.033 ms   | 1+0/1                                       |
| Banco em 3 s · banco mudo: indisponível                        | 1.524 · 1.536 ms | 1+0/1 · canceladas só no mudo         |

- **Últimos eventos:** só os três mais recentes, na ordem; a frase com o link acima da lista; "Ver agenda completa" abre
  "Anteriores", com 4; nenhum link, etiqueta ou ícone nas linhas, mesmo com inscrição gravada; o ano só no de outro ano; 6 de 6
  linhas paradas no mouse. Sem JavaScript, 5 de 5 casos.
- **Contraste, 41 pares em 390 e 41 em 1280 px:** o menor texto, 5,56:1; ícone, 3,11:1; borda do botão, 3,38:1. Lido no modo
  `normal`, e não nos últimos eventos (lá, o axe).
- **`/eventos`:** abas iguais em 360, 390, 430 e 480 px; o ícone, só no cartão com inscrição.
- **Regra A:** retrato sem regravação, 6 de 6 páginas · 45 pedidos, 0 consultas · os 4 sha256 da inicial, refeitos com o código
  final, iguais aos da tarefa 1.1: 0 pixels diferentes.
- **Vistos vermelhos, por mutação desfeita (sha256 dos 268 arquivos de `src/` iguais no fim):** a segunda leitura sem dividir a
  espera (2.082 ms) · os anteriores sempre lidos (1+1/1 com um futuro) · o título trocado · e, na 1ª passagem, botões do hero,
  blocos ausentes, limite 4, abas sem a regra dos 480 px, sem o ícone, espera de 5 s, texto do banco na frase e sem a pergunta à
  lista. A suíte antiga não pegava o encolhimento dos botões do hero (78 de 78 verdes); o teste novo pega.
- **Teste instável, com causa:** `producao-sem-exemplo.test.mjs`, "o repositório fica verde", lê o repositório inteiro. Sozinho,
  5.467 ms na primeira vez (estourou os 5 s) e 175 e 169 ms nas seguintes. Limite de 30 s só nesse caso; o que confere não mudou.
- **Conferências que mudaram:** em `eventos.spec.ts`, "0 imagens" virou "o ícone só no cartão com inscrição", e a lista de
  anteriores foi para `eventos-de-exemplo.ts`; as 0 consultas nomeiam a rota; os dois vazios agora têm 2 consultas de eventos.
  `leitura-publica.test.ts` com `retry: false`, só com o `tsc`: não rodei contra banco.
- **Desvio da D8:** os estados rodam no fim do projeto `eventos-estados` (`inicial-estados.ts`), e não num projeto próprio.
- **Sem cobertura:** a 2ª visita com os dados depois do banco em 3 s (medida pelo líder técnico) · conexão recusada, só na
  unidade · últimos eventos no WebKit · a borboleta pequena e o botão da 404 não foram vistos vermelhos · leitor de tela real.

## guardiao-visual

Tarefa 3.5, 22/12/2026. **23 diferenças: 13 a decidir, 2 resolvidas, 7 já aprovadas, 1 correção
obrigatória, 0 defeito.**

- **Método:** build refeito com o banco falso, depois da última correção de CSS; servidores 3003 (R2 ligada), 3000 e 3001 (R2
  desligada). Chromium, movimento reduzido, fontes carregadas. O protótipo em 390 e 1280 px é o print do repositório; em 768 e
  1024 px, o `Portal-LIACUP.html`, sem rede e sem gravar print. Os "antes" de `/eventos` são os prints arquivados.
- **Comparado:** a inicial inteira em 4 larguras e 12 estados do banco; em `/eventos`, só as abas e o cartão com inscrição, em 390
  e 1280 px. 20 PNG em `prints/`, 3,4 MB, todos olhados.
- **Passagem 3, sobre o código final (D3b):** build refeito e os 20 prints refeitos. Novos, `ultimos-eventos-*`; mudaram
  `agenda-*`, só no rótulo do primeiro caso, e `lado-a-lado-inicio-*`, agora com três eventos e três notícias. Os outros 14 saíram
  iguais, byte a byte.
- **R2 desligada:** 0 pixels diferentes nos 4 pares (5.334.820 comparados), e os 4 sha256 iguais aos da tarefa 1.1.

**A decidir (aval do Gabriel):**

1. **Resolvida.** Sem evento, o ponto final ficava solto, "@liacup.unb .". Agora fica colado, e o anel de foco envolve o nome e o
   ponto, sem cruzar letra, em 390 e 1280 px; o alvo continua com 44 px.
2. **Cartão de `/eventos` em 1280 · o ícone tira largura do título**: o do exemplo passou de uma para duas linhas, e o ícone fica
   longe do texto, encostado no local. Em 390, nada muda de linha.
3. Etiqueta em 390 · esticada, igual ao protótipo; proposta com a largura do texto (100,6 px). Sou a favor.
4. Linha com inscrição · clicável inteira, com ícone, fundo mais claro no mouse e no foco, e anel creme (Q2 (a)).
5. "Inscrição prévia" no lugar do tipo, só na linha com link; as outras ficam sem etiqueta (Q2 (a)).
6. "Ver agenda completa" · borda creme a 60%, contra 40% no protótipo, pelo contraste; mouse, pressionado e foco novos.
7. Um ou dois eventos em 1280 · centrados na altura do texto ao lado (D3 e gestor).
8. Uma ou duas notícias em 1280 · à esquerda, com as colunas da direita vazias (D4).
9. Notícias em 1024 px · três colunas, onde o protótipo tem duas e deixa a terceira notícia sozinha (D4).
10. Sem nenhum evento, nem futuro nem anterior, sem notícia e indisponível · uma frase no lugar dos cartões, sem par no protótipo (Q3 (a)).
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

**A decidir, da passagem 3 (sem evento futuro, há anteriores; sem par no protótipo):**

21. O bloco "Últimos eventos" · até três anteriores, do mais recente ao mais antigo, sem link, etiqueta nem destaque, com a frase
    acima. O conteúdo já é decisão do Gabriel; falta o aval ao print. O título é provisório, e vai à liga.
22. Até 1024 px · a frase fica entre "Ver agenda completa" e a primeira linha. Em 390, os eventos começam 103 px mais abaixo que
    os futuros, e a frase sobre o próximo encontro vem logo antes da lista dos que já passaram.
23. Em 1280 · com um anterior, o conjunto fica centrado na altura do texto; com dois, passa 36 px dele, e com três, 134 px (três
    futuros passam 56). Com três, sobra roxo vazio embaixo do botão. Não parece quebrado.

- **Sem diferença:** ordem dos blocos, cores, títulos (36 px na agenda; 23 px em 390), data centrada no celular e a linha em três
  colunas a partir de 1024 px. Rolagem horizontal 0 na inicial, em 4 larguras, com 0, 1, 2 e 3 eventos,
  futuros ou anteriores.
- **Últimos eventos, em 4 larguras:** as cores são as das linhas futuras, com os contrastes da seção do `dev-frontend`; o anel do
  @liacup.unb envolve o nome e o ponto, sem cruzar letra nem tocar a primeira linha; alvo de 44 px; a linha não muda no mouse.
- **Limite dos prints:** o conteúdo é de exemplo, e só um evento e uma notícia têm link. Os "antes" de `/eventos` são de 21/12, com a data de um dia antes. A proposta 3 foi simulada no navegador.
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
