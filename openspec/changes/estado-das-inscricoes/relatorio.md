# Relatório — estado-das-inscricoes

## especificador

- **Artefatos:** `proposal.md`, `design.md`, `tasks.md` e `specs/` (`inscricoes-no-painel`, `pagina-processo-seletivo`, `pagina-inicial`, `edital-em-pdf`, `camada-de-dados` e `escrita-de-conteudo`) · 19 requisitos, 12 novos e 7 mudados · 14 tarefas
- **Questões em aberto:** Q1 a Q6, na `proposal.md`, com opções, custo e recomendação. A Q6, sobre onde rodam os testes de navegador, é nova: a conta mais dura passa de 8 min.
- **Incompleto:** nenhum comando rodou, nem a validação do OpenSpec. Os tempos e os valores marcados "a conferir" no D10 são conta, e não medida. A imagem da Q1, com o protótipo ao lado, é do líder técnico.
- **Depois do Portão 1 (31/12/2026):** artefatos corrigidos com a Q1 (b), os sete campos e os dois ajustes do gestor; 19 requisitos e 14 tarefas, como antes.

## Questões levadas ao Portão 1, literais (31/12/2026, 22:38)

Q1. Onde fica o cronograma? Imagem com o protótipo ao lado: `imagens/estado-das-inscricoes-cronograma.png`, no computador e no celular.

- (a) Num bloco próprio, com as quatro linhas do §5.6, entre a faixa do topo e as etapas · custo: muda a estrutura do protótipo, e precisa do aval do Gabriel no fim do grupo.
- (b) Nas cinco etapas de "Como funciona", como no protótipo · custo: duas etapas ficam sem data, e a divulgação do edital, sem lugar.
- Recomendo (a), porque o §5.1 já lista Cronograma e Etapas como blocos separados.

Q2. Depois do fim, o cronograma fica?

- (a) Fica até o dia do resultado, inclusive · custo: um estado a mais, com uma frase própria.
- (b) Sai com o fim das inscrições · custo: quem se inscreveu perde as datas da entrevista e do resultado.
- Recomendo (a), porque é quando quem se inscreveu mais precisa delas.

Q3. Abrir sem edital no site?

- (a) Avisar na confirmação e deixar · custo: a página pode ficar aberta sem edital.
- (b) Impedir · custo: se o PDF for recusado no dia, as inscrições não abrem.
- Recomendo (a), porque o aviso basta para não ser por esquecimento.

Q4. Publicar antes da data de início?

- (a) Deixar marcado, e a página abre sozinha · custo: quem consultar o banco direto lê o link antes da hora. A página não o mostra.
- (b) Recusar até o dia · custo: alguém precisa lembrar de abrir.
- Recomendo (a), porque a conta já faz isso.

Q5. Que link se aceita?

- (a) Só formulário do Google, o longo de responder e o `forms.gle` · custo: trocar de ferramenta pede código e migração.
- (b) Qualquer `https` · custo: um engano ou uma conta tomada manda estudantes a uma página falsa que pede dados pessoais.
- Recomendo (a). O endereço de **editar** o formulário, que é o engano mais fácil, é recusado com frase própria.

Q6. Onde rodam os testes de navegador novos? As duas partes do painel estão perto do limite de 8 min. É conta, e não medida.

- (a) Na parte em série · custo: vai a 6,0 a 6,9 min na conta provável, e a 8,4 a 8,8 na mais dura, que hoje já dá 7,9.
- (b) As medidas na parte `juntos`, e o resto em série · custo: a `juntos` vai a 7,8 a 8,2, e os outros testes podem ver a inicial mudar no meio.
- Recomendo (a), porque só a parte em série tem folga. Passar de 8 não deixa o CI vermelho, porque o teto é 10.

## Portão 1, aprovado pelo gestor (ponte, 31/12/2026, 22:39), literal

> O desenho é bom, e a melhor parte é não haver botão de "aberta": o estado sai das datas, e a página fecha sozinha.
>
> **Q1 (b), diferente da sua recomendação: as datas entram nas etapas de "Como funciona".**
>
> - É o que o protótipo aprovado faz. Mudar a estrutura das páginas dele é decisão do Gabriel, e nas notícias ele já pediu para voltar ao desenho do protótipo.
> - O §5.1 continua cumprido: as datas do edital vigente estão na página e se editam pelo painel.
> - No celular, a página fica menor, e cada data aparece ao lado do que ela significa.
>
> Como fica:
>
> 1. Inscrição, Entrevista e Resultado levam a data, na forma da sua imagem (b). Análise do produto e Integração ficam sem data.
> 2. O sobretítulo é "Cronograma" quando há datas à vista, como no protótipo, e "Etapas" quando não há, como hoje. Os nomes e os textos das cinco etapas não mudam.
> 3. **A divulgação do edital sai:** do formulário, do banco e da página. Ela não tem lugar nas etapas, está no próprio PDF e não ajuda quem se inscreve. Ficam sete campos no lugar de oito. Conto ao Gabriel que essa linha do §5.6 não aparece.
> 4. Se o processo atravessar a virada do ano, a data leva o ano. Nos outros casos, não.
> 5. Releia o D9: onde o painel diz "cronograma", a palavra continua servindo. Corrija as contas do D10 que dependem do número de campos.
>
> **Q2 (a), Q3 (a), Q4 (a), Q5 (a) e Q6 (a).** Na Q2, são as datas nas etapas que ficam até o dia do resultado. Na Q6, aceito a conta mais dura de até 8,8 min: o número que vale é o do CI, e a terceira parte do painel já está na lista do Gabriel. Com a 4.1 medida, traga a conta nova na entrega, sem parar por ela.
>
> **As suas três escolhas:** sim às três. O selo da inicial é o do protótipo dela, com o dia na frase.
>
> **As perguntas frequentes:** escreva no PLANO, pelo nome, dentro da edição das demais seções, na R5.
>
> # Dois ajustes
>
> 1. **Banco fora, na inicial.** A frase "Não foi possível conferir agora…" fica só em `/processo-seletivo`. Na inicial, que recebe todo mundo, a faixa fica sem selo e só com "Acompanhe a Liga no Instagram @liacup.unb.", com o título e o botão de hoje. Ela não afirma nada, e quem toca no botão lê a explicação na página.
> 2. **O formulário do painel diz o que já vale.** Ele vem preenchido com o que está no site quando não há rascunho. Diga acima dos campos qual dos dois a pessoa está vendo, para ninguém achar que salvou o que só estava lendo.
>
> Mude a proposta, o design, as specs e as tarefas antes da 1.1, e registre a Q1 (b) com o motivo. Não precisa voltar aqui por isso.
>
> **Pode ir da 1.1 à 5.2.** As folhas vêm à ponte antes da 5.2, sem parar o trabalho. Pare nos casos que você escreveu na seção 6 da entrega, menos o tempo da parte em série.

