# Delta · publicacao-do-site

## ADDED Requirements

### Requirement: No endereço do painel, os endereços das telas não repetem a palavra painel

Em `painel.liacup.com.br`, com o painel no ar, o início SHALL ficar em `/`, a entrada em `/entrar`, o pedido do link em `/recuperar-senha` e a
troca da senha em `/nova-senha`. Todo link e todo desvio do painel SHALL levar direto ao endereço do lugar por onde a pessoa chegou: sem prefixo
no endereço do painel, e com `/painel` na prévia. Um endereço começado por `/painel`, no endereço do painel, SHALL responder como um que não
existe.

#### Scenario: As telas nos endereços curtos

- **WHEN** alguém pede `/entrar`, `/recuperar-senha` e `/nova-senha` no endereço do painel, com ele no ar
- **THEN** cada uma responde com a sua tela, e o endereço continua como foi pedido

#### Scenario: O início do painel

- **WHEN** uma pessoa com sessão abre `/` no endereço do painel
- **THEN** vê a página do painel, sem passar por outro endereço
- **AND** sem sessão, é levada a `/entrar`

#### Scenario: O caminho inteiro

- **WHEN** uma pessoa entra, sai, pede o link, troca a senha e usa cada link das telas, com e sem JavaScript, no endereço do painel
- **THEN** nenhum link, desvio ou envio passa por um endereço começado por `/painel`
- **AND** depois de entrar e de trocar a senha, a página mostrada é a do painel, e não a página inicial do site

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

## MODIFIED Requirements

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

#### Scenario: O site pedido no endereço do painel

- **WHEN** alguém pede uma página da lista única, `/vitrine`, `/em-construcao` ou um endereço que não existe no endereço do painel, com ele no ar
- **THEN** recebe status 404, com a página de não encontrada sem o cabeçalho, o menu nem o rodapé do site
- **AND** o link dela leva ao começo do painel

#### Scenario: A raiz do endereço do painel

- **WHEN** alguém pede `/` no endereço do painel, com ele no ar
- **THEN** quem responde é o início do painel, e nunca a página inicial do site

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
