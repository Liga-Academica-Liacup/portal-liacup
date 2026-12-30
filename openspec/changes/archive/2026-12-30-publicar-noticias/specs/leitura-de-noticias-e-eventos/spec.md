# Delta · leitura-de-noticias-e-eventos

## ADDED Requirements

### Requirement: A mudança feita no painel não espera a validade da resposta guardada

Depois de uma mudança confirmada pelo banco numa notícia que já existia, a resposta guardada das notícias SHALL deixar de valer, e a visita seguinte
SHALL perguntar ao banco. Ela SHALL deixar de valer de novo depois do tempo máximo de uma leitura, para uma leitura começada antes da mudança não ficar
guardada. A pessoa que fez a mudança NÃO SHALL esperar por isso.

#### Scenario: Publicar

- **WHEN** a pessoa publica uma notícia, e alguém abre em seguida a inicial e a página de Notícias, com a R2 ligada
- **THEN** as duas mostram a notícia, mesmo com uma resposta guardada há menos de 5 minutos

#### Scenario: Tirar do ar ou arquivar

- **WHEN** a pessoa tira do ar ou arquiva uma notícia publicada, e alguém abre o site em seguida, também com a categoria dela escolhida
- **THEN** ela não aparece

#### Scenario: Corrigir uma publicada

- **WHEN** a pessoa troca o título de uma notícia publicada, e alguém abre o site em seguida
- **THEN** vê o título novo

#### Scenario: Uma leitura que já tinha começado

- **WHEN** uma leitura lenta começa antes da mudança e termina depois dela
- **THEN** passado o tempo máximo de uma leitura, a visita seguinte vê a mudança, e não a versão antiga

#### Scenario: O banco não confirma a mudança

- **WHEN** a gravação termina sem resposta do banco
- **THEN** a última resposta boa continua valendo se o banco estiver fora
- **AND** se ele voltou, a mudança aparece até a segunda visita

#### Scenario: Os eventos

- **WHEN** uma notícia muda no painel
- **THEN** a resposta guardada dos eventos continua valendo

## MODIFIED Requirements

### Requirement: A leitura devolve só o que quem visita pode ver

As leituras de notícias e de eventos SHALL pedir ao banco só as colunas que a página usa, e SHALL devolver só os campos
públicos de cada item. A autoria, as marcas de publicação e de arquivamento, as datas de criação e de alteração e a ordem
NÃO SHALL sair da leitura. Endereço que não comece com `https://` e um domínio SHALL sair vazio, mesmo que esteja no banco.

#### Scenario: O banco manda uma coluna a mais

- **WHEN** a resposta do banco traz, além das colunas pedidas, a autoria ou uma coluna interna
- **THEN** o item devolvido não tem esse campo

#### Scenario: O pedido ao banco

- **WHEN** a leitura consulta o banco
- **THEN** o pedido não inclui a coluna de autoria nem o texto completo da notícia

#### Scenario: Um endereço fora do padrão num evento

- **WHEN** a leitura de eventos recebe uma linha com endereço de inscrição que não é `https`
- **THEN** o evento é devolvido sem esse endereço

#### Scenario: Um endereço sem domínio

- **WHEN** a leitura recebe uma notícia ou um evento com o endereço `https://` sozinho
- **THEN** o item é devolvido sem esse endereço, e o cartão não leva a lugar nenhum

### Requirement: A última resposta boa continua valendo com o banco fora

A leitura pública SHALL guardar só a resposta de sucesso completo do banco e SHALL perguntar de novo depois de 5 minutos. Enquanto
a atualização falhar, a última resposta boa SHALL continuar sendo mostrada, salvo depois de uma mudança no painel. Uma falha NÃO SHALL ser
guardada nem substituir a resposta boa. O registro do servidor NÃO SHALL trazer mensagem do banco, conteúdo nem valor de configuração, também
quando a falha acontece depois da resposta da página.

#### Scenario: O banco cai depois de uma resposta boa

- **WHEN** há resposta guardada e vencida, e o banco está com erro, mudo ou inalcançável
- **THEN** a leitura devolve "disponível", com os itens guardados

#### Scenario: O banco cai logo depois de uma mudança no painel

- **WHEN** uma mudança foi confirmada no painel, e o banco cai antes da visita seguinte
- **THEN** a leitura das notícias devolve "indisponível", e não a versão de antes da mudança

#### Scenario: O banco sempre acima do tempo limite

- **WHEN** há resposta guardada, e o banco passa a demorar mais de 5 s em todo pedido
- **THEN** quem visita continua vendo a última resposta boa, que não se renova enquanto a lentidão durar

#### Scenario: Uma resposta que não é de sucesso completo

- **WHEN** o banco responde com itens e com um código de sucesso diferente do de sucesso completo
- **THEN** a leitura devolve os itens, e a resposta não fica guardada

#### Scenario: O registro da falha por trás

- **WHEN** a atualização de uma resposta guardada falha depois de a página já ter respondido
- **THEN** o registro do servidor diz o tipo da falha
- **AND** não traz a mensagem do banco, nenhum item, o endereço do banco nem a chave
