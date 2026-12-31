# painel-de-eventos Specification

## Purpose

Como a diretoria cuida dos eventos no painel: a lista com todos eles e a busca, o evento novo, que nasce rascunho, e a edição, que não
muda a situação. Diz como a data, a hora de início e a de fim se guardam no horário de Brasília, o que a tela faz com um fim que ela não
sabe mostrar, o que cada tela mostra quando não consegue salvar, e que o arquivado só se lê. Publicar, tirar do ar, arquivar e restaurar
ainda não estão aqui.

## Requirements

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

- **WHEN** a pessoa chega à ação de um evento na lista, com o mouse, com o teclado ou com o leitor de tela
- **THEN** encontra "Editar" ou, no arquivado, "Abrir", num ícone com o foco visível, a dica e um nome que diz a ação e o título do evento
- **AND** a área de toque tem pelo menos 44 px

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

### Requirement: A busca e o filtro dos eventos são os mesmos das notícias

A lista SHALL ter uma busca pelo título e um filtro por situação, que se somam e procuram em todos os eventos do banco, sem diferenciar acento nem maiúscula. O que a
pessoa digita SHALL ser procurado como texto comum, até 60 caracteres. Os dois SHALL funcionar sem JavaScript.

#### Scenario: Um evento fora dos 100

- **WHEN** o banco tem 100 eventos de data posterior à de "Cine Paliativo", e a pessoa busca "cine"
- **THEN** a lista mostra "Cine Paliativo" e quantos foram encontrados

#### Scenario: Sinais digitados

- **WHEN** a pessoa busca um texto com sinais, como `.*`, `(`, `%` ou uma barra invertida
- **THEN** a lista mostra só os eventos com esses sinais no título, e nenhum erro

#### Scenario: Nada encontrado

- **WHEN** nenhum evento bate com a busca e o filtro
- **THEN** a tela diz que nenhum foi encontrado e oferece ver todos
- **AND** essa frase é diferente da de quando não há evento nenhum e da de quando o banco não responde

#### Scenario: Só uma situação

- **WHEN** a pessoa escolhe "Rascunho" no filtro, com ou sem JavaScript
- **THEN** a lista e a contagem trazem só os rascunhos, e a busca e o filtro escolhidos continuam nos campos
- **AND** uma situação desconhecida no endereço vale como todas

### Requirement: Criar um evento guarda um rascunho, e o site não o mostra

Salvar um evento novo SHALL guardá-lo como rascunho e levar à lista, com um aviso. O pedido NÃO SHALL conseguir publicar nem arquivar, mesmo que traga a situação. A
tela SHALL dizer, antes de salvar, que quem visita o site não vê o rascunho, e NÃO SHALL oferecer publicar, tirar do ar, arquivar nem restaurar.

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

### Requirement: O formulário do evento diz o erro no campo certo e mantém o que foi digitado

Título e data SHALL ser obrigatórios; tipo, descrição, local, horas, observação e link de inscrição, opcionais. O servidor SHALL conferir o título até 200
caracteres, o tipo até 60, a descrição até 2.000, o local até 200, a observação até 120, e o link, só `https`, com domínio e sem usuário nem senha, até 2.000.
Recusado, o formulário SHALL mostrar o erro em cada campo errado, com o que foi digitado no lugar.

#### Scenario: Campos vazios

- **WHEN** a pessoa salva sem título e sem data, ou com o título só com espaços
- **THEN** nada é guardado, e os dois campos trazem "Campo obrigatório."
- **AND** o foco vai ao primeiro campo errado, que fica à vista com o erro, e o leitor de tela o anuncia

#### Scenario: Um valor fora do limite, sem passar pela tela

- **WHEN** o pedido chega com um texto acima do limite, um link que não é `https`, sem domínio ou com usuário ou senha, ou uma data que não existe
- **THEN** nada é guardado, e a resposta diz cada campo errado

#### Scenario: Um tipo novo

- **WHEN** a pessoa escreve um tipo que nenhum outro evento tem, com até 60 caracteres
- **THEN** ele é guardado como foi escrito

#### Scenario: "Salvar" na primeira tela

- **WHEN** a pessoa abre o formulário em 1280 por 720, ou depois de uma recusa nos campos de cima
- **THEN** vê o botão "Salvar" inteiro, sem rolar, com os campos à esquerda e ele no alto da direita

#### Scenario: O banco não responde

