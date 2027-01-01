# fundacao-e-ci Specification

## Purpose
O esqueleto do portal e o portão automático que o protege: o projeto Next.js com TypeScript
estrito, as verificações que rodam na máquina de quem escreve e no CI, e a página provisória que
prova que o caminho do código até o ar funciona.

## Requirements

### Requirement: Uma verificação local reúne todas as conferências

O projeto SHALL oferecer um comando único que roda todas as conferências de qualidade e para na
primeira que falhar, para que ninguém precise lembrar a lista nem a ordem.

#### Scenario: Quem escreve roda a verificação antes de propor

- **WHEN** alguém roda `npm run verificar`
- **THEN** as conferências rodam em sequência
- **AND** a primeira que falhar interrompe a execução e diz o que encontrou

### Requirement: O CI é o portão, e não avisa sem barrar

Toda alteração proposta SHALL passar pelo job `Verificacoes`, sem nenhuma etapa que avise e deixe
passar, e a `main` SHALL recusar incorporação com ele vermelho. Ele SHALL reunir jobs que rodam ao
mesmo tempo, e só fica verde com todos verdes: o que esta spec atribui a ele roda num deles. As
conferências que precisam de segredo SHALL rodar em jobs à parte, só sobre a versão principal, também
sem nenhuma etapa que avise e deixe passar.

#### Scenario: Alteração proposta com verificação vermelha

- **WHEN** uma alteração proposta quebra qualquer das verificações do job `Verificacoes`
- **THEN** o job `Verificacoes` fica vermelho
- **AND** o botão de incorporar fica bloqueado, sem dispensa para administrador

#### Scenario: Um dos jobs reunidos não termina

- **WHEN** um dos jobs que o `Verificacoes` reúne falha, é cancelado, é pulado ou passa do tempo
- **THEN** o `Verificacoes` fica vermelho e nomeia o job, e nunca aparece como pulado

#### Scenario: Nenhum teste fica de fora da divisão

- **WHEN** um grupo de testes de ponta a ponta, ou da suíte do painel, não está em nenhum dos jobs, ou está em dois
- **THEN** a suíte de testes fica vermelha e nomeia o grupo

#### Scenario: A soma das partes não dá a suíte inteira

- **WHEN** a soma dos casos que passaram e dos pulados nas partes, de ponta a ponta ou do painel, é diferente da suíte inteira, ou uma parte não diz quantos rodou
- **THEN** o `Verificacoes` fica vermelho e diz as duas quantidades

#### Scenario: As conferências com segredo numa alteração proposta

- **WHEN** o CI roda sobre uma alteração proposta
- **THEN** os jobs de conferência que recebem segredo, e o job sem segredo que prepara o que eles
  leem, aparecem como pulados, e não como verdes
- **AND** o job `Verificacoes` roda inteiro, sem eles
- **AND** a rotina agendada do banco, que também recebe segredo, não roda sobre alteração proposta:
  não aparece, nem como pulada nem como verde

#### Scenario: Conferência com segredo falha na versão principal

- **WHEN** a versão principal recebe uma incorporação e uma conferência que precisa de segredo
  falha
- **THEN** o job daquela conferência fica vermelho na execução da versão principal
- **AND** a falha diz o que encontrou, sem mostrar valor de segredo

#### Scenario: Conferência com segredo sem o segredo

- **WHEN** um job com segredo roda na versão principal e o segredo de que ele precisa não chega
- **THEN** a conferência que usa esse segredo termina como não verificada, e o job fica vermelho
- **AND** nenhum job com segredo fica verde sem ter recebido o seu segredo

### Requirement: Acessibilidade e responsividade medidas, não prometidas

Toda página entregue SHALL ser medida automaticamente quanto a violações de acessibilidade e a
rolagem horizontal, com o resultado expresso em número. A medição SHALL rodar também no motor de
navegador que todo navegador do iPhone usa, em 390 e 1280 px.

#### Scenario: Teste de ponta a ponta roda sobre as páginas

- **WHEN** o CI roda os testes de ponta a ponta
- **THEN** o axe-core acusa zero violações
- **AND** nenhuma página tem rolagem horizontal em 360, 390, 430, 480, 768, 1024 e 1280 px

#### Scenario: O motor do iPhone

- **WHEN** o CI roda os testes de ponta a ponta
- **THEN** cada página da lista única, com o site publicado, e a raiz com o site não publicado são
  abertas também no motor do iPhone, em 390 e 1280 px, com zero violações de acessibilidade e
  nenhuma rolagem horizontal
- **AND** em 390 px, com o menu lateral aberto, não há violação de acessibilidade dentro dele
- **AND** a saída diz quantas páginas mediu em cada largura nesse motor

#### Scenario: Um defeito só no motor do iPhone

- **WHEN** uma página passa a ter rolagem horizontal ou violação de acessibilidade no motor do
  iPhone
- **THEN** o job `Verificacoes` fica vermelho, nomeando a página, a largura e o motor
- **AND** se o defeito estiver registrado como exceção, pela página, pela largura, pelo motor e pelo
  elemento, com o destino de correção, só ele deixa de reprovar, e a saída o imprime com o destino
- **AND** qualquer outro defeito, inclusive na mesma página e no mesmo motor, reprova

### Requirement: Desempenho medido contra a versão compilada

O CI SHALL medir desempenho e acessibilidade por página com o Lighthouse, sempre contra a versão
compilada, e SHALL reprovar quando a nota cair abaixo do limiar.

#### Scenario: Uma imagem pesada entra no projeto

