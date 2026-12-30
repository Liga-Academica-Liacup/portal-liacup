# Delta · escrita-de-conteudo

## ADDED Requirements

### Requirement: Criar passa pela mesma conferência da alteração

A criação de conteúdo SHALL aceitar só os campos da lista fechada da coleção, com os mesmos tipos e tamanhos da alteração, conferidos no servidor
antes de qualquer pedido ao banco. Faltando um campo obrigatório, a criação inteira SHALL ser recusada. O identificador, a autoria e as datas de
criação e de alteração SHALL ser do banco, e nunca do pedido. A falha SHALL dizer um motivo da mesma lista fechada, com cada campo recusado.

#### Scenario: Os campos dentro da lista

- **WHEN** alguém da diretoria cria uma notícia com título, categoria, resumo e data, dentro dos tamanhos
- **THEN** ela é gravada, não publicada e não arquivada, com a autoria da conta que a criou

#### Scenario: Um campo obrigatório falta

- **WHEN** a criação chega sem título ou sem categoria
- **THEN** nada é gravado, o banco não recebe pedido, e o resultado diz os campos que faltam

#### Scenario: Um campo que é do banco

- **WHEN** a criação traz o identificador, a autoria ou a data de criação
- **THEN** nada é gravado, e o banco não recebe pedido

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