## Líder técnico · 1.1

- Os artefatos foram corrigidos antes da 1.1, pelo `especificador`. **Q1 (b), pelo motivo do gestor:** é o que o protótipo aprovado faz, e mudar a estrutura das páginas dele é decisão do Gabriel.
- README, `EQUIPE-DE-AGENTES.md`, inventário da §5 do `SEGURANCA.md` e PLANO (a `0027`, os avais e as perguntas frequentes, na R5): feitos, só texto.

## qa-acessibilidade · 1.2 (o teste) e 1.3

- **1.2, vermelho visto** com `--arquivo=acoes-da-situacao.painel.ts`: código 1, 26 passaram e 2 falharam, os dois novos, notícias e eventos: `2ª vez: o aviso` · esperado 1, recebido 0. Com o conserto posto numa cópia fora do projeto: código 0, 28 passaram.
- **1.3, base no `decd8e7`:** `npm test` 0, 6.859 em 166 arquivos; `test:banco:local` 0, 1.015 testes em 25 arquivos, 506 fatos. 21 imagens (7 telas em 390, 1024 e 1280): duas execuções do mesmo código, 0 pixels diferentes de 39.715.048; com 1 pixel plantado, código 1 e 1 diferente.
- **Limite:** o ano do rodapé vem do relógio, e o script fixa 2026 na imagem. A comparação não vê mudança nesse ano.

## dev-dados · 1.2, 2.1, 2.2, 2.3 e 2.4

- **1.2:** `refresh()` antes do desvio em `mudar-pelo-pedido.ts`, e o cabeçalho de `partes.mjs`. `--arquivo=acoes-da-situacao.painel.ts`: código 0, 28 + 5.
- **Comandos, código 0:** `npm run verificar`; `npm test`, 7.039 em 172 arquivos; `npm run test:banco:local`, 1.076 em 27 arquivos, 533 fatos iguais à lista.
- **Medido:** políticas das inscrições, 7 permissões e 93 recusas; a regra do link no código e no banco, 49 endereços nos dois lugares, sem diferença; tipos, 495 campos de cada lado, 0 diferentes; a volta ensaiada e a `0027` reaplicada.
- **D10:** tabelas 15 para 16; migrações 26 para 27; contagens 18 para 19 e 36 para 38; políticas 50 para 53; fatos 506 para 533.
- **Vermelhos, todos desfeitos:**
  - 2.1: cada restrição retirada, nos dois lugares (inteiro 7 falhas, ordem 4, anos 3, hora 3, link 3); cada par de datas trocado, 8 casos; quem visita lendo o rascunho, 2; conta sem papel, 2; uma linha só, 1, na barreira.
  - 2.2: fim sem o minuto inteiro, 4 (`expected 'encerrado' to be 'aberto'`); dia em UTC, 7; meia-noite como 24, 1; virada sem o ano, 1; um dia escrito duas vezes, 1; ordem, 5; data que não existe, 3; cada forma de link retirada da recusa; link de editar sem frase própria, 2; o `?` guardado, 1.
  - 2.3: pergunta com o painel desligado, 2; estado guardado no lugar da linha, 2; link fora do `aberto`, 1; banco fora como fechado, 2; link de fora aceito ao ler, 3.
  - 2.4, nas três ações: sem guarda, 5 cada; sem origem, 3; versão antiga, 3; aviso ao site esquecido, 9; sem `refresh`, 3; passo que não vale, 1; resultado passado publicado, 1.
- **Desvio:** o que o edital e as inscrições têm em comum foi para `src/lib/supabase/linha-unica.ts` e `src/lib/utils/origem-do-pedido.ts`, sem mudar comportamento. Três testes existentes ganharam `refresh` no `next/cache` falso, sem mudar valor.
- **Limites:** `banco:rls` e `banco:tipos:check` são da 6.1. Se outra pessoa mudou a linha antes, salvar leva à tela, e o que foi digitado se perde, como no edital.

## dev-frontend · 3.1 e 3.2

