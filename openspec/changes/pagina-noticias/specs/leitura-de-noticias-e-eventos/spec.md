## ADDED Requirements

### Requirement: A leitura das notícias traz a categoria e a fonte, e filtra por categoria

A leitura das notícias SHALL devolver a categoria e a fonte de cada notícia. Quem chama MAY pedir uma das duas categorias;
nesse caso a leitura SHALL devolver só as notícias dela, com o mesmo filtro de publicadas, a mesma ordem e o mesmo limite,
contado dentro da categoria. Sem categoria pedida, a leitura SHALL devolver as das duas.

#### Scenario: Pedir uma categoria

- **WHEN** há notícias publicadas nas duas categorias e quem chama pede uma
- **THEN** a leitura devolve só as daquela categoria, das mais novas para as mais antigas

#### Scenario: O limite dentro da categoria

- **WHEN** quem chama pede 2 notícias de uma categoria que tem 3, e a outra tem notícias mais novas
- **THEN** a leitura devolve as 2 mais recentes da categoria pedida

#### Scenario: Sem categoria

- **WHEN** quem chama não pede categoria
- **THEN** a leitura devolve notícias das duas categorias, cada uma com a categoria e a fonte

#### Scenario: Categoria sem notícia

- **WHEN** o banco responde e a categoria pedida não tem notícia publicada
- **THEN** a leitura diz que está disponível, com nenhum item, e não "indisponível"
