## ADDED Requirements

### Requirement: Cada ambiente registra a prova do próprio segredo

O banco SHALL guardar, para cada ambiente do site que o usa, só o resumo da prova derivada do segredo daquele ambiente, com um rótulo. O
registro SHALL ser feito por um comando que diz o projeto por extenso e não mostra o segredo nem a prova. Sem registro, ninguém
SHALL entrar.

#### Scenario: O registro

- **WHEN** quem mantém registra a prova de um ambiente
- **THEN** o banco guarda o rótulo e o resumo, a saída não traz o segredo nem a prova, e o site daquele ambiente passa a contar tentativas

#### Scenario: Dois ambientes no mesmo banco

- **WHEN** dois ambientes com segredos diferentes usam o mesmo banco, cada um registrado
- **THEN** os dois contam tentativas, e apagar o registro de um não afeta o outro

#### Scenario: O segredo mudou sem registro novo

- **WHEN** o segredo do site é trocado e a prova nova não foi registrada
- **THEN** ninguém entra, e a tela diz que não foi possível entrar agora

#### Scenario: Alguém tenta ler ou trocar o registro

- **WHEN** um pedido com a chave pública, ou de uma conta com papel, tenta ler, criar, alterar ou apagar um registro
- **THEN** o banco recusa

#### Scenario: Produção

- **WHEN** o comando é pedido para o projeto de produção sem a chave no terminal
- **THEN** termina como não executado, com zero pedidos

## MODIFIED Requirements

### Requirement: A contagem de tentativas guarda só resumos, por 24 horas

O banco SHALL contar as tentativas só por resumos feitos com um sal secreto, que não está no banco, e nunca pelo e-mail ou pelo endereço.
Só o site SHALL conseguir contar: sem a prova registrada, a chamada SHALL ser recusada antes de qualquer cálculo ou escrita. Cada contagem
SHALL apagar os registros com mais de 24 horas, e a quantidade guardada SHALL ter um teto. O público NÃO SHALL ler, alterar nem apagar os
registros.

#### Scenario: O que fica guardado

- **WHEN** alguém tenta entrar no painel, pede o link de troca ou envia uma senha nova
- **THEN** o banco guarda resumos e o momento, sem e-mail, endereço, código do link nem resultado da tentativa

#### Scenario: Registros vencidos

- **WHEN** uma tentativa é contada e há registros com mais de 24 horas
- **THEN** eles são apagados em definitivo

#### Scenario: O público tenta ler ou apagar

- **WHEN** um pedido com a chave pública, ou de uma conta com papel, tenta ler, alterar ou apagar os registros
- **THEN** o banco recusa

#### Scenario: Alguém chama a contagem direto, sem o site

- **WHEN** alguém com a chave pública chama a contagem com resumos inventados, sem a prova ou com uma prova errada
- **THEN** a chamada é recusada, e nada é gravado nem apagado
- **AND** nenhuma outra pessoa fica impedida de entrar

#### Scenario: Muitas chamadas para apagar as tentativas de alguém

- **WHEN** alguém com a chave pública repete a chamada mais vezes do que o teto de registros
- **THEN** as tentativas recentes de outra pessoa continuam contando, e o limite dela não zera

#### Scenario: O verificador de acesso

- **WHEN** a verificação de acesso roda no banco local e no projeto de teste
- **THEN** termina verificada, e mostra a contagem como exceção nomeada, com o motivo de ser aberta ao público
- **AND** a forma antiga da contagem, sem a prova, não existe mais

### Requirement: O papel da diretoria só vem de administrador

Uma conta autenticada SHALL ler, criar ou alterar conteúdo, e ler ou alterar mensagens, só com papel
atribuído por administrador, que é quem tem a chave de serviço do banco. O papel SHALL morar onde a própria
conta não escreve, e SHALL ser conferido a cada operação. Conta sem papel, ou com papel fora da lista que
abre o banco, SHALL ser recusada. Conta banida, enquanto durar o banimento, ou marcada como apagada SHALL ser
recusada na operação seguinte, mesmo com papel válido e sessão aberta. Sessão encerrada, por sair ou por trocar a
senha, SHALL ser recusada na operação seguinte, mesmo que o acesso guardado por alguém ainda não tenha vencido.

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

#### Scenario: A sessão foi encerrada, e alguém guardou o acesso

- **WHEN** a pessoa sai, ou troca a senha pelo link, e alguém que copiou o acesso de um aparelho dela fala direto com o banco
- **THEN** cada operação é recusada na hora, em cada tabela, sem esperar o acesso vencer
- **AND** a sessão que a pessoa abriu depois continua aceita

#### Scenario: A conta tem papel de administrador ou de editor

- **WHEN** uma conta com um desses papéis, nem banida nem apagada, com a sessão aberta, lê, cria ou altera conteúdo, ou lê e marca mensagens
- **THEN** o banco aceita
- **AND** a remoção definitiva continua recusada