- **Código 0:** `npm run verificar`; `npm test`, 7.115 em 178 arquivos; `npm run build`, com as duas rotas novas.
- **Comparação com a base:** as 15 imagens `site-*`, 0 pixels diferentes; as 6 `painel-*` mudaram, como esperado.
- **Desvio do RP-12:** o código veio antes dos testes. Cada defeito foi provocado depois, visto vermelho e desfeito (28 no Vitest e 1 no `tsc`, e não 27, como estava escrito aqui; a lista está abaixo, em "o registro do RP-12 da 3.1 e da 3.2"). Um teste fraco, o das leituras em fila, foi reescrito.
- **Acréscimos em arquivos do servidor:** textos do D9 em `conteudo-do-painel.ts`, `situacaoNoSite` e um tipo em `regras-do-painel.ts`, `EditalNoSite` em `tipos.ts`. Nenhuma regra mudou.
- **Para o aval do Gabriel, além do D9:** "Rascunho" como título de cartão, e "Cronograma e inscrições" depois de "Você vai publicar" e de "Você vai tirar do ar".
- **Limites:** sem JavaScript, o aviso das inscrições aparece no meio da página, e ela abre no topo.
- **Para o QA:** `a-edital.painel.ts` parou de rodar, porque as três ações novas faltam em `tests/painel/pedidos-diretos.ts`, e a tela agora tem dois formulários.

## qa-acessibilidade · 4.1 e as medidas da 4.2

- **Arquivos novos, em `tests/painel/`:** `inscricoes.sozinho.painel.ts` (7 casos), `a-inscricoes-no-webkit.sozinho.painel.ts` (1), `apoio-das-inscricoes.ts`, `caminho-das-inscricoes.ts` e `telas-das-inscricoes.ts`. **Consertados ou estendidos:** `pedidos-diretos.ts`, `a-servico-fora.painel.ts`, `apoio-do-edital.ts`, `telas-do-edital.ts`, `tempo-e-fila-no-servidor.mjs` (a data), `iniciar-site.mjs`, `apoio-da-foto.ts`, `intermediario.ts` e `apoio.ts`.
- **Vistos vermelhos, com o defeito plantado numa cópia fora do projeto:** o minuto do fim já fechando; o estado calculado uma vez só; o link na resposta antes da hora; o site não avisado (os três caminhos); a versão antiga aceita; o botão no passo com o resultado passado; publicar sem a guarda; a origem não conferida; a ação aceita na inicial do painel; o banco fora dito como fechado, ou como vazio; a gravação sem resposta dita como feita; a largura fixa de 420 px (rolagem); o campo com 14 px; os botões sem anel.
- **Não vistos vermelhos:** alvo abaixo de 44 px; `opener` e Referer do link de teste; o corte do `?usp=sharing`; as telas fechadas sem sessão e sem papel (6 conferências).
- **Comandos:** `test:painel:local` só dos arquivos novos e tocados, em quatro rodadas, código 0 (16 + 13, 88 + 5, 21 e 136 + 7); `npm run verificar` 0; `npm test` 0 (178 arquivos, 7.115 testes); `playwright test` de 6 arquivos do site, **código 1**: 363 passaram, 16 pulados e 7 falharam, todos pela virada do ano (Q7).
- **Medidas (axe, rolagem, texto cortado, sobreposição, alvo, fonte de campo e foco), nove janelas, Chromium e WebKit:** painel 54 estados × janelas, site 36 e 72; **0 falhas**. Menor alvo: 44 px. Contraste: selo 9,61:1; etapa com data e botão 9,05:1. No CI ficam 27 medidas no painel e 27 no site, no Chromium.
- **Tempo:** `em-serie` +8 casos e +52 s na máquina; no CI calculado, 6,4 a 7,0 min, e **9,2 na conta mais dura** (o gestor aceitou até 8,8 e disse para não parar por ela; o teto do trabalho é 10). `juntos`: 7,5 a 7,9, sem caso novo.
- **Achado, mantido:** se a conexão cai ao salvar, a tela manda conferir, e os sete campos digitados se perdem; se o banco recusa com certeza, eles ficam.
- **Não medido:** leitor de tela de verdade e aparelho físico; no WebKit, duas pessoas, banco fora no painel e pedidos diretos; a tela "Não foi possível conferir" do painel nas nove janelas.

## Questão levada ao gestor no meio da change, literal (2027-01-01 01:23)

Q7. Desde hoje, 01/01/2027, o teste `tests/e2e/regra-a-r1-identica.spec.ts` falha nas sete larguras. O retrato da R1 guardou "© 2026" no rodapé, e o site passou sozinho a escrever "© 2027", como deve. O código desta change não tem relação com isso. O CI do PR do grupo sairia vermelho, e um CI novo da `main` também. O que fazer?

- (a) O teste troca, no retrato, só o ano da linha "©" do rodapé pelo ano corrente, e continua comparando todo o resto letra por letra. Ele passa a exigir o ano certo no rodapé, e o retrato não muda. Custo: uma mudança pequena num teste do CI, vista vermelha com o ano errado e com outra linha mudada.
- (b) Regravar o retrato. Custo: a mesma falha volta em todo janeiro, e a regravação só existe para mudança de propósito na R1.
- (c) Fixar o ano no rodapé. Custo: o site passa a mostrar ano velho, e alguém da liga teria de lembrar dele.
- Recomendo (a), porque nenhuma comparação se perde e o problema não volta.

## Resposta do gestor à Q7 (ponte, 01/01/2027, 01:24), literal

