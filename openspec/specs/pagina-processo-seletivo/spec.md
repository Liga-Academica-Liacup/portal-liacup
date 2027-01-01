# pagina-processo-seletivo Specification

## Purpose
A página do processo seletivo, a conversão principal do portal: diz quem pode entrar na liga, como
é a seleção e o que perguntam com frequência, com o texto aprovado pela liga, e avisa quando as
inscrições estão fechadas para ninguém chegar numa página vazia. Nasceu na change
`pagina-processo-seletivo` (R1).

## Requirements

### Requirement: A página mostra o estado de inscrições fechadas

Com o site publicado, `/processo-seletivo` SHALL mostrar a faixa do topo, as etapas, o quadro de quem pode se
inscrever e as perguntas frequentes. Sem cronograma publicado, depois do dia do resultado ou com o painel desligado,
a faixa SHALL anunciar que as inscrições estão fechadas e convidar a acompanhar a liga no Instagram, sem botão de
inscrição e sem data ou previsão do próximo processo. Sem edital no site, ela NÃO SHALL ter link de edital.

#### Scenario: A faixa do topo

- **WHEN** alguém abre `/processo-seletivo` com o site publicado e sem cronograma publicado, em qualquer largura
- **THEN** vê, nesta ordem, o selo "Inscrições fechadas", o título principal "Processo seletivo",
  sem semestre, a apresentação da liga sobre o processo seletivo e o aviso de inscrições fechadas
- **AND** o aviso é, palavra por palavra, o do documento de conteúdo (seção 5.1): "As inscrições
  estão fechadas. Acompanhe a Liga no Instagram @liacup.unb para saber quando abre o próximo
  processo seletivo."
- **AND** o aviso tem um link para `https://www.instagram.com/liacup.unb/`, que abre em nova aba
  sem dar à página aberta acesso à página de origem nem o endereço de origem, e cujo nome acessível
  diz o destino e contém o texto visível do link
- **AND** não aparece "Fazer inscrição" e, sem edital no site ou com o painel desligado, não aparece "Baixar o edital"

#### Scenario: Sem previsão do próximo processo seletivo

- **WHEN** alguém lê a página inteira, sem cronograma publicado, com todas as perguntas abertas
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
- **AND** sem datas à vista, nenhuma data aparece na coluna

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

- **WHEN** alguém lê os títulos das três seções abaixo da faixa, sem datas à vista
- **THEN** vê "Como funciona", com o sobretítulo "Etapas"; "Quem pode se inscrever", com o
  sobretítulo "Requisitos"; e "Perguntas que sempre chegam", com o sobretítulo "FAQ"
- **AND** não aparece o sobretítulo "Cronograma"; com datas à vista, ele toma o lugar de "Etapas", e os títulos não mudam

#### Scenario: A ordem dos blocos no celular e no desktop

- **WHEN** a página é aberta em 390 px e em 1280 px
- **THEN** os blocos seguem a ordem do protótipo: a faixa do topo, depois as etapas e o quadro de
  quem pode se inscrever (um abaixo do outro no celular, lado a lado no desktop) e, por último, as
  perguntas frequentes
- **AND** a ordem é a mesma com e sem datas à vista
- **AND** há um único título principal, "Processo seletivo"

### Requirement: O texto da página é o do documento de conteúdo, conferido por teste

Todo texto institucional da página SHALL ser, palavra por palavra, o do documento de conteúdo
aprovado pela liga, e um teste SHALL comparar a página publicada com o documento, lendo o
documento, e não uma cópia do texto. Onde o documento traz uma subseção "Texto da página", é ela
que vai ao ar e que o teste confere.

#### Scenario: A página confere com o documento

- **WHEN** os testes de ponta a ponta rodam com o site publicado
- **THEN** o aviso, a apresentação, os quatro itens de quem pode se inscrever (os da subseção
  "Texto da página" da seção 5.3), as cinco etapas e as oito perguntas, com as respostas, são
  idênticos aos do documento de conteúdo
- **AND** o teste exige quatro itens no quadro de quem pode se inscrever e nenhum parágrafo nele, e
  fica vermelho com outro número de itens ou com um parágrafo no quadro
