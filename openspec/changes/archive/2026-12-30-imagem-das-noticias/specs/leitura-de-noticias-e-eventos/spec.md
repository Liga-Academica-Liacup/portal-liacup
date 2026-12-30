# Delta · leitura-de-noticias-e-eventos

## MODIFIED Requirements

### Requirement: A leitura devolve só o que quem visita pode ver

As leituras de notícias e de eventos SHALL pedir ao banco só as colunas que a página usa, e SHALL devolver só os campos
públicos de cada item. A autoria, as marcas de publicação e de arquivamento, as datas de criação e de alteração e a ordem
NÃO SHALL sair da leitura. Endereço sem `https://` e um domínio, ou com usuário ou senha, SHALL sair vazio. A foto SHALL sair como
identificador e descrição, e nunca como endereço.

#### Scenario: O banco manda uma coluna a mais

- **WHEN** a resposta do banco traz, além das colunas pedidas, a autoria ou uma coluna interna
- **THEN** o item devolvido não tem esse campo

#### Scenario: O pedido ao banco

- **WHEN** a leitura consulta o banco
- **THEN** o pedido não inclui a coluna de autoria, o texto completo da notícia nem o endereço de imagem antigo

#### Scenario: Um endereço fora do padrão num evento

- **WHEN** a leitura de eventos recebe uma linha com endereço de inscrição que não é `https`
- **THEN** o evento é devolvido sem esse endereço

#### Scenario: Um endereço sem domínio

- **WHEN** a leitura recebe uma notícia ou um evento com o endereço `https://` sozinho, ou feito só de pontos
- **THEN** o item é devolvido sem esse endereço, e o cartão não leva a lugar nenhum

#### Scenario: Um endereço que parece ser de outro

- **WHEN** a leitura recebe uma notícia ou um evento com um endereço que traz um nome antes do domínio, como `https://conhecido@outro.example/`
- **THEN** o item é devolvido sem esse endereço

#### Scenario: Uma notícia com foto

- **WHEN** a leitura recebe uma notícia publicada com foto
- **THEN** o item traz o identificador e a descrição da foto
- **AND** sem foto, ou com um identificador malformado, o item vem sem os dois

### Requirement: A mudança feita no painel não espera a validade da resposta guardada

Depois de uma mudança confirmada pelo banco numa notícia que já existia, a resposta guardada das notícias SHALL deixar de valer, e a visita seguinte
SHALL perguntar ao banco. Ela SHALL deixar de valer de novo depois do tempo máximo de uma leitura, para uma leitura começada antes da mudança não ficar
guardada. A pessoa que fez a mudança NÃO SHALL esperar por isso. Se essa segunda vez falhar, o registro do servidor SHALL dizer.

#### Scenario: Publicar

- **WHEN** a pessoa publica uma notícia, e alguém abre em seguida a inicial e a página de Notícias, com a R2 ligada
- **THEN** as duas mostram a notícia, mesmo com uma resposta guardada há menos de 5 minutos

#### Scenario: Tirar do ar ou arquivar

- **WHEN** a pessoa tira do ar ou arquiva uma notícia publicada, e alguém abre o site em seguida, também com a categoria dela escolhida
- **THEN** ela não aparece

#### Scenario: Corrigir uma publicada

- **WHEN** a pessoa troca o título de uma notícia publicada, e alguém abre o site em seguida
- **THEN** vê o título novo

#### Scenario: Trocar a foto de uma publicada

- **WHEN** a pessoa troca ou tira a foto de uma notícia publicada, e alguém abre o site em seguida
- **THEN** o cartão mostra a foto nova, ou nenhuma

#### Scenario: Uma leitura que já tinha começado

- **WHEN** uma leitura lenta começa antes da mudança e termina depois dela
- **THEN** passado o tempo máximo de uma leitura, a visita seguinte vê a mudança, e não a versão antiga

#### Scenario: O banco não confirma a mudança

- **WHEN** a gravação termina sem resposta do banco
- **THEN** a última resposta boa continua valendo se o banco estiver fora
- **AND** se ele voltou, a mudança aparece até a segunda visita

#### Scenario: A segunda vez falha

- **WHEN** o portal não consegue pedir de novo que a resposta guardada deixe de valer, depois de a pessoa já ter recebido a tela
- **THEN** o registro do servidor traz uma linha fixa, só com o assunto e o tipo da falha
- **AND** a pessoa não vê erro nenhum

#### Scenario: Os eventos

- **WHEN** uma notícia muda no painel
- **THEN** a resposta guardada dos eventos continua valendo