- **WHEN** o Lighthouse roda sobre a versão compilada
- **THEN** reprova se o desempenho ficar abaixo de 90 ou a acessibilidade abaixo de 95
- **AND** o limiar não é baixado para fazer a medição passar

### Requirement: Página provisória enquanto o site não está publicado

Enquanto o site não está publicado, o portal SHALL mostrar na raiz e no endereço próprio dela uma
página provisória que identifica a liga e oferece os canais que já funcionam, com a mesma aparência
e o mesmo texto de antes do interruptor, sem o cabeçalho e sem o rodapé das páginas públicas. Todo
outro endereço de página SHALL levar à raiz por redirecionamento temporário. Com o site publicado, a
raiz SHALL mostrar a página inicial, e não a página provisória.

#### Scenario: Visitante abre o endereço do portal

- **WHEN** uma pessoa abre a raiz do site com o site não publicado
- **THEN** recebe status 200 e vê a logo da liga, a frase "Portal em construção", o nome da liga e
  os canais de Instagram e e-mail, com `/` na barra do navegador
- **AND** não vê o cabeçalho, o menu nem o rodapé das páginas públicas
- **AND** nenhuma rota promete página que ainda não existe

#### Scenario: Visitante abre outro endereço com o site não publicado

- **WHEN** uma pessoa abre qualquer outro endereço de página com o site não publicado, exista a
  página ou não, como `/sobre`, `/processo-seletivo` ou `/endereco-que-nao-existe`
- **THEN** a primeira resposta é um redirecionamento temporário (307) cujo destino é a raiz
- **AND** o navegador chega à raiz e mostra a página provisória

#### Scenario: A ferramenta interna fica escondida

- **WHEN** uma pessoa abre `/vitrine` com o site não publicado
- **THEN** é redirecionada temporariamente para a raiz e vê a página provisória, sem nenhum
  componente da vitrine

#### Scenario: O endereço próprio da página provisória

- **WHEN** uma pessoa abre `/em-construcao` com o site não publicado
- **THEN** recebe status 200 e vê a página provisória, sem redirecionamento

#### Scenario: A raiz com o site publicado

- **WHEN** uma pessoa abre a raiz com o site publicado
- **THEN** recebe status 200 e vê a página inicial, com o cabeçalho, o hero e o rodapé, com `/` na
  barra do navegador
- **AND** não vê a frase "Portal em construção"

### Requirement: O segredo só chega a código já revisado

O CI SHALL entregar segredo só a job que roda sobre a versão principal, depois da incorporação, e
cuja instalação de dependências não executa script de instalação. A plataforma do CI SHALL recusar
o segredo à execução de qualquer outro ramo, mesmo quando a alteração proposta muda o próprio fluxo
do CI.

#### Scenario: Alteração proposta não recebe segredo

- **WHEN** o CI roda sobre uma alteração proposta
- **THEN** nenhum passo recebe segredo
- **AND** a configuração do job que roda nela não cita segredo nenhum

#### Scenario: Um fluxo alterado pede o segredo

- **WHEN** uma alteração proposta muda o fluxo do CI para pedir o segredo num ramo que não é a
  versão principal
- **THEN** a plataforma do CI não entrega o segredo àquela execução

#### Scenario: A instalação do job com segredo

- **WHEN** o job com segredo instala as dependências
- **THEN** nenhum script de instalação de dependência roda
- **AND** as ferramentas que as conferências com segredo usam estão disponíveis, e as conferências
  terminam com o mesmo resultado que teriam com a instalação completa

### Requirement: O CI roda com as permissões mínimas

Todo fluxo do CI, o das verificações e cada um dos agendados, SHALL declarar só a permissão de ler o conteúdo
do repositório, e nenhum job SHALL ampliá-la. A cópia do código feita no CI SHALL não guardar a
credencial da execução depois de baixar o código.

#### Scenario: Um passo tenta escrever no repositório

- **WHEN** um passo do CI tenta escrever no repositório com a credencial da execução
- **THEN** a plataforma recusa, porque a credencial só lê

#### Scenario: Um passo procura a credencial na cópia do código

- **WHEN** um passo posterior ao download lê a configuração do Git da cópia do código
- **THEN** não encontra credencial guardada

#### Scenario: O fluxo agendado, lido na configuração

- **WHEN** alguém lê a configuração de qualquer fluxo agendado, o da rotina do banco ou o do aviso semanal dos pacotes
- **THEN** ele declara só a permissão de ler o conteúdo do repositório, e nenhum job dele a amplia
- **AND** a cópia do código que ele faz não guarda a credencial da execução

### Requirement: Toda ação externa do CI é presa por versão imutável

Toda ação externa usada pelo CI SHALL ser referida pelo identificador completo do commit, com a
versão legível num comentário na mesma linha. Uma verificação, que roda na máquina e no CI, SHALL
acusar com arquivo e linha toda referência por etiqueta, ramo ou sem o comentário, e SHALL dizer
quantas referências conferiu.

#### Scenario: Uma ação presa por etiqueta

- **WHEN** um fluxo do CI refere uma ação externa por etiqueta de versão ou por ramo
- **THEN** a verificação falha e nomeia o arquivo e a linha
- **AND** diz quantas referências conferiu e quantas estão fora da regra

#### Scenario: Uma ação presa sem a versão no comentário

- **WHEN** uma ação externa é referida pelo commit, sem a versão num comentário na mesma linha
- **THEN** a verificação falha e nomeia o arquivo e a linha

#### Scenario: Todas as ações presas

