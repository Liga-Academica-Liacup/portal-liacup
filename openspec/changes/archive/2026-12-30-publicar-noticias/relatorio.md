# Relatório — publicar-noticias

## especificador

- **Artefatos:** `proposal.md`, `design.md`, `tasks.md` e 5 deltas em `specs/` (`painel-de-noticias`, `escrita-de-conteudo`,
  `leitura-de-noticias-e-eventos`, `entrada-no-painel` e `publicacao-do-site`) · 16 requisitos (6 novos, 10 modificados), 82 cenários · 15 tarefas, mais o
  aval do Gabriel (7.1)
- **Questões em aberto:** Q1 restaurar volta como rascunho · Q2 a confirmação em tela própria · Q3 "Revisar e publicar" no formulário · Q4 a demora do
  site · Q5 as frases sem confirmação e na segunda tentativa · Q6 a busca sem migração, só no título · Q7 o texto da busca no endereço. Recomendação: (a)
  em todas
- **Diferente do pedido do líder técnico, a conferir:**
  - Q3: o aviso "Rascunho salvo." não leva link. Ele poria o identificador no endereço da lista, e o ícone já está na linha;
  - Q4: a expiração vale para toda gravação numa notícia que já existe, e não só para a publicada. Sem confirmação do banco, entra o perfil `max`, para
    uma tentativa com o banco fora não derrubar a lista do site;
  - Q5: a frase do conflito diz "este envio não foi gravado", e não "o que você escreveu agora não foi gravado", que seria falsa se a primeira tentativa
    gravou o mesmo texto. O link para a versão salva passa a abrir em outra aba;
  - Q6: 60 caracteres, e não 100, pelo tamanho do endereço do pedido ao banco;
  - salvar uma arquivada por pedido direto passa a ser recusado: fecha um limite declarado;
  - o `npm run test:banco` também troca senhas no projeto de teste (`tests/banco/recuperar-senha.test.ts`), e as tarefas o deixam "não rodado", como o
    `test:painel`.
- **Incompleto:** a validação do OpenSpec e o Prettier não foram rodados, porque este agente não roda comando. O tamanho do endereço da busca é conta, e
  não medida (2.4). O perfil `max` com o banco fora não foi medido (2.3)

## dev-frontend

### Primeira passagem (3.1 a 3.3, 30/12/2026)

- **A lista:** os ícones por situação, a dica embaixo numa linha reservada, restaurar na linha, os avisos, a busca, o filtro e os estados. **A
  confirmação:** uma tela para as três ações, com o cartão do site. **O formulário:** "Revisar e publicar", as frases da Q5, a versão salva em outra aba e
  o título da aba. Nenhum texto fora do D9 e nenhum token novo. O maior componente que mudou tem 136 linhas.
- **Vermelhos vistos:** a maior parte dos testes foi escrita junto com o código, e o vermelho veio depois, estragando o código de propósito: 42 mudanças,
  todas derrubaram ao menos um teste. Não houve uma para cada teste. Uma primeira ("o digitado some") não mudava a tela, e foi refeita.
- **Contrastes calculados:** ícone sobre a tabela, 6,15:1; com o mouse, 5,20; pressionado, 4,82; sobre o cartão do celular, 6,91; a dica, 9,05; a
  confirmação, 8,38 e 5,53.
- **Comandos:** `npm test` 0, 5079; `npm run build` 0; `npm run verificar` 0. O `test:painel:local` e o `playwright test` ficaram vermelhos em 19 e 1
  casos, todos por testes que ainda descreviam o comportamento anterior: são da 4.1.
- **Voltou para ele com dois ajustes do líder técnico:** `/noticias/nova/abaixo` tinha passado de 404 a desvio, fora da lista do D11, e as rotas da
  confirmação viraram três pastas fixas; e a vitrine interna, com o lugar da dica e os ícones novos.
- **Não medido:** leitor de tela de verdade e toque em aparelho real.

### Segunda passagem, os dois ajustes (30/12/2026)

- As rotas da confirmação são três pastas fixas, com a guarda na primeira instrução de cada uma. Um passo desconhecido não é rota: 404 com e sem sessão,
  no endereço do painel e na prévia. `/noticias/nova/abaixo` voltou a 404, medido no site compilado.
- A vitrine interna mostra os quatro ícones, com uma legenda que não está no D9: "Publicar, tirar do ar, arquivar e restaurar, da lista do painel".
- **Vermelhos vistos:** 12 mudanças de propósito, todas reprovaram: a rota aberta de volta; em cada uma das três, o título sem guarda, a leitura antes da
  guarda e o passo trocado; a lista fechada aberta; e uma rota a menos.
- **Comandos:** `npm test` 0, 5088; `npm run build` 0; `npm run verificar` 0.

### Terceira passagem, os dois desvios do `guardiao-visual` (30/12/2026, autorizada na Q8 (a))

- **Confirmação até 480 px:** "Cancelar" em cima e o da ação embaixo, na largura toda, sem mexer na ordem do código (Q9 (a)). Medida em 320, 360, 390, 430
  e 480 px, com e sem o aviso da falha: 311 × 44 px em 390. De 481 px em diante, como antes. Rolagem lateral 0.
- **"Com link" numa linha só:** 36 casos (6 listas em 6 larguras, de 769 a 1280 px), e a tabela não passa da largura. Sem a regra, quebra em 27 dos 36.
- **Vermelhos vistos antes da correção:** 2, um para cada desvio. Eles leem o CSS; a posição e a largura são as medidas acima.
- **Comandos:** `npm test` 0, 5090; `npm run verificar` 0; `npm run test:painel:local` 0, 213. **Não medido:** o WebKit.

