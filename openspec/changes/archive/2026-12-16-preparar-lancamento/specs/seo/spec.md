# Spec Delta

## ADDED Requirements

### Requirement: O mapa do site sai da lista única

Com o site publicado, `/sitemap.xml` SHALL listar exatamente as páginas da lista única, cada uma pelo
endereço absoluto que é também o canônico dela, sem nenhum endereço a mais.

#### Scenario: O mapa com o site publicado

- **WHEN** alguém pede `/sitemap.xml` com o site publicado
- **THEN** recebe 200, um mapa do site válido, com um endereço por página da lista, igual ao canônico
  da página
- **AND** a saída do teste imprime quantos endereços conferiu, igual ao número de páginas da lista

#### Scenario: Uma página sai da lista

- **WHEN** uma entrada é tirada da lista, e nenhum teste é alterado
- **THEN** o endereço dela some do mapa, e o contador cai em um

#### Scenario: O que fica fora do mapa

- **WHEN** alguém lê o mapa com o site publicado
- **THEN** não aparecem `/em-construcao`, `/vitrine` nem nenhum endereço fora da lista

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

As prévias e a homologação SHALL responder dizendo ao buscador que não indexe, e a produção SHALL
responder sem essa marca. A conferência SHALL ficar vermelha diante de um endereço de prévia sem a
marca.

#### Scenario: Endereço de prévia marcado pela hospedagem

- **WHEN** a prévia da branch é conferida antes do Portão 2, em cada página da lista
- **THEN** cada resposta traz o cabeçalho que diz ao buscador para não indexar
- **AND** a raiz da produção, pedida na mesma conferência, responde sem esse cabeçalho

#### Scenario: A conferência diante de um endereço sem a marca

- **WHEN** a mesma conferência da prévia é apontada para a raiz da produção, que não tem a marca
- **THEN** fica vermelha, nomeando o endereço que respondeu sem ela
