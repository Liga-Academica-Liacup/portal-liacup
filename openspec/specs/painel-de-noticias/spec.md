# painel-de-noticias Specification

## Purpose
Como a diretoria cuida das notícias no painel: a lista com todas elas e a busca, a notícia nova, que nasce rascunho, a edição,
que não muda a situação, e as quatro ações que a mudam: publicar, tirar do ar, arquivar e restaurar. Diz o que cada tela
mostra em cada estado, inclusive quando não consegue salvar, o que se confirma antes de agir, e que quem visita o site só
vê a notícia publicada.

## Requirements

### Requirement: As telas do painel com sessão têm a mesma moldura e um menu só com o que existe

Toda tela do painel que exige sessão SHALL ter a mesma moldura, com o menu, o e-mail da conta, "Voltar ao site" e "Sair". O menu SHALL mostrar
só as telas que existem e SHALL dizer em qual a pessoa está, sem depender só da cor. No celular, ele SHALL abrir e fechar por um botão, e SHALL
funcionar sem JavaScript.

#### Scenario: O menu

- **WHEN** uma pessoa com sessão abre o início, uma tela das notícias, uma dos eventos ou uma do processo seletivo
- **THEN** o menu mostra "Início", "Notícias", "Eventos" e "Processo seletivo", e nenhum outro destino
- **AND** o item da tela aberta está marcado, também para o leitor de tela

#### Scenario: O menu no celular

- **WHEN** a pessoa abre o menu em 390 px, pelo toque ou pelo teclado
- **THEN** encontra os mesmos destinos, a conta, "Voltar ao site" e "Sair", e consegue fechá-lo
- **AND** sem JavaScript, ele também abre, e os destinos funcionam

#### Scenario: As telas de quem ainda não entrou

- **WHEN** alguém sem sessão abre a entrada, o pedido do link ou a troca da senha
- **THEN** a tela é a de antes, sem o menu e sem nada que diga que telas o painel tem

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

### Requirement: Criar uma notícia guarda um rascunho, e o site não o mostra

Salvar uma notícia nova SHALL guardá-la como rascunho e levar à lista, com um aviso. O pedido NÃO SHALL conseguir publicar nem arquivar, mesmo
que traga a situação. A tela SHALL dizer, antes de salvar, que quem visita o site não vê o rascunho.

#### Scenario: Criar um rascunho

- **WHEN** a pessoa preenche título, categoria, resumo e data e escolhe "Salvar", com ou sem JavaScript
- **THEN** chega à lista do painel, vê o aviso e a notícia nova com a situação "Rascunho"
- **AND** a página mostrada é a lista do painel, e nunca a página pública de Notícias

#### Scenario: O rascunho no site

- **WHEN** alguém abre a página pública de Notícias e a inicial, com as páginas da R2 ligadas, depois de um rascunho criado no painel
- **THEN** nada do rascunho aparece, nem na resposta que o site guarda para as visitas seguintes

#### Scenario: Um pedido que tenta publicar

- **WHEN** alguém com sessão manda direto o pedido de criar ou de editar com um campo a mais, que diz que a notícia está publicada
- **THEN** a situação não muda por esse pedido

#### Scenario: O tempo acaba ao criar

- **WHEN** o banco não responde, ou não responde a tempo, ao guardar uma notícia nova
- **THEN** o que foi digitado continua na tela, e a mensagem manda olhar a lista antes de tentar de novo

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

### Requirement: Editar muda o conteúdo e não muda a situação

Editar SHALL abrir a notícia com os valores salvos e gravar só os campos do formulário. A situação NÃO SHALL mudar. Numa notícia publicada, a tela
SHALL dizer que ela está no site. A arquivada SHALL abrir só para leitura, e nenhum pedido SHALL alterá-la antes de ser restaurada.

#### Scenario: Editar um rascunho

- **WHEN** a pessoa muda o título de um rascunho e salva
- **THEN** chega à lista, com o aviso, o título novo e a situação "Rascunho"

#### Scenario: Editar uma notícia que está no site