- **WHEN** toda ação externa está presa pelo commit, com a versão no comentário
- **THEN** a verificação passa e diz quantos arquivos de fluxo leu e quantas referências conferiu
- **AND** a ação do próprio repositório, se houver, é aceita e contada à parte

#### Scenario: Nenhum fluxo encontrado

- **WHEN** a verificação não encontra nenhum arquivo de fluxo do CI
- **THEN** ela termina como não verificada, com erro, e não como aprovada

#### Scenario: A referência vem na forma compacta

- **WHEN** um fluxo do CI refere uma ação externa por etiqueta dentro de uma lista ou de um mapa
  escritos numa linha só
- **THEN** a verificação falha e nomeia o arquivo e a linha, como na forma de várias linhas

#### Scenario: A forma compacta se espalha por várias linhas

- **WHEN** um fluxo do CI refere uma ação dentro de uma lista ou de um mapa compactos que abrem numa
  linha e fecham em outra
- **THEN** a verificação falha e nomeia o arquivo e a linha, mesmo que a ação esteja presa pelo commit
- **AND** a referência nunca deixa de ser contada em silêncio

#### Scenario: A ação do próprio repositório fica fora da pasta de sempre

- **WHEN** um fluxo usa uma ação do próprio repositório guardada em qualquer pasta, e essa ação
  refere uma ação externa por etiqueta
- **THEN** a verificação lê a definição dessa ação, falha e nomeia o arquivo e a linha dela

### Requirement: A busca de segredo cobre tudo o que o envio publica

O projeto SHALL oferecer uma busca de segredo que quem commita roda antes de cada commit e de cada
envio ao repositório remoto, sem o gerenciador de pacotes e com o Git só para leitura. Ela SHALL
examinar cada commit ainda não enviado à versão principal remota e as mudanças da árvore de trabalho
que ainda vão entrar num commit, procurando o formato de uma chave real, e não o prefixo solto. Cada
formato SHALL exigir um comprimento mínimo depois do prefixo, e nunca um comprimento exato.

#### Scenario: Chave num commit intermediário

- **WHEN** um commit ainda não enviado acrescenta uma chave no formato real, e um commit seguinte a
  apaga
- **THEN** a busca falha e nomeia o commit, o arquivo, a linha e o formato

#### Scenario: Chave na árvore de trabalho

- **WHEN** um arquivo rastreado alterado, ou um arquivo não rastreado que não está ignorado, tem uma
  chave no formato real e ainda não entrou em commit
- **THEN** a busca falha e nomeia o arquivo, a linha e o formato

#### Scenario: Chave mais longa que o formato publicado

- **WHEN** um arquivo a enviar tem uma chave com o prefixo de um formato conhecido e mais
  caracteres do que o formato publicado
- **THEN** a busca falha e nomeia o arquivo, a linha e o formato
- **AND** o número de caracteres da saída é o do trecho achado inteiro

#### Scenario: Texto que só cita o formato

- **WHEN** um arquivo cita o prefixo de uma chave, ou a própria expressão do formato, sem o
  comprimento de uma chave real
- **THEN** a busca não acusa esse arquivo

#### Scenario: O link compartilhável da homologação

- **WHEN** um commit ainda não enviado, um arquivo da árvore de trabalho ou um texto de mensagem já
  gravado para o envio traz o parâmetro do link compartilhável da homologação seguido de um valor
- **THEN** a busca falha como faz com uma chave, sem mostrar o valor
- **AND** um texto que só cita o nome do parâmetro não é acusado

#### Scenario: Chave dentro de arquivo binário

- **WHEN** um arquivo binário a enviar traz, em texto não comprimido, uma chave no formato real
- **THEN** a busca falha e nomeia o arquivo
- **AND** o limite do conteúdo comprimido fica declarado na documentação de segurança

#### Scenario: Sem a referência da versão principal remota

- **WHEN** a máquina não tem a referência local da versão principal remota, ou o Git falha
- **THEN** a busca termina como não verificada, com um código de saída diferente do de achado e do
  de nada achado

#### Scenario: Chave gravada com dois bytes por caractere

- **WHEN** um arquivo a enviar, gravado inteiro em UTF-16, de qualquer ordem de bytes, com ou sem a
  marca de ordem no começo, traz uma chave no formato real
- **THEN** a busca falha e nomeia o arquivo, a linha e o formato
- **AND** o limite do trecho em UTF-16 dentro de um arquivo que, no todo, não é UTF-16 fica declarado
  na documentação de segurança

#### Scenario: Chave no nome do arquivo

- **WHEN** o nome ou o caminho de um arquivo a enviar contém uma chave no formato real
- **THEN** a busca falha e diz que o achado está no nome, sem mostrar o valor

#### Scenario: Chave no nome e no conteúdo do mesmo arquivo

- **WHEN** um arquivo a enviar tem uma chave no nome e outra no conteúdo
- **THEN** a busca traz os dois achados, e cada um diz se está no nome ou no conteúdo
- **AND** a linha do achado do conteúdo é a do conteúdo, e o nome do arquivo não aparece em nenhum dos
  dois

### Requirement: A busca de segredo diz o que achou sem mostrar o valor

A busca SHALL dizer quantos commits, arquivos, linhas e formatos examinou, e quantos achados teve.
Cada achado SHALL trazer o commit ou a árvore, o arquivo, a linha e o formato, com o valor trocado
pela marca de mascarado e o número de caracteres. Achado, não verificado e nada achado SHALL ter
códigos de saída diferentes.

#### Scenario: Um achado

