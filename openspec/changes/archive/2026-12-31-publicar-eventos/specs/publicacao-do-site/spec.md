## MODIFIED Requirements

### Requirement: No endereço do painel, os endereços das telas não repetem a palavra painel

Em `painel.liacup.com.br`, com o painel no ar, o início SHALL ficar em `/`, a entrada em `/entrar`, o pedido do link em `/recuperar-senha` e a
troca da senha em `/nova-senha`. Todo link e todo desvio do painel SHALL levar direto ao endereço do lugar por onde a pessoa chegou: sem prefixo
no endereço do painel, e com `/painel` na prévia. Um endereço começado por `/painel`, no endereço do painel, SHALL responder como um que não
existe.

#### Scenario: As telas nos endereços curtos

- **WHEN** alguém pede `/entrar`, `/recuperar-senha` e `/nova-senha` no endereço do painel, com ele no ar
- **THEN** cada uma responde com a sua tela, e o endereço continua como foi pedido

#### Scenario: As telas das notícias

- **WHEN** uma pessoa com sessão pede, no endereço do painel, `/noticias`, `/noticias/nova`, a edição de uma notícia, que fica em
  `/noticias/` seguido do identificador, e a confirmação, que é a edição seguida de `/publicar`, `/tirar-do-ar` ou `/arquivar`
- **THEN** cada uma responde com a sua tela, sem passar por outro endereço
- **AND** sem sessão, todas levam a `/entrar`, e a resposta não diz se a notícia existe nem em que situação está

#### Scenario: As telas das notícias na prévia

- **WHEN** a pessoa usa as mesmas telas numa prévia, onde o site e o painel têm o mesmo endereço
- **THEN** elas ficam em `/painel/noticias` e abaixo dele, e `/noticias` continua a ser a página pública

#### Scenario: As telas dos eventos

- **WHEN** uma pessoa com sessão pede, no endereço do painel, `/eventos`, `/eventos/novo`, a edição de um evento, que fica em `/eventos/` seguido do identificador, e a
  confirmação, que é a edição seguida de `/publicar`, `/tirar-do-ar` ou `/arquivar`
- **THEN** cada uma responde com a sua tela, sem passar por outro endereço
- **AND** sem sessão, todas levam a `/entrar`, e a resposta não diz se o evento existe nem em que situação está
- **AND** numa prévia, elas ficam em `/painel/eventos` e abaixo dele, e `/eventos` continua a ser a página pública

#### Scenario: O início do painel

- **WHEN** uma pessoa com sessão abre `/` no endereço do painel
- **THEN** vê a página do painel, sem passar por outro endereço
- **AND** sem sessão, é levada a `/entrar`

#### Scenario: O caminho inteiro

- **WHEN** uma pessoa entra, sai, pede o link, troca a senha, cria, edita, publica, tira do ar, arquiva e restaura uma notícia e um evento e usa cada link das telas, com
  e sem JavaScript, no endereço do painel
- **THEN** nenhum link, desvio ou envio passa por um endereço começado por `/painel`
- **AND** depois de entrar e de trocar a senha, a página mostrada é a do painel, e não a página inicial do site
- **AND** depois de salvar uma notícia ou de mudar a situação dela, a página mostrada é a do painel, e não a página pública de Notícias
- **AND** depois de salvar um evento ou de mudar a situação dele, a página mostrada é a do painel, e não a página pública de Eventos

#### Scenario: Um pedido que se diz do painel no endereço do site

- **WHEN** alguém pede `/` ou `/sobre` no endereço do site com a marca que o painel usa por dentro
- **THEN** recebe status 404, sem corpo e com a guarda proibida
- **AND** o pedido seguinte ao mesmo endereço, sem a marca, traz a página de sempre

#### Scenario: O endereço com o prefixo

- **WHEN** alguém pede `/painel`, `/painel/entrar` ou `/painel/nova-senha` com um código, no endereço do painel, com ele no ar
- **THEN** recebe o mesmo status 404 e a mesma página de um endereço que não existe ali, sem desvio

#### Scenario: Um caminho que tenta sair do painel

- **WHEN** alguém pede, no endereço do painel, um caminho com barra dobrada ou com volta de pasta, também em forma codificada
- **THEN** a resposta nunca é uma página do site, nem um desvio para outro domínio
