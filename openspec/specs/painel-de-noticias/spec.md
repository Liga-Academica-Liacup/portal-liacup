# painel-de-noticias Specification

## Purpose
Como a diretoria cuida das notícias no painel: a lista com todas elas, a notícia nova, que nasce rascunho, e a edição, que
não muda a situação. Diz o que a tela mostra em cada estado, inclusive quando não consegue salvar, e que quem visita o
site não vê o rascunho.

## Requirements

### Requirement: As telas do painel com sessão têm a mesma moldura e um menu só com o que existe

Toda tela do painel que exige sessão SHALL ter a mesma moldura, com o menu, o e-mail da conta, "Voltar ao site" e "Sair". O menu SHALL mostrar
só as telas que existem e SHALL dizer em qual a pessoa está, sem depender só da cor. No celular, ele SHALL abrir e fechar por um botão, e SHALL
funcionar sem JavaScript.

#### Scenario: O menu

- **WHEN** uma pessoa com sessão abre o início ou uma tela das notícias
- **THEN** o menu mostra "Início" e "Notícias", e nenhum outro destino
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
Ela NÃO SHALL depender do interruptor das páginas da R2, e a leitura SHALL ser feita com a conta de quem pede.

#### Scenario: As três situações

- **WHEN** a pessoa abre a lista com um rascunho, uma notícia publicada e uma arquivada no banco
- **THEN** vê as três, cada uma com a sua situação escrita, e a contagem total

#### Scenario: A ação de cada notícia

- **WHEN** a pessoa chega à ação de uma notícia na lista, com o mouse, com o teclado ou com o leitor de tela
- **THEN** encontra um ícone com o foco visível, a dica ao passar o mouse e um nome que diz a ação e o título da notícia
- **AND** a área de toque tem pelo menos 44 px

#### Scenario: As páginas da R2 desligadas

- **WHEN** a pessoa abre a lista com o interruptor das páginas da R2 desligado
- **THEN** a lista, o formulário novo e a edição funcionam do mesmo jeito
- **AND** a página pública de Notícias continua fora do ar

#### Scenario: Mais de 100 notícias

- **WHEN** o banco tem 101 notícias
- **THEN** a lista mostra as 100 mais novas, diz que o total é 101 e que há mais do que aparece

#### Scenario: Nenhuma notícia

- **WHEN** o banco não tem notícia nenhuma
- **THEN** a lista diz isso e oferece "Nova notícia"

#### Scenario: O banco não responde

- **WHEN** o banco está fora ou demora demais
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

Título, categoria, resumo e data SHALL ser obrigatórios; fonte e link, opcionais. O servidor SHALL conferir o título até 200 caracteres, o resumo
até 500, a fonte até 120, e o link, só `https`, até 2.000. Recusado, o formulário SHALL mostrar o erro em cada campo errado, com o que foi
digitado no lugar.

#### Scenario: Campos vazios

- **WHEN** a pessoa salva sem título e sem resumo, ou só com espaços neles
- **THEN** nada é guardado, e os dois campos trazem "Campo obrigatório."
- **AND** o foco vai ao primeiro campo errado, e o leitor de tela anuncia o erro

#### Scenario: Um valor fora do limite, sem passar pela tela

- **WHEN** o pedido chega com um texto acima do limite, um link que não é `https`, uma categoria que não existe ou uma data que não existe
- **THEN** nada é guardado, e a resposta diz cada campo errado

#### Scenario: Um pedido grande demais

- **WHEN** o pedido inteiro passa de 1 MB
- **THEN** é recusado, e nada é guardado

#### Scenario: O banco não responde

- **WHEN** a pessoa salva uma edição e o banco está fora
- **THEN** a tela diz que não foi possível salvar agora, sem detalhe técnico, e o que foi digitado continua nela, com e sem JavaScript
- **AND** ao criar uma notícia, vale o cenário "O tempo acaba ao criar"

### Requirement: Editar muda o conteúdo e não muda a situação

Editar SHALL abrir a notícia com os valores salvos e gravar só os campos do formulário. A situação NÃO SHALL mudar. Numa notícia publicada, a tela
SHALL dizer que ela está no site. A arquivada SHALL abrir só para leitura.

#### Scenario: Editar um rascunho

- **WHEN** a pessoa muda o título de um rascunho e salva
- **THEN** chega à lista, com o aviso, o título novo e a situação "Rascunho"

#### Scenario: Editar uma notícia que está no site

- **WHEN** a pessoa abre uma notícia publicada
- **THEN** lê, junto de "Salvar", que ela está no site e que a mudança aparece lá em alguns minutos
- **AND** depois de salvar, ela continua "Publicada"

#### Scenario: Abrir uma arquivada

- **WHEN** a pessoa abre uma notícia arquivada
- **THEN** lê o conteúdo e que ela está arquivada, e a tela não oferece "Salvar"

#### Scenario: Uma notícia que não existe

- **WHEN** alguém com sessão abre a edição com um identificador que não existe ou malformado
- **THEN** recebe a página de não encontrada do painel

### Requirement: Quem salva por último não apaga a mudança de outra pessoa sem saber

Se a notícia mudou depois de a pessoa a ter aberto, salvar NÃO SHALL gravar nada. A tela SHALL dizer que outra pessoa salvou antes, manter o que
foi digitado e oferecer um link para a versão salva.

#### Scenario: Duas pessoas na mesma notícia

- **WHEN** duas pessoas abrem a mesma notícia, a primeira salva, e a segunda salva depois
- **THEN** a versão da primeira continua no banco
- **AND** a segunda vê o aviso, o próprio texto ainda nos campos e o link para a versão salva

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

O início, a lista, o formulário novo e a edição SHALL ter zero violações de acessibilidade e zero rolagem horizontal nas sete larguras, em 320 px
e com o zoom de 200%, com alvos de toque de pelo menos 44 px, e SHALL funcionar só pelo teclado, com o foco visível.

#### Scenario: A medição

- **WHEN** os testes abrem cada tela em cada largura, com o menu fechado e aberto, com a lista cheia, vazia e fora do ar, e com o formulário vazio,
  com erro, em conflito e só para leitura
- **THEN** não há violação, rolagem nem alvo pequeno, e a saída diz quantas telas, estados e larguras mediu
