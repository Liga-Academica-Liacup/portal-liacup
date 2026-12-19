## ADDED Requirements

### Requirement: A credencial dos agentes não administra o repositório

A credencial que os agentes usam na hospedagem e no envio ao remoto SHALL alcançar só o repositório do
portal, SHALL ter data de validade e NÃO SHALL ter poder de administrador: conjunto de regras, ambientes,
segredos, variáveis e configurações ficam fora do alcance dela. Nenhuma outra credencial conhecida de
administrador do repositório ou do banco SHALL ficar guardada na máquina dos agentes, salvo enquanto o
Gabriel a usa.

#### Scenario: As outras credenciais de administrador saem da máquina

- **WHEN** o Gabriel sai dos programas que guardavam credencial de administrador do repositório ou do banco
- **THEN** a lista de credenciais da máquina, lida só pelos nomes, não traz mais as entradas deles
- **AND** nenhum valor de credencial é lido nem registrado, antes ou depois

#### Scenario: O Gabriel precisa de uma delas de novo

- **WHEN** uma tarefa exige um desses programas
- **THEN** só o Gabriel entra, e sai quando termina
- **AND** enquanto ele está dentro, a credencial fica ao alcance dos agentes, e o guia do projeto diz isso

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

## MODIFIED Requirements

### Requirement: O estado do lado da hospedagem é lido e registrado

O líder técnico SHALL ler e registrar o identificador da versão principal remota, o conjunto de
regras que a protege (estado, lista de dispensa e regras) e, com alteração proposta aberta, o commit
de topo e a base dela: em toda entrega na ponte, antes da incorporação e depois de cada passagem de
subagente. Diferença que a change não explica SHALL parar o ciclo. Quando a hospedagem não devolve a
lista de dispensa, ela SHALL ser registrada como não lida, e nunca como vazia, e o Gabriel SHALL
conferi-la no painel antes de cada release.

#### Scenario: Uma entrega vai para a ponte

- **WHEN** o líder técnico grava uma entrega na ponte
- **THEN** a entrega traz as três leituras, com o comando de cada uma e o código de saída

#### Scenario: Um subagente termina a passagem

- **WHEN** um subagente termina a passagem dele
- **THEN** as três leituras são iguais às de antes da passagem
- **AND** se alguma for diferente, o líder técnico para e leva ao gestor

#### Scenario: O conjunto de regras mudou

- **WHEN** o conjunto de regras lido difere do registrado antes, no estado, na lista de dispensa ou
  nas regras
- **THEN** o líder técnico para, não incorpora nada, e leva ao gestor
- **AND** mudar a regra de proteção continua sendo do Gabriel

#### Scenario: A hospedagem não devolve a lista de dispensa

- **WHEN** a resposta do conjunto de regras chega sem a lista de dispensa
- **THEN** o registro diz "não lida" para a lista, e traz o estado e as regras
- **AND** a entrega não diz que há zero dispensas

#### Scenario: Uma release vai ao ar

- **WHEN** uma release está para ir ao ar e a lista de dispensa não é lida pela credencial dos agentes
- **THEN** o Gabriel confere no painel que ela está vazia, e a confirmação dele fica registrada com a
  data
- **AND** sem essa confirmação, a release não vai ao ar
