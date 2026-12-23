## ADDED Requirements

### Requirement: Uma agenda da hospedagem visita o site todo dia, sem depender do repositório

Além da rotina agendada na plataforma do CI, a hospedagem do site SHALL abrir, uma vez por dia cada e em horas diferentes, três
páginas públicas que já existem: a inicial, a de Notícias e a de Eventos. A agenda NÃO SHALL usar segredo, rota própria nem escrita,
e NÃO SHALL depender de atividade no repositório. O guia do projeto SHALL dizer que ela não avisa quando falha, e quem avisa.

#### Scenario: Um dia comum, com a R2 ligada

- **WHEN** a agenda abre uma das páginas, e a resposta guardada dela já venceu
- **THEN** o site pergunta ao banco, como na visita de qualquer pessoa
- **AND** nada é escrito no banco

#### Scenario: O repositório fica 60 dias parado

- **WHEN** a plataforma do CI desliga a rotina agendada por falta de atividade no repositório
- **THEN** a agenda da hospedagem continua abrindo as três páginas

#### Scenario: Antes do lançamento da R2

- **WHEN** a agenda abre as páginas com a R2 desligada
- **THEN** o banco não é consultado, e quem o mantém em uso é a rotina da plataforma do CI

#### Scenario: A agenda aponta para um endereço errado

- **WHEN** uma mudança põe na agenda um endereço que não é de página pública, ou mais de uma visita por dia ao mesmo endereço
- **THEN** a suíte de testes fica vermelha e nomeia o endereço

#### Scenario: Quem mantém procura quem avisa

- **WHEN** quem mantém lê, no guia do projeto, a parte da pausa do banco
- **THEN** acha que a agenda da hospedagem não avisa, que a rotina da plataforma do CI avisa enquanto estiver ativa e que o serviço
  do banco escreve ao dono do projeto antes da pausa
- **AND** acha que, na passagem do site à liga, esses avisos têm de chegar a uma conta da liga
