# pagina-inicial Specification

## Purpose
O que a página inicial mostra a quem chega ao portal, com o texto aprovado pela liga e sem nada
inventado. Na R1, são o hero (sobretítulo, título, lema, apresentação e o quadro no lugar da foto),
os números da liga, a faixa do processo seletivo e o bloco de contato; com a R2 ligada, também a
agenda e as notícias; o conteúdo educativo entra na R5. Nasceu na change `layout-e-hero` e foi
completada na `inicio-completo` (R1) e na `inicio-com-agenda-e-noticias` (R2).

## Requirements

### Requirement: A página inicial abre com o hero aprovado pela liga

Com o site publicado, a raiz SHALL mostrar a página inicial, aberta pelo hero do protótipo aprovado:
o sobretítulo, e o título, o lema e a apresentação aprovados pela liga, sem nenhum texto inventado.
Os botões do hero SHALL aparecer só quando a página a que levam estiver na lista de páginas
públicas. Enquanto a foto institucional não chega, o espaço dela SHALL mostrar o quadro do protótipo
com uma borboleta da liga, decorativa, e nunca SHALL mostrar imagem inventada nem texto de
marcação.

#### Scenario: Título e lema

- **WHEN** alguém abre a raiz com o site publicado
- **THEN** o título principal da página é "Cuidar é o ato mais sublime da conexão humana"
- **AND** logo abaixo está o lema "Curar às vezes, confortar sempre"
- **AND** acima do título está o sobretítulo "Universidade de Brasília"

#### Scenario: O parágrafo de apresentação

- **WHEN** alguém lê o hero
- **THEN** o parágrafo de apresentação é, palavra por palavra, "A LIACUP reúne estudantes de
  diversas áreas do conhecimento em torno do ensino, da pesquisa e da extensão em cuidados
  paliativos. Aqui fica guardado, em um só lugar, tudo o que a Liga produz."

#### Scenario: Botões só para páginas que existem

- **WHEN** a página de Processo seletivo e a página Sobre não estão na lista de páginas públicas
- **THEN** o hero não mostra "Quero participar" nem "Conheça a Liga"
- **AND** quando uma delas entra na lista, o botão correspondente aparece e leva a ela

#### Scenario: Sem foto, o quadro mostra uma borboleta da liga

- **WHEN** alguém abre a raiz com o site publicado, em qualquer largura
- **THEN** o espaço da foto mostra o quadro do protótipo com uma borboleta da liga grande, em
  opacidade baixa, sem texto
- **AND** não aparece nenhum texto como "Foto institucional da Liga", nenhum ícone de imagem
  ausente e nenhuma imagem que não seja da liga
- **AND** o quadro e as borboletas do hero são decorativos: não são anunciados por leitor de tela e
  não ficam por cima de texto

#### Scenario: O lema é legível em toda largura

- **WHEN** o contraste do lema é medido contra o fundo, em cada uma das sete larguras
- **THEN** atinge pelo menos 4,5:1, porque no celular o lema não é texto grande
- **AND** a cor do lema é o lilás escurecido do botão primário do ADR-0003, `#82558f`, e não o
  lilás da marca `#9B6AAF`
- **AND** o registro nomeia as duas cores e a superfície medida

### Requirement: A inicial mostra os números da liga logo abaixo do hero

Com o site publicado, a raiz SHALL mostrar, logo abaixo do hero e no mesmo fundo dele, os quatro
números aprovados, cada um num cartão com o seu rótulo, sem título de seção, sem nenhum texto
inventado e sem nenhum número sobre os ligantes. Os cartões SHALL ter a mesma composição de antes;
só o valor e o rótulo de dois deles mudam.

#### Scenario: Os quatro números

- **WHEN** alguém abre a raiz com o site publicado, em qualquer largura
- **THEN** logo depois do hero vê, nesta ordem, "4" com "frentes de trabalho", "100%" com "eventos
  gratuitos", "4" com "ações realizadas" e "2026" com "ano de fundação"
- **AND** o leitor de tela anuncia uma lista de quatro itens, cada um com o número e o rótulo juntos

#### Scenario: Nada sobre os ligantes

- **WHEN** alguém lê a raiz inteira com o site publicado, em qualquer largura
- **THEN** não aparecem "membros ativos" nem "cursos representados"
- **AND** nenhum cartão dos números fala da quantidade de ligantes ou de cursos

#### Scenario: A disposição no celular e no desktop

- **WHEN** a página é aberta em 390 px
- **THEN** os quatro cartões ficam em duas colunas de dois, como no gabarito
- **AND** em 1280 px os quatro ficam numa linha só
- **AND** em nenhuma das sete larguras há rolagem horizontal

#### Scenario: Só os dois cartões mudam

- **WHEN** a inicial publicada é capturada em 390 e 1280 px e comparada, bloco a bloco, com a
  captura dela guardada no registro arquivado da entrega anterior da inicial
