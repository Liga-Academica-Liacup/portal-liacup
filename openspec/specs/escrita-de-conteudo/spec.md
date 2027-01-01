# escrita-de-conteudo Specification

## Purpose
O que o servidor do portal confere antes de gravar conteúdo no banco: a lista fechada de coleções e
campos, a data e a hora do evento, e o motivo da falha dito sem repetir o texto do banco.

## Requirements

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

### Requirement: A ação que grava conteúdo recusa o pedido que não diz de onde veio

Toda ação do painel que grava conteúdo SHALL conferir, depois da sessão e antes de qualquer pedido de escrita, se o pedido traz a origem. Sem ela,
NÃO SHALL gravar nada, e a tela SHALL dizer que não foi possível salvar. Entrar, sair, pedir o link e trocar a senha NÃO SHALL mudar por esta regra.

#### Scenario: O pedido sem origem

- **WHEN** alguém com sessão manda direto o pedido de criar ou de editar uma notícia sem o cabeçalho de origem
- **THEN** nada é gravado
- **AND** o que foi digitado volta na resposta, com um aviso, sem detalhe técnico

#### Scenario: O pedido de outra origem

- **WHEN** uma página em outro endereço do mesmo domínio, como o `www`, envia o formulário de criar ou de editar, com a sessão aberta
- **THEN** nada é gravado, e a sessão continua como estava

#### Scenario: O pedido da própria tela

- **WHEN** a pessoa salva pela tela do painel, com ou sem JavaScript
- **THEN** o pedido traz a origem, e a notícia é gravada

#### Scenario: Uma ação nova que grava

- **WHEN** os testes mandam sem origem o pedido de cada ação do painel que grava conteúdo
- **THEN** nenhuma grava, e a saída diz quantas ações conferiu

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

### Requirement: Repetir uma ação mostra o aviso outra vez

Nas listas de notícias e de eventos do painel, cada mudança de situação pedida SHALL mostrar o próprio aviso, também quando ele é igual ao da vez anterior, sem a pessoa precisar recarregar.

#### Scenario: Restaurar duas vezes sem dar certo

- **WHEN** a pessoa pede para restaurar um item pela lista, o pedido não dá certo, e ela pede de novo, com o mesmo resultado
- **THEN** o segundo aviso aparece, e a lista mostra como os itens estão agora
