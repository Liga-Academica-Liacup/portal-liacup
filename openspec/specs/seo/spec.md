# seo Specification

## Purpose
Que quem procura a liga num buscador a encontre: cada página pública declara título e descrição
próprios, com texto da liga, e todos os metadados saem de um lugar só, conferidos a cada alteração.
Nasceu na change `pagina-processo-seletivo` (R1); o robots, o sitemap, os dados estruturados, a
imagem de compartilhamento e a medição num endereço de prévia que a hospedagem marca como não
indexável vieram na `preparar-lancamento`.

## Requirements

### Requirement: Toda página pública declara título e descrição próprios

Cada página da lista única de páginas públicas SHALL declarar, na entrada dela, um título no formato
`<Nome da página> · LIACUP` (a Início, com o nome da liga por extenso) e uma descrição de 70 a 160
caracteres, tirada do documento de conteúdo, salvo a de `/noticias`, provisória até a liga aprovar os
textos (Q4 (a), gestor, 21/12/2026), que entra no documento com a aprovação. Nenhum título e nenhuma
descrição SHALL se repetir entre páginas.

#### Scenario: A lista é conferida

- **WHEN** a verificação de unidade da lista roda
- **THEN** confere, em cada entrada, título e descrição não vazios, o formato do título, a
  descrição entre 70 e 160 caracteres e nenhuma repetição entre páginas
- **AND** a saída imprime quantas entradas conferiu

#### Scenario: Os títulos e as descrições desta entrega

- **WHEN** alguém lê os metadados da Início, do Sobre, de Projetos, da Equipe, de Contato e do
  Processo seletivo
- **THEN** o título da Início é "Liga Acadêmica Multiprofissional de Cuidados Paliativos · LIACUP",
  o do Sobre é "Sobre · LIACUP", o de Projetos é "Projetos · LIACUP", o da Equipe é "Equipe ·
  LIACUP", o de Contato é "Contato · LIACUP" e o do Processo seletivo é "Processo seletivo · LIACUP"
- **AND** a descrição da Início e a do Processo seletivo são a primeira frase, inteira e sem
  mudança, da apresentação da página no documento de conteúdo (seções 2.0 e 5.2)
- **AND** a descrição do Sobre é a primeira frase, inteira e sem mudança, da finalidade
  institucional (seção 2.4)
- **AND** a descrição de Projetos é a frase registrada para ela na seção 3 do documento de
  conteúdo, inteira e sem mudança
- **AND** a descrição da Equipe é a frase registrada para ela na seção 4 do documento de conteúdo,
  inteira e sem mudança
- **AND** a descrição de Contato é a frase registrada para ela na seção 1 do documento de conteúdo,
  inteira e sem mudança

#### Scenario: Título repetido

- **WHEN** duas entradas da lista têm o mesmo título
- **THEN** a verificação fica vermelha, nomeando o título e os dois endereços
- **AND** desfeita a repetição, volta ao verde

#### Scenario: Descrição fora do tamanho

- **WHEN** uma descrição tem menos de 70 ou mais de 160 caracteres
- **THEN** a verificação fica vermelha, nomeando o endereço e o número de caracteres

#### Scenario: A descrição provisória de Notícias

- **WHEN** a verificação de unidade confere de onde sai cada descrição da lista
- **THEN** toda descrição, menos a de `/noticias`, é um trecho do documento de conteúdo, inteiro e
  sem mudança
- **AND** a de `/noticias` é a única exceção, dita pelo nome, e é igual à abertura da página de
  Notícias
- **AND** o título dela é "Notícias · LIACUP", e o tamanho de 70 a 160 caracteres e a não repetição
  valem para ela como para as outras
- **AND** a saída imprime quantas descrições achou no documento de conteúdo e quais são provisórias

#### Scenario: Descrição fora do documento sem decisão

- **WHEN** a descrição de uma página que não é `/noticias` deixa de ser um trecho do documento de
  conteúdo
- **THEN** a verificação fica vermelha, nomeando o endereço e a descrição

### Requirement: Os metadados de cada página saem da lista, por uma função só

O título, a descrição, o endereço canônico e os dados de compartilhamento (Open Graph) de cada
página da lista SHALL ser montados a partir da entrada dela, por uma função só. Nenhuma página SHALL
declarar esses metadados à mão.

#### Scenario: O que a página entrega ao buscador

- **WHEN** alguém pede uma página da lista com o site publicado
- **THEN** o cabeçalho do documento traz o título e a descrição da entrada dela
- **AND** um endereço canônico absoluto, `https://liacup.com.br` seguido do endereço da página
- **AND** título e descrição de compartilhamento iguais aos da página
- **AND** o documento declara o idioma `pt-BR`

#### Scenario: Página nova na lista

- **WHEN** uma change acrescenta uma página à lista, com título e descrição
- **THEN** a página ganha os metadados sem que ninguém os escreva nela

### Requirement: Uma página, um título principal

Toda página da lista SHALL ter exatamente um título principal, e os títulos SHALL descer de nível
sem pular nenhum.

