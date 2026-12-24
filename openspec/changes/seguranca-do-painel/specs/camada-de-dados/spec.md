## ADDED Requirements

### Requirement: A autoria e a identidade da linha são do banco

Nas onze coleções de conteúdo, o identificador, a data de criação, a data de alteração e a autoria SHALL ser preenchidos pelo banco. Uma
conta com papel que tente gravar qualquer um deles, ao criar ou ao alterar, SHALL ser recusada com erro. A linha criada por uma conta
SHALL ter essa conta como autora.

#### Scenario: Criar em nome de outra pessoa

- **WHEN** uma conta com papel cria uma linha dizendo que a autora é outra conta
- **THEN** o banco recusa, e a linha não existe

#### Scenario: Trocar a autoria de uma linha que existe

- **WHEN** uma conta com papel tenta alterar a autoria, a data de criação, a de alteração ou o identificador de uma linha
- **THEN** o banco recusa, e a linha continua igual
- **AND** a suíte tem uma célula de recusa por coleção, coluna e operação

#### Scenario: Criar sem dizer a autoria

- **WHEN** uma conta com papel cria uma linha só com os campos de conteúdo
- **THEN** o banco aceita, e a autora é essa conta

#### Scenario: Arquivar um álbum

- **WHEN** uma conta com papel arquiva um álbum da galeria
- **THEN** o álbum e as fotos dele são arquivados, como antes

### Requirement: Da mensagem recebida, a diretoria só muda a situação

Uma conta com papel SHALL poder alterar numa mensagem recebida só a situação dela. Nome, e-mail, assunto, texto e data de recebimento
NÃO SHALL ser alteráveis por conta nenhuma.

#### Scenario: Marcar como lida

- **WHEN** uma conta com papel marca uma mensagem como lida
- **THEN** o banco aceita

#### Scenario: Alterar o que a pessoa escreveu

- **WHEN** uma conta com papel tenta alterar o nome, o e-mail, o assunto, o texto ou a data de recebimento de uma mensagem
- **THEN** o banco recusa, e a mensagem continua igual

### Requirement: A descrição e o local do evento têm tamanho máximo

O banco SHALL recusar a descrição de evento com mais de 2.000 caracteres e o local com mais de 200, de qualquer origem. Os dois SHALL
continuar opcionais.

#### Scenario: Acima do limite

- **WHEN** alguém com permissão de escrita, ou a chave de serviço, grava uma descrição de 2.001 caracteres ou um local de 201
- **THEN** o banco recusa a gravação

#### Scenario: No limite ou sem texto

- **WHEN** a descrição tem 2.000 caracteres, o local tem 200, ou os dois faltam
- **THEN** o banco aceita

## MODIFIED Requirements

### Requirement: O papel da diretoria só vem de administrador

Uma conta autenticada SHALL ler, criar ou alterar conteúdo, e ler ou alterar mensagens, só com papel
atribuído por administrador, que é quem tem a chave de serviço do banco. O papel SHALL morar onde a própria
conta não escreve, e SHALL ser conferido a cada operação. Conta sem papel, ou com papel fora da lista que
abre o banco, SHALL ser recusada. Conta banida, enquanto durar o banimento, ou marcada como apagada SHALL ser
recusada na operação seguinte, mesmo com papel válido e sessão aberta.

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

#### Scenario: A conta é banida com a sessão aberta

- **WHEN** o administrador bane uma conta com papel que está com a sessão aberta
- **THEN** a operação seguinte dessa conta é recusada, em cada tabela e operação
- **AND** quando o prazo do banimento vence, a conta volta a ser aceita

#### Scenario: A conta é marcada como apagada com a sessão aberta

- **WHEN** uma conta com papel e sessão aberta é marcada como apagada
- **THEN** a operação seguinte dessa conta é recusada, em cada tabela e operação, mesmo que o papel continue gravado

#### Scenario: A conta tem papel de administrador ou de editor

- **WHEN** uma conta com um desses papéis, nem banida nem apagada, lê, cria ou altera conteúdo, ou lê e marca mensagens
- **THEN** o banco aceita
- **AND** a remoção definitiva continua recusada