- **THEN** as únicas diferenças de conteúdo ou de composição estão no valor e no rótulo dos dois
  primeiros cartões dos números
- **AND** se a altura dos cartões mudar, o deslocamento vertical do que vem abaixo é medido e
  registrado, e nenhum bloco abaixo muda por dentro

### Requirement: Os números moram num lugar só, separado da composição

Os quatro números e os rótulos SHALL ficar num lugar só de dados, separado da composição da página,
para que a diretoria os revise na passagem de gestão sem mexer na composição e para que o painel da
R3 possa assumir esse lugar. Um valor SHALL poder ser escrito como número ou como porcentagem.

#### Scenario: Trocar um número

- **WHEN** quem mantém troca o "4" das ações realizadas por outro número no lugar dos dados
- **THEN** a inicial mostra o número novo, e nenhuma linha da composição mudou

#### Scenario: Um valor em porcentagem

- **WHEN** o lugar dos dados tem "100%" como valor de um cartão
- **THEN** a inicial mostra "100%" inteiro, com o sinal, no mesmo cartão e com a mesma letra dos
  outros números
- **AND** o teste que compara a inicial com o documento lê "100%" do documento, com o sinal

#### Scenario: O lugar dos dados é conferido

- **WHEN** o lugar dos dados tem um número vazio, um rótulo vazio ou uma quantidade de números
  diferente de quatro
- **THEN** a verificação de unidade fica vermelha, nomeando o item
- **AND** a saída imprime quantos números conferiu

### Requirement: A inicial mostra a faixa do processo seletivo no estado das inscrições

Com o site publicado, a raiz SHALL mostrar, depois dos números, a faixa do processo seletivo do
protótipo, com o estado das inscrições tirado da mesma leitura e da mesma conta da página do processo seletivo,
sem nenhum texto de exemplo do protótipo. Com o painel desligado, ela NÃO SHALL perguntar ao banco pelas inscrições.

#### Scenario: Inscrições fechadas

- **WHEN** alguém abre a raiz com o site publicado, sem cronograma publicado, depois do dia do resultado ou com o painel desligado
- **THEN** a faixa mostra, nesta ordem, o selo "Inscrições fechadas", o título de seção "Processo
  seletivo", o aviso "As inscrições estão fechadas. Acompanhe a Liga no Instagram @liacup.unb para
  saber quando abre o próximo processo seletivo." e o botão "Quero participar", que leva a
  `/processo-seletivo`
- **AND** o `@liacup.unb` do aviso é um link para `https://www.instagram.com/liacup.unb/`, que abre
  em nova aba sem dar à página aberta acesso à página de origem nem o endereço de origem, e cujo
  nome acessível diz o destino e contém o texto visível do link

#### Scenario: Inscrições abertas

- **WHEN** alguém abre a raiz com as inscrições abertas até 28/08, às 23h59
- **THEN** a faixa mostra o selo "Inscrições abertas", o título "Processo seletivo", "Aberto a estudantes de graduação da UnB. Inscrições até 28 de agosto." e o botão "Quero participar"
- **AND** não aparece o aviso de inscrições fechadas
- **AND** se a hora do fim não for 23h59, a frase a diz

#### Scenario: Antes do início e depois do fim

- **WHEN** há um cronograma publicado, e as inscrições ainda não abriram, ou terminaram e o dia do resultado não passou
- **THEN** a faixa mostra "Inscrições fechadas" e o dia em que abrem ou em que terminaram

#### Scenario: Não foi possível conferir

- **WHEN** o painel está ligado, o banco não responde, e não há resposta guardada
- **THEN** a faixa mostra só o título "Processo seletivo", "Acompanhe a Liga no Instagram @liacup.unb." e o botão "Quero participar", sem selo
- **AND** não diz que as inscrições estão abertas nem fechadas, nem que não foi possível conferir: isso quem diz é `/processo-seletivo`

#### Scenario: Nada do exemplo do protótipo

- **WHEN** alguém lê a faixa, em qualquer largura
- **THEN** não aparecem "2026.2", "prova de conhecimentos" nem "Ver o edital"
- **AND** sem cronograma publicado, não aparecem "Inscrições abertas", "28 de agosto" nem nenhuma data

#### Scenario: A faixa e a página nunca se contradizem

- **WHEN** alguém abre a raiz e `/processo-seletivo` no mesmo momento, em cada estado das inscrições
- **THEN** as duas dizem o mesmo estado e o mesmo dia, e, quando não é possível conferir, nenhuma diz "abertas" nem "fechadas"
- **AND** quando quem mantém troca o selo ou o aviso de inscrições fechadas no lugar dos dados, as duas mostram o mesmo texto novo, sem mudar a composição

#### Scenario: O botão só leva a página que existe

