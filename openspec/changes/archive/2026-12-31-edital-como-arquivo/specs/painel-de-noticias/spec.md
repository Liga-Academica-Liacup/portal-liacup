# Delta · painel-de-noticias

## MODIFIED Requirements

### Requirement: As telas do painel com sessão têm a mesma moldura e um menu só com o que existe

Toda tela do painel que exige sessão SHALL ter a mesma moldura, com o menu, o e-mail da conta, "Voltar ao site" e "Sair". O menu SHALL mostrar
só as telas que existem e SHALL dizer em qual a pessoa está, sem depender só da cor. No celular, ele SHALL abrir e fechar por um botão, e SHALL
funcionar sem JavaScript.

#### Scenario: O menu

- **WHEN** uma pessoa com sessão abre o início, uma tela das notícias, uma dos eventos ou uma do processo seletivo
- **THEN** o menu mostra "Início", "Notícias", "Eventos" e "Processo seletivo", e nenhum outro destino
- **AND** o item da tela aberta está marcado, também para o leitor de tela

#### Scenario: O menu no celular

- **WHEN** a pessoa abre o menu em 390 px, pelo toque ou pelo teclado
- **THEN** encontra os mesmos destinos, a conta, "Voltar ao site" e "Sair", e consegue fechá-lo
- **AND** sem JavaScript, ele também abre, e os destinos funcionam

#### Scenario: As telas de quem ainda não entrou

- **WHEN** alguém sem sessão abre a entrada, o pedido do link ou a troca da senha
- **THEN** a tela é a de antes, sem o menu e sem nada que diga que telas o painel tem
