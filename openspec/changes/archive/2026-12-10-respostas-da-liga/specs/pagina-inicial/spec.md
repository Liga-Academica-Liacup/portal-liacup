# Spec Delta

## MODIFIED Requirements

### Requirement: A inicial mostra os números da liga logo abaixo do hero

Com o site publicado, a raiz SHALL mostrar, logo abaixo do hero e no mesmo fundo dele, os quatro
números aprovados, cada um num cartão com o seu rótulo, sem título de seção, sem nenhum texto
inventado e sem nenhum número sobre os ligantes. Os cartões SHALL ter a mesma composição de antes;
só o valor e o rótulo de dois deles mudam.

#### Scenario: Os quatro números

- **WHEN** alguém abre a raiz com o site publicado, em qualquer largura
- **THEN** logo depois do hero vê, nesta ordem, "4" com "frentes de trabalho", "100%" com "eventos
  gratuitos", "4" com "ações realizadas" e "2026" com "ano de fundação"
- **AND** o leitor de tela anuncia uma lista de quatro itens, cada um com o número e o rótulo juntos

#### Scenario: Nada sobre os ligantes

- **WHEN** alguém lê a raiz inteira com o site publicado, em qualquer largura
- **THEN** não aparecem "membros ativos" nem "cursos representados"
- **AND** nenhum cartão dos números fala da quantidade de ligantes ou de cursos

#### Scenario: A disposição no celular e no desktop

- **WHEN** a página é aberta em 390 px
- **THEN** os quatro cartões ficam em duas colunas de dois, como no gabarito
- **AND** em 1280 px os quatro ficam numa linha só
- **AND** em nenhuma das sete larguras há rolagem horizontal

#### Scenario: Só os dois cartões mudam

- **WHEN** a inicial publicada é capturada em 390 e 1280 px e comparada, bloco a bloco, com a
  captura dela guardada no registro arquivado da entrega anterior da inicial
- **THEN** as únicas diferenças de conteúdo ou de composição estão no valor e no rótulo dos dois
  primeiros cartões dos números
- **AND** se a altura dos cartões mudar, o deslocamento vertical do que vem abaixo é medido e
  registrado, e nenhum bloco abaixo muda por dentro

### Requirement: Os números moram num lugar só, separado da composição

Os quatro números e os rótulos SHALL ficar num lugar só de dados, separado da composição da página,
para que a diretoria os revise na passagem de gestão sem mexer na composição e para que o painel da
R3 possa assumir esse lugar. Um valor SHALL poder ser escrito como número ou como porcentagem.

#### Scenario: Trocar um número

- **WHEN** quem mantém troca o "4" das ações realizadas por outro número no lugar dos dados
- **THEN** a inicial mostra o número novo, e nenhuma linha da composição mudou

#### Scenario: Um valor em porcentagem

- **WHEN** o lugar dos dados tem "100%" como valor de um cartão
- **THEN** a inicial mostra "100%" inteiro, com o sinal, no mesmo cartão e com a mesma letra dos
  outros números
- **AND** o teste que compara a inicial com o documento lê "100%" do documento, com o sinal

#### Scenario: O lugar dos dados é conferido

- **WHEN** o lugar dos dados tem um número vazio, um rótulo vazio ou uma quantidade de números
  diferente de quatro
- **THEN** a verificação de unidade fica vermelha, nomeando o item
- **AND** a saída imprime quantos números conferiu
