## ADDED Requirements

### Requirement: O papel da diretoria só vem de administrador

Uma conta autenticada SHALL ler, criar ou alterar conteúdo, e ler ou alterar mensagens, só com papel
atribuído por administrador, que é quem tem a chave de serviço do banco. O papel SHALL morar onde a própria
conta não escreve, e SHALL ser conferido a cada operação. Conta sem papel, ou com papel fora da lista que
abre o banco, SHALL ser recusada.

#### Scenario: Uma conta comum tenta usar o banco

- **WHEN** uma conta autenticada sem papel tenta ler, criar ou alterar em qualquer coleção de conteúdo, ou
  ler ou alterar mensagens
- **THEN** o banco recusa cada operação, e nada muda
- **AND** a suíte tem uma célula de recusa por tabela e operação

#### Scenario: A conta tenta se promover

- **WHEN** uma conta escreve um papel nos dados que ela mesma pode editar
- **THEN** o banco continua recusando, como à conta sem papel

#### Scenario: O papel não está na lista

- **WHEN** a conta tem um papel que o banco não conhece, ou o de colaborador, que ainda não tem acesso definido
- **THEN** o banco recusa

#### Scenario: O papel é retirado com a sessão aberta

- **WHEN** o administrador retira o papel de uma conta que está com a sessão aberta
- **THEN** a operação seguinte dessa conta é recusada, sem esperar a sessão vencer

#### Scenario: A conta tem papel de administrador ou de editor

- **WHEN** uma conta com um desses papéis lê, cria ou altera conteúdo, ou lê e marca mensagens
- **THEN** o banco aceita
- **AND** a remoção definitiva continua recusada

### Requirement: Os dados iniciais só mexem nas próprias linhas e nunca em produção

Carregar os dados iniciais SHALL apagar e criar só as linhas que eles mesmos definem, por identificador fixo,
e NÃO SHALL tocar em linha criada por outra via. O comando do projeto que os carrega SHALL recusar o projeto
de produção antes de qualquer pedido ao banco.

#### Scenario: Há conteúdo de verdade no banco

- **WHEN** alguém carrega os dados iniciais num banco que tem linhas criadas pela diretoria
- **THEN** essas linhas continuam iguais

#### Scenario: Os dados iniciais são carregados duas vezes

- **WHEN** os dados iniciais são carregados duas vezes seguidas
- **THEN** a quantidade de linhas é a mesma depois da primeira e da segunda

#### Scenario: Alguém pede os dados iniciais em produção

- **WHEN** alguém manda carregar os dados iniciais no projeto de produção
- **THEN** o comando termina como não executado, e nenhum pedido chega ao banco

#### Scenario: Uma limpeza sem filtro volta aos dados iniciais

- **WHEN** uma mudança acrescenta aos dados iniciais uma remoção que não filtra pelos identificadores deles
- **THEN** a suíte de testes fica vermelha

### Requirement: Quem escreve no banco diz o projeto, e projeto trocado é recusado

Todo comando do projeto que carrega dados ou aplica migração SHALL pedir o projeto por extenso, sem padrão.
Antes de qualquer pedido, os comandos do banco SHALL conferir que o endereço de produção é o do projeto de
produção conhecido e que o de teste não é. Os testes de política SHALL fazer a mesma recusa.

#### Scenario: Falta o projeto

- **WHEN** alguém carrega dados ou aplica migração sem dizer o projeto, ou com um nome desconhecido
- **THEN** o comando termina como não executado, e diz as opções aceitas
- **AND** nenhum pedido é feito

#### Scenario: Os dois blocos do arquivo de ambiente foram trocados

- **WHEN** o endereço e as chaves de teste estão no lugar dos de produção, e os de produção no lugar dos de
  teste
- **THEN** a contagem, a retirada, a conferência das chaves, a verificação de acesso, a carga de dados e a
  migração terminam como não executadas
- **AND** nenhum pedido é feito a nenhum dos dois projetos

#### Scenario: A suíte de políticas aponta para produção

- **WHEN** o endereço de teste é o do projeto de produção
- **THEN** a suíte de políticas falha antes de criar conta ou linha

### Requirement: O banco só guarda endereço https