- **AND** a saída imprime quantos trechos conferiu, quantas etapas leu do documento, cinco, e
  quantos itens de quem pode se inscrever leu, quatro

#### Scenario: As notas de fonte das respostas e dos itens

- **WHEN** uma resposta do documento, ou um item de quem pode se inscrever, termina com uma nota de
  fonte em itálico entre parênteses, como "(Edital, 2.2)", "(Edital, item 2.2)" ou "(decisão D6)"
- **THEN** a página mostra a resposta ou o item sem a nota, e o teste compara sem ela
- **AND** nenhuma nota de fonte aparece na página

#### Scenario: Página e documento divergem

- **WHEN** uma palavra da página difere do documento de conteúdo
- **THEN** o teste fica vermelho, nomeando o trecho, o texto esperado e o recebido

### Requirement: A página não traz o que a liga deixou de fora

A página SHALL omitir o critério de desempate, o cargo ou a área em disputa, o semestre no título, o cronograma de edital
encerrado e todo texto de exemplo do protótipo.

#### Scenario: Nada do protótipo nem do edital encerrado

- **WHEN** alguém lê a página inteira, com todas as perguntas abertas
- **THEN** não aparecem "desempate", "Prova de conhecimentos", "O que cai na prova", "Aula de
  integração" nem "2026.2"
- **AND** sem cronograma publicado, não aparecem "Inscrições abertas" nem nenhuma data do cronograma do Edital 02/2026

### Requirement: As perguntas frequentes abrem e fecham por teclado e por toque

As oito perguntas SHALL aparecer na ordem do documento de conteúdo, fechadas quando a página abre.
Cada uma SHALL abrir e fechar a resposta pelo toque, pelo clique, pelo Enter e pelo Espaço, anunciar
ao leitor de tela se está aberta ou fechada, ter alvo de pelo menos 44 × 44 px e foco visível.

#### Scenario: Abrir e fechar pelo teclado

- **WHEN** a pessoa chega a uma pergunta com Tab e aperta Enter
- **THEN** a resposta aparece, e a pergunta é anunciada como expandida
- **AND** apertar Espaço na mesma pergunta fecha a resposta, e ela é anunciada como recolhida, sem a
  página rolar

#### Scenario: Abrir pelo toque

- **WHEN** a pessoa toca uma pergunta no celular
- **THEN** a resposta aparece, e um segundo toque a fecha

#### Scenario: Alvo e foco

- **WHEN** os testes medem as perguntas nas sete larguras
- **THEN** cada pergunta tem pelo menos 44 × 44 px e mostra o foco ao receber Tab
- **AND** a saída imprime quantas perguntas mediu

#### Scenario: Nada escondido de quem não usa mouse

- **WHEN** a pessoa percorre a página só com o teclado
- **THEN** alcança e abre todas as oito perguntas, e lê cada resposta aberta
- **AND** a página não acusa violação de acessibilidade com as perguntas fechadas nem com todas
  abertas

### Requirement: O conteúdo da página muda sem mexer na composição

O texto e os dados da página SHALL ficar num lugar só, separado da composição, para que trocar uma
pergunta, um item de quem pode se inscrever ou o aviso não exija mudar a composição da página, e para que o painel
da R3 possa assumir esse lugar.

#### Scenario: Trocar uma pergunta

- **WHEN** quem mantém troca o texto de uma pergunta no lugar dos dados
- **THEN** a página mostra o texto novo, e nenhuma linha da composição mudou

#### Scenario: O lugar dos dados é conferido

- **WHEN** o lugar dos dados tem uma pergunta sem resposta, um item de quem pode se inscrever vazio,
  um número desses itens diferente de quatro ou um número de etapas diferente de cinco
- **THEN** a verificação de unidade fica vermelha, nomeando o item

### Requirement: A página segue o interruptor

A página SHALL existir só com o site publicado. Com o site não publicado, o endereço dela SHALL
levar à raiz, que mostra a página em construção.

#### Scenario: Site não publicado

- **WHEN** alguém pede `/processo-seletivo` com o site não publicado
- **THEN** a primeira resposta é 307, com destino `/`, e o navegador chega à página em construção

