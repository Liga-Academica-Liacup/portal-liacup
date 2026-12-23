## ADDED Requirements

### Requirement: Cada lista tem um pedido ao banco por vez, de no máximo cinco segundos

Em cada servidor, a leitura pública SHALL ter no máximo um pedido em curso por lista: a dos eventos, a das notícias e a das
notícias de cada categoria. Quem chega enquanto ele corre SHALL esperar o mesmo pedido. Todo pedido SHALL ser cancelado ao fim de
5 s, também quando a resposta guardada já foi mostrada e a atualização acontece depois. A inicial e a página de Notícias sem
filtro SHALL usar a mesma lista guardada.

#### Scenario: Muitas visitas ao mesmo tempo

- **WHEN** 20 pessoas abrem a inicial juntas, com a R2 ligada, sem resposta guardada ou com ela vencida, e o banco está lento, com
  erro ou mudo
- **THEN** o banco recebe no máximo 2 pedidos: um dos eventos e um das notícias

#### Scenario: A atualização por trás com o banco mudo

- **WHEN** a resposta guardada venceu, alguém abre a página, e o banco recebe o pedido e não responde
- **THEN** a pessoa recebe a página na hora, com a resposta guardada
- **AND** o pedido é cancelado aos 5 s, e o servidor fica livre

#### Scenario: A inicial e a página de Notícias

- **WHEN** alguém abre a inicial e, em seguida, a página de Notícias sem filtro, dentro da validade da resposta guardada
- **THEN** o banco recebe um pedido de notícias só, e cada página mostra a quantidade dela

#### Scenario: Categorias diferentes

- **WHEN** duas pessoas abrem ao mesmo tempo duas categorias de notícias
- **THEN** cada categoria faz o próprio pedido, e nenhuma recebe a lista da outra

### Requirement: A última resposta boa continua valendo com o banco fora

A leitura pública SHALL guardar só a resposta de sucesso completo do banco e SHALL perguntar de novo depois de 5 minutos. Enquanto
a atualização falhar, a última resposta boa SHALL continuar sendo mostrada. Uma falha NÃO SHALL ser guardada nem substituir a
resposta boa. O registro do servidor NÃO SHALL trazer mensagem do banco, conteúdo nem valor de configuração, também quando a falha
acontece depois da resposta da página.

#### Scenario: O banco cai depois de uma resposta boa

- **WHEN** há resposta guardada e vencida, e o banco está com erro, mudo ou inalcançável
- **THEN** a leitura devolve "disponível", com os itens guardados

#### Scenario: O banco sempre acima do tempo limite

- **WHEN** há resposta guardada, e o banco passa a demorar mais de 5 s em todo pedido
- **THEN** quem visita continua vendo a última resposta boa, que não se renova enquanto a lentidão durar

#### Scenario: Uma resposta que não é de sucesso completo

- **WHEN** o banco responde com itens e com um código de sucesso diferente do de sucesso completo
- **THEN** a leitura devolve os itens, e a resposta não fica guardada

#### Scenario: O registro da falha por trás

- **WHEN** a atualização de uma resposta guardada falha depois de a página já ter respondido
- **THEN** o registro do servidor diz o tipo da falha
- **AND** não traz a mensagem do banco, nenhum item, o endereço do banco nem a chave

### Requirement: Os eventos vêm de uma leitura só, que vale depois da meia-noite

Os próximos, os anteriores e os eventos da inicial SHALL sair da mesma lista guardada: os 100 eventos publicados e não arquivados de
data mais recente, do futuro para o passado, pedidos ao banco sem o dia de hoje no pedido. A divisão entre próximos e anteriores
SHALL ser feita a cada visita, pelo dia de Brasília. O limite de 100 é conhecido: com mais de 100 eventos futuros publicados, os
mais próximos não aparecem, e com mais de 50, "anteriores" pode trazer menos que o teto.

#### Scenario: A meia-noite com o banco fora

- **WHEN** a lista foi guardada num dia, o banco cai, e alguém visita o site depois da meia-noite de Brasília
- **THEN** os eventos continuam aparecendo, na inicial e nas duas abas da página de Eventos