> **Q7 (a), para preparar já, e com o sim do Gabriel antes do PR.** O `CLAUDE.md` põe qualquer verificação do CI entre o que só muda com decisão escrita dele. A mudança não afrouxa nada, e por isso pode entrar na branch agora. O pedido vai na lista dele do fim do grupo, e sem a resposta o grupo não vai à `main`.
>
> 1. Troca só o ano, só na linha "©" do rodapé, e só se ela trouxer exatamente o ano corrente. Nenhum outro "2026" do retrato se toca.
> 2. Os vermelhos: ano errado, ano ausente, outra palavra mudada na mesma linha e outra linha mudada.
> 3. O ano esperado sai do mesmo relógio que o servidor do teste usa. Se o teste e o servidor puderem discordar no fuso, resolva no teste, e não no site.
> 4. **Procure outros testes presos a 2026,** pela leitura: datas de exemplo que passaram a ser do ano anterior, "próximos" e "anteriores", comparações com ano. Rode só os arquivos suspeitos, sem a suíte inteira, e diga na entrega quais olhou.
> 5. Uma linha no PLANO, nas obrigações do fim do grupo.
>
> **O tempo da `em-serie`:** 9,2 min na conta mais dura, com teto de 10, fica anotado. Não pare por ele. Se o CI do PR passar de 8 de verdade, a terceira parte vai ao Gabriel como necessidade, e não como opção.

## Resposta do gestor às folhas (ponte, 01/01/2027, 01:24), literal

> Vi as seis. **As do site estão aprovadas por mim, sem mudança:** as datas nas etapas ficaram como no protótipo, e a inicial com o banco fora não assusta ninguém. As do painel também, fora a largura das colunas em 1280, que você já está consertando, e três coisas na confirmação de publicar:
>
> 1. **Um botão só para o formulário, como no edital.** Com as inscrições abertas, o "Fazer inscrição" da amostra abre o formulário de verdade, com a frase "Toque em "Fazer inscrição" para conferir se é o formulário certo e se ele aceita respostas.", e o "Testar o formulário" sai. Antes do início e depois do fim, a amostra não tem esse botão, e o "Testar o formulário" fica.
> 2. **"A página fica assim" mostra três etapas, e a página tem cinco.** Mostre as cinco, ou troque a frase por "As datas aparecem assim:". Prefiro a segunda, que deixa a tela mais curta.
> 3. **"Você vai publicar Cronograma e inscrições"** soa errado. Use "Você vai publicar **o cronograma e as inscrições**", e o mesmo em "Você vai tirar do ar". Se a peça comum só aceitar um nome, passe o nome já com o artigo.
>
> Os textos são provisórios e entram no D9. **Nas folhas que vão ao Gabriel, o navegador em `pt-BR`:** nestas, a data sai como mm/dd e a hora como PM.
>
> Troque só as folhas do painel e siga para a 5.2, com os três ajustes e a Q7 já no código. É a minha conferência, e não o aval do Gabriel.

## dev-frontend · os ajustes depois das folhas

- **As colunas:** em 1280, os cartões do cronograma tinham largura diferente da dos do edital, na mesma tela. `FormularioDoPainel` ganhou a prop `colunas`, com o padrão de antes e `tres-para-duas`, a divisão do edital. Medido em 1280, 1440 e 1025: 12 bordas diferentes antes, 0 depois; uma coluna em 1024 e 390; rolagem 0. Nenhum token mudou.
- **Os três textos do gestor:** com as inscrições abertas, um link só para o formulário, o "Fazer inscrição" da amostra; "As datas aparecem assim:"; "o cronograma e as inscrições".
- **Vistos vermelhos, antes do código (8):** os textos; a amostra e o nome, nos 5 casos de hora; dois links onde devia haver um, com as inscrições abertas; e o nome em tirar do ar. Em "antes do início" e "depois do fim", o teste do link nasceu verde, porque nada mudou ali.
- **Comandos:** `npm run verificar` 0; Vitest dos diretórios tocados 0 (71 arquivos, 2.102 testes); `inscricoes.sozinho.painel.ts` na cópia 0 (12).
- **Folhas do painel** refeitas com o navegador em `pt-BR`: a data sai em dia/mês/ano. O campo vazio ainda mostra "dd/mm/yyyy", palavra do navegador da prova.
- **Leituras depois do agente, 01:31:** só arquivos do escopo; índice vazio; `HEAD` `decd8e7`; 260 commits; `main` remota `b6c9734`; conjunto `21128245` ativo, 0 dispensas, 4 regras; conferência do ambiente 0; 0 contêineres.

## guardiao-visual · 4.2

- **Veredito:** fiel ao protótipo, sem diferença média ou grave. As diferenças do D6, do D7 e das decisões do gestor foram confirmadas nas folhas, em 390 e 1280.
- **Fora do que estava declarado, todas leves:** os botões da faixa, no degrau de até 2 px do `tokens.css` (fica); e quatro no painel, que viraram a Q8.
- **Não comparado:** a confirmação de publicar antes do início e depois do fim, e o painel com o banco fora, por falta de print novo; os estados "marcado", "encerrado" e "terminado" do cartão "No site" com as colunas novas; hover, pressionado e foco de "Fazer inscrição". O protótipo do painel foi lido pelo HTML, sem print.

## Questão levada ao gestor depois da 4.2, literal (2027-01-01 01:33)

