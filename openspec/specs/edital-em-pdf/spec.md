# edital-em-pdf Specification

## Purpose

A diretoria envia o edital do processo seletivo em PDF pelo painel, confere, publica, troca, tira do ar e descarta. O site oferece um edital por vez, só para baixar, e o arquivo antigo é apagado.

## Requirements

### Requirement: A tela do processo seletivo mostra o edital do site e o que está à espera

O painel SHALL ter uma tela "Processo seletivo" que diz qual edital está no site e qual está à espera, com o número, o tipo e o tamanho de cada
um. O portal SHALL guardar no máximo um edital no site e um à espera.

#### Scenario: Nenhum edital

- **WHEN** uma pessoa com sessão abre a tela e não há edital nenhum
- **THEN** lê "Nenhum edital no site.", encontra o formulário de envio e não vê a parte do que está à espera

#### Scenario: Um no site e um à espera

- **WHEN** há um edital no site e outro à espera
- **THEN** a tela mostra os dois, cada um com o número, "PDF" e o tamanho, e diz que o segundo ainda não está no site
- **AND** o do site oferece baixar o PDF e tirar do ar, e o que está à espera, revisar e publicar e descartar

#### Scenario: O banco não responde

- **WHEN** a tela não consegue ler a situação do edital
- **THEN** diz que não foi possível, e não diz que não há edital

### Requirement: Enviar guarda o edital à espera e não muda o site

Enviar SHALL pedir só o número do edital, na forma `02/2026`, e um arquivo PDF. O edital enviado SHALL ficar à espera, no lugar do que já estava, e o
site NÃO SHALL mudar. Depois de enviar, a pessoa SHALL chegar à confirmação da publicação. O nome do arquivo no aparelho NÃO SHALL ser guardado nem mostrado
no site.

#### Scenario: O envio aceito

- **WHEN** uma pessoa com sessão envia o número `03/2026` e um PDF aceito, com ou sem JavaScript
- **THEN** chega à confirmação de publicar o Edital 03/2026
- **AND** o site continua como estava

#### Scenario: Já havia um à espera

- **WHEN** a pessoa envia outro edital com um à espera
- **THEN** o novo toma o lugar dele, e o arquivo anterior é apagado

#### Scenario: O número fora da forma

- **WHEN** o número vem vazio ou em outra forma, como `3/26`
- **THEN** a tela diz a forma certa no campo do número, e nada é guardado

#### Scenario: O arquivo grande demais, com JavaScript

- **WHEN** a pessoa escolhe um arquivo acima de 3,5 MB
- **THEN** a tela avisa antes de o arquivo sair do aparelho

### Requirement: Só entra PDF conferido pelo conteúdo

O portal SHALL conferir o conteúdo do arquivo no servidor, sem confiar no nome nem no tipo declarado, e SHALL recusar, cada um com a própria frase, o que está
vazio ou acima de 3,5 MB, o que não é PDF, o que está cortado, o que tem senha ou proteção e o que traz programa, arquivo anexado, envio de formulário ou ordem
de abrir outro programa. Na recusa, nada SHALL ser guardado.

#### Scenario: Outro tipo com o nome de PDF

- **WHEN** a pessoa envia uma imagem ou uma página com o nome terminado em `.pdf`
- **THEN** a tela diz que o arquivo não é um PDF, e nada é guardado

#### Scenario: O arquivo cortado

- **WHEN** o PDF termina antes do fim, ou o índice dele aponta para fora do arquivo
- **THEN** a tela diz que ele está incompleto, e nada é guardado

#### Scenario: Com senha ou proteção

- **WHEN** o PDF tem senha ou proteção, mesmo que abra sem pedir senha
- **THEN** a tela diz isso e pede uma cópia sem ela, e nada é guardado

#### Scenario: Com programa ou arquivo dentro

- **WHEN** o PDF traz programa, arquivo anexado, envio de formulário ou ordem de abrir outro programa, também com o nome disfarçado ou numa parte comprimida que guarda objetos
- **THEN** a tela pede uma cópia simples, e nada é guardado

#### Scenario: Um nome só parecido

- **WHEN** o PDF traz um nome que só começa como um dos recusados
- **THEN** ele é aceito

#### Scenario: O que é aceito

- **WHEN** o PDF tem links comuns, abre numa página escolhida ou tem campo de assinatura digital, e nada do que se recusa
- **THEN** ele é aceito, e fica guardado sem nenhum byte mudado

#### Scenario: A conferência é contada

- **WHEN** os testes conferem os arquivos aceitos e os recusados
- **THEN** a saída diz quantos de cada, e cada recusa retirada deixa o teste vermelho

### Requirement: Publicar troca o edital de uma vez, depois de uma confirmação

Publicar SHALL pedir confirmação, que mostra como o edital fica no site, diz qual edital sai e é apagado, quando há um, e diz como estão as
inscrições agora e que este passo não as muda. O botão da amostra SHALL baixar o que está à espera. A troca SHALL acontecer de uma vez: nunca dois editais no site, nem um momento sem nenhum. O arquivo que saiu SHALL ser
apagado do portal.

