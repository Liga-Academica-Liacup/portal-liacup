# publicacao-do-site Specification

## Purpose
O interruptor que decide se o público vê o site ou só a página em construção. Existe para que todo
trabalho entre na `main` em pedaços pequenos sem aparecer em produção antes do lançamento: lançar
é ligar o interruptor, e voltar atrás é desligá-lo.

## Requirements

### Requirement: Só um valor exato publica o site

O portal SHALL considerar o site publicado somente quando a variável `SITE_PUBLICADO` tiver
exatamente o texto `true`. Qualquer outro valor, inclusive a ausência da variável, SHALL manter o
site não publicado. Um erro de configuração esconde o site, nunca o expõe.

#### Scenario: O valor exato publica

- **WHEN** o portal responde com `SITE_PUBLICADO` igual a `true`
- **THEN** o site está publicado

#### Scenario: Valores parecidos não publicam

- **WHEN** o portal responde com `SITE_PUBLICADO` ausente, vazio, `TRUE`, `True`, `1`, `sim`,
  `false` ou ` true` (com espaço)
- **THEN** o site não está publicado: a raiz mostra a página em construção, e os demais endereços
  de página levam a ela

### Requirement: Com o site publicado, o portal responde normalmente

Com o site publicado, cada endereço SHALL responder a página que existe nele, ou a resposta de
página não encontrada, sem redirecionamento. O endereço próprio da página em construção SHALL
responder como página não encontrada, para que nada dela sobre depois do lançamento.

#### Scenario: A ferramenta interna abre com o site publicado

- **WHEN** alguém abre `/vitrine` com o site publicado
- **THEN** vê a vitrine do design system, e não a página em construção

#### Scenario: Endereço sem página, com o site publicado

- **WHEN** alguém pede `/endereco-que-nao-existe` com o site publicado
- **THEN** recebe status 404, sem redirecionamento e sem destino de redirecionamento na resposta

#### Scenario: O endereço próprio da página em construção, com o site publicado

- **WHEN** alguém pede `/em-construcao` com o site publicado
- **THEN** recebe status 404, e não a página em construção

### Requirement: A página em construção chega inteira

Com o site não publicado, as imagens, as fontes, os estilos e os scripts de que a página em
construção depende SHALL ser servidos normalmente, sem redirecionamento nem troca pela própria
página, para que ela apareça completa a quem chega por qualquer endereço.

#### Scenario: A logo aparece depois do redirecionamento

- **WHEN** alguém abre `/processo-seletivo` com o site não publicado
- **THEN** chega à raiz, e a logo da liga aparece carregada, e não como imagem quebrada

#### Scenario: Um arquivo público é pedido diretamente

- **WHEN** alguém pede diretamente o arquivo de imagem da logo, com o site não publicado
- **THEN** recebe a imagem, com status 200 e sem redirecionamento

### Requirement: O modo é decidido quando o site responde, não quando é compilado

A mesma versão compilada do portal SHALL servir qualquer dos dois modos, conforme o valor de
`SITE_PUBLICADO` presente quando o servidor inicia, sem precisar compilar de novo para trocar de
modo.

#### Scenario: Uma compilação, dois modos

- **WHEN** a mesma versão compilada é iniciada duas vezes, uma com `SITE_PUBLICADO` igual a `true`
  e outra sem a variável
- **THEN** na primeira, `/vitrine` mostra a vitrine
- **AND** na segunda, `/vitrine` é redirecionada para a raiz, que mostra a página em construção

### Requirement: Os dois modos são verificados a cada alteração

Os testes de ponta a ponta SHALL verificar os dois modos sobre as mesmas rotas: `/vitrine` e cada
página da lista única de páginas públicas, fora a raiz. Eles SHALL imprimir quantas verificaram, e
SHALL conferir o status e o destino da primeira resposta de `/sobre` e de um endereço inexistente. A
verificação do modo não publicado SHALL ter sido vista falhando com o interruptor removido, e
voltando ao verde.

