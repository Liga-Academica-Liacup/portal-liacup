## ADDED Requirements

### Requirement: Mudar a situação do evento confere a versão e a situação de partida

Publicar, tirar do ar, arquivar e restaurar um evento SHALL conferir, no mesmo comando que grava, a versão que a pessoa viu e a situação de partida da ação. Se uma das
duas não bater, nada SHALL ser gravado, e o motivo SHALL ser "conflito". Arquivar e restaurar SHALL deixar o evento não publicado. Nenhum outro campo SHALL mudar.

#### Scenario: Cada ação com cada situação do evento

- **WHEN** os testes pedem as quatro ações sobre um rascunho, um publicado e um arquivado, com a versão certa
- **THEN** só acontecem publicar o rascunho, tirar do ar o publicado, arquivar os dois e restaurar o arquivado
- **AND** nas outras sete combinações, o motivo é "conflito", e o evento fica como estava

#### Scenario: A versão antiga do evento

- **WHEN** a ação chega com a versão de antes de outra mudança
- **THEN** nada é gravado, e o motivo é "conflito"

#### Scenario: Um evento mudado por uma conta sem papel

- **WHEN** uma conta sem papel da diretoria, ou ninguém com sessão, tenta mudar a situação direto no banco
- **THEN** o evento fica como estava

## MODIFIED Requirements

### Requirement: A alteração só aceita coleção e campo com contrato

A alteração de notícias e de eventos SHALL aceitar só os campos de uma lista fechada por coleção, cada um com tipo e tamanho, conferidos no
servidor antes de qualquer pedido ao banco. Campo ou coleção fora da lista SHALL recusar tudo, dizendo o campo. A marca de publicado NÃO
SHALL mudar por aqui, e o item arquivado NÃO SHALL ser alterado. Arquivar e restaurar SHALL valer nas onze coleções e, nas notícias e nos
eventos, seguir a regra de mudar a situação.

#### Scenario: Todos os campos têm contrato

- **WHEN** alguém da diretoria altera o título e o resumo de uma notícia, ou o tipo, o fim e a observação de um evento, dentro dos tamanhos
- **THEN** a alteração é gravada

#### Scenario: Um campo fora da lista

- **WHEN** a alteração traz um campo permitido e outro fora da lista, como a autoria
- **THEN** nada é gravado, e o banco não recebe pedido
- **AND** o resultado diz qual campo foi recusado

#### Scenario: A marca de publicada numa notícia

- **WHEN** a alteração de uma notícia traz a marca de publicada junto com campos permitidos
- **THEN** nada é gravado, e o banco não recebe pedido
- **AND** essa marca só muda pela regra de mudar a situação

#### Scenario: A marca de publicado num evento

- **WHEN** a alteração de um evento traz a marca de publicado junto com campos permitidos
- **THEN** nada é gravado, e o banco não recebe pedido
- **AND** essa marca só muda pela regra de mudar a situação

#### Scenario: Um item arquivado

- **WHEN** alguém altera os campos de uma notícia ou de um evento arquivado, com a versão certa
- **THEN** nada é gravado, e o motivo é "conflito"

#### Scenario: Um valor fora do tipo ou do tamanho

- **WHEN** a alteração traz um texto acima do limite, um endereço que não é `https`, não tem domínio ou traz usuário ou senha, um identificador de foto
  malformado, ou um valor de outro tipo
- **THEN** nada é gravado, e o resultado diz o campo

#### Scenario: Uma coleção sem contrato

- **WHEN** alguém tenta alterar os campos de uma coleção que ainda não tem lista
- **THEN** a alteração é recusada, e o banco não recebe pedido

#### Scenario: Arquivar numa coleção sem contrato

- **WHEN** alguém da diretoria arquiva ou restaura um item de qualquer uma das outras nove coleções, que não são a das notícias nem a dos eventos
- **THEN** o item é arquivado ou restaurado, e nenhum outro campo dele muda por esse pedido
