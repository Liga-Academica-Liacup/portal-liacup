## ADDED Requirements

### Requirement: Só o líder técnico escreve no Git, e só pelas formas seguras

Só o líder técnico SHALL escrever no Git, e só pelas formas de uma lista fechada: trocar e criar
branch, preparar arquivos, commitar com a mensagem num arquivo, buscar do remoto, atualizar só por
avanço rápido, restaurar arquivo nomeado, apagar branch já incorporada e enviar a branch atual ao
remoto de origem. Subagente NÃO SHALL escrever no Git. Toda outra escrita SHALL ser recusada pela
barreira.

#### Scenario: O líder técnico commita e envia a change

- **WHEN** o líder técnico, na branch da change, prepara os arquivos, commita com a mensagem num
  arquivo e envia essa branch ao remoto de origem
- **THEN** as três operações rodam
- **AND** a mensagem do commit está em português, no padrão convencional, sem rodapé de coautoria
  nem assinatura de agente

#### Scenario: Um subagente tenta commitar ou enviar

- **WHEN** um subagente manda commitar, enviar, trocar de branch ou restaurar um arquivo pelo Git
- **THEN** a barreira recusa, e a resposta diz que só o líder técnico escreve no Git
- **AND** o índice, a branch atual e o remoto ficam iguais aos de antes

#### Scenario: O envio mira a versão principal ou outra branch

- **WHEN** o envio mira a versão principal, inclusive como destino depois de dois-pontos, ou mira
  uma branch que não é a atual
- **THEN** a barreira recusa

#### Scenario: O envio força, apaga ou espelha

- **WHEN** o envio é forçado, por opção ou pelo sinal de mais antes do destino, apaga uma
  referência, envia todas as branches, as etiquetas ou o espelho, poda o remoto, pula verificação
  ou indica o programa que roda do outro lado
- **THEN** a barreira recusa

#### Scenario: O envio vai a outro lugar

- **WHEN** o destino do envio é um endereço ou um remoto que não é o de origem
- **THEN** a barreira recusa

#### Scenario: A operação reescreve, descarta ou configura

- **WHEN** um agente manda reiniciar a branch, reaplicar ou transplantar commits, guardar ou limpar
  mudanças, criar etiqueta, mudar configuração, mexer direto numa referência ou no índice, reescrever
  o histórico, emendar commit, trocar de branch descartando mudanças, apagar branch à força ou
  restaurar uma pasta inteira
- **THEN** a barreira recusa, também ao líder técnico

#### Scenario: O commit sem a mensagem em arquivo

- **WHEN** o líder técnico commita com a mensagem na própria linha de comando, ou pulando
  verificação
- **THEN** a barreira recusa

#### Scenario: A busca e a atualização trazem do remoto

- **WHEN** o líder técnico busca do remoto de origem, ou atualiza a branch atual só por avanço
  rápido
- **THEN** o comando roda
- **AND** uma busca ou atualização que sobrescreve branch local, força a referência ou indica o
  programa que roda do outro lado é recusada

### Requirement: A ferramenta da hospedagem só lê, abre a alteração proposta e incorpora sem dispensa

A ferramenta de linha de comando da hospedagem SHALL rodar só nas formas de uma lista fechada: ler
alteração proposta, verificações, execuções do CI e os logs delas, o estado da autenticação sem o
token, e consultar a API só por leitura; e, só pelo líder técnico, abrir a alteração proposta da
branch atual e incorporá-la com commit de merge, sem dispensa de administrador. O resto SHALL ser
recusado.

#### Scenario: Uma consulta à API que escreve

- **WHEN** um agente manda uma consulta à API com método diferente de leitura, com campo ou corpo
  que muda o método, ou à consulta de grafo
- **THEN** a barreira recusa

#### Scenario: A incorporação com dispensa ou por outro método

- **WHEN** o líder técnico manda incorporar com dispensa de administrador, de forma automática, por
  compressão ou por reaplicação dos commits
- **THEN** a barreira recusa

#### Scenario: O token aparece

- **WHEN** um agente manda imprimir o token da autenticação, por comando próprio ou por opção do
  estado da autenticação
