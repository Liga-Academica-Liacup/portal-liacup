# camada-de-dados Specification

## Purpose
O banco do portal descrito no repositório e não no painel: esquema versionado em migrações
numeradas, acesso por linha fechado por padrão em toda tabela, e prazo declarado para todo dado
pessoal.

## Requirements

### Requirement: O esquema mora no repositório

Esquema, políticas de acesso e dados de exemplo SHALL viver versionados em `supabase/`, em
migrações numeradas que rodam em ordem, e NÃO SHALL ser alterados pelo painel do Supabase.

#### Scenario: O banco precisa de uma tabela nova

- **WHEN** alguém precisa criar ou alterar uma tabela
- **THEN** escreve uma migração numerada em `supabase/migrations/`
- **AND** o repositório continua sendo a descrição completa do que está no ar

### Requirement: Toda tabela nasce fechada

Cada uma das 16 tabelas SHALL ter controle de acesso por linha ativo na mesma migração que a cria,
e cada política SHALL ser testada provando que **bloqueia**, não só que permite.

#### Scenario: Suíte de políticas roda

- **WHEN** `npm run test:banco` executa
- **THEN** cada política é exercida nos dois sentidos, permissão e recusa
- **AND** a saída informa quantas células de recusa foram verificadas

### Requirement: Concessão e política se conferem juntas

A verificação de acesso SHALL mostrar, por tabela, concessão e política lado a lado, e SHALL falhar quando
encontrar política sem concessão. Ela SHALL comparar tabelas, visões, funções, políticas e os privilégios de
cada papel com uma lista nominal, e SHALL falhar pelo que sobra e pelo que falta. A saída SHALL citar o projeto
que foi de fato consultado.

#### Scenario: Tabela ganha política e fica sem concessão

- **WHEN** uma tabela tem política definida e nenhuma concessão ao papel que a usa
- **THEN** `npm run banco:rls` falha
- **AND** a saída nomeia a tabela, porque a tabela recusa tudo e parece configurada

#### Scenario: Aparece uma visão ou um privilégio fora da lista

- **WHEN** o banco tem uma visão, uma função, uma política ou um privilégio que a lista nominal não traz
- **THEN** a verificação falha e nomeia o objeto, o papel e o privilégio

#### Scenario: Falta algo que a lista espera

- **WHEN** um item da lista nominal não existe no banco
- **THEN** a verificação falha e o nomeia

#### Scenario: Uma função roda com poder do dono

- **WHEN** uma função que roda com o poder do dono não fixa o caminho de busca
- **THEN** a verificação falha e nomeia a função

#### Scenario: O corpo de uma função muda

- **WHEN** uma função do banco tem o mesmo nome e um corpo diferente do que as migrações criam
- **THEN** a verificação falha e nomeia a função

#### Scenario: Uma política deixa entrar conta sem papel

- **WHEN** uma política que alcança conta autenticada não exige o papel da diretoria, e não é exceção nomeada com
  motivo
- **THEN** a verificação falha e nomeia a tabela, mesmo que a política conste na lista nominal

#### Scenario: A máquina está ligada a outro projeto

- **WHEN** a verificação roda numa máquina cuja ferramenta está ligada a outro projeto
- **THEN** ela consulta o projeto pedido, e a saída cita o identificador dele
- **AND** se não der para saber qual projeto respondeu, ela termina como não verificada

### Requirement: Os tipos conferem com o esquema

Os tipos gerados a partir do esquema SHALL ser versionados e SHALL falhar a verificação quando
divergirem do banco, para que "os tipos estão atualizados" seja medição e não promessa.

#### Scenario: Alguém altera o banco e esquece de regerar

- **WHEN** o esquema muda e `src/lib/supabase/tipos.ts` continua o antigo
- **THEN** `npm run banco:tipos:check` falha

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

### Requirement: Os testes de política carregam só as variáveis que usam

Os testes de política SHALL levar do arquivo local de ambiente para o processo só as variáveis de
uma lista fechada, por nome, e nenhuma outra. Pedir uma variável fora da lista SHALL falhar,
dizendo o nome pedido e a lista, sem mostrar valor de nenhuma variável.

#### Scenario: O arquivo local tem um segredo de outra finalidade

- **WHEN** o arquivo local de ambiente traz, além das variáveis da lista, o segredo de acesso às
  prévias da hospedagem
- **THEN** o segredo não entra no ambiente dos testes de política
- **AND** as variáveis da lista entram, e o ambiente do processo continua valendo mais que o
  arquivo

#### Scenario: Um teste pede variável fora da lista

- **WHEN** um teste de política pede uma variável que não está na lista
- **THEN** o pedido falha antes de ler o ambiente, com o nome pedido e a lista
- **AND** nenhum valor aparece na mensagem

#### Scenario: O carregador volta a levar o arquivo inteiro

- **WHEN** alguém muda o carregador para levar ao processo uma variável fora da lista
- **THEN** a suíte de unidade fica vermelha, sem depender do banco de teste
- **AND** a saída diz quantas variáveis o arquivo de teste tinha e quantas entraram

### Requirement: A conferência dos tipos diz por que não conferiu

