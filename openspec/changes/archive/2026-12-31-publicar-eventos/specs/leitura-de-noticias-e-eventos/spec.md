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
- **THEN** o pedido não inclui a coluna de autoria nem o texto completo da notícia

#### Scenario: O tipo, o fim e a observação de um evento

- **WHEN** a leitura recebe um evento publicado com tipo, fim e observação
- **THEN** o item traz os três
- **AND** o que falta, ou o texto só com espaços, sai vazio, e a leitura não falha por isso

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

### Requirement: A última resposta boa continua valendo com o banco fora

A leitura pública SHALL guardar só a resposta de sucesso completo do banco e SHALL perguntar de novo depois de 5 minutos. Enquanto
a atualização falhar, a última resposta boa SHALL continuar sendo mostrada, salvo depois de uma mudança no painel. Uma falha NÃO SHALL ser
guardada nem substituir a resposta boa. O registro do servidor NÃO SHALL trazer mensagem do banco, conteúdo nem valor de configuração, também
quando a falha acontece depois da resposta da página.

#### Scenario: O banco cai depois de uma resposta boa

- **WHEN** há resposta guardada e vencida, e o banco está com erro, mudo ou inalcançável
- **THEN** a leitura devolve "disponível", com os itens guardados

#### Scenario: O banco cai logo depois de uma mudança no painel

- **WHEN** uma mudança numa notícia ou num evento foi confirmada no painel, e o banco cai antes da visita seguinte
- **THEN** a leitura do que mudou, notícias ou eventos, devolve "indisponível", e não a versão de antes da mudança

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

### Requirement: A mudança feita no painel não espera a validade da resposta guardada

Depois de uma mudança confirmada pelo banco numa notícia ou num evento que já existia, a resposta guardada das notícias, ou a dos eventos, SHALL deixar de valer, e a
visita seguinte SHALL perguntar ao banco. Ela SHALL deixar de valer de novo depois do tempo máximo de uma leitura, para uma leitura começada antes da mudança não ficar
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

#### Scenario: Publicar ou corrigir um evento

- **WHEN** a pessoa publica um evento, ou salva um que já está no site, e alguém abre em seguida a inicial e a página de Eventos, com a R2 ligada
- **THEN** o evento de hoje em diante está em "Próximos" e nos próximos da inicial, e o que já passou, em "Anteriores", com o que foi salvo
- **AND** o que já passou está também nos últimos da inicial quando não há nenhum de hoje em diante

#### Scenario: Tirar do ar ou arquivar um evento

- **WHEN** a pessoa tira do ar ou arquiva um evento publicado, e alguém abre o site em seguida
- **THEN** ele não aparece em "Próximos", em "Anteriores", nos próximos da inicial nem nos últimos da inicial, com outro evento à vista em cada um

#### Scenario: Restaurar um evento

- **WHEN** a pessoa restaura um evento arquivado, e alguém abre o site em seguida
- **THEN** ele não aparece em nenhum dos quatro lugares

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

- **WHEN** uma notícia muda no painel, ou um evento muda
- **THEN** a resposta guardada do outro assunto continua valendo