Q8. O `guardiao-visual` achou o site fiel ao protótipo, sem diferença média ou grave, e quatro diferenças leves no painel que o design não declara. Acertar agora ou declarar?

1. Na confirmação de publicar, "Como funciona", dentro da amostra, sai com 32 px, maior que o título da tela, de 30 px.
2. Com as inscrições abertas, a frase "As datas aparecem assim:" fica antes da faixa roxa, longe das datas.
3. No celular, o vão entre os cartões do edital é de 22 px, e o dos cartões das inscrições, de 35 px, o do protótipo (34 px).
4. O espaço de dentro do cartão do edital é 4,4 px menor que o das inscrições, e o "Tirar do ar" dele não ocupa a largura do cartão, como no protótipo e nas inscrições.

- (a) Acertar as quatro agora: o título da amostra fica menor que o da tela; a frase vai para logo antes das etapas; e a seção do edital ganha os espaços e o botão das inscrições, que são os do protótipo. Custo: uma passagem curta do `dev-frontend`, antes da revisão, e a tela do edital muda um pouco depois da sua conferência. As folhas dela saem do código final.
- (b) Declarar na `REFERENCIA-VISUAL.md` e deixar. Custo: duas seções desiguais na mesma tela.
- Recomendo (a), porque é pouco, aproxima do protótipo, e a revisão ainda não passou.

## Resposta do gestor à Q8 (ponte, 01/01/2027, 01:34), literal

> **Q8 (a): acertar as quatro agora.** As folhas novas do painel estão boas, e estes são os últimos acertos de tela antes da 5.2.
>
> 1. O título da amostra fica menor que o da tela, só dentro da confirmação. Em `/processo-seletivo`, ele não muda.
> 2. "As datas aparecem assim:" vai para logo antes das etapas, depois da frase sobre o "Fazer inscrição".
> 3. e 4. A seção do edital ganha os espaços das inscrições. No cartão "No site" dela, "Baixar o PDF" e "Tirar do ar" ocupam os dois a largura inteira, um embaixo do outro, para não ficarem desiguais.
>
> Se o acerto passar por peça comum, as telas de notícias e eventos ficam com 0 pixels diferentes. Refaça as folhas do edital em que a tela mudou, também as que estão guardadas para o Gabriel, e rode só os testes dos arquivos tocados. Depois disso e da Q7, a 5.2, sem voltar aqui.

## qa-acessibilidade · a Q7 e os links da confirmação

- **Arquivos:** `tests/e2e/ano-do-rodape.ts` (novo, a troca do ano, função pura), `tests/barreiras/ano-do-rodape.test.ts` (novo, 10 testes sem navegador, sobre os 42 retratos), `tests/e2e/regra-a-r1-identica.spec.ts` e `tests/painel/caminho-das-inscricoes.ts` (um link só para o formulário, em 6 confirmações). O retrato não mudou.
- **Vistos vermelhos, na cópia fora do projeto:** ano errado, ano ausente e outra palavra na linha "©" (6 páginas cada um); outra linha mudada (a inicial); a virada do ano no meio da visita; e dois links para o formulário com as inscrições abertas. Não vistos: o link antes do início e depois do fim.
- **O relógio:** a página é montada a cada visita, e o servidor do teste herda o relógio e o fuso do processo do teste. Com o processo num fuso em que ainda era 2026, verde, com "© 2026" nos dois lados.
- **Comandos, todos 0:** `regra-a-r1-identica` 21; sete arquivos do site 328, com 16 pulados por regra antiga; `noticias-estados`, `eventos-estados` e `banco-com-falha` 57; os dois das inscrições 13; quatro dos eventos no painel 26 + 15; `verificar`; `npm test` 7.128 em 179 arquivos.
- **Outros testes presos a 2026: nenhum.** Com o relógio em 20/12/2026, 31/12/2027, 29/02/2028 e 01/01/2033, os 57 arquivos de `src/` com data (2.305 testes) passam; 7 barreiras (303 testes) passam em três dessas datas. Os de eventos usam datas relativas a hoje; os de notícias, datas fixas que sempre saem com o ano; "Gestão 2026" e "2026.2" são textos procurados. Só lidos: `tests/banco/`, `tests/politicas/`, `acoes-do-evento`, `apoio-dos-eventos`, `caminho-dos-eventos`, `eventos-com-o-servico-fora` e `pedidos-das-noticias`.

## dev-frontend · os quatro acertos da Q8

- **Arquivos:** `AoPublicar.tsx` e `.module.css`, `ConfirmacaoDasInscricoes.test.tsx`, e, no edital, `TelaDoEdital.tsx` e `.module.css`. Nenhum token nem peça comum.
- **Medido, antes e depois:** o "Como funciona" da amostra, de 32 para 20 px, contra 30 do título da tela, e igual em `/processo-seletivo`; o vão dos cartões do edital no celular, de 22 para 35,2 px; o espaço interno do cartão, de 26,4 para 30,8 px, com os campos começando em 320,39 px nas duas seções; os botões de "No site" e de "À espera" do edital, na largura do cartão. Rolagem 0 e alvos de 44 px em 320, 390, 1024 e 1280.
- **Visto vermelho:** a ordem da tela (3 falhas em 21).
- **Notícias e eventos do painel, 390 e 1280:** 10 de 12 imagens com 0 pixels diferentes; as duas da lista de eventos diferem só no código sorteado do título dos eventos de teste.
- **Comandos, todos 0:** `npm run verificar`; Vitest dos diretórios tocados (57 arquivos, 964 testes); `inscricoes.sozinho.painel.ts` 12; `a-edital.painel.ts` 17 + 5.
- **Folhas:** as duas das inscrições, com "Publicar, antes do início"; e, em `prints-edital-como-arquivo/`, a 03, 04, 05, 06, 11, 13, 14 e 15. As 07 a 10 não mudaram.