## dev-dados

### Primeira passagem (1.2 e 2.1 a 2.4, 30/12/2026)

- **Permissão:** a diretoria publica no banco local. Nenhuma migração.
- **O que fez:** o link sem domínio recusado ao gravar e ao ler; as quatro ações, com a situação de partida e a versão no mesmo comando (das 12
  combinações, 5 valem e 7 dão conflito); "Revisar e publicar"; as duas expirações; a busca e o filtro no banco.
- **Vermelhos vistos, com quantos casos caíram:** a regra antiga do link, 26; sem a situação, 8; sem a versão, 5; restaurar mantendo publicada, 1; o par
  antigo aceitando notícias, 1; salvar a arquivada, 1; sem a guarda, 25; a guarda depois da origem, 5; sem a origem, 4; sem a forma, 24; aviso ou destino
  vindo do pedido, 4 e 4; `publicado` lido do pedido, 3; a mensagem do banco no registro, 33; ao editar, sem resposta dito como não gravado, 4; sem
  etiqueta, 5; sem a segunda expiração, 1; a segunda aos 4 s, 2; gravar sem avisar o site, 14; sem confirmação expirando na hora, 9; a busca sem escape,
  17; só entre as 100, 39; sem juntar o acento, 2; sem a marca separada, 8; a falha dita como nada encontrado, 1; situação fora da lista, 9.
- **Medido num site compilado, com o banco local e a R2 ligada:** a primeira visita depois da mudança viu a nova em 25 de 25 ao publicar e 25 de 25 ao
  tirar do ar, também na lista por categoria; a ação levou 22 ms na mediana; a leitura antiga em curso virou aos 6,3 s, em 2 repetições válidas de 3; com
  o banco fora e sem confirmação, a guardada continuou em 24 visitas, por 36 s; com o banco caído logo depois de confirmar, "indisponível", até acabar a
  pausa de 30 s, mesmo com o banco de volta.
- **A busca:** o título gravado com o acento junto, separado, em maiúsculas e sem acento foi achado com 9 jeitos de digitar. 60 vogais deram 4.884
  caracteres de endereço, sem erro. **Limite:** só as letras acentuadas do português; "n" não acha "ñ".
- **Comandos:** `npm run test:banco:local` 0, 776; `npm test` 1, 4995 de 4996: a falha é o teste dos textos do painel, das telas que vêm depois.
- **Achado dele:** uma notícia tirada do ar podia reaparecer em uma visita (3 de 3), se ninguém visitasse aquela lista e, mais de 6 s depois, outra
  mudança ficasse sem confirmação. O perfil `max` escreve por cima da expiração, na mesma etiqueta. Voltou para ele com o conserto: duas etiquetas.

### Segunda passagem, o conserto da 2.3 (30/12/2026)

- **Decisão do líder técnico, dentro do D5:** cada resposta guardada leva duas etiquetas, uma só para expirar e outra só para o perfil `max`. E, sem
  confirmação do banco, o `max` se repete 6 segundos depois.
- **Medido no site compilado:** no roteiro que dava 3 de 3, a notícia tirada do ar não apareceu em nenhuma das 3 repetições; com o banco fora, a
  guardada continuou em 24 visitas, por 36 s; com o banco gravando 2 s depois de o portal desistir, o site virou aos 6,7 s, em 3 de 3; a primeira visita
  depois de publicar e de tirar do ar, 25 de 25 e 25 de 25.
- **Vermelhos vistos:** uma etiqueta só, 1; sem a repetição, 10; a segunda etiqueta fora da resposta guardada, 3; sem confirmação expirando na hora, 3;
  os eventos com a regra antiga do link, 4.
- **Limite que sobra, não medido:** se o banco gravar mais de 6 s depois de o portal desistir, a versão antiga pode ficar por 5 minutos ou mais.
- **Comandos:** `npm test` 1, 5002 de 5003, com o mesmo teste das telas que vêm depois; lint e formato, 0.

## guardiao-visual

### Primeira passagem (4.2, 30/12/2026)

**Veredito:** as telas seguem o protótipo e o que o Portão 1 aprovou, com 2 desvios a corrigir e 4 dúvidas para o Gabriel. Duas telas com par (lista e
confirmação) e outras 12 sem par, em 390 e 1280; rolagem lateral 0 nos 28 prints.

**Desvios a corrigir:**

1. **Confirmação, 390 px:** no protótipo, os botões ficam um embaixo do outro, na largura toda (350 × 44), com o da ação em cima; agora, lado a lado, à
   direita. O print arquivado do protótipo escondia isso, porque um aviso cobre os botões.
2. **Lista com busca, 1280 px:** "Com link" quebra em duas linhas quando todas as notícias mostradas têm link (coluna de 70 px, contra 113 na lista
   inteira).

**Dúvidas, para a lista do Gabriel:**

3. **Lista, 390 px:** "Nova notícia" acima da busca, e no protótipo abaixo; a primeira notícia começa em 386 px, contra 224.
4. **Cartão da lista, 390 px:** os ícones à esquerda, com cerca de 52 px vazios embaixo, o lugar da dica; no protótipo, dois textos centrados.
5. **Lista, 1280 px:** o texto no alto da linha, e no protótipo no meio.
6. **Confirmação, 1280 px:** cartão de 430 px à esquerda, e no protótipo uma janela de 460 px no centro.