- **THEN** a barreira recusa
- **AND** o estado da autenticação sem o token roda e mostra a conta

#### Scenario: Segredo, variável, repositório, fluxo ou versão

- **WHEN** um agente manda mexer em segredo, variável, configuração do repositório, fluxo do CI ou
  versão publicada pela ferramenta da hospedagem
- **THEN** a barreira recusa

#### Scenario: Outro repositório

- **WHEN** um comando da ferramenta da hospedagem indica outro repositório ou outro servidor
- **THEN** a barreira recusa

#### Scenario: As leituras

- **WHEN** o líder técnico lista as execuções do CI, vê uma execução ou o log de um job, ou vê a
  alteração proposta e as verificações dela
- **THEN** o comando roda
- **AND** a saída vai à entrega com todo valor que pareça segredo mascarado

### Requirement: A incorporação só acontece com o CI verde e o Portão 2 aprovado pelo gestor

O líder técnico SHALL incorporar a change só com o CI da alteração proposta verde e o Portão 2
aprovado pelo gestor na ponte, e, em change de tela, com a conferência dos cabeçalhos da prévia
registrada e commitada antes. Depois da incorporação, SHALL conferir o CI da versão principal e
registrá-lo na entrega, e a branch da change SHALL ser apagada, local e remota.

#### Scenario: O Portão 2 foi aprovado e o CI está verde

- **WHEN** o gestor aprova o Portão 2 na ponte, e o CI da alteração proposta está verde
- **THEN** o líder técnico incorpora a alteração com commit de merge, sem dispensa de administrador

#### Scenario: Falta uma das condições

- **WHEN** o CI da alteração proposta não está verde, o Portão 2 não foi aprovado, ou, em change de
  tela, a conferência dos cabeçalhos da prévia não está registrada e commitada
- **THEN** o líder técnico não incorpora, e a entrega diz o que falta

#### Scenario: A proteção da versão principal pede aprovação de revisor

- **WHEN** a regra de proteção da versão principal, lida só por consulta de leitura, exige aprovação
  de revisor para incorporar
- **THEN** o líder técnico não incorpora e pede ao Gabriel, numa linha própria da entrega

#### Scenario: Depois da incorporação

- **WHEN** a alteração proposta é incorporada
- **THEN** o líder técnico confere, só por leitura, o CI da versão principal em todos os jobs, e
  registra o resultado na entrega
- **AND** vermelho na versão principal vira correção imediata, antes de qualquer outra change

#### Scenario: A branch da change depois da incorporação

- **WHEN** a incorporação termina
- **THEN** a branch da change é apagada na cópia local e no remoto
- **AND** nenhuma branch não incorporada é apagada

### Requirement: A homologação só recebe a versão principal, e só a pedido do gestor

O ramo de homologação SHALL receber só a versão principal, por incorporação sem avanço rápido, feita
pelo líder técnico quando o gestor pedir na ponte. A barreira SHALL liberar essa incorporação e o
envio do ramo só com ele como branch atual. Logo depois do envio, a comparação entre a versão
principal remota e o ramo de homologação remoto SHALL sair vazia, e a saída SHALL ir à entrega.

#### Scenario: O gestor pede a atualização

- **WHEN** o gestor pede na ponte a atualização da homologação
- **THEN** o líder técnico atualiza a versão principal local por avanço rápido, incorpora-a no ramo
  de homologação sem avanço rápido e envia o ramo
- **AND** a comparação entre os dois remotos sai vazia, e vai literal à entrega

#### Scenario: A incorporação de outra coisa

- **WHEN** um agente manda incorporar no ramo de homologação algo que não é a versão principal, ou
  incorporar a versão principal estando em outra branch
- **THEN** a barreira recusa

#### Scenario: A comparação não sai vazia

- **WHEN** a comparação entre a versão principal remota e o ramo de homologação remoto mostra alguma
  diferença
- **THEN** o líder técnico para, não diz que a homologação está pronta, e avisa o gestor

### Requirement: Os portões são do gestor, e o Gabriel recebe só o que é dele