#### Scenario: Os títulos de cada página

- **WHEN** os testes de ponta a ponta percorrem a lista com o site publicado
- **THEN** cada página tem um título de nível 1, e nenhum título pula nível em relação ao anterior
- **AND** a saída imprime quantas páginas conferiu

#### Scenario: Dois títulos principais

- **WHEN** uma página da lista passa a ter dois títulos de nível 1
- **THEN** o teste fica vermelho, nomeando a página e os dois títulos

### Requirement: A nota de SEO é medida e tem mínimo

A medição de desempenho SHALL medir a categoria SEO de cada página da lista, com o site publicado,
contra a versão compilada, e SHALL reprovar abaixo de 95. Uma página que se declara não indexável
SHALL reprovar.

#### Scenario: As páginas da lista

- **WHEN** a medição de desempenho roda com o site publicado
- **THEN** imprime a nota de SEO de cada página da lista, em cada execução
- **AND** reprova se alguma ficar abaixo de 95

#### Scenario: A raiz com o site não publicado

- **WHEN** a medição de desempenho roda com o site não publicado
- **THEN** imprime a nota de SEO da raiz em cada execução, sem reprovar por ela

#### Scenario: A página se declara não indexável

- **WHEN** uma página da lista passa a dizer ao buscador que não deve ser indexada
- **THEN** a nota de SEO dela cai abaixo de 95 e a medição reprova, nomeando a página

### Requirement: A página provisória não muda nos metadados

Enquanto o site não está publicado, a página em construção SHALL entregar o mesmo título, a mesma
descrição e nenhum endereço canônico, dado de compartilhamento ou ícone a mais do que entregava
antes desta change.

#### Scenario: A raiz não publicada

- **WHEN** alguém pede a raiz com o site não publicado
- **THEN** o título é "Portal LIACUP", a descrição é a de antes, e não há endereço canônico nem
  dado de compartilhamento
- **AND** a tela é a mesma de antes, pixel a pixel, em 390 e 1280 px

### Requirement: O mapa do site sai da lista única

Com o site publicado, `/sitemap.xml` SHALL listar exatamente as páginas da lista única que estão no ar, cada uma pelo
endereço absoluto que é também o canônico dela, sem nenhum endereço a mais.

#### Scenario: O mapa com o site publicado

- **WHEN** alguém pede `/sitemap.xml` com o site publicado
- **THEN** recebe 200, um mapa do site válido, com um endereço por página no ar, igual ao canônico da página
- **AND** a saída do teste imprime quantos endereços conferiu, igual ao número de páginas no ar: 6 com a R2 desligada e 8
  com ela ligada

#### Scenario: Uma página sai da lista

- **WHEN** a entrada de uma página no ar é tirada da lista, e nenhum teste é alterado
- **THEN** o endereço dela some do mapa, e o contador cai em um

#### Scenario: O que fica fora do mapa

- **WHEN** alguém lê o mapa com o site publicado
- **THEN** não aparecem `/em-construcao`, `/vitrine`, nenhuma página fora do ar nem nenhum endereço fora da lista

### Requirement: O arquivo de robôs libera o site publicado

Com o site publicado, `/robots.txt` SHALL liberar todo o site a qualquer robô e SHALL indicar o
endereço absoluto do mapa do site.

#### Scenario: O arquivo de robôs com o site publicado

- **WHEN** alguém pede `/robots.txt` com o site publicado
- **THEN** recebe 200, texto, com uma regra para todos os robôs que não bloqueia nenhum endereço da
  lista, e a linha do mapa do site com o endereço absoluto dele

### Requirement: Com o site não publicado, o buscador é mandado embora

Com o site não publicado, `/robots.txt` SHALL bloquear todo o site a qualquer robô e `/sitemap.xml`
SHALL responder como não encontrado, os dois sem redirecionar. Ligado o interruptor, os dois SHALL
passar às respostas do site publicado sem compilar de novo.

#### Scenario: Os dois endereços com o site não publicado

- **WHEN** alguém pede `/robots.txt` e `/sitemap.xml` com o site não publicado, sem seguir
  redirecionamento
- **THEN** `/robots.txt` responde 200 com uma regra para todos os robôs que bloqueia `/`, e
  `/sitemap.xml` responde 404, os dois sem destino de redirecionamento

#### Scenario: O resto da produção não muda

- **WHEN** alguém pede a raiz e `/sobre` com o site não publicado
- **THEN** a raiz mostra a página em construção, e `/sobre` responde 307 para `/`, como antes

#### Scenario: Uma compilação, dois modos

- **WHEN** a mesma versão compilada é iniciada uma vez com o site publicado e outra sem
- **THEN** `/robots.txt` libera o site na primeira e bloqueia na segunda

### Requirement: A inicial descreve a liga em dados estruturados

