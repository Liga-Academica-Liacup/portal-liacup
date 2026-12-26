## ADDED Requirements

### Requirement: A recuperação da senha é provada com o e-mail de verdade, capturado

Em toda alteração proposta, os testes SHALL pedir o link pela tela, ler o e-mail capturado no serviço de contas criado na própria execução e
trocar a senha com ele, sem mandar nada para fora. No projeto de teste, a troca SHALL ser provada com um link gerado pelo próprio teste, e a
saída SHALL dizer que o envio não foi provado ali. O link NÃO SHALL ir a rastro, imagem, anexo nem saída.

#### Scenario: O caminho inteiro

- **WHEN** a suíte do painel roda no banco local
- **THEN** o e-mail capturado leva à página da troca, a senha é trocada, e o mesmo link é recusado na segunda vez

#### Scenario: O e-mail não chega à captura

- **WHEN** o e-mail não aparece na captura dentro do prazo do teste
- **THEN** a suíte fica vermelha e diz que o envio não foi provado

#### Scenario: No projeto de teste

- **WHEN** a suíte termina no projeto de teste, com sucesso ou com falha
- **THEN** as contas e os registros da contagem que ela criou foram apagados, e nenhum e-mail foi pedido para fora

## MODIFIED Requirements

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

#### Scenario: A recuperação da senha, que é pública

- **WHEN** a verificação encontra as páginas e as ações de pedir o link e de trocar a senha
- **THEN** as quatro passam só se começarem pela conferência de que o painel está no ar, e a saída as mostra como exceção, com o motivo

#### Scenario: A rota pública que já existe

- **WHEN** a verificação encontra a rota da imagem de compartilhamento, que é pública e só devolve uma imagem
- **THEN** ela passa, e a saída a mostra como exceção, com o motivo

#### Scenario: Nada fora da regra

- **WHEN** toda ação, toda rota e toda página do painel passam pela guarda ou são exceção nomeada
- **THEN** a verificação fica verde e diz quantos arquivos, ações, rotas, páginas e exceções leu
