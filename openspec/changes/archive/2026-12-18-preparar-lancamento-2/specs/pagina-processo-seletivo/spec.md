# Spec delta · pagina-processo-seletivo

## ADDED Requirements

### Requirement: O foco do link do Instagram na faixa do topo é visível e não cruza o texto

O link do Instagram no aviso da faixa do topo SHALL mostrar, ao receber foco pelo teclado, um contorno
com pelo menos 3:1 de contraste contra a faixa, inclusive sobre o círculo decorativo, sem cruzar letra
nenhuma do aviso, e SHALL manter alvo de pelo menos 44 × 44 px.

#### Scenario: O anel não cruza o texto

- **WHEN** o link do aviso recebe foco pelo teclado, em cada uma das sete larguras
- **THEN** nenhum pixel do contorno de foco cai sobre pixel de letra, nem do próprio link nem das linhas
  vizinhas
- **AND** o texto em volta não se move quando o link recebe ou perde o foco
- **AND** a saída imprime quantos pixels do contorno e quantos de letra comparou, os dois maiores que
  zero

#### Scenario: O contraste do anel

- **WHEN** o contorno de foco do link é medido contra o fundo da faixa e contra o círculo decorativo
- **THEN** atinge pelo menos 3:1 nos dois, na cor creme do fundo da página
- **AND** o registro nomeia as duas cores e a superfície de cada medida

#### Scenario: O alvo do link

- **WHEN** os testes medem o link do aviso nas sete larguras
- **THEN** ele tem pelo menos 44 × 44 px
