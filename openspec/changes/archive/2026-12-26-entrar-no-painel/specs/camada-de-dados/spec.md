## ADDED Requirements

### Requirement: A contagem de tentativas guarda só resumos, por 24 horas

O banco SHALL contar as tentativas só por resumos feitos com um sal secreto, que não está no banco, e nunca pelo e-mail ou pelo endereço.
Cada contagem SHALL apagar os registros com mais de 24 horas, e a quantidade guardada SHALL ter um teto. O público SHALL receber só se pode ou
não tentar, e NÃO SHALL ler, alterar nem apagar os registros.

#### Scenario: O que fica guardado

- **WHEN** alguém tenta entrar no painel
- **THEN** o banco guarda resumos e o momento, sem e-mail, endereço nem resultado da tentativa

#### Scenario: Registros vencidos

- **WHEN** uma tentativa é contada e há registros com mais de 24 horas
- **THEN** eles são apagados em definitivo

#### Scenario: O público tenta ler ou apagar

- **WHEN** um pedido com a chave pública, ou de uma conta com papel, tenta ler, alterar ou apagar os registros
- **THEN** o banco recusa

#### Scenario: Alguém chama a contagem direto, sem o site

- **WHEN** alguém com a chave pública chama a contagem com resumos inventados
- **THEN** nenhuma outra pessoa fica impedida de entrar
- **AND** acima do teto, saem os registros mais antigos, e a quantidade não cresce

#### Scenario: O verificador de acesso

- **WHEN** a verificação de acesso roda no banco local e no projeto de teste
- **THEN** termina verificada, e mostra a contagem como exceção nomeada, com o motivo de ser aberta ao público
