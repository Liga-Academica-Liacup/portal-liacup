# foto-das-noticias Specification

## Purpose

Definir como a foto de uma notícia entra, abre e sai do portal: quem a vê e quem a guarda, o tratamento que tira dela o lugar, o aparelho e a data, a descrição
obrigatória, por quanto tempo uma foto retirada ainda pode ser vista, e o que se faz com o arquivo que nenhuma notícia usa.

## Requirements

### Requirement: A foto só abre para quem pode ver a notícia

A foto de uma notícia SHALL abrir para quem visita o site só enquanto a notícia está publicada, não arquivada e usa aquela foto, e só com as páginas da R2 no
ar. Conta sem papel da diretoria NÃO SHALL abrir foto nenhuma com a própria sessão. A diretoria SHALL abrir todas, pelo painel. Só a diretoria SHALL poder
guardar e apagar. Quem recusa SHALL ser o banco, e não só o portal.

#### Scenario: O endereço de uma foto que não está no site

- **WHEN** alguém sem sessão pede o endereço da foto de um rascunho, de uma arquivada, de uma tirada do ar, um identificador inventado ou um malformado
- **THEN** recebe status 404, e a resposta é a mesma nos cinco casos

#### Scenario: A foto de uma publicada

- **WHEN** alguém sem sessão pede o endereço da foto de uma notícia publicada, com as páginas da R2 no ar
- **THEN** recebe a foto, pelo endereço do próprio portal, como imagem e nunca como outro tipo de arquivo

#### Scenario: As páginas da R2 desligadas

- **WHEN** alguém pede o endereço da foto de uma publicada com a R2 desligada, também com uma extensão de imagem no fim
- **THEN** recebe status 404, e o armazenamento não é consultado

#### Scenario: O pedido direto ao armazenamento

- **WHEN** um visitante ou uma conta sem papel fala direto com o armazenamento para listar, guardar, apagar ou criar um endereço que dura
- **THEN** nada é listado, guardado, apagado nem criado
- **AND** a suíte diz quantas permissões e quantas recusas exerceu

#### Scenario: O endereço do painel sem sessão

- **WHEN** alguém sem sessão pede a foto pelo endereço do painel
- **THEN** é levado à entrada, e a resposta não diz se a foto existe

#### Scenario: O serviço de contas falha enquanto a foto carrega

- **WHEN** a edição está aberta e o serviço de contas não responde só no pedido da foto, também com a sessão a renovar
- **THEN** a foto não abre, e a resposta é 404, sem corpo, sem cópia e sem desvio
- **AND** a sessão continua, e salvar grava o que foi escrito

### Requirement: Só foto de verdade, dentro dos limites, é aceita

O servidor SHALL aceitar só JPG, PNG e WebP, decididos pelo conteúdo do arquivo, e nunca pelo nome nem pelo tipo declarado. SHALL recusar arquivo acima de
3,5 MB, foto acima de 50 milhões de pontos, foto incompleta e imagem com movimento. A recusa por pontos SHALL acontecer antes de abrir a foto inteira.
Recusada a foto, nada SHALL ser guardado, nem a notícia nem o arquivo.

#### Scenario: Outro conteúdo com nome de foto

- **WHEN** a pessoa envia um SVG, um AVIF, um PDF ou um texto com o nome terminado em `.jpg` e o tipo declarado de foto
- **THEN** é recusado, e a tela diz que não é uma foto JPG, PNG ou WebP

#### Scenario: Um arquivo pequeno que vira uma imagem gigante

- **WHEN** a pessoa envia um PNG de menos de 1 MB com mais de 50 milhões de pontos
- **THEN** é recusado sem ser aberto por inteiro, e a tela diz que a foto é grande demais

#### Scenario: Uma foto incompleta

- **WHEN** o arquivo está cortado ao meio
- **THEN** é recusado, e a tela diz que não foi possível abri-lo

#### Scenario: Uma imagem com movimento

- **WHEN** a pessoa envia um PNG ou um WebP com mais de um quadro
- **THEN** é recusado, com uma frase própria

### Requirement: A foto guardada não traz dado escondido

O portal SHALL guardar uma versão nova da foto, sem localização, aparelho, data nem nenhum outro dado do arquivo enviado, na posição certa, com até 1 MiB. O arquivo original NÃO SHALL ser guardado em caso nenhum, também quando o tratamento falha. O nome guardado NÃO SHALL vir de quem
envia.

#### Scenario: Uma foto com localização

- **WHEN** a pessoa envia uma foto de teste em que o próprio teste achou localização, aparelho, data e orientação
- **THEN** a foto guardada não tem nenhum dos quatro
- **AND** aparece na posição em que foi tirada

