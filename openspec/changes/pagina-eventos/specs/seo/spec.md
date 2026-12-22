# seo

## ADDED Requirements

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

## MODIFIED Requirements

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
