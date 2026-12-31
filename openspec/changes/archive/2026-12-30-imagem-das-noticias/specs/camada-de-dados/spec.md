# Delta · camada-de-dados

## ADDED Requirements

### Requirement: No banco, a foto e a descrição andam juntas

O banco SHALL recusar uma notícia com foto e sem descrição, ou com descrição e sem foto. A descrição SHALL ter de 1 a 200 caracteres, e não só espaços. A mesma
foto NÃO SHALL servir a duas notícias. O endereço de imagem antigo NÃO SHALL ser gravado por ninguém além da administração.

#### Scenario: Só um dos dois

- **WHEN** uma conta da diretoria grava, direto no banco, só a foto, só a descrição, uma descrição só de espaços ou uma de 201 caracteres
- **THEN** o banco recusa cada uma

#### Scenario: A mesma foto em duas notícias

- **WHEN** uma conta da diretoria grava numa notícia a foto que outra já usa
- **THEN** o banco recusa

#### Scenario: O endereço de imagem antigo

- **WHEN** uma conta da diretoria grava um endereço na coluna antiga de imagem
- **THEN** o banco recusa por falta de permissão

#### Scenario: A versão anterior do portal

- **WHEN** o banco já mudou, e o portal no ar ainda é o de antes
- **THEN** as páginas e o painel dessa versão continuam funcionando

### Requirement: A verificação de acesso lê também o armazenamento

A verificação de acesso SHALL ler os baldes de arquivos, com a visibilidade, o tamanho e os tipos aceitos, e as regras de acesso aos arquivos, e SHALL
compará-los com a lista nominal, pelo que sobra e pelo que falta. Balde público SHALL fazê-la falhar. A saída SHALL dizer quantos baldes e quantas regras leu.

#### Scenario: Um balde aberto

- **WHEN** um balde passa a ser público, aceita outro tipo de arquivo ou um tamanho maior que o da lista
- **THEN** a verificação falha e nomeia o balde

#### Scenario: Uma regra a mais ou a menos

- **WHEN** alguém cria ou apaga, pelo painel da hospedagem, uma regra de acesso aos arquivos
- **THEN** a verificação falha e nomeia a regra e quem ela alcança

#### Scenario: O armazenamento sem defeito

- **WHEN** os baldes e as regras são os da lista nominal
- **THEN** a verificação termina verificada, com a contagem dos dois

## MODIFIED Requirements

### Requirement: Dado pessoal tem prazo, conteúdo do site não se apaga

Dado pessoal SHALL ser removido em definitivo ao fim do prazo declarado, e conteúdo do site
SHALL ser arquivado em vez de removido. Nome de pessoa guardado no banco SHALL ser tratado como dado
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