- **WHEN** a pessoa abre uma notícia publicada
- **THEN** lê, junto de "Salvar", que ela está no site, que salvar leva a mudança para lá e que quem está com a página aberta só a vê ao recarregar
- **AND** depois de salvar, ela continua "Publicada"

#### Scenario: Abrir uma arquivada

- **WHEN** a pessoa abre uma notícia arquivada
- **THEN** lê o conteúdo e que ela está arquivada, e a tela não oferece "Salvar"
- **AND** o título da aba do navegador é o mesmo da tela, e não o da edição
- **AND** a situação fica em cima e a foto embaixo, na tela e no teclado

#### Scenario: Salvar uma arquivada sem passar pela tela

- **WHEN** alguém com sessão manda direto o pedido de editar uma arquivada, com a versão certa
- **THEN** nada é gravado

#### Scenario: Uma notícia que não existe

- **WHEN** alguém com sessão abre a edição com um identificador que não existe ou malformado
- **THEN** recebe a página de não encontrada do painel

### Requirement: Quem salva por último não apaga a mudança de outra pessoa sem saber

Se a notícia mudou depois de a pessoa a ter aberto, salvar NÃO SHALL gravar nada. A tela SHALL dizer que a notícia mudou e que este envio não foi gravado, sem
afirmar quem a mudou, manter o que foi digitado e oferecer um link para a versão salva, em outra aba.

#### Scenario: Duas pessoas na mesma notícia

- **WHEN** duas pessoas abrem a mesma notícia, a primeira salva, e a segunda salva depois
- **THEN** a versão da primeira continua no banco
- **AND** a segunda vê o aviso, o próprio texto ainda nos campos e o link para a versão salva

#### Scenario: A segunda tentativa da mesma pessoa

- **WHEN** o banco grava a edição sem responder a tempo, e a mesma pessoa salva de novo
- **THEN** a segunda não grava nada, e a tela diz que a mudança pode ser a dela
- **AND** abrir a versão salva não tira da tela o que ela digitou

#### Scenario: O título da aba

- **WHEN** a tela mostra o conflito, com ou sem JavaScript
- **THEN** o título da aba do navegador é o mesmo título da tela

### Requirement: A fonte é um setor ou um veículo, e a tela avisa

O campo da fonte SHALL se chamar "Fonte" e SHALL dizer, junto dele, que se escreve o setor ou o veículo, e nunca o nome de uma pessoa.

#### Scenario: O aviso no campo

- **WHEN** a pessoa chega ao campo "Fonte", ao criar ou ao editar, vendo a tela ou pelo leitor de tela
- **THEN** recebe o aviso junto com o nome do campo, antes de digitar

### Requirement: A data da notícia é o dia de Brasília

A data de uma notícia nova SHALL vir preenchida com o dia de hoje em Brasília, em qualquer fuso do servidor, e a pessoa SHALL poder trocá-la. O
dia escolhido SHALL ser o mesmo que o site mostra.

#### Scenario: Tarde da noite

- **WHEN** a pessoa abre o formulário novo às 22h00 de 31 de dezembro, em Brasília
- **THEN** a data vem preenchida com 31 de dezembro, e não com 1º de janeiro

#### Scenario: Uma data que não existe

- **WHEN** o pedido chega com 30 de fevereiro
- **THEN** é recusado, com o erro na data, e nenhuma outra data é gravada no lugar

#### Scenario: O pedido sem data

- **WHEN** o pedido chega sem data
- **THEN** é recusado, com o erro na data, e o banco não escolhe um dia por conta própria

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

### Requirement: O que muda o site ou esconde a notícia pede confirmação

Publicar, tirar do ar e arquivar SHALL passar por uma tela de confirmação, com o título da notícia, o efeito em uma frase, o cartão como o visitante o vê,
"Cancelar" e o botão da ação. Sem foto, o cartão SHALL trazer uma das ilustrações da lista do site. A ação SHALL valer só para a versão que essa tela mostrou. Restaurar NÃO SHALL pedir confirmação. Tudo SHALL funcionar sem
JavaScript.

#### Scenario: Ler o que vai ao ar