- **WHEN** a página do processo seletivo não está na lista de páginas públicas
- **THEN** a faixa não mostra o botão "Quero participar"

#### Scenario: A faixa é legível

- **WHEN** o contraste de cada texto da faixa é medido contra a superfície em que ele está, inclusive
  sobre o círculo decorativo, nas sete larguras
- **THEN** cada um atinge pelo menos 4,5:1
- **AND** nenhum texto pequeno fica sobre o lilás da marca `#9B6AAF`
- **AND** o registro nomeia as duas cores e a superfície de cada medida
- **AND** isso se mede sempre com as inscrições fechadas e abertas; os outros estados, na change que os mudar

#### Scenario: Teclado, foco e toque na faixa

- **WHEN** alguém percorre a faixa com Tab
- **THEN** o link do aviso, quando há, e o botão recebem foco, cada um com o contorno de foco visível sobre a
  faixa
- **AND** cada um mostra os estados de repouso, hover, pressionado e foco, e mede pelo menos 44 ×
  44 px

### Requirement: O botão, o selo e o link da faixa se destacam do cartão

O botão da faixa SHALL ter fundo diferente do fundo do cartão. O texto do botão, do selo "Inscrições
fechadas" e do link do aviso SHALL medir pelo menos 4,5:1 contra a superfície em que está, e a borda
do botão e o contorno de foco SHALL medir pelo menos 3:1 contra o cartão, em cada estado, no pior
ponto, inclusive sobre o círculo decorativo. O contorno de foco do link do aviso NÃO SHALL cruzar letra
nenhuma, nem a do próprio link nem a das linhas vizinhas.

#### Scenario: O botão em cada estado

- **WHEN** o botão da faixa é medido em repouso, hover, pressionado e foco, nas sete larguras
- **THEN** o texto dele atinge pelo menos 4,5:1 contra o fundo do próprio botão
- **AND** o fundo do botão atinge pelo menos 3:1 contra o cartão e contra o círculo decorativo, no
  ponto em que a diferença é menor
- **AND** o fundo do botão em repouso não é a cor do cartão

#### Scenario: O foco visível sobre o cartão

- **WHEN** o botão ou o link do aviso recebe foco pelo teclado
- **THEN** o contorno de foco atinge pelo menos 3:1 contra o cartão e contra o círculo decorativo

#### Scenario: O anel de foco da faixa é o creme do fundo da página

- **WHEN** alguém percorre a faixa com Tab e o link do aviso e o botão recebem foco, um de cada vez
- **THEN** cada um mostra o contorno de foco na cor creme do fundo da página, `--color-bg`
  `#f5ead8`, e não na cor do contorno de foco do resto do site, `--color-accent-700` `#683f74`
- **AND** o contorno mede 4,84:1 contra o cartão `#82558f`, e o registro nomeia as duas cores e a
  superfície

#### Scenario: O anel do link do aviso não cruza o texto

- **WHEN** o link do aviso recebe foco pelo teclado, em cada uma das sete larguras
- **THEN** nenhum pixel do contorno de foco cai sobre pixel de letra do aviso
- **AND** o link continua com alvo de pelo menos 44 × 44 px, e o texto em volta não se move
- **AND** a saída imprime quantos pixels do contorno e quantos de letra comparou, os dois maiores que
  zero

#### Scenario: O selo e o link do aviso

- **WHEN** o selo e o link do aviso são medidos, o link em repouso, hover e pressionado
- **THEN** o texto do selo atinge pelo menos 4,5:1 contra o fundo do selo
- **AND** o texto do link atinge pelo menos 4,5:1 contra o que estiver atrás dele, cartão, círculo
  ou fundo do estado
- **AND** o registro de cada medida nomeia as duas cores e a superfície

### Requirement: O botão da faixa segue o contrato único do botão do site

O botão da faixa SHALL usar uma aparência própria do contrato único de botão do site, para fundo
escuro, com os estados de repouso, hover, pressionado e foco. Essa aparência SHALL ser a mesma num
botão e num link que parece botão, como as outras aparências do contrato, e as outras aparências e
as telas que já as usam SHALL continuar como estão.

#### Scenario: O contrato cobre a aparência nova

- **WHEN** as verificações de unidade do botão rodam
- **THEN** um botão e um link com aparência de botão, na aparência nova, em largura natural e em
  largura total, saem com a mesma aparência, como já se confere para as outras aparências
- **AND** nenhuma conferência que já existia nessas verificações foi alterada nem removida

### Requirement: A inicial termina no bloco de contato com o Instagram e o e-mail

Com o site publicado, a raiz SHALL mostrar, depois da faixa e antes do rodapé, o bloco de contato:
o sobretítulo, o título de seção e os quadros do Instagram e do e-mail da página Contato, cada um
num cartão clicável em toda a área, sem frase, sem botão e sem dado errado do protótipo.

#### Scenario: O bloco