- **WHEN** a busca encontra uma chave
- **THEN** a saída traz a marca de mascarado com o número de caracteres, e nenhum trecho do valor
- **AND** termina com o código de achado
- **AND** manda tirar o valor e trocar a chave, mesmo que ela ainda não tenha entrado em commit

#### Scenario: Nada achado

- **WHEN** a busca examina tudo o que vai ser enviado e não encontra chave
- **THEN** termina com código 0 e diz quantos commits, arquivos, linhas e formatos examinou

#### Scenario: Nada a enviar

- **WHEN** não há commit à frente da versão principal remota nem mudança na árvore de trabalho
- **THEN** a saída diz que examinou 0 commits e 0 arquivos, com essas palavras, e termina com
  código 0

### Requirement: Nenhum código de dependência roda antes do segredo

Em todo job que recebe segredo, os passos anteriores ao primeiro que o recebe SHALL ser só estes:
baixar o código sem guardar a credencial, preparar o ambiente de execução na versão fixada e sem
cache, instalar as dependências sem script de instalação, ou baixar um anexo feito por um job sem
segredo, com ação presa. Nenhum passo anterior SHALL rodar código de dependência nem do build. O
build SHALL ser feito só em job sem segredo.

#### Scenario: O job da chave de serviço, lido na configuração

- **WHEN** alguém lê a configuração do job que recebe a chave de serviço
- **THEN** antes do passo da chave só há baixar o código, preparar o ambiente e baixar o anexo do
  build
- **AND** o job não instala dependência nem compila, e o passo da chave só lê os arquivos do build,
  sem executá-los

#### Scenario: O job dos tipos do banco, lido na configuração

- **WHEN** alguém lê a configuração do job que recebe o token do banco
- **THEN** antes do passo do token só há baixar o código, preparar o ambiente e instalar as
  dependências sem script de instalação

#### Scenario: O build que o job da chave lê

- **WHEN** a versão principal recebe uma incorporação
- **THEN** o build que a barreira da chave varre é feito num job sem nenhum segredo e chega ao job
  da chave como anexo da mesma execução

#### Scenario: O anexo do build não chega

- **WHEN** o job da chave roda e o anexo do build falta ou vem vazio
- **THEN** o job fica vermelho, com a conferência como não verificada, e não verde

### Requirement: Cada segredo fica sozinho no seu job e no seu ambiente

Cada segredo do CI SHALL ficar num ambiente próprio, que a plataforma do CI só entrega à versão
principal, e SHALL ser citado por um job só. Nenhum job SHALL ter acesso a mais de um segredo.

#### Scenario: A configuração dos jobs com segredo

- **WHEN** alguém lê a configuração do CI
- **THEN** cada job que cita segredo cita um só, e usa um ambiente que não guarda nenhum outro
- **AND** o job que roda código de dependência com o token do banco não tem acesso à chave de
  serviço

#### Scenario: A configuração da plataforma

- **WHEN** o Gabriel confere a configuração do repositório depois do primeiro push verde
- **THEN** cada ambiente tem um segredo só e a regra só da versão principal
- **AND** o nível do repositório e o da organização não têm nenhum segredo

### Requirement: As specs da ferramenta de especificação são validadas no portão

O job `Verificacoes` e a verificação local SHALL validar, em modo estrito, todas as specs e todas
as changes em andamento, com a versão da ferramenta de especificação presa no projeto. A validação
SHALL falhar também por aviso, e SHALL dizer quantos itens validou.

#### Scenario: Uma spec inválida numa alteração proposta

- **WHEN** uma alteração proposta traz uma spec ou uma change inválida, como um requisito sem
  cenário
- **THEN** o job `Verificacoes` fica vermelho, nomeando o item
- **AND** o botão de incorporar fica bloqueado

#### Scenario: Um aviso em modo estrito

- **WHEN** um cenário não tem o gatilho ou o resultado, o que a ferramenta trata como aviso
- **THEN** a validação falha do mesmo jeito

#### Scenario: Tudo válido

- **WHEN** todas as specs e changes são válidas
- **THEN** a validação passa e diz quantos itens validou e quantos falharam

#### Scenario: A ferramenta conta falha e termina sem erro

- **WHEN** a ferramenta diz que pelo menos um item falhou, mas termina com código de sucesso
- **THEN** a validação falha, e diz quantos itens falharam

#### Scenario: A versão da ferramenta

- **WHEN** a validação roda no CI ou na máquina
- **THEN** ela usa a versão presa no projeto, igual à versão documentada para quem mantém
- **AND** se a versão instalada for diferente da presa no projeto, ela termina como não verificada,
  com erro, dizendo as duas versões

### Requirement: Os prints das páginas públicas acompanham cada execução

O job `Verificacoes` SHALL guardar, como anexo baixável de cada execução em que os passos
anteriores passam, um print de página inteira de cada página da lista única de páginas públicas,
com o site publicado, em 390 e 1280 px, com todas as imagens da página carregadas.
A saída SHALL dizer quantas páginas, larguras e prints fez. Página que não responde SHALL deixar o
job vermelho.

#### Scenario: Uma execução sobre uma alteração proposta

- **WHEN** o CI roda sobre uma alteração proposta e as verificações anteriores passam
- **THEN** a execução traz o anexo dos prints, com o número de páginas da lista vezes 2 arquivos
- **AND** a saída diz o número de páginas, de larguras e de prints

#### Scenario: Uma imagem que só carrega quando a página rola

- **WHEN** uma página tem uma imagem longe do topo, que o navegador só carrega quando ela se aproxima da tela
- **THEN** o print sai com essa imagem carregada
- **AND** uma imagem que não carrega nem assim deixa o passo vermelho, nomeando a página