Com o site publicado, a página inicial SHALL trazer dados estruturados do tipo organização, com o
nome da liga, o endereço do site, o e-mail, o Instagram e o vínculo com a Universidade de Brasília,
cada valor igual ao do documento de conteúdo. A página provisória SHALL continuar sem eles.

#### Scenario: Os dados da inicial

- **WHEN** alguém lê os dados estruturados da inicial com o site publicado
- **THEN** encontra o tipo organização, o nome "Liga Acadêmica Multiprofissional de Cuidados
  Paliativos", a sigla "LIACUP", o endereço `https://liacup.com.br`, o e-mail
  `liacup.unb@gmail.com`, o perfil `https://www.instagram.com/liacup.unb/` e a Universidade de
  Brasília como organização à qual a liga está vinculada
- **AND** o conteúdo é lido como dado, e não como script, e não gera violação da política de
  conteúdo

#### Scenario: Um valor diverge do documento

- **WHEN** um valor dos dados estruturados deixa de ser igual ao do documento de conteúdo
- **THEN** a verificação fica vermelha, nomeando o campo e os dois valores

#### Scenario: A página provisória

- **WHEN** alguém abre a raiz com o site não publicado
- **THEN** a página não traz dados estruturados, como antes desta change

### Requirement: Toda página da lista tem imagem de compartilhamento

Cada página da lista SHALL indicar, nos dados de compartilhamento, uma imagem de 1200 × 630 px
feita só com a logo, a borboleta e as cores da marca, sem foto e sem texto além do da logo. A página
provisória SHALL continuar sem imagem de compartilhamento.

#### Scenario: A imagem de cada página

- **WHEN** alguém lê os dados de compartilhamento de uma página da lista com o site publicado
- **THEN** encontra o endereço absoluto da imagem, a largura 1200, a altura 630 e um texto
  alternativo
- **AND** pedido esse endereço, ele responde 200 como imagem, nessas medidas

#### Scenario: A página provisória continua sem imagem

- **WHEN** alguém abre a raiz com o site não publicado
- **THEN** não há imagem de compartilhamento, como antes desta change

### Requirement: Só a produção é indexável

As prévias e a homologação SHALL responder dizendo ao buscador que não indexe, e a produção, no endereço do site, SHALL
responder sem essa marca. A conferência SHALL ficar vermelha diante de um endereço de prévia sem a
marca.

#### Scenario: Endereço de prévia marcado pela hospedagem

- **WHEN** a prévia da branch é conferida antes do Portão 2, em cada página da lista
- **THEN** cada resposta traz o cabeçalho que diz ao buscador para não indexar
- **AND** a raiz da produção, no endereço do site, pedida na mesma conferência, responde sem esse cabeçalho

#### Scenario: A conferência diante de um endereço sem a marca

- **WHEN** a mesma conferência da prévia é apontada para a raiz da produção, que não tem a marca
- **THEN** fica vermelha, nomeando o endereço que respondeu sem ela

### Requirement: Página da lista quer dizer página no ar

Nesta spec, "página da lista" SHALL querer dizer página no ar: as da R1, sempre; as da R2, só com o interruptor da R2 ligado.
Uma página fora do ar NÃO SHALL aparecer no mapa do site nem ser cobrada nas medições. A conferência do título e da descrição
na entrada da lista SHALL valer para toda entrada, no ar ou não, para que o erro apareça antes do lançamento.

#### Scenario: Com a R2 desligada

- **WHEN** as verificações desta spec percorrem as páginas da lista com o site publicado e a R2 desligada
- **THEN** percorrem as 6 páginas da R1, e nenhuma cobra `/noticias` nem `/eventos`

#### Scenario: Com a R2 ligada

- **WHEN** as verificações desta spec percorrem as páginas da lista com o site publicado e a R2 ligada
- **THEN** percorrem 8 páginas, as 6 da R1, `/noticias` e `/eventos`

#### Scenario: Uma entrada fora do ar com descrição errada

- **WHEN** a entrada de uma página da R2 tem descrição fora do tamanho, com a R2 desligada
- **THEN** a verificação de unidade da lista fica vermelha, nomeando o endereço

### Requirement: O endereço do painel não entra em buscador

No endereço do painel, com ele no ar, toda página SHALL dizer ao buscador que não a indexe, e o arquivo de robôs SHALL deixar lê-las, para
essa ordem ser vista, sem indicar mapa do site. O endereço do painel NÃO SHALL ter mapa do site.

#### Scenario: O arquivo de robôs do painel

- **WHEN** alguém pede `/robots.txt` no endereço do painel, com ele no ar
- **THEN** recebe 200, com uma regra para todos os robôs que não bloqueia nenhum endereço, sem a linha do mapa do site

#### Scenario: O mapa do site no endereço do painel

- **WHEN** alguém pede `/sitemap.xml` no endereço do painel, com ele no ar
- **THEN** recebe status 404

#### Scenario: O arquivo de robôs do site

- **WHEN** alguém pede `/robots.txt` no endereço do site, com o painel ligado ou desligado
- **THEN** a resposta é a de antes, e não cita o painel nem o endereço dele
