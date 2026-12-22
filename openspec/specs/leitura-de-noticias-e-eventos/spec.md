# leitura-de-noticias-e-eventos Specification

## Purpose
A camada que lê as notícias e os eventos do banco para quem visita o site, sem tela: só o que está
publicado e não arquivado, só as colunas públicas, só com a chave publicável, os eventos divididos em
próximos e anteriores pelo dia de Brasília, e o banco fora dito como "indisponível", sem derrubar a
página. Nasceu na change `leitura-de-noticias-e-eventos` (R2); as páginas que a usam são as changes
seguintes da R2.

## Requirements

### Requirement: A leitura das notícias traz só o publicado, das mais novas, com limite

A leitura das notícias SHALL devolver só as notícias publicadas e não arquivadas, da data mais recente para a mais antiga e,
na mesma data, pela ordem definida pela diretoria. Ela SHALL devolver no máximo o número pedido por quem chama, e nunca mais
que um teto fixo.

#### Scenario: Um rascunho

- **WHEN** o banco tem uma notícia não publicada
- **THEN** a leitura não a devolve

#### Scenario: Uma notícia arquivada

- **WHEN** o banco tem uma notícia publicada e arquivada
- **THEN** a leitura não a devolve

#### Scenario: A ordem

- **WHEN** o banco tem notícias publicadas em datas diferentes, e duas na mesma data com ordens diferentes
- **THEN** a leitura devolve primeiro a de data mais recente
- **AND** na mesma data, primeiro a de ordem menor

#### Scenario: O limite

- **WHEN** quem chama pede 2 notícias e há 3 publicadas
- **THEN** a leitura devolve as 2 mais recentes

#### Scenario: Um limite acima do teto

- **WHEN** quem chama pede mais notícias do que o teto
- **THEN** a leitura devolve no máximo o teto

#### Scenario: Nenhuma notícia publicada

- **WHEN** o banco responde e não há notícia publicada
- **THEN** a leitura diz que está disponível, com nenhum item

### Requirement: A leitura devolve só o que quem visita pode ver

As leituras de notícias e de eventos SHALL pedir ao banco só as colunas que a página usa, e SHALL devolver só os campos
públicos de cada item. A autoria, as marcas de publicação e de arquivamento, as datas de criação e de alteração e a ordem
NÃO SHALL sair da leitura. Endereço que não comece com `https://` SHALL sair vazio, mesmo que esteja no banco.

#### Scenario: O banco manda uma coluna a mais

- **WHEN** a resposta do banco traz, além das colunas pedidas, a autoria ou uma coluna interna
- **THEN** o item devolvido não tem esse campo

#### Scenario: O pedido ao banco

- **WHEN** a leitura consulta o banco
- **THEN** o pedido não inclui a coluna de autoria nem o texto completo da notícia

#### Scenario: Um endereço fora do padrão num evento

- **WHEN** a leitura de eventos recebe uma linha com endereço de inscrição que não é `https`
- **THEN** o evento é devolvido sem esse endereço

### Requirement: Os eventos se dividem em próximos e anteriores pelo dia de Brasília

A leitura dos eventos SHALL dar duas listas: os próximos, do mais perto ao mais longe, e os anteriores, do mais recente ao
mais antigo, cada uma com limite e teto, só com eventos publicados e não arquivados. O evento passado SHALL ser decidido na
hora da leitura, pela data do evento comparada com o dia de hoje no fuso de Brasília, e nunca por uma marca gravada. O
evento do próprio dia SHALL ficar em próximos até a meia-noite de Brasília.

#### Scenario: Pouco antes da meia-noite em Brasília

- **WHEN** a leitura roda às 23h59 de um dia em Brasília
- **THEN** o evento das 22h00 do dia anterior está em anteriores
- **AND** o evento das 00h30 do dia seguinte está em próximos

#### Scenario: Logo depois da meia-noite em Brasília

- **WHEN** a leitura roda às 00h01 em Brasília
- **THEN** o evento das 22h00 da véspera, que já é o dia seguinte no horário universal, está em anteriores
- **AND** o evento de amanhã está em próximos

#### Scenario: O evento de hoje

- **WHEN** a leitura roda num dia que tem um evento marcado para mais cedo e outro para mais tarde
- **THEN** os dois estão em próximos

#### Scenario: A ordem das duas listas

- **WHEN** há vários eventos futuros e vários passados
- **THEN** os próximos vêm do mais perto ao mais longe
- **AND** os anteriores vêm do mais recente ao mais antigo

#### Scenario: Um evento não publicado ou arquivado

- **WHEN** um evento futuro não está publicado, ou está arquivado
- **THEN** ele não aparece em nenhuma das duas listas

### Requirement: O banco indisponível é dito, e não derruba quem chama

Quando o banco não responder como devia, a leitura SHALL devolver um resultado que diz "indisponível", diferente do
resultado "disponível, com nenhum item". Isso inclui o banco que responde com erro, o pedido que não chega, o banco que não
responde dentro de um tempo limite e a falta do endereço ou da chave. A leitura NÃO SHALL lançar erro, e o resultado NÃO
SHALL trazer a mensagem nem o conteúdo da resposta do banco.

#### Scenario: O banco responde com erro