- **WHEN** alguém lê o bloco de contato, em qualquer largura
- **THEN** vê o sobretítulo "Contato", o título de seção "Onde a Liga responde" e dois cartões,
  anunciados por leitor de tela como uma lista de dois itens: "Instagram", com a logo da liga e
  `@liacup.unb`, e "E-mail", com o ícone do Gmail e `liacup.unb@gmail.com`
- **AND** a logo e o ícone são decorativos e não são anunciados por leitor de tela
- **AND** não aparecem a frase "O Instagram é o canal mais rápido. Para assuntos formais, escreva
  para o e-mail da Liga.", o botão "Mandar uma mensagem" nem o quadro "Onde estamos"

#### Scenario: Os cartões são links inteiros

- **WHEN** alguém toca ou clica em qualquer ponto de um cartão, inclusive no preenchimento e perto
  dos cantos, e não só no texto
- **THEN** o do Instagram abre `https://www.instagram.com/liacup.unb/` em nova aba, sem dar à página
  aberta acesso à página de origem nem o endereço de origem, e o do e-mail abre um e-mail novo para
  `liacup.unb@gmail.com` no aplicativo de e-mail da pessoa, na mesma aba
- **AND** o nome acessível de cada link começa pelo rótulo e pelo dado escritos no cartão, nessa
  ordem, e o do Instagram diz que abre em nova aba

#### Scenario: Teclado, foco e toque nos cartões

- **WHEN** alguém percorre o bloco com Tab
- **THEN** cada cartão recebe foco, com o contorno de foco visível em volta do cartão inteiro
- **AND** cada cartão mostra os estados de repouso, hover, pressionado e foco, e mede pelo menos 44
  × 44 px

#### Scenario: Nada errado nem de demonstração

- **WHEN** alguém lê o bloco de contato
- **THEN** não aparecem `liacup@unb.br`, "Perfil do Instagram", "Logo do e-mail" nem "Foto de perfil
  do Instagram da liga", e nenhum texto do bloco tem travessão

#### Scenario: A página Contato não muda

- **WHEN** `/contato` é aberta em 390 e 1280 px com o site publicado, depois desta entrega, e
  capturada como na entrega da página Contato
- **THEN** a captura é idêntica, pixel a pixel e no tamanho, à captura de `/contato` guardada no
  registro arquivado daquela entrega, na mesma largura

#### Scenario: As verificações da página Contato continuam as mesmas

- **WHEN** as verificações de ponta a ponta e de unidade da página Contato rodam depois desta
  entrega
- **THEN** todas passam
- **AND** nenhuma conferência que já existia foi alterada nem removida: só há conferências
  acrescentadas

### Requirement: A inicial não mostra os blocos que a R1 não tem para mostrar

Com a R2 desligada, a raiz SHALL omitir os blocos de agenda e de notícias do protótipo, sem bloco vazio, sem espaço
reservado, sem aviso de que virão e sem consultar o banco por eles. O bloco de conteúdo educativo SHALL ficar fora, com a R2 ligada ou
desligada, até a R5.

#### Scenario: Sem agenda, notícias nem conteúdo educativo

- **WHEN** alguém lê a raiz inteira com o site publicado e a R2 desligada, em qualquer largura
- **THEN** não aparecem "Próximos eventos", "Ver agenda completa", "O que anda acontecendo", "Todas
  as notícias", "Conteúdo educativo", "Cuidados paliativos, explicados sem rodeio" nem "Ler o
  material"
- **AND** não aparece a mensagem de quando não há evento futuro, nem nenhuma seção sem conteúdo

#### Scenario: A inicial idêntica com a R2 desligada

- **WHEN** a raiz é aberta com a R2 e o painel desligados, com o site publicado e com o site não publicado
- **THEN** ela é igual à de antes desta entrega, no que o leitor de tela recebe e pixel a pixel, em 390 e 1280 px
- **AND** o banco não é consultado
- **AND** com o painel ligado e a R2 desligada, a única pergunta ao banco é a das inscrições, e só a faixa pode mudar

#### Scenario: O conteúdo educativo com a R2 ligada

- **WHEN** alguém lê a raiz inteira com o site publicado e a R2 ligada
- **THEN** não aparecem "Conteúdo educativo", "Cuidados paliativos, explicados sem rodeio" nem "Ler o material"

### Requirement: A inicial segue a ordem do protótipo, com um título principal

A raiz SHALL mostrar os blocos na ordem do protótipo, sem os que estão fora do ar: o hero, os números, a agenda e as notícias
(só com a R2 ligada), a faixa do processo seletivo e o contato. A página SHALL ter um único título principal, o do hero, e
nenhum título SHALL pular nível.

#### Scenario: A ordem dos blocos

- **WHEN** a raiz é aberta com a R2 desligada, em qualquer das sete larguras
- **THEN** os blocos vêm nesta ordem: o hero, os números, a faixa do processo seletivo e o contato
- **AND** a ordem de foco por Tab segue a ordem de leitura