#### Scenario: Site publicado

- **WHEN** alguém pede `/processo-seletivo` com o site publicado
- **THEN** recebe 200, sem redirecionamento e sem destino de redirecionamento na resposta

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

### Requirement: Com um edital no site, a faixa o oferece sem sugerir inscrição aberta

Com o painel ligado e um edital no site, a faixa do topo SHALL oferecer o botão "Baixar o edital (PDF)" e, junto dele, o número e o tamanho do arquivo. Com as inscrições fechadas, eles SHALL
vir depois do aviso, com "para consulta". Com elas abertas, "para consulta" NÃO SHALL aparecer. O edital NÃO SHALL mudar o selo, o título, a apresentação nem o aviso. A faixa NÃO SHALL dizer que o
edital está vigente ou aberto.

#### Scenario: O edital com as inscrições fechadas

- **WHEN** alguém abre a página com o Edital 02/2026, de 1,2 MB, no site, e as inscrições fechadas
- **THEN** lê o selo e o aviso de inscrições fechadas e, depois deles, o botão e "Edital 02/2026, para consulta · 1,2 MB"
- **AND** o nome acessível do botão contém o texto visível dele, o número, o tipo e o tamanho
- **AND** não aparece "Fazer inscrição"

#### Scenario: O edital com as inscrições abertas

- **WHEN** alguém abre a página com esse edital e as inscrições abertas
- **THEN** lê "Edital 02/2026 · 1,2 MB", sem "para consulta"

#### Scenario: As medidas

- **WHEN** os testes medem a página com um edital, nas nove janelas
- **THEN** há zero violações de acessibilidade, zero rolagem horizontal, e o botão tem pelo menos 44 × 44 px e foco visível

### Requirement: A página só depende do banco quando há painel, e diz quando não consegue conferir

Com o painel desligado, a página NÃO SHALL perguntar nada ao banco e SHALL ser igual à de antes do edital. Com o painel ligado, ela NÃO SHALL esperar o banco por mais de
um segundo e meio, e SHALL usar a última resposta boa guardada. Sem nenhuma resposta, ela SHALL dizer que não foi possível conferir se há um edital nem se as inscrições estão abertas, com o
resto da página inteiro, e NÃO SHALL dizer que elas estão abertas nem fechadas.

#### Scenario: O painel desligado

- **WHEN** alguém abre a página com o painel desligado, mesmo com um edital e um cronograma guardados
- **THEN** nenhum pedido vai ao banco, e a página é a de antes, sem nenhum pixel diferente

#### Scenario: Sem edital

- **WHEN** alguém abre a página com o painel ligado, nenhum edital no site e nenhum cronograma publicado
- **THEN** ela é a de antes, sem nenhum pixel diferente

#### Scenario: O banco fora, sem resposta guardada

- **WHEN** o banco não responde e não há resposta guardada
- **THEN** a faixa diz "Não foi possível conferir agora se há um edital para baixar." e que não foi possível conferir se as inscrições estão abertas, com o convite ao Instagram
- **AND** não aparecem "Inscrições abertas", "Inscrições fechadas" nem "Fazer inscrição", e o resto da página aparece inteiro

#### Scenario: Depois de publicar ou de tirar do ar

- **WHEN** a diretoria publica, troca ou tira do ar o edital, com a confirmação do banco
- **THEN** a visita seguinte já mostra a mudança

### Requirement: O estado das inscrições sai das datas publicadas, a cada visita

Com o painel ligado, a página SHALL calcular o estado das inscrições a cada visita, com as datas publicadas e a hora de Brasília: abertas de 00h00 do início até o fim do minuto marcado, e
fechadas fora disso. A passagem de um estado a outro NÃO SHALL depender de ninguém nem de uma resposta nova do banco.

#### Scenario: O último minuto

- **WHEN** o fim é 28/08, às 23h59, e alguém abre a página às 23h59 desse dia e, de novo, às 00h00 do dia seguinte
- **THEN** a primeira visita encontra as inscrições abertas, e a segunda, fechadas, sem "Fazer inscrição"

#### Scenario: O prazo passa com o banco fora

