## ADDED Requirements

### Requirement: O valor da chave de serviço não aparece em nenhuma resposta do site

Os testes de ponta a ponta SHALL rodar o site com um valor de prova, sem segredo, no lugar da chave de serviço, e SHALL procurar esse
valor no corpo e nos cabeçalhos da resposta de cada página da lista única e de cada rota, inclusive na forma que o navegador pede ao
trocar de página. A busca SHALL alcançar a página feita a cada pedido, que não passa pela compilação.

#### Scenario: Uma página feita a cada pedido mostra a chave

- **WHEN** uma página lê a chave no servidor durante o pedido e a põe na resposta
- **THEN** o teste fica vermelho e nomeia a página, sem mostrar o valor

#### Scenario: Nenhuma resposta traz o valor

- **WHEN** nenhuma resposta traz o valor de prova
- **THEN** o teste fica verde e diz quantas páginas, rotas e respostas leu

#### Scenario: Uma página entra na lista

- **WHEN** uma página é acrescentada à lista única
- **THEN** ela passa a ser lida, sem ninguém alterar o teste

### Requirement: Ação de servidor ou rota sem a guarda reprova

Toda ação de servidor e toda rota do site SHALL passar pela guarda única, que confere a sessão e o papel, antes de fazer qualquer outra
coisa. Uma verificação automática SHALL reprovar a que não passa. Exceção SHALL ser nomeada, com o motivo.

#### Scenario: Uma ação nova sem a guarda

- **WHEN** alguém acrescenta uma ação de servidor ou uma rota que não chama a guarda, ou que a chama depois de outra coisa
- **THEN** a verificação fica vermelha e nomeia o arquivo

#### Scenario: A rota pública que já existe

- **WHEN** a verificação encontra a rota da imagem de compartilhamento, que é pública e só devolve uma imagem
- **THEN** ela passa, e a saída a mostra como exceção, com o motivo

#### Scenario: Nada fora da regra

- **WHEN** toda ação e toda rota passam pela guarda ou são exceção nomeada
- **THEN** a verificação fica verde e diz quantos arquivos, ações, rotas e exceções leu

### Requirement: A credencial de demonstração fica só no protótipo

A credencial de demonstração que o protótipo traz NÃO SHALL aparecer em nenhum arquivo versionado fora da pasta dele, e NÃO SHALL ser
usada em conta nenhuma. Uma verificação automática SHALL lê-la do próprio protótipo, sem a repetir no código nem na saída.

#### Scenario: Alguém copia a credencial para o site

- **WHEN** um arquivo versionado fora da pasta do protótipo traz a credencial
- **THEN** a verificação fica vermelha e nomeia o arquivo, sem mostrar o valor

#### Scenario: A credencial não foi encontrada no protótipo

- **WHEN** a verificação não acha a credencial no protótipo
- **THEN** ela fica vermelha e diz que nada foi conferido

### Requirement: O cadastro público fica fechado

A configuração do banco no repositório SHALL manter desligados o cadastro público e o login anônimo, e uma verificação automática SHALL
conferir os dois. Conta SHALL nascer só pela administração.

#### Scenario: Alguém liga o cadastro público

- **WHEN** uma mudança liga o cadastro público ou o login anônimo na configuração do repositório
- **THEN** a suíte de testes fica vermelha e diz qual dos dois foi ligado
