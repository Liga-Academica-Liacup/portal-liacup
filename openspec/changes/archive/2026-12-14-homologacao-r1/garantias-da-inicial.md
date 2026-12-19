# Garantias do `tests/e2e/pagina-inicial.spec.ts` · homologacao-r1

Escrito pelo `qa-acessibilidade` na tarefa 2.1, **antes** de qualquer mudança no spec (D2, item 1),
sobre o arquivo de 1.802 linhas do commit `67da3bf`. Uma linha por garantia: cada `expect` e cada
condição que empurra para uma lista de falhas (ou lança erro) e assim reprova o teste. O `expect`
final que só cobra a lista vazia (`expect(falhas).toEqual([])`) é o mecanismo, e não uma garantia a
mais: aparece no cabeçalho do teste. Um `expect` dentro de laço conta uma vez, com os casos do laço
na descrição. "Linha" é a do arquivo antes; "onde está agora", preenchida na 2.2 (D2, item 6), é o teste e a
linha no arquivo depois do enxugamento (1.633 linhas).

**Requisitos de `openspec/specs/pagina-inicial/spec.md`:** R1 hero · R2 números abaixo do hero · R3
números num lugar só · R4 faixa no estado das inscrições · R5 botão, selo e link se destacam do
cartão · R6 contrato único do botão · R7 bloco de contato · R8 sem os blocos fora da R1 · R9 ordem e
um título principal · R10 texto do documento · R11 só com o site publicado. Os requisitos permanentes
(RP-04, RP-05, RP-07, campo de 16 px) estão em `docs/PADROES-DE-CODIGO.md`.

## Apoio do próprio spec (vale para todo teste que o usa)

| #   | Linha | Garantia                                                                         | Requisito | Onde está agora |
| --- | ----- | -------------------------------------------------------------------------------- | --------- | --------------- |
| A1  | 63    | `textoDoHero`: o §2.0 do documento tem título, lema e apresentação; senão lança  | R1, R10   | apoio `:63` |
| A2  | 77    | `abrirRaiz`: a raiz mostra um h1 visível                                         | R1        | apoio `:77` |
| A3  | 1064  | `compor`: toda cor medida é lida pelo canvas; senão lança, nomeando a cor        | R4, R5    | apoio `:1002` |
| A4  | 1127  | `superficiesDaFaixa`: a faixa tem o cartão opaco e o círculo; senão lança        | R4, R5    | apoio `:1065` |

## Os testes

**T1 · "a raiz publicada responde 200, sem redirecionamento..." (`:100`)**

| #   | Linha | Garantia                                                    | Requisito | Onde está agora |
| --- | ----- | ----------------------------------------------------------- | --------- | --------------- |
| 1   | 105   | `GET /` sem seguir redirecionamento: 200 e sem `Location`   | R11       | T1 `:105` |
| 2   | 111   | a página aberta fica em `/`                                 | R11       | T1 `:111` |
| 3   | 117   | "Portal em construção" aparece 0 vezes na raiz publicada    | R1, R11   | T1 `:117` |

**T2 · "o hero tem o sobretítulo, o título, o lema e a apresentação..." (`:120`)**

| #   | Linha | Garantia                                                                          | Requisito | Onde está agora |
| --- | ----- | --------------------------------------------------------------------------------- | --------- | --------------- |
| 4   | 130   | um h1 só na página                                                                | R1, R9    | T2 `:130` |
| 5   | 131   | o h1 tem o título do §2.0                                                         | R1        | T2 `:131` |
| 6   | 137   | sobretítulo, lema e apresentação do §2.0 visíveis no `<main>` (laço de 3)         | R1, R10   | T2 `:139` |
| 7   | 147   | as quatro caixas existem                                                          | R1        | T2 `:147` |
| 8   | 149   | o sobretítulo fica acima do título                                                | R1        | T2 `:149` |
| 9   | 152   | o lema fica abaixo do título                                                      | R1        | T2 `:152` |
| 10  | 155   | a apresentação fica abaixo do lema                                                | R1        | T2 `:155` |
| 11  | 163   | o lema é o elemento logo depois do h1                                             | R1        | T2 `:163` |

