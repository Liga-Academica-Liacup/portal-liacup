## ADDED Requirements

### Requirement: As páginas da R2 ficam fora do ar até o lançamento da R2

O portal SHALL ter um interruptor próprio da R2 que liga somente com o texto exato `true`. Com a R2 desligada, a página
de Notícias NÃO SHALL aparecer no menu, no rodapé, no mapa do site nem por endereço direto, nos dois modos do
`SITE_PUBLICADO`, e as seis páginas da R1 SHALL ficar idênticas às de antes desta change. O `SITE_PUBLICADO` SHALL
continuar vencendo: com o site não publicado, a R2 ligada não mostra nada.

#### Scenario: Valores parecidos não ligam a R2

- **WHEN** o portal responde com o interruptor da R2 ausente, vazio, `TRUE`, `1`, `sim`, `false` ou ` true` (com espaço)
- **THEN** a R2 está desligada

#### Scenario: O endereço direto com o site publicado e a R2 desligada

- **WHEN** alguém pede `/noticias`, `/noticias/qualquer` ou `/noticias.html`, sem seguir redirecionamento, com o site
  publicado e a R2 desligada
- **THEN** recebe a mesma resposta de `/endereco-que-nao-existe`: status 404, sem redirecionamento, com a página de não
  encontrada
- **AND** o banco não é consultado

#### Scenario: O endereço direto com o site não publicado

- **WHEN** alguém pede `/noticias` sem seguir redirecionamento, com o site não publicado, com a R2 ligada ou desligada
- **THEN** recebe 307 para `/`, como qualquer outro endereço

#### Scenario: A R1 fica idêntica, nos dois modos

- **WHEN** os testes de ponta a ponta rodam com a R2 desligada, uma vez com o site publicado e outra com o site não
  publicado
- **THEN** o status e o destino da primeira resposta de cada uma das seis páginas são os de antes desta change
- **AND** o menu, o rodapé, o botão de destaque e o hero mostram os mesmos links de antes, e nenhum leva a `/noticias`
- **AND** o mapa do site e o arquivo de robôs são os de antes, sem `/noticias`
- **AND** o que o leitor de tela recebe em cada uma das seis páginas é igual ao retrato gravado antes desta change
- **AND** a saída imprime quantas páginas comparou, que é 6

#### Scenario: A trava some do código

- **WHEN** a trava da R2 é removida e os testes da R2 desligada rodam
- **THEN** ficam vermelhos, nomeando `/noticias` no menu, no rodapé ou no mapa do site
- **AND** com a trava de volta, ficam verdes

#### Scenario: A R2 ligada com o site publicado

- **WHEN** alguém abre uma página da lista com o site publicado e a R2 ligada
- **THEN** o menu mostra "Notícias" logo depois de "Sobre", e a coluna "Portal" do rodapé mostra "Início", "Sobre" e
  "Notícias", nessa ordem
- **AND** o mapa do site traz `/noticias`, e os contadores das verificações da lista sobem para 7

#### Scenario: Uma compilação, os dois estados da R2

- **WHEN** a mesma versão compilada é iniciada uma vez com a R2 ligada e outra sem o interruptor, as duas com o site
  publicado
- **THEN** na primeira, `/noticias` responde 200 com a página; na segunda, 404

#### Scenario: A homologação da R1

- **WHEN** a homologação é atualizada a partir da versão principal antes do lançamento da R2
- **THEN** `/noticias` responde 404 nela, e nenhuma página dela cita `/noticias`
