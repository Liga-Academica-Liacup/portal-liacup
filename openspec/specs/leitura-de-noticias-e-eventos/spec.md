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

Cada leitura de notícias ou de eventos SHALL fazer no máximo um pedido ao banco. Quando ele falha, a leitura SHALL devolver logo a
última resposta boa ou, sem ela, "indisponível", sem tentar de novo por conta própria. A falha NÃO SHALL ficar guardada. Durante
30 s depois dela, o mesmo servidor NÃO SHALL perguntar de novo por aquela lista; passado esse tempo, a leitura seguinte SHALL
perguntar. Acertar a data do servidor NÃO SHALL mudar esse intervalo.

#### Scenario: O banco responde com erro

- **WHEN** o banco responde à leitura com o erro de serviço fora do ar, e não há resposta guardada
- **THEN** a leitura devolve "indisponível" sem esperar, e o banco recebeu um pedido só

#### Scenario: O endereço não aceita conexão

- **WHEN** a leitura aponta para um endereço que recusa a conexão, e não há resposta guardada
- **THEN** a leitura devolve "indisponível" sem esperar o tempo limite

#### Scenario: Outra visita logo depois da falha

- **WHEN** uma leitura falhou há menos de 30 s, e a mesma lista é lida de novo no mesmo servidor
- **THEN** a leitura devolve na hora a última resposta boa ou, sem ela, "indisponível"
- **AND** o banco não recebe pedido

#### Scenario: Só uma das listas falhou

- **WHEN** a leitura dos eventos falhou há menos de 30 s, e a das notícias não
- **THEN** a leitura das notícias pergunta ao banco normalmente

#### Scenario: O banco volta

- **WHEN** uma leitura falhou e, na primeira depois dos 30 s, o banco já responde
- **THEN** essa leitura devolve "disponível", com os itens

### Requirement: Quem chama pode esperar menos que o tempo limite

Quem chama a leitura MAY pedir uma espera menor que o tempo limite. Passada a espera, contada da chegada de quem chama, a leitura
SHALL devolver "indisponível", e o pedido ao banco SHALL continuar até responder ou até o tempo limite, para que a resposta boa
fique guardada para a leitura seguinte. Isso SHALL valer também para quem espera um pedido que outra visita começou. Sem espera
pedida, o tempo limite SHALL continuar o de antes.

#### Scenario: A resposta chega depois da espera

- **WHEN** quem chama espera 1,5 s, e o banco responde em 3 s
- **THEN** a leitura devolve "indisponível" em 1,5 s, e o pedido não é cancelado
- **AND** a leitura seguinte, feita depois da resposta, devolve os itens sem esperar o banco

#### Scenario: A resposta não chega

- **WHEN** quem chama espera 1,5 s, e o banco não responde
- **THEN** o pedido é cancelado no tempo limite da leitura, e nenhum erro sai sem tratamento
- **AND** o registro do servidor diz o tipo da falha, sem a mensagem do banco nem nenhum valor de configuração

#### Scenario: O pedido já estava em curso

- **WHEN** alguém chega com espera de 1,5 s quando o pedido da mesma lista já corre há 1 s, e o banco não responde
- **THEN** essa pessoa recebe "indisponível" 1,5 s depois de chegar, sem um segundo pedido ao banco

#### Scenario: Sem espera pedida

- **WHEN** a página de Notícias ou a de Eventos lê o banco, e ele demora 3 s
- **THEN** a página espera e chega com os itens, como antes

### Requirement: Cada lista tem um pedido ao banco por vez, de no máximo cinco segundos

Em cada servidor, a leitura pública SHALL ter no máximo um pedido em curso por lista: a dos eventos, a das notícias e a das
notícias de cada categoria. Quem chega enquanto ele corre SHALL esperar o mesmo pedido. Todo pedido SHALL ser cancelado ao fim de
5 s, também quando a resposta guardada já foi mostrada e a atualização acontece depois. A inicial e a página de Notícias sem
filtro SHALL usar a mesma lista guardada.

#### Scenario: Muitas visitas ao mesmo tempo

- **WHEN** 20 pessoas abrem a inicial juntas, com a R2 ligada, sem resposta guardada ou com ela vencida, e o banco está lento, com
  erro ou mudo
- **THEN** o banco recebe no máximo 2 pedidos: um dos eventos e um das notícias

#### Scenario: A atualização por trás com o banco mudo

- **WHEN** a resposta guardada venceu, alguém abre a página, e o banco recebe o pedido e não responde
- **THEN** a pessoa recebe a página na hora, com a resposta guardada
- **AND** o pedido é cancelado aos 5 s, e o servidor fica livre

#### Scenario: A inicial e a página de Notícias

- **WHEN** alguém abre a inicial e, em seguida, a página de Notícias sem filtro, dentro da validade da resposta guardada
- **THEN** o banco recebe um pedido de notícias só, e cada página mostra a quantidade dela

#### Scenario: Categorias diferentes

- **WHEN** duas pessoas abrem ao mesmo tempo duas categorias de notícias
- **THEN** cada categoria faz o próprio pedido, e nenhuma recebe a lista da outra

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

### Requirement: Os eventos vêm de uma leitura só, que vale depois da meia-noite

Os próximos, os anteriores e os eventos da inicial SHALL sair da mesma lista guardada: os 100 eventos publicados e não arquivados de
data mais recente, do futuro para o passado, pedidos ao banco sem o dia de hoje no pedido. A divisão entre próximos e anteriores
SHALL ser feita a cada visita, pelo dia de Brasília. O limite de 100 é conhecido: com mais de 100 eventos futuros publicados, os
mais próximos não aparecem, e com mais de 50, "anteriores" pode trazer menos que o teto.

#### Scenario: A meia-noite com o banco fora

- **WHEN** a lista foi guardada num dia, o banco cai, e alguém visita o site depois da meia-noite de Brasília
- **THEN** os eventos continuam aparecendo, na inicial e nas duas abas da página de Eventos

#### Scenario: O evento do dia muda de lista na hora certa

- **WHEN** a mesma lista guardada é lida às 23h59 e às 00h01 de Brasília
- **THEN** o evento daquele dia está em próximos na primeira leitura e em anteriores na segunda
- **AND** o banco não precisou responder de novo

#### Scenario: Dois eventos na mesma data e hora

- **WHEN** dois eventos têm a mesma data e hora, e ordens diferentes
- **THEN** o de ordem menor vem primeiro, tanto em próximos quanto em anteriores

#### Scenario: Mais de 50 eventos futuros

- **WHEN** há 60 eventos futuros e 60 passados publicados
- **THEN** próximos traz os 50 mais perto, e anteriores traz os 40 mais recentes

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