#### Scenario: A ordem dos blocos com a R2 ligada

- **WHEN** a raiz é aberta com a R2 ligada, em qualquer das sete larguras
- **THEN** os blocos vêm nesta ordem: o hero, os números, a agenda, as notícias, a faixa do processo seletivo e o contato
- **AND** a ordem de foco por Tab segue a ordem de leitura

#### Scenario: Os títulos

- **WHEN** os títulos da raiz são lidos por leitor de tela
- **THEN** o único título principal é "Cuidar é o ato mais sublime da conexão humana"
- **AND** a faixa e o contato têm cada um um título de seção, um nível abaixo do principal, e os
  números não têm título
- **AND** com a R2 ligada, a agenda e as notícias também têm cada uma um título de seção, e cada evento, cada notícia e cada
  painel, um título um nível abaixo dele

### Requirement: O texto da inicial é o do documento de conteúdo, conferido por teste

Os números SHALL ser os da seção 9 do documento de conteúdo, o aviso o da seção 5.1, o @ e o e-mail
os da seção 1, e os rótulos os registrados nas regras de tela do projeto. Um teste SHALL comparar a
raiz publicada com esses documentos, lendo os documentos, e não uma cópia do texto.

#### Scenario: A inicial confere com o documento

- **WHEN** os testes de ponta a ponta rodam com o site publicado
- **THEN** os quatro números são os da seção 9, o aviso é o da seção 5.1, palavra por palavra, e o
  @ e o e-mail são os da seção 1
- **AND** nenhum texto dos blocos novos fica fora do documento e dos rótulos registrados
- **AND** a saída imprime quantos trechos conferiu e quantos números leu do documento, quatro

#### Scenario: Página e documento divergem

- **WHEN** um número, uma palavra do aviso ou uma letra do @ ou do e-mail da inicial difere do
  documento
- **THEN** o teste fica vermelho, nomeando o trecho, o texto esperado e o recebido

#### Scenario: A faixa diverge da página do processo seletivo

- **WHEN** as inscrições estão fechadas sem cronograma à vista, e o selo ou o aviso da faixa da inicial difere do da página `/processo-seletivo`
- **THEN** o teste fica vermelho, nomeando as duas páginas e os dois textos

### Requirement: A inicial completa só aparece com o site publicado

Com o site não publicado, a raiz SHALL continuar mostrando a página em construção, sem nenhuma
mudança e sem nenhum dos blocos novos. Com o site publicado, a raiz SHALL responder sem
redirecionamento.

#### Scenario: Site não publicado

- **WHEN** alguém pede a raiz com o site não publicado
- **THEN** vê a página em construção, igual pixel a pixel aos prints arquivados dela, em 390 e
  1280 px
- **AND** nenhum número, faixa ou bloco de contato desta entrega aparece

#### Scenario: Site publicado

- **WHEN** alguém pede a raiz com o site publicado
- **THEN** recebe 200, sem redirecionamento e sem destino de redirecionamento na resposta

### Requirement: Com a R2 ligada, a inicial mostra os próximos eventos

Com o site publicado, a R2 ligada e algum evento de hoje em diante, a raiz SHALL mostrar o bloco da agenda: o sobretítulo "Agenda", o título de seção
"Próximos eventos", o texto de apoio do documento de conteúdo (seção 2.0), no máximo três eventos de hoje em diante, do mais
perto ao mais distante, e o link "Ver agenda completa", que leva a `/eventos`.

#### Scenario: Três eventos

- **WHEN** alguém abre a raiz com três eventos futuros publicados
- **THEN** vê os três, do mais perto ao mais distante, anunciados por leitor de tela como uma lista de três itens
- **AND** o texto de apoio é "Roda de conversa, Cine Paliativo, ações na Semana Universitária da UnB e discussões de
  artigos.", palavra por palavra

#### Scenario: Mais de três eventos

- **WHEN** há mais de três eventos futuros publicados
- **THEN** a raiz mostra só os três mais próximos, e "Ver agenda completa" leva a `/eventos`, que mostra todos

#### Scenario: Dois eventos

- **WHEN** há exatamente dois eventos futuros publicados
- **THEN** a raiz mostra os dois, do mais perto ao mais distante, sem espaço reservado para o terceiro
- **AND** em 1280 px as duas linhas ficam centradas na altura do texto do bloco

#### Scenario: Um evento só

- **WHEN** há um único evento futuro publicado
- **THEN** ele ocupa a largura toda da área dos eventos, sem espaço reservado para os que faltam

#### Scenario: No celular e no desktop

- **WHEN** alguém abre a raiz em 390 px e em 1280 px
- **THEN** em 390 px os eventos ficam embaixo do texto do bloco, e em 1280 px ao lado dele, sem rolagem horizontal

