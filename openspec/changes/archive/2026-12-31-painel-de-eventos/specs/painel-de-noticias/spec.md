# painel-de-noticias

## MODIFIED Requirements

### Requirement: As telas do painel com sessão têm a mesma moldura e um menu só com o que existe

Toda tela do painel que exige sessão SHALL ter a mesma moldura, com o menu, o e-mail da conta, "Voltar ao site" e "Sair". O menu SHALL mostrar
só as telas que existem e SHALL dizer em qual a pessoa está, sem depender só da cor. No celular, ele SHALL abrir e fechar por um botão, e SHALL
funcionar sem JavaScript.

#### Scenario: O menu

- **WHEN** uma pessoa com sessão abre o início, uma tela das notícias ou uma dos eventos
- **THEN** o menu mostra "Início", "Notícias" e "Eventos", e nenhum outro destino
- **AND** o item da tela aberta está marcado, também para o leitor de tela

#### Scenario: O menu no celular

- **WHEN** a pessoa abre o menu em 390 px, pelo toque ou pelo teclado
- **THEN** encontra os mesmos destinos, a conta, "Voltar ao site" e "Sair", e consegue fechá-lo
- **AND** sem JavaScript, ele também abre, e os destinos funcionam

#### Scenario: As telas de quem ainda não entrou

- **WHEN** alguém sem sessão abre a entrada, o pedido do link ou a troca da senha
- **THEN** a tela é a de antes, sem o menu e sem nada que diga que telas o painel tem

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