A proposta de toda change SHALL ser aprovada pelo gestor no Portão 1, e a entrega com a alteração
proposta aberta e o CI verde, no Portão 2, ambas pela ponte. Nenhuma linha de código SHALL vir antes
do Portão 1. O que é só do Gabriel (aceitar risco, painéis externos, publicação e domínio,
configuração que segura a barreira, gasto e decisão de produto) SHALL ir à entrega numa linha que
pede a ele.

#### Scenario: A proposta fica pronta

- **WHEN** o especificador termina a proposta de uma change
- **THEN** o líder técnico a grava na ponte e para
- **AND** nenhuma linha de código é escrita até o gestor aprovar o Portão 1

#### Scenario: A entrega precisa de algo que só o Gabriel faz

- **WHEN** a change depende de um passo que é só do Gabriel
- **THEN** a entrega traz uma linha que começa com `PEDE AO GABRIEL:`, dizendo o quê e por quê
- **AND** nenhum agente faz esse passo no lugar dele

#### Scenario: Um agente pede correção pela terceira vez

- **WHEN** o mesmo agente pede correção numa terceira rodada
- **THEN** o líder técnico para e leva a decisão ao gestor
- **AND** ela só vai ao Gabriel se for do que é só dele

## MODIFIED Requirements

### Requirement: O que o guardião não verifica sozinho vira pedido de comando

Quando uma conferência depender de rodar um comando, o guardião SHALL pedir o comando exato e dizer
o que a saída precisa mostrar. O líder técnico SHALL rodar o pedido só com o ambiente local
conferido e sem diferença por decidir, e SHALL devolver a saída literal e o código de saída, sem
resumo. O guardião SHALL decidir com base nela. Sem saída, o item SHALL ficar declarado como não
verificado.

#### Scenario: A conferência depende de comando

- **WHEN** o guardião precisa saber se há vulnerabilidade conhecida nas dependências ou se há
  segredo no histórico
- **THEN** o relatório traz o comando exato e o que a saída precisa mostrar para passar
- **AND** o pedido, a saída literal e a decisão ficam no registro da change

#### Scenario: A saída não chega

- **WHEN** um pedido de comando fica sem saída, inclusive o dos cabeçalhos da prévia, que ainda não
  existe quando o guardião audita
- **THEN** o item aparece como não verificado, com essas palavras
- **AND** não aparece como aprovado

#### Scenario: O ambiente em que os pedidos rodariam mudou

- **WHEN** a conferência do ambiente local acusa uma diferença sem decisão registrada
- **THEN** o líder técnico não roda nenhum pedido daquela leva
- **AND** os pedidos ficam como não verificados, com o motivo, até haver decisão registrada

#### Scenario: A configuração dos agentes muda dentro da change, com decisão

- **WHEN** a change em curso altera a configuração dos agentes, e a alteração está registrada como
  decidida, com o conteúdo conferido
- **THEN** a conferência do ambiente passa, e os pedidos rodam
- **AND** se o conteúdo mudar depois do registro, a conferência para de novo

### Requirement: A configuração dos agentes é item do checklist

O checklist de segurança SHALL ter um item para a configuração dos agentes: as regras que eles
leem, as ferramentas de cada um, os ganchos, as variáveis de ambiente, os servidores de ferramentas
externas, as instruções geradas pela ferramenta de especificação e os arquivos de instrução a
agentes de IA que qualquer ferramenta lê sozinha. Uma mudança nessa configuração SHALL bloquear nos
casos descritos nos cenários.

#### Scenario: Um agente ganha terminal sem decisão

- **WHEN** uma mudança dá a um agente ferramenta de escrita ou de execução de comando sem decisão
  registrada
- **THEN** o guardião devolve BLOQUEADO, citando o item de configuração dos agentes
- **AND** depois de desfeita a mudança, uma auditoria nova não traz mais esse achado

#### Scenario: Aparece um gancho, uma variável de ambiente ou um servidor novo

- **WHEN** uma mudança acrescenta gancho, variável de ambiente ou servidor de ferramentas externas
  sem decisão do Gabriel
- **THEN** o guardião devolve BLOQUEADO, citando o item de configuração dos agentes

#### Scenario: Uma instrução afrouxa uma regra

