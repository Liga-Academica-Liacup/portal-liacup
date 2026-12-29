# Delta · entrada-no-painel

## ADDED Requirements

### Requirement: O link do e-mail e a volta ao site levam ao endereço certo

O link do e-mail da troca de senha SHALL levar ao endereço do painel, que vem da configuração do serviço de contas. "Voltar ao site", na tela
de entrada, SHALL levar ao endereço do site e, na prévia, à raiz do mesmo endereço.

#### Scenario: O link do e-mail no banco local

- **WHEN** a suíte pede o link pela tela e lê o e-mail capturado
- **THEN** o link leva à página da troca no endereço local do painel, e não no do site

#### Scenario: Voltar ao site

- **WHEN** a pessoa escolhe "Voltar ao site" na tela de entrada, no endereço do painel
- **THEN** é levada à raiz do endereço do site, e não a uma página não encontrada

### Requirement: As telas da entrada dizem cada coisa uma vez e têm saída

O aviso que chega pelo endereço, em `/painel` e em `/painel/entrar`, SHALL aparecer uma vez e não voltar quando a página é recarregada. A tela
da troca da senha SHALL oferecer o caminho para a entrada em todos os estados e, para conta sem papel, SHALL trocar o formulário pelo
caminho para pedir outro link. Sem JavaScript, o aviso pode se repetir.

#### Scenario: O aviso ao recarregar

- **WHEN** a pessoa vê, em `/painel` ou em `/painel/entrar`, que os outros aparelhos podem continuar abertos, e recarrega a página
- **THEN** o aviso não aparece de novo
- **AND** antes de recarregar, ele continuava na tela e foi anunciado ao leitor de tela

#### Scenario: A troca com uma conta sem papel

- **WHEN** a pessoa envia a senha nova com o link de uma conta sem papel
- **THEN** vê que a conta não tem acesso, o formulário sai da tela, e o foco vai para "Pedir outro link"

#### Scenario: Voltar da troca para a entrada

- **WHEN** a pessoa abre a tela da troca, com um link que vale ou não
- **THEN** encontra "Voltar para a entrada", que leva à tela de entrada
- **AND** mostrar esse caminho não encerra uma sessão aberta no aparelho

## MODIFIED Requirements

### Requirement: Toda página e toda ação do painel conferem quem pede

Toda página e toda ação do painel, fora as de entrar, de pedir o link e de trocar a senha, SHALL conferir no servidor, a cada pedido, a
sessão, o banimento, a exclusão e o papel, perguntando ao serviço de contas, e nunca confiando só no que o navegador traz. Pedido recusado
SHALL parar ali e levar à tela de entrada. Toda página e toda ação do painel, sem exceção, SHALL conferir também se o pedido chegou pelo
endereço do painel, e, se não chegou, SHALL parar antes de qualquer consulta.

#### Scenario: Alguém abre o painel sem ter entrado

- **WHEN** uma pessoa sem sessão, ou com uma sessão inventada ou alterada, abre uma página do painel
- **THEN** é levada à tela de entrada, e a resposta não traz nada da página

#### Scenario: Uma ação chamada sem passar pela tela

- **WHEN** alguém sem sessão manda direto o pedido de uma ação do painel que exige sessão, em qualquer endereço do site
- **THEN** a ação não acontece

#### Scenario: Uma ação chamada pelo endereço do site

- **WHEN** alguém manda o pedido de cada ação do painel, inclusive entrar, pedir o link e trocar a senha, pelo endereço do site, com o painel
  ligado e os campos certos
- **THEN** nenhuma acontece, o serviço de contas não é consultado, nenhum e-mail é enviado e nenhum cookie é criado
- **AND** isso vale mesmo que a separação pelo endereço falhe antes de a ação ser chamada

#### Scenario: Um formulário do site que envia ao painel

- **WHEN** uma página em outro endereço do mesmo domínio, como o `www`, envia um formulário a uma ação do painel, com a sessão aberta
- **THEN** a ação não acontece, e a sessão continua como estava

#### Scenario: A conta perde o acesso com a sessão aberta

- **WHEN** uma conta com a sessão aberta é banida, apagada ou perde o papel
- **THEN** o pedido seguinte dela é recusado, sem esperar a sessão vencer

### Requirement: A sessão fica fora do alcance dos scripts e vence sem uso

A sessão SHALL ficar num cookie que nenhum script da página lê, enviado só por conexão segura e só ao endereço do painel. Nenhum outro
endereço do domínio SHALL recebê-lo nem conseguir gravar um no lugar dele. Ela SHALL vencer depois de 12 horas sem uso. O navegador NÃO SHALL
falar direto com o serviço de contas.

#### Scenario: O cookie da sessão

- **WHEN** uma pessoa entra no painel
- **THEN** o cookie da sessão não é lido por script, exige conexão segura e não acompanha pedido vindo de formulário de outro site
- **AND** as páginas públicas, no endereço do site, não o recebem

#### Scenario: O cookie no endereço do site

- **WHEN** a pessoa, com a sessão aberta no painel, abre o endereço do site e o `www`, no mesmo navegador
- **THEN** nenhum dos dois recebe o cookie
- **AND** no pedido seguinte ao painel, ele vai

#### Scenario: Na prévia

- **WHEN** a pessoa entra no painel de uma prévia, onde o site e o painel têm o mesmo endereço
- **THEN** o cookie só vai àquele endereço
- **AND** ele acompanha também as páginas públicas dali, que não o leem

#### Scenario: Doze horas sem uso

- **WHEN** a pessoa volta ao painel mais de 12 horas depois da última visita
- **THEN** precisa entrar de novo
