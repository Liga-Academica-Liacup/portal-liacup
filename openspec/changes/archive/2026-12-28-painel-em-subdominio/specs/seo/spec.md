# Delta · seo

## ADDED Requirements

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

## MODIFIED Requirements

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