### Requirement: Sem evento futuro, a inicial mostra os últimos eventos

Com o site publicado, a R2 ligada e nenhum evento de hoje em diante, o bloco da agenda SHALL mostrar, se houver, no máximo três
eventos que já aconteceram, do mais recente ao mais antigo, com o título de seção "Últimos eventos" e, acima deles, a frase do
documento de conteúdo para quando não há evento futuro, inteira. Havendo pelo menos um evento futuro, os anteriores NÃO SHALL
aparecer. Os futuros e os anteriores SHALL vir da mesma leitura.

#### Scenario: Mais de três eventos anteriores

- **WHEN** o banco responde sem evento futuro, e há mais de três eventos anteriores publicados
- **THEN** o bloco mostra só os três mais recentes, do mais recente ao mais antigo, com o título "Últimos eventos"
- **AND** acima deles fica "Nosso próximo encontro está sendo preparado. Enquanto isso, acompanhe a Liga no Instagram
  @liacup.unb.", inteira e sem mudança, com o `@liacup.unb` como link, na largura da coluna dos cartões
- **AND** "Ver agenda completa" leva a `/eventos` na aba "Anteriores"

#### Scenario: Um ou dois eventos anteriores

- **WHEN** não há evento futuro, e há um ou dois eventos anteriores
- **THEN** o bloco mostra a frase e só esses eventos, sem espaço reservado para os que faltam

#### Scenario: Um evento anterior que tinha inscrição

- **WHEN** um dos eventos mostrados já aconteceu e tem link de inscrição gravado
- **THEN** a linha não é link, não mostra "Inscrição prévia" nem o ícone, e não muda no mouse
- **AND** o ano aparece junto do mês quando não é o corrente

#### Scenario: Com um evento futuro só

- **WHEN** há um evento futuro e vários anteriores
- **THEN** o bloco se chama "Próximos eventos" e mostra só o futuro
- **AND** o banco recebe um pedido de eventos só

#### Scenario: Os anteriores não chegam a tempo

- **WHEN** não há evento futuro, não há resposta guardada, e a leitura dos eventos falha ou passa de 1,5 s
- **THEN** o bloco mostra o painel de indisponível, e não o de nenhum evento, porque não se sabe se há
- **AND** a página não espera mais de 1,5 s

### Requirement: Cada evento da inicial traz a data, o local e a hora, e leva à inscrição quando há

Cada evento da inicial SHALL mostrar o dia, o mês, o título, o local, a hora de início e a de fim e, numa etiqueta, o tipo, pelas mesmas regras de data, ano e horas do
cartão de `/eventos`, sem a descrição e sem a observação. De hoje em diante e com link de inscrição, o cartão SHALL ser inteiro clicável, em outra aba, com a etiqueta
"Inscrição prévia", da largura do texto dela, o ícone de link e os mesmos destaques do cartão de `/eventos`. Sem link, ou já realizado, SHALL ficar parado.

#### Scenario: Um evento com inscrição

- **WHEN** alguém ativa qualquer ponto do cartão de um evento de hoje em diante com link de inscrição
- **THEN** a inscrição abre em outra aba, sem passar à página aberta acesso à de origem nem o endereço dela
- **AND** o cartão tem um único elemento interativo, e o leitor de tela anuncia o título e que o link abre em nova aba

#### Scenario: Um evento sem inscrição

- **WHEN** alguém passa o mouse no cartão de um evento sem link de inscrição
- **THEN** o cartão não muda, o título não é link, e não aparecem "Inscrição prévia" nem o ícone

#### Scenario: Tipo e inscrição juntos

- **WHEN** um evento de hoje em diante tem tipo e link de inscrição
- **THEN** as duas etiquetas aparecem, a do tipo primeiro e "Inscrição prévia" abaixo dela

#### Scenario: Um tipo comprido

- **WHEN** o tipo tem 60 caracteres, em 390 e em 1280 px
- **THEN** a etiqueta quebra em mais de uma linha e mostra o tipo inteiro, sem rolagem horizontal
- **AND** em 1280 px o título continua com a maior parte da largura do cartão

#### Scenario: O intervalo ao lado de um local comprido

- **WHEN** um evento com início, fim e o maior local aceito é medido nas nove janelas
- **THEN** "19h00 – 21h00" está inteiro numa linha só, mesmo que o local quebre, sem rolagem horizontal

#### Scenario: Um evento com observação

- **WHEN** o evento tem observação
- **THEN** ela não aparece na inicial, e aparece no cartão de `/eventos`

#### Scenario: Sem horário ou sem local

- **WHEN** o evento está gravado às 00h00 de Brasília, ou não tem local
- **THEN** a parte que falta não aparece, e não sobra separador nem linha vazia

#### Scenario: O contraste sobre o fundo escuro

