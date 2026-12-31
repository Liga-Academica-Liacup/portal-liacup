## ADDED Requirements

### Requirement: Cada ação sobre o evento parte de uma situação e leva a outra

O painel SHALL oferecer publicar, do rascunho para publicado; tirar do ar, do publicado para rascunho; arquivar, do rascunho ou do publicado para arquivado; e restaurar,
do arquivado sempre para rascunho. A lista SHALL oferecer em cada evento só as que valem para a situação dele, também nos que já passaram. Nenhuma ação SHALL apagar o
evento nem mudar o conteúdo dele.

#### Scenario: Publicar e desfazer

- **WHEN** a pessoa publica um rascunho e depois o tira do ar, com ou sem JavaScript
- **THEN** a lista mostra "Publicado" depois da primeira ação e "Rascunho" depois da segunda, cada uma com um aviso
- **AND** o conteúdo do evento é o mesmo do começo

#### Scenario: Restaurar um que estava no site

- **WHEN** a pessoa arquiva um evento publicado e depois o restaura
- **THEN** ele volta como "Rascunho", e o site não o mostra
- **AND** isso vale também para um arquivado antes desta regra, ainda marcado como publicado

#### Scenario: Duas pessoas

- **WHEN** duas pessoas abrem o mesmo evento, a primeira o muda, e a segunda publica, tira do ar, arquiva ou restaura a partir do que tinha aberto
- **THEN** a ação da segunda não muda nada, e ela lê que o evento mudou depois de aberto
- **AND** a lista mostra a situação de agora

#### Scenario: Um pedido fora da situação de partida

- **WHEN** alguém com sessão manda direto o pedido de publicar um arquivado, com a versão certa
- **THEN** nada muda

#### Scenario: Um pedido com campo a mais

- **WHEN** alguém com sessão manda direto uma das quatro ações com um título, uma situação ou um destino a mais no pedido
- **THEN** nenhum desses valores é usado, e só a situação muda, pela regra da ação

#### Scenario: O banco grava e não responde

- **WHEN** o banco faz a mudança, mas a resposta não chega a tempo
- **THEN** a pessoa lê que não houve confirmação e que precisa conferir a situação antes de tentar de novo
- **AND** a segunda tentativa não muda nada, e o aviso dela não diz que foi outra pessoa

#### Scenario: Depois da ação

- **WHEN** qualquer uma das quatro termina, com sucesso ou não
- **THEN** a pessoa chega à lista inteira dos eventos, sem busca nem filtro, com um aviso que não volta ao recarregar
- **AND** nada do pedido escolhe esse destino nem escreve esse aviso

#### Scenario: O foco depois de restaurar

- **WHEN** a pessoa restaura um evento pelo teclado, e o botão que ela usou some da lista, no endereço do painel ou na prévia
- **THEN** o foco vai ao aviso, e não ao começo da página

### Requirement: O que muda o site ou esconde o evento pede confirmação

Publicar, tirar do ar e arquivar SHALL passar por uma tela de confirmação, com o título do evento, o efeito em uma frase, o cartão como `/eventos` o mostra, "Cancelar" e o
botão da ação. Se o dia do evento já passou em Brasília, a de publicar SHALL dizer que ele aparece em "Anteriores". A ação SHALL valer só para a versão que essa tela
mostrou. Restaurar NÃO SHALL pedir confirmação. Tudo SHALL funcionar sem JavaScript.

#### Scenario: Ler o que vai ao ar

- **WHEN** a pessoa escolhe publicar um rascunho de hoje em diante
- **THEN** vê, antes de publicar, o título, que qualquer pessoa vai poder ver e o cartão igual ao que `/eventos` vai mostrar em "Próximos"
- **AND** abrir essa tela não muda nada

#### Scenario: Um evento que já passou

- **WHEN** a pessoa escolhe publicar um rascunho com a data de ontem
- **THEN** lê que ele aparece em "Anteriores", e vê o cartão como fica lá, sem link nem "Inscrição prévia"
- **AND** se o evento tem link de inscrição, lê que ele não aparece no site

#### Scenario: Cancelar

- **WHEN** a pessoa escolhe "Cancelar"
- **THEN** volta à lista, e o evento fica como estava

#### Scenario: Tirar do ar

- **WHEN** a pessoa escolhe tirar um evento do ar
- **THEN** lê que ele sai do site e volta a ser rascunho, que quem está com a página aberta ainda o vê e que cópias já feitas não mudam
- **AND** a tela não promete prazo

#### Scenario: O evento mudou com a confirmação aberta

- **WHEN** outra pessoa edita o rascunho enquanto a confirmação de publicar está aberta, e a primeira confirma
- **THEN** nada é publicado, e ela lê que o evento mudou

#### Scenario: O passo não vale mais