- **WHEN** o prazo passa, e a página só tem a resposta guardada de antes, mesmo vencida
- **THEN** a visita seguinte já encontra as inscrições fechadas

#### Scenario: O dia é o de Brasília

- **WHEN** o início é 14/08, e são 21h30 de 13/08 em Brasília, já 14/08 no horário universal
- **THEN** as inscrições ainda não estão abertas

#### Scenario: Depois de publicar ou de tirar do ar

- **WHEN** a diretoria publica, muda ou tira do ar o cronograma, com a confirmação do banco
- **THEN** a visita seguinte já mostra a mudança

### Requirement: Com as inscrições abertas, a página leva ao formulário

Com as inscrições abertas, a faixa SHALL mostrar o selo com o último dia e o botão "Fazer inscrição", ao lado de "Baixar o edital (PDF)", quando há um. O aviso de inscrições fechadas NÃO
SHALL aparecer. Se a hora do fim não for 23h59, o selo SHALL dizê-la.

#### Scenario: Aberta

- **WHEN** alguém abre a página com as inscrições abertas até 28/08, às 23h59, e um edital no site
- **THEN** vê o selo "Inscrições abertas até 28/08", "Fazer inscrição" e "Baixar o edital (PDF)", e não vê o aviso de fechadas
- **AND** "Fazer inscrição" abre o formulário em nova aba, sem dar a ele acesso à página de origem nem o endereço dela, e o nome acessível diz que é um formulário do Google e que abre em nova aba

#### Scenario: Aberta sem edital

- **WHEN** não há edital no site
- **THEN** o selo, o botão de inscrição e as datas nas etapas aparecem, sem o botão do edital

#### Scenario: O link antes da hora

- **WHEN** as inscrições ainda não abriram ou já terminaram
- **THEN** o endereço do formulário não está em nenhuma parte do que a página entrega

### Requirement: As datas aparecem nas etapas até o dia do resultado

Com um cronograma publicado, as etapas da inscrição, da entrevista e do resultado SHALL levar a data antes do nome, até o dia do resultado, inclusive, e o sobretítulo delas
SHALL ser "Cronograma". A data SHALL levar o ano só quando o processo passa de um ano a outro. Os nomes e os textos das etapas NÃO SHALL mudar. Depois do resultado, a página
SHALL ser a de sem cronograma.

#### Scenario: As datas nas etapas

- **WHEN** as inscrições vão de 14/08 a 21/08/2026, até 23h59, as entrevistas, de 24/08 a 28/08, e o resultado é em 31/08
- **THEN** lê-se "14/08 a 21/08, até 23h59 · Inscrição por formulário", "24/08 a 28/08 · Entrevista online via Meet" e "31/08 · Resultado"
- **AND** "Análise do produto" e "Integração" não têm data, e a divulgação do edital não aparece

#### Scenario: Um dia só

- **WHEN** as entrevistas começam e terminam em 24/08
- **THEN** lê-se "24/08 · Entrevista online via Meet"

#### Scenario: A virada do ano

- **WHEN** as inscrições começam em 14/12/2026 e o resultado é em 18/01/2027
- **THEN** todas as datas das etapas levam o ano

#### Scenario: Antes do início

- **WHEN** o cronograma está publicado e o início ainda não chegou
- **THEN** a faixa diz "Inscrições fechadas" e o dia em que abrem, e as datas aparecem nas etapas

#### Scenario: Entre o fim e o resultado

- **WHEN** as inscrições terminaram e o dia do resultado não passou
- **THEN** a faixa diz "Inscrições fechadas" e o dia em que terminaram, e as datas continuam nas etapas

#### Scenario: Depois do resultado

- **WHEN** alguém abre a página no dia seguinte ao do resultado
- **THEN** ela é igual à de sem cronograma, sem nenhum pixel diferente

#### Scenario: As medidas

- **WHEN** os testes medem a página com as inscrições abertas e encerradas, nas nove janelas
- **THEN** há zero violações de acessibilidade, zero rolagem horizontal, e cada botão tem pelo menos 44 × 44 px e foco visível
- **AND** a página antes do início e a com o banco fora se medem do mesmo jeito na change que as mudar
