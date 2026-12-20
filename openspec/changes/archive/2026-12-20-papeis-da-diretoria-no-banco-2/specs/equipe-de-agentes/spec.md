## ADDED Requirements

### Requirement: A contagem do banco tem dono e momento

O líder técnico SHALL rodar a contagem do banco, e registrar a saída na change, antes da incorporação de toda
change que crie conta ou grave dado pessoal em produção, e antes de cada release. Contagem não medida, ou
diferente da esperada, SHALL parar o ciclo e ir ao gestor.

#### Scenario: Uma change vai gravar dado pessoal em produção

- **WHEN** uma change que cria conta ou grava dado pessoal em produção está pronta para ser incorporada
- **THEN** o líder técnico roda a contagem antes, e a saída fica no registro da change

#### Scenario: Uma release vai ao ar

- **WHEN** uma release está para ir ao ar
- **THEN** o líder técnico roda a contagem e registra a saída, junto com a conferência da lista de dispensa

#### Scenario: A contagem não sai como esperado

- **WHEN** a contagem não é medida, ou dá um número diferente do esperado
- **THEN** o líder técnico não incorpora nem publica, e leva a saída ao gestor

## MODIFIED Requirements

### Requirement: A credencial dos agentes não administra o repositório

A credencial dos agentes na hospedagem e no envio ao remoto SHALL alcançar só o repositório do portal, SHALL
ter validade e NÃO SHALL ter poder de administrador: não muda conjunto de regras, ambientes, segredos,
variáveis nem configurações. Do gerenciamento do banco, só a limitada ao projeto de teste, com validade, SHALL ficar guardada na máquina deles, e nunca a de produção. Nenhuma outra conhecida de
administrador SHALL ficar guardada, salvo enquanto o Gabriel a usa.

#### Scenario: As outras credenciais de administrador saem da máquina

- **WHEN** o Gabriel sai dos programas que guardavam credencial de administrador do repositório ou do banco
- **THEN** a lista de credenciais da máquina, lida só pelos nomes, não traz mais as entradas deles
- **AND** nenhum valor de credencial é lido nem registrado, antes ou depois

#### Scenario: O Gabriel precisa de uma delas de novo

- **WHEN** uma tarefa exige um desses programas
- **THEN** só o Gabriel entra, e sai quando termina
- **AND** enquanto ele está dentro, a credencial fica ao alcance dos agentes, e o guia do projeto diz isso

#### Scenario: Os agentes trabalham no banco de teste

- **WHEN** um agente roda um comando de gerenciamento do banco com a credencial guardada na máquina
- **THEN** o projeto de teste aceita
- **AND** o mesmo comando contra o projeto de produção é recusado pela hospedagem do banco

#### Scenario: Uma migração vai a produção

- **WHEN** uma migração precisa ir ao projeto de produção
- **THEN** o Gabriel a roda no terminal dele, com uma credencial criada para isso, que não fica guardada na
  máquina
- **AND** ele a apaga quando termina

#### Scenario: Uma escrita de administrador

- **WHEN** a credencial dos agentes é usada para criar ou mudar um conjunto de regras do repositório
- **THEN** a hospedagem recusa, e nada muda

#### Scenario: O trabalho de uma change

- **WHEN** o líder técnico envia a branch da change, abre a alteração proposta, lê as execuções do CI e
  incorpora a alteração aprovada
- **THEN** a hospedagem aceita cada uma com essa credencial

#### Scenario: Uma leitura da lista fechada deixa de funcionar

- **WHEN** uma forma de leitura da lista fechada é recusada pela hospedagem por falta de permissão
- **THEN** o líder técnico registra a recusa e a leva ao gestor
- **AND** não usa outra credencial para contorná-la

#### Scenario: A credencial vence

- **WHEN** a validade da credencial termina
- **THEN** o envio e a ferramenta da hospedagem param com erro
- **AND** o Gabriel a renova pelo passo escrito no guia, com o mesmo alcance
