## MODIFIED Requirements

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
