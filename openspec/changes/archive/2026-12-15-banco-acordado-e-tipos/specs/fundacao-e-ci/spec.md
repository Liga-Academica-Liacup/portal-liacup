# Spec Delta — fundacao-e-ci

## MODIFIED Requirements

### Requirement: O CI é o portão, e não avisa sem barrar

Toda alteração proposta SHALL passar pelo job `Verificacoes`, sem nenhuma etapa que avise e deixe
passar, e a `main` SHALL recusar incorporação com ele vermelho. As conferências que precisam de
segredo SHALL rodar em jobs à parte, só sobre a versão principal, também sem nenhuma etapa que
avise e deixe passar.

#### Scenario: Alteração proposta com verificação vermelha

- **WHEN** uma alteração proposta quebra qualquer das verificações do job `Verificacoes`
- **THEN** o job `Verificacoes` fica vermelho
- **AND** o botão de incorporar fica bloqueado, sem dispensa para administrador

#### Scenario: As conferências com segredo numa alteração proposta

- **WHEN** o CI roda sobre uma alteração proposta
- **THEN** os jobs de conferência que recebem segredo, e o job sem segredo que prepara o que eles
  leem, aparecem como pulados, e não como verdes
- **AND** o job `Verificacoes` roda inteiro, sem eles
- **AND** a rotina agendada do banco, que também recebe segredo, não roda sobre alteração proposta:
  não aparece, nem como pulada nem como verde

#### Scenario: Conferência com segredo falha na versão principal

- **WHEN** a versão principal recebe uma incorporação e uma conferência que precisa de segredo
  falha
- **THEN** o job daquela conferência fica vermelho na execução da versão principal
- **AND** a falha diz o que encontrou, sem mostrar valor de segredo

#### Scenario: Conferência com segredo sem o segredo

- **WHEN** um job com segredo roda na versão principal e o segredo de que ele precisa não chega
- **THEN** a conferência que usa esse segredo termina como não verificada, e o job fica vermelho
- **AND** nenhum job com segredo fica verde sem ter recebido o seu segredo

### Requirement: O CI roda com as permissões mínimas

Todo fluxo do CI, o das verificações e o agendado, SHALL declarar só a permissão de ler o conteúdo
do repositório, e nenhum job SHALL ampliá-la. A cópia do código feita no CI SHALL não guardar a
credencial da execução depois de baixar o código.

#### Scenario: Um passo tenta escrever no repositório

- **WHEN** um passo do CI tenta escrever no repositório com a credencial da execução
- **THEN** a plataforma recusa, porque a credencial só lê

#### Scenario: Um passo procura a credencial na cópia do código

- **WHEN** um passo posterior ao download lê a configuração do Git da cópia do código
- **THEN** não encontra credencial guardada

#### Scenario: O fluxo agendado, lido na configuração

- **WHEN** alguém lê a configuração do fluxo agendado
- **THEN** ele declara só a permissão de ler o conteúdo do repositório, e nenhum job dele a amplia
- **AND** a cópia do código que ele faz não guarda a credencial da execução
