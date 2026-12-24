## MODIFIED Requirements

### Requirement: O CI é o portão, e não avisa sem barrar

Toda alteração proposta SHALL passar pelo job `Verificacoes`, sem nenhuma etapa que avise e deixe
passar, e a `main` SHALL recusar incorporação com ele vermelho. Ele SHALL reunir jobs que rodam ao
mesmo tempo, e só fica verde com todos verdes: o que esta spec atribui a ele roda num deles. As
conferências que precisam de segredo SHALL rodar em jobs à parte, só sobre a versão principal, também
sem nenhuma etapa que avise e deixe passar.

#### Scenario: Alteração proposta com verificação vermelha

- **WHEN** uma alteração proposta quebra qualquer das verificações do job `Verificacoes`
- **THEN** o job `Verificacoes` fica vermelho
- **AND** o botão de incorporar fica bloqueado, sem dispensa para administrador

#### Scenario: Um dos jobs reunidos não termina

- **WHEN** um dos jobs que o `Verificacoes` reúne falha, é cancelado, é pulado ou passa do tempo
- **THEN** o `Verificacoes` fica vermelho e nomeia o job, e nunca aparece como pulado

#### Scenario: Nenhum teste fica de fora da divisão

- **WHEN** um grupo de testes de ponta a ponta não está em nenhum dos jobs, ou está em dois
- **THEN** a suíte de testes fica vermelha e nomeia o grupo

#### Scenario: A soma das partes não dá a suíte inteira

- **WHEN** a soma dos casos que passaram e dos pulados nas partes é diferente da suíte inteira, ou uma parte não diz quantos rodou
- **THEN** o `Verificacoes` fica vermelho e diz as duas quantidades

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

### Requirement: Ação de servidor ou rota sem a guarda reprova

Toda ação de servidor, toda rota do site e toda página do painel SHALL passar pela guarda única, que confere a sessão e o papel, antes de
fazer qualquer outra coisa. Uma verificação automática SHALL reprovar a que não passa. Exceção SHALL ser nomeada, com o motivo, e a do painel
SHALL começar pela conferência de que ele está no ar.

#### Scenario: Uma ação nova sem a guarda

- **WHEN** alguém acrescenta uma ação de servidor ou uma rota que não chama a guarda, ou que a chama depois de outra coisa
- **THEN** a verificação fica vermelha e nomeia o arquivo

#### Scenario: Uma página do painel sem a guarda

- **WHEN** alguém acrescenta uma página ao painel sem a guarda, mesmo que a moldura em volta dela a chame
- **THEN** a verificação fica vermelha e nomeia o arquivo

#### Scenario: A entrada, que é pública

- **WHEN** a verificação encontra a página e a ação de entrar
- **THEN** elas passam só se começarem pela conferência de que o painel está no ar, e a saída as mostra como exceção, com o motivo

#### Scenario: A rota pública que já existe

- **WHEN** a verificação encontra a rota da imagem de compartilhamento, que é pública e só devolve uma imagem
- **THEN** ela passa, e a saída a mostra como exceção, com o motivo

#### Scenario: Nada fora da regra

- **WHEN** toda ação, toda rota e toda página do painel passam pela guarda ou são exceção nomeada
- **THEN** a verificação fica verde e diz quantos arquivos, ações, rotas, páginas e exceções leu

## ADDED Requirements

### Requirement: A entrada é provada com contas de verdade, sem segredo e nunca em produção

Em toda alteração proposta, os testes da entrada SHALL rodar contra um serviço de contas criado na própria execução, sem nenhum segredo. Os
mesmos testes SHALL poder rodar contra o projeto de teste, criando e apagando as próprias contas, e SHALL recusar o projeto de produção antes
de qualquer pedido. Nada do que eles digitam SHALL ir a rastro, imagem ou anexo.

#### Scenario: Uma alteração proposta deixa entrar quem não deve

- **WHEN** uma alteração proposta faz uma conta sem papel, banida ou apagada entrar
- **THEN** o job `Verificacoes` fica vermelho, nomeando o caso

#### Scenario: O serviço de contas não sobe

- **WHEN** o serviço de contas da execução não sobe
- **THEN** a suíte termina com erro e diz que não rodou, e nunca verde

#### Scenario: No projeto de teste

- **WHEN** a suíte termina no projeto de teste, com sucesso ou com falha
- **THEN** o número de contas dele é o mesmo de antes

#### Scenario: O endereço é o de produção

- **WHEN** a suíte recebe o endereço do projeto de produção
- **THEN** termina como não executada, com zero pedidos
