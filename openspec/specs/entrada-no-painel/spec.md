# entrada-no-painel Specification

## Purpose
A porta do painel da diretoria: entrar, sair, trocar a senha por um link no e-mail, a sessão e a conferência de quem pede, em cada
página e em cada ação. Existe para que só conta com papel da diretoria chegue ao painel, e para que a tela, a recusa, o tempo da resposta e o
registro não digam a ninguém quem tem conta. O interruptor que a deixa fora do ar está em `publicacao-do-site`, e a contagem de tentativas no
banco, em `camada-de-dados`. Nasceu na change `entrar-no-painel` (R3), e a recuperação de senha veio na `recuperar-a-senha`.

## Requirements

### Requirement: Só conta com papel da diretoria entra no painel

A entrada no painel SHALL ser por e-mail e senha, conferidos pelo serviço de contas do banco, e SHALL abrir só para conta com papel de
administrador ou de editor, nem banida nem apagada. Os dois campos SHALL ser conferidos no servidor antes de qualquer pergunta a esse
serviço.

#### Scenario: Uma conta com papel entra

- **WHEN** uma pessoa com conta de administrador ou de editor digita o e-mail e a senha certos
- **THEN** chega à página do painel, que mostra o e-mail dela e a opção de sair

#### Scenario: Uma conta sem papel

- **WHEN** uma pessoa digita o e-mail e a senha certos de uma conta sem papel, ou com um papel que não abre o painel
- **THEN** vê que a conta não tem acesso, e nenhuma sessão fica aberta

#### Scenario: Um campo vazio ou fora da forma

- **WHEN** o pedido chega sem senha, com um e-mail malformado ou com um texto acima do tamanho máximo, mesmo sem passar pela tela
- **THEN** é recusado, com o erro no campo certo
- **AND** o serviço de contas não é consultado

### Requirement: A recusa da entrada não revela nada sobre a conta

Senha errada, e-mail que não existe, conta banida e conta apagada SHALL receber exatamente a mesma resposta, no mesmo tempo: toda tentativa
contada que não entra SHALL ser respondida depois de pelo menos 1 segundo. A mensagem do serviço de contas NÃO SHALL chegar à tela nem ao
registro do servidor, e o registro NÃO SHALL trazer e-mail, senha nem endereço de quem tentou.

#### Scenario: As quatro recusas

- **WHEN** alguém tenta entrar com senha errada, com um e-mail sem conta, com uma conta banida e com uma conta apagada
- **THEN** as quatro respostas são iguais, no texto e no código

#### Scenario: O tempo da recusa

- **WHEN** os testes medem a recusa de um e-mail com conta e a de um sem conta, com o serviço de contas respondendo em menos de 1 segundo
- **THEN** nenhuma sai antes de 1 segundo, e as duas medianas diferem em no máximo 50 ms
- **AND** a saída diz quantos pedidos mediu, as medianas e a menor resposta

#### Scenario: O serviço de contas não responde

- **WHEN** o serviço de contas está fora ou demora demais
- **THEN** a pessoa vê que não foi possível entrar agora, sem detalhe técnico
- **AND** o registro diz só o motivo, de uma lista fechada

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

### Requirement: As tentativas de entrar têm limite por e-mail e por endereço

Em 15 minutos, a entrada SHALL aceitar no máximo 5 tentativas do mesmo e-mail vindas do mesmo endereço, 20 do mesmo endereço e 30 do mesmo
e-mail. Passado o limite, a tentativa SHALL ser recusada sem consultar o serviço de contas. Se a contagem não puder ser feita, ninguém SHALL
entrar.

#### Scenario: A sexta tentativa

- **WHEN** alguém erra a senha cinco vezes e tenta a sexta, do mesmo endereço, em menos de 15 minutos
- **THEN** é recusado e vê quanto tempo esperar, mesmo com a senha certa
- **AND** a resposta é a mesma quando o e-mail não tem conta

#### Scenario: Muitos pedidos ao mesmo tempo

- **WHEN** dez tentativas do mesmo e-mail e do mesmo endereço chegam juntas
- **THEN** no máximo cinco são conferidas