#### Scenario: O tratamento falha

- **WHEN** a foto passa na conferência, e a versão nova não pode ser feita
- **THEN** nenhum arquivo é guardado, e a notícia não é gravada

#### Scenario: Uma foto pequena

- **WHEN** a pessoa envia uma foto com menos de 800 px de largura e de 1200 px de altura
- **THEN** ela não é ampliada

### Requirement: A foto guardada é leve

A foto guardada SHALL ter até 800 px de largura e 1200 px de altura, na proporção, sem nunca ficar maior que a enviada. O sistema SHALL baixar a
qualidade por degraus, até um piso, para ela caber em 90 KB. A que não couber no piso SHALL ser guardada assim mesmo, dentro do limite do
armazenamento.

#### Scenario: Uma foto em pé

- **WHEN** a pessoa salva uma foto em pé de 3000 por 4000
- **THEN** a guardada tem 800 px de largura

#### Scenario: Muito detalhe

- **WHEN** a foto não cabe em 90 KB nem no piso da qualidade
- **THEN** ela é guardada no piso, e a pessoa não recebe recusa por isso

### Requirement: Pôr, trocar e tirar não deixam a notícia sem a foto dela

A foto nova SHALL ser guardada antes de a notícia ser gravada, e a antiga SHALL ser apagada só depois. Publicar, tirar do ar, arquivar e restaurar NÃO SHALL
mexer no arquivo. Sem saber se a gravação aconteceu, o portal NÃO SHALL apagar nenhuma das duas. Um arquivo que nenhuma notícia usa SHALL sair sozinho depois
de 24 horas, na próxima foto salva. O banco SHALL recusar apagar um arquivo em uso.

#### Scenario: Trocar a foto

- **WHEN** a pessoa troca a foto de uma notícia e salva
- **THEN** a notícia mostra a nova, com outro endereço, e o arquivo antigo é apagado

#### Scenario: Tirar a foto

- **WHEN** a pessoa marca "Tirar a foto" e salva
- **THEN** a notícia fica sem foto e sem descrição, e o arquivo é apagado de vez

#### Scenario: Tirar do ar e publicar de novo

- **WHEN** a pessoa tira do ar uma notícia com foto e depois a publica outra vez
- **THEN** a foto deixa de abrir para quem visita e volta a abrir, sem ninguém a enviar de novo

#### Scenario: A gravação é recusada

- **WHEN** a foto nova já foi guardada, e a notícia não é gravada porque outra pessoa a mudou
- **THEN** a foto nova é apagada, a antiga continua, e a pessoa lê o aviso do conflito

#### Scenario: A gravação fica sem resposta

- **WHEN** a foto nova já foi guardada, e o banco não responde ao gravar a notícia
- **THEN** nenhuma das duas é apagada, e qualquer que seja a versão gravada, a foto dela abre

#### Scenario: Um arquivo sem notícia

- **WHEN** existe um arquivo com mais de 24 horas que nenhuma notícia usa, e alguém da diretoria salva outra foto
- **THEN** esse arquivo é apagado
- **AND** um com menos de 24 horas, ou que alguma notícia usa, continua

#### Scenario: O que fica no registro

- **WHEN** apagar um arquivo falha
- **THEN** o registro do servidor tem uma linha fixa, sem o identificador, o conteúdo nem a mensagem do armazenamento

### Requirement: A foto retirada deixa de abrir em pouco tempo

A foto pública SHALL poder ser guardada pelas cópias do caminho por no máximo 60 segundos em cada uma, e a do painel, nunca. A resposta de foto não encontrada e
a de falha NÃO SHALL ser guardadas. O portal NÃO SHALL oferecer outro caminho que entregue a foto: a ferramenta de imagens do site SHALL aceitar só os
arquivos do próprio site.

#### Scenario: Pouco depois de tirar do ar

- **WHEN** uma foto foi vista no site, a notícia é tirada do ar, e passam os prazos das cópias
- **THEN** o endereço dela responde 404 para quem visita

#### Scenario: A foto pedida pela ferramenta de imagens

- **WHEN** alguém pede a foto pela ferramenta que redimensiona as imagens do site, pelo endereço público ou pelo do painel
- **THEN** recebe uma recusa, e a foto não é guardada
- **AND** a logo e os outros arquivos do site continuam saindo por ela

#### Scenario: O armazenamento não responde

- **WHEN** o armazenamento está fora ou demora mais de 5 segundos
- **THEN** a página abre sem a foto, com o espaço dela e a descrição, e o pedido seguinte tenta de novo