#### Scenario: Modo não publicado

- **WHEN** os testes de ponta a ponta rodam contra o portal com o site não publicado
- **THEN** cada uma dessas rotas responde primeiro com 307 para a raiz, e, seguido o
  redirecionamento, mostra a logo, a frase "Portal em construção" e os canais de Instagram e e-mail
- **AND** a raiz tem zero violações de acessibilidade e nenhuma rolagem horizontal em nenhuma das
  sete larguras
- **AND** a saída imprime `rotas verificadas:` com o número dessas rotas, que é 6 com as seis páginas
  de hoje

#### Scenario: A primeira resposta, sem seguir redirecionamento

- **WHEN** os testes pedem `/sobre` e `/endereco-que-nao-existe` sem seguir redirecionamento
- **THEN** com o site não publicado, os dois recebem 307, e o caminho do destino é `/`, venha ele
  absoluto ou relativo
- **AND** com o site publicado, `/sobre` recebe 200 e `/endereco-que-nao-existe` recebe 404, os dois
  sem destino de redirecionamento

#### Scenario: Modo publicado

- **WHEN** os testes de ponta a ponta rodam contra o portal com o site publicado
- **THEN** nenhuma das mesmas rotas mostra a página em construção
- **AND** a saída imprime `rotas verificadas:` com o mesmo número do modo não publicado

#### Scenario: O interruptor some do código

- **WHEN** o interruptor é removido e os testes do modo não publicado rodam
- **THEN** ficam vermelhos, nomeando as rotas que responderam sem redirecionar para a raiz
- **AND** com o interruptor de volta, ficam verdes de novo

#### Scenario: Uma página nova entra na lista única

- **WHEN** uma página é acrescentada à lista única
- **THEN** os testes dos dois modos passam a verificá-la, sem ninguém editar a lista de rotas deles
- **AND** se a lista única chegar vazia, os testes ficam vermelhos

### Requirement: Quem mantém sabe operar o interruptor

O guia do projeto e a lista de variáveis de ambiente SHALL explicar, sem exigir leitura de código,
o que `SITE_PUBLICADO` faz, o único valor que publica, como ela fica em produção e nas prévias, que
uma mudança na hospedagem só vale depois de uma nova implantação, e como ver o site publicado na
própria máquina.

#### Scenario: A diretoria do ano seguinte precisa lançar o site, ou voltar atrás

- **WHEN** uma pessoa sem formação em tecnologia lê o guia do projeto
- **THEN** encontra onde a variável se configura em produção e nas prévias, e o valor de cada uma
- **AND** encontra que, depois de mudar a variável, é preciso implantar de novo para a mudança
  valer

### Requirement: A liga revisa o site num endereço de homologação fechado e fora dos buscadores

Enquanto a produção mostra a página em construção, o site publicado SHALL estar num endereço de
homologação da hospedagem, alcançável só por quem tem o link compartilhável ou login na hospedagem.
O endereço SHALL servir a mesma versão da versão principal da qual foi atualizado, e cada página
SHALL responder dizendo ao buscador que não a indexe.

#### Scenario: Cada página da homologação

- **WHEN** alguém autorizado pede, no endereço de homologação, cada uma das seis páginas da lista
  única: a raiz, o Processo seletivo, o Sobre, Projetos, a Equipe e Contato
- **THEN** cada uma responde 200, sem redirecionamento, servindo a própria página, e não a página em
  construção
- **AND** cada resposta traz o cabeçalho que diz ao buscador para não indexar a página

#### Scenario: Sem o link e sem login

- **WHEN** alguém sem o link compartilhável e sem login na hospedagem pede a raiz do endereço de
  homologação
- **THEN** não recebe a página: a hospedagem responde pedindo autenticação, sem o conteúdo do site

#### Scenario: A produção não muda durante a homologação

