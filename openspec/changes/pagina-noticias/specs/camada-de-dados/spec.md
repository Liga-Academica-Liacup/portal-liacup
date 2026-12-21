## ADDED Requirements

### Requirement: A notícia tem uma categoria fechada e uma fonte opcional, que o público lê e não grava

Toda notícia SHALL ter uma categoria, entre exatamente dois valores, um para as notícias da liga e outro para as do campo
dos cuidados paliativos no geral, e MAY ter uma fonte, em texto curto. O público SHALL ler as duas só nas notícias
publicadas e não arquivadas, e NÃO SHALL gravá-las. O verificador de acesso SHALL conhecer as duas pelo nome, e os tipos
SHALL descrevê-las.

#### Scenario: Uma notícia sem categoria ou com categoria desconhecida

- **WHEN** alguém com permissão de escrita grava uma notícia sem categoria, ou com um valor fora dos dois
- **THEN** o banco recusa a gravação

#### Scenario: O público lê a categoria e a fonte

- **WHEN** quem visita lê, com a chave publicável, uma notícia publicada e não arquivada
- **THEN** recebe a categoria e a fonte dela

#### Scenario: O público tenta gravar

- **WHEN** quem visita tenta, com a chave publicável, inserir uma notícia ou alterar a categoria ou a fonte de uma
- **THEN** o banco recusa, e nada muda

#### Scenario: O verificador e os tipos

- **WHEN** o verificador de acesso roda no banco local e no projeto de teste
- **THEN** termina VERIFICADO, com a concessão de leitura das duas colunas na lista nominal
- **AND** os tipos conferem com o esquema

#### Scenario: Os dados de exemplo

- **WHEN** os dados de exemplo são carregados
- **THEN** há notícias de exemplo nas duas categorias, marcadas como exemplo, e carregar de novo não muda a quantidade de
  linhas