#### Scenario: Uma página da lista não responde

- **WHEN** uma página da lista única não responde com sucesso
- **THEN** o passo fica vermelho e nomeia a página
- **AND** o job `Verificacoes` fica vermelho

#### Scenario: A lista não chega

- **WHEN** a rotina dos prints encontra a lista única vazia, ou termina com menos prints do que
  páginas vezes larguras
- **THEN** ela termina como não verificada, com erro, e não como aprovada

#### Scenario: A porta da rotina já está em uso

- **WHEN** outro programa já responde na porta que a rotina dos prints usa
- **THEN** ela termina como não verificada, com erro, nomeando a porta, sem fazer nenhum print
- **AND** com a porta livre, ela roda normalmente

#### Scenario: Uma página nova entra na lista

- **WHEN** uma página é acrescentada à lista única
- **THEN** a execução seguinte traz os prints dela, sem ninguém editar a rotina dos prints

### Requirement: Toda página se reorganiza em 320 px e com o zoom de 200%

Cada página da lista única, com o site publicado, e a raiz com o site não publicado SHALL ser
medidas em 320 px de largura e numa janela de 640 × 450 px, que é a de uma tela de 1280 × 900 px com
o zoom do navegador em 200%. Nas duas, SHALL haver zero rolagem horizontal, zero texto cortado e zero
sobreposição de texto, com o menu lateral fechado e aberto, e a saída SHALL dizer quanto mediu.

#### Scenario: Em 320 px

- **WHEN** os testes de ponta a ponta abrem cada página em 320 px, com o menu fechado e, onde ele
  existe, aberto
- **THEN** não há rolagem horizontal
- **AND** nenhum texto visível é cortado por um elemento que esconde o que transborda, nem fica fora
  da janela
- **AND** nenhum par de textos visíveis tem as caixas cruzadas
- **AND** a saída diz quantas páginas, textos e pares mediu, quantos deixou de fora e por quê, e
  quantos defeitos achou

#### Scenario: Com o zoom de 200%

- **WHEN** os testes de ponta a ponta abrem cada página na janela de 640 × 450 px, com o menu fechado
  e, onde ele existe, aberto
- **THEN** valem as mesmas três medidas de 320 px, com a mesma saída

#### Scenario: Um texto passa a ser cortado

- **WHEN** um texto de uma página passa a transbordar de um elemento que esconde o excesso, em 320
  px ou com o zoom de 200%
- **THEN** o teste fica vermelho, nomeando a página, a largura, o estado do menu e o elemento
- **AND** um texto cortado nunca é registrado como defeito conhecido: ele reprova sempre

#### Scenario: Um defeito conhecido tem destino

- **WHEN** uma medida acha um defeito registrado como exceção, pelo elemento, pela página e pela
  largura, com o destino de correção
- **THEN** só esse defeito deixa de reprovar, e a saída o imprime com o destino
- **AND** qualquer outro defeito, inclusive na mesma página, reprova

### Requirement: A suíte de banco roda em toda alteração proposta, sem segredo

O job `Verificacoes` SHALL rodar a suíte de políticas e de banco e a verificação de acesso contra um banco
criado na própria execução, com as migrações e os dados iniciais do repositório. Nenhum segredo SHALL chegar a
esse passo, e ele SHALL recusar endereço de banco que não seja o da própria máquina. As portas desse banco SHALL
ficar abaixo de 32768, fora da faixa que o sistema usa para as conexões de saída.

#### Scenario: Uma alteração proposta afrouxa uma política

- **WHEN** uma alteração proposta traz uma migração que abre uma tabela a quem não devia
- **THEN** o job `Verificacoes` fica vermelho, nomeando a tabela
- **AND** o botão de incorporar fica bloqueado

#### Scenario: Uma alteração proposta sem defeito no banco

- **WHEN** as migrações, os dados iniciais e as políticas estão corretos
- **THEN** o passo fica verde e diz quantas células de permissão e de recusa exerceu

#### Scenario: O banco local não sobe

- **WHEN** o banco da execução não sobe, ou uma migração não se aplica
- **THEN** o passo termina com erro e diz que a suíte não rodou, e nunca verde

#### Scenario: Uma porta que o sistema pode tomar

- **WHEN** alguém escreve, na configuração do banco local, uma porta de 32768 para cima
- **THEN** uma verificação automática fica vermelha e nomeia a porta
- **AND** com todas abaixo, ela fica verde e diz quantas portas leu

#### Scenario: O endereço não é local

- **WHEN** o passo recebe o endereço de um projeto da hospedagem do banco
- **THEN** ele termina como não executado, sem fazer nenhum pedido a esse endereço

#### Scenario: A configuração do passo

- **WHEN** alguém lê a configuração do job
- **THEN** nenhum segredo é citado nele
- **AND** o passo não tem opção de avisar e deixar passar

### Requirement: A barreira da chave procura um valor que estava no build

Em toda alteração proposta, o job `Verificacoes` SHALL compilar o site com um valor de prova, sem segredo, no lugar da
chave de serviço, e SHALL procurar esse valor em todo arquivo do build. A barreira SHALL ler todo arquivo, de qualquer
extensão, ou declarar na saída quais não conseguiu ler. Nenhum segredo SHALL chegar a esse job.

#### Scenario: Uma página passa a chave por prop

- **WHEN** uma página compilada recebe, de um componente de servidor, o valor da chave como prop
- **THEN** a barreira falha e nomeia o arquivo do build em que o valor apareceu, sem mostrar o valor
- **AND** o job `Verificacoes` fica vermelho

