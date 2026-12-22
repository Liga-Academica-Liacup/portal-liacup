# pagina-noticias

## ADDED Requirements

### Requirement: A troca de categoria dá sinal enquanto a página nova não chega

Com script, enquanto a troca de categoria não termina, a opção escolhida SHALL mostrar que está em espera, de um jeito que
não depende só da cor, e SHALL ser dita ocupada à tecnologia assistiva. A lista que está na tela SHALL continuar visível até
a nova chegar. Sem script, nada SHALL mudar.

#### Scenario: A troca demora

- **WHEN** alguém escolhe outra categoria, com script, e a resposta demora
- **THEN** a opção escolhida é marcada na tela e dita ocupada, sem mudar de tamanho, e a lista de antes continua na tela
- **AND** quando a página nova chega, a marca some, e a opção escolhida é anunciada como a atual

#### Scenario: Sem script

- **WHEN** alguém escolhe uma categoria com o JavaScript desligado
- **THEN** a página da categoria abre como antes desta change