**Previstas e aprovadas no Portão 1:** a confirmação como página, com o cartão do site dentro; o botão no roxo da marca, e não vermelho; a busca numa linha
própria, com a situação; a linha de 81 px, contra 62; o cartão de 257 px, contra 231; e os ícones no lugar dos textos.

**Sem par, sem defeito visual:** nada encontrado, os quatro formulários, "não vale mais", sem internet e o aviso de publicada. "Não vale mais" mantém o
título "Publicar esta notícia?", como o D9 pede. Os quatro ícones se distinguem no tamanho real; "Tirar do ar" é o mais carregado.

**Prints:** em `prints/`, refeitos com o código de agora, em escala 2, com a conta `diretoria@example.com`. **Não medido:** o WebKit, outras larguras,
toque em aparelho real, a prévia, a lista vazia, a lista com mais de cem e a tela de falha do banco.

### Segunda passagem, só a confirmação e a lista (30/12/2026)

**Veredito:** os dois desvios corrigidos. Os botões da confirmação em 390 px, empilhados, 310,8 × 44 px, "Cancelar" em cima; "Com link" numa linha só em
1280 px. **Um efeito pequeno do segundo conserto:** "Diretoria Científica" passou a quebrar em duas linhas na lista inteira em 1280 px, porque a coluna
"Fonte" foi de 135,4 para 133,8 px. A altura da linha não muda. Fica assim, e vai à lista do Gabriel com as outras diferenças.

Contra a primeira passagem, pixel a pixel: a confirmação em 1280 e a lista em 390, 0; a confirmação em 390, só os botões e a borda embaixo deles; a lista em
1280, só as colunas "Fonte" e "Link". Rolagem lateral 0. **Não medido:** outras larguras, o WebKit e o leitor de tela.

## qa-acessibilidade

### A base e a herança dos testes (1.3, 30/12/2026)

| Comando, no `7ab6ffd` | Código | Contadores | Referência |
| --- | --- | --- | --- |
| `npm test -- --maxWorkers=6` | 0 | 4802 | 4802 |
| `npx playwright test` | 0 | 969 e 28 pulados | 969 e 28 |
| `npm run test:painel:local` | 0 | 161 | 161 |
| `npm run test:banco:local` | 0 | 700 | 700 |
| `openspec validate --all --strict` | 0 | 22, com esta change | 21 |

- **A edição terminada como imagem:** exige 404 nas 8 aberturas no endereço do painel, e lê se o pedido do link agiu: pela resposta e pela contagem das
  tentativas. Na prévia, a mesma leitura o acha agindo 4 vezes, e serve de testemunha. A ação enviada por formulário puro a uma página que não existe
  recebe 409 do Next, e não 404: o teste exige esse código ali.
- O `for` de um caso só foi desfeito, com o mesmo nome de caso. O cabeçalho do `apoio.ts` diz o que a trava dos e-mails cobre.
- **Vermelhos vistos:** a edição que existe, aberta no lugar da que não existe (8 falhas; o teste antigo passava); o pedido do link enviado à tela que o
  conhece (8 falhas; o antigo passava); e "Sair" enviado ao início, que o conhece (0 de 2 sessões abertas).
- **Depois:** `npm run verificar` 0; `npm run test:painel:local` 161, com os mesmos nomes; `npm test` 4802.
- **Não medido:** o ramo desse teste para o projeto de teste, que não roda nesta change.

### O caminho inteiro e as medidas (4.1 e 4.2, 30/12/2026)

| Comando | Código | Agora | Base |
| --- | --- | --- | --- |
| `npm run verificar` | 0 | | |
| `npm test -- --maxWorkers=6` | 0 | 5088 | 4802 |
| `npx playwright test --trace off` | 0 | 969 e 28 pulados | 969 e 28 pulados |
| `npm run test:painel:local` | 0 | 213, em 4,9 min | 161 |

**Nomes contra a base:** no e2e, os 997 iguais. No painel, 54 novos e 2 renomeados. Nos unitários, 27 nomes sumiram e 313 entraram: pelos nomes, os 27
foram renomeados ou substituídos (14 do arquivar e restaurar, de onze para dez coleções, porque as notícias têm caso próprio; 5 da lista; 3 de endereço
sem domínio; 2 do formulário; 1 da dica; 1 do título da aba; 1 dos textos).

**Cada valor esperado mudado** (D11):

| Teste | De | Para | Spec |
| --- | --- | --- | --- |
| `painel-desligado.spec` | 6 ações | 10 | escrita-de-conteudo |
| `pedidos-das-noticias`, ações que gravam | 2 | 6 | escrita-de-conteudo |
| idem, pedidos recusados | 24 chamadas | 48 + 24 | escrita-de-conteudo |
| idem, acima de 1 MB | 4 | 8 + 4 | escrita-de-conteudo |
| idem, salvar arquivada por pedido direto | grava | `conflito` | painel-de-noticias |
| `servico-fora`, editar sem resposta | a frase de antes | a da Q5 | painel-de-noticias |
| `noticias`, "versão salva" | mesma aba | outra aba | painel-de-noticias |
| `noticias`, Tab depois de "Salvar" | "Cancelar" | "Revisar e publicar", depois "Cancelar" | painel-de-noticias |
| Lista, ícones por linha | 1 | 2 ou 3 | painel-de-noticias |
| Lista, a dica | à esquerda, 27 medidas | embaixo, 72 | painel-de-noticias |
| Lista, cores e estados | 6 e 27 | 80 e 36 | painel-de-noticias |
| Menu aberto | 8 estados | 24 | painel-de-noticias |
| Endereços por lado | | mais `/publicar`, `/tirar-do-ar` e `/arquivar` | D11 |