- **WHEN** alguém pede a produção enquanto a liga revisa a homologação
- **THEN** a raiz mostra a página em construção, e as outras páginas levam a ela

#### Scenario: O que a liga vê é o que está na versão principal

- **WHEN** a homologação é conferida
- **THEN** o commit que ela serve, lido só por consulta de leitura ao registro de implantações que a
  hospedagem publica no repositório, não difere em nenhum arquivo da versão principal da qual foi
  atualizada
- **AND** se o registro não mostra implantação desse commit, a conferência fica não concluída, com
  o motivo

### Requirement: Quem mantém sabe atualizar a homologação

O guia do projeto SHALL explicar, sem exigir leitura de código, como a homologação é atualizada a
partir da versão principal, como se gera o link compartilhável que a liga usa e que existe um link
por conta. Que gerar outro link revoga o anterior SHALL aparecer como informação recebida e não
conferida, com o que fazer se for assim.

#### Scenario: A diretoria do ano seguinte abre uma homologação

- **WHEN** uma pessoa sem formação em tecnologia lê o guia do projeto
- **THEN** encontra como trazer a versão principal para o ramo de homologação, sem apagar o que já
  estava nele
- **AND** encontra como gerar o link compartilhável e que existe um link por conta
- **AND** encontra que não foi conferido se gerar um novo invalida o anterior, e que, se invalidar,
  quem já recebeu o link antigo precisa do novo

### Requirement: O link compartilhável da homologação é tratado como segredo

O guia do projeto SHALL tratar o link compartilhável como segredo: dizer que quem o tem vê o site
antes do lançamento sem login, que ele vai à liga por mensagem direta, fora do repositório, e o que
fazer se ele vazar.

#### Scenario: O link compartilhável é tratado como segredo

- **WHEN** quem mantém vai mandar o link compartilhável à liga
- **THEN** o guia diz que o link dá acesso ao site antes do lançamento sem login, e que ele vai por
  mensagem direta, nunca num arquivo do repositório, num commit, num pedido de incorporação ou no
  relatório de uma change
- **AND** o guia diz o que fazer se ele vazar, e declara que o modo de desligá-lo não foi conferido

### Requirement: As páginas da R2 ficam fora do ar até o lançamento da R2

O portal SHALL ter um interruptor próprio da R2 que liga somente com o texto exato `true`. Com a R2 desligada, as páginas de
Notícias e de Eventos NÃO SHALL aparecer no menu, no rodapé, no mapa do site nem por endereço direto, nos dois modos do
`SITE_PUBLICADO`, e as seis páginas da R1 SHALL ficar idênticas às de antes da primeira página da R2. O
`SITE_PUBLICADO` SHALL continuar vencendo: com o site não publicado, a R2 ligada não mostra nada.

#### Scenario: Valores parecidos não ligam a R2

- **WHEN** o portal responde com o interruptor da R2 ausente, vazio, `TRUE`, `1`, `sim`, `false` ou ` true` (com espaço)
- **THEN** a R2 está desligada

#### Scenario: O endereço direto com o site publicado e a R2 desligada

- **WHEN** alguém pede `/noticias`, `/eventos`, um endereço abaixo deles, como `/eventos/qualquer`, ou um arquivo deles, como
  `/noticias.html`, sem seguir redirecionamento, com o site publicado e a R2 desligada
- **THEN** recebe a mesma resposta de `/endereco-que-nao-existe`: status 404, sem redirecionamento, com a página de não
  encontrada
- **AND** o banco não é consultado

#### Scenario: O endereço direto com o site não publicado

- **WHEN** alguém pede `/noticias` ou `/eventos` sem seguir redirecionamento, com o site não publicado, com a R2 ligada ou
  desligada
- **THEN** recebe 307 para `/`, como qualquer outro endereço

#### Scenario: A R1 fica idêntica, nos dois modos

- **WHEN** os testes de ponta a ponta rodam com a R2 desligada, uma vez com o site publicado e outra com o site não
  publicado
