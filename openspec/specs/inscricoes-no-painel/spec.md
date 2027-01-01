# inscricoes-no-painel Specification

## Purpose

A tela em que a diretoria informa as datas do processo seletivo e o link do formulário de inscrição, confere como fica, publica e tira do ar, sem mexer no código. Ela não recebe inscrições, não guarda nada de quem se inscreve e não decide como o site mostra cada estado, que é da `pagina-processo-seletivo` e da `pagina-inicial`.

## Requirements

### Requirement: A tela do processo seletivo mostra e edita o cronograma e o link

A tela "Processo seletivo" do painel SHALL ter, abaixo do edital, o início e o fim das inscrições, com a hora, o início e o fim das entrevistas, o dia do resultado
e o link do formulário. Ela SHALL dizer o que está no site e em que estado. O formulário SHALL vir com o rascunho ou, sem ele, com o que foi publicado por último, e SHALL
dizer, acima dos campos, qual dos dois mostra.

#### Scenario: Nada no site

- **WHEN** uma pessoa com sessão abre a tela, e não há nada publicado nem salvo
- **THEN** lê que não há cronograma no site, e encontra o formulário vazio, com 23:59 na hora do fim

#### Scenario: O que os campos mostram

- **WHEN** a pessoa abre a tela com um rascunho, sem rascunho e com um cronograma no site, com as datas de um processo que terminou, ou sem nada
- **THEN** lê, acima dos campos, qual desses casos é o dela
- **AND** com o rascunho, lê que ele ainda não está no site; e com o que está no site, que nada novo foi salvo

#### Scenario: Prorrogar

- **WHEN** há um cronograma no site e nada salvo à parte
- **THEN** o formulário vem com as datas e o link que estão no site, e mudar só o fim basta para prorrogar

#### Scenario: O banco não responde

- **WHEN** a tela não consegue ler as inscrições
- **THEN** diz que não foi possível conferir, não diz que não há cronograma, e a parte do edital continua funcionando

### Requirement: Salvar guarda um rascunho e não muda o site

Salvar SHALL exigir todos os campos e conferi-los no servidor: cada data existe, nenhuma vem antes da anterior, e a hora está na forma certa. Aceito, o rascunho SHALL ser
guardado, e a pessoa SHALL chegar à confirmação da publicação. O site NÃO SHALL mudar.

#### Scenario: O envio aceito

- **WHEN** a pessoa salva os campos certos, com ou sem JavaScript
- **THEN** chega à confirmação, e a visita ao site mostra o mesmo de antes

#### Scenario: Datas fora de ordem ou que não existem

- **WHEN** o fim vem antes do início, ou a data é 31/04 ou 29/02 de um ano que não é bissexto
- **THEN** a tela diz o erro no campo, mantém o que foi escrito, e nada é guardado

### Requirement: Só entra link de formulário do Google

O link SHALL ser o de responder a um formulário do Google, longo ou curto. O que vem depois do `?` NÃO SHALL ser guardado. O endereço de editar o formulário SHALL ser recusado com
uma frase própria. A mesma regra SHALL valer ao salvar, no banco e antes de o link virar botão.

#### Scenario: O link certo

- **WHEN** a pessoa cola `https://docs.google.com/forms/d/e/<código>/viewform?usp=sharing` ou `https://forms.gle/<código>`
- **THEN** ele é aceito, e o primeiro fica guardado sem `?usp=sharing`

#### Scenario: O endereço de editar

- **WHEN** a pessoa cola `https://docs.google.com/forms/d/<código>/edit`
- **THEN** a tela diz que esse é o endereço de editar e como copiar o certo, e nada é guardado

#### Scenario: Outro endereço

- **WHEN** o link é de outro site, sem `https`, com usuário antes do domínio ou de um domínio só parecido
- **THEN** ele é recusado na tela e, direto no banco, também

### Requirement: Publicar pede confirmação e diz o que vai acontecer

Publicar SHALL pedir confirmação, que mostra como a página fica com as datas, deixa testar o formulário em nova aba e diz se as inscrições ficam abertas, abrem sozinhas num dia ou já
terminaram. Ela SHALL dizer qual edital está no site, ou que não há, e lembrar de fechar também o formulário no Google. A troca SHALL acontecer de uma vez.