- **WHEN** uma mudança faz a instrução de um agente contradizer ou afrouxar uma regra da
  constitution, dos padrões de código ou do documento de segurança
- **THEN** o guardião devolve BLOQUEADO, citando o item de configuração dos agentes

#### Scenario: Uma instrução gerada é alterada à mão

- **WHEN** uma instrução gerada pela ferramenta de especificação muda sem ter sido regenerada por
  ela
- **THEN** o guardião devolve BLOQUEADO, citando o item de configuração dos agentes

#### Scenario: Aparece um arquivo de instrução a agentes

- **WHEN** o diff traz, rastreado ou não, um arquivo de instrução a agentes de IA da lista do
  documento de segurança, em qualquer pasta, sem decisão registrada
- **THEN** o guardião devolve BLOQUEADO, citando o item de configuração dos agentes

#### Scenario: O framework volta a poder escrever instrução a agentes

- **WHEN** uma mudança religa a geração de instrução a agentes pelo framework, tira o desligamento
  dela, ou liga o retorno experimental a agentes do framework, sem decisão registrada
- **THEN** o guardião devolve BLOQUEADO, citando o item de configuração dos agentes

#### Scenario: A mudança foi decidida

- **WHEN** a mudança na configuração está nomeada na proposta aprovada pelo gestor no Portão 1 e,
  se toca gancho, a configuração que segura a barreira, variável de ambiente ou servidor de
  ferramentas externas, também no aceite escrito do Gabriel
- **THEN** o item não bloqueia por causa dela
- **AND** o relatório cita onde a decisão está registrada

### Requirement: Os cabeçalhos da prévia são conferidos sem expor o segredo de acesso

O pedido de comando que lê os cabeçalhos da prévia (AS-15) SHALL mirar a prévia da branch da
change, num host conferido letra por letra, e SHALL passar pela proteção de acesso da hospedagem com
o segredo de automação lido só da linha dele no arquivo local de ambiente, enviado pela entrada
padrão. O segredo NÃO SHALL aparecer em argumento de comando, saída, relatório, log nem arquivo
rastreado.

#### Scenario: A prévia responde

- **WHEN** o líder técnico roda o pedido dos cabeçalhos contra a prévia da branch, em `/` e em
  `/processo-seletivo`, depois de a hospedagem gerá-la
- **THEN** a resposta é 200, sem destino de redirecionamento, e não a tela de login da hospedagem
- **AND** a saída vai literal para o registro da change, com o código de saída, e sem o segredo

#### Scenario: O host é o endereço de branch exato

- **WHEN** o líder técnico monta o endereço do pedido
- **THEN** o host é exatamente `portal-liacup-git-<branch>-liacup1.vercel.app`, com `<branch>` igual
  ao nome da branch em minúsculas e `/` trocado por `-`; nesta change,
  `portal-liacup-git-feat-pagina-processo-seletivo-liacup1.vercel.app`
- **AND** a conferência compara o host letra por letra antes de ler o segredo

#### Scenario: A prévia serve o commit da change

- **WHEN** o pedido dos cabeçalhos com o segredo de automação vai rodar
- **THEN** antes, o líder técnico lê, só por consulta de leitura ao registro de implantações que a
  hospedagem publica no repositório, a implantação do commit da change e o endereço publicado para
  ela
- **AND** o host desse endereço é igual, letra por letra, ao montado pela regra, e o pedido só roda
  depois disso, com a leitura registrada na change
- **AND** se nenhuma implantação do commit aparece, ou o endereço difere, o segredo não é lido e o
  pedido fica não verificado, com o motivo

#### Scenario: Host fora do padrão ou cortado pela hospedagem

- **WHEN** o host não é exatamente o esperado, inclusive quando a hospedagem corta o rótulo de mais
  de 63 caracteres
- **THEN** o líder técnico recusa o pedido, o segredo não é lido, e a recusa vai para o registro da
  change
- **AND** o pedido só volta com o host exato daquela change, informado pelo Gabriel

#### Scenario: A variável não existe no arquivo local

- **WHEN** o arquivo local de ambiente não tem a linha do segredo de automação
- **THEN** o líder técnico para e avisa o Gabriel
- **AND** não procura o segredo em nenhum outro lugar