- **WHEN** alguém abre a confirmação de publicar de um evento que já está publicado ou arquivado
- **THEN** lê a situação de agora e encontra a volta à lista, sem o botão de publicar

#### Scenario: Um endereço que não existe

- **WHEN** alguém com sessão abre a confirmação com um identificador que não existe, malformado, ou com um passo desconhecido
- **THEN** recebe a página de não encontrada do painel

### Requirement: Do formulário do evento, a pessoa chega à publicação lendo o que vai ao ar

No evento novo e no rascunho, o formulário SHALL oferecer, além de "Salvar", um botão que salva e abre a confirmação de publicar, e SHALL dizer o que ele faz. Esse botão
NÃO SHALL publicar. Num publicado, ele NÃO SHALL aparecer, e a tela SHALL dizer que salvar muda o site.

#### Scenario: Do evento novo ao ar

- **WHEN** a pessoa escreve um evento novo, escolhe "Revisar e publicar" e confirma, com ou sem JavaScript
- **THEN** o evento é guardado como rascunho, a confirmação mostra o que ela escreveu, e só depois de confirmar o evento está publicado

#### Scenario: Parar no meio

- **WHEN** a pessoa escolhe "Revisar e publicar" e depois "Cancelar"
- **THEN** o rascunho continua guardado, e o site não o mostra

#### Scenario: Um campo errado

- **WHEN** a pessoa escolhe "Revisar e publicar" com um campo obrigatório vazio
- **THEN** nada é guardado, e o formulário mostra o erro como em "Salvar"

#### Scenario: A tecla Enter

- **WHEN** a pessoa aperta Enter num campo de uma linha do formulário
- **THEN** acontece o mesmo que em "Salvar"

#### Scenario: Um destino inventado

- **WHEN** alguém com sessão manda direto o pedido de criar ou de salvar com outro destino, como um endereço de fora
- **THEN** nada é guardado, e a resposta não leva a esse endereço

#### Scenario: O serviço de contas fora

- **WHEN** a pessoa escolhe "Revisar e publicar", com JavaScript, e o serviço de contas não responde
- **THEN** o que foi digitado e a sessão continuam, como em "Salvar", e nada é guardado

## MODIFIED Requirements

### Requirement: A lista mostra todos os eventos, com a situação de cada um

A lista SHALL mostrar os eventos do banco, inclusive os que o site não mostra, da data mais distante no futuro para a mais antiga, com o
título, "Próximos" ou "Anteriores", a data, o local e a situação. "Próximos" e "Anteriores" SHALL sair da data, pela fronteira do site, a
meia-noite de Brasília. Ela SHALL dizer quantos existem e mostrar até 100, sem depender do interruptor das páginas da R2 e com a conta de
quem pede.

#### Scenario: As três situações

- **WHEN** a pessoa abre a lista com um rascunho, um evento publicado e um arquivado no banco
- **THEN** vê os três, cada um com a sua situação escrita, "Rascunho", "Publicado" ou "Arquivado", e a contagem total

#### Scenario: O evento de hoje

- **WHEN** a pessoa abre a lista às 23h00 de Brasília, com um evento de hoje às 19h00 e outro de ontem
- **THEN** o de hoje está em "Próximos", e o de ontem, em "Anteriores"

#### Scenario: A ação de cada evento

- **WHEN** a pessoa chega às ações de um evento na lista, com o mouse, com o teclado ou com o leitor de tela
- **THEN** encontra, no rascunho, "Editar", "Publicar" e "Arquivar"; no publicado, "Editar", "Tirar do ar" e "Arquivar"; e no arquivado, "Abrir" e "Restaurar"
- **AND** cada uma é um ícone com o foco visível, a dica e um nome que diz a ação, o título, a data e a hora do evento
- **AND** a área de toque de cada uma tem pelo menos 44 px

#### Scenario: As páginas da R2 desligadas

- **WHEN** a pessoa abre a lista com o interruptor das páginas da R2 desligado
- **THEN** a lista, o formulário novo e a edição funcionam do mesmo jeito
- **AND** a página pública de Eventos continua fora do ar

#### Scenario: Mais de 100 eventos

- **WHEN** o banco tem 101 eventos
- **THEN** a lista mostra 100, diz que o total é 101 e que há mais do que aparece

#### Scenario: Nenhum evento

- **WHEN** o banco não tem evento nenhum
- **THEN** a lista diz isso e oferece "Novo evento"

#### Scenario: O banco não responde

- **WHEN** o banco está fora ou demora demais, com ou sem busca
- **THEN** a tela diz que não foi possível carregar, oferece tentar de novo e não diz que não há eventos

#### Scenario: No celular

- **WHEN** a pessoa abre a lista em 390 px
- **THEN** cada evento é um cartão, com os mesmos dados da tabela, cada um com o seu nome, e nada rola para o lado

### Requirement: Criar um evento guarda um rascunho, e o site não o mostra