- **WHEN** a pessoa escolhe publicar um rascunho
- **THEN** vê, antes de publicar, o título, que qualquer pessoa vai poder ver e o cartão igual ao que o site vai mostrar
- **AND** abrir essa tela não muda nada

#### Scenario: Cancelar

- **WHEN** a pessoa escolhe "Cancelar"
- **THEN** volta à lista, e a notícia fica como estava

#### Scenario: Tirar do ar

- **WHEN** a pessoa escolhe tirar uma notícia do ar
- **THEN** lê que ela sai do site e volta a ser rascunho, que quem está com a página aberta ainda a vê e que cópias já feitas não mudam
- **AND** a tela não promete prazo

#### Scenario: A notícia mudou com a confirmação aberta

- **WHEN** outra pessoa edita o rascunho enquanto a confirmação de publicar está aberta, e a primeira confirma
- **THEN** nada é publicado, e ela lê que a notícia mudou

#### Scenario: O passo não vale mais

- **WHEN** alguém abre a confirmação de publicar de uma notícia que já está publicada ou arquivada
- **THEN** lê a situação de agora e encontra a volta à lista, sem o botão de publicar

#### Scenario: Um endereço que não existe

- **WHEN** alguém com sessão abre a confirmação com um identificador que não existe, malformado, ou com um passo desconhecido
- **THEN** recebe a página de não encontrada do painel

### Requirement: Do formulário, a pessoa chega à publicação lendo o que vai ao ar

Na notícia nova e no rascunho, o formulário SHALL oferecer, além de "Salvar", um botão que salva e abre a confirmação de publicar, e SHALL dizer o que cada
um faz. Esse botão NÃO SHALL publicar. Numa publicada, ele NÃO SHALL aparecer, e a tela SHALL dizer que salvar muda o site.

#### Scenario: Da notícia nova ao ar

- **WHEN** a pessoa escreve uma notícia nova, escolhe "Revisar e publicar" e confirma, com ou sem JavaScript
- **THEN** a notícia é guardada como rascunho, a confirmação mostra o que ela escreveu, e só depois de confirmar a notícia está publicada

#### Scenario: Parar no meio

- **WHEN** a pessoa escolhe "Revisar e publicar" e depois "Cancelar"
- **THEN** o rascunho continua guardado, e o site não o mostra

#### Scenario: Um campo errado

- **WHEN** a pessoa escolhe "Revisar e publicar" com um campo obrigatório vazio
- **THEN** nada é guardado, e o formulário mostra o erro como em "Salvar"

#### Scenario: A tecla Enter

- **WHEN** a pessoa aperta Enter num campo de uma linha do formulário
- **THEN** acontece o mesmo que em "Salvar"

### Requirement: A busca e o filtro procuram em todas as notícias

A lista SHALL ter uma busca pelo título e um filtro por situação, que se somam. Os dois SHALL procurar em todas as notícias do banco, e não só nas
mostradas, sem diferenciar acento nem maiúscula. O que a pessoa digita SHALL ser procurado como texto comum, até 60 caracteres.

#### Scenario: Uma notícia fora das 100

- **WHEN** o banco tem 101 notícias mais novas que "Encontro de abertura", e a pessoa busca "encontro"
- **THEN** a lista mostra "Encontro de abertura" e quantas foram encontradas

#### Scenario: Acento e maiúscula

- **WHEN** a pessoa busca "noticia", "NOTÍCIA" ou "notícia"
- **THEN** o resultado é o mesmo nas três

#### Scenario: Sinais digitados

- **WHEN** a pessoa busca um texto com sinais, como `.*`, `(`, `%` ou uma barra invertida
- **THEN** a lista mostra só as notícias com esses sinais no título, e nenhum erro

#### Scenario: Mais de 100 encontradas

- **WHEN** a busca encontra 120 notícias
- **THEN** a lista mostra as 100 mais novas, diz que são 120 e sugere escrever mais do título

#### Scenario: Nada encontrado

- **WHEN** nenhuma notícia bate com a busca e o filtro
- **THEN** a tela diz que nenhuma foi encontrada e oferece ver todas
- **AND** essa frase é diferente da de quando não há notícia nenhuma e da de quando o banco não responde

