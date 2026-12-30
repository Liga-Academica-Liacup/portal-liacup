# Delta · pagina-noticias

## MODIFIED Requirements

### Requirement: O cartão mostra a notícia e, quando há link, abre a publicação original em outra aba

Cada cartão SHALL mostrar a categoria, o título, o resumo, a data no formato do protótipo e, se houver, a fonte. Com link
externo, o título SHALL ser um link que abre a publicação original em outra aba, com `rel="noopener noreferrer"`, o ícone de link decorativo e o
nome acessível dizendo que abre em nova aba. Sem link, o título SHALL ser texto, sem ícone. A foto, quando há, SHALL
ficar numa faixa no alto, com descrição e espaço reservado. Sem foto, NÃO SHALL haver área de imagem.

#### Scenario: Uma notícia com link externo

- **WHEN** alguém ativa o título de uma notícia com link externo
- **THEN** a publicação original abre em outra aba
- **AND** o link declara que não passa à página aberta nem acesso à de origem nem o endereço de origem
- **AND** o leitor de tela anuncia o título e que o link abre em nova aba, e não anuncia o ícone

#### Scenario: Uma notícia sem link externo

- **WHEN** alguém lê um cartão de notícia sem link externo
- **THEN** o título é texto, não é link e não tem o ícone

#### Scenario: A data não muda de dia

- **WHEN** uma notícia tem a data 10 de agosto de 2026
- **THEN** o cartão mostra "10 ago 2026", em qualquer fuso do servidor

#### Scenario: A fonte

- **WHEN** a notícia tem fonte
- **THEN** o cartão mostra a data e a fonte separadas por " · "
- **AND** sem fonte, mostra só a data

#### Scenario: Uma notícia com foto

- **WHEN** alguém abre a inicial ou `/noticias` com uma notícia publicada que tem foto
- **THEN** o cartão mostra a foto numa faixa de 180 px de altura no computador e na proporção de 16 por 10 no celular
- **AND** o leitor de tela anuncia a descrição, e o cartão com link continua abrindo a publicação em qualquer ponto, também sobre a foto

#### Scenario: A foto chega depois

- **WHEN** a página aparece antes de a foto terminar de chegar, ou a foto não chega
- **THEN** nada muda de lugar, e o resto do cartão pode ser lido e usado

#### Scenario: Com foto e sem foto na mesma linha

- **WHEN** a lista tem uma notícia com foto ao lado de uma sem foto
- **THEN** a sem foto não mostra faixa, ícone nem espaço no lugar da imagem, e nada rola para o lado

#### Scenario: O peso no celular

- **WHEN** alguém abre `/noticias` no celular com várias notícias com foto
- **THEN** as fotos fora da tela só são pedidas quando a pessoa chega perto delas
- **AND** a página continua com os mínimos de desempenho, acessibilidade e SEO das outras