**Vermelhos vistos**, estragando só a cópia do site, todos de volta ao verde. Os quatro da 4.1: sem a expiração, 8 de 8 caminhos; sem a situação de
partida, 2; sem a conferência de `Origin`, 4; com a frase antiga, 8. O da 4.2: com a dica ao lado, "cobre o vizinho" em 360 px. E mais: HTML não
escapado, `Referrer-Policy` aberta, destino frouxo, versão ignorada, malformado sem conferência, `https://` sem domínio, cor do ícone (2,61:1), botões
que causam rolagem, título da aba, Enter como "Revisar", aviso com chave fixa, sinais da busca sem escape, sem filtro, "Tentar de novo" sem a busca, e
"Sair" que não sai. A ação numa tela que não a conhece tem duas barreiras independentes: só fica vermelha com as duas retiradas.

**Medidas, nas nove janelas do Chromium: 0 falhas; menor alvo, 44 px.**

| Tela | Estados | Regras do axe | Alvos | Focos |
| --- | --- | --- | --- | --- |
| Lista | 36 | 875 | 255 | 27 |
| Lista com cem (390 e 1280) | 2 | 58 | 613 | 0 |
| Confirmações | 54 + 36 | 1098 + 732 | 180 + 138 | 28 + 20 |
| Notícia nova | 18 | 438 | 186 | 103 |
| Edição, conflito e arquivada | 18 | 420 | 123 | 13 |
| Edição da publicada | 9 | 219 | 84 | 9 |
| Edição sem confirmação | 9 | 219 | 102 | 11 |
| Menu aberto | 24 | 640 | 432 | 40 |

- **A dica:** 72 medidas contra 2856 textos e 888 controles, 0 cobertos. **Contraste do ícone:** repouso e foco, 6,15:1 na tabela e 6,91 no cartão; com o
  ponteiro, 5,17; pressionado, 4,77. Dica, 9,05.
- **A publicação:** 8 caminhos (Chromium e WebKit, com e sem JavaScript, painel e prévia), cada um com 27 visitas ao site.
- **Pedidos diretos, com o banco conferido:** recusados, 72 chamadas e 0 gravaram; malformado ou versão antiga, 96 e 0; fora da situação, 14 e 0; numa
  tela que não conhece a ação, 40 no endereço do painel e 0 mudaram, e na prévia 24 recusadas, e as 8 com sessão e origem certas agiram; destino
  inventado, 30 e 0 desviaram; pelo endereço do site, 3200 e 0 com efeito.
- **A busca:** achou a notícia fora das cem; 24 buscas com sinais e acentos, 0 erros; 4 textos perigosos, 0 rodaram; 2 pedidos para fora, 0 com `Referer`.
- **Pixels, 0 diferentes, com base indireta:** as públicas com conteúdo, 30 de 30 iguais à `publicos-sha256.txt` da `painel-em-subdominio`; a entrada, a
  recuperação, a 404 e as públicas sem banco, 51 de 51 iguais aos prints de 29/12/2026, que a `painel-de-noticias` registrou como iguais. Não houve foto
  do próprio `7ab6ffd`: a barreira recusou o comando que extrairia aquela árvore, e isso não se contornou.
- **A fonte mudou fora do repositório:** num build sem cache, dois arquivos do `next/font/google` vieram diferentes, e 0 de 54 prints bateram. Com os
  arquivos de antes, os 51 ficaram iguais. Um build limpo, como o do CI ou o da Vercel, pode trazer a fonte nova, sem relação com esta change.
- **Observação, sem correção:** só na prévia, depois de "Restaurar", o foco vai ao começo da página, porque o botão some. No endereço do painel a página
  abre de novo.

**Só no banco local, 27 novos:** `acoes-da-situacao` 8, `pedidos-das-noticias` 3, `servico-fora` 5, `telas-das-noticias` 1, `busca-das-noticias` 1,
`publicacao` 5 e `a-publicacao-no-webkit` 4.

**Não medido:** projeto de teste e produção; o WebKit nas medidas das nove janelas; a segunda expiração, a dos 6 s, no navegador; leitor de tela de verdade
e aparelho físico; o tempo da suíte no CI.

## revisor

### Primeira passagem (30/12/2026)

**Veredito: aprovado, com 3 notas. Nenhuma correção obrigatória.** Os 108 arquivos, os cinco deltas (82 cenários), D1 a D11 e os valores esperados. Nenhum
teste pulado, afrouxado ou apagado.

1. **Nota**, `docs/PADROES-DE-CODIGO.md:3`: a data do cabeçalho. **Corrigida.**
2. **Nota**, `dados.ts:233`: a lista do painel diz "Com link" para um `https://` sem domínio gravado por fora do portal, e o site não mostra link. **Destino:**
   `imagem-das-noticias`.
3. **Nota**, `resposta-guardada.ts:117-122`: se a segunda expiração falha, a linha fixa não sai no registro. **Destino:** `imagem-das-noticias`.

### Segunda passagem, depois das correções dos documentos (30/12/2026)

**Veredito: aprovado com ressalva. Nenhuma correção obrigatória.** Três notas novas:

1. **Nota:** este relatório ainda não trazia as passagens do `revisor` e do guardião, e os documentos já as citavam. **Resolvida** com este registro, feito depois
   da segunda passagem para ninguém ler o relatório anterior.
2. **Nota**, `endereco-seguro.ts:5`: `https://...` passa, porque os pontos bastam. **Destino:** `imagem-das-noticias`.
3. **Nota**, `tests/painel/vigiar-enderecos.ts:4`: o cabeçalho não diz que `caminho-da-publicacao.ts` também o usa. **Destino:** `imagem-das-noticias`.

