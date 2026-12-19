# Spec delta · pagina-inicial

## MODIFIED Requirements

### Requirement: O botão, o selo e o link da faixa se destacam do cartão

O botão da faixa SHALL ter fundo diferente do fundo do cartão. O texto do botão, do selo "Inscrições
fechadas" e do link do aviso SHALL medir pelo menos 4,5:1 contra a superfície em que está, e a borda
do botão e o contorno de foco SHALL medir pelo menos 3:1 contra o cartão, em cada estado, no pior
ponto, inclusive sobre o círculo decorativo. O contorno de foco do link do aviso NÃO SHALL cruzar letra
nenhuma, nem a do próprio link nem a das linhas vizinhas.

#### Scenario: O botão em cada estado

- **WHEN** o botão da faixa é medido em repouso, hover, pressionado e foco, nas sete larguras
- **THEN** o texto dele atinge pelo menos 4,5:1 contra o fundo do próprio botão
- **AND** o fundo do botão atinge pelo menos 3:1 contra o cartão e contra o círculo decorativo, no
  ponto em que a diferença é menor
- **AND** o fundo do botão em repouso não é a cor do cartão

#### Scenario: O foco visível sobre o cartão

- **WHEN** o botão ou o link do aviso recebe foco pelo teclado
- **THEN** o contorno de foco atinge pelo menos 3:1 contra o cartão e contra o círculo decorativo

#### Scenario: O anel de foco da faixa é o creme do fundo da página

- **WHEN** alguém percorre a faixa com Tab e o link do aviso e o botão recebem foco, um de cada vez
- **THEN** cada um mostra o contorno de foco na cor creme do fundo da página, `--color-bg`
  `#f5ead8`, e não na cor do contorno de foco do resto do site, `--color-accent-700` `#683f74`
- **AND** o contorno mede 4,84:1 contra o cartão `#82558f`, e o registro nomeia as duas cores e a
  superfície

#### Scenario: O anel do link do aviso não cruza o texto

- **WHEN** o link do aviso recebe foco pelo teclado, em cada uma das sete larguras
- **THEN** nenhum pixel do contorno de foco cai sobre pixel de letra do aviso
- **AND** o link continua com alvo de pelo menos 44 × 44 px, e o texto em volta não se move
- **AND** a saída imprime quantos pixels do contorno e quantos de letra comparou, os dois maiores que
  zero

#### Scenario: O selo e o link do aviso

- **WHEN** o selo e o link do aviso são medidos, o link em repouso, hover e pressionado
- **THEN** o texto do selo atinge pelo menos 4,5:1 contra o fundo do selo
- **AND** o texto do link atinge pelo menos 4,5:1 contra o que estiver atrás dele, cartão, círculo
  ou fundo do estado
- **AND** o registro de cada medida nomeia as duas cores e a superfície
