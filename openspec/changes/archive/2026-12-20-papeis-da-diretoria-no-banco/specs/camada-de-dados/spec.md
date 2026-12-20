## ADDED Requirements

### Requirement: As chaves do banco são revogáveis, e as antigas são recusadas

Todo acesso do portal ao banco por chave SHALL usar chaves que se revogam uma a uma, nos projetos de teste
e de produção, com a publicável como chave pública. Os dois projetos SHALL recusar as chaves do formato
antigo, inclusive a de serviço que chega junto com uma chave nova válida. Uma conferência SHALL medir isso,
sem mostrar valor de chave nem conteúdo do banco, e SHALL dizer quantas medidas fez.

#### Scenario: As chaves novas são aceitas

- **WHEN** a conferência usa a chave pública nova e a secreta nova de um projeto
- **THEN** o banco aceita as duas, cada uma no que o papel dela pode ler

#### Scenario: Alguém preenche a chave pública

- **WHEN** quem mantém preenche a variável da chave pública, que ainda leva o nome da chave antiga
- **THEN** o modelo do arquivo de ambiente diz que o valor é o da chave publicável

#### Scenario: Uma chave antiga é usada

- **WHEN** a chave pública antiga ou a chave de serviço antiga chega a um dos dois projetos
- **THEN** o banco recusa

#### Scenario: A chave de serviço antiga chega junto com a pública nova

- **WHEN** um pedido traz a chave pública nova e, como autorização, a chave de serviço antiga, e mira uma
  tabela que só a chave de serviço lê
- **THEN** o banco recusa

#### Scenario: Uma chave antiga ainda é aceita

- **WHEN** a conferência de depois da troca encontra uma chave antiga aceita, ou uma nova recusada
- **THEN** ela termina com erro e diz o projeto e qual medida saiu diferente do esperado
- **AND** nenhum valor de chave aparece na saída

#### Scenario: A medida não aconteceu

- **WHEN** falta uma chave ou um endereço, a rede falha ou o projeto está pausado
- **THEN** a conferência termina como não executada, com um código diferente do da falha
- **AND** a falta de resposta não conta como chave recusada

### Requirement: Os dados iniciais não trazem nome de pessoa

Os dados iniciais do banco NÃO SHALL trazer nome de pessoa da liga, e as tabelas de ligantes e de docentes
SHALL ficar sem linha nos dois projetos enquanto nenhuma página as ler. O passo para quem pede a retirada do
próprio nome SHALL estar escrito para quem mantém o portal.

#### Scenario: Os dados iniciais são carregados

- **WHEN** alguém carrega os dados iniciais num banco
- **THEN** nenhuma linha é criada nas tabelas de ligantes e de docentes

#### Scenario: Um nome volta aos dados iniciais

- **WHEN** uma mudança acrescenta aos dados iniciais linhas de ligantes ou de docentes
- **THEN** a suíte de testes fica vermelha

#### Scenario: Uma pessoa pede a retirada do próprio nome

- **WHEN** alguém da liga pede que o nome saia do portal
- **THEN** quem mantém acha, no guia do projeto, os lugares em que o nome mora e a contagem do banco que
  tem de dar zero
- **AND** o guia diz que o nome continua no histórico público do repositório

### Requirement: A contagem do banco não mostra conteúdo, e a retirada confere a quantidade

A contagem do banco SHALL dizer, por projeto, quantas linhas cada tabela tem e quantas contas, baldes e
arquivos guardados existem, sem mostrar nome nem conteúdo. A retirada dos nomes SHALL apagar as linhas de
ligantes e de docentes só quando a quantidade achada for exatamente a informada por quem a roda, e SHALL
contar de novo depois. A retirada é definitiva, porque nome de pessoa é dado pessoal.

#### Scenario: A contagem

- **WHEN** quem mantém roda a contagem
- **THEN** a saída traz, para cada projeto, o número de linhas das 13 tabelas, de contas, de baldes e de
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

#### Scenario: Falta o projeto ou a quantidade

- **WHEN** a retirada é pedida sem dizer o projeto ou a quantidade esperada
- **THEN** ela termina como não executada, e nada é apagado

#### Scenario: Uma contagem não acontece

- **WHEN** uma das contagens não recebe resposta válida
- **THEN** a saída diz que ela não foi medida, e nunca zero
- **AND** o comando termina como não executado

## MODIFIED Requirements

### Requirement: Dado pessoal tem prazo, conteúdo do site não se apaga

Dado pessoal SHALL ser removido em definitivo ao fim do prazo declarado, e conteúdo do site
SHALL ser arquivado em vez de removido. Nome de pessoa guardado no banco SHALL ser tratado como dado
pessoal, mesmo numa tabela de conteúdo: quando precisa sair, é removido em definitivo, e não arquivado
(decisão do gestor no Portão 1 da `papeis-da-diretoria-no-banco`, 18/12/2026, com o aceite do Gabriel do
mesmo dia).

#### Scenario: A purga mensal roda

- **WHEN** alguém roda `npm run purgar:dado-pessoal`
- **THEN** mensagens com mais de 24 meses e registros de origem com mais de 24 horas são apagados
- **AND** a saída informa quantos registros saíram, distinguindo "apagados: 0" de "NAO EXECUTADA"

#### Scenario: O nome de uma pessoa sai do banco

- **WHEN** o nome de uma pessoa, guardado numa tabela de conteúdo, precisa sair do banco
- **THEN** a linha é removida em definitivo, e não fica arquivada
- **AND** o resto do conteúdo do site continua sendo arquivado, e não removido