#### Scenario: Só uma situação

- **WHEN** a pessoa escolhe "Rascunho" no filtro, com ou sem JavaScript
- **THEN** a lista e a contagem trazem só os rascunhos, e a busca e o filtro escolhidos continuam nos campos
- **AND** uma situação desconhecida no endereço vale como todas

### Requirement: O formulário põe, troca e tira a foto, sempre com descrição

O formulário novo e o da edição SHALL deixar escolher, trocar e tirar uma foto, com teclado, leitor de tela e toque, com e sem JavaScript.
Com foto, a descrição SHALL ser obrigatória, até 200 caracteres; sem foto, NÃO SHALL ser aceita. A escolha SHALL ter um controle só e, com
JavaScript, SHALL poder ser desfeita sem mexer na foto guardada. A tela SHALL ensinar a escrever a descrição e NÃO SHALL pedir dado de quem
aparece na foto.

#### Scenario: Pôr uma foto

- **WHEN** a pessoa escolhe uma foto, escreve a descrição e salva, com ou sem JavaScript
- **THEN** a notícia guarda as duas, e a edição mostra a foto e a descrição salvas

#### Scenario: A prévia

- **WHEN** a pessoa escolhe uma foto com JavaScript
- **THEN** vê a foto escolhida antes de salvar, na posição certa, e nada é enviado até ela salvar

#### Scenario: Um controle só

- **WHEN** a pessoa abre o formulário com JavaScript
- **THEN** vê só o botão de escolher ou trocar a foto e, depois da escolha, o nome do arquivo como texto
- **AND** sem JavaScript, vê só o campo do navegador

#### Scenario: "Salvar" na primeira tela

- **WHEN** a pessoa abre o formulário em 1280 por 720, com ou sem foto, ou depois de uma recusa nos campos de cima
- **THEN** vê o botão "Salvar" inteiro, sem rolar
- **AND** os campos ficam à esquerda e, à direita, o cartão de "Salvar" em cima e o da imagem logo embaixo
- **AND** se só a foto ou a descrição dela é recusada, a tela desce até ela, e "Salvar", que está acima, sai da vista

#### Scenario: No celular, a imagem vem antes de "Salvar"

- **WHEN** a pessoa abre o formulário numa tela de uma coluna só, com 1024 px ou menos
- **THEN** a ordem é a dos campos, da imagem e de "Salvar", na tela, no teclado e no leitor de tela, com e sem JavaScript
- **AND** com duas colunas, o teclado segue essa mesma ordem, e "Salvar" continua no alto da direita

#### Scenario: O motivo da recusa à vista

- **WHEN** a pessoa salva com JavaScript, e um campo é recusado
- **THEN** o foco vai ao primeiro campo recusado, e ele e o erro ficam inteiros na janela
- **AND** se os dois já cabiam, a tela não se move; se não cabem juntos, vale o erro
- **AND** a tela vai de uma vez, sem animação

#### Scenario: Foto sem descrição, e descrição sem foto

- **WHEN** a pessoa salva com uma foto e a descrição vazia ou só com espaços, ou com a descrição e sem foto
- **THEN** nada é guardado, e o erro aparece no campo que falta e é anunciado pelo leitor de tela

#### Scenario: Mudar só a descrição

- **WHEN** a pessoa muda a descrição de uma foto que já está na notícia, sem escolher outra
- **THEN** a descrição nova é guardada, e a foto continua a mesma

#### Scenario: Desistir do arquivo escolhido

- **WHEN** a pessoa escolhe um arquivo com JavaScript, aceito ou recusado, e usa "Não usar esta foto"
- **THEN** o arquivo, a prévia e o erro dele somem, volta a foto guardada, se houver, e o foco vai ao botão de escolher
- **AND** a descrição digitada continua no campo, e salvar não envia aquele arquivo nem tira a foto guardada

#### Scenario: Antes de tirar

- **WHEN** a pessoa chega a "Tirar a foto", que só aparece quando a notícia tem uma foto guardada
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