#### Scenario: O evento do dia muda de lista na hora certa

- **WHEN** a mesma lista guardada é lida às 23h59 e às 00h01 de Brasília
- **THEN** o evento daquele dia está em próximos na primeira leitura e em anteriores na segunda
- **AND** o banco não precisou responder de novo

#### Scenario: Dois eventos na mesma data e hora

- **WHEN** dois eventos têm a mesma data e hora, e ordens diferentes
- **THEN** o de ordem menor vem primeiro, tanto em próximos quanto em anteriores

#### Scenario: Mais de 50 eventos futuros

- **WHEN** há 60 eventos futuros e 60 passados publicados
- **THEN** próximos traz os 50 mais perto, e anteriores traz os 40 mais recentes

## MODIFIED Requirements

### Requirement: A leitura pública pergunta ao banco uma vez só

Cada leitura de notícias ou de eventos SHALL fazer no máximo um pedido ao banco. Quando ele falha, a leitura SHALL devolver logo a
última resposta boa ou, sem ela, "indisponível", sem tentar de novo por conta própria. A falha NÃO SHALL ficar guardada. Durante
30 s depois dela, o mesmo servidor NÃO SHALL perguntar de novo por aquela lista; passado esse tempo, a leitura seguinte SHALL
perguntar. Acertar a data do servidor NÃO SHALL mudar esse intervalo.

#### Scenario: O banco responde com erro

- **WHEN** o banco responde à leitura com o erro de serviço fora do ar, e não há resposta guardada
- **THEN** a leitura devolve "indisponível" sem esperar, e o banco recebeu um pedido só

#### Scenario: O endereço não aceita conexão

- **WHEN** a leitura aponta para um endereço que recusa a conexão, e não há resposta guardada
- **THEN** a leitura devolve "indisponível" sem esperar o tempo limite

#### Scenario: Outra visita logo depois da falha

- **WHEN** uma leitura falhou há menos de 30 s, e a mesma lista é lida de novo no mesmo servidor
- **THEN** a leitura devolve na hora a última resposta boa ou, sem ela, "indisponível"
- **AND** o banco não recebe pedido

#### Scenario: Só uma das listas falhou

- **WHEN** a leitura dos eventos falhou há menos de 30 s, e a das notícias não
- **THEN** a leitura das notícias pergunta ao banco normalmente

#### Scenario: O banco volta

- **WHEN** uma leitura falhou e, na primeira depois dos 30 s, o banco já responde
- **THEN** essa leitura devolve "disponível", com os itens

### Requirement: Quem chama pode esperar menos que o tempo limite

Quem chama a leitura MAY pedir uma espera menor que o tempo limite. Passada a espera, contada da chegada de quem chama, a leitura
SHALL devolver "indisponível", e o pedido ao banco SHALL continuar até responder ou até o tempo limite, para que a resposta boa
fique guardada para a leitura seguinte. Isso SHALL valer também para quem espera um pedido que outra visita começou. Sem espera
pedida, o tempo limite SHALL continuar o de antes.

#### Scenario: A resposta chega depois da espera

- **WHEN** quem chama espera 1,5 s, e o banco responde em 3 s
- **THEN** a leitura devolve "indisponível" em 1,5 s, e o pedido não é cancelado
- **AND** a leitura seguinte, feita depois da resposta, devolve os itens sem esperar o banco

#### Scenario: A resposta não chega

- **WHEN** quem chama espera 1,5 s, e o banco não responde
- **THEN** o pedido é cancelado no tempo limite da leitura, e nenhum erro sai sem tratamento
- **AND** o registro do servidor diz o tipo da falha, sem a mensagem do banco nem nenhum valor de configuração

#### Scenario: O pedido já estava em curso

- **WHEN** alguém chega com espera de 1,5 s quando o pedido da mesma lista já corre há 1 s, e o banco não responde
- **THEN** essa pessoa recebe "indisponível" 1,5 s depois de chegar, sem um segundo pedido ao banco

#### Scenario: Sem espera pedida

- **WHEN** a página de Notícias ou a de Eventos lê o banco, e ele demora 3 s
- **THEN** a página espera e chega com os itens, como antes