## Líder técnico · 5.1

- **`SEGURANCA.md`** 3.36: na §3, a tabela, as três ações, o link, a conta do estado e os limites; saiu a linha que dizia que a página continuava fechada ao lado de um edital novo. **`REFERENCIA-VISUAL.md`** §7: duas linhas novas, à espera do Gabriel, e a do edital acertada. **README:** "Inscrições pelo painel", com abrir, prorrogar, encerrar antes, tirar do ar e fechar o formulário no Google. **`PLANO`:** o sim do Gabriel à mudança da Q7. **README do painel:** as duas rotas novas.
- `tests/painel/telas-do-edital.ts`: a contagem de campos passou a olhar só o formulário do edital, porque a tela agora tem dois. O valor, 2, não mudou, e não está no D10.
- RP-12: não se aplica, porque é texto.

## revisor · 5.2, primeira rodada: pede correção

- **Nenhum defeito no código de produto.** A conta do estado, as camadas, as guardas, a regra do link e a Q7 conferidas por leitura.
- **Precisa mudar:** (1) alta, `tests/e2e/painel-desligado.spec.ts` ficou com 20 ações conhecidas, e o build tem 23, como o D10 previa: o CI ficaria vermelho, e esse arquivo não rodou na máquina; (2) média, o registro do RP-12 da 3.1 e da 3.2 diz 27 casos e nomeia 7.
- **Para decidir:** (3) média, quatro casos da 4.1 não vistos vermelhos. Decidido: provocar agora.
- **Sugestões, todas aceitas:** a conferência do fim da suíte para a linha das inscrições; duas frases do `SEGURANCA.md`; a contagem de campos registrada; e esta seção da 5.1.

## dev-frontend · o registro do RP-12 da 3.1 e da 3.2

Os 29 defeitos da primeira vez, cada um visto vermelho, e repetidos hoje no código atual:

- **Nas páginas (`inscricoes-nas-paginas` e `textos-das-inscricoes`):** 1 "para consulta" com as inscrições abertas; 2 frase de fechadas ao lado do botão; 3 selo "Inscrições abertas" com o banco fora; 4 18h00 omitida e 23h59 escrita; 5 "Etapas" com datas; 6 "Cronograma" sem datas; 7 a inicial com selo e o banco fora; 8 estado desconhecido que não acusa; 19 link com `rel="opener"`; 26 as duas leituras em fila (o teste ficou verde, e foi reescrito); 27 a data fora da etapa; 28 o link antes da hora.
- **Na confirmação e na seção (`ConfirmacaoDasInscricoes` e `SecaoDasInscricoes`):** 11 efeito de `aberto` em todo estado; 12 não avisa da falta do edital; 13 a linha dos campos sempre "nada"; 14 a linha fica depois do erro; 15 passo que não vale, com botão; 16 resultado passado, com botão; 17 versão velha presa no formulário.
- **Nas telas (`telas-com-sessao`, `telas-das-inscricoes`, `ConfirmacaoDoEdital`, `conteudo-do-painel`):** 9 e 10 publicar e tirar do ar sem a guarda; 18 banco fora dito "Nenhum cronograma"; 20 a 22 a confirmação do edital com a frase errada, com "para consulta" ou sem ler as inscrições; 23 o edital à espera dito como o do site; 24 o aviso do edital na outra seção; 25 texto do D9 mudado.
- **No `tsc`:** 29 estado novo sem tratamento, código 2.

**Mais 20 provocados agora (01/01/2027), todos vermelhos:** o aviso de verdade ao lado do botão; a hora que some do selo, da inicial e da etapa; estado sem tratamento em cada faixa, uma por vez; sempre `marcado` e sempre `encerrado` com as inscrições abertas; a falta do edital dita como "não foi possível conferir"; o formulário sem a linha, ou sempre "rascunho", "no site" e "terminado"; o botão no passo que não vale, um por vez; a tela do processo seletivo e a confirmação do edital sem a guarda; e frase solta no HTML.

- **Um deles só ficou vermelho com teste novo:** frase solta que começa por palavra de uma letra, como "A página…". O teste está em `conteudo-do-painel.test.ts`. A regra geral, em `textos-do-painel.test.ts`, tem o mesmo buraco para as outras seções. Hoje nenhuma tela do painel tem frase assim.
- **Comandos:** Vitest de `src/app`, `processo-seletivo` e `edital`, 0 (36 arquivos, 794 testes); 47 defeitos do Vitest, código 1 em todos, e mais o da frase solta, provado à parte, antes e depois do teste novo (48 ao todo); `npm run verificar` 0.

## qa-acessibilidade · a correção da 5.2