**Não verificado** nas duas: a execução de qualquer comando; o navegador, a Vercel e o projeto de teste.

## guardiao-appsec

O guardião não escreve: o líder técnico registra o relatório em uma tela por passagem, com a lista
de achados inteira; a saída de comando e o aceite do Gabriel vão literais.

### Primeira passagem, checklist inteiro (30/12/2026)

**Veredito: APROVADO COM RESSALVAS.** Bloqueante 0 · alta 0 · média 0 · baixa 1 · informativa 2.

1. **AS-16, com AS-06, baixa, provável** · `dados.ts:211`, `DADOS-PESSOAIS.md` §1.2, `SEGURANCA.md` §3. O texto da busca vai também ao registro do Supabase, e os
   documentos citavam só o histórico e a hospedagem, sem prazo. **Corrigido nos documentos:** os três lugares, quem lê, os prazos da documentação de cada
   serviço e o que não foi conferido. O que sobra é risco a aceitar pelo Gabriel.
2. **AS-03, com AS-11, informativa** · `contrato-de-escrita.ts:103`. O contrato das notícias ainda aceita `publicado` em `criar` e `alterarComVersao`; nenhuma ação
   o alcança hoje. **Destino:** `imagem-das-noticias`.
3. **AS-02, prova, informativa** · `publicacao.sozinho.painel.ts:55-60` e `caminho-da-publicacao.ts:82-93`. "O site não a mostra" passaria com a lista do site
   indisponível. **Destino:** `imagem-das-noticias`.

**Pedidos de comando, P1 a P5,** rodados pelo líder técnico em 30/12/2026, sobre este relatório, com `-c -a --untracked` e os padrões `sb_secret_`, `eyJ`, `sbp_`,
`github_pat_` e o do link compartilhável: os cinco com a saída vazia, sem nenhuma contagem.

### Segunda passagem, checklist inteiro, depois das correções dos documentos (30/12/2026)

**Veredito: APROVADO COM RESSALVAS.** Bloqueante 0 · alta 0 · média 0 · baixa 1 · informativa 2. Nenhuma correção obrigatória para o Portão 2 local.

| Código | Estado |
| --- | --- |
| AS-02, AS-03, AS-05, AS-06, AS-10 e AS-11 | Sem achado que exija correção, ditos um a um: a leitura pública e a do painel separadas; do pedido só saem o identificador, a versão, os seis campos e o destino fechado; destino e aviso de listas fechadas; o registro só com coleção e motivo; o papel conferido no banco; e guarda, origem, forma e banco nas seis ações |
| AS-16 | Achado A1 |
| AS-01, AS-04, AS-07, AS-12 e AS-17 | Sem achado, fora o A3 |
| AS-08, AS-09, AS-13 e AS-14 | Não se aplicam |
| AS-15 | Sem mudança no código; na Vercel, não verificado |

- **A1 · AS-16 · baixa · confirmado** (o texto vai no endereço; o que cada registro guarda é provável) · `endereco-da-busca.ts`, `dados.ts`, `SEGURANCA.md` §3 e
  `DADOS-PESSOAIS.md` §1.2. Alguém busca o nome de uma pessoa apesar do aviso, e o nome fica no histórico e, talvez, nos dois registros. **Não é obrigatória para o
  Portão 2 local.** A decisão escrita do Gabriel é obrigatória antes da `main`: aceito, vira linha na §6, com prazo; recusado, o texto deixa de aparecer no
  endereço. A trava está na §3 e no PLANO.
- **A2 · AS-11 · informativa · confirmado** · migração `0018`, `SEGURANCA.md` §3 e a spec `painel-de-noticias`. Quem já é da diretoria e fala direto com o banco, sem o
  portal, não passa pela situação de partida, pela versão nem pela confirmação. Não ganha poder novo. **Destino:** `imagem-das-noticias`, que acerta o texto da
  §3 e da spec.
- **A3 · AS-04 · informativa · confirmado** · `endereco-seguro.ts:5`. O endereço `https://conhecido@outro.example/` é aceito, e leva ao outro. Já era aceito antes.
  **Destino:** `imagem-das-noticias`.

**Não verificado:** a execução das suítes; 29 dos 34 PNG, que a busca de segredo de antes do commit cobre; a Vercel; e o que os registros da Vercel e do Supabase
guardam.

**Riscos aceitos nesta change:** nenhum. O A1 espera a decisão do Gabriel.

## Líder técnico — conferência de escopo

Escopo de escrita é instrução, não trava: depois de cada passagem, o `git status` só pode mostrar
arquivos do escopo daquele agente. Escopos esperados — `especificador` `openspec/` ·
`dev-frontend` `src/` · `dev-dados` `src/` e `supabase/` · `guardiao-visual` prints da change ·
`qa-acessibilidade` `tests/` · `revisor` nenhum · `guardiao-appsec` nenhum.

- **Arquivos fora do escopo, por agente:** `especificador`, 30/12/2026 01:15: nenhum, só `openspec/changes/publicar-noticias/`. Índice vazio; `HEAD` e
  branch remota em `7ab6ffd`; 249 commits alcançáveis; `main` remota em `7626cee`; conjunto `21128245` active, 0 dispensas, 4 regras. Tudo igual ao de
  antes. **`qa-acessibilidade`, `dev-dados`, `dev-frontend` (três passagens), `guardiao-visual`, `revisor` e `guardiao-appsec`**, 30/12/2026: nenhum, com as mesmas leituras iguais
  depois de cada passagem, e a conferência do ambiente com código 0

