# escrita-de-conteudo Specification

## Purpose
O que o servidor do portal confere antes de gravar conteúdo no banco: a lista fechada de coleções e
campos, a data e a hora do evento, e o motivo da falha dito sem repetir o texto do banco.

## Requirements

### Requirement: A alteração só aceita coleção e campo com contrato

A alteração de notícias e de eventos SHALL aceitar só os campos de uma lista fechada por coleção, cada um com tipo e tamanho,
conferidos no servidor antes de qualquer pedido ao banco. Campo ou coleção fora da lista SHALL recusar a alteração inteira, dizendo o
campo. Arquivar e restaurar SHALL continuar valendo nas onze coleções.

#### Scenario: Todos os campos têm contrato

- **WHEN** alguém da diretoria altera o título e o resumo de uma notícia, dentro dos tamanhos
- **THEN** a alteração é gravada

#### Scenario: Um campo fora da lista

- **WHEN** a alteração traz um campo permitido e outro fora da lista, como a autoria
- **THEN** nada é gravado, e o banco não recebe pedido
- **AND** o resultado diz qual campo foi recusado

#### Scenario: Um valor fora do tipo ou do tamanho

- **WHEN** a alteração traz um texto acima do limite, um endereço que não é `https`, ou um valor de outro tipo
- **THEN** nada é gravado, e o resultado diz o campo

#### Scenario: Uma coleção sem contrato

- **WHEN** alguém tenta alterar os campos de uma coleção que ainda não tem lista
- **THEN** a alteração é recusada, e o banco não recebe pedido

#### Scenario: Arquivar numa coleção sem contrato

- **WHEN** alguém da diretoria arquiva ou restaura um item de qualquer uma das onze coleções
- **THEN** o item é arquivado ou restaurado, e nenhum outro campo dele muda por esse pedido

### Requirement: A escrita que falha diz um motivo, e não a mensagem do banco

A escrita que não acontece SHALL devolver um motivo de uma lista fechada: conflito, recusada, inválida ou indisponível. O resultado e o
registro do servidor NÃO SHALL trazer a mensagem do banco, e o registro NÃO SHALL trazer o conteúdo escrito.

#### Scenario: Outra pessoa salvou antes

- **WHEN** alguém salva uma versão que já foi alterada por outra pessoa
- **THEN** o motivo é "conflito", e o que a pessoa tentou salvar volta com o resultado

#### Scenario: O banco nega a permissão

- **WHEN** o banco responde que a conta não tem permissão para a escrita
- **THEN** o motivo é "recusada"

#### Scenario: Uma restrição do banco

- **WHEN** o banco recusa o valor por uma restrição da tabela
- **THEN** o motivo é "inválida"

#### Scenario: O banco fora do ar

- **WHEN** o banco não responde, ou responde com um erro de outro tipo
- **THEN** o motivo é "indisponível"

#### Scenario: O que fica no registro

- **WHEN** uma escrita falha por qualquer motivo
- **THEN** o registro do servidor tem uma linha fixa, com a coleção e o motivo
- **AND** não traz a mensagem do banco, o conteúdo nem valor de configuração

### Requirement: A data do evento é montada no horário de Brasília

A data de um evento a gravar SHALL ser montada a partir do dia e da hora de Brasília, pelas regras de fuso em vigor naquele dia, em
qualquer fuso do servidor. Evento sem hora SHALL ser gravado às 00h00 de Brasília, que o site mostra sem hora. Dia ou hora que não
existe SHALL ser recusado.

#### Scenario: Dia e hora informados

- **WHEN** a diretoria informa o dia 22 de agosto de 2027 e a hora 19h00
- **THEN** o site mostra esse evento no dia 22 de agosto, às 19h00

#### Scenario: Só o dia

- **WHEN** a diretoria informa só o dia
- **THEN** o site mostra o evento naquele dia, sem hora

#### Scenario: Uma data com horário de verão

- **WHEN** a data cai num período em que Brasília estava ou está em horário de verão
- **THEN** a hora mostrada é a informada, sem uma hora de diferença

#### Scenario: Uma data que não existe

- **WHEN** a data informada é 30 de fevereiro
- **THEN** ela é recusada, e nenhuma outra data é gravada no lugar
