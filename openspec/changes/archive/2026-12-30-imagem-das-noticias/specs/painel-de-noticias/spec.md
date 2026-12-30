# Delta · painel-de-noticias

## ADDED Requirements

### Requirement: O formulário põe, troca e tira a foto, sempre com descrição

O formulário novo e o da edição SHALL deixar escolher uma foto, trocá-la e tirá-la, com teclado, leitor de tela e toque, com e sem JavaScript. Com foto, a
descrição SHALL ser obrigatória, até 200 caracteres; sem foto, NÃO SHALL ser aceita. A tela SHALL ensinar a escrever a descrição e NÃO SHALL
pedir dado de quem aparece na foto.

#### Scenario: Pôr uma foto

- **WHEN** a pessoa escolhe uma foto, escreve a descrição e salva, com ou sem JavaScript
- **THEN** a notícia guarda as duas, e a edição mostra a foto e a descrição salvas

#### Scenario: A prévia

- **WHEN** a pessoa escolhe uma foto com JavaScript
- **THEN** vê a foto escolhida antes de salvar, na posição certa, e nada é enviado até ela salvar

#### Scenario: Foto sem descrição, e descrição sem foto

- **WHEN** a pessoa salva com uma foto e a descrição vazia ou só com espaços, ou com a descrição e sem foto
- **THEN** nada é guardado, e o erro aparece no campo que falta e é anunciado pelo leitor de tela

#### Scenario: Mudar só a descrição

- **WHEN** a pessoa muda a descrição de uma foto que já está na notícia, sem escolher outra
- **THEN** a descrição nova é guardada, e a foto continua a mesma

#### Scenario: Antes de tirar

- **WHEN** a pessoa chega a "Tirar a foto"
- **THEN** lê que, ao salvar, a foto é apagada e não dá para recuperar

#### Scenario: Uma foto recusada

- **WHEN** o servidor recusa a foto por qualquer motivo
- **THEN** a tela diz o motivo em uma frase simples, junto do campo, com tudo o que foi digitado no lugar
- **AND** sem JavaScript, diz também que a foto precisa ser escolhida de novo

#### Scenario: Ler antes de publicar

- **WHEN** a pessoa abre a confirmação de publicar de um rascunho com foto
- **THEN** o cartão mostra a foto como o site vai mostrar

#### Scenario: Uma arquivada com foto

- **WHEN** a pessoa abre uma notícia arquivada que tem foto
- **THEN** vê a foto e a descrição, sem poder trocá-las

### Requirement: Para quem fala direto com o banco, a trava é o papel

A situação de partida, a versão e a confirmação SHALL valer para tudo o que passa pelo portal. Quem é da diretoria e fala direto com o banco, sem o portal, NÃO
SHALL ganhar com isso nenhum poder que o papel não dá, e quem não tem o papel SHALL ser recusado. A documentação de segurança SHALL dizer esse limite.

#### Scenario: Um pedido direto ao banco

- **WHEN** uma conta com papel da diretoria muda a situação de uma notícia falando direto com o banco, sem a versão
- **THEN** o banco aceita, porque a conta poderia fazer o mesmo pelo portal
- **AND** o mesmo pedido, de uma conta sem papel, não muda nada

## MODIFIED Requirements

### Requirement: A lista mostra todas as notícias, com a situação de cada uma

A lista SHALL mostrar as notícias do banco, inclusive as que o site não mostra, da data mais nova para a mais antiga, com título, categoria,
fonte, se tem link e situação: "Rascunho", "Publicada" ou "Arquivada". Ela SHALL dizer quantas existem, mostrar até 100 e avisar quando há mais.
"Com link" SHALL seguir a mesma regra de endereço do site. Ela NÃO SHALL depender do interruptor das páginas da R2, e a leitura SHALL ser feita com a
conta de quem pede.

#### Scenario: As três situações

- **WHEN** a pessoa abre a lista com um rascunho, uma notícia publicada e uma arquivada no banco
- **THEN** vê as três, cada uma com a sua situação escrita, e a contagem total

#### Scenario: Um link que o site não mostraria

- **WHEN** o banco tem uma notícia com o endereço `https://` sozinho, gravado por fora do portal
- **THEN** a lista diz que ela não tem link, como o cartão do site

#### Scenario: A ação de cada notícia

- **WHEN** a pessoa chega a uma das ações de uma notícia na lista, com o mouse, com o teclado ou com o leitor de tela
- **THEN** encontra um ícone com o foco visível, a dica ao passar o mouse e ao chegar pelo teclado, e um nome que diz a ação e o título da notícia
- **AND** a área de toque tem pelo menos 44 px, e a dica não cobre outro ícone nem outro texto

#### Scenario: As páginas da R2 desligadas

- **WHEN** a pessoa abre a lista com o interruptor das páginas da R2 desligado
- **THEN** a lista, o formulário novo, a edição e as ações funcionam do mesmo jeito
- **AND** a página pública de Notícias continua fora do ar

#### Scenario: Mais de 100 notícias

- **WHEN** o banco tem 101 notícias
- **THEN** a lista mostra as 100 mais novas, diz que o total é 101 e que há mais do que aparece

#### Scenario: Nenhuma notícia

- **WHEN** o banco não tem notícia nenhuma
- **THEN** a lista diz isso e oferece "Nova notícia"

#### Scenario: O banco não responde

- **WHEN** o banco está fora ou demora demais, com ou sem busca
- **THEN** a tela diz que não foi possível carregar, oferece tentar de novo e não diz que não há notícias

#### Scenario: No celular

- **WHEN** a pessoa abre a lista em 390 px
- **THEN** cada notícia é um cartão, com os mesmos dados da tabela, cada um com o seu nome, e nada rola para o lado