## Líder técnico — a medida da demora do site, antes da proposta

Site mínimo fora do repositório (`out/medida/`, pasta ignorada), com o Next 16.5.3 do projeto, compilado, e um servidor de mentira no lugar do banco.
30/12/2026.

| O que se fez | O que a visita viu |
| --- | --- |
| Mudou, sem etiqueta | a 1ª e a 2ª visitas, a versão antiga |
| Mudou, com `updateTag`, 50 vezes | a 1ª visita, a nova, em 50 de 50 |
| Mudou, com `revalidateTag` e o perfil `max` | a 1ª, a antiga; a 2ª, a nova |
| Banco fora, sem etiqueta | a guardada |
| Banco fora logo depois de `updateTag` | "indisponível"; com o banco de volta, a nova |
| Leitura de 1,5 s começada antes da mudança, só com `updateTag` | a antiga, ainda 3,5 s depois |
| A mesma leitura, com a segunda expiração 3 s depois | a antiga logo depois; a nova, 3,5 s depois. A ação respondeu em 14 ms |

Não medido: a Vercel, com mais de um servidor.

## Líder técnico — conferência final (6.1, 30/12/2026)

De um `npm ci` limpo, um comando de cada vez, na árvore que os dois últimos vereditos leram mais os registros deles (este relatório, a caixa 5.2 e a linha da
`imagem-das-noticias` no PLANO). Nenhum código, teste ou regra mudou depois da segunda passagem do `revisor` e do guardião.

| Comando | Código | Contadores | Base |
| --- | --- | --- | --- |
| `npm ci` e `npm audit` | 0 e 0 | 0 vulnerabilidades | 0 |
| `npm run verificar` | 0 | 1335 arquivos varridos, 0 ocorrência do valor e do nome da chave | não comparado |
| `npm test -- --maxWorkers=6` | 0 | 5090 em 125 arquivos | 4802 |
| `npm run build` | 0 | com o cache que a máquina já tinha | não se aplica |
| `npx playwright test --trace off` | 0 | 969 passaram, 28 pulados | 969 e 28 |
| `npm run test:painel:local` | 0 | 213; contas no fim 0; rastros gravados 0 | 161 |
| `npm run test:banco:local` | 0 | 776 em 18 arquivos; 469 fatos iguais à lista | 700 |
| `npm run banco:rls` | 0 | 469 fatos iguais à lista, no projeto de teste | não comparado |
| `R2_PUBLICADA=true npm run test:desempenho` | 0 | 100 nas três notas, nas três páginas | não comparado |
| `npm run prints:site`, sem e com a R2 | 0 e 0 | 12 e 16 prints | não comparado |
| `npx --no-install openspec validate --all --strict` | 0 | 22 de 22 | não comparado |
| `npm run test:painel` e `npm run test:banco` | **não rodado** | o Gabriel ainda não leu, no projeto de teste, se o aviso de senha trocada está desligado | |

Lido no código antes de rodar: `banco:rls`, `test:desempenho` e `prints:site` não criam conta nem trocam senha no projeto de teste.
O diff contra o `7626cee` em `.github`, `package.json`, `package-lock.json`, `supabase/migrations` e `tests/e2e/retrato-da-r1` está vazio.
A fonte nova do Google não foi exercitada aqui: o build usou o cache da máquina, e o CI pode baixar a nova (obrigação do PR do grupo, no PLANO).

## Portão 1 · aprovação do gestor e decisão de cada Qn, literais (30/12/2026 01:17, na ponte)

O texto das sete perguntas, com as opções, está na `proposal.md`.

> **Portão 1 aprovado pelo gestor, com as 15 tarefas e os ajustes abaixo.** Li a proposta, o design, as tarefas, os cinco deltas e a medida da demora no `relatorio.md`. HEAD `7ab6ffd`, só a pasta da change fora do Git. Pode começar pela 1.1.
>
> **Decisões do gestor**
>
> - **Q1 (a).** Restaurar volta sempre como rascunho, e arquivar tira a marca de publicada.
> - **Q2 (a).** Confirmação em tela própria. Muda a forma do protótipo: siga, e o Gabriel confere nos prints.
> - **Q3 (a).** "Revisar e publicar" no rascunho; o Enter só salva.
> - **Q4 (a).** A versão nova na visita seguinte, com a segunda busca 6 segundos depois. Aceito o "não conseguimos carregar" se o banco cair logo depois de uma mudança: é pior deixar no ar o que alguém tirou. A tela não promete prazo.
> - **Q5 (a).** As duas frases e a versão salva em outra aba. Substitui a metade da edição da minha Q10 (a) anterior.
> - **Q6 (a).** Só no título, sem migração, até 60 caracteres.
> - **Q7 (a).** No endereço, com o aviso. É limite declarado, e **não** risco aceito: siga com ela, que se desfaz, e ela vai na lista do Gabriel, para ele conferir. Se o `guardiao-appsec` a classificar como risco a aceitar, a decisão é dele, e nada vai à `main` sem ela.
>
> **Ajustes, sem tarefa nova**
>
> 1. **O aviso de publicar e a R2.** "Confira no site" só é verdade com a página de Notícias no ar. Registre na `aceite-da-r3`, no PLANO: a R2 ligada antes do painel, ou junto. (5.1)
> 2. **As 50 do site.** Quem publica uma notícia mais antiga que as 50 no ar lê que ela foi publicada e não a acha. O limite fica na §3, como você propôs, e também no README que a diretoria lê, em uma frase simples. (5.1)
> 3. **Acento em duas formas.** Texto colado de alguns aparelhos traz a letra e o acento separados. Normalize o texto da busca, e prove o caso na 2.4 com o título gravado das duas formas. Se achar o título gravado assim pedir mais que isso, declare o limite.
> 4. **Sem prova do perfil `max` com o banco fora, ou se faltar a permissão de publicar:** pare e traga a mim, como está escrito.
>
> **O projeto de teste**
>
> - **Certo não rodar o `test:banco` nem o `test:painel` ali** até a leitura do Gabriel, que já foi pedida a ele. A execução anterior do `test:banco` fica registrada como foi: feita antes de se notar a troca de senhas.
> - Antes da 6.1, confirme pelo código que `banco:rls`, `test:desempenho` e `prints:site` não criam conta nem trocam senha ali. O que trocar entra na mesma regra.
> - Se a leitura vier antes da 6.1, com o aviso desligado, os dois comandos voltam à conferência final.
>
> **A pasta `out/medida/`**
>
> Certo não contornar a recusa. Fica como está, e a remoção vai na lista final do Gabriel, com o caminho e o que há dentro.
>
> **Daqui em diante**
>
> Siga até o Portão 2 local sem esperar o Gabriel. As paradas são as de sempre: 3ª rodada de um agente, BLOQUEADO, achado médio ou alto, permissão faltando, ou trabalho que não caiba nas 15 tarefas (aí sai a busca com o filtro, como você propôs). Ressalva ou nota sem correção obrigatória da última passagem se registra com destino. Os pedidos ao Gabriel vão a ele só por mim, numa lista única no fim da change: ponha-os na entrega, e não na sua thread. O que ele responder à `painel-de-noticias` chega a você pela ponte.