#### Scenario: O valor de prova não chegou ao build

- **WHEN** a configuração do passo de compilação e a da barreira não trazem o mesmo valor de prova
- **THEN** a verificação da configuração do CI falha, antes de a barreira dizer verificado

#### Scenario: Um arquivo que a barreira não lê

- **WHEN** o build traz um arquivo que a barreira não consegue ler por inteiro
- **THEN** a saída diz quantos arquivos não foram lidos e quais

#### Scenario: O build sem vazamento

- **WHEN** nenhum arquivo do build traz o valor de prova
- **THEN** a barreira termina verificada e diz quantos arquivos leu

#### Scenario: A configuração do job, lida

- **WHEN** alguém lê a configuração do job `Verificacoes`
- **THEN** o valor de prova está escrito nela, não é segredo, e nenhum segredo é citado

### Requirement: A análise estática recusa a chave lida por desestruturação ou apelido

Fora do único arquivo autorizado a ler a chave de serviço e dos programas de linha de comando que nunca são empacotados, a
análise estática SHALL recusar a leitura do ambiente por desestruturação e a cópia do ambiente para outro nome, além da
leitura direta que já recusa.

#### Scenario: A chave lida por desestruturação

- **WHEN** um arquivo do site lê a chave de serviço desestruturando o ambiente
- **THEN** a análise estática falha, nomeando o arquivo e a linha

#### Scenario: O ambiente copiado para outro nome

- **WHEN** um arquivo do site guarda o ambiente inteiro num outro nome e lê a chave por ele
- **THEN** a análise estática falha, nomeando o arquivo e a linha

#### Scenario: O código de hoje

- **WHEN** a análise estática roda sobre o código sem nenhum desses casos
- **THEN** ela termina sem erro

### Requirement: Os scripts leem as variáveis como o site as lê

Todo script do projeto que lê o arquivo de variáveis SHALL obter, para cada nome, o mesmo valor que o site obteria do
mesmo arquivo, com aspas simples, duplas ou nenhuma, e com comentário no fim da linha. O arquivo lido SHALL ser o que a
orientação de instalação manda preencher. Linha repetida SHALL ser recusada, e não escolhida.

#### Scenario: O valor entre aspas simples

- **WHEN** o arquivo de variáveis traz a chave entre aspas simples
- **THEN** o script usa o valor sem as aspas, igual ao que o site usa
- **AND** a busca da chave no build não termina verificada por ter procurado o texto errado

#### Scenario: Comentário no fim da linha

- **WHEN** a linha da variável termina com um comentário
- **THEN** o script usa o valor sem o comentário, igual ao que o site usa

#### Scenario: A mesma variável em dois arquivos

- **WHEN** a variável que o script usa também aparece no outro arquivo de variáveis que o site carrega
- **THEN** o script termina como não verificado e nomeia a variável e os dois arquivos, sem mostrar o valor

### Requirement: O valor da chave de serviço não aparece em nenhuma resposta do site

Os testes de ponta a ponta SHALL rodar o site com um valor de prova, sem segredo, no lugar da chave de serviço, e SHALL procurar esse
valor no corpo e nos cabeçalhos da resposta de cada página da lista única e de cada rota, inclusive na forma que o navegador pede ao
trocar de página. A busca SHALL alcançar a página feita a cada pedido, que não passa pela compilação.

#### Scenario: Uma página feita a cada pedido mostra a chave

- **WHEN** uma página lê a chave no servidor durante o pedido e a põe na resposta
- **THEN** o teste fica vermelho e nomeia a página, sem mostrar o valor

#### Scenario: Nenhuma resposta traz o valor

- **WHEN** nenhuma resposta traz o valor de prova
- **THEN** o teste fica verde e diz quantas páginas, rotas e respostas leu

#### Scenario: Uma página entra na lista

- **WHEN** uma página é acrescentada à lista única
- **THEN** ela passa a ser lida, sem ninguém alterar o teste

### Requirement: Ação de servidor ou rota sem a guarda reprova

Toda ação de servidor, toda rota do site e toda página do painel SHALL passar pela guarda única, que confere a sessão e o papel, antes de
tudo. Uma verificação automática SHALL reprovar a que não passa. Exceção SHALL ser nomeada, com o motivo, e a do painel SHALL começar pela
conferência de que ele está no ar. Só as ações de salvar nomeadas ali SHALL usar a saída em que a guarda não interrompe, para o serviço de
contas sem resposta, devolvendo a tela logo em seguida.

#### Scenario: Uma ação nova sem a guarda

- **WHEN** alguém acrescenta uma ação de servidor ou uma rota que não chama a guarda, ou que a chama depois de outra coisa
- **THEN** a verificação fica vermelha e nomeia o arquivo

#### Scenario: Uma página do painel sem a guarda

- **WHEN** alguém acrescenta uma página ao painel sem a guarda, mesmo que a moldura em volta dela a chame
- **THEN** a verificação fica vermelha e nomeia o arquivo

#### Scenario: A entrada, que é pública

- **WHEN** a verificação encontra a página e a ação de entrar
- **THEN** elas passam só se começarem pela conferência de que o painel está no ar, e a saída as mostra como exceção, com o motivo

#### Scenario: A recuperação da senha, que é pública

- **WHEN** a verificação encontra as páginas e as ações de pedir o link e de trocar a senha
- **THEN** as quatro passam só se começarem pela conferência de que o painel está no ar, e a saída as mostra como exceção, com o motivo

#### Scenario: A rota pública que já existe