Quando não consegue regerar os tipos, a conferência SHALL terminar como não verificada, com erro e
zero linhas comparadas, e SHALL dizer a causa: projeto pausado, acesso recusado ou ausente, ou
falha de rede. Causa que ela não reconhece SHALL ser dita como não reconhecida, e nunca atribuída
à autenticação. A mensagem da ferramenta SHALL aparecer literal, com todo valor de segredo
mascarado.

#### Scenario: O projeto do banco está pausado

- **WHEN** a ferramenta que regera os tipos responde que o projeto não está ativo
- **THEN** a conferência termina como não verificada, com a causa "projeto pausado"
- **AND** manda retomar o projeto no painel, e não refazer o login

#### Scenario: O acesso é recusado ou falta

- **WHEN** a ferramenta responde que o acesso falta ou foi recusado
- **THEN** a conferência termina como não verificada, com a causa "acesso recusado ou ausente"
- **AND** diz como entrar na conta, na máquina, e onde mora o segredo, no CI

#### Scenario: A rede falha

- **WHEN** a ferramenta não alcança o serviço do banco
- **THEN** a conferência termina como não verificada, com a causa "falha de rede"
- **AND** não cita a autenticação como causa

#### Scenario: A causa não é reconhecida

- **WHEN** a ferramenta falha com uma mensagem que não casa com nenhuma causa conhecida
- **THEN** a conferência termina como não verificada, com a causa "não reconhecida"
- **AND** mostra a mensagem literal da ferramenta, para quem lê decidir
- **AND** não cita a autenticação como causa

#### Scenario: A mensagem da ferramenta traz um segredo

- **WHEN** a mensagem da ferramenta traz um token, uma chave ou uma cadeia de conexão
- **THEN** a saída mostra a marca de mascarado no lugar do valor

#### Scenario: A ferramenta devolve tipos vazios

- **WHEN** a ferramenta termina sem erro e não devolve nenhum tipo
- **THEN** a conferência termina como não verificada, com zero linhas comparadas, e não como
  aprovada

### Requirement: A divergência dos tipos é medida pelo conteúdo

A conferência dos tipos SHALL comparar o que regerou com o versionado pela diferença de conteúdo,
em linhas acrescentadas e retiradas, e não pela posição de cada linha. Ela SHALL dizer quantas
linhas comparou, quantas só o banco tem e quantas só o versionado tem, e mostrar as primeiras de
cada lado. Diferença só de fim de linha SHALL não contar.

#### Scenario: Uma linha entra no meio dos tipos

- **WHEN** os tipos regerados são iguais aos versionados, a não ser por uma linha a mais no meio
- **THEN** a conferência falha e diz que o banco tem 1 linha que o versionado não tem, e que o
  versionado não tem nenhuma a mais
- **AND** as linhas que só mudaram de posição não entram na contagem

#### Scenario: A plataforma muda o que gera, sem o esquema mudar

- **WHEN** os tipos regerados trazem uma linha nova por tabela e a linha da versão trocada, sem
  nenhuma coluna, tabela, função ou política diferente
- **THEN** a conferência falha e conta as linhas novas e a linha trocada, de cada lado
- **AND** mostra essas linhas, para quem lê ver que nenhuma é de coluna nem de tabela

#### Scenario: Uma coluna muda no banco

- **WHEN** o esquema ganha uma coluna e os tipos versionados continuam os antigos
- **THEN** a conferência falha e mostra a linha da coluna entre as que só o banco tem

#### Scenario: Os tipos conferem

- **WHEN** os tipos regerados e os versionados só diferem no fim de linha
- **THEN** a conferência passa e diz quantas linhas conferiu

### Requirement: Uma rotina agendada mantém o banco de produção em uso

Uma rotina agendada SHALL fazer, todos os dias, 3 leituras no banco de produção pela chave
pública, sem depender de alguém lembrar, e SHALL dizer quantas leituras fez e quantas tiveram
sucesso. Quem mantém SHALL poder acioná-la à mão, na plataforma do CI e na própria máquina, com as
mesmas leituras e o mesmo resultado.

#### Scenario: A execução de cada dia

- **WHEN** chega o horário agendado do dia
- **THEN** a rotina faz 3 leituras no banco de produção
- **AND** a saída diz quantas leituras fez e quantas tiveram sucesso

#### Scenario: Acionada à mão

- **WHEN** quem mantém aciona a rotina fora do horário, na plataforma do CI ou na própria máquina
- **THEN** ela faz as mesmas 3 leituras e termina com o mesmo resultado da execução agendada

### Requirement: A leitura da rotina não traz dado pessoal e não escreve

A rotina SHALL só ler: nenhuma execução SHALL criar, alterar nem apagar linha. Cada leitura SHALL
pedir uma coluna só, o identificador da linha, de no máximo uma linha publicada das perguntas
frequentes, e nenhuma coluna de autoria, de nome ou de contato. A saída SHALL trazer só o código
da resposta e a contagem de linhas, e nunca o conteúdo recebido nem o valor da chave.

#### Scenario: O que cada leitura pede

- **WHEN** a rotina faz uma leitura
- **THEN** o pedido é de leitura, de uma coluna só, o identificador da linha, limitado a uma linha
  das perguntas frequentes
- **AND** nenhuma tabela com dado pessoal ou nome de pessoa é lida

#### Scenario: Nada é escrito

- **WHEN** a rotina termina, com sucesso ou com falha
- **THEN** nenhum pedido de criar, alterar ou apagar foi feito ao banco