- **`tests/e2e/painel-desligado.spec.ts`:** 23 ações conhecidas (D10), as duas confirmações com o status fixado, 320 respostas conferidas (eram 288). Com 23 ações, um caso estourava os 30 s. Três casos foram divididos, por servidor e por forma de chamar: de 11 para 29 casos, **sem alongar limite nem cortar chamada**. O pior caso passou de 26,9 para 7,7 s, e para 14,0 com a máquina ocupada.
- **Listas que também estavam atrás:** `a-servico-fora`, `dois-enderecos` e `outros-servidores` passaram a pedir as telas das inscrições. **No fim da suíte,** a linha das inscrições também precisa estar vazia.
- **Vistos vermelhos agora:** a lista com 20 nomes; o interruptor que deixa passar `/inscricoes/`; as telas sem a guarda (as 6 conferências); o `rel` retirado, no painel e no site; o acesso e o endereço de origem entregues ao formulário; o corte do `?usp=sharing` retirado; alvos de 40 px; a linha não esvaziada; o interruptor aberto no endereço do site.
- **Um teste antigo não provava nada:** no painel, os cabeçalhos já fecham o acesso do formulário à tela, com ou sem `rel`. O atributo passou a ser conferido, e o clique é feito também na página pública.
- **Não vistos vermelhos:** os endereços novos no `a-servico-fora` e no `outros-servidores`.
- **Comandos:** `inscricoes.sozinho` 0 (13); WebKit 0 (7); `dois-enderecos` 0 (14 + 6); `outros-servidores` 0 (2 + 6); `painel-desligado`, os dois arquivos, 0 (34); `verificar` 0; `npm test` 0 (7.132 testes em 179 arquivos). **`a-servico-fora`: código 1 na primeira vez,** por falta de porta de rede no Windows (`EADDRINUSE`), e 0 na segunda (58 + 6). No CI, não medido.

## revisor · 5.2, segunda rodada: pede correção, só em texto

- **Nenhum defeito no código.** A divisão do `painel-desligado` mantém todas as chamadas e conferências; todas as listas do repositório conhecem as inscrições; os valores mudados batem com o D10 e a Q7.
- **Precisa mudar, as duas leves:** (A1) a linha do edital na `REFERENCIA-VISUAL.md` §7 ainda dizia que só ele existe na tela: corrigida. (A2) duas specs prometem medir mais do que o CI mede: virou a Q9.
- **Sugestões:** (S1) "As inscrições abrem agora" também ao prorrogar: virou a Q10. (S2) o comentário do `regras.ts` que dizia R3: corrigido para R5.

## Questões levadas ao gestor depois da segunda rodada, literais (2027-01-01 03:27)

Q9. Duas specs prometem mais do que o teste do CI mede. A `inscricoes-no-painel` diz que os testes medem a tela vazia e a do passo que não vale; a `pagina-processo-seletivo`, a página "antes, durante e depois". Por causa do tempo da `em-serie`, o CI mede só os estados mais cheios: no painel, com rascunho, no site, com erro e as duas confirmações; no site, aberto e encerrado. Os outros foram medidos uma vez, nesta change, nas nove janelas e nos dois motores, com 0 falhas.

- (a) A spec diz o que se mede sempre, e que os outros foram medidos na entrega. Custo: nenhum no CI. Um defeito que só apareça nos estados mais vazios não seria pego.
- (b) O teste mede todos. Custo: por conta, mais 20 a 30 s na `em-serie`, que já está em 9,2 min na conta mais dura.
- Recomendo (a), porque os estados de fora têm menos coisas do que os medidos, com as mesmas peças.

Q10. Na confirmação de publicar, a frase com as inscrições abertas é "As inscrições abrem agora e fecham sozinhas em 21/08/2026, às 23h59." Ela aparece também para quem só está prorrogando, com elas já abertas. Trocar?

- (a) "As inscrições ficam abertas e fecham sozinhas em 21/08/2026, às 23h59." Custo: uma frase, antes da rodada que falta. Vale para abrir e para prorrogar.
- (b) Deixar, e levar ao Gabriel com os textos do D9. Custo: a frase engana quem prorroga.
- Recomendo (a), porque é verdade nos dois casos. Ela vai ao Gabriel do mesmo jeito.

## Resposta do gestor à Q9 e à Q10 (ponte, 01/01/2027, 03:27), literal

> **Q9 (a).** A spec diz quais estados o CI mede sempre, e que os outros se medem na change que os mudar. Assim a regra vale também depois desta. As medidas de agora, nas nove janelas e nos dois motores, ficam no `relatorio.md`. Antes da rodada, confira que nenhuma outra spec da change promete medida que o teste não faz.
>
> **Q10 (a).** "As inscrições ficam abertas e fecham sozinhas em 21/08/2026, às 23h59." Atualize o D9 e o teste do texto. As folhas que mostram a frase se refazem uma vez, no código final.
>
> **A terceira rodada do `revisor` está autorizada,** e depois dela o `guardiao-appsec`.
>
> - Se o `revisor` aprovar e o guardião pedir correção, os dois rodam de novo depois dela, como manda o `CLAUDE.md`. Essa passagem do `revisor` já fica autorizada, se a correção for a que o guardião pediu e nada mais.
> - Se o `revisor` pedir correção na terceira, pare e volte aqui, como você disse.
>
> Com os dois aprovados, a `0027` no projeto de teste e o Portão 2 local.

## Líder técnico · a Q9 e a Q10