#### Scenario: O primeiro edital

- **WHEN** a pessoa confirma a publicação e não havia edital no site
- **THEN** a visita seguinte a `/processo-seletivo` oferece o edital
- **AND** não há mais nada à espera

#### Scenario: No lugar de outro

- **WHEN** a pessoa abre a confirmação com o Edital 02/2026 no site e o 03/2026 à espera
- **THEN** lê que o 02/2026 é apagado do portal e que vale guardar uma cópia, e encontra ali o link que o baixa
- **AND** depois de confirmar, a visita seguinte oferece o 03/2026, e só ele

#### Scenario: O estado das inscrições na confirmação

- **WHEN** a pessoa abre a confirmação com as inscrições fechadas, marcadas, abertas ou encerradas
- **THEN** lê o estado verdadeiro, e só com elas fechadas lê que a página continua dizendo que as inscrições estão fechadas
- **AND** se não for possível conferir, lê isso, e pode publicar o edital do mesmo jeito

#### Scenario: Cancelar

- **WHEN** a pessoa cancela
- **THEN** o site não muda, e o edital continua à espera

### Requirement: Tirar do ar e descartar apagam o arquivo, depois de uma confirmação

Tirar do ar o edital do site e descartar o que está à espera SHALL pedir confirmação, que diz que o arquivo é apagado do portal e que não há volta. Tirar
do ar SHALL mudar o site na visita seguinte, e NÃO SHALL mexer no que está à espera. Descartar NÃO SHALL mudar o site.

#### Scenario: Tirar do ar

- **WHEN** a pessoa confirma a retirada
- **THEN** a visita seguinte a `/processo-seletivo` não oferece edital, e o arquivo deixa de existir no armazenamento

#### Scenario: Descartar

- **WHEN** a pessoa confirma o descarte
- **THEN** o arquivo deixa de existir no armazenamento, e o site continua como estava

### Requirement: Mudar o edital confere a versão e o estado de agora

Enviar, publicar, tirar do ar e descartar SHALL conferir a versão que a pessoa viu na tela, na mesma gravação. Com outra versão, ou num estado em que o passo não
vale, nada SHALL mudar, e a tela SHALL dizer por quê. Nenhuma conta sem papel da diretoria SHALL conseguir ler o que está à espera nem mudar o edital, também
direto no banco.

#### Scenario: Duas pessoas

- **WHEN** uma pessoa confirma a publicação depois que outra trocou o edital à espera
- **THEN** nada muda, e a tela avisa que o edital mudou e mostra como está agora

#### Scenario: O passo que não vale

- **WHEN** alguém abre a confirmação de publicar sem edital à espera, ou a de tirar do ar sem edital no site
- **THEN** a tela diz que o passo não vale agora e não oferece o botão

#### Scenario: Conta sem papel

- **WHEN** uma conta sem papel da diretoria tenta ler, gravar, enviar ou apagar direto no banco ou no armazenamento
- **THEN** o banco recusa, e nada muda

### Requirement: Uma falha no meio não deixa o site sem o arquivo que ele oferece

O arquivo antigo SHALL ser apagado só depois de a mudança estar gravada. Se a gravação falhar com certeza, o arquivo novo SHALL ser apagado e o edital de antes
SHALL continuar. Sem a confirmação do banco, nenhum arquivo SHALL ser apagado, e a tela SHALL mandar conferir a situação.

#### Scenario: A gravação é recusada

- **WHEN** o arquivo chega ao armazenamento e a gravação é recusada
- **THEN** o edital de antes continua, e o arquivo novo é apagado

#### Scenario: O banco grava e não responde

- **WHEN** a gravação não recebe resposta
- **THEN** os dois arquivos ficam, e a tela diz para conferir a situação antes de tentar de novo

#### Scenario: O antigo não é apagado

- **WHEN** a troca é gravada e o apagar do arquivo antigo falha
- **THEN** o site oferece o novo, e não o que sobrou, que deixa de abrir para quem visita em até cerca de 2 minutos

### Requirement: O arquivo que não foi apagado sai depois, e a tela diz

O arquivo sem dono há mais de 24 horas SHALL sair depois da mudança seguinte que for gravada: enviar, publicar, tirar do ar ou descartar. Se o arquivo que saiu não
for apagado ao publicar, tirar do ar ou descartar, a tela SHALL dizer isso, quando o portal tenta de novo e a quem avisar.

#### Scenario: A tela diz que o arquivo sobrou

- **WHEN** a pessoa publica no lugar de outro, tira do ar ou descarta, e o apagar do arquivo falha
- **THEN** a tela diz que o passo foi feito, que o arquivo ainda não foi apagado e que o portal tenta de novo na próxima mudança do edital, a partir de amanhã

#### Scenario: O arquivo sem dono sai