#### Scenario: A saída não mostra conteúdo nem chave

- **WHEN** a rotina imprime o resultado de uma leitura, inclusive numa falha
- **THEN** a saída traz o código da resposta e a contagem de linhas
- **AND** nem o conteúdo recebido nem o valor da chave aparecem

### Requirement: A rotina termina vermelha quando não lê, e diz a causa

A rotina SHALL ter três resultados, com códigos de saída diferentes: executada, quando toda
leitura responde com sucesso, mesmo com zero linhas; falhou, com a causa (chave recusada, falha de
rede, tempo esgotado ou resposta inesperada); e não executada, quando falta a chave ou o endereço
do banco. Só a primeira SHALL ser verde. Execução agendada que não termina verde SHALL chegar como
aviso a quem mantém.

#### Scenario: O banco responde com a tabela vazia

- **WHEN** as 3 leituras respondem com sucesso e nenhuma linha
- **THEN** a rotina termina como executada, verde, e a saída diz que recebeu zero linhas

#### Scenario: O projeto está pausado

- **WHEN** o projeto do banco está pausado e as leituras não respondem com sucesso
- **THEN** a rotina termina como falhou, vermelha, com o código da resposta ou a causa de rede
- **AND** a saída lembra que o projeto pode estar pausado e aponta o guia de como retomá-lo

#### Scenario: A chave é recusada

- **WHEN** o banco responde recusando a chave
- **THEN** a rotina termina como falhou, com a causa "chave recusada"
- **AND** o valor da chave não aparece na saída

#### Scenario: A rede falha ou o tempo se esgota

- **WHEN** uma leitura não alcança o banco, ou não recebe resposta dentro do tempo limite
- **THEN** a rotina termina como falhou, com a causa "falha de rede" ou "tempo esgotado"

#### Scenario: A resposta não é a esperada

- **WHEN** uma leitura recebe outro código de resposta, ou um conteúdo que não é uma lista
- **THEN** a rotina termina como falhou, com a causa "resposta inesperada" e o código recebido
- **AND** o conteúdo recebido não aparece na saída

#### Scenario: Uma das leituras falha

- **WHEN** uma das 3 leituras falha e as outras têm sucesso
- **THEN** a rotina termina como falhou, vermelha
- **AND** a saída diz quantas das 3 tiveram sucesso

#### Scenario: Falta a chave ou o endereço

- **WHEN** a chave ou o endereço do banco não chegam, ou o endereço não está no formato esperado
- **THEN** a rotina termina como não executada, com erro, e nunca verde
- **AND** nenhum pedido é feito ao banco

#### Scenario: O aviso de uma execução vermelha

- **WHEN** uma execução agendada termina como falhou ou como não executada
- **THEN** a execução aparece vermelha na plataforma do CI
- **AND** a plataforma manda o aviso de falha à conta de quem mantém o agendamento, conforme as
  preferências de notificação dessa conta

### Requirement: As chaves do banco são revogáveis, e as antigas são recusadas

Todo acesso do portal ao banco por chave SHALL usar chaves que se revogam uma a uma, nos projetos de teste
e de produção, com a publicável como chave pública. Os dois projetos SHALL recusar as chaves do formato
antigo, inclusive a de serviço que chega junto com uma chave nova válida. Uma conferência SHALL medir isso,
sem mostrar valor de chave nem conteúdo do banco, e SHALL dizer quantas medidas fez.

#### Scenario: As chaves novas são aceitas

- **WHEN** a conferência usa a chave pública nova e a secreta nova de um projeto
- **THEN** o banco aceita as duas, cada uma no que o papel dela pode ler

#### Scenario: Alguém preenche a chave pública

- **WHEN** quem mantém preenche a variável da chave pública, que ainda leva o nome da chave antiga
- **THEN** o modelo do arquivo de ambiente diz que o valor é o da chave publicável

#### Scenario: Uma chave antiga é usada

- **WHEN** a chave pública antiga ou a chave de serviço antiga chega a um dos dois projetos
- **THEN** o banco recusa

#### Scenario: A chave de serviço antiga chega junto com a pública nova

- **WHEN** um pedido traz a chave pública nova e, como autorização, a chave de serviço antiga, e mira uma
  tabela que só a chave de serviço lê
- **THEN** o banco recusa

#### Scenario: Uma chave antiga ainda é aceita

- **WHEN** a conferência de depois da troca encontra uma chave antiga aceita, ou uma nova recusada
- **THEN** ela termina com erro e diz o projeto e qual medida saiu diferente do esperado
- **AND** nenhum valor de chave aparece na saída

#### Scenario: A medida não aconteceu

- **WHEN** falta uma chave ou um endereço, a rede falha ou o projeto está pausado
- **THEN** a conferência termina como não executada, com um código diferente do da falha
- **AND** a falta de resposta não conta como chave recusada

### Requirement: Os dados iniciais não trazem nome de pessoa

Os dados iniciais do banco NÃO SHALL trazer nome de pessoa da liga, e as tabelas de ligantes e de docentes
SHALL ficar sem linha nos dois projetos enquanto nenhuma página as ler. O passo para quem pede a retirada do
próprio nome SHALL estar escrito para quem mantém o portal.

#### Scenario: Os dados iniciais são carregados

