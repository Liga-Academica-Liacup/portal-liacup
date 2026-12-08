# Spec Delta

## MODIFIED Requirements

### Requirement: A página Sobre mostra os blocos do protótipo, com o texto da liga

Com o site publicado, `/sobre` SHALL mostrar, na ordem do protótipo aprovado, a faixa do topo como
no protótipo, a apresentação e a história da liga ao lado do quadro da foto, o que a liga se propõe a
fazer e os docentes orientadores, com todo texto institucional vindo do documento de conteúdo e
nenhum texto de exemplo do protótipo.

#### Scenario: A faixa do topo

- **WHEN** alguém abre `/sobre` com o site publicado, em qualquer largura
- **THEN** vê, nesta ordem, o sobretítulo "Sobre a LIACUP", o título principal "A borboleta não é
  enfeite" e, abaixo dele, a frase "A metamorfose das borboletas é simbolicamente associada às
  transformações radicais que os seres humanos passam em suas vidas.", palavra por palavra, como o
  documento de conteúdo registra para a faixa do Sobre
- **AND** a apresentação da seção 2.1 não está na faixa

#### Scenario: A faixa é legível

- **WHEN** o contraste do sobretítulo, do título e da frase é medido contra o fundo da faixa, nas
  sete larguras
- **THEN** cada um atinge pelo menos 4,5:1
- **AND** o registro nomeia as duas cores e a superfície de cada medida
- **AND** a borboleta decorativa do canto não fica por cima de nenhum dos três

#### Scenario: A história e o quadro da foto

- **WHEN** alguém lê o bloco "Como a Liga começou", com o sobretítulo "Nossa história"
- **THEN** vê primeiro a apresentação da seção 2.1 e depois a história da seção 2.2 do documento de
  conteúdo, cada uma num parágrafo, palavra por palavra
- **AND** ao lado dos dois parágrafos, no desktop, e abaixo deles, no celular, está o quadro do
  protótipo com uma borboleta da liga grande, em opacidade baixa, sem texto
- **AND** o quadro e a borboleta são decorativos: não são anunciados por leitor de tela e não ficam
  por cima de texto

#### Scenario: O que a Liga se propõe a fazer

- **WHEN** alguém lê o bloco "O que a Liga se propõe a fazer", com o sobretítulo "Objetivos"
- **THEN** vê quatro itens numerados de 01 a 04, nesta ordem: "Objetivo geral", com os dois
  parágrafos da seção 2.3; "Finalidade institucional", com a seção 2.4; "Impacto social", com a
  seção 2.5; e "Protagonismo estudantil", com a seção 2.6
- **AND** cada texto aparece inteiro, sem corte, palavra por palavra
- **AND** o nome de cada item é título de nível 3, abaixo do título do bloco
- **AND** não aparece nenhum dos cinco objetivos do protótipo

#### Scenario: Os docentes orientadores

- **WHEN** alguém lê o bloco "Professores orientadores", com o sobretítulo "Orientação"
- **THEN** vê dois cartões, na ordem da seção 4.1 do documento de conteúdo
- **AND** o primeiro tem o nome "Profa. Dra. Mariana Sodário Cruz", o cargo "Orientadora Geral" e a
  formação da seção 4.1, palavra por palavra
- **AND** o segundo tem o nome "Profa. Dra. Kerolyn Ramos Garcia", o cargo "Orientadora" e a
  formação da seção 4.1, palavra por palavra
- **AND** o nome da segunda docente aparece sempre completo, e nunca como "Kerolyn Ramos" sozinho

#### Scenario: A ordem dos blocos no celular e no desktop

- **WHEN** a página é aberta em 390 px e em 1280 px
- **THEN** os blocos seguem a ordem do protótipo, e há um único título principal, "A borboleta não é
  enfeite"
- **AND** os títulos dos blocos são de nível 2, e nenhum título pula nível

### Requirement: O texto da página Sobre é o do documento de conteúdo, conferido por teste

Todo texto institucional da página SHALL ser, palavra por palavra, o do documento de conteúdo,
inclusive o título e a frase da faixa do topo, e um teste SHALL comparar a página publicada com o
documento, lendo o documento, e não uma cópia do texto. A nota de fonte em itálico entre parênteses
do fim de uma seção, como "(Estatuto, Art. 2º)", SHALL ficar fora da página e fora da comparação.

#### Scenario: A página confere com o documento

- **WHEN** os testes de ponta a ponta rodam com o site publicado
- **THEN** o título e a frase da faixa, a apresentação, a história, os quatro itens do que a liga se
  propõe a fazer e os dois docentes são idênticos aos do documento de conteúdo
- **AND** a saída imprime quantos trechos conferiu e quantos parágrafos leu de cada seção

#### Scenario: A nota de fonte

- **WHEN** a seção 2.4 do documento termina com "(Estatuto, Art. 2º)"
- **THEN** a página mostra a seção sem a nota, e o teste compara sem ela
- **AND** nenhuma nota de fonte aparece na página

#### Scenario: Página e documento divergem

- **WHEN** uma palavra da página difere do documento de conteúdo, inclusive no título ou na frase da
  faixa
- **THEN** o teste fica vermelho, nomeando o trecho, o texto esperado e o recebido
