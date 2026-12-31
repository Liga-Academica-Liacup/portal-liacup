# Delta · entrada-no-painel

## MODIFIED Requirements

### Requirement: Sair encerra a sessão

Sair SHALL encerrar todas as sessões da conta, em todos os aparelhos, apagar o cookie e levar à tela de entrada. Se o serviço de contas não
responder, o cookie SHALL ser apagado do mesmo jeito, e a pessoa SHALL ser avisada de que os outros aparelhos podem continuar abertos. A opção de
sair SHALL estar em toda tela do painel que exige sessão, e no celular, dentro do menu.

#### Scenario: A pessoa sai

- **WHEN** a pessoa escolhe sair
- **THEN** chega à tela de entrada, e voltar pelo botão do navegador não mostra o painel

#### Scenario: Sair de qualquer tela

- **WHEN** a pessoa escolhe sair no início, na lista, no formulário novo, na edição ou na confirmação, das notícias ou dos eventos, ou na tela ou numa confirmação do
  processo seletivo, com e sem JavaScript
- **THEN** o resultado é o mesmo em todas

#### Scenario: Sair enviado a uma tela que não o oferece

- **WHEN** alguém com sessão manda direto o pedido de sair, no endereço do painel, a uma tela que não o oferece, como o pedido do link
- **THEN** a ação não acontece, e as sessões da conta continuam valendo
- **AND** a resposta não mostra uma página do site nem nada de uma tela com sessão

#### Scenario: Uma ação das notícias enviada a uma tela que não a oferece

- **WHEN** alguém com sessão manda direto, no endereço do painel, o pedido de publicar, tirar do ar, arquivar ou restaurar a uma tela que não o oferece
- **THEN** a ação não acontece, e a notícia fica como estava

#### Scenario: Uma ação dos eventos enviada a uma tela que não a oferece

- **WHEN** alguém com sessão manda direto, no endereço do painel, o pedido de criar, salvar, publicar, tirar do ar, arquivar ou restaurar um evento a uma tela que não o
  oferece, como a lista de notícias
- **THEN** a ação não acontece, e nenhum evento é criado nem alterado

#### Scenario: Uma ação do edital enviada a uma tela que não a oferece

- **WHEN** alguém com sessão manda direto, no endereço do painel, o pedido de enviar, publicar, tirar do ar ou descartar o edital a uma tela que não o oferece, como a
  lista de eventos
- **THEN** a ação não acontece, e nenhum edital é guardado, trocado nem apagado

#### Scenario: Uma ação enviada a outra tela, na prévia

- **WHEN** na prévia, onde o site e o painel têm o mesmo endereço, o pedido de sair ou o de uma ação das notícias, dos eventos ou do edital chega a uma tela que não o
  oferece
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