#### Scenario: O prazo passa

- **WHEN** passam 15 minutos da tentativa mais antiga que conta
- **THEN** a pessoa pode tentar de novo

#### Scenario: A contagem não funciona

- **WHEN** falta a configuração da contagem, ou ela não responde
- **THEN** ninguém entra, e a tela diz que não foi possível entrar agora

### Requirement: As respostas do painel são só de quem pediu

Nenhuma resposta do painel SHALL trazer a chave de serviço, liberar a leitura por outro site ou poder ser guardada por navegador ou
intermediário, e toda ela SHALL dizer ao buscador que não a indexe. Isso SHALL ser conferido a cada alteração com uma sessão aberta.

#### Scenario: A página com sessão

- **WHEN** os testes abrem a página do painel com uma sessão aberta, como documento e na forma da troca de página
- **THEN** nenhuma resposta traz o `Access-Control-Allow-Origin` nem o valor de prova da chave de serviço
- **AND** todas proíbem a guarda e a indexação, e a saída diz quantas respostas leu

### Requirement: A credencial de demonstração do protótipo não entra

Um teste de ponta a ponta SHALL tentar entrar com a credencial de demonstração, lida do protótipo na hora, e SHALL ver a recusa. O valor NÃO
SHALL aparecer na saída, em rastro, em imagem nem em anexo do CI.

#### Scenario: A tentativa com a credencial

- **WHEN** o teste digita a credencial de demonstração na tela de entrada
- **THEN** ela é recusada
- **AND** na mesma execução uma conta de teste com papel entra

#### Scenario: A credencial lida entra

- **WHEN** a credencial que o teste leu abre o painel
- **THEN** o teste fica vermelho, sem mostrar o valor

#### Scenario: A credencial não foi encontrada

- **WHEN** o teste não acha a credencial no protótipo
- **THEN** fica vermelho e diz que nada foi conferido

### Requirement: As telas do painel cumprem as medidas das páginas públicas

A tela de entrada, a do pedido do link, a da troca da senha e a página do painel SHALL ter zero violações de acessibilidade e zero rolagem
horizontal nas sete larguras, em 320 px e com o zoom de 200%, SHALL funcionar só pelo teclado e SHALL anunciar o erro ao leitor de tela.
Entrar, pedir o link e trocar a senha SHALL funcionar sem JavaScript.

#### Scenario: A medição

- **WHEN** os testes abrem as quatro telas em cada largura, com os formulários vazios, com erro e enviando
- **THEN** não há violação nem rolagem, e a saída diz quantas telas, estados e larguras mediu

#### Scenario: O erro

- **WHEN** a entrada é recusada
- **THEN** a mensagem aparece e é anunciada, o e-mail digitado continua no campo, e a senha não

#### Scenario: Mostrar a senha

- **WHEN** a pessoa escolhe mostrar a senha, pelo toque ou pelo teclado
- **THEN** o texto aparece no campo, o controle passa a oferecer ocultar, e o leitor de tela sabe o estado
- **AND** o que foi digitado continua no campo, e o foco fica onde estava

#### Scenario: O campo de senha

- **WHEN** a pessoa olha o campo de senha, na entrada ou na troca
- **THEN** ele tem a mesma largura do campo de e-mail, com um só botão dentro, de pelo menos 44 px: um olho aberto com a senha escondida e
  um olho riscado com ela visível
- **AND** o texto digitado não passa por baixo do botão
- **AND** sem JavaScript, o botão não aparece

### Requirement: Pedir o link de troca não revela quem tem conta

A tela de entrada SHALL oferecer a recuperação da senha, por um link mandado ao e-mail da conta. O pedido SHALL receber a mesma resposta, no
mesmo tempo, com e sem conta, com o limite estourado e com o envio falhando. O endereço do link NÃO SHALL vir do pedido.

#### Scenario: Com e sem conta

- **WHEN** alguém pede o link para um e-mail que tem conta e para um que não tem
- **THEN** as duas respostas são iguais no texto e no código, nenhuma sai antes de 1 segundo, e as medianas diferem em no máximo 50 ms
- **AND** só o e-mail que tem conta recebe o link

