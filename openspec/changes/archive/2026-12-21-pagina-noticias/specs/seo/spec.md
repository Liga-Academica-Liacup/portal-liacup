## MODIFIED Requirements

### Requirement: Toda página pública declara título e descrição próprios

Cada página da lista única de páginas públicas SHALL declarar, na entrada dela, um título no formato
`<Nome da página> · LIACUP` (a Início, com o nome da liga por extenso) e uma descrição de 70 a 160
caracteres, tirada do documento de conteúdo, salvo a de `/noticias`, provisória até a liga aprovar os
textos (Q4 (a), gestor, 21/12/2026), que entra no documento com a aprovação. Nenhum título e nenhuma
descrição SHALL se repetir entre páginas.

#### Scenario: A lista é conferida

- **WHEN** a verificação de unidade da lista roda
- **THEN** confere, em cada entrada, título e descrição não vazios, o formato do título, a
  descrição entre 70 e 160 caracteres e nenhuma repetição entre páginas
- **AND** a saída imprime quantas entradas conferiu

#### Scenario: Os títulos e as descrições desta entrega

- **WHEN** alguém lê os metadados da Início, do Sobre, de Projetos, da Equipe, de Contato e do
  Processo seletivo
- **THEN** o título da Início é "Liga Acadêmica Multiprofissional de Cuidados Paliativos · LIACUP",
  o do Sobre é "Sobre · LIACUP", o de Projetos é "Projetos · LIACUP", o da Equipe é "Equipe ·
  LIACUP", o de Contato é "Contato · LIACUP" e o do Processo seletivo é "Processo seletivo · LIACUP"
- **AND** a descrição da Início e a do Processo seletivo são a primeira frase, inteira e sem
  mudança, da apresentação da página no documento de conteúdo (seções 2.0 e 5.2)
- **AND** a descrição do Sobre é a primeira frase, inteira e sem mudança, da finalidade
  institucional (seção 2.4)
- **AND** a descrição de Projetos é a frase registrada para ela na seção 3 do documento de
  conteúdo, inteira e sem mudança
- **AND** a descrição da Equipe é a frase registrada para ela na seção 4 do documento de conteúdo,
  inteira e sem mudança
- **AND** a descrição de Contato é a frase registrada para ela na seção 1 do documento de conteúdo,
  inteira e sem mudança

#### Scenario: Título repetido

- **WHEN** duas entradas da lista têm o mesmo título
- **THEN** a verificação fica vermelha, nomeando o título e os dois endereços
- **AND** desfeita a repetição, volta ao verde

#### Scenario: Descrição fora do tamanho

- **WHEN** uma descrição tem menos de 70 ou mais de 160 caracteres
- **THEN** a verificação fica vermelha, nomeando o endereço e o número de caracteres

#### Scenario: A descrição provisória de Notícias

- **WHEN** a verificação de unidade confere de onde sai cada descrição da lista
- **THEN** toda descrição, menos a de `/noticias`, é um trecho do documento de conteúdo, inteiro e
  sem mudança
- **AND** a de `/noticias` é a única exceção, dita pelo nome, e é igual à abertura da página de
  Notícias
- **AND** o título dela é "Notícias · LIACUP", e o tamanho de 70 a 160 caracteres e a não repetição
  valem para ela como para as outras
- **AND** a saída imprime quantas descrições achou no documento de conteúdo e quais são provisórias

#### Scenario: Descrição fora do documento sem decisão

- **WHEN** a descrição de uma página que não é `/noticias` deixa de ser um trecho do documento de
  conteúdo
- **THEN** a verificação fica vermelha, nomeando o endereço e a descrição