- **WHEN** a verificação encontra a rota da imagem de compartilhamento, que é pública e só devolve uma imagem
- **THEN** ela passa, e a saída a mostra como exceção, com o motivo

#### Scenario: A foto da notícia, que é pública

- **WHEN** a verificação encontra a rota pública da foto de uma notícia, que só lê, e lê como visitante
- **THEN** ela passa, e a saída a mostra como exceção, com o motivo
- **AND** a rota da foto do painel passa pela guarda, e qualquer outro método na rota pública reprova

#### Scenario: O edital, que é público

- **WHEN** a verificação encontra a rota pública do edital, que só lê, e lê como visitante
- **THEN** ela passa só se começar pela conferência de que o site está publicado e o painel, no ar, e a saída a mostra como exceção, com o motivo
- **AND** a rota do edital no painel passa pela guarda, e qualquer outro método na rota pública reprova

#### Scenario: A saída que não interrompe, fora do lugar

- **WHEN** uma página, uma rota ou uma ação que não é das quatro de salvar usa a saída que não interrompe
- **THEN** a verificação fica vermelha e nomeia o arquivo

#### Scenario: Uma ação de salvar que segue sem conta

- **WHEN** uma das quatro ações de salvar usa essa saída e não devolve a tela logo depois da guarda
- **THEN** a verificação fica vermelha e nomeia a ação

#### Scenario: Nada fora da regra

- **WHEN** toda ação, toda rota e toda página do painel passam pela guarda ou são exceção nomeada
- **THEN** a verificação fica verde e diz quantos arquivos, ações, rotas, páginas e exceções leu

### Requirement: A credencial de demonstração fica só no protótipo

A credencial de demonstração que o protótipo traz NÃO SHALL aparecer em nenhum arquivo versionado fora da pasta dele, e NÃO SHALL ser
usada em conta nenhuma. Uma verificação automática SHALL lê-la do próprio protótipo, sem a repetir no código nem na saída.

#### Scenario: Alguém copia a credencial para o site

- **WHEN** um arquivo versionado fora da pasta do protótipo traz a credencial
- **THEN** a verificação fica vermelha e nomeia o arquivo, sem mostrar o valor

#### Scenario: A credencial não foi encontrada no protótipo

- **WHEN** a verificação não acha a credencial no protótipo
- **THEN** ela fica vermelha e diz que nada foi conferido

### Requirement: O cadastro público fica fechado

A configuração do banco no repositório SHALL manter desligados o cadastro público e o login anônimo, e uma verificação automática SHALL
conferir os dois. Conta SHALL nascer só pela administração.

#### Scenario: Alguém liga o cadastro público

- **WHEN** uma mudança liga o cadastro público ou o login anônimo na configuração do repositório
- **THEN** a suíte de testes fica vermelha e diz qual dos dois foi ligado

### Requirement: A entrada é provada com contas de verdade, sem segredo e nunca em produção

Em toda alteração proposta, os testes da entrada SHALL rodar contra um serviço de contas criado na própria execução, sem nenhum segredo. Os
mesmos testes SHALL poder rodar contra o projeto de teste, criando e apagando as próprias contas, e SHALL recusar o projeto de produção antes
de qualquer pedido. Nada do que eles digitam SHALL ir a rastro, imagem ou anexo.

#### Scenario: Uma alteração proposta deixa entrar quem não deve

- **WHEN** uma alteração proposta faz uma conta sem papel, banida ou apagada entrar
- **THEN** o job `Verificacoes` fica vermelho, nomeando o caso

#### Scenario: O serviço de contas não sobe

- **WHEN** o serviço de contas da execução não sobe
- **THEN** a suíte termina com erro e diz que não rodou, e nunca verde

#### Scenario: No projeto de teste

- **WHEN** a suíte termina no projeto de teste, com sucesso ou com falha
- **THEN** o número de contas dele é o mesmo de antes

#### Scenario: O endereço é o de produção

- **WHEN** a suíte recebe o endereço do projeto de produção
- **THEN** termina como não executada, com zero pedidos

### Requirement: A recuperação da senha é provada com o e-mail de verdade, capturado

Em toda alteração proposta, os testes SHALL pedir o link pela tela, ler o e-mail capturado no serviço de contas criado na própria execução e
trocar a senha com ele, sem mandar nada para fora. No projeto de teste, a troca SHALL ser provada com um link gerado pelo próprio teste, e a
saída SHALL dizer que o envio não foi provado ali. O link NÃO SHALL ir a rastro, imagem, anexo nem saída.

#### Scenario: O caminho inteiro

- **WHEN** a suíte do painel roda no banco local
- **THEN** o e-mail capturado leva à página da troca, a senha é trocada, e o mesmo link é recusado na segunda vez

#### Scenario: O e-mail não chega à captura

- **WHEN** o e-mail não aparece na captura dentro do prazo do teste
- **THEN** a suíte fica vermelha e diz que o envio não foi provado

#### Scenario: No projeto de teste

- **WHEN** a suíte termina no projeto de teste, com sucesso ou com falha
- **THEN** as contas e os registros da contagem que ela criou foram apagados, e nenhum e-mail foi pedido para fora

### Requirement: A suíte do painel roda só alguns arquivos, e diz que foi só uma parte

No banco local, a suíte do painel SHALL poder rodar só os arquivos de teste pedidos pelo nome inteiro, e SHALL terminar com código 0 quando tudo o
que rodou passou. A saída SHALL dizer que foi só uma parte, com os arquivos, e NÃO SHALL se confundir com a da suíte inteira. Esse modo NÃO SHALL existir no projeto de
teste nem no CI, e NÃO SHALL entregar números à soma das partes.