Toda coluna de endereço das coleções de conteúdo SHALL aceitar só endereço que começa com `https://`, ou ficar
vazia. A leitura pública de notícias SHALL devolver vazio no lugar de um endereço que não seja `https`, mesmo
que ele já esteja no banco.

#### Scenario: Alguém grava um endereço perigoso

- **WHEN** uma conta da diretoria, ou a chave de serviço, grava um endereço `javascript:` ou `http:` numa dessas
  colunas
- **THEN** o banco recusa a gravação

#### Scenario: Um endereço https ou vazio

- **WHEN** a coluna recebe um endereço `https://`, ou fica vazia
- **THEN** o banco aceita

#### Scenario: A leitura encontra um endereço fora do padrão

- **WHEN** a leitura de notícias recebe uma linha com endereço que não é `https`
- **THEN** a notícia é devolvida sem esse endereço

### Requirement: O público não lê a autoria

Quem visita o site sem entrar SHALL ler das coleções só as colunas concedidas uma a uma, e a coluna que aponta
a conta autora NÃO SHALL estar entre elas. Tabela nova SHALL nascer sem nenhuma concessão para o público nem
para as contas autenticadas.

#### Scenario: O público pede a autoria

- **WHEN** um pedido com a chave pública pede a coluna de autoria de uma linha publicada
- **THEN** o banco recusa

#### Scenario: O público lê o que está publicado

- **WHEN** um pedido com a chave pública pede as outras colunas de uma linha publicada
- **THEN** o banco devolve a linha

#### Scenario: Uma coluna nova

- **WHEN** uma migração acrescenta uma coluna a uma coleção sem concedê-la
- **THEN** o público não a lê

## MODIFIED Requirements

### Requirement: Concessão e política se conferem juntas

A verificação de acesso SHALL mostrar, por tabela, concessão e política lado a lado, e SHALL falhar quando
encontrar política sem concessão. Ela SHALL comparar tabelas, visões, funções, políticas e os privilégios de
cada papel com uma lista nominal, e SHALL falhar pelo que sobra e pelo que falta. A saída SHALL citar o projeto
que foi de fato consultado.

#### Scenario: Tabela ganha política e fica sem concessão

- **WHEN** uma tabela tem política definida e nenhuma concessão ao papel que a usa
- **THEN** `npm run banco:rls` falha
- **AND** a saída nomeia a tabela, porque a tabela recusa tudo e parece configurada

#### Scenario: Aparece uma visão ou um privilégio fora da lista

- **WHEN** o banco tem uma visão, uma função, uma política ou um privilégio que a lista nominal não traz
- **THEN** a verificação falha e nomeia o objeto, o papel e o privilégio

#### Scenario: Falta algo que a lista espera

- **WHEN** um item da lista nominal não existe no banco
- **THEN** a verificação falha e o nomeia

#### Scenario: Uma função roda com poder do dono

- **WHEN** uma função que roda com o poder do dono não fixa o caminho de busca
- **THEN** a verificação falha e nomeia a função

#### Scenario: O corpo de uma função muda

- **WHEN** uma função do banco tem o mesmo nome e um corpo diferente do que as migrações criam
- **THEN** a verificação falha e nomeia a função

#### Scenario: Uma política deixa entrar conta sem papel

- **WHEN** uma política que alcança conta autenticada não exige o papel da diretoria, e não é exceção nomeada com
  motivo
- **THEN** a verificação falha e nomeia a tabela, mesmo que a política conste na lista nominal

#### Scenario: A máquina está ligada a outro projeto

- **WHEN** a verificação roda numa máquina cuja ferramenta está ligada a outro projeto
- **THEN** ela consulta o projeto pedido, e a saída cita o identificador dele
- **AND** se não der para saber qual projeto respondeu, ela termina como não verificada

### Requirement: A contagem do banco não mostra conteúdo, e a retirada confere a quantidade

A contagem do banco SHALL dizer, por projeto, quantas linhas cada tabela tem e quantas contas, baldes e
arquivos guardados existem, sem mostrar nome nem conteúdo. A retirada dos nomes SHALL apagar as linhas de
ligantes e de docentes só quando a quantidade achada for exatamente a informada por quem a roda, e SHALL
contar de novo depois. Se uma tabela apagar número diferente do contado, SHALL parar. A retirada é definitiva,
porque nome de pessoa é dado pessoal.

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
