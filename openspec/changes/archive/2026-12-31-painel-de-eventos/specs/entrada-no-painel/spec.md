# entrada-no-painel

## ADDED Requirements

### Requirement: Salvar com o serviço de contas sem resposta não grava nem encerra a sessão

Se o serviço de contas não responde na hora de criar ou de salvar uma notícia ou um evento, o painel NÃO SHALL gravar nada. Com JavaScript, a tela SHALL continuar no
formulário, com o que foi digitado e um aviso, e a sessão SHALL continuar como estava. Isso SHALL valer só para o serviço sem resposta, e só para essas ações: quem não tem
sessão ou perdeu o acesso SHALL ser levado à tela de entrada.

#### Scenario: Com JavaScript

- **WHEN** a pessoa salva uma notícia ou um evento, novo ou em edição, com JavaScript, e o serviço de contas não responde
- **THEN** nada é gravado, e o que ela digitou continua nos campos, com um aviso que diz isso
- **AND** quando o serviço volta, salvar de novo grava, sem entrar outra vez

#### Scenario: Uma foto escolhida

- **WHEN** a pessoa salva uma notícia com uma foto escolhida, e o serviço de contas não responde
- **THEN** a foto não é tratada nem guardada, e nenhuma foto da notícia muda

#### Scenario: Sem JavaScript

- **WHEN** a pessoa salva sem JavaScript, e o serviço de contas não responde
- **THEN** nada é gravado, e ela é levada à tela de entrada, onde o que foi digitado se perde
- **AND** a documentação de segurança diz esse limite

#### Scenario: Sem sessão ou sem acesso

- **WHEN** alguém sem sessão, ou com uma conta que perdeu o papel, manda salvar, e o serviço de contas responde
- **THEN** nada é gravado, e a pessoa é levada à tela de entrada, como em qualquer outra ação

## MODIFIED Requirements

### Requirement: Toda página e toda ação do painel conferem quem pede

Toda página e toda ação do painel, fora as de entrar, de pedir o link e de trocar a senha, SHALL conferir no servidor, a cada pedido, a
sessão, o banimento, a exclusão e o papel, perguntando ao serviço de contas. Pedido recusado SHALL parar ali e levar à tela de entrada; ao
salvar com esse serviço sem resposta, vale a regra própria. Todas, sem exceção, SHALL conferir antes de qualquer consulta se o pedido chegou
pelo endereço do painel, e parar se não chegou.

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

### Requirement: Sair encerra a sessão

Sair SHALL encerrar todas as sessões da conta, em todos os aparelhos, apagar o cookie e levar à tela de entrada. Se o serviço de contas não
responder, o cookie SHALL ser apagado do mesmo jeito, e a pessoa SHALL ser avisada de que os outros aparelhos podem continuar abertos. A opção de
sair SHALL estar em toda tela do painel que exige sessão, e no celular, dentro do menu.

#### Scenario: A pessoa sai

- **WHEN** a pessoa escolhe sair
- **THEN** chega à tela de entrada, e voltar pelo botão do navegador não mostra o painel

#### Scenario: Sair de qualquer tela

- **WHEN** a pessoa escolhe sair no início, na lista, no formulário novo ou na edição, das notícias ou dos eventos, ou na confirmação de uma notícia, com e sem JavaScript
- **THEN** o resultado é o mesmo em todas

#### Scenario: Sair enviado a uma tela que não o oferece

- **WHEN** alguém com sessão manda direto o pedido de sair, no endereço do painel, a uma tela que não o oferece, como o pedido do link
- **THEN** a ação não acontece, e as sessões da conta continuam valendo
- **AND** a resposta não mostra uma página do site nem nada de uma tela com sessão

#### Scenario: Uma ação das notícias enviada a uma tela que não a oferece

- **WHEN** alguém com sessão manda direto, no endereço do painel, o pedido de publicar, tirar do ar, arquivar ou restaurar a uma tela que não o oferece
- **THEN** a ação não acontece, e a notícia fica como estava

#### Scenario: Uma ação dos eventos enviada a uma tela que não a oferece

- **WHEN** alguém com sessão manda direto, no endereço do painel, o pedido de criar ou de salvar um evento a uma tela que não o oferece, como a lista de notícias
- **THEN** a ação não acontece, e nenhum evento é criado nem alterado

#### Scenario: Uma ação enviada a outra tela, na prévia

- **WHEN** na prévia, onde o site e o painel têm o mesmo endereço, o pedido de sair ou o de uma ação das notícias ou dos eventos chega a uma tela que não o oferece
- **THEN** a ação só acontece com a sessão certa e sem vir de outra origem, e só com a conta de quem enviou o pedido
- **AND** a que grava conteúdo exige também que o pedido diga a origem, e "sair" não exige
- **AND** sem sessão, ou vinda de outra origem, nada muda

#### Scenario: Havia outro aparelho aberto

- **WHEN** a mesma conta estava aberta em outro aparelho
- **THEN** o pedido seguinte desse aparelho é levado à tela de entrada

#### Scenario: O serviço de contas não responde ao sair

- **WHEN** a pessoa escolhe sair e o serviço de contas está fora
- **THEN** sai neste aparelho, e a tela de entrada avisa que os outros podem continuar abertos

#### Scenario: Sair sem internet

- **WHEN** a pessoa escolhe sair, com JavaScript, e o aparelho está sem internet
- **THEN** a tela diz, em português, que ela ainda não saiu, e o botão de sair continua ali
