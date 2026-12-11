# Spec Delta

## MODIFIED Requirements

### Requirement: A página mostra o estado de inscrições fechadas

Com o site publicado, `/processo-seletivo` SHALL mostrar, na ordem do protótipo aprovado, a faixa
do topo, a coluna das etapas, o quadro de quem pode se inscrever e as perguntas frequentes. Fora
de edital, a faixa do topo SHALL anunciar que as inscrições estão fechadas e convidar a acompanhar a
liga no Instagram, sem botão de inscrição, sem link de edital e sem data ou previsão do próximo
processo seletivo. A etapa da análise do produto SHALL dizer o que é o produto, com o texto da liga.

#### Scenario: A faixa do topo

- **WHEN** alguém abre `/processo-seletivo` com o site publicado, em qualquer largura
- **THEN** vê, nesta ordem, o selo "Inscrições fechadas", o título principal "Processo seletivo",
  sem semestre, a apresentação da liga sobre o processo seletivo e o aviso de inscrições fechadas
- **AND** o aviso é, palavra por palavra, o do documento de conteúdo (seção 5.1): "As inscrições
  estão fechadas. Acompanhe a Liga no Instagram @liacup.unb para saber quando abre o próximo
  processo seletivo."
- **AND** o aviso tem um link para `https://www.instagram.com/liacup.unb/`, que abre em nova aba
  sem dar à página aberta acesso à página de origem nem o endereço de origem, e cujo nome acessível
  diz o destino e contém o texto visível do link
- **AND** não aparecem "Fazer inscrição" nem "Baixar o edital"

#### Scenario: Sem previsão do próximo processo seletivo

- **WHEN** alguém lê a página inteira, com todas as perguntas abertas
- **THEN** não aparece "Começo do semestre", nem nenhuma data ou previsão de quando abre o próximo
  processo seletivo (os semestres citados na apresentação, nos requisitos e nas respostas não são
  previsão e continuam)
- **AND** o único convite sobre o próximo processo é o aviso da seção 5.1

#### Scenario: As etapas

- **WHEN** alguém lê a coluna das etapas
- **THEN** vê as cinco etapas da seção 5.5 do documento de conteúdo, na ordem dele: "Inscrição por
  formulário", "Análise do produto", "Entrevista online via Meet", "Resultado" e "Integração"
- **AND** cada etapa mostra o nome e, separado dele, num parágrafo só, o resto da linha do documento
  ("Etapa eliminatória.", "Etapa eliminatória. Produto é a produção subjetiva e individual de um
  material que nós solicitamos durante a etapa de inscrição.", "Etapa classificatória, para os
  convocados.", "Divulgação no Instagram da Liga." e "Encontro de boas-vindas."), palavra por
  palavra
- **AND** nenhuma data aparece na coluna

#### Scenario: Quem pode se inscrever

- **WHEN** alguém lê o quadro de quem pode se inscrever
- **THEN** vê uma lista de quatro itens, e nenhum parágrafo no quadro, nem antes da lista nem
  depois dela
- **AND** os quatro itens são, na ordem e palavra por palavra, os da subseção "Texto da página" da
  seção 5.3 do documento de conteúdo, que vale também para a 5.4: "Estar matriculado em curso de
  graduação da UnB, a partir do 2º semestre.", "Disponibilidade média de 10 horas semanais para as
  atividades da Liga.", "Faltas não justificadas acima de 50% levam ao desligamento da Liga." e
  "Afinidade e interesse pela temática dos cuidados paliativos."
- **AND** não aparece o texto do edital que fica abaixo da subseção, como fonte

#### Scenario: Títulos e sobretítulos das seções

- **WHEN** alguém lê os títulos das três seções abaixo da faixa
- **THEN** vê "Como funciona", com o sobretítulo "Etapas"; "Quem pode se inscrever", com o
  sobretítulo "Requisitos"; e "Perguntas que sempre chegam", com o sobretítulo "FAQ"
- **AND** não aparece o sobretítulo "Cronograma"

#### Scenario: A ordem dos blocos no celular e no desktop

- **WHEN** a página é aberta em 390 px e em 1280 px
- **THEN** os blocos seguem a ordem do protótipo: a faixa do topo, depois as etapas e o quadro de
  quem pode se inscrever (um abaixo do outro no celular, lado a lado no desktop) e, por último, as
  perguntas frequentes
- **AND** há um único título principal, "Processo seletivo"
