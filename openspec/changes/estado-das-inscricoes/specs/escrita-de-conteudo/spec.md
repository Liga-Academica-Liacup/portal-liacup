## ADDED Requirements

### Requirement: Repetir uma ação mostra o aviso outra vez

Nas listas de notícias e de eventos do painel, cada mudança de situação pedida SHALL mostrar o próprio aviso, também quando ele é igual ao da vez anterior, sem a pessoa precisar recarregar.

#### Scenario: Restaurar duas vezes sem dar certo

- **WHEN** a pessoa pede para restaurar um item pela lista, o pedido não dá certo, e ela pede de novo, com o mesmo resultado
- **THEN** o segundo aviso aparece, e a lista mostra como os itens estão agora