- **WHEN** o banco responde à leitura com um erro, inclusive o de projeto pausado ou o de chave recusada
- **THEN** a leitura devolve "indisponível"

#### Scenario: O endereço não responde

- **WHEN** a leitura aponta para um endereço em que nada responde
- **THEN** a leitura devolve "indisponível"

#### Scenario: O banco demora demais

- **WHEN** o banco não responde dentro do tempo limite
- **THEN** a leitura devolve "indisponível" ao fim do tempo limite, sem esperar mais

#### Scenario: Falta a configuração

- **WHEN** falta o endereço do banco ou a chave pública
- **THEN** a leitura devolve "indisponível", sem lançar erro

#### Scenario: A mensagem do banco não sai

- **WHEN** o banco responde com um erro que traz uma mensagem
- **THEN** o resultado devolvido não contém essa mensagem
- **AND** o registro do servidor diz o tipo da falha sem a mensagem nem nenhum valor de configuração

#### Scenario: Vazio não é indisponível

- **WHEN** o banco responde com sucesso e nenhuma linha
- **THEN** a leitura devolve "disponível", com nenhum item, e não "indisponível"

### Requirement: A leitura usa só a chave publicável

As leituras de notícias e de eventos SHALL falar com o banco só com a chave publicável, sem sessão, pelos clientes de
servidor que já existem. Elas NÃO SHALL usar a chave secreta, e quem as chama NÃO SHALL poder trocar o cliente que elas
usam.

#### Scenario: A leitura roda

- **WHEN** qualquer uma das leituras consulta o banco
- **THEN** o cliente que ignora as políticas de acesso não é criado nem usado

#### Scenario: O que o público lê

- **WHEN** a leitura roda contra o banco real, com a chave publicável
- **THEN** ela recebe só o que a política de leitura pública mostra

### Requirement: A leitura das notícias traz a categoria e a fonte, e filtra por categoria

A leitura das notícias SHALL devolver a categoria e a fonte de cada notícia. Quem chama MAY pedir uma das duas categorias;
nesse caso a leitura SHALL devolver só as notícias dela, com o mesmo filtro de publicadas, a mesma ordem e o mesmo limite,
contado dentro da categoria. Sem categoria pedida, a leitura SHALL devolver as das duas.

#### Scenario: Pedir uma categoria

- **WHEN** há notícias publicadas nas duas categorias e quem chama pede uma
- **THEN** a leitura devolve só as daquela categoria, das mais novas para as mais antigas

#### Scenario: O limite dentro da categoria

- **WHEN** quem chama pede 2 notícias de uma categoria que tem 3, e a outra tem notícias mais novas
- **THEN** a leitura devolve as 2 mais recentes da categoria pedida

#### Scenario: Sem categoria

- **WHEN** quem chama não pede categoria
- **THEN** a leitura devolve notícias das duas categorias, cada uma com a categoria e a fonte

#### Scenario: Categoria sem notícia

- **WHEN** o banco responde e a categoria pedida não tem notícia publicada
- **THEN** a leitura diz que está disponível, com nenhum item, e não "indisponível"

### Requirement: A leitura pública pergunta ao banco uma vez só

Cada leitura de notícias ou de eventos SHALL fazer no máximo um pedido ao banco. Quando ele falha, a leitura SHALL devolver
"indisponível" logo, sem tentar de novo por conta própria. A falha NÃO SHALL ficar guardada: a leitura seguinte SHALL
perguntar de novo.

#### Scenario: O banco responde com erro

- **WHEN** o banco responde à leitura com o erro de serviço fora do ar
- **THEN** a leitura devolve "indisponível" sem esperar, e o banco recebeu um pedido só

#### Scenario: O endereço não aceita conexão

- **WHEN** a leitura aponta para um endereço que recusa a conexão
- **THEN** a leitura devolve "indisponível" sem esperar o tempo limite

#### Scenario: O banco volta

- **WHEN** uma leitura falhou e, na seguinte, o banco já responde
- **THEN** a leitura seguinte devolve "disponível", com os itens

### Requirement: Quem chama pode esperar menos que o tempo limite

Quem chama a leitura MAY pedir uma espera menor que o tempo limite. Passada a espera, a leitura SHALL devolver "indisponível",
e o pedido ao banco SHALL continuar até responder ou até o tempo limite, para que a resposta boa fique guardada para a leitura
seguinte. Sem espera pedida, o tempo limite SHALL continuar o de antes.

#### Scenario: A resposta chega depois da espera

- **WHEN** quem chama espera 1,5 s, e o banco responde em 3 s
- **THEN** a leitura devolve "indisponível" em 1,5 s, e o pedido não é cancelado
- **AND** a leitura seguinte, feita depois da resposta, devolve os itens sem esperar o banco

#### Scenario: A resposta não chega

- **WHEN** quem chama espera 1,5 s, e o banco não responde
- **THEN** o pedido é cancelado no tempo limite da leitura, e nenhum erro sai sem tratamento
- **AND** o registro do servidor diz o tipo da falha, sem a mensagem do banco nem nenhum valor de configuração

#### Scenario: Sem espera pedida

- **WHEN** a página de Notícias ou a de Eventos lê o banco, e ele demora 3 s
- **THEN** a página espera e chega com os itens, como antes