- **WHEN** cada texto do bloco, o ícone, a borda do botão e o contorno de foco são medidos contra a superfície em que estão
- **THEN** os textos atingem pelo menos 4,5:1, e o ícone, a borda e o contorno, pelo menos 3:1
- **AND** o registro nomeia as duas cores e a superfície de cada medida

### Requirement: Com a R2 ligada, a inicial mostra as notícias mais recentes

Com o site publicado, a R2 ligada e alguma notícia publicada, a raiz SHALL mostrar, depois da agenda, o bloco das notícias: o sobretítulo "Notícias", o
título de seção "O que anda acontecendo", no máximo três notícias publicadas, da mais recente para a mais antiga, no mesmo
cartão de `/noticias`, e o link "Todas as notícias", que leva a `/noticias`.

#### Scenario: Três notícias

- **WHEN** há exatamente três notícias publicadas, em 1280 px
- **THEN** a raiz mostra as três, da mais recente para a mais antiga, uma em cada coluna da grade

#### Scenario: Mais de três notícias

- **WHEN** há mais de três notícias publicadas
- **THEN** a raiz mostra as três mais recentes, e "Todas as notícias" leva a `/noticias`

#### Scenario: Uma ou duas notícias

- **WHEN** há uma ou duas notícias publicadas, em 1280 px
- **THEN** elas ocupam as colunas da grade a partir da esquerda, sem cartão vazio

#### Scenario: No celular e no desktop

- **WHEN** alguém abre a raiz em 390 px e em 1280 px
- **THEN** os cartões ficam numa coluna em 390 px e em três colunas em 1280 px, sem rolagem horizontal

#### Scenario: A página de Notícias não muda

- **WHEN** alguém abre `/noticias` depois desta entrega
- **THEN** o título de cada cartão continua um nível abaixo do título principal da página, e na inicial fica um nível abaixo
  do título da seção

### Requirement: Cada bloco da inicial diz quando está vazio ou indisponível, sem afetar os outros

Sem item, ou com o banco indisponível, cada bloco SHALL manter o título e mostrar, no lugar dos cartões, um painel com a
borboleta da liga, um título curto, a frase de apoio e uma ação só: um botão ou, sem notícia nenhuma, o link na própria frase.
O estado de um bloco NÃO SHALL mudar o outro nem o resto da página, e nenhum texto, código ou mensagem do banco SHALL aparecer.

#### Scenario: Nenhum evento, nem futuro nem anterior

- **WHEN** o banco responde e não há nenhum evento publicado
- **THEN** o bloco se chama "Próximos eventos", e o painel mostra "Nosso próximo encontro está sendo preparado." e "Enquanto
  isso, acompanhe a Liga no Instagram @liacup.unb.", que juntos são a frase do documento de conteúdo, sem mudança
- **AND** a ação é "Acompanhar no Instagram", que abre `https://www.instagram.com/liacup.unb/` em nova aba

#### Scenario: Nenhuma notícia

- **WHEN** o banco responde e não há notícia publicada
- **THEN** o painel mostra "Nenhuma notícia publicada ainda." e "As notícias da Liga vão aparecer aqui. Enquanto isso,
  acompanhe a Liga no Instagram @liacup.unb.", sem botão
- **AND** o `@liacup.unb` da frase é um link para `https://www.instagram.com/liacup.unb/`, em nova aba, com nome que diz o
  destino e alvo de 44 px

#### Scenario: O banco não responde

- **WHEN** a leitura diz que o banco está indisponível
- **THEN** a raiz responde 200, com todos os outros blocos, e os dois painéis mostram "Não conseguimos carregar os eventos
  agora." e "Não conseguimos carregar as notícias agora.", cada um com "Tente de novo em alguns minutos."
- **AND** a ação é "Tentar de novo", que recarrega a inicial, com ou sem JavaScript

#### Scenario: Os dois blocos vazios ao mesmo tempo

- **WHEN** o banco responde, e não há nenhum evento nem notícia publicada
- **THEN** a raiz mostra os dois blocos, cada um com o título e o painel de vazio dele, e o resto da página igual

#### Scenario: Só uma das leituras falha

- **WHEN** a leitura dos próximos eventos falha e a das notícias não
- **THEN** o bloco da agenda mostra o painel de indisponível, e o das notícias mostra os cartões

#### Scenario: O painel não pesa mais que um cartão

- **WHEN** alguém vê um painel numa largura de 1024 px ou mais
- **THEN** a altura dele não passa da de um cartão do bloco mais uma linha do texto de apoio

#### Scenario: No celular e no desktop, o painel

- **WHEN** alguém vê um painel em 390 px e em 1280 px
- **THEN** em 1280 px a borboleta, o texto e o botão, quando há, ficam lado a lado, na largura da coluna dos cartões, e em 390 px empilhados
- **AND** em 1280 px, com eventos, com últimos eventos, vazio ou indisponível, a coluna do texto da agenda tem a mesma largura, e
  o título dela fica em uma linha