## Q8 e Q9 · as perguntas e a decisão do gestor, literais (30/12/2026, na ponte)

**Q8. A terceira passagem do `dev-frontend`.** (a) Autorizar para os dois ajustes do `guardiao-visual` e, na mesma autorização, para as correções que o
`revisor` e o `guardiao-appsec` pedirem na primeira passagem deles. (b) Autorizar só os dois ajustes; cada correção seguinte volta à ponte. Recomendada: (a).

**Q9. A ordem dos botões da confirmação no celular, já empilhados e na largura toda.** (a) "Cancelar" em cima e o da ação embaixo, a mesma ordem do teclado
e do leitor de tela. (b) O da ação em cima, como no protótipo, só trocando a ordem visual. Recomendada: (a).

> # Para o líder técnico
>
> Li a entrega das 04:50 e abri a confirmação em 390, a lista em 1280, a busca e o formulário do rascunho em 390 e a folha dos ícones. Os dois desvios do `guardiao-visual` procedem. O que gravei às 01:17 continua valendo.
>
> ## Decisões do gestor
>
> - **Q8 (a), com limite.** Autorizo o `dev-frontend` para os dois ajustes e, depois, para **uma** passagem com as correções da primeira passagem do `revisor` e do `guardiao-appsec`, juntas. Se depois disso ainda houver correção obrigatória para ele, pare e traga a mim. BLOQUEADO, achado médio ou alto e terceira rodada do `revisor` ou do guardião continuam parando.
> - **Q9 (a).** No celular, empilhados e na largura toda, "Cancelar" em cima e o da ação embaixo, na ordem do teclado. É diferença do protótipo, e no formulário o "Cancelar" fica por último: vai à lista do Gabriel, com o print.
> - Depois dos dois ajustes, o `guardiao-visual` faz a segunda passagem só na confirmação e na lista, em 390 e 1280, e os prints delas saem de novo.
>
> ## Os desvios
>
> - **RP-12 com o vermelho visto depois**, por 54 estragos de propósito, todos reprovados: aceito nesta change, porque a prova existe. Fica declarado no `relatorio.md`, e a regra não muda.
> - **A fonte do Google mudou:** registre no PLANO, nas obrigações do PR do grupo. Se o retrato da R1 ficar vermelho ali, ninguém atualiza a imagem esperada nem afrouxa a comparação: prove a causa, com o mesmo commit da `main` num build sem cache, e traga a mim. Guardar os arquivos da fonte no repositório seria a saída de fundo. É uma candidata a change própria: registre assim, sem fazer agora.
> - **A comparação das páginas públicas** contra os prints registrados: aceita, com a origem dita na entrega. Se a fonte nova entrar no build da conferência final, a diferença se explica por ela só com a prova acima.
>
> Siga até o Portão 2 local. Se o aviso direto falhar de novo, o coordenador repassa, como desta vez.

## Portão 2 local: aprovação do gestor, literal (30/12/2026 05:50)