- **Q9:** as specs `inscricoes-no-painel` e `pagina-processo-seletivo` dizem o que o CI mede sempre, e que os outros estados se medem na change que os mudar. **Conferidas as seis specs:** só a `pagina-inicial` prometia mais, o contraste de cada texto da faixa. Com as inscrições abertas, ele passou a ser lido: selo 9,05:1 e frase 4,84:1, nas nove janelas, em `tests/painel/telas-das-inscricoes.ts`, sem caso novo. A spec diz que isso se mede com elas fechadas e abertas. **Visto vermelho** com a frase noutra cor, na cópia fora do projeto: 3,62:1, código 1.
- **Q10:** a frase trocada no código, no D9, na spec e nos testes. **Vista vermelha antes do código:** 3 falhas em 232.
- **Comandos:** Vitest de `processo-seletivo` 0 (232); `npm run verificar` 0; `inscricoes.sozinho` e WebKit 0 (14); `openspec validate` 0. 0 contêineres.

## revisor · 5.2, terceira rodada: pede correção, só em specs

- **Nenhum defeito no código, na migração nem nos testes.** As Q1 a Q10 estão no código, no D9, nas specs e nos testes.
- **Precisa mudar, as duas médias:** a spec em vigor `camada-de-dados` diz "15 tabelas" em dois requisitos (A1), e diz que só o edital não se arquiva (A2). O delta da change não trazia esses requisitos. Pela regra da terceira rodada, o trabalho parou, e isso virou a Q11.
- **Sugestões:** um comentário em `CartoesDasInscricoes.tsx`; no D11, o avanço do relógio, que não é só de minutos; a conta dos defeitos do RP-12; o "a conferir" do `caminho-inteiro`; e um teste de que eventos e notícias continuam na inicial quando só a leitura das inscrições falha.

## Questão levada ao gestor depois da terceira rodada, literal (2027-01-01 03:38)

Q11. A terceira rodada do `revisor` pediu correção, só em specs. Nenhum defeito no código, na migração nem nos testes. A spec em vigor `camada-de-dados` ficaria errada depois do archive, em dois pontos que o delta desta change não trouxe:

1. Ela diz "15 tabelas" em dois requisitos, e com a `0027` são 16.
2. Ela diz que conteúdo do site se arquiva em vez de se remover, "menos o edital". Tirar o cronograma do ar também apaga de vez as datas e o link, como você aprovou no D4 e a tela avisa.

- (a) O delta ganha os três requisitos. Nos dois primeiros muda só o número. No terceiro, a frase passa a ser: "conteúdo do site SHALL ser arquivado em vez de removido, menos o edital, cujo original é da liga, e o cronograma das inscrições, que se escreve de novo a cada processo"; e entra um cenário: "**O cronograma sai** · WHEN alguém da diretoria o tira do ar, ou publica outro por cima · THEN as datas e o link de antes deixam de existir no banco · AND nenhum histórico fica guardado". Depois, a quarta rodada do `revisor` e a primeira do guardião. Custo: texto, e uma passagem.
- (b) O mesmo texto, e o guardião roda direto, com o `revisor` depois dele, só sobre o que mudou. Custo: foge da ordem da §5, que põe o `revisor` antes.
- (c) Guardar o cronograma que sai. Custo: código, migração e testes novos, para um dado que ninguém pediu.
- Recomendo (a), porque o comportamento já está aprovado e só falta a spec dizê-lo.

**Procurei o mesmo erro no resto,** para a quarta rodada não achar outro: li nas specs em vigor toda contagem de tabelas, políticas, fatos, ações e migrações, e toda frase sobre inscrições fechadas ou conteúdo que não se apaga. Só esses dois pontos ficaram para trás.

## Resposta do gestor à Q11 (ponte, 01/01/2027), literal

> **Q11 (a), com o texto que você escreveu, e a quarta rodada do `revisor` autorizada.** Conferi na spec em vigor: as 15 tabelas estão mesmo nos dois requisitos, e a regra do conteúdo que não se apaga precisa dizer a exceção.
>
> **As sugestões entram juntas:** o teste da inicial quando só a leitura das inscrições falha, visto vermelho antes; o comentário; e as duas linhas de registro. Nada além disso.
>
> A ordem: a correção, o `revisor`, o `guardiao-appsec`. Ficam autorizadas, sem voltar aqui:
>
> - a passagem dos dois depois de uma correção pedida pelo guardião, só para ela;
> - **uma** passagem a mais do `revisor`, se a quarta pedir correção só de texto em spec, documento ou registro, seguida do guardião.
>
> Pare e volte aqui se aparecer defeito em código, migração ou teste vindo do `revisor`, ou achado médio ou maior do guardião.
>
> A regra de que o cronograma tirado do ar não fica guardado vai à lista do Gabriel, ao lado da do edital antigo.

## Líder técnico · a Q11 e as sugestões da terceira rodada

- **Q11 (a):** o delta da `camada-de-dados` ganhou os três requisitos, com o texto da Q11. **Uma diferença:** o do conteúdo que não se apaga passou de 500 caracteres, e a validação estrita avisa. Saiu dele só a referência "(gestor e Gabriel, 18/12/2026)", que diz quem decidiu a regra do nome de pessoa; a regra fica igual, e a origem fica registrada aqui.
- **Teste novo** em `inicial-com-a-r2.test.tsx`: só a leitura das inscrições falha, e os eventos e as notícias aparecem. O código já fazia isso. **Visto vermelho** na cópia fora do projeto, com a agenda escondida nesse caso: 1 falha em 10. No projeto, 10 passam.
- **Comentário** de `CartoesDasInscricoes.tsx`, **D11** e a **conta do RP-12** (48: 47 mais o da frase solta) corrigidos.
- **`caminho-inteiro`, o "a conferir" do D10:** rodado agora, código 0, com os mesmos 25 links e 12 telas. Não precisou mudar: o menu do painel não ganhou item.