#### Scenario: O limite estourado ou o envio falhando

- **WHEN** o pedido passa do limite, ou o e-mail não pode ser enviado
- **THEN** a tela mostra a mesma resposta de sempre
- **AND** o registro do servidor não traz o e-mail nem o link

#### Scenario: O pedido não pode ser contado

- **WHEN** falta a configuração da contagem, ou ela não responde
- **THEN** a tela diz que não foi possível pedir o link agora, seja qual for o e-mail, e nada é enviado

#### Scenario: Um e-mail fora da forma

- **WHEN** o pedido chega sem e-mail ou com um malformado
- **THEN** é recusado, com o erro no campo, sem contar tentativa nem consultar o serviço de contas

### Requirement: O link de troca vale uma vez e por uma hora

O link SHALL valer por 1 hora e para uma troca só. Abrir o link NÃO SHALL gastá-lo; só o envio da senha nova SHALL gastar. O código do link
NÃO SHALL ir a outro site nem ao registro que o portal escreve.

#### Scenario: O link aberto por um robô de e-mail

- **WHEN** o link é aberto uma ou mais vezes sem que a senha nova seja enviada
- **THEN** ele continua valendo para a pessoa

#### Scenario: O link usado pela segunda vez

- **WHEN** alguém envia uma senha nova com um link que já trocou a senha
- **THEN** vê que o link não vale mais e como pedir outro, e a senha não muda

#### Scenario: Link vencido, inventado ou de conta que não pode entrar

- **WHEN** o link passou de 1 hora, foi inventado, ou é de uma conta banida ou apagada
- **THEN** a resposta é a mesma do link já usado

#### Scenario: Endereço sem código

- **WHEN** alguém abre a página da troca sem código, ou com um fora da forma
- **THEN** vê como pedir outro link, e o serviço de contas não é consultado

#### Scenario: Saída para outro site

- **WHEN** a pessoa sai da página da troca para outro site
- **THEN** o outro site não recebe o código

### Requirement: Trocar a senha fecha os outros aparelhos e abre este

Trocada a senha, as outras sessões da conta SHALL ser encerradas, e a pessoa SHALL entrar no painel neste aparelho, sem passar pela tela de
entrada. Só conta com papel da diretoria SHALL trocar a senha.

#### Scenario: A troca

- **WHEN** uma pessoa com papel envia uma senha nova com um link que vale
- **THEN** chega ao painel já dentro
- **AND** o pedido seguinte de outro aparelho que estava aberto é levado à tela de entrada
- **AND** a senha antiga deixa de entrar, e a nova entra

#### Scenario: Conta sem papel

- **WHEN** o link é de uma conta sem papel
- **THEN** a pessoa vê que a conta não tem acesso, a senha não muda, e nenhuma sessão fica aberta

#### Scenario: A senha nova é igual à antiga

- **WHEN** a pessoa envia a senha que já usava
- **THEN** o resultado é o mesmo de uma troca

#### Scenario: O serviço cai no meio

- **WHEN** o serviço de contas para de responder antes de a senha ser trocada
- **THEN** a pessoa vê que não foi possível trocar agora e que pode pedir outro link, sem detalhe técnico, e nenhuma sessão fica aberta

#### Scenario: Os outros aparelhos não foram encerrados

- **WHEN** a senha é trocada, mas o serviço não confirma o fim das outras sessões
- **THEN** a pessoa entra e vê que os outros aparelhos podem continuar abertos

### Requirement: A senha nova é longa, e nada mais se exige dela

A senha nova SHALL ter de 12 caracteres a 72 bytes, conferidos no servidor, sem exigência de símbolo, número ou maiúscula. Colar SHALL ser
permitido.

#### Scenario: Senha curta ou longa demais

- **WHEN** a senha nova tem menos de 12 caracteres ou mais de 72 bytes, mesmo sem passar pela tela
- **THEN** é recusada, com o erro no campo, e o link continua valendo

#### Scenario: Uma frase comum

- **WHEN** a senha nova é uma frase de 12 caracteres ou mais, só com letras e espaços
- **THEN** é aceita como foi digitada