- **WHEN** a pessoa salva uma edição e o banco está fora, ou grava e não responde a tempo
- **THEN** a tela diz que não houve confirmação e que a mudança pode ter sido salva, sem detalhe técnico, e oferece a versão salva
- **AND** o que foi digitado continua nela, com e sem JavaScript

### Requirement: O dia e as horas são os de Brasília, e sem hora também vale

O formulário SHALL pedir a data inteira, a hora de início e a de fim, as duas opcionais, no horário de Brasília. Sem hora de início, ou com 00h00, o evento SHALL
valer como "sem hora informada", e a tela SHALL avisar disso antes de salvar. A hora de fim SHALL ser depois da de início, no mesmo dia, e SHALL ser recusada sem ela.

#### Scenario: Início e fim

- **WHEN** a pessoa salva um evento em 22 de agosto de 2027, das 19h00 às 21h00, com o servidor em qualquer fuso
- **THEN** a edição mostra depois o mesmo dia e as mesmas horas

#### Scenario: 00h00

- **WHEN** a pessoa salva o evento com o início às 00h00 ou sem hora, e sem fim
- **THEN** ele é guardado como sem hora informada, e a edição mostra o campo da hora vazio
- **AND** o campo já dizia, antes de salvar, que 00h00 vale assim

#### Scenario: O fim antes do início

- **WHEN** a pessoa informa um fim igual ao início ou antes dele, como das 19h00 às 00h00
- **THEN** nada é guardado, e o campo do fim diz o que fazer

#### Scenario: O fim sem o início

- **WHEN** a pessoa informa só a hora de fim, ou o fim com o início às 00h00
- **THEN** nada é guardado, e o erro pede a hora de início ou que se apague a de fim

#### Scenario: Um fim em outro dia, gravado por fora

- **WHEN** a pessoa abre um evento com o fim gravado em outro dia, ou sem hora de início, e salva sem mexer no fim, com ou sem JavaScript
- **THEN** leu, ao abrir, o dia e a hora do fim gravado, nada é guardado, e o erro no campo do fim diz o que fazer
- **AND** com uma hora de fim válida, ou ao escolher apagar o fim gravado, o evento é guardado

#### Scenario: Um evento de mais de um dia

- **WHEN** a pessoa chega ao campo da hora de fim, vendo a tela ou pelo leitor de tela
- **THEN** lê que o fim é no mesmo dia e que se cria um evento para cada dia

### Requirement: Editar o evento muda o conteúdo e não muda a situação

Editar SHALL abrir o evento com os valores salvos e gravar só os campos do formulário, também num evento que já passou. A situação NÃO SHALL mudar. Num evento
publicado, a tela SHALL dizer que ele está no site. O arquivado SHALL abrir só para leitura, e nenhum pedido SHALL alterá-lo.

#### Scenario: Editar um rascunho

- **WHEN** a pessoa muda o título de um rascunho e salva
- **THEN** chega à lista, com o aviso, o título novo e a situação "Rascunho"

#### Scenario: Um evento que já passou

- **WHEN** a pessoa abre um evento de um mês atrás, corrige o local e salva
- **THEN** a correção é guardada, e o evento continua em "Anteriores"

#### Scenario: Um evento que está no site

- **WHEN** a pessoa abre um evento publicado, corrige o local e salva
- **THEN** leu antes, junto de "Salvar", que ele está no site e que a mudança pode demorar a aparecer lá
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

### Requirement: A descrição do evento diz que dado de pessoa cabe nela

O campo da descrição SHALL dizer, junto dele, que pode ter o nome de quem vai falar no evento, e nunca telefone nem dado de paciente. O local e a observação NÃO SHALL
ter esse aviso.

#### Scenario: O aviso no campo

- **WHEN** a pessoa chega ao campo da descrição, ao criar ou ao editar, vendo a tela ou pelo leitor de tela
- **THEN** recebe o aviso junto com o nome do campo, antes de digitar

### Requirement: As telas dos eventos cumprem as medidas das páginas públicas

A lista, o formulário novo, a edição e o arquivado SHALL ter zero violações de acessibilidade e zero rolagem horizontal nas sete larguras, em 320 px e com o zoom de
200%, com alvos de toque de pelo menos 44 px, e SHALL funcionar só pelo teclado, com o foco visível.

#### Scenario: A medição

- **WHEN** os testes abrem cada tela em cada largura, com a lista cheia, vazia, sem resultado e fora do ar, e com o formulário vazio, com erro, em conflito, sem
  confirmação, com o serviço de contas fora e só para leitura
- **THEN** não há violação, rolagem nem alvo pequeno, e a saída diz quantas telas, estados e larguras mediu
