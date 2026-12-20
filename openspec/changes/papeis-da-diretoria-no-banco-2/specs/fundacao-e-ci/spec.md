## ADDED Requirements

### Requirement: A suíte de banco roda em toda alteração proposta, sem segredo

O job `Verificacoes` SHALL rodar a suíte de políticas e de banco e a verificação de acesso contra um banco
criado na própria execução, com as migrações e os dados iniciais do repositório. Nenhum segredo SHALL chegar a
esse passo, e ele SHALL recusar endereço de banco que não seja o da própria máquina.

#### Scenario: Uma alteração proposta afrouxa uma política

- **WHEN** uma alteração proposta traz uma migração que abre uma tabela a quem não devia
- **THEN** o job `Verificacoes` fica vermelho, nomeando a tabela
- **AND** o botão de incorporar fica bloqueado

#### Scenario: Uma alteração proposta sem defeito no banco

- **WHEN** as migrações, os dados iniciais e as políticas estão corretos
- **THEN** o passo fica verde e diz quantas células de permissão e de recusa exerceu

#### Scenario: O banco local não sobe

- **WHEN** o banco da execução não sobe, ou uma migração não se aplica
- **THEN** o passo termina com erro e diz que a suíte não rodou, e nunca verde

#### Scenario: O endereço não é local

- **WHEN** o passo recebe o endereço de um projeto da hospedagem do banco
- **THEN** ele termina como não executado, sem fazer nenhum pedido a esse endereço

#### Scenario: A configuração do passo

- **WHEN** alguém lê a configuração do job
- **THEN** nenhum segredo é citado nele
- **AND** o passo não tem opção de avisar e deixar passar