**T3 · "os botões do hero só aparecem para páginas que estão na lista" (`:174`)** · falhas em
`foraDoHero`, cobradas em `:224` · **asserções da Q16 (a) da `inicio-completo`**, o teste que lá se
chamava `:131` (garantias 12 a 21); texto igual, porque `git diff -U0 main` começa na `:421`

| #   | Linha | Garantia                                                                                  | Requisito | Onde está agora |
| --- | ----- | ----------------------------------------------------------------------------------------- | --------- | --------------- |
| 12  | 186   | o hero é uma `<section>` só do `<main>` com o h1                                          | R1        | T3 `:186` |
| 13  | 192   | botão de página na lista: visível no hero (laço dos 2 botões)                             | R1        | T3 `:192` |
| 14  | 193   | botão de página na lista: `href` da página                                                | R1        | T3 `:193` |
| 15  | 195   | botão de página fora da lista: 0 no hero                                                  | R1        | T3 `:195` |
| 16  | 213   | no `<main>`, nenhum link com o rótulo de um botão do hero fora do hero e da faixa         | R1, R4    | T3 `:214` |
| 17  | 218   | o link da faixa com o rótulo de um botão do hero leva ao mesmo destino                    | R4        | T3 `:219` |
| 18  | 235   | clicado, o botão leva à página dele                                                       | R1        | T3 `:235` |
| 19  | 239   | a página de destino tem um h1                                                             | R1        | T3 `:239` |
| 20  | 249   | todos os botões presentes foram seguidos pelo clique                                      | R1        | T3 `:249` |
| 21  | 255   | nesta entrega os dois botões aparecem                                                     | R1        | T3 `:257` |

**T4 · "o quadro da foto e as borboletas são decorativos..." (`:261`)** · **asserções da Q16 (a)
da `inicio-completo`**, o teste que lá se chamava `:186` (garantias 22 a 33); texto igual, pelo
mesmo `git diff`

| #   | Linha | Garantia                                                                   | Requisito | Onde está agora |
| --- | ----- | -------------------------------------------------------------------------- | --------- | --------------- |
| 22  | 274   | o hero é uma `<section>` só do `<main>` com o h1                           | R1        | T4 `:274` |
| 23  | 329   | o hero tem borboletas (mais de 0 desenhos)                                 | R1        | T4 `:329` |
| 24  | 330   | todo desenho do hero está fora do leitor de tela                           | R1        | T4 `:330` |
| 25  | 331   | um quadro da foto no hero                                                  | R1        | T4 `:331` |
| 26  | 332   | o quadro tem a borboleta da liga                                           | R1        | T4 `:332` |
| 27  | 333   | o quadro não tem texto                                                     | R1        | T4 `:333` |
| 28  | 334   | nenhuma imagem no hero no lugar da foto                                    | R1        | T4 `:334` |
| 29  | 335   | nenhum focável escondido do leitor de tela no hero                         | R1        | T4 `:335` |
| 30  | 336   | "Foto institucional" aparece 0 vezes                                       | R1        | T4 `:336` |
| 31  | 337   | todo desenho do `<main>` está fora do leitor de tela                       | R1, R7    | T4 `:337` |
| 32  | 340   | nenhum focável escondido do leitor de tela no `<main>`                     | R1, R7    | T4 `:340` |
| 33  | 341   | nenhuma imagem fora do hero anunciada ao leitor de tela                    | R7        | T4 `:341` |

**T5 · "nenhuma borboleta fica por cima de texto, em nenhuma pose do voo" (`:349`)**

