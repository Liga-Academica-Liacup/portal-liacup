## ADDED Requirements

### Requirement: A chave secreta de produção só é usada pelo Gabriel, no terminal dele

Os comandos de produção SHALL usar a chave secreta só do terminal, e nunca a de um arquivo. Nenhum agente SHALL passá-la do arquivo
para o terminal.

#### Scenario: O Gabriel precisa contar, conferir ou purgar em produção

- **WHEN** ele passa a chave para o terminal dele, com as sessões de agente fechadas
- **THEN** o comando roda com ela, sem mostrá-la

#### Scenario: A chave aceita está no arquivo

- **WHEN** um comando de produção roda com a chave só no arquivo em que o aceite a permite
- **THEN** ele não a usa, termina como não executado e nenhum pedido é feito

#### Scenario: Uma chave está em outro lugar

- **WHEN** um comando de produção encontra uma chave secreta em outro nome ou em outro arquivo
- **THEN** ele termina como não executado, sem nenhum pedido ao banco, e nomeia a variável e o arquivo, sem o valor

### Requirement: Só a chave de produção aceita pelo Gabriel fica na máquina dos agentes

Uma chave secreta que não é a do projeto de teste SHALL parar o ciclo, a não ser a que o Gabriel aceitou por escrito, num único nome e
num único arquivo, com a linha no registro da change. Em cada entrega em produção, o gestor SHALL perguntar a ele se ela fica até a
seguinte.

#### Scenario: A conferência encontra a chave aceita

- **WHEN** a chave está no nome e no arquivo do aceite, uma vez só, e o registro da change cita o aceite
- **THEN** a conferência do ambiente local a mostra como aceita, sem o valor, e segue

#### Scenario: A conferência encontra uma chave sem aceite

- **WHEN** uma chave secreta aparece em outro nome, em outro arquivo, repetida, ou sem a linha no registro da change
- **THEN** a conferência termina com erro e nomeia a variável e o arquivo, sem o valor
- **AND** o próximo agente não é chamado

#### Scenario: Uma entrega vai a produção

- **WHEN** uma entrega em produção é preparada
- **THEN** o gestor pergunta ao Gabriel se a chave fica até a entrega seguinte, e a resposta literal é registrada
- **AND** na entrega final a chave é excluída no painel do banco

## MODIFIED Requirements

### Requirement: A incorporação só acontece com o CI verde e o Portão 2 aprovado pelo gestor

O líder técnico SHALL incorporar a change só com o CI da alteração proposta verde e o Portão 2
aprovado pelo gestor na ponte, e, em change de tela, com a conferência dos cabeçalhos da prévia
registrada e commitada antes. A versão principal SHALL exigir também a aprovação do Gabriel na
hospedagem do repositório, dada por uma conta que não é a dos agentes. Depois da incorporação, SHALL
conferir o CI da versão principal e registrá-lo na entrega, e a branch da change SHALL ser apagada,
local e remota.

#### Scenario: O Portão 2 foi aprovado e o CI está verde

- **WHEN** o gestor aprova o Portão 2 na ponte, o CI da alteração proposta está verde e o Gabriel
  aprovou a alteração na hospedagem
- **THEN** o líder técnico incorpora a alteração com commit de merge, sem dispensa de administrador

#### Scenario: Falta uma das condições

- **WHEN** o CI da alteração proposta não está verde, o Portão 2 não foi aprovado, ou, em change de
  tela, a conferência dos cabeçalhos da prévia não está registrada e commitada
- **THEN** o líder técnico não incorpora, e a entrega diz o que falta

#### Scenario: A proteção da versão principal pede aprovação de revisor

- **WHEN** a alteração proposta ainda não tem a aprovação do Gabriel na hospedagem
- **THEN** a hospedagem recusa a incorporação feita com a credencial dos agentes
- **AND** o líder técnico não incorpora e pede a aprovação ao Gabriel, numa linha própria da entrega

#### Scenario: Um commit entra depois da aprovação do Gabriel

- **WHEN** a branch recebe um commit novo depois de ele aprovar
- **THEN** a aprovação cai, e a incorporação volta a ser recusada até ele aprovar de novo

#### Scenario: Depois da incorporação

- **WHEN** a alteração proposta é incorporada
- **THEN** o líder técnico confere, só por leitura, o CI da versão principal em todos os jobs, e
  registra o resultado na entrega
- **AND** vermelho na versão principal vira correção imediata, antes de qualquer outra change

#### Scenario: A branch da change depois da incorporação

- **WHEN** a incorporação termina
- **THEN** a branch da change é apagada na cópia local e no remoto
- **AND** nenhuma branch não incorporada é apagada

### Requirement: A contagem do banco tem dono e momento

O Gabriel SHALL rodar a contagem do banco, com a chave no terminal dele, e o líder técnico SHALL registrar a saída na
change, antes da incorporação de toda change que crie conta ou grave dado pessoal em produção, e antes de cada
release. Contagem não medida, ou diferente da esperada, SHALL parar o ciclo e ir ao gestor.

#### Scenario: Uma change vai gravar dado pessoal em produção

- **WHEN** uma change que cria conta ou grava dado pessoal em produção está pronta para ser incorporada
- **THEN** o líder técnico pede a contagem ao Gabriel antes, e a saída fica no registro da change

#### Scenario: Uma release vai ao ar

- **WHEN** uma release está para ir ao ar
- **THEN** o Gabriel roda a contagem, e o líder técnico registra a saída, junto com a conferência da lista de
  dispensa

#### Scenario: A contagem não sai como esperado

- **WHEN** a contagem não é medida, ou dá um número diferente do esperado
- **THEN** o líder técnico não incorpora nem publica, e leva a saída ao gestor
