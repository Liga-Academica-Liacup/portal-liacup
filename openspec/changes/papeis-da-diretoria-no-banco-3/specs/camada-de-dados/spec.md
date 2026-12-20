## ADDED Requirements

### Requirement: A verificação de acesso lê todo esquema que a API expõe

A verificação de acesso SHALL ler as tabelas, visões, funções, políticas e privilégios de todo esquema que a API do banco
expõe, além do esquema privado, e SHALL compará-los com a lista nominal. Esquema exposto que a verificação não conhece SHALL
fazê-la falhar. A saída SHALL dizer quais esquemas leu e quantos objetos achou em cada um.

#### Scenario: Uma tabela sem controle de acesso num esquema exposto que não é o principal

- **WHEN** o banco tem, num esquema exposto pela API além do principal, uma tabela sem controle de acesso por linha
- **THEN** a verificação falha e nomeia a tabela e o esquema

#### Scenario: A API passa a expor um esquema novo

- **WHEN** a API do banco expõe um esquema que a verificação não traz na sua lista de esquemas
- **THEN** a verificação falha e nomeia o esquema
- **AND** se não der para saber o que a API expõe, ela diz isso na saída e lê a lista que conhece, sem dizer que leu a
  lista do banco

#### Scenario: O banco sem defeito

- **WHEN** todo esquema exposto e o esquema privado estão iguais à lista nominal
- **THEN** a verificação termina verificada
- **AND** a saída cita cada esquema lido, com a contagem de objetos

### Requirement: A regra do papel vale para visão e para função

Visão num esquema exposto que o público ou uma conta alcança SHALL rodar com os direitos de quem consulta, para valerem as
políticas das tabelas. Visão materializada num esquema exposto SHALL não ser alcançável pelo público nem por conta.
Função num esquema exposto que roda com o poder do dono SHALL não ser executável pelo público nem por conta. A verificação
SHALL falhar em cada caso, mesmo com o objeto na lista nominal, salvo exceção nomeada com motivo.

#### Scenario: Uma visão roda com o poder do dono

- **WHEN** uma visão num esquema exposto, que o público ou uma conta autenticada pode ler, roda com os direitos do dono
- **THEN** a verificação falha e nomeia a visão, mesmo que ela conste na lista nominal

#### Scenario: Uma visão materializada aberta à API

- **WHEN** uma visão materializada num esquema exposto pode ser lida pelo público ou por uma conta autenticada
- **THEN** a verificação falha e nomeia a visão

#### Scenario: Uma função com o poder do dono, executável pela API

- **WHEN** uma função num esquema exposto roda com o poder do dono e pode ser executada pelo público ou por uma conta
  autenticada
- **THEN** a verificação falha e nomeia a função, mesmo que ela conste na lista nominal

#### Scenario: A exceção nomeada

- **WHEN** um desses objetos está na lista de exceções, com o motivo escrito
- **THEN** a verificação não falha por ele
- **AND** a saída o mostra como exceção, com o motivo

#### Scenario: Visão e função que respeitam as políticas

- **WHEN** a visão roda com os direitos de quem consulta, ou a função roda com os direitos de quem chama
- **THEN** a regra do papel não falha por elas

### Requirement: A verificação acusa a entrada GraphQL ligada

A verificação de acesso SHALL falhar quando a entrada GraphQL do banco estiver ligada, porque ela abre uma segunda porta
de leitura que a verificação não confere. A saída SHALL dizer, em todo resultado verificado, que a entrada GraphQL está
desligada.

#### Scenario: Alguém liga o GraphQL

- **WHEN** a entrada GraphQL é ligada no banco verificado
- **THEN** a verificação falha e diz que a entrada GraphQL está ligada

#### Scenario: O GraphQL desligado

- **WHEN** a entrada GraphQL está desligada e o resto do banco confere com a lista nominal
- **THEN** a verificação termina verificada
- **AND** a saída diz que a entrada GraphQL está desligada