| #   | Linha | Garantia                                                         | Requisito | Onde está agora |
| --- | ----- | ---------------------------------------------------------------- | --------- | --------------- |
| 34  | 402   | mais de 0 borboletas visíveis medidas                            | R1        | T5 `:402` |
| 35  | 403   | mais de 0 linhas de texto medidas                                | R1        | T5 `:403` |
| 36  | 404   | nenhuma borboleta por cima de texto nas 8 poses do voo           | R1        | T5 `:404` |

**T6 · "o lema sai em --color-accent-600, com contraste de pelo menos 4,5:1..." (`:415`)**

| #   | Linha | Garantia                                                                 | Requisito | Onde está agora |
| --- | ----- | ------------------------------------------------------------------------ | --------- | --------------- |
| 37  | 475   | a cor do lema é o `--color-accent-600` (falha própria, `soft`)           | R1        | T6 `:459` (cor composta por `compor`) |
| 38  | 478   | nenhum gradiente ou imagem de fundo atrás do lema (falha própria, `soft`) | R1        | T6 `:461` |
| 39  | 481   | o lema mede pelo menos 4,5:1 contra a superfície opaca                   | R1        | T6 `:463` (contraste por `contraste` de `leitura-da-inicial.ts`) |

**T7 · "o texto dos números, da faixa e do contato é o do documento e da §7..." (`:654`)** ·
falhas cobradas em `:809`

| #   | Linha | Garantia                                                                                                                                                       | Requisito    | Onde está agora |
| --- | ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------ | --------------- |
| 40  | 665   | os blocos números, faixa e contato achados no `<main>` (laço de 3)                                                                                              | R2, R4, R7   | T7 `:644` |
| 41  | 720   | cada trecho igual ao documento e à §7, palavra por palavra: 4 números (§9), 4 rótulos, selo, título e aviso da faixa, texto do link, topo e 2 quadros do contato, botão (19) | R10, R2, R4, R7 | T7 `:670` |
| 42  | 722   | a página tem tantos números quanto o §9 (4)                                                                                                                    | R2, R10      | T7 `:672` |
| 43  | 724   | o contato tem tantos quadros quanto a §7 (2)                                                                                                                   | R7           | T7 `:674` |
| 44  | 765   | cada trecho igual ao arquivo de dados: 4 números, selo, título, aviso, topo do contato, botão (9)                                                              | R3, R4, R7   | T7 `:704` |
| 45  | 798   | nenhum texto visível nos três blocos fora do documento e da §7                                                                                                 | R10, R8      | T7 `:737` |

**T8 · "os números: uma lista anunciada de 4 itens..." (`:819`, verificação 5 do D3)** · falhas
cobradas em `:866`

| #   | Linha | Garantia                                                              | Requisito | Onde está agora |
| --- | ----- | --------------------------------------------------------------------- | --------- | --------------- |
| 46  | 824   | existe a `<section>` logo depois do hero                              | R2        | T8 `:762` |
| 47  | 847   | uma lista anunciada no bloco                                          | R2        | T8 `:785` |
| 48  | 849   | os itens anunciados são número e rótulo do §9 e da §7, nesta ordem    | R2, R10   | T8 `:789` |
| 49  | 853   | o bloco vem logo depois do hero                                       | R2, R9    | T8 `:791` |
| 50  | 854   | o fundo do bloco é o do hero                                          | R2        | T8 `:793` |
| 51  | 856   | a lista não tem nome acessível inventado                              | R2        | T8 `:795` |
| 52  | 858   | 2 colunas até 1024 px e 4 acima                                       | R2        | T8 `:797` |

**T9 · "a faixa: o link do aviso leva ao Instagram em nova aba..." (`:876`, verificação 6)** ·
falhas cobradas em `:922`

