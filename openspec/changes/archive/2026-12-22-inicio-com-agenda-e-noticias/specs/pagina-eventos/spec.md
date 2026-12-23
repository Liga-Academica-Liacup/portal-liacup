# pagina-eventos

## ADDED Requirements

### Requirement: No celular, as abas de Eventos dividem a largura por igual

Até 480 px de largura, as abas "Próximos" e "Anteriores" SHALL ocupar juntas toda a largura do controle, cada uma com metade.
Acima de 480 px, SHALL ficar como antes.

#### Scenario: Em 390 px

- **WHEN** alguém abre `/eventos` em 360, 390, 430 ou 480 px
- **THEN** as duas abas têm a mesma largura, sem vão à direita, e cada uma mede pelo menos 44 × 44 px

#### Scenario: Acima de 480 px

- **WHEN** alguém abre `/eventos` em 768, 1024 ou 1280 px
- **THEN** as abas têm a mesma largura e a mesma posição de antes desta entrega

### Requirement: O cartão de evento com inscrição mostra o ícone de link externo

Em "Próximos", o cartão de um evento com link de inscrição SHALL mostrar, junto do título, o mesmo ícone de link externo dos
cartões de notícia. O ícone SHALL ser decorativo e NÃO SHALL mudar o nome acessível do link. Cartão sem link NÃO SHALL mostrar
o ícone.

#### Scenario: Um próximo evento com inscrição

- **WHEN** alguém vê, em "Próximos", o cartão de um evento com link de inscrição, sem passar o mouse
- **THEN** o ícone de link externo está ao lado do título
- **AND** o leitor de tela anuncia só o título e que o link abre em nova aba

#### Scenario: Um evento sem link

- **WHEN** o evento não tem link de inscrição, ou está em "Anteriores"
- **THEN** o cartão não mostra o ícone
