# Delta · publicacao-do-site

## MODIFIED Requirements

### Requirement: O site e o painel são separados pelo endereço

O painel SHALL responder só em `painel.liacup.com.br`, e as páginas públicas, só no endereço do site. No endereço do site, os endereços do
painel SHALL responder como se não existissem, com o painel ligado ou desligado. No endereço do painel, com ele no ar, só o painel SHALL
responder. As regras das páginas públicas, da página de não encontrada e do arquivo de robôs, nesta spec e nas outras, valem no endereço do
site.

#### Scenario: O painel pedido no endereço do site

- **WHEN** alguém pede `/painel`, `/painel/entrar`, `/entrar` ou um endereço abaixo deles no endereço do site, com o site publicado e o painel
  ligado
- **THEN** recebe o mesmo status 404 e a mesma página de `/endereco-que-nao-existe`, sem nada que cite o painel

#### Scenario: Um endereço do painel terminado como imagem

- **WHEN** alguém pede `/painel/noticias/x.png`, `/painel/eventos/x.png` ou outro endereço abaixo de `/painel` terminado numa extensão de imagem ou de fonte, no
  endereço do site ou com o painel desligado
- **THEN** recebe a mesma resposta dos outros endereços do painel ali, sem nada que cite o painel
- **AND** com o painel ligado, no endereço dele e na prévia, a resposta leva os cabeçalhos do painel

#### Scenario: O site pedido no endereço do painel

- **WHEN** alguém pede, no endereço do painel, com ele no ar, uma página da lista única que não seja `/`, `/noticias`, `/eventos` nem `/processo-seletivo`, `/vitrine`,
  `/em-construcao`, o endereço público de um edital ou um endereço que não existe
- **THEN** recebe status 404, com a página de não encontrada sem o cabeçalho, o menu nem o rodapé do site
- **AND** o link dela leva ao começo do painel

#### Scenario: A raiz do endereço do painel

- **WHEN** alguém pede `/` no endereço do painel, com ele no ar
- **THEN** quem responde é o início do painel, e nunca a página inicial do site

#### Scenario: O mesmo endereço nos dois lados

- **WHEN** alguém pede `/noticias`, `/eventos` ou `/processo-seletivo` no endereço do painel, com ele no ar e com as páginas da R2 ligadas ou desligadas
- **THEN** com sessão, vê a tela do painel, e sem sessão, é levado à entrada, e nunca vê a página pública de Notícias, a de Eventos nem a do Processo seletivo
- **AND** no endereço do site, `/noticias`, `/eventos` e `/processo-seletivo` respondem como antes, e `/noticias/nova`, `/eventos/novo` e `/processo-seletivo/publicar`
  são endereços que não existem

#### Scenario: Um endereço parecido com o do painel

- **WHEN** o pedido chega com outro endereço, inclusive um que contém o do painel, como `painel.liacup.com.br.outro.site`
- **THEN** vale a resposta do endereço do site

#### Scenario: Os dois lados são contados

- **WHEN** os testes pedem a lista de endereços dos dois lados
- **THEN** a saída diz quantos endereços, lados e servidores conferiu
- **AND** com a separação retirada, os testes ficam vermelhos e nomeiam os endereços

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

#### Scenario: As telas do processo seletivo

- **WHEN** uma pessoa com sessão pede, no endereço do painel, `/processo-seletivo` e as confirmações, em `/processo-seletivo/publicar`, `/processo-seletivo/tirar-do-ar` e
  `/processo-seletivo/descartar`
- **THEN** cada uma responde com a sua tela, sem passar por outro endereço
- **AND** sem sessão, todas levam a `/entrar`, e a resposta não diz se há edital no site nem à espera
- **AND** numa prévia, elas ficam em `/painel/processo-seletivo` e abaixo dele, e `/processo-seletivo` continua a ser a página pública

#### Scenario: O início do painel

- **WHEN** uma pessoa com sessão abre `/` no endereço do painel
- **THEN** vê a página do painel, sem passar por outro endereço
- **AND** sem sessão, é levada a `/entrar`

#### Scenario: O caminho inteiro

- **WHEN** uma pessoa entra, sai, pede o link, troca a senha, cria, edita, publica, tira do ar, arquiva e restaura uma notícia e um evento, envia, publica, troca, descarta e
  tira do ar um edital e usa cada link das telas, com e sem JavaScript, no endereço do painel
- **THEN** nenhum link, desvio ou envio passa por um endereço começado por `/painel`
- **AND** depois de entrar e de trocar a senha, a página mostrada é a do painel, e não a página inicial do site
- **AND** depois de salvar uma notícia ou de mudar a situação dela, a página mostrada é a do painel, e não a página pública de Notícias
- **AND** depois de salvar um evento ou de mudar a situação dele, a página mostrada é a do painel, e não a página pública de Eventos
- **AND** depois de cada ação sobre o edital, a página mostrada é a do painel, e não a página pública do Processo seletivo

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