#### Scenario: Abrir agora

- **WHEN** hoje está entre o início e o fim, e a pessoa confirma
- **THEN** a visita seguinte a `/processo-seletivo` e à inicial mostra as inscrições abertas

#### Scenario: Antes do início

- **WHEN** o início é um dia que vem
- **THEN** a confirmação diz em que dia as inscrições abrem sozinhas, e depois de publicar o site mostra as datas nas etapas, sem o botão de inscrição

#### Scenario: Sem edital no site

- **WHEN** não há edital no site
- **THEN** a confirmação avisa e deixa publicar

#### Scenario: Encerrar antes

- **WHEN** a pessoa muda o fim para uma hora que já passou e publica
- **THEN** a visita seguinte mostra as inscrições fechadas, com as datas nas etapas

#### Scenario: O resultado já passou

- **WHEN** o dia do resultado é anterior a hoje
- **THEN** a publicação é recusada, a tela diz por quê, e o site não muda

#### Scenario: Cancelar

- **WHEN** a pessoa cancela
- **THEN** o site não muda, e o que foi salvo continua à espera

### Requirement: Tirar do ar fecha as inscrições, depois de uma confirmação

Tirar do ar SHALL pedir confirmação, que diz que as datas e o link saem do portal e como encerrar antes mantendo o cronograma. Depois dela, o site SHALL voltar ao que é sem cronograma.

#### Scenario: Tirar do ar

- **WHEN** a pessoa confirma a retirada
- **THEN** a visita seguinte mostra as inscrições fechadas, sem datas e sem botão, e o que estava salvo à parte continua

### Requirement: Mudar as inscrições confere a pessoa, a origem, a versão e o estado

Salvar, publicar e tirar do ar SHALL exigir a sessão com papel da diretoria, um pedido que diga a origem e a versão que a pessoa viu, na mesma gravação. Quando um deles não bate, ou o
passo não vale, nada SHALL mudar, e a tela SHALL dizer por quê.

#### Scenario: Duas pessoas

- **WHEN** uma pessoa confirma depois que outra mudou o cronograma
- **THEN** nada muda, e a tela avisa e mostra como está agora

#### Scenario: O passo que não vale

- **WHEN** alguém abre a confirmação de publicar sem nada salvo, ou a de tirar do ar sem nada no site
- **THEN** a tela diz que o passo não vale agora e não oferece o botão

#### Scenario: Sem confirmação do banco

- **WHEN** a gravação não recebe resposta
- **THEN** a tela não diz que deu certo nem que não deu, e manda conferir antes de tentar de novo

#### Scenario: Uma ação enviada a uma tela que não a oferece

- **WHEN** alguém com sessão manda direto, no endereço do painel, o pedido de salvar, publicar ou tirar do ar as inscrições a uma tela que não o oferece
- **THEN** a ação não acontece, e nada muda
- **AND** na prévia, onde o site e o painel têm o mesmo endereço, ela só acontece com a sessão certa e vinda da mesma origem

### Requirement: As telas das inscrições têm endereço próprio e cumprem as medidas

As confirmações SHALL ficar em `/processo-seletivo/inscricoes/publicar` e `/processo-seletivo/inscricoes/tirar-do-ar` no endereço do painel, e abaixo de `/painel` na prévia. A seção e as
duas confirmações SHALL funcionar sem JavaScript, com zero violações de acessibilidade, zero rolagem horizontal, alvos de pelo menos 44 × 44 px e foco visível.

#### Scenario: Os endereços

- **WHEN** alguém pede essas confirmações no endereço do painel, com ele no ar
- **THEN** com sessão, vê a tela; sem sessão, é levado à entrada, e a resposta não diz se há cronograma
- **AND** no endereço do site, elas respondem como endereços que não existem

#### Scenario: As medidas

- **WHEN** os testes medem, nas nove janelas, a tela com rascunho, com cronograma no site e com erro, e as duas confirmações
- **THEN** todas cumprem as medidas, e a saída diz quantas telas, estados e janelas mediu
- **AND** a tela vazia e a do passo que não vale se medem do mesmo jeito na change que as mudar