- **WHEN** alguém carrega os dados iniciais num banco
- **THEN** nenhuma linha é criada nas tabelas de ligantes e de docentes

#### Scenario: Um nome volta aos dados iniciais

- **WHEN** uma mudança acrescenta aos dados iniciais linhas de ligantes ou de docentes
- **THEN** a suíte de testes fica vermelha

#### Scenario: Uma pessoa pede a retirada do próprio nome

- **WHEN** alguém da liga pede que o nome saia do portal
- **THEN** quem mantém acha, no guia do projeto, os lugares em que o nome mora e a contagem do banco que
  tem de dar zero
- **AND** o guia diz que o nome continua no histórico público do repositório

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

### Requirement: O papel da diretoria só vem de administrador

Uma conta autenticada SHALL ler, criar ou alterar conteúdo, e ler ou alterar mensagens, só com papel dado por
administrador, que é quem tem a chave de serviço, e guardado onde a própria conta não escreve. Papel, conta e sessão
SHALL ser conferidos a cada operação. Ela SHALL ser recusada se a conta não tem papel que abre o banco, está banida ou
marcada como apagada, ou se a sessão foi encerrada, por sair ou por trocar a senha, mesmo com o acesso ainda sem vencer.

#### Scenario: Uma conta comum tenta usar o banco

- **WHEN** uma conta autenticada sem papel tenta ler, criar ou alterar em qualquer coleção de conteúdo, ou
  ler ou alterar mensagens
- **THEN** o banco recusa cada operação, e nada muda
- **AND** a suíte tem uma célula de recusa por tabela e operação

#### Scenario: A conta tenta se promover

- **WHEN** uma conta escreve um papel nos dados que ela mesma pode editar
- **THEN** o banco continua recusando, como à conta sem papel

#### Scenario: O papel não está na lista

- **WHEN** a conta tem um papel que o banco não conhece, ou o de colaborador, que ainda não tem acesso definido
- **THEN** o banco recusa

#### Scenario: O papel é retirado com a sessão aberta

- **WHEN** o administrador retira o papel de uma conta que está com a sessão aberta
- **THEN** a operação seguinte dessa conta é recusada, sem esperar a sessão vencer

#### Scenario: A conta é banida com a sessão aberta

- **WHEN** o administrador bane uma conta com papel que está com a sessão aberta
- **THEN** a operação seguinte dessa conta é recusada, em cada tabela e operação
- **AND** quando o prazo do banimento vence, a conta volta a ser aceita

#### Scenario: A conta é marcada como apagada com a sessão aberta

- **WHEN** uma conta com papel e sessão aberta é marcada como apagada
- **THEN** a operação seguinte dessa conta é recusada, em cada tabela e operação, mesmo que o papel continue gravado

#### Scenario: A sessão foi encerrada, e alguém guardou o acesso

- **WHEN** a pessoa sai, ou troca a senha pelo link, e alguém que copiou o acesso de um aparelho dela fala direto com o banco
- **THEN** cada operação é recusada na hora, em cada tabela, sem esperar o acesso vencer
- **AND** a sessão que a pessoa abriu depois continua aceita

#### Scenario: A conta tem papel de administrador ou de editor

- **WHEN** uma conta com um desses papéis, nem banida nem apagada, com a sessão aberta, lê, cria ou altera conteúdo, ou lê e marca mensagens
- **THEN** o banco aceita
- **AND** a remoção definitiva continua recusada

### Requirement: Os dados iniciais só mexem nas próprias linhas e nunca em produção

Carregar os dados iniciais SHALL apagar e criar só as linhas que eles mesmos definem, por identificador fixo,
e NÃO SHALL tocar em linha criada por outra via. O comando do projeto que os carrega SHALL recusar o projeto
de produção antes de qualquer pedido ao banco.

#### Scenario: Há conteúdo de verdade no banco

- **WHEN** alguém carrega os dados iniciais num banco que tem linhas criadas pela diretoria
- **THEN** essas linhas continuam iguais

#### Scenario: Os dados iniciais são carregados duas vezes

- **WHEN** os dados iniciais são carregados duas vezes seguidas
- **THEN** a quantidade de linhas é a mesma depois da primeira e da segunda

#### Scenario: Alguém pede os dados iniciais em produção

- **WHEN** alguém manda carregar os dados iniciais no projeto de produção
- **THEN** o comando termina como não executado, e nenhum pedido chega ao banco

#### Scenario: Uma limpeza sem filtro volta aos dados iniciais

- **WHEN** uma mudança acrescenta aos dados iniciais uma remoção que não filtra pelos identificadores deles
- **THEN** a suíte de testes fica vermelha

### Requirement: Quem escreve no banco diz o projeto, e projeto trocado é recusado

Todo comando do projeto que carrega dados ou aplica migração SHALL pedir o projeto por extenso, sem padrão.
Antes de qualquer pedido, os comandos do banco SHALL conferir que o endereço de produção é o do projeto de
produção conhecido e que o de teste não é. Os testes de política SHALL fazer a mesma recusa.

#### Scenario: Falta o projeto

- **WHEN** alguém carrega dados ou aplica migração sem dizer o projeto, ou com um nome desconhecido
- **THEN** o comando termina como não executado, e diz as opções aceitas
- **AND** nenhum pedido é feito

#### Scenario: Os dois blocos do arquivo de ambiente foram trocados