Salvar um evento novo SHALL guardá-lo como rascunho e levar à lista, com um aviso. O pedido NÃO SHALL conseguir publicar nem arquivar, mesmo que traga a situação. A
tela SHALL dizer, antes de salvar, que quem visita o site não vê o rascunho, e NÃO SHALL oferecer publicar direto, tirar do ar, arquivar nem restaurar.

#### Scenario: Criar um rascunho

- **WHEN** a pessoa preenche o título e a data e escolhe "Salvar", com ou sem JavaScript
- **THEN** chega à lista de eventos do painel, vê o aviso e o evento novo com a situação "Rascunho"
- **AND** a página mostrada nunca é a página pública de Eventos

#### Scenario: O rascunho no site

- **WHEN** alguém abre a página pública de Eventos e a inicial, com as páginas da R2 ligadas, depois de um rascunho criado no painel
- **THEN** nada do rascunho aparece

#### Scenario: Um pedido que tenta publicar

- **WHEN** alguém com sessão manda direto o pedido de criar ou de editar com um campo a mais, que diz que o evento está publicado
- **THEN** a situação não muda por esse pedido

#### Scenario: O tempo acaba ao criar

- **WHEN** o banco não responde, ou não responde a tempo, ao guardar um evento novo
- **THEN** o que foi digitado continua na tela, e a mensagem manda olhar a lista antes de tentar de novo

### Requirement: Editar o evento muda o conteúdo e não muda a situação

Editar SHALL abrir o evento com os valores salvos e gravar só os campos do formulário, também num evento que já passou. A situação NÃO SHALL mudar. Num evento
publicado, a tela SHALL dizer que ele está no site e que salvar muda o site. O arquivado SHALL abrir só para leitura, e nenhum pedido SHALL alterar o conteúdo dele.

#### Scenario: Editar um rascunho

- **WHEN** a pessoa muda o título de um rascunho e salva
- **THEN** chega à lista, com o aviso, o título novo e a situação "Rascunho"

#### Scenario: Um evento que já passou

- **WHEN** a pessoa abre um evento de um mês atrás, corrige o local e salva
- **THEN** a correção é guardada, e o evento continua em "Anteriores"

#### Scenario: Um evento que está no site

- **WHEN** a pessoa abre um evento publicado, corrige o local e salva
- **THEN** leu antes, junto de "Salvar", que ele está no site, que a mudança vai para lá e que quem está com a página aberta só a vê depois de recarregar
- **AND** ele continua "Publicado", e a visita seguinte ao site mostra o local novo

#### Scenario: Mudar a data de um evento que está no site

- **WHEN** a pessoa muda a data de um evento publicado, de amanhã para ontem, e salva
- **THEN** na visita seguinte ele sai de "Próximos" e aparece em "Anteriores" em `/eventos`, e sai dos próximos da inicial
- **AND** ele continua "Publicado"

#### Scenario: Abrir um arquivado

- **WHEN** a pessoa abre um evento arquivado
- **THEN** lê o conteúdo e que ele está arquivado, com "Sem hora informada" quando não há hora, e a tela não oferece "Salvar"

#### Scenario: Salvar um arquivado sem passar pela tela

- **WHEN** alguém com sessão manda direto o pedido de editar um arquivado, com a versão certa
- **THEN** nada é gravado

#### Scenario: Duas pessoas no mesmo evento

- **WHEN** duas pessoas abrem o mesmo evento, a primeira salva, e a segunda salva depois
- **THEN** a versão da primeira continua no banco
- **AND** a segunda vê o aviso, o próprio texto ainda nos campos e o link para a versão salva, sem que a tela afirme quem mudou

#### Scenario: Um evento que não existe

- **WHEN** alguém com sessão abre a edição com um identificador que não existe ou malformado
- **THEN** recebe a página de não encontrada do painel

### Requirement: As telas dos eventos cumprem as medidas das páginas públicas

A lista, o formulário novo, a edição, o arquivado e as três confirmações SHALL ter zero violações de acessibilidade e zero rolagem horizontal nas sete larguras, em 320 px
e com o zoom de 200%, com alvos de toque de pelo menos 44 px, e SHALL funcionar só pelo teclado, com o foco visível.

#### Scenario: A medição

- **WHEN** os testes abrem cada tela em cada largura, com a lista cheia, vazia, sem resultado e fora do ar, e com o formulário vazio, com erro, em conflito, sem
  confirmação, com o serviço de contas fora e só para leitura
- **THEN** não há violação, rolagem nem alvo pequeno, e a saída diz quantas telas, estados e larguras mediu

#### Scenario: A medição das confirmações

- **WHEN** os testes abrem, em cada largura, as três confirmações, a de um evento que já passou, a do cartão mais cheio e a do passo que não vale
- **THEN** não há violação, rolagem nem alvo pequeno, e a saída diz quantos estados e larguras mediu