- **THEN** o status e o destino da primeira resposta de cada uma das seis páginas são os de antes da primeira página da R2
- **AND** o menu, o rodapé, o botão de destaque e o hero mostram os mesmos links de antes, e nenhum leva a `/noticias` nem a
  `/eventos`
- **AND** o mapa do site e o arquivo de robôs são os de antes, sem `/noticias` e sem `/eventos`
- **AND** o que o leitor de tela recebe em cada uma das seis páginas é igual ao retrato gravado antes da primeira página da
  R2
- **AND** a saída imprime quantas páginas comparou, que é 6

#### Scenario: A trava some do código

- **WHEN** a trava da R2 é removida e os testes da R2 desligada rodam
- **THEN** ficam vermelhos, nomeando `/noticias` ou `/eventos` no menu, no rodapé ou no mapa do site
- **AND** com a trava de volta, ficam verdes

#### Scenario: A R2 ligada com o site publicado

- **WHEN** alguém abre uma página da lista com o site publicado e a R2 ligada
- **THEN** o menu mostra "Notícias" e "Eventos", nessa ordem, logo depois de "Sobre", e a coluna "Portal" do rodapé mostra
  "Início", "Sobre", "Notícias" e "Eventos", nessa ordem
- **AND** o mapa do site traz `/noticias` e `/eventos`, e os contadores das verificações da lista sobem para 8

#### Scenario: Uma compilação, os dois estados da R2

- **WHEN** a mesma versão compilada é iniciada uma vez com a R2 ligada e outra sem o interruptor, as duas com o site
  publicado
- **THEN** na primeira, `/noticias` e `/eventos` respondem 200 com a página; na segunda, 404

#### Scenario: A homologação da R1

- **WHEN** a homologação é atualizada a partir da versão principal antes do lançamento da R2
- **THEN** `/noticias` e `/eventos` respondem 404 nela, e nenhuma página dela cita os dois endereços

### Requirement: Cada página da R2 tem uma segunda trava

Cada página da R2 SHALL também se recusar a responder por conta própria com a R2 desligada, como segunda trava.

#### Scenario: A segunda trava

- **WHEN** a página de Notícias ou a de Eventos é chamada com a R2 desligada sem passar pela primeira trava
- **THEN** ela responde como página não encontrada, e o banco não é consultado

### Requirement: O painel fica fora do ar até ser ligado

O portal SHALL ter um interruptor próprio do painel, que liga somente com o texto exato `true`, e só com o site publicado. Desligado, nenhum
endereço do painel SHALL responder e nenhuma ação dele SHALL funcionar, em qualquer endereço do site. Ligado ou não, o painel NÃO SHALL
aparecer no menu, no rodapé, no mapa do site nem no arquivo de robôs. Com o painel fora do ar, `painel.liacup.com.br` SHALL levar ao site, sem
dizer que ali existe um painel.

#### Scenario: Valores parecidos não ligam o painel

- **WHEN** o portal responde com o interruptor do painel ausente, vazio, `TRUE`, `1`, `sim`, `false` ou ` true` (com espaço)
- **THEN** o painel está desligado

#### Scenario: O endereço direto com o site publicado e o painel desligado

- **WHEN** alguém pede `/painel`, `/painel/entrar`, `/painel/recuperar-senha`, `/painel/nova-senha`, um endereço abaixo deles, um arquivo
  deles, como `/painel.html`, ou o mesmo endereço em forma codificada, no endereço do site, sem seguir redirecionamento
- **THEN** recebe o mesmo status 404 e a mesma página de não encontrada de `/endereco-que-nao-existe`
- **AND** só são diferentes os dois cabeçalhos que dizem que a página foi trocada, `x-middleware-rewrite` e `x-nextjs-rewritten-path`, como
  em `/noticias` com a R2 desligada, e eles não citam o painel

#### Scenario: O endereço curto no endereço do site