> # 1. Portão 2 local da `publicar-noticias`: APROVADO pelo gestor
>
> Sha aprovado: `dd4730462a150bd77c6643c0eaed9feaf1d33474`. A `imagem-das-noticias` parte dele, na mesma branch.
>
> **O que eu conferi:** HEAD igual ao remoto da branch, árvore limpa, um commit sobre `7ab6ffd`; `main` remota em `7626cee`; `.github`, `package.json`, `package-lock.json`, `supabase/migrations`, `.claude` e o retrato da R1 sem diferença desde a `main`; `tokens.css` sem mudança; busca do link da Vercel com código 1; no `tasks.md` só a 7.1 aberta; vereditos do `revisor` e do `guardiao-appsec`; os destinos no PLANO; as quatro ações da situação, com a guarda na primeira instrução; e os prints da confirmação e da lista.
>
> **O que eu não conferi:** não rodei suíte nenhuma, os contadores são os seus. Não reli o conjunto de regras `21128245` nesta rodada. CI, prévia da Vercel, `test:painel` e `test:banco` no projeto de teste continuam sem rodar.
>
> **Isto não é aval nem aceite do Gabriel.** O que é dele segue agora, numa lista única:
>
> 1. Risco do texto da busca no endereço. **Recomendação do gestor: (a)**, aceitar com o aviso na tela e rever na `aceite-da-r3`, antes da primeira conta em produção. Não há aceite até ele escrever. Até lá, nenhuma linha de risco aceito na §6 do `SEGURANCA.md`. Se ele recusar, a correção entra antes do PR.
> 2. Aval das telas, dos textos e dos quatro ícones (7.1).
> 3. Da `painel-de-noticias`: aval das telas e leitura do "Password changed" no Supabase de teste.
> 4. A pasta `out/medida`, que ele apaga quando quiser.
>
> Os itens 1, 2 e 3 seguram a `main`. Nenhum segura a proposta nem a implementação da próxima change. Quando ele responder, transcrevo literal aqui.

## A resposta do Gabriel, pendente de confirmação (30/12/2026 11:33), como o gestor a gravou na ponte às 11:38

**Não é aval nem aceite de risco até ele confirmar.** A troca dos dois ícones se faz na `imagem-das-noticias`.

> ## 1. A resposta do Gabriel, literal (30/12/2026, 11:33)
>
> > Vi os prints na ponte e conferi o Supabase. No geral, eu aprovaria tudo, com um ajuste opcional nos ícones.
> >
> > 1. Busca no endereço: aceitaria até a `aceite-da-r3`. O painel só abre para a diretoria logada. O histórico fica no computador de quem buscou, e os registros duram pouco. A tela já avisa embaixo do campo para não escrever nome de pessoa. Quando ele for rever, a correção é simples: tirar o termo do endereço.
> > 2. Publicar e arquivar: as telas estão boas. A confirmação ficou melhor que a do protótipo, porque mostra o cartão exatamente como vai aparecer no site, e os textos estão claros. Nos ícones, eu mudaria dois:
> >
> > - Publicar usa a seta de upload. Na próxima etapa vai entrar o envio de foto, que normalmente usa esse mesmo desenho. Aí a pessoa pode confundir publicar com enviar foto.
> > - Tirar do ar usa um sinal de rádio riscado, que é o menos óbvio dos quatro.
> >
> > A sugestão é um globo para publicar ("aparece para o mundo") e o mesmo globo riscado para tirar do ar. Fica um par fácil de entender. Arquivar (caixa) e restaurar (seta voltando) estão ótimos. Se você gostou como está, aprovar assim também não tem problema: cada ícone tem nome e dica.
> >
> > 3. Lista, notícia nova e edição: mantenho o que te disse ontem: aprovaria.
> > 4. "Password changed": está desligado. Acabei de olhar no Supabase de teste, sem mexer em nada. Todos os avisos de segurança por e-mail estão desligados lá.
> >
> > Os três limites:
> >
> > - 6 segundos, ou 5 minutos com falha: tranquilo para um site de liga.
> > - Só as 50 notícias mais novas: suficiente por bastante tempo. Se um dia passar disso, uma paginação resolve.
> > - O painel não mostra quem fez cada mudança: com uma diretoria pequena, aceitável agora. O banco já guarda quem criou cada notícia, então dá para mostrar isso depois sem perder nada.
>
> ## 2. O que isto vale hoje: PENDENTE DE CONFIRMAÇÃO
>
> O texto diz "aprovaria" e "aceitaria" e parece escrito como recomendação para ele. O coordenador perguntou no chat se é a aprovação final. Até ele confirmar:
>
> | Item | Estado |
> | --- | --- |
> | Risco do texto da busca no endereço | **Não aceito.** Nenhuma linha na §6 do `SEGURANCA.md` |
> | Telas, textos e ícones da `publicar-noticias` (7.1) | Pendente de confirmação |
> | Telas da `painel-de-noticias` | Pendente de confirmação |
> | "Password changed" | Leitura informada: desligado, em 30/12/2026. Confirma-se junto. `test:painel` e `test:banco` no projeto de teste seguem no lugar deles, a 7.2 |
>
> Pode transcrever a resposta literal nos relatórios das duas changes, com a palavra "pendente de confirmação". O `SEGURANCA.md` §7 e o `REFERENCIA-VISUAL.md` §7 esperam. Tudo isto segura só a `main`.

## A resposta do Gabriel, literal (30/12/2026 16:16)

Substitui a de cima, que estava pendente de confirmação. A mensagem inteira está em `openspec/changes/archive/2026-12-30-imagem-das-noticias/relatorio.md`, "A resposta do Gabriel, literal". O que é desta change:

> 3. Aprovo o globo e o globo riscado.
> 5. Aprovo as telas da lista, da notícia nova, de publicar e de arquivar.
> 6. Aceito que o texto da busca fique no endereço da página, como em qualquer site, até a aceite-da-r3. Tirem da tela o aviso "Não escreva nome de pessoa".
> 7. Concordo com o limite dos 6 segundos (5 minutos com falha) e com o painel não mostrar quem fez cada mudança. O das 50 notícias depende de um teste: meçam o carregamento da página de notícias com 50 notícias com foto, no celular com internet lenta. Se ficar pesado, coloquem as fotos carregando só ao rolar e um botão "Mostrar mais". Se ficar bom, mantém como está.
> 8. Confirmado: o "Password changed" está desligado no Supabase de teste.