### Requirement: O formulário diz o erro no campo certo e mantém o que foi digitado

Título, categoria, resumo e data SHALL ser obrigatórios; fonte, link e foto, opcionais. O servidor SHALL conferir o título até 200 caracteres, o resumo
até 500, a fonte até 120, e o link, só `https`, com domínio e sem usuário nem senha, até 2.000. Recusado, o formulário SHALL mostrar o erro em cada campo
errado, também no da foto, com o que foi digitado no lugar.

#### Scenario: Campos vazios

- **WHEN** a pessoa salva sem título e sem resumo, ou só com espaços neles
- **THEN** nada é guardado, e os dois campos trazem "Campo obrigatório."
- **AND** o foco vai ao primeiro campo errado, e o leitor de tela anuncia o erro

#### Scenario: Um valor fora do limite, sem passar pela tela

- **WHEN** o pedido chega com um texto acima do limite, um link que não é `https`, uma categoria que não existe ou uma data que não existe
- **THEN** nada é guardado, e a resposta diz cada campo errado

#### Scenario: Um link sem domínio

- **WHEN** a pessoa salva com o link `https://` sozinho, seguido só de um caminho ou feito só de pontos
- **THEN** nada é guardado, e o campo pede um endereço completo

#### Scenario: Um link com usuário ou senha

- **WHEN** a pessoa salva com um link que traz um nome ou uma senha antes do domínio, como `https://conhecido@outro.example/`
- **THEN** nada é guardado, e o campo pede um endereço completo

#### Scenario: Um pedido grande demais

- **WHEN** o pedido inteiro passa de 4 MB
- **THEN** é recusado, e nada é guardado
- **AND** com JavaScript, o que foi digitado continua na tela; sem ele, a tela avisou antes, junto do campo da foto, que isso pode se perder

#### Scenario: O banco não responde

- **WHEN** a pessoa salva uma edição e o banco está fora, ou grava e não responde a tempo
- **THEN** a tela diz que não houve confirmação e que a mudança pode ter sido salva, sem detalhe técnico, e oferece a versão salva
- **AND** o que foi digitado continua nela, com e sem JavaScript
- **AND** ao criar uma notícia, vale o cenário "O tempo acaba ao criar"

### Requirement: As telas das notícias cumprem as medidas das páginas públicas

O início, a lista, o formulário novo, a edição e a confirmação SHALL ter zero violações de acessibilidade e zero rolagem horizontal nas sete larguras, em
320 px e com o zoom de 200%, com alvos de toque de pelo menos 44 px, e SHALL funcionar só pelo teclado, com o foco visível.

#### Scenario: A medição

- **WHEN** os testes abrem cada tela em cada largura, com o menu fechado e aberto, com a lista cheia, vazia, sem resultado e fora do ar, com o formulário
  vazio, com erro, em conflito, sem confirmação, só para leitura, com foto e com cada recusa da foto, e com a confirmação de cada ação, com e sem foto, e a
  do passo que não vale mais
- **THEN** não há violação, rolagem nem alvo pequeno, e a saída diz quantas telas, estados e larguras mediu

### Requirement: Cada ação sobre a notícia parte de uma situação e leva a outra

O painel SHALL oferecer publicar, do rascunho para publicada; tirar do ar, da publicada para rascunho; arquivar, do rascunho ou da publicada para
arquivada; e restaurar, da arquivada sempre para rascunho. A lista SHALL oferecer em cada notícia só as que valem para a situação dela. Nenhuma ação
SHALL apagar a notícia nem mudar o conteúdo dela, e a foto faz parte do conteúdo.

#### Scenario: Publicar e desfazer

- **WHEN** a pessoa publica um rascunho e depois o tira do ar, com ou sem JavaScript
- **THEN** a lista mostra "Publicada" depois da primeira ação e "Rascunho" depois da segunda, cada uma com um aviso
- **AND** o conteúdo da notícia é o mesmo do começo

#### Scenario: Restaurar uma que estava no site

- **WHEN** a pessoa arquiva uma notícia publicada e depois a restaura
- **THEN** ela volta como "Rascunho", e o site não a mostra
- **AND** isso vale também para uma arquivada antes desta regra, ainda marcada como publicada

#### Scenario: Duas pessoas

- **WHEN** duas pessoas abrem a mesma notícia, a primeira a muda, e a segunda publica, tira do ar, arquiva ou restaura a partir do que tinha aberto
- **THEN** a ação da segunda não muda nada, e ela lê que a notícia mudou depois de aberta
- **AND** a lista mostra a situação de agora

#### Scenario: Um pedido fora da situação de partida

- **WHEN** alguém com sessão manda direto o pedido de publicar uma arquivada, com a versão certa
- **THEN** nada muda

#### Scenario: O banco grava e não responde

- **WHEN** o banco faz a mudança, mas a resposta não chega a tempo
- **THEN** a pessoa lê que não houve confirmação e que precisa conferir a situação antes de tentar de novo
- **AND** a segunda tentativa não muda nada, e o aviso dela não diz que foi outra pessoa

#### Scenario: Depois da ação

- **WHEN** qualquer uma das quatro termina, com sucesso ou não
- **THEN** a pessoa chega à lista inteira, sem busca nem filtro, com um aviso que não volta ao recarregar
- **AND** nada do pedido escolhe esse destino nem escreve esse aviso

#### Scenario: O foco depois de restaurar

- **WHEN** a pessoa restaura uma notícia pelo teclado, e o botão que ela usou some da lista, no endereço do painel ou na prévia
- **THEN** o foco vai ao aviso, e não ao começo da página