| #   | Linha | Garantia                                                                 | Requisito | Onde está agora |
| --- | ----- | ------------------------------------------------------------------------ | --------- | --------------- |
| 53  | 883   | um link em nova aba na faixa                                             | R4        | T9 `:821` |
| 54  | 889   | o link do aviso leva ao Instagram da §7                                  | R4        | T9 `:828` |
| 55  | 891   | o `rel` tem `noopener` e `noreferrer` (laço de 2)                        | R4        | T9 `:831` |
| 56  | 894   | o nome acessível contém o texto visível do link                          | R4        | T9 `:833` |
| 57  | 896   | o nome acessível diz o destino (Instagram)                               | R4        | T9 `:834` |
| 58  | 897   | o nome acessível diz que abre em nova aba                                | R4        | T9 `:836` |
| 59  | 904   | sem `/processo-seletivo` na lista: nenhum botão na faixa                 | R4        | T9 `:843` |
| 60  | 906   | com `/processo-seletivo` na lista: um botão na faixa                     | R4        | T9 `:845` |
| 61  | 910   | o botão da faixa tem o destino da §7                                     | R4        | T9 `:849` |
| 62  | 913   | clicado, o botão leva a `/processo-seletivo`                             | R4        | T9 `:851` |

**T10 · "a faixa e /processo-seletivo mostram o mesmo selo e o mesmo aviso" (`:929`)**

| #   | Linha | Garantia                                                                        | Requisito | Onde está agora |
| --- | ----- | ------------------------------------------------------------------------------- | --------- | --------------- |
| 63  | 935   | `/processo-seletivo` abre com um h1 visível                                     | R4        | T10 `:873` |
| 64  | 960   | selo e aviso iguais na faixa e na página, nomeando as duas e os dois textos     | R4, R10   | T10 `:898` |
| 65  | 961   | os dois trechos comparados e iguais (2 de 2)                                    | R4        | T10 `:899` |

**T11 · "a raiz não traz o exemplo da faixa, o que saiu do contato nem os blocos fora da R1..."
(`:968`)** · achados cobrados em `:1044`

| #   | Linha | Garantia                                                                                                                                              | Requisito      | Onde está agora |
| --- | ----- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | -------------- | --------------- |
| 66  | 1013  | nenhum termo proibido no texto do conteúdo, nomeando a seção: exemplo da faixa (spec, §7, protótipo), o que saiu do contato, fora da R1, rótulos que saíram | R4, R7, R8, R2 | T11 `:951` |
| 67  | 1026  | os rótulos que saíram dos números não aparecem fora do `<main>`                                                                                       | R2             | T11 `:964` |
| 68  | 1029  | nenhuma data dd/mm na faixa                                                                                                                           | R4             | T11 `:967` |
| 69  | 1030  | nenhum travessão no bloco de contato                                                                                                                  | R7             | T11 `:968` |
| 70  | 1033  | nenhuma seção com só o título                                                                                                                         | R8             | T11 `:971` |
| 71  | 1043  | mais de 0 caracteres de texto lidos                                                                                                                   | R8             | T11 `:981` |

**T12 · "a faixa é legível: cada par do D4..." (`:1158`)** · falhas cobradas em `:1311`

| #   | Linha | Garantia                                                                                                                                                                               | Requisito | Onde está agora |
| --- | ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- | --------------- |
| 72  | 1177  | cada par medido atinge o mínimo: título e aviso 4,5 (cartão e círculo), selo 4,5, link 4,5 nos 3 estados (cartão e círculo), botão texto 4,5 e fundo 3 nos 4 estados (cartão e círculo), anel do link e do botão 3 (cartão e círculo) | R4, R5 | T12 `:1121` (os pares do anel do link e do botão, 3:1 contra o cartão e o círculo, foram para o T13 `:1287`) |
| 73  | 1183  | o cartão não é o lilás da marca                                                                                                                                                        | R4, R5    | T12 `:1126` |
| 74  | 1185  | o cartão é a cor da §7                                                                                                                                                                 | R5        | T12 `:1129` |
| 75  | 1244  | o link muda de fundo em cada um dos 3 estados                                                                                                                                          | R4, R5    | T12 `:1170` |
| 76  | 1261  | o Tab chega ao botão da faixa (estado de foco)                                                                                                                                         | R4        | T12 `:1177` |
| 77  | 1276  | o fundo do botão em repouso não é a cor do cartão                                                                                                                                      | R5        | T12 `:1193` |
| 78  | 1279  | o botão muda de fundo no hover e no pressionado                                                                                                                                        | R4, R5    | T12 `:1197` |
| 79  | 1283  | com a página na lista, o botão da faixa é achado                                                                                                                                       | R4        | T12 `:1200` |
| 80  | 1294  | o Tab chega ao link e ao botão, para medir o anel                                                                                                                                      | R4, R5    | T13 `:1260` (o mesmo Tab da garantia 85, no teste do anel, que agora mede o anel contra o cartão e o círculo) |
| 81  | 1310  | mais de 20 medidas feitas                                                                                                                                                              | R4, R5    | T12 `:1211` (24 medidas por largura, eram 28: as 4 do anel estão no T13) |