- **WHEN** o endereço e as chaves de teste estão no lugar dos de produção, e os de produção no lugar dos de
  teste
- **THEN** a contagem, a retirada, a conferência das chaves, a verificação de acesso, a carga de dados e a
  migração terminam como não executadas
- **AND** nenhum pedido é feito a nenhum dos dois projetos

#### Scenario: A suíte de políticas aponta para produção

- **WHEN** o endereço de teste é o do projeto de produção
- **THEN** a suíte de políticas falha antes de criar conta ou linha

### Requirement: O banco só guarda endereço https

Toda coluna de endereço das coleções de conteúdo SHALL aceitar só endereço que começa com `https://`, ou ficar
vazia. A leitura pública de notícias SHALL devolver vazio no lugar de um endereço que não seja `https`, mesmo
que ele já esteja no banco.

#### Scenario: Alguém grava um endereço perigoso

- **WHEN** uma conta da diretoria, ou a chave de serviço, grava um endereço `javascript:` ou `http:` numa dessas
  colunas
- **THEN** o banco recusa a gravação

#### Scenario: Um endereço https ou vazio

- **WHEN** a coluna recebe um endereço `https://`, ou fica vazia
- **THEN** o banco aceita

#### Scenario: A leitura encontra um endereço fora do padrão

- **WHEN** a leitura de notícias recebe uma linha com endereço que não é `https`
- **THEN** a notícia é devolvida sem esse endereço

### Requirement: O público não lê a autoria

Quem visita o site sem entrar SHALL ler das coleções só as colunas concedidas uma a uma, e a coluna que aponta
a conta autora NÃO SHALL estar entre elas. Tabela nova SHALL nascer sem nenhuma concessão para o público nem
para as contas autenticadas.

#### Scenario: O público pede a autoria

- **WHEN** um pedido com a chave pública pede a coluna de autoria de uma linha publicada
- **THEN** o banco recusa

#### Scenario: O público lê o que está publicado

- **WHEN** um pedido com a chave pública pede as outras colunas de uma linha publicada
- **THEN** o banco devolve a linha

#### Scenario: Uma coluna nova

- **WHEN** uma migração acrescenta uma coluna a uma coleção sem concedê-la
- **THEN** o público não a lê

### Requirement: A verificação de acesso lê todo esquema que a API expõe

A verificação de acesso SHALL ler as tabelas, visões, funções, políticas e privilégios de todo esquema que a API do banco
expõe, além do esquema privado, e SHALL compará-los com a lista nominal. Esquema exposto que a verificação não conhece SHALL
fazê-la falhar. A saída SHALL dizer quais esquemas leu e quantos objetos achou em cada um.

#### Scenario: Uma tabela sem controle de acesso num esquema exposto que não é o principal

- **WHEN** o banco tem, num esquema exposto pela API além do principal, uma tabela sem controle de acesso por linha
- **THEN** a verificação falha e nomeia a tabela e o esquema

#### Scenario: A API passa a expor um esquema novo

- **WHEN** a API do banco expõe um esquema que a verificação não traz na sua lista de esquemas
- **THEN** a verificação falha e nomeia o esquema
- **AND** se não der para saber o que a API expõe, ela diz isso na saída e lê a lista que conhece, sem dizer que leu a
  lista do banco

#### Scenario: O banco sem defeito

- **WHEN** todo esquema exposto e o esquema privado estão iguais à lista nominal
- **THEN** a verificação termina verificada
- **AND** a saída cita cada esquema lido, com a contagem de objetos

### Requirement: A regra do papel vale para visão e para função

Visão num esquema exposto que o público ou uma conta alcança SHALL rodar com os direitos de quem consulta, para valerem as
políticas das tabelas. Visão materializada num esquema exposto SHALL não ser alcançável pelo público nem por conta.
Função num esquema exposto que roda com o poder do dono SHALL não ser executável pelo público nem por conta. A verificação
SHALL falhar em cada caso, mesmo com o objeto na lista nominal, salvo exceção nomeada com motivo.

#### Scenario: Uma visão roda com o poder do dono

- **WHEN** uma visão num esquema exposto, que o público ou uma conta autenticada pode ler, roda com os direitos do dono
- **THEN** a verificação falha e nomeia a visão, mesmo que ela conste na lista nominal

#### Scenario: Uma visão materializada aberta à API

- **WHEN** uma visão materializada num esquema exposto pode ser lida pelo público ou por uma conta autenticada
- **THEN** a verificação falha e nomeia a visão

#### Scenario: Uma função com o poder do dono, executável pela API

- **WHEN** uma função num esquema exposto roda com o poder do dono e pode ser executada pelo público ou por uma conta
  autenticada
- **THEN** a verificação falha e nomeia a função, mesmo que ela conste na lista nominal

#### Scenario: A exceção nomeada

- **WHEN** um desses objetos está na lista de exceções, com o motivo escrito
- **THEN** a verificação não falha por ele
- **AND** a saída o mostra como exceção, com o motivo

#### Scenario: Visão e função que respeitam as políticas

- **WHEN** a visão roda com os direitos de quem consulta, ou a função roda com os direitos de quem chama
- **THEN** a regra do papel não falha por elas

### Requirement: A verificação acusa a entrada GraphQL ligada

