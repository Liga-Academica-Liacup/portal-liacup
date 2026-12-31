## MODIFIED Requirements

### Requirement: Cada evento da inicial traz a data, o local e a hora, e leva à inscrição quando há

Cada evento da inicial SHALL mostrar o dia, o mês, o título, o local, a hora de início e a de fim e, numa etiqueta, o tipo, pelas mesmas regras de data, ano e horas do
cartão de `/eventos`, sem a descrição e sem a observação. De hoje em diante e com link de inscrição, o cartão SHALL ser inteiro clicável, em outra aba, com a etiqueta
"Inscrição prévia", da largura do texto dela, o ícone de link e os mesmos destaques do cartão de `/eventos`. Sem link, ou já realizado, SHALL ficar parado.

#### Scenario: Um evento com inscrição

- **WHEN** alguém ativa qualquer ponto do cartão de um evento de hoje em diante com link de inscrição
- **THEN** a inscrição abre em outra aba, sem passar à página aberta acesso à de origem nem o endereço dela
- **AND** o cartão tem um único elemento interativo, e o leitor de tela anuncia o título e que o link abre em nova aba

#### Scenario: Um evento sem inscrição

- **WHEN** alguém passa o mouse no cartão de um evento sem link de inscrição
- **THEN** o cartão não muda, o título não é link, e não aparecem "Inscrição prévia" nem o ícone

#### Scenario: Tipo e inscrição juntos

- **WHEN** um evento de hoje em diante tem tipo e link de inscrição
- **THEN** as duas etiquetas aparecem, a do tipo primeiro e "Inscrição prévia" abaixo dela

#### Scenario: Um tipo comprido

- **WHEN** o tipo tem 60 caracteres, em 390 e em 1280 px
- **THEN** a etiqueta quebra em mais de uma linha e mostra o tipo inteiro, sem rolagem horizontal
- **AND** em 1280 px o título continua com a maior parte da largura do cartão

#### Scenario: O intervalo ao lado de um local comprido

- **WHEN** um evento com início, fim e o maior local aceito é medido nas nove janelas
- **THEN** "19h00 – 21h00" está inteiro numa linha só, mesmo que o local quebre, sem rolagem horizontal

#### Scenario: Um evento com observação

- **WHEN** o evento tem observação
- **THEN** ela não aparece na inicial, e aparece no cartão de `/eventos`

#### Scenario: Sem horário ou sem local

- **WHEN** o evento está gravado às 00h00 de Brasília, ou não tem local
- **THEN** a parte que falta não aparece, e não sobra separador nem linha vazia

#### Scenario: O contraste sobre o fundo escuro

- **WHEN** cada texto do bloco, o ícone, a borda do botão e o contorno de foco são medidos contra a superfície em que estão
- **THEN** os textos atingem pelo menos 4,5:1, e o ícone, a borda e o contorno, pelo menos 3:1
- **AND** o registro nomeia as duas cores e a superfície de cada medida