#### Scenario: Só os arquivos pedidos, e tudo passa

- **WHEN** alguém pede um ou mais arquivos do painel, no banco local, e todos os casos passam
- **THEN** rodam todos os casos desses arquivos e nenhum de outro arquivo de teste, primeiro os que podem rodar juntos e depois os que rodam sozinhos
- **AND** a conferência de que nada ficou no banco roda por último
- **AND** o comando termina com código 0, e a última linha diz que foi só uma parte, e quais arquivos

#### Scenario: Um caso falha

- **WHEN** um caso de um dos arquivos pedidos falha, ou algo dos testes fica no banco
- **THEN** o comando termina com código 1, e a saída diz que era só uma parte

#### Scenario: Um pedido que não vale

- **WHEN** o nome não existe, está incompleto ou repetido, ou o pedido vem junto de uma das partes da suíte ou para o projeto de teste
- **THEN** o comando termina com código 2, diz o motivo, e nenhum banco sobe nem pedido sai

#### Scenario: Uma exigência que só vale na suíte inteira

- **WHEN** os arquivos pedidos não pedem nenhum link de troca de senha
- **THEN** a conferência do fim passa, e a saída diz que essa exigência não foi conferida
- **AND** na suíte inteira e em cada uma das duas partes, a falta desse pedido continua a reprovar

#### Scenario: O CI pede só alguns arquivos

- **WHEN** alguém põe esse modo num job do CI
- **THEN** a suíte de testes fica vermelha e nomeia o job

### Requirement: Uma rotina semanal avisa das falhas de segurança conhecidas nos pacotes

Uma vez por semana, e quando alguém a acionar à mão, uma rotina separada das verificações SHALL conferir os pacotes presos no projeto contra os avisos de segurança
publicados. Ela SHALL terminar como sem aviso, com aviso ou não conferido, e só o primeiro SHALL ser verde. Aviso alto ou crítico SHALL deixá-la vermelha. Ela SHALL rodar
só na versão principal, sem segredo e sem instalar pacote.

#### Scenario: Nenhum aviso alto nem crítico

- **WHEN** a rotina confere todos os pacotes e não há aviso alto nem crítico
- **THEN** termina verde, como sem aviso, e diz quantos pacotes conferiu
- **AND** os avisos de gravidade menor aparecem contados, sem mudar a cor

#### Scenario: Um aviso alto ou crítico

- **WHEN** pelo menos um pacote tem aviso alto ou crítico
- **THEN** a rotina termina vermelha, como com aviso

#### Scenario: O serviço de avisos não responde

- **WHEN** o serviço que publica os avisos está fora, demora demais ou devolve uma resposta que não se lê
- **THEN** a rotina tenta mais uma vez e, se não der, termina vermelha, como não conferido
- **AND** a saída diz que isso não é um aviso de segurança

#### Scenario: Nada foi conferido de verdade

- **WHEN** a lista dos pacotes do projeto falta, a resposta conta zero pacotes ou traz uma gravidade desconhecida, ou falta a prova de que a consulta
  principal do serviço de avisos respondeu
- **THEN** a rotina termina vermelha, como não conferido, e nunca verde

#### Scenario: Uma alteração proposta

- **WHEN** alguém abre ou atualiza uma alteração proposta, ou envia um ramo
- **THEN** a rotina não roda, e não aparece nem como pulada

#### Scenario: A rotina acionada à mão

- **WHEN** alguém com permissão aciona a rotina à mão na versão principal
- **THEN** ela faz a mesma conferência, com os mesmos três resultados

#### Scenario: A configuração da rotina, lida

- **WHEN** alguém lê a configuração da rotina
- **THEN** só há dois gatilhos, a agenda semanal e o manual, e nenhum segredo nem ambiente é citado
- **AND** se alguém acrescentar outro gatilho ou um segredo, a suíte de testes fica vermelha

### Requirement: A saída do aviso semanal diz, em português, o que foi achado

A primeira e a última linha da saída SHALL dizer o resultado. Para cada pacote com aviso alto ou crítico, a saída SHALL dizer o nome, a gravidade, onde ele chega:
ao site, ao desenvolvimento, ou aos dois, e se há versão corrigida. Texto livre vindo do serviço de avisos NÃO SHALL ser impresso.

#### Scenario: Um pacote que o site usa

- **WHEN** o pacote com aviso faz parte do que o site usa, em pelo menos um dos lugares em que está instalado
- **THEN** a saída diz que ele chega ao site

#### Scenario: Um pacote só de desenvolvimento

- **WHEN** o pacote com aviso só serve para construir ou testar o projeto
- **THEN** a saída diz que ele é só de desenvolvimento, e a rotina continua vermelha

#### Scenario: Um pacote que pode ser opcional do site

- **WHEN** a lista do projeto marca o pacote com aviso como de desenvolvimento e também opcional do que o site usa
- **THEN** a saída diz que ele é de desenvolvimento, ou opcional no site, e não que é só de desenvolvimento

#### Scenario: Não dá para saber onde o pacote chega

- **WHEN** o lugar em que o aviso diz que o pacote está não aparece na lista do projeto
- **THEN** a saída diz que não deu para saber, e não que ele é só de desenvolvimento

#### Scenario: A resposta traz texto que pareceria um comando

- **WHEN** o nome, o título, a mensagem ou o endereço de um aviso vem fora do formato esperado
- **THEN** esse texto não aparece na saída, e o pacote continua contado