- **WHEN** alguém pede `/entrar`, `/recuperar-senha` ou `/nova-senha` no endereço do site, com o painel ligado ou desligado
- **THEN** a resposta é a de `/endereco-que-nao-existe`, inclusive nos cabeçalhos, com o site publicado ou não

#### Scenario: O endereço direto com o site não publicado

- **WHEN** alguém pede `/painel`, `/painel/entrar`, `/painel/recuperar-senha` ou `/painel/nova-senha` no endereço do site, com o site não
  publicado, com o painel ligado ou desligado
- **THEN** recebe 307 para `/`, como qualquer outro endereço

#### Scenario: O endereço do painel com o painel fora do ar

- **WHEN** alguém abre qualquer endereço de página em `painel.liacup.com.br`, inclusive `/entrar`, `/painel/entrar` e `/robots.txt`, com o painel
  desligado ou com o site não publicado, sem seguir redirecionamento
- **THEN** recebe um desvio temporário para a raiz do site, sempre a mesma, seja qual for o endereço pedido
- **AND** a resposta proíbe a guarda, e nada nela cita o painel: nem o corpo, nem um cabeçalho, nem o endereço de destino

#### Scenario: O endereço com barra no fim, com o painel fora do ar

- **WHEN** alguém pede `/entrar/` ou `/painel/` em `painel.liacup.com.br`, com o painel fora do ar, sem seguir redirecionamento
- **THEN** recebe primeiro o desvio para o mesmo endereço sem a barra, o mesmo que qualquer endereço com barra no fim recebe
- **AND** o endereço sem a barra responde com o desvio temporário para a raiz do site, e nada nesse segundo desvio cita o painel

#### Scenario: Um envio ao endereço do painel fora do ar

- **WHEN** alguém envia um formulário a `painel.liacup.com.br` com o painel fora do ar
- **THEN** recebe status 404, sem desvio, e o que foi digitado não vai a outro endereço

#### Scenario: Uma ação chamada com o painel desligado

- **WHEN** alguém manda direto o pedido de cada ação do painel, em `/`, em `/sobre`, em `/entrar` e em `/painel/entrar`, com o painel desligado
  ou com o site não publicado
- **THEN** nenhuma acontece, o serviço de contas não é consultado, nenhum e-mail é enviado e nenhum cookie é criado
- **AND** a saída diz quantas ações, endereços e servidores conferiu

#### Scenario: O visitante não vê diferença

- **WHEN** os testes comparam as páginas públicas com o retrato de antes, com o painel desligado
- **THEN** elas são iguais, e nenhuma cita `/painel`

#### Scenario: A homologação da R1

- **WHEN** a homologação é atualizada antes de a primeira conta existir em produção
- **THEN** `/painel` e `/painel/entrar` respondem 404 nela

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

### Requirement: Só a prévia junta o site e o painel

Na prévia da hospedagem, que não tem subdomínio, o site e o painel SHALL responder no mesmo endereço, pelos mesmos interruptores, com as telas do
painel em `/painel` e abaixo dele. Em qualquer outro caso, inclusive quando não se sabe em que ambiente o portal está, a separação SHALL valer. Em
produção, ela NÃO SHALL depender de nenhuma configuração do projeto.

#### Scenario: A prévia

- **WHEN** alguém abre `/sobre` e `/painel/entrar` no endereço de uma prévia, com o site publicado e o painel ligado
- **THEN** as duas páginas respondem

#### Scenario: Os links do painel na prévia

- **WHEN** uma pessoa entra, usa os links das telas e sai, numa prévia
- **THEN** todo endereço do painel por onde ela passa começa por `/painel`, e nenhum é uma página não encontrada
- **AND** `/` continua a ser a página inicial do site, e `/entrar` não existe

#### Scenario: O ambiente não foi informado

- **WHEN** o portal roda sem saber em que ambiente está, ou com um valor desconhecido
- **THEN** o endereço do site não mostra o painel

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
