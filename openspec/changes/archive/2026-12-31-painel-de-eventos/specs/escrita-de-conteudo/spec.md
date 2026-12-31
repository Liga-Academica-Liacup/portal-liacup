# escrita-de-conteudo

## ADDED Requirements

### Requirement: O fim do evento é conferido no servidor antes de gravar

O fim de um evento SHALL ser montado a partir do dia do evento e da hora de fim, no horário de Brasília, pelas mesmas regras do início. O servidor SHALL recusar, antes de
qualquer pedido ao banco, o fim igual ao início ou antes dele, o fim sem hora de início e a hora que não existe. O evento sem fim SHALL ser aceito.

#### Scenario: O fim depois do início

- **WHEN** a diretoria informa o dia 22 de agosto de 2027, das 19h00 às 21h00
- **THEN** o evento é gravado, com o fim duas horas depois do início

#### Scenario: O fim que não vale

- **WHEN** o pedido traz o fim igual ao início, antes dele, ou sem hora de início
- **THEN** nada é gravado, o banco não recebe pedido, e o resultado diz o campo

#### Scenario: Apagar o fim

- **WHEN** a diretoria edita um evento que tem fim e deixa a hora de fim em branco
- **THEN** o evento fica sem fim, e o início não muda

## MODIFIED Requirements

### Requirement: A alteração só aceita coleção e campo com contrato

A alteração de notícias e de eventos SHALL aceitar só os campos de uma lista fechada por coleção, cada um com tipo e tamanho, conferidos no
servidor antes de qualquer pedido ao banco. Campo ou coleção fora da lista SHALL recusar tudo, dizendo o campo. A marca de publicado NÃO
SHALL mudar por aqui, e o item arquivado NÃO SHALL ser alterado. Arquivar e restaurar SHALL valer nas onze coleções e, nas notícias, seguir
a regra de mudar a situação.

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

- **WHEN** alguém da diretoria arquiva ou restaura um item de qualquer uma das outras dez coleções, que não são a das notícias
- **THEN** o item é arquivado ou restaurado, e nenhum outro campo dele muda por esse pedido

### Requirement: Criar passa pela mesma conferência da alteração

A criação de conteúdo SHALL aceitar só os campos da lista fechada da coleção, com os mesmos tipos e tamanhos da alteração, conferidos no servidor
antes de qualquer pedido ao banco. Faltando um campo obrigatório, a criação inteira SHALL ser recusada. O identificador, a autoria e as datas de
criação e de alteração SHALL ser do banco, e o identificador da foto, do servidor: nunca do pedido. A falha SHALL dizer um motivo da mesma lista
fechada, com cada campo recusado.

#### Scenario: Os campos dentro da lista

- **WHEN** alguém da diretoria cria uma notícia com título, categoria, resumo e data, dentro dos tamanhos
- **THEN** ela é gravada, não publicada e não arquivada, com a autoria da conta que a criou

#### Scenario: Um evento dentro da lista

- **WHEN** alguém da diretoria cria um evento com título e data, dentro dos tamanhos
- **THEN** ele é gravado, não publicado e não arquivado, com a autoria da conta que o criou

#### Scenario: Um campo obrigatório falta

- **WHEN** a criação chega sem título ou sem categoria
- **THEN** nada é gravado, o banco não recebe pedido, e o resultado diz os campos que faltam

#### Scenario: Um campo que é do banco

- **WHEN** a criação traz o identificador, a autoria ou a data de criação
- **THEN** nada é gravado, e o banco não recebe pedido

#### Scenario: Uma notícia que já nasceria publicada

- **WHEN** a criação de uma notícia traz a marca de publicada
- **THEN** nada é gravado, e o banco não recebe pedido

#### Scenario: Um evento que já nasceria publicado

- **WHEN** a criação de um evento traz a marca de publicado
- **THEN** nada é gravado, e o banco não recebe pedido

#### Scenario: O pedido escolhe a foto de outra notícia

- **WHEN** alguém com sessão manda direto o pedido de criar ou de editar com o identificador de uma foto que já existe
- **THEN** esse valor não é usado, e nenhuma notícia passa a apontar para ela por esse pedido

#### Scenario: Uma coleção sem contrato

- **WHEN** alguém tenta criar um item numa coleção que ainda não tem lista
- **THEN** a criação é recusada, e o banco não recebe pedido

#### Scenario: Uma conta sem papel

- **WHEN** uma conta sem papel da diretoria tenta criar direto no banco
- **THEN** o banco recusa, e nada é gravado
