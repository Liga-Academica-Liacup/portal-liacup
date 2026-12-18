# Spec delta · equipe-de-agentes

## MODIFIED Requirements

### Requirement: A ferramenta da hospedagem só lê, abre a alteração proposta e incorpora sem dispensa

A ferramenta da hospedagem SHALL rodar só nas formas de uma lista fechada: ler alteração
proposta, verificações, execuções do CI e os logs delas, o estado da autenticação sem o token, e
consultar a API só por leitura; e, só pelo líder técnico, abrir a alteração proposta da branch atual
e incorporá-la com commit de merge, presa a um commit e sem dispensa de administrador. O resto SHALL
ser recusado.

#### Scenario: Uma consulta à API que escreve

- **WHEN** um agente manda uma consulta à API com método diferente de leitura, com campo ou corpo
  que muda o método, ou à consulta de grafo
- **THEN** a barreira recusa

#### Scenario: A incorporação com dispensa ou por outro método

- **WHEN** o líder técnico manda incorporar com dispensa de administrador, de forma automática, por
  compressão ou por reaplicação dos commits
- **THEN** a barreira recusa

#### Scenario: A incorporação sem o commit aprovado no comando

- **WHEN** o líder técnico manda incorporar sem dizer o commit, ou com um identificador que não tem
  exatamente 40 caracteres hexadecimais minúsculos
- **THEN** a barreira recusa, e a resposta mostra a forma aceita
- **AND** a mesma incorporação com o identificador completo, na forma aceita, passa pela barreira

#### Scenario: O token aparece

- **WHEN** um agente manda imprimir o token da autenticação, por comando próprio ou por opção do
  estado da autenticação
- **THEN** a barreira recusa
- **AND** o estado da autenticação sem o token roda e mostra a conta

#### Scenario: Segredo, variável, repositório, fluxo ou versão

- **WHEN** um agente manda mexer em segredo, variável, configuração do repositório, fluxo do CI ou
  versão publicada pela ferramenta da hospedagem
- **THEN** a barreira recusa

#### Scenario: Outro repositório

- **WHEN** um comando da ferramenta da hospedagem indica outro repositório ou outro servidor
- **THEN** a barreira recusa

#### Scenario: As leituras

- **WHEN** o líder técnico lista as execuções do CI, vê uma execução ou o log de um job, ou vê a
  alteração proposta e as verificações dela
- **THEN** o comando roda
- **AND** a saída vai à entrega com todo valor que pareça segredo mascarado

### Requirement: A incorporação é presa ao commit aprovado e à versão principal

Antes de incorporar, o líder técnico SHALL ler o commit de topo e a base da alteração proposta. Ele
SHALL incorporar só com a base igual à versão principal e com o commit aprovado no Portão 2 escrito
no próprio comando, para a hospedagem recusar se o topo for outro. Depois de incorporar, SHALL ler de
novo a alteração proposta e comparar com o commit aprovado.

#### Scenario: O commit de topo mudou depois do Portão 2

- **WHEN** o commit de topo lido difere do aprovado no Portão 2
- **THEN** o líder técnico não incorpora
- **AND** a entrega mostra os dois identificadores e pede de novo o Portão 2

#### Scenario: Um commit chega entre a leitura e a incorporação

- **WHEN** o commit de topo da alteração proposta, na hora da incorporação, difere do que está escrito
  no comando
- **THEN** a hospedagem recusa a incorporação, e a versão principal fica igual à de antes
- **AND** o líder técnico para e leva a recusa ao gestor

#### Scenario: A ferramenta instalada não sabe prender ao commit

- **WHEN** a ferramenta da hospedagem instalada não reconhece a opção que prende a incorporação ao
  commit
- **THEN** nada é incorporado, e o líder técnico para e leva ao gestor
- **AND** a forma sem o commit continua recusada

#### Scenario: A base não é a versão principal

- **WHEN** a base da alteração proposta é outro ramo, inclusive o de homologação
- **THEN** o líder técnico não incorpora e avisa o gestor

#### Scenario: Commit e base conferem

- **WHEN** o commit de topo é o aprovado, a base é a versão principal e as outras condições da
  incorporação estão cumpridas
- **THEN** o líder técnico incorpora, e registra as duas leituras na entrega

#### Scenario: A alteração proposta é lida de novo depois da incorporação

- **WHEN** a incorporação termina
- **THEN** o líder técnico lê o commit de topo e o commit de incorporação, compara o de topo com o
  aprovado no Portão 2 e registra os dois na entrega
- **AND** se o commit de topo for diferente do aprovado, avisa o gestor na hora