**T13 · "o anel de foco da faixa..." (`:1404`)** · falhas cobradas em `:1485`

| #   | Linha | Garantia                                                                  | Requisito | Onde está agora |
| --- | ----- | ------------------------------------------------------------------------- | --------- | --------------- |
| 82  | 1418  | o token do anel vale o creme da §7 (`#f5ead8`)                            | R5        | T13 `:1235` |
| 83  | 1430  | o Tab chega ao primeiro botão do hero, para ler o anel do site            | R5        | T13 `:1245` |
| 84  | 1437  | um link do aviso e um botão na faixa (laço de 2)                          | R4        | T13 `:1253` |
| 85  | 1444  | o Tab chega a cada um                                                     | R4        | T13 `:1260` |
| 86  | 1460  | focado por Tab, cada um está em `:focus-visible`                          | R4, R5    | T13 `:1275` |
| 87  | 1461  | cada um mostra o anel (estilo diferente de `none`, largura maior que 0)   | R4, R5    | T13 `:1277` |
| 88  | 1463  | a cor do anel é o token da §7                                             | R5        | T13 `:1280` |
| 89  | 1467  | o anel não é o anel do site                                               | R5        | T13 `:1283` |
| 90  | 1486  | 2 de 2 conferidos                                                         | R5        | T13 `:1306` |

**T14 · "o contato: lista anunciada de 2, cada cartão é um link inteiro..." (`:1493`)** · falhas
cobradas em `:1628`

| #   | Linha | Garantia                                                                          | Requisito | Onde está agora |
| --- | ----- | --------------------------------------------------------------------------------- | --------- | --------------- |
| 91  | 1498  | existe o bloco de contato                                                         | R7        | T14 `:1318` |
| 92  | 1504  | uma lista anunciada com 2 itens                                                   | R7        | T14 `:1326` |
| 93  | 1529  | um link em cada cartão (laço dos 2 cartões)                                       | R7        | T14 `:1350` |
| 94  | 1533  | cada link leva ao destino (Instagram, `mailto:` do §1)                            | R7        | T14 `:1354` |
| 95  | 1538  | o Instagram abre em nova aba                                                      | R7        | T14 `:1358` |
| 96  | 1539  | o `rel` do Instagram tem `noopener` e `noreferrer` (laço de 2)                    | R7        | T14 `:1360` |
| 97  | 1541  | o e-mail não abre em nova aba                                                     | R7        | T14 `:1361` |
| 98  | 1544  | o nome acessível começa pelo rótulo e pelo dado                                   | R7        | T14 `:1365` |
| 99  | 1546  | o nome acessível do Instagram diz que abre em nova aba                            | R7        | T14 `:1367` |
| 100 | 1577  | os 8 pontos a 2 px dos cantos do item e do cartão ficam no link (16 por largura)  | R7        | T14 `:1397` |
| 101 | 1580  | cada link mede pelo menos 44 × 44 px                                              | R7        | T14 `:1402` |
| 102 | 1598  | o Tab chega a cada link, com anel visível em `:focus-visible`                     | R7        | T14 `:1418` |
| 103 | 1614  | nenhuma imagem do contato anunciada (alt vazio ou `aria-hidden`)                  | R7        | T14 `:1435` |
| 104 | 1616  | nenhuma imagem do contato na árvore de acessibilidade                             | R7        | T14 `:1436` |
| 105 | 1617  | 2 imagens no contato (a logo e o Gmail)                                           | R7        | T14 `:1439` |