### Requirement: A inicial não leva a uma página vazia

Com um bloco confirmado vazio, o link dele para a página da coleção ("Ver agenda completa" ou "Todas as notícias") NÃO SHALL
aparecer. Com itens ou com o banco indisponível, o link SHALL ficar.

#### Scenario: Nenhuma notícia publicada

- **WHEN** o banco responde e não há notícia publicada
- **THEN** "Todas as notícias" não aparece

#### Scenario: Nenhum evento publicado

- **WHEN** o banco responde à leitura dos eventos, e não há nenhum, nem futuro nem anterior
- **THEN** "Ver agenda completa" não aparece

#### Scenario: Não se sabe se há eventos anteriores

- **WHEN** não há resposta guardada, e a leitura dos eventos falha ou não chega a tempo
- **THEN** o painel é o de indisponível, e "Ver agenda completa" continua, para `/eventos`

### Requirement: A inicial não espera o banco por mais de um segundo e meio

A raiz SHALL esperar as leituras ao mesmo tempo, uma de eventos, uma de notícias e, com o painel ligado, a das inscrições, por no máximo 1,5 s. Quando uma
delas não chegar nesse tempo, SHALL responder com o bloco dela indisponível. A leitura que ficou para trás SHALL poder terminar
depois da resposta, para que a visita seguinte já encontre os dados.

#### Scenario: O banco não responde nunca

- **WHEN** alguém abre a raiz sem resposta guardada, e o banco recebe o pedido e não responde
- **THEN** a página chega inteira pouco depois de 1,5 s, com os dois blocos indisponíveis

#### Scenario: O banco recusa

- **WHEN** alguém abre a raiz sem resposta guardada, e o banco responde com erro ou está inalcançável
- **THEN** a página chega sem esperar o 1,5 s, com os dois blocos indisponíveis

#### Scenario: O banco demora mais que a espera

- **WHEN** há evento e notícia publicados, o banco responde em 3 s, e alguém abre a raiz duas vezes, a segunda depois de a resposta
  chegar
- **THEN** a primeira visita mostra os blocos indisponíveis em cerca de 1,5 s, e a segunda mostra os eventos e as notícias
- **AND** vale o mesmo quando todos os eventos já aconteceram

#### Scenario: O banco demora menos que a espera

- **WHEN** há evento de hoje em diante e notícia, e o banco responde em 1 s
- **THEN** a página chega depois disso, com os eventos e as notícias

#### Scenario: Recarregar com o banco fora

- **WHEN** alguém recarrega a raiz menos de 30 s depois de as duas leituras falharem, sem resposta guardada
- **THEN** a página chega na hora, com os dois blocos indisponíveis, e o banco não recebe pedido

#### Scenario: Só a leitura das inscrições falha

- **WHEN** o painel está ligado, e só a leitura das inscrições não chega a tempo
- **THEN** os eventos e as notícias aparecem, e só a faixa do processo seletivo muda: fica sem selo, com o convite ao Instagram

### Requirement: A inicial com os blocos da R2 chega pronta do servidor

Com a R2 ligada, a raiz SHALL chegar pronta do servidor, com os eventos, as notícias ou os estados, com JavaScript ou sem, e
NÃO SHALL mostrar carregando no lugar dos blocos.

#### Scenario: Sem JavaScript

- **WHEN** alguém abre a raiz com o JavaScript desligado e a R2 ligada
- **THEN** os dois blocos aparecem com os itens ou com o estado, os links funcionam, e o status é 200

#### Scenario: Nada muda de lugar

- **WHEN** a página termina de chegar
- **THEN** nenhum bloco troca de conteúdo nem de altura depois de aberta

### Requirement: A inicial é medida também com a R2 ligada

Com o site publicado e a R2 ligada, os testes de ponta a ponta SHALL medir a raiz nas sete larguras, com itens de exemplo fora
de produção, e a medição de desempenho SHALL medi-la, com os mesmos mínimos das outras páginas, sem deixar de medir a raiz
com a R2 desligada.

#### Scenario: As sete larguras

- **WHEN** os testes de ponta a ponta abrem a raiz com a R2 ligada em 360, 390, 430, 480, 768, 1024 e 1280 px
- **THEN** há zero violações de acessibilidade, nenhuma rolagem horizontal, nenhum pedido a domínio externo e todo link dos
  dois blocos com pelo menos 44 × 44 px
- **AND** a saída imprime quantas larguras e quantos alvos mediu

#### Scenario: Desempenho, acessibilidade e SEO

- **WHEN** a medição de desempenho roda com o site publicado, uma vez com a R2 desligada e outra com ela ligada
- **THEN** a raiz fica, nas duas, com pelo menos 90 em desempenho, 95 em acessibilidade e 95 em SEO, e as notas saem na saída