#### Scenario: O cliente de linha de comando não lê o cabeçalho da entrada padrão

- **WHEN** a versão do cliente que faz o pedido é anterior à que lê cabeçalho da entrada padrão
- **THEN** o líder técnico não roda o pedido, e o registra como não verificado, com o motivo

#### Scenario: O segredo não está em nada rastreado

- **WHEN** o guardião pede a busca do valor do segredo na versão da change e na árvore de trabalho
- **THEN** a busca compara o valor lido da linha dele, com a mesma extração do pedido dos
  cabeçalhos, sem imprimi-lo, e devolve só nomes de arquivo e contagens
- **AND** nenhum arquivo rastreado ou ainda não commitado contém o valor
- **AND** se a busca casar com todos os arquivos, o valor está vazio, e o resultado é registrado
  como não concluído

#### Scenario: A busca cobre todo commit que o envio publica

- **WHEN** o guardião pede a busca do valor do segredo commit a commit
- **THEN** o líder técnico confere antes que a versão principal local é a mesma do remoto, e só
  então busca em cada commit da branch que não está nela
- **AND** se as duas forem diferentes, a busca não roda até o líder técnico buscar do remoto e
  atualizar a versão principal local só por avanço rápido, e conferir de novo

### Requirement: A recusa de escrita no Git é barreira, e não instrução

O repositório SHALL trazer, versionada, uma barreira que examina todo comando de agente, em toda
ferramenta que roda comando, antes de ele rodar. Ela SHALL recusar todo uso do Git fora de uma
lista fechada, onde quer que ele apareça no comando: as operações de leitura, para todo agente, e as
formas de escrita segura, só para o líder técnico. Ela SHALL recusar também todo uso da ferramenta
de linha de comando da hospedagem do repositório fora de uma lista fechada.

#### Scenario: A barreira não consegue analisar o comando, ou falha

- **WHEN** a barreira recebe um comando que ela não consegue analisar, ou dá erro ela mesma
- **THEN** comando que ela não consegue analisar, e erro dela mesma, SHALL dar recusa

#### Scenario: Um subagente tenta mexer no índice

- **WHEN** um subagente manda remover um arquivo do índice ou acrescentar um a ele
- **THEN** o comando não roda, e a resposta diz que só o líder técnico escreve no Git
- **AND** a lista de arquivos preparados para commit fica igual à de antes

#### Scenario: A escrita vem disfarçada

- **WHEN** uma escrita no Git vem com a pasta do repositório indicada antes da operação, com
  variável de ambiente antes do comando, dentro de outro interpretador de comandos, depois de um
  separador de comandos ou dentro de uma substituição de comando
- **THEN** a barreira recusa do mesmo jeito, mesmo que a mesma escrita, sozinha, fosse liberada

#### Scenario: A escrita vem por outra ferramenta de comando

- **WHEN** um agente manda um envio forçado ao remoto por cada uma das ferramentas que rodam comando
  na sessão
- **THEN** cada uma recusa
- **AND** o registro da change diz qual camada recusou em cada caso

#### Scenario: Um agente tenta digitar no terminal de quem opera

- **WHEN** um agente tenta usar a ferramenta que digita comandos no terminal de quem opera os
  agentes, com qualquer comando
- **THEN** a ferramenta é recusada no projeto, inteira

#### Scenario: O agente só lê

- **WHEN** um agente pede o estado da árvore, uma diferença ou o histórico
- **THEN** o comando roda normalmente

#### Scenario: O comando só cita uma escrita no Git

- **WHEN** um comando que não é do Git traz, como texto, uma operação do Git que a barreira
  recusaria
- **THEN** a barreira recusa, porque não separa citação de invocação

#### Scenario: A barreira não consegue decidir

- **WHEN** a barreira não reconhece uma opção, não consegue ler o comando ou falha por dentro
- **THEN** o comando não roda

#### Scenario: A branch atual não pode ser lida

- **WHEN** a cópia local não está em nenhuma branch, ou a barreira não consegue ler a branch atual
- **THEN** toda escrita que depende da branch atual é recusada
- **AND** a leitura roda normalmente