**T15 · "a ordem dos blocos, um h1 e dois h2 sem salto, e a ordem de foco..." (`:1635`,
verificação 7)** · falhas cobradas em `:1718`

| #   | Linha | Garantia                                                                     | Requisito | Onde está agora |
| --- | ----- | ---------------------------------------------------------------------------- | --------- | --------------- |
| 106 | 1652  | os blocos na ordem hero, números, faixa, contato (em cada uma das 7 larguras) | R9        | T15 `:1485` (as 7 larguras num só projeto, `largura-360`) |
| 107 | 1671  | os títulos são o h1 do §2.0 e os dois h2 da §7, nesta ordem                  | R9        | T15 `:1504` (idem) |
| 108 | 1676  | nenhum título pula nível                                                     | R9        | T15 `:1509` (idem) |
| 109 | 1703  | a ordem de foco por Tab no conteúdo é a ordem de leitura                     | R9        | T15 `:1536` (idem) |
| 110 | 1711  | a ordem de foco é a mesma nas 7 larguras                                     | R9        | T15 `:1543` (idem) |

**T16 · "com o site não publicado, a raiz é a página em construção..." (`:1725`, verificação 8)**

| #   | Linha | Garantia                                                                  | Requisito | Onde está agora |
| --- | ----- | ------------------------------------------------------------------------- | --------- | --------------- |
| 111 | 1729  | na 3001, o h1 é "Portal em construção"                                    | R11       | T16 `:1560` |
| 112 | 1749  | nenhum termo dos blocos novos na página em construção                     | R11       | T16 `:1580` |
| 113 | 1750  | nenhum h2 da faixa ou do contato na página em construção                  | R11       | T16 `:1581` |

**T17 · "o axe não acusa violação, não há rolagem horizontal..." (`:1757`, verificação 9)**

| #   | Linha | Garantia                                                       | Requisito  | Onde está agora |
| --- | ----- | -------------------------------------------------------------- | ---------- | --------------- |
| 114 | 1797  | o axe com as `TAGS_DO_AXE` não acusa violação em `/`           | RP-07      | T17 `:1628` |
| 115 | 1798  | `scrollWidth` não passa de `clientWidth`                       | RP-05, R2  | T17 `:1629` |
| 116 | 1799  | mais de 0 alvos medidos nos blocos novos                       | RP-04      | T17 `:1630` |
| 117 | 1800  | todo alvo dos blocos novos mede pelo menos 44 × 44 px          | RP-04, R4, R7 | T17 `:1631` |
| 118 | 1801  | nenhum campo de formulário no `<main>`                         | 16 px      | T17 `:1632` |

**Total antes: 122 garantias** (4 do apoio + 118 nos 17 testes). **Total depois: 122 garantias**,
todas com lugar na coluna "onde está agora"; nenhuma saiu. Duas mudaram de teste: os pares do anel
(parte da 72) e o Tab até o anel (80), do T12 para o T13.

## Registros, que não reprovam (à parte, D2, item 1)

- 17 `console.log`, um por teste (T1 a T17), cada um com o que mediu.
- `anelNoPixel` (função em `:1326` a `:1402`, chamada em `:1469`) e a linha "no pixel" do registro do
  T12 (`:1476`): conta os pixels do anel sobre letra (risco aceito na Q12 (c) da `inicio-completo`).
  **Sai pela Q4 (a)**; a contagem volta na `lancamento-r1`.

## Fora da lista, sem mudança

As 17 condições que lançam erro em `tests/e2e/leitura-da-inicial.ts` (`grep -c 'throw new Error'`)
são da leitura dos documentos e não são enumeradas aqui: a contagem é conferida antes e depois.