- **WHEN** há um arquivo sem dono com mais de 24 horas, e a pessoa envia, publica, tira do ar ou descarta
- **THEN** esse arquivo é apagado, e o que está no site e o que está à espera continuam

### Requirement: Quem visita baixa o edital como anexo, com nome dado pelo portal

O edital do site SHALL descer como anexo, com o tipo de PDF e um nome montado só do número, como `edital-liacup-02-2026.pdf`. A resposta NÃO SHALL dizer nada do
armazenamento. Cada arquivo SHALL ter endereço próprio, e por isso a página nova NÃO SHALL entregar o arquivo antigo. O download SHALL responder só com o site
publicado e o painel ligado, e só à leitura.

#### Scenario: O download

- **WHEN** alguém toca "Baixar o edital (PDF)"
- **THEN** recebe os mesmos bytes que a diretoria enviou, como anexo, com esse nome

#### Scenario: Logo depois de trocar

- **WHEN** alguém abre a página logo depois de a diretoria publicar outro edital e toca o botão
- **THEN** recebe o edital novo

#### Scenario: O painel desligado

- **WHEN** alguém pede o endereço de um edital com o painel desligado
- **THEN** recebe status 404, sem o arquivo

#### Scenario: O banco ou o armazenamento fora

- **WHEN** o arquivo não pode ser lido
- **THEN** a resposta é 503, com uma frase curta em português, sem detalhe técnico, e não fica guardada

### Requirement: O endereço que não é o do edital do site leva à página do processo seletivo

O endereço de um edital que saiu, inventado, malformado ou à espera SHALL ter sempre a mesma resposta: um desvio temporário para `/processo-seletivo`, que não
fica guardado. O arquivo que saiu do site pode abrir pelo endereço antigo por até cerca de 2 minutos.

#### Scenario: O link guardado

- **WHEN** alguém abre, passados os 2 minutos, o endereço de um edital que foi trocado ou tirado
- **THEN** chega a `/processo-seletivo`

#### Scenario: O que está à espera

- **WHEN** alguém sem sessão pede o endereço do arquivo que está à espera
- **THEN** recebe a mesma resposta de um endereço inventado, e nada diz que ele existe

### Requirement: Baixar o edital não lê o arquivo no banco a cada pedido

Cada servidor SHALL ler o arquivo do armazenamento uma vez e guardá-lo enquanto for o edital do site, e SHALL conferir com o banco se ele ainda é, no máximo a
cada 60 segundos em que houver pedido.

#### Scenario: Muitos pedidos

- **WHEN** o mesmo edital é pedido sem parar por 10 minutos ao mesmo servidor
- **THEN** o arquivo é lido uma vez do armazenamento, e o teste diz quantas leituras e perguntas contou

### Requirement: A diretoria baixa o PDF antes de publicar, só com sessão

O painel SHALL oferecer baixar o edital do site e o que está à espera. A resposta SHALL exigir a sessão e o papel, e NÃO SHALL ficar guardada em lugar nenhum no
caminho.

#### Scenario: Conferir antes de publicar

- **WHEN** uma pessoa com sessão toca o botão da amostra, na confirmação de publicar
- **THEN** recebe o arquivo que está à espera, com o nome dado pelo portal

#### Scenario: O edital que vai ser apagado

- **WHEN** ela escolhe baixar o edital do site, na confirmação de publicar outro ou na de tirar do ar
- **THEN** recebe o arquivo dele, com o nome dado pelo portal

#### Scenario: Cada porta no seu endereço

- **WHEN** alguém pede o endereço público de um edital no endereço do painel, ou o do painel no endereço do site
- **THEN** recebe status 404 nos dois casos

#### Scenario: Sem sessão

- **WHEN** alguém sem sessão pede esse endereço, no endereço do painel
- **THEN** é levado à entrada, e a resposta não diz se o arquivo existe

### Requirement: A tela de envio avisa sobre dado de pessoa no arquivo

A tela de envio SHALL dizer, antes da escolha do arquivo, que ele vai ao site como está, que não deve trazer telefone, e-mail pessoal ou documento de alguém, e que o
nome de quem o fez pode ir junto nas propriedades. O portal NÃO SHALL mudar o conteúdo do arquivo.

#### Scenario: O aviso

- **WHEN** a pessoa chega ao campo do arquivo, também com leitor de tela
- **THEN** encontra o aviso ligado a ele

### Requirement: As telas do edital cumprem as medidas das páginas públicas

A tela do processo seletivo no painel e as três confirmações SHALL ter zero violações de acessibilidade, zero rolagem horizontal nas janelas medidas, alvos de
pelo menos 44 × 44 px e foco visível, em cada estado. Elas SHALL funcionar sem JavaScript.

#### Scenario: As medidas

- **WHEN** os testes medem as quatro telas, sem edital, com um no site, com um à espera, com os dois, com erro e com o passo que não vale
- **THEN** todas cumprem as medidas, e a saída diz quantas telas, estados e janelas mediu