A verificação de acesso SHALL falhar quando a entrada GraphQL do banco estiver ligada, porque ela abre uma segunda porta
de leitura que a verificação não confere. A saída SHALL dizer, em todo resultado verificado, que a entrada GraphQL está
desligada.

#### Scenario: Alguém liga o GraphQL

- **WHEN** a entrada GraphQL é ligada no banco verificado
- **THEN** a verificação falha e diz que a entrada GraphQL está ligada

#### Scenario: O GraphQL desligado

- **WHEN** a entrada GraphQL está desligada e o resto do banco confere com a lista nominal
- **THEN** a verificação termina verificada
- **AND** a saída diz que a entrada GraphQL está desligada

### Requirement: Os dados de exemplo têm "exemplo" no nome e nunca chegam à produção

Todo arquivo com dados de exemplo SHALL ter "exemplo" no nome. Nenhum código que vai ao site publicado SHALL importar ou
nomear um arquivo de exemplo, nenhuma migração SHALL trazer dado marcado como exemplo, e o arquivo de exemplo do banco SHALL
ser carregado só no banco local e no projeto de teste. Uma verificação automática SHALL conferir isso em todo envio.

#### Scenario: Um código do site passa a ler um exemplo

- **WHEN** um arquivo do código que vai ao site publicado importa ou nomeia um arquivo de exemplo
- **THEN** a verificação fica vermelha e nomeia os dois arquivos

#### Scenario: Uma migração traz dado de exemplo

- **WHEN** uma migração traz a marca de exemplo, ou cita o arquivo de exemplo
- **THEN** a verificação fica vermelha e nomeia a migração

#### Scenario: O arquivo de exemplo é citado fora do lugar

- **WHEN** um arquivo fora da lista fechada de quem pode carregar dados de exemplo cita o arquivo de exemplo do banco
- **THEN** a verificação fica vermelha e nomeia o arquivo

#### Scenario: Nada fora do lugar

- **WHEN** nenhum desses casos acontece
- **THEN** a verificação fica verde
- **AND** a saída diz quantos arquivos do site, quantas migrações e quantas citações do arquivo de exemplo conferiu

#### Scenario: Alguém pede os dados de exemplo em produção

- **WHEN** alguém manda carregar os dados de exemplo no projeto de produção
- **THEN** o comando termina como não executado, e nenhum pedido chega ao banco

#### Scenario: Os dados de exemplo são carregados meses depois

- **WHEN** os dados de exemplo são carregados em qualquer data
- **THEN** o evento de exemplo futuro tem data depois do dia da carga, e o passado, antes

### Requirement: A notícia tem uma categoria fechada e uma fonte opcional, que o público lê e não grava

Toda notícia SHALL ter uma categoria, entre exatamente dois valores, um para as notícias da liga e outro para as do campo
dos cuidados paliativos no geral, e MAY ter uma fonte, em texto curto. O público SHALL ler as duas só nas notícias
publicadas e não arquivadas, e NÃO SHALL gravá-las. O verificador de acesso SHALL conhecer as duas pelo nome, e os tipos
SHALL descrevê-las.

#### Scenario: Uma notícia sem categoria ou com categoria desconhecida

- **WHEN** alguém com permissão de escrita grava uma notícia sem categoria, ou com um valor fora dos dois
- **THEN** o banco recusa a gravação

#### Scenario: O público lê a categoria e a fonte

- **WHEN** quem visita lê, com a chave publicável, uma notícia publicada e não arquivada
- **THEN** recebe a categoria e a fonte dela

#### Scenario: O público tenta gravar

- **WHEN** quem visita tenta, com a chave publicável, inserir uma notícia ou alterar a categoria ou a fonte de uma
- **THEN** o banco recusa, e nada muda

#### Scenario: O verificador e os tipos

- **WHEN** o verificador de acesso roda no banco local e no projeto de teste
- **THEN** termina VERIFICADO, com a concessão de leitura das duas colunas na lista nominal
- **AND** os tipos conferem com o esquema

#### Scenario: Os dados de exemplo

- **WHEN** os dados de exemplo são carregados
- **THEN** há notícias de exemplo nas duas categorias, marcadas como exemplo, e carregar de novo não muda a quantidade de
  linhas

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

### Requirement: A autoria e a identidade da linha são do banco

Nas onze coleções de conteúdo, o identificador, a data de criação, a data de alteração e a autoria SHALL ser preenchidos pelo banco. Uma
conta com papel que tente gravar qualquer um deles, ao criar ou ao alterar, SHALL ser recusada com erro. A linha criada por uma conta
SHALL ter essa conta como autora.

#### Scenario: Criar em nome de outra pessoa

- **WHEN** uma conta com papel cria uma linha dizendo que a autora é outra conta
- **THEN** o banco recusa, e a linha não existe

#### Scenario: Trocar a autoria de uma linha que existe

- **WHEN** uma conta com papel tenta alterar a autoria, a data de criação, a de alteração ou o identificador de uma linha
- **THEN** o banco recusa, e a linha continua igual
- **AND** a suíte tem uma célula de recusa por coleção, coluna e operação

#### Scenario: Criar sem dizer a autoria

- **WHEN** uma conta com papel cria uma linha só com os campos de conteúdo
- **THEN** o banco aceita, e a autora é essa conta

#### Scenario: Arquivar um álbum

