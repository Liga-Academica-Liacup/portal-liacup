## ADDED Requirements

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

## MODIFIED Requirements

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
