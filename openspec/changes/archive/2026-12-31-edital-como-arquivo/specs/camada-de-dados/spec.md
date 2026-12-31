# Delta · camada-de-dados

## MODIFIED Requirements

### Requirement: Toda tabela nasce fechada

Cada uma das 15 tabelas SHALL ter controle de acesso por linha ativo na mesma migração que a cria,
e cada política SHALL ser testada provando que **bloqueia**, não só que permite.

#### Scenario: Suíte de políticas roda

- **WHEN** `npm run test:banco` executa
- **THEN** cada política é exercida nos dois sentidos, permissão e recusa
- **AND** a saída informa quantas células de recusa foram verificadas

### Requirement: Dado pessoal tem prazo, conteúdo do site não se apaga

Dado pessoal SHALL ser removido em definitivo ao fim do prazo declarado, e conteúdo do site
SHALL ser arquivado em vez de removido, menos o edital, cujo original é da liga. Nome de pessoa guardado no banco SHALL ser tratado como dado
pessoal, mesmo numa tabela de conteúdo: quando precisa sair, é removido em definitivo, e não arquivado
(gestor e Gabriel, 18/12/2026). A foto trocada ou retirada de uma notícia SHALL sair do mesmo jeito, e a notícia continua.

#### Scenario: A purga mensal roda

- **WHEN** alguém roda `npm run purgar:dado-pessoal`
- **THEN** mensagens com mais de 24 meses e registros de origem com mais de 24 horas são apagados
- **AND** a saída informa quantos registros saíram, distinguindo "apagados: 0" de "NAO EXECUTADA"

#### Scenario: O nome de uma pessoa sai do banco

- **WHEN** o nome de uma pessoa, guardado numa tabela de conteúdo, precisa sair do banco
- **THEN** a linha é removida em definitivo, e não fica arquivada
- **AND** o resto do conteúdo do site continua sendo arquivado, e não removido

#### Scenario: Uma pessoa pede para sair de uma foto

- **WHEN** alguém da diretoria tira ou troca a foto de uma notícia
- **THEN** o arquivo deixa de existir no armazenamento, e não fica arquivado
- **AND** a notícia e o texto dela continuam

#### Scenario: O edital sai

- **WHEN** alguém da diretoria troca, tira do ar ou descarta um edital
- **THEN** o arquivo dele deixa de existir no armazenamento, e o número dele, no banco
- **AND** nenhum histórico fica guardado

### Requirement: A contagem do banco não mostra conteúdo, e a retirada confere a quantidade

A contagem do banco SHALL dizer, por projeto, quantas linhas cada tabela tem e quantas contas, baldes e
arquivos guardados existem, sem mostrar nome nem conteúdo. A retirada dos nomes SHALL apagar as linhas de
ligantes e de docentes só quando a quantidade achada for exatamente a informada por quem a roda, e SHALL
contar de novo depois. Se uma tabela apagar número diferente do contado, SHALL parar. A retirada é definitiva,
porque nome de pessoa é dado pessoal.

#### Scenario: A contagem

- **WHEN** quem mantém roda a contagem
- **THEN** a saída traz, para cada projeto, o número de linhas das 15 tabelas, de contas, de baldes e de
  arquivos guardados
- **AND** nenhum nome, e-mail, conteúdo nem valor de chave aparece, e nada é alterado

#### Scenario: A quantidade confere

- **WHEN** quem mantém pede a retirada num projeto, com a quantidade igual à soma das linhas das duas
  tabelas
- **THEN** as linhas são apagadas e a nova contagem dá zero
- **AND** nenhuma outra tabela muda

#### Scenario: A quantidade não confere

- **WHEN** a quantidade informada difere da achada
- **THEN** nada é apagado, e a retirada termina com erro, dizendo os dois números

#### Scenario: A primeira tabela apaga um número diferente do contado

- **WHEN** a primeira tabela apaga mais ou menos linhas do que a contagem achou nela
- **THEN** a segunda tabela não é apagada
- **AND** o comando conta de novo e termina com erro, dizendo os números

#### Scenario: Falta o projeto ou a quantidade

- **WHEN** a retirada é pedida sem dizer o projeto ou a quantidade esperada
- **THEN** ela termina como não executada, e nada é apagado

#### Scenario: Uma contagem não acontece

- **WHEN** uma das contagens não recebe resposta válida
- **THEN** a saída diz que ela não foi medida, e nunca zero
- **AND** o comando termina como não executado

## ADDED Requirements

### Requirement: O banco guarda um edital no site e um à espera, e só mostra o do site

O banco SHALL guardar no máximo um edital no site e um à espera, cada um inteiro (número, arquivo e tamanho) ou vazio, e SHALL recusar número fora da forma
`02/2026`, tamanho acima de 3,5 MB e o mesmo arquivo nos dois lugares. Quem visita SHALL ler só o do site e abrir só o arquivo dele. O armazenamento SHALL ser
fechado, aceitar só PDF até esse tamanho e recusar apagar um arquivo em uso.

#### Scenario: Quem visita pergunta pelo que está à espera

- **WHEN** alguém sem conta pede ao banco os dados do edital à espera, ou ao armazenamento o arquivo dele, com o nome certo
- **THEN** o banco e o armazenamento recusam

#### Scenario: Um edital pela metade

- **WHEN** uma gravação deixa um dos dois lugares só com parte dos três dados
- **THEN** o banco recusa, e nada muda

#### Scenario: Um segundo edital no site

- **WHEN** alguém da diretoria tenta criar outra linha ou apagar a que existe, direto no banco
- **THEN** o banco recusa

#### Scenario: Apagar um arquivo em uso

- **WHEN** alguém da diretoria tenta apagar ou gravar por cima do arquivo que está no site ou à espera
- **THEN** o armazenamento recusa, e o arquivo continua
