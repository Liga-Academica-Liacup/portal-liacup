# leitura-de-noticias-e-eventos

## ADDED Requirements

### Requirement: A leitura pública pergunta ao banco uma vez só

Cada leitura de notícias ou de eventos SHALL fazer no máximo um pedido ao banco. Quando ele falha, a leitura SHALL devolver
"indisponível" logo, sem tentar de novo por conta própria. A falha NÃO SHALL ficar guardada: a leitura seguinte SHALL
perguntar de novo.

#### Scenario: O banco responde com erro

- **WHEN** o banco responde à leitura com o erro de serviço fora do ar
- **THEN** a leitura devolve "indisponível" sem esperar, e o banco recebeu um pedido só

#### Scenario: O endereço não aceita conexão

- **WHEN** a leitura aponta para um endereço que recusa a conexão
- **THEN** a leitura devolve "indisponível" sem esperar o tempo limite

#### Scenario: O banco volta

- **WHEN** uma leitura falhou e, na seguinte, o banco já responde
- **THEN** a leitura seguinte devolve "disponível", com os itens

### Requirement: Quem chama pode esperar menos que o tempo limite

Quem chama a leitura MAY pedir uma espera menor que o tempo limite. Passada a espera, a leitura SHALL devolver "indisponível",
e o pedido ao banco SHALL continuar até responder ou até o tempo limite, para que a resposta boa fique guardada para a leitura
seguinte. Sem espera pedida, o tempo limite SHALL continuar o de antes.

#### Scenario: A resposta chega depois da espera

- **WHEN** quem chama espera 1,5 s, e o banco responde em 3 s
- **THEN** a leitura devolve "indisponível" em 1,5 s, e o pedido não é cancelado
- **AND** a leitura seguinte, feita depois da resposta, devolve os itens sem esperar o banco

#### Scenario: A resposta não chega

- **WHEN** quem chama espera 1,5 s, e o banco não responde
- **THEN** o pedido é cancelado no tempo limite da leitura, e nenhum erro sai sem tratamento
- **AND** o registro do servidor diz o tipo da falha, sem a mensagem do banco nem nenhum valor de configuração

#### Scenario: Sem espera pedida

- **WHEN** a página de Notícias ou a de Eventos lê o banco, e ele demora 3 s
- **THEN** a página espera e chega com os itens, como antes
