# Delta · escrita-de-conteudo

## ADDED Requirements

### Requirement: Mudar a situação da notícia confere a versão e a situação de partida

Publicar, tirar do ar, arquivar e restaurar uma notícia SHALL conferir, no mesmo comando que grava, a versão que a pessoa viu e a situação de partida
da ação. Se uma das duas não bater, nada SHALL ser gravado, e o motivo SHALL ser "conflito". Arquivar e restaurar SHALL deixar a notícia não
publicada. Nenhum outro campo SHALL mudar.

#### Scenario: Cada ação com cada situação

- **WHEN** os testes pedem as quatro ações sobre um rascunho, uma publicada e uma arquivada, com a versão certa
- **THEN** só acontecem publicar o rascunho, tirar do ar a publicada, arquivar as duas e restaurar a arquivada
- **AND** nas outras sete combinações, o motivo é "conflito", e a notícia fica como estava

#### Scenario: A versão antiga

- **WHEN** a ação chega com a versão de antes de outra mudança
- **THEN** nada é gravado, e o motivo é "conflito"

#### Scenario: Uma conta sem papel

- **WHEN** uma conta sem papel da diretoria, ou ninguém com sessão, tenta mudar a situação direto no banco
- **THEN** a notícia fica como estava

## MODIFIED Requirements

### Requirement: A alteração só aceita coleção e campo com contrato

A alteração de notícias e de eventos SHALL aceitar só os campos de uma lista fechada por coleção, cada um com tipo e tamanho,
conferidos no servidor antes de qualquer pedido ao banco. Campo ou coleção fora da lista SHALL recusar a alteração inteira, dizendo o
campo. Arquivar e restaurar SHALL valer nas onze coleções e, nas notícias, SHALL seguir a regra de mudar a situação.

#### Scenario: Todos os campos têm contrato

- **WHEN** alguém da diretoria altera o título e o resumo de uma notícia, dentro dos tamanhos
- **THEN** a alteração é gravada

#### Scenario: Um campo fora da lista

- **WHEN** a alteração traz um campo permitido e outro fora da lista, como a autoria
- **THEN** nada é gravado, e o banco não recebe pedido
- **AND** o resultado diz qual campo foi recusado

#### Scenario: Um valor fora do tipo ou do tamanho

- **WHEN** a alteração traz um texto acima do limite, um endereço que não é `https` ou não tem domínio, ou um valor de outro tipo
- **THEN** nada é gravado, e o resultado diz o campo

#### Scenario: Uma coleção sem contrato

- **WHEN** alguém tenta alterar os campos de uma coleção que ainda não tem lista
- **THEN** a alteração é recusada, e o banco não recebe pedido

#### Scenario: Arquivar numa coleção sem contrato

- **WHEN** alguém da diretoria arquiva ou restaura um item de qualquer uma das outras dez coleções, que não são a das notícias
- **THEN** o item é arquivado ou restaurado, e nenhum outro campo dele muda por esse pedido