- **WHEN** uma conta com papel arquiva um álbum da galeria
- **THEN** o álbum e as fotos dele são arquivados, como antes

### Requirement: Da mensagem recebida, a diretoria só muda a situação

Uma conta com papel SHALL poder alterar numa mensagem recebida só a situação dela. Nome, e-mail, assunto, texto e data de recebimento
NÃO SHALL ser alteráveis por conta nenhuma.

#### Scenario: Marcar como lida

- **WHEN** uma conta com papel marca uma mensagem como lida
- **THEN** o banco aceita

#### Scenario: Alterar o que a pessoa escreveu

- **WHEN** uma conta com papel tenta alterar o nome, o e-mail, o assunto, o texto ou a data de recebimento de uma mensagem
- **THEN** o banco recusa, e a mensagem continua igual

### Requirement: A descrição e o local do evento têm tamanho máximo

O banco SHALL recusar a descrição de evento com mais de 2.000 caracteres e o local com mais de 200, de qualquer origem. Os dois SHALL
continuar opcionais.

#### Scenario: Acima do limite

- **WHEN** alguém com permissão de escrita, ou a chave de serviço, grava uma descrição de 2.001 caracteres ou um local de 201
- **THEN** o banco recusa a gravação

#### Scenario: No limite ou sem texto

- **WHEN** a descrição tem 2.000 caracteres, o local tem 200, ou os dois faltam
- **THEN** o banco aceita

### Requirement: A contagem de tentativas guarda só resumos, por 24 horas

O banco SHALL contar as tentativas só por resumos feitos com um sal secreto, que não está no banco, e nunca pelo e-mail ou pelo endereço.
Só o site SHALL conseguir contar: sem a prova registrada, a chamada SHALL ser recusada antes de qualquer cálculo ou escrita. Cada contagem
SHALL apagar os registros com mais de 24 horas, e a quantidade guardada SHALL ter um teto. O público NÃO SHALL ler, alterar nem apagar os
registros.

#### Scenario: O que fica guardado

- **WHEN** alguém tenta entrar no painel, pede o link de troca ou envia uma senha nova
- **THEN** o banco guarda resumos e o momento, sem e-mail, endereço, código do link nem resultado da tentativa

#### Scenario: Registros vencidos

- **WHEN** uma tentativa é contada e há registros com mais de 24 horas
- **THEN** eles são apagados em definitivo

#### Scenario: O público tenta ler ou apagar

- **WHEN** um pedido com a chave pública, ou de uma conta com papel, tenta ler, alterar ou apagar os registros
- **THEN** o banco recusa

#### Scenario: Alguém chama a contagem direto, sem o site

- **WHEN** alguém com a chave pública chama a contagem com resumos inventados, sem a prova ou com uma prova errada
- **THEN** a chamada é recusada, e nada é gravado nem apagado
- **AND** nenhuma outra pessoa fica impedida de entrar

#### Scenario: Muitas chamadas para apagar as tentativas de alguém

- **WHEN** alguém com a chave pública repete a chamada mais vezes do que o teto de registros
- **THEN** as tentativas recentes de outra pessoa continuam contando, e o limite dela não zera

#### Scenario: O verificador de acesso

- **WHEN** a verificação de acesso roda no banco local e no projeto de teste
- **THEN** termina verificada, e mostra a contagem como exceção nomeada, com o motivo de ser aberta ao público
- **AND** a forma antiga da contagem, sem a prova, não existe mais

### Requirement: Cada ambiente registra a prova do próprio segredo

O banco SHALL guardar, para cada ambiente do site que o usa, só o resumo da prova derivada do segredo daquele ambiente, com um rótulo. O
registro SHALL ser feito por um comando que diz o projeto por extenso e não mostra o segredo nem a prova. Sem registro, ninguém
SHALL entrar.

#### Scenario: O registro

- **WHEN** quem mantém registra a prova de um ambiente
- **THEN** o banco guarda o rótulo e o resumo, a saída não traz o segredo nem a prova, e o site daquele ambiente passa a contar tentativas

#### Scenario: Dois ambientes no mesmo banco

- **WHEN** dois ambientes com segredos diferentes usam o mesmo banco, cada um registrado
- **THEN** os dois contam tentativas, e apagar o registro de um não afeta o outro

#### Scenario: O segredo mudou sem registro novo

- **WHEN** o segredo do site é trocado e a prova nova não foi registrada
- **THEN** ninguém entra, e a tela diz que não foi possível entrar agora

#### Scenario: Alguém tenta ler ou trocar o registro

- **WHEN** um pedido com a chave pública, ou de uma conta com papel, tenta ler, criar, alterar ou apagar um registro
- **THEN** o banco recusa

#### Scenario: Produção

- **WHEN** o comando é pedido para o projeto de produção sem a chave no terminal
- **THEN** termina como não executado, com zero pedidos

### Requirement: No banco, a foto e a descrição andam juntas

O banco SHALL recusar uma notícia com foto e sem descrição, ou com descrição e sem foto. A descrição SHALL ter de 1 a 200 caracteres, e não só espaços. A mesma
foto NÃO SHALL servir a duas notícias. O endereço de imagem antigo NÃO SHALL existir no banco, e a retirada dele SHALL ser recusada enquanto houver algum valor gravado.

#### Scenario: Só um dos dois

