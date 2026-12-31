## MODIFIED Requirements

### Requirement: No banco, a foto e a descrição andam juntas

O banco SHALL recusar uma notícia com foto e sem descrição, ou com descrição e sem foto. A descrição SHALL ter de 1 a 200 caracteres, e não só espaços. A mesma
foto NÃO SHALL servir a duas notícias. O endereço de imagem antigo NÃO SHALL existir no banco, e a retirada dele SHALL ser recusada enquanto houver algum valor gravado.

#### Scenario: Só um dos dois

- **WHEN** uma conta da diretoria grava, direto no banco, só a foto, só a descrição, uma descrição só de espaços ou uma de 201 caracteres
- **THEN** o banco recusa cada uma

#### Scenario: A mesma foto em duas notícias

- **WHEN** uma conta da diretoria grava numa notícia a foto que outra já usa
- **THEN** o banco recusa

#### Scenario: O endereço de imagem antigo

- **WHEN** quem visita pede a coluna antiga de imagem, ou uma conta da diretoria tenta gravar nela, direto no banco
- **THEN** o banco responde que ela não existe, e nada é gravado

#### Scenario: Ainda há um endereço antigo gravado

- **WHEN** a retirada da coluna roda num banco em que uma notícia tem valor nela
- **THEN** ela para com uma mensagem que diz quantas notícias têm valor, sem mostrar nenhum
- **AND** a coluna, os valores e a lista de migrações ficam como estavam

#### Scenario: A versão anterior do portal

- **WHEN** o banco já mudou, e o portal no ar ainda é o de antes
- **THEN** as páginas e o painel dessa versão continuam funcionando
