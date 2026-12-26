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