- **WHEN** uma conta da diretoria grava, direto no banco, só a foto, só a descrição, uma descrição só de espaços ou uma de 201 caracteres
- **THEN** o banco recusa cada uma

#### Scenario: A mesma foto em duas notícias

- **WHEN** uma conta da diretoria grava numa notícia a foto que outra já usa
- **THEN** o banco recusa

#### Scenario: O endereço de imagem antigo

- **WHEN** quem visita pede a coluna antiga de imagem, ou uma conta da diretoria tenta gravar nela, direto no banco
- **THEN** o banco responde que ela não existe, e nada é gravado

#### Scenario: Ainda há um endereço antigo gravado

- **WHEN** a retirada da coluna roda num banco em que uma notícia tem valor nela
- **THEN** ela para com uma mensagem que diz quantas notícias têm valor, sem mostrar nenhum
- **AND** a coluna, os valores e a lista de migrações ficam como estavam

#### Scenario: A versão anterior do portal

- **WHEN** o banco já mudou, e o portal no ar ainda é o de antes
- **THEN** as páginas e o painel dessa versão continuam funcionando

### Requirement: A verificação de acesso lê também o armazenamento

A verificação de acesso SHALL ler os baldes de arquivos, com a visibilidade, o tamanho e os tipos aceitos, e as regras de acesso aos arquivos, e SHALL
compará-los com a lista nominal, pelo que sobra e pelo que falta. Balde público SHALL fazê-la falhar. A saída SHALL dizer quantos baldes e quantas regras leu.

#### Scenario: Um balde aberto

- **WHEN** um balde passa a ser público, aceita outro tipo de arquivo ou um tamanho maior que o da lista
- **THEN** a verificação falha e nomeia o balde

#### Scenario: Uma regra a mais ou a menos

- **WHEN** alguém cria ou apaga, pelo painel da hospedagem, uma regra de acesso aos arquivos
- **THEN** a verificação falha e nomeia a regra e quem ela alcança

#### Scenario: O armazenamento sem defeito

- **WHEN** os baldes e as regras são os da lista nominal
- **THEN** a verificação termina verificada, com a contagem dos dois

### Requirement: O tipo, o fim e a observação do evento são opcionais e têm limite no banco

O banco SHALL guardar no evento o tipo, até 60 caracteres, a observação, até 120, e a data e hora do fim, que SHALL ser depois da do início. Os três SHALL ser
opcionais. Texto vazio ou só com espaços SHALL ser recusado, de qualquer origem. O público SHALL ler os três nos eventos publicados e NÃO SHALL gravá-los; só a
diretoria os grava. A versão do portal anterior a eles SHALL continuar funcionando com o banco já mudado.

#### Scenario: Acima do limite ou vazio

- **WHEN** alguém com permissão de escrita, ou a chave de serviço, grava um tipo de 61 caracteres, uma observação de 121, ou um dos dois só com espaços
- **THEN** o banco recusa a gravação

#### Scenario: No limite ou sem valor

- **WHEN** o tipo tem 60 caracteres, a observação tem 120, ou os três faltam
- **THEN** o banco aceita

#### Scenario: O fim que não é depois do início

- **WHEN** alguém grava um evento com o fim igual ao início ou antes dele
- **THEN** o banco recusa a gravação

#### Scenario: Quem lê e quem grava

- **WHEN** um visitante, uma conta sem papel e uma conta da diretoria tentam ler e gravar os três campos
- **THEN** o visitante lê só os dos eventos publicados, e só a conta da diretoria grava

#### Scenario: O portal de antes com o banco de agora

- **WHEN** a versão do portal anterior a esta mudança lê os eventos e as notícias com o banco já mudado
- **THEN** as páginas mostram o mesmo de antes

#### Scenario: A verificação de acesso

- **WHEN** a verificação de acesso compara o banco com a lista escrita
- **THEN** os três campos estão nela, sem sobra nem falta, e um acesso a mais ou a menos a deixa vermelha

### Requirement: O banco guarda um edital no site e um à espera, e só mostra o do site

O banco SHALL guardar no máximo um edital no site e um à espera, cada um inteiro (número, arquivo e tamanho) ou vazio, e SHALL recusar número fora da forma
`02/2026`, tamanho acima de 3,5 MB e o mesmo arquivo nos dois lugares. Quem visita SHALL ler só o do site e abrir só o arquivo dele. O armazenamento SHALL ser
fechado, aceitar só PDF até esse tamanho e recusar apagar um arquivo em uso.

#### Scenario: Quem visita pergunta pelo que está à espera

- **WHEN** alguém sem conta pede ao banco os dados do edital à espera, ou ao armazenamento o arquivo dele, com o nome certo
- **THEN** o banco e o armazenamento recusam

#### Scenario: Um edital pela metade

- **WHEN** uma gravação deixa um dos dois lugares só com parte dos três dados
- **THEN** o banco recusa, e nada muda

#### Scenario: Um segundo edital no site

- **WHEN** alguém da diretoria tenta criar outra linha ou apagar a que existe, direto no banco
- **THEN** o banco recusa

#### Scenario: Apagar um arquivo em uso

- **WHEN** alguém da diretoria tenta apagar ou gravar por cima do arquivo que está no site ou à espera
- **THEN** o armazenamento recusa, e o arquivo continua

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
