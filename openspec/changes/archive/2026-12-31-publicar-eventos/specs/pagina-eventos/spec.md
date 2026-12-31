## MODIFIED Requirements

### Requirement: O cartão mostra a data e a hora do evento em Brasília

Cada cartão SHALL mostrar o dia e o mês, a hora de início e, se houver, a de fim, o tipo, o título, a descrição, o local e a observação, com a data e as horas no fuso
de Brasília, em qualquer fuso do servidor. O ano SHALL aparecer na tela só quando não for o corrente em Brasília, e SHALL chegar sempre ao leitor de tela. Evento gravado
às 00h00 de Brasília SHALL aparecer sem hora. O cartão NÃO SHALL mostrar imagem, e o intervalo do início ao fim NÃO SHALL se partir em duas linhas.

#### Scenario: Um evento à noite

- **WHEN** um evento deste ano é às 22h00 de 22 de agosto em Brasília, que já é dia 23 no horário universal
- **THEN** o cartão mostra "22", "AGO" e "22h00"
- **AND** o leitor de tela recebe a data por extenso, com o ano

#### Scenario: Um evento de outro ano

- **WHEN** o ano do evento não é o ano corrente em Brasília
- **THEN** o ano aparece junto do mês

#### Scenario: Um evento sem horário

- **WHEN** o evento está gravado às 00h00 de Brasília
- **THEN** o cartão mostra a data e nenhuma hora

#### Scenario: Início e fim

- **WHEN** o evento vai das 19h00 às 21h00 do mesmo dia de Brasília
- **THEN** o cartão mostra "19h00 – 21h00", e o leitor de tela ouve o início e o fim como um intervalo

#### Scenario: O intervalo não se parte

- **WHEN** um evento com início, fim e o maior local aceito é medido nas nove janelas
- **THEN** "19h00 – 21h00" está inteiro numa linha só, sem rolagem horizontal

#### Scenario: Um fim que não cabe no cartão

- **WHEN** o fim gravado é em outro dia de Brasília, não vem depois do início, não é uma data, ou o evento não tem hora de início
- **THEN** o cartão mostra só o que se sabe, a hora de início ou nenhuma, e a página abre sem erro

#### Scenario: O tipo e a observação

- **WHEN** um evento de "Próximos" ou de "Anteriores" tem tipo e observação
- **THEN** o tipo aparece numa etiqueta acima do título, e a observação, depois do local e da hora

#### Scenario: Sem descrição ou sem local

- **WHEN** o evento não tem descrição, ou não tem local
- **THEN** o cartão não mostra a linha que falta, nem espaço vazio no lugar dela

#### Scenario: Qualquer parte que falta

- **WHEN** os testes montam o cartão com cada combinação de tipo, fim, observação e link de inscrição, presentes ou não
- **THEN** em nenhuma sobra etiqueta, linha ou separador vazio, e a saída diz quantas combinações mediu

#### Scenario: Os textos no maior tamanho

- **WHEN** o tipo, o local e a observação têm o maior tamanho aceito, em 320, 390 e 1280 px
- **THEN** cada um aparece inteiro, quebrando a linha, sem rolagem horizontal

### Requirement: O cartão de um próximo evento com inscrição leva a ela em outra aba

Em "Próximos", o cartão de um evento com link de inscrição SHALL ser inteiro clicável pelo link do título, em outra aba, com
`rel="noopener noreferrer"`, o nome acessível dizendo que abre em nova aba e a linha "Inscrição prévia" na tela. No mouse, no
foco de teclado e pressionado, ele SHALL subir, clarear e escurecer o texto; com a preferência por movimento reduzido, NÃO
SHALL subir. Sem link, e em todo evento de "Anteriores", o título SHALL ser texto e o cartão SHALL ficar parado.

#### Scenario: Um próximo evento com inscrição

- **WHEN** alguém ativa qualquer ponto do cartão de um próximo evento com link de inscrição
- **THEN** a inscrição abre em outra aba, sem passar à página aberta acesso à de origem nem o endereço dela
- **AND** o cartão tem um único elemento interativo, e o leitor de tela anuncia o título e que o link abre em nova aba

#### Scenario: Inscrição e observação juntas

- **WHEN** um próximo evento tem link de inscrição e observação
- **THEN** o cartão mostra as duas, a observação primeiro e "Inscrição prévia" em linha própria, logo abaixo

#### Scenario: O destaque

- **WHEN** o cartão com link recebe o mouse ou o foco de teclado
- **THEN** ele sobe, o fundo clareia e o texto escurece, sem mudar de altura e com zero violações de acessibilidade
- **AND** com a preferência por movimento reduzido, só as cores mudam

#### Scenario: Um próximo evento sem inscrição

- **WHEN** alguém passa o mouse no cartão de um evento sem link de inscrição
- **THEN** o cartão não muda, o título não é link e a linha "Inscrição prévia" não aparece

#### Scenario: Um evento anterior com link gravado

- **WHEN** um evento de "Anteriores" tem link de inscrição no banco
- **THEN** o cartão não tem link, não mostra "Inscrição prévia" e fica parado
- **AND** o tipo e a observação continuam nele