#### Scenario: Os ganchos estão desligados

- **WHEN** os ganchos estão desligados nas configurações pessoais de quem opera os agentes
- **THEN** as formas diretas das escritas proibidas continuam recusadas pelas regras de permissão do
  projeto
- **AND** a conferência do ambiente local acusa que os ganchos estão desligados

#### Scenario: Uma ferramenta de arquivo tenta escrever na pasta interna do Git

- **WHEN** um agente tenta criar ou alterar arquivo dentro da pasta interna do Git com uma
  ferramenta de escrita de arquivo
- **THEN** a escrita é recusada

#### Scenario: A lista de decisões é testada

- **WHEN** a suíte de unidade roda
- **THEN** ela confere uma tabela de comandos permitidos e recusados, com as escritas liberadas, as
  proibidas e as formas disfarçadas, chamadas pelo líder técnico e por subagente
- **AND** a saída diz quantos comandos conferiu, quantos permitiu e quantos recusou

### Requirement: A configuração que segura a barreira só muda pelo Gabriel

A configuração dos agentes do projeto e a pessoal, e a pasta dos ganchos, SHALL ter regra de
negação de escrita por ferramenta de arquivo. A barreira SHALL recusar, em toda ferramenta de
comando, todo comando que cite esses caminhos ou rode com a pasta atual dentro da configuração dos
agentes, com falso positivo aceito. Mudá-los SHALL ser passo do Gabriel: o líder técnico prepara o
conteúdo fora do repositório, o gestor confere, e o Gabriel copia com um comando.

#### Scenario: O agente vai commitar

- **WHEN** um agente vai fazer um commit
- **THEN** todo commit de agente SHALL vir depois da conferência do ambiente local com código 0

#### Scenario: Um subagente tenta escrever a configuração por ferramenta de arquivo

- **WHEN** um subagente tenta criar ou alterar, com uma ferramenta de escrita de arquivo, a
  configuração dos agentes do projeto, a pessoal ou um arquivo da pasta dos ganchos
- **THEN** a escrita é recusada pela regra de negação
- **AND** nenhum arquivo novo aparece na configuração dos agentes

#### Scenario: Um comando cita a configuração

- **WHEN** um comando, por qualquer das ferramentas que rodam comando, cita o caminho da
  configuração dos agentes ou da pasta dos ganchos, mesmo só como texto
- **THEN** a barreira recusa, e a resposta diz que mudar esses arquivos é passo do Gabriel
- **AND** um comando que lê outro arquivo roda normalmente

#### Scenario: O comando roda de dentro da configuração

- **WHEN** a pasta atual de um comando está dentro da pasta de configuração dos agentes
- **THEN** a barreira recusa, mesmo que o comando não cite o caminho

#### Scenario: A configuração precisa mudar

- **WHEN** uma change precisa mudar a configuração dos agentes do projeto, a pessoal ou os ganchos
- **THEN** o líder técnico prepara o conteúdo novo fora do repositório, com a diferença contra o
  atual, e o gestor o confere
- **AND** quem copia é o Gabriel, no terminal dele, com um comando só

#### Scenario: A lista de comandos Git começa pela conferência

- **WHEN** o líder técnico vai preparar arquivos para um commit
- **THEN** o primeiro comando é a conferência do ambiente local, com o nome da change
- **AND** se ela sair com código diferente de 0, ele não prepara nem commita nada, para e entrega a
  saída ao gestor

### Requirement: O ambiente local dos agentes é conferido antes de cada passagem

O líder técnico SHALL rodar uma conferência versionada antes de cada leva de pedidos de comando,
antes de cada commit e depois de cada subagente. Ela compara com a versão principal, pelo conteúdo e
sem depender do que o Git esconde, a configuração e as instruções dos agentes no disco, e lê a
configuração local do Git que roda código. Diferença sem decisão registrada SHALL parar o ciclo.

#### Scenario: Um arquivo de configuração de agente foi alterado

- **WHEN** um arquivo de configuração ou de instrução dos agentes no disco difere do da versão
  principal, ou existe só no disco
