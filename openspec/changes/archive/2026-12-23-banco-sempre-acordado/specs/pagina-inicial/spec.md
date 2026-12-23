## MODIFIED Requirements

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

A raiz SHALL esperar as leituras dos dois blocos ao mesmo tempo, uma de eventos e uma de notícias, por no máximo 1,5 s. Quando uma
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
