# Delta · fundacao-e-ci

## MODIFIED Requirements

### Requirement: Ação de servidor ou rota sem a guarda reprova

Toda ação de servidor, toda rota do site e toda página do painel SHALL passar pela guarda única, que confere a sessão e o papel, antes de
tudo. Uma verificação automática SHALL reprovar a que não passa. Exceção SHALL ser nomeada, com o motivo, e a do painel SHALL começar pela
conferência de que ele está no ar. Só as ações de salvar nomeadas ali SHALL usar a saída em que a guarda não interrompe, para o serviço de
contas sem resposta, devolvendo a tela logo em seguida.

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

#### Scenario: A foto da notícia, que é pública

- **WHEN** a verificação encontra a rota pública da foto de uma notícia, que só lê, e lê como visitante
- **THEN** ela passa, e a saída a mostra como exceção, com o motivo
- **AND** a rota da foto do painel passa pela guarda, e qualquer outro método na rota pública reprova

#### Scenario: O edital, que é público

- **WHEN** a verificação encontra a rota pública do edital, que só lê, e lê como visitante
- **THEN** ela passa só se começar pela conferência de que o site está publicado e o painel, no ar, e a saída a mostra como exceção, com o motivo
- **AND** a rota do edital no painel passa pela guarda, e qualquer outro método na rota pública reprova

#### Scenario: A saída que não interrompe, fora do lugar

- **WHEN** uma página, uma rota ou uma ação que não é das quatro de salvar usa a saída que não interrompe
- **THEN** a verificação fica vermelha e nomeia o arquivo

#### Scenario: Uma ação de salvar que segue sem conta

- **WHEN** uma das quatro ações de salvar usa essa saída e não devolve a tela logo depois da guarda
- **THEN** a verificação fica vermelha e nomeia a ação

#### Scenario: Nada fora da regra

- **WHEN** toda ação, toda rota e toda página do painel passam pela guarda ou são exceção nomeada
- **THEN** a verificação fica verde e diz quantos arquivos, ações, rotas, páginas e exceções leu
