## ADDED Requirements

### Requirement: O banco guarda um cronograma no site e um rascunho, e só mostra o do site

O banco SHALL guardar no máximo um cronograma no site e um rascunho, cada um inteiro, com as cinco datas, a hora do fim e o link do formulário, ou vazio. Ele SHALL recusar datas fora de ordem e
link que não seja de responder a um formulário do Google. Quem visita SHALL ler só o do site. Só a diretoria SHALL alterar, e ninguém SHALL criar nem apagar a linha.

#### Scenario: Quem visita pergunta pelo rascunho

- **WHEN** alguém sem conta pede ao banco qualquer campo do rascunho, ou a versão da linha
- **THEN** o banco recusa

#### Scenario: Um cronograma pela metade

- **WHEN** uma gravação deixa um dos dois lugares só com parte dos sete dados
- **THEN** o banco recusa, e nada muda

#### Scenario: Datas fora de ordem ou link de outro lugar

- **WHEN** alguém da diretoria grava, direto no banco, um fim antes do início, ou um link de outro site ou de editar o formulário
- **THEN** o banco recusa

#### Scenario: Conta sem papel, criar e apagar

- **WHEN** uma conta sem papel da diretoria tenta ler ou alterar, ou alguém da diretoria tenta criar outra linha ou apagar a que existe
- **THEN** o banco recusa, e nada muda

#### Scenario: A verificação de acesso

- **WHEN** a verificação de acesso compara o banco com a lista escrita
- **THEN** a tabela está nela, sem sobra nem falta, e um acesso a mais ou a menos a deixa vermelha

## MODIFIED Requirements

### Requirement: Toda tabela nasce fechada

Cada uma das 16 tabelas SHALL ter controle de acesso por linha ativo na mesma migração que a cria,
e cada política SHALL ser testada provando que **bloqueia**, não só que permite.

#### Scenario: Suíte de políticas roda

- **WHEN** `npm run test:banco` executa
- **THEN** cada política é exercida nos dois sentidos, permissão e recusa
- **AND** a saída informa quantas células de recusa foram verificadas

### Requirement: Dado pessoal tem prazo, conteúdo do site não se apaga

Dado pessoal SHALL ser removido em definitivo ao fim do prazo declarado, e conteúdo do site
SHALL ser arquivado em vez de removido, menos o edital, cujo original é da liga, e o cronograma das inscrições, que se escreve de novo a cada processo. Nome de pessoa guardado no banco SHALL ser tratado como dado
pessoal, mesmo numa tabela de conteúdo: quando precisa sair, é removido em definitivo, e não arquivado. A foto trocada ou retirada de uma notícia SHALL sair do mesmo jeito, e a notícia continua.

#### Scenario: A purga mensal roda

- **WHEN** alguém roda `npm run purgar:dado-pessoal`
- **THEN** mensagens com mais de 24 meses e registros de origem com mais de 24 horas são apagados
- **AND** a saída informa quantos registros saíram, distinguindo "apagados: 0" de "NAO EXECUTADA"

#### Scenario: O nome de uma pessoa sai do banco

- **WHEN** o nome de uma pessoa, guardado numa tabela de conteúdo, precisa sair do banco
- **THEN** a linha é removida em definitivo, e não fica arquivada
- **AND** o resto do conteúdo do site continua sendo arquivado, e não removido

#### Scenario: Uma pessoa pede para sair de uma foto

- **WHEN** alguém da diretoria tira ou troca a foto de uma notícia
- **THEN** o arquivo deixa de existir no armazenamento, e não fica arquivado
- **AND** a notícia e o texto dela continuam

#### Scenario: O edital sai

- **WHEN** alguém da diretoria troca, tira do ar ou descarta um edital
- **THEN** o arquivo dele deixa de existir no armazenamento, e o número dele, no banco
- **AND** nenhum histórico fica guardado

#### Scenario: O cronograma sai

- **WHEN** alguém da diretoria o tira do ar, ou publica outro por cima
- **THEN** as datas e o link de antes deixam de existir no banco
- **AND** nenhum histórico fica guardado

### Requirement: A contagem do banco não mostra conteúdo, e a retirada confere a quantidade

A contagem do banco SHALL dizer, por projeto, quantas linhas cada tabela tem e quantas contas, baldes e
arquivos guardados existem, sem mostrar nome nem conteúdo. A retirada dos nomes SHALL apagar as linhas de
ligantes e de docentes só quando a quantidade achada for exatamente a informada por quem a roda, e SHALL
contar de novo depois. Se uma tabela apagar número diferente do contado, SHALL parar. A retirada é definitiva,
porque nome de pessoa é dado pessoal.

#### Scenario: A contagem

- **WHEN** quem mantém roda a contagem
- **THEN** a saída traz, para cada projeto, o número de linhas das 16 tabelas, de contas, de baldes e de
  arquivos guardados
- **AND** nenhum nome, e-mail, conteúdo nem valor de chave aparece, e nada é alterado

#### Scenario: A quantidade confere

- **WHEN** quem mantém pede a retirada num projeto, com a quantidade igual à soma das linhas das duas
  tabelas
- **THEN** as linhas são apagadas e a nova contagem dá zero
- **AND** nenhuma outra tabela muda

#### Scenario: A quantidade não confere

- **WHEN** a quantidade informada difere da achada
- **THEN** nada é apagado, e a retirada termina com erro, dizendo os dois números

#### Scenario: A primeira tabela apaga um número diferente do contado

- **WHEN** a primeira tabela apaga mais ou menos linhas do que a contagem achou nela
- **THEN** a segunda tabela não é apagada
- **AND** o comando conta de novo e termina com erro, dizendo os números

#### Scenario: Falta o projeto ou a quantidade

- **WHEN** a retirada é pedida sem dizer o projeto ou a quantidade esperada
- **THEN** ela termina como não executada, e nada é apagado

#### Scenario: Uma contagem não acontece

- **WHEN** uma das contagens não recebe resposta válida
- **THEN** a saída diz que ela não foi medida, e nunca zero
- **AND** o comando termina como não executado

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

- **WHEN** a agenda abre as páginas com a R2 e o painel desligados
- **THEN** o banco não é consultado, e quem o mantém em uso é a rotina da plataforma do CI

#### Scenario: A agenda aponta para um endereço errado

- **WHEN** uma mudança põe na agenda um endereço que não é de página pública, ou mais de uma visita por dia ao mesmo endereço
- **THEN** a suíte de testes fica vermelha e nomeia o endereço

#### Scenario: Quem mantém procura quem avisa

- **WHEN** quem mantém lê, no guia do projeto, a parte da pausa do banco
- **THEN** acha que a agenda da hospedagem não avisa, que a rotina da plataforma do CI avisa enquanto estiver ativa e que o serviço
  do banco escreve ao dono do projeto antes da pausa
- **AND** acha que, na passagem do site à liga, esses avisos têm de chegar a uma conta da liga