### Requirement: Quem foi trancado por erros de outra pessoa consegue entrar

Erros de senha no nome de um e-mail NÃO SHALL impedir a pessoa dona dele de entrar pela recuperação da senha. O limite por e-mail da entrada
SHALL continuar valendo.

#### Scenario: Trinta erros de propósito

- **WHEN** alguém erra 30 vezes a senha de um e-mail, de vários endereços, e a dona do e-mail pede o link e troca a senha
- **THEN** ela entra no painel, com o limite da entrada ainda fechado

#### Scenario: Os pedidos de link também foram gastos

- **WHEN** quem ataca também gastou os pedidos de link daquele e-mail na última hora
- **THEN** o link do último pedido, que já está na caixa da pessoa, ainda troca a senha e a deixa entrar

### Requirement: Pedir o link e trocar a senha têm limite próprio

Em 1 hora, o portal SHALL aceitar no máximo 3 pedidos de link para o mesmo e-mail, 10 do mesmo endereço e 10 envios de senha nova do mesmo
endereço. Tentar entrar NÃO SHALL gastar esses limites.

#### Scenario: O quarto pedido de link

- **WHEN** chega o quarto pedido para o mesmo e-mail em menos de 1 hora
- **THEN** nada é enviado, e a tela mostra a mesma resposta

#### Scenario: Muitos links inventados

- **WHEN** o mesmo endereço envia a décima primeira senha nova em menos de 1 hora
- **THEN** é recusado e vê quanto tempo esperar, sem consulta ao serviço de contas

### Requirement: O link do e-mail e a volta ao site levam ao endereço certo

O link do e-mail da troca de senha SHALL levar a `/nova-senha`, no endereço do painel, que vem da configuração do serviço de contas. "Voltar ao
site", na tela de entrada, SHALL levar ao endereço do site e, na prévia, à raiz do mesmo endereço.

#### Scenario: O link do e-mail no banco local

- **WHEN** a suíte pede o link pela tela e lê o e-mail capturado
- **THEN** o link leva a `/nova-senha` no endereço local do painel, e não no do site, sem `/painel` no caminho
- **AND** ele abre a tela da troca direto, sem desvio

#### Scenario: Voltar ao site

- **WHEN** a pessoa escolhe "Voltar ao site" na tela de entrada, no endereço do painel
- **THEN** é levada à raiz do endereço do site, e não a uma página não encontrada

### Requirement: As telas da entrada dizem cada coisa uma vez e têm saída

O aviso que chega pelo endereço, no início do painel e na entrada, SHALL aparecer uma vez e não voltar quando a página é recarregada. A tela do
pedido do link e a da troca da senha SHALL oferecer o caminho para a entrada em todos os estados, inclusive sem internet. Para conta sem papel, a
da troca SHALL trocar o formulário pelo caminho para pedir outro link. Sem JavaScript, o aviso pode se repetir.

#### Scenario: O aviso ao recarregar

- **WHEN** a pessoa vê, no início do painel ou na entrada, que os outros aparelhos podem continuar abertos, e recarrega a página
- **THEN** o aviso não aparece de novo
- **AND** antes de recarregar, ele continuava na tela e foi anunciado ao leitor de tela

#### Scenario: A troca com uma conta sem papel

- **WHEN** a pessoa envia a senha nova com o link de uma conta sem papel
- **THEN** vê que a conta não tem acesso, o formulário sai da tela, e o foco vai para "Pedir outro link"

#### Scenario: Voltar da troca para a entrada

- **WHEN** a pessoa abre a tela da troca, com um link que vale ou não
- **THEN** encontra "Voltar para a entrada", que leva à tela de entrada
- **AND** mostrar esse caminho não encerra uma sessão aberta no aparelho

#### Scenario: O pedido do link sem internet

- **WHEN** a pessoa pede o link, com JavaScript, e o aparelho está sem internet
- **THEN** vê que não foi possível pedir agora, com o foco no caminho para tentar de novo
- **AND** encontra também "Voltar para a entrada", e mostrar esse caminho não encerra uma sessão aberta no aparelho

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