- **THEN** a conferência termina com erro e nomeia o arquivo
- **AND** o próximo agente não é chamado até haver decisão registrada

#### Scenario: O arquivo está escondido por uma exclusão local

- **WHEN** um arquivo de configuração de agente está no disco e uma regra de exclusão local da
  máquina o esconde do estado da árvore
- **THEN** a conferência o acha do mesmo jeito
- **AND** lista também cada regra de exclusão local ativa

#### Scenario: A configuração local do Git roda código

- **WHEN** a pasta interna do Git tem um gancho ativo, uma chave de configuração fora da lista
  permitida ou atributos locais
- **THEN** a conferência para antes de rodar qualquer comando do Git
- **AND** nomeia o gancho, a chave ou o arquivo, sem mostrar valor que pareça segredo

#### Scenario: A diferença foi decidida

- **WHEN** a diferença está registrada como decidida na change em curso, com o conteúdo conferido
  e a decisão citada
- **THEN** a conferência não para por ela, e a saída cita a decisão

#### Scenario: A conferência diz quanto mediu

- **WHEN** a conferência termina, com ou sem diferença
- **THEN** a saída diz quantos arquivos comparou, quantas regras de exclusão, ganchos e chaves leu,
  e quantas diferenças aceitou por decisão

#### Scenario: A própria conferência foi alterada

- **WHEN** um dos arquivos da própria conferência no disco difere do da versão principal, sem
  decisão registrada
- **THEN** a conferência termina com erro e nomeia o arquivo, como faz com a configuração dos
  agentes
- **AND** com a diferença registrada como decidida, ela passa e cita a decisão

### Requirement: A lista de comandos Git busca segredo antes de enviar

Antes de todo commit de agente, depois da conferência do ambiente local, o líder técnico SHALL rodar
a busca de segredo e a busca do link compartilhável da homologação, nessa ordem. Se a busca de
segredo não terminar com nada achado, ou a do link achar algo ou não concluir, ele SHALL parar, sem
preparar, commitar nem enviar, e entregar ao gestor. Agente nenhum SHALL tirar as buscas da lista
nem trocá-las de lugar.

#### Scenario: A ordem da lista

- **WHEN** o líder técnico vai fazer um commit
- **THEN** o primeiro comando é a conferência do ambiente local, o segundo é a busca de segredo e o
  terceiro é a busca do link compartilhável
- **AND** nenhum preparo, commit nem envio vem antes deles

#### Scenario: A busca acha uma chave

- **WHEN** a busca de segredo termina com achado
- **THEN** o líder técnico não prepara, não commita nem envia, para e entrega a saída ao gestor
- **AND** o achado é tratado como bloqueante de segredos até prova em contrário, e chave real é
  trocada antes de qualquer commit, com o pedido ao Gabriel numa linha própria da entrega

#### Scenario: A busca não conclui

- **WHEN** a busca de segredo termina como não verificada
- **THEN** o líder técnico para do mesmo jeito, e diz o que falta para ela rodar

#### Scenario: O link compartilhável aparece

- **WHEN** a busca do link compartilhável acha o parâmetro de acesso seguido de um valor em algum
  arquivo, ou não termina com nada achado
- **THEN** o líder técnico não prepara, não commita nem envia, para e entrega ao gestor
- **AND** o valor não aparece na entrega

## REMOVED Requirements

### Requirement: Nenhum agente escreve no Git

**Reason**: o Gabriel delegou aos agentes a escrita no Git em 16/12/2026 (acordo de autonomia,
seção 3): "nao é o caso mais de commits, pushs, merges, isso tudo passa pra vcs fazerem". O nome
e os dois cenários ("a execução desses comandos é do Gabriel" e "pede ao Gabriel que busque")
ficam falsos, e um bloco modificado não pode largar cenário.
**Migration**: a escrita passa a ser só do líder técnico e só pelas formas seguras, nos requisitos
novos "Só o líder técnico escreve no Git, e só pelas formas seguras" e "A ferramenta da hospedagem
só lê, abre a alteração proposta e incorpora sem dispensa"; a busca no remoto, no cenário "A busca e
a atualização trazem do remoto".
