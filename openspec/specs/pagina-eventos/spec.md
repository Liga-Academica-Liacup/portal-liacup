# pagina-eventos Specification

## Purpose
A página de Eventos, para quem visita o site: os próximos encontros da liga e, na outra aba, os que já
aconteceram, separados pelo dia de Brasília. Ela só abre com a R2 ligada (`R2_PUBLICADA`).

## Requirements

### Requirement: A página de Eventos lista os publicados pela composição do protótipo

Com o site publicado e a R2 ligada, `/eventos` SHALL mostrar, na ordem do protótipo aprovado, o sobretítulo "Eventos", um
único título de nível 1 "Agenda da Liga", as abas e um cartão por evento publicado e não arquivado da aba escolhida, um por
linha, até o teto da leitura. Os textos SHALL ser os aprovados na Q3 do Portão 1 desta change.

#### Scenario: A página com eventos

- **WHEN** alguém abre `/eventos` com o site publicado, a R2 ligada e eventos futuros publicados
- **THEN** vê o sobretítulo, o título, as abas com "Próximos" escolhida e os eventos de hoje em diante, do mais perto ao
  mais longe
- **AND** não vê rascunho nem evento arquivado

#### Scenario: No celular e no desktop

- **WHEN** alguém abre `/eventos` em 390 px e em 1280 px
- **THEN** em 390 px cada cartão tem uma coluna, com a data em cima, e em 1280 px tem a data, o texto e o local lado a lado,
  sem rolagem horizontal em nenhuma das duas

#### Scenario: O evento do dia

- **WHEN** há um evento de hoje, no dia de Brasília, e outro das 22h00 de ontem
- **THEN** o de hoje está em "Próximos", mesmo que a hora dele já tenha passado, e o de ontem está em "Anteriores"

### Requirement: As abas separam próximos e anteriores, cada uma com endereço próprio

As abas "Próximos" e "Anteriores" SHALL ser operáveis por toque e por teclado, com a escolhida anunciada como atual e
marcada também por um traço, e não só pela cor. Cada uma SHALL ter um endereço próprio, que funciona sem script e pode ser
compartilhado. Com script, enquanto a troca não termina, a aba escolhida SHALL mostrar que está em espera.

#### Scenario: Ver os anteriores

- **WHEN** alguém escolhe "Anteriores"
- **THEN** a página mostra os eventos de antes de hoje, do mais recente ao mais antigo, e "Anteriores" é anunciada como a
  atual
- **AND** abrir o mesmo endereço numa aba nova do navegador mostra o mesmo resultado

#### Scenario: Um valor desconhecido no endereço

- **WHEN** alguém abre `/eventos` com uma lista que não existe no endereço
- **THEN** a página mostra "Próximos", sem erro, e o endereço canônico continua `/eventos`

#### Scenario: Só pelo teclado

- **WHEN** alguém percorre as abas com Tab e escolhe uma com Enter
- **THEN** cada aba recebe foco visível, mede pelo menos 44 × 44 px, e a escolha funciona

#### Scenario: A troca demora

- **WHEN** alguém escolhe a outra aba, com script, e a resposta demora
- **THEN** a aba escolhida é marcada na tela e dita ocupada à tecnologia assistiva até a página nova chegar, sem mudar de
  tamanho
- **AND** quando a página nova chega, a marca some

### Requirement: O cartão mostra a data e a hora do evento em Brasília

Cada cartão SHALL mostrar o dia e o mês, a hora de início e, se houver, a de fim, o tipo, o título, a descrição, o local e a observação, com a data e as horas no fuso
de Brasília, em qualquer fuso do servidor. O ano SHALL aparecer na tela só quando não for o corrente em Brasília, e SHALL chegar sempre ao leitor de tela. Evento gravado
às 00h00 de Brasília SHALL aparecer sem hora. O cartão NÃO SHALL mostrar imagem, e o intervalo do início ao fim NÃO SHALL se partir em duas linhas.

#### Scenario: Um evento à noite

- **WHEN** um evento deste ano é às 22h00 de 22 de agosto em Brasília, que já é dia 23 no horário universal
- **THEN** o cartão mostra "22", "AGO" e "22h00"
- **AND** o leitor de tela recebe a data por extenso, com o ano

#### Scenario: Um evento de outro ano

- **WHEN** o ano do evento não é o ano corrente em Brasília
- **THEN** o ano aparece junto do mês

#### Scenario: Um evento sem horário

- **WHEN** o evento está gravado às 00h00 de Brasília
- **THEN** o cartão mostra a data e nenhuma hora

#### Scenario: Início e fim

- **WHEN** o evento vai das 19h00 às 21h00 do mesmo dia de Brasília
- **THEN** o cartão mostra "19h00 – 21h00", e o leitor de tela ouve o início e o fim como um intervalo

#### Scenario: O intervalo não se parte

- **WHEN** um evento com início, fim e o maior local aceito é medido nas nove janelas
- **THEN** "19h00 – 21h00" está inteiro numa linha só, sem rolagem horizontal

#### Scenario: Um fim que não cabe no cartão

- **WHEN** o fim gravado é em outro dia de Brasília, não vem depois do início, não é uma data, ou o evento não tem hora de início
- **THEN** o cartão mostra só o que se sabe, a hora de início ou nenhuma, e a página abre sem erro

#### Scenario: O tipo e a observação

- **WHEN** um evento de "Próximos" ou de "Anteriores" tem tipo e observação
- **THEN** o tipo aparece numa etiqueta acima do título, e a observação, depois do local e da hora

#### Scenario: Sem descrição ou sem local

- **WHEN** o evento não tem descrição, ou não tem local
- **THEN** o cartão não mostra a linha que falta, nem espaço vazio no lugar dela

#### Scenario: Qualquer parte que falta

- **WHEN** os testes montam o cartão com cada combinação de tipo, fim, observação e link de inscrição, presentes ou não
- **THEN** em nenhuma sobra etiqueta, linha ou separador vazio, e a saída diz quantas combinações mediu

#### Scenario: Os textos no maior tamanho

- **WHEN** o tipo, o local e a observação têm o maior tamanho aceito, em 320, 390 e 1280 px
- **THEN** cada um aparece inteiro, quebrando a linha, sem rolagem horizontal

### Requirement: O cartão de um próximo evento com inscrição leva a ela em outra aba

Em "Próximos", o cartão de um evento com link de inscrição SHALL ser inteiro clicável pelo link do título, em outra aba, com
`rel="noopener noreferrer"`, o nome acessível dizendo que abre em nova aba e a linha "Inscrição prévia" na tela. No mouse, no
foco de teclado e pressionado, ele SHALL subir, clarear e escurecer o texto; com a preferência por movimento reduzido, NÃO
SHALL subir. Sem link, e em todo evento de "Anteriores", o título SHALL ser texto e o cartão SHALL ficar parado.

#### Scenario: Um próximo evento com inscrição

- **WHEN** alguém ativa qualquer ponto do cartão de um próximo evento com link de inscrição
- **THEN** a inscrição abre em outra aba, sem passar à página aberta acesso à de origem nem o endereço dela
- **AND** o cartão tem um único elemento interativo, e o leitor de tela anuncia o título e que o link abre em nova aba

#### Scenario: Inscrição e observação juntas

- **WHEN** um próximo evento tem link de inscrição e observação
- **THEN** o cartão mostra as duas, a observação primeiro e "Inscrição prévia" em linha própria, logo abaixo

#### Scenario: O destaque

- **WHEN** o cartão com link recebe o mouse ou o foco de teclado
- **THEN** ele sobe, o fundo clareia e o texto escurece, sem mudar de altura e com zero violações de acessibilidade
- **AND** com a preferência por movimento reduzido, só as cores mudam

#### Scenario: Um próximo evento sem inscrição

- **WHEN** alguém passa o mouse no cartão de um evento sem link de inscrição
- **THEN** o cartão não muda, o título não é link e a linha "Inscrição prévia" não aparece

#### Scenario: Um evento anterior com link gravado

- **WHEN** um evento de "Anteriores" tem link de inscrição no banco
- **THEN** o cartão não tem link, não mostra "Inscrição prévia" e fica parado
- **AND** o tipo e a observação continuam nele

### Requirement: A página de Eventos chega pronta do servidor, sem depender de JavaScript

A página SHALL esperar a leitura no servidor e chegar pronta, com a lista ou o estado, com JavaScript ou sem, e NÃO SHALL
mostrar carregando no lugar da lista.

#### Scenario: Sem JavaScript

- **WHEN** a pessoa abre `/eventos` com o JavaScript desligado
- **THEN** as duas abas, a lista e os três estados aparecem e funcionam, com status 200 e sem nenhum texto do banco

#### Scenario: A leitura demora

- **WHEN** o banco demora a responder, dentro do tempo limite da leitura
- **THEN** a página chega depois, já com a lista, e nada muda de lugar depois de aberta

### Requirement: A página de Eventos diz quando não há evento e quando o banco não responde

Os estados sem próximos, sem anteriores e indisponível SHALL trazer o título, a frase de apoio e as ações aprovados na Q3 do
Portão 1, PROVISÓRIOS até a liga aprovar, com as abas na tela, e NÃO SHALL mostrar mensagem, código ou conteúdo vindo do
banco. "Tentar de novo" SHALL recarregar a página; nos 30 s depois de uma falha, SHALL repetir o aviso sem consultar o banco.

#### Scenario: Nenhum próximo evento

- **WHEN** o banco responde e não há evento de hoje em diante
- **THEN** a página mostra "Nosso próximo encontro está sendo preparado.", a frase "Enquanto isso, acompanhe a Liga no
  Instagram @liacup.unb." e o link "Acompanhar no Instagram", em nova aba, com as abas e sem cartão

#### Scenario: Nenhum evento anterior

- **WHEN** o banco responde e não há evento de antes de hoje
- **THEN** a página mostra "Nenhum evento anterior por aqui ainda.", a frase "Os encontros da Liga que já aconteceram vão
  aparecer aqui." e o link "Ver os próximos eventos", para `/eventos`, com as abas e sem cartão

#### Scenario: O banco não responde

- **WHEN** a leitura diz que o banco está indisponível
- **THEN** a página responde 200 e mostra "Não conseguimos carregar os eventos agora.", a frase "Tente de novo em alguns
  minutos." e as abas, sem cartão e sem nenhum texto do banco
- **AND** mostra o link "Acompanhar no Instagram", em nova aba, e o link "Tentar de novo", para o mesmo endereço

#### Scenario: Tentar de novo

- **WHEN** alguém ativa "Tentar de novo" mais de 30 s depois da falha, e o banco já voltou
- **THEN** a página é pedida outra vez, o banco é consultado de novo e a lista da mesma aba aparece

#### Scenario: Tentar de novo logo depois da falha

- **WHEN** alguém ativa "Tentar de novo" menos de 30 s depois da falha
- **THEN** a página chega na hora, com o mesmo aviso, e o banco não recebe pedido

### Requirement: A página de Eventos declara título, descrição e endereço canônico próprios

Com a R2 ligada, `/eventos` SHALL ter o título da aba "Eventos · LIACUP", a descrição aprovada na Q2 do Portão 1, o endereço
canônico `https://liacup.com.br/eventos` e os dados de compartilhamento, montados pela mesma função das outras páginas.

#### Scenario: O que a página entrega ao buscador

- **WHEN** alguém pede `/eventos`, em qualquer das abas, com o site publicado e a R2 ligada
- **THEN** o título é "Eventos · LIACUP", o canônico é `https://liacup.com.br/eventos`, e há a imagem de compartilhamento das
  outras páginas
- **AND** a descrição é "Roda de conversa, Cine Paliativo, ações na Semana Universitária da UnB e discussões de artigos.",
  inteira e sem mudança, do documento de conteúdo (seção 2.0)

### Requirement: A página de Eventos é medida como as outras páginas da lista

Com o site publicado e a R2 ligada, os testes de ponta a ponta SHALL medir `/eventos` nas sete larguras, com eventos de
exemplo fora de produção e datas relativas ao dia do teste, e a medição de desempenho SHALL medi-la, com os mesmos mínimos
das outras páginas.

#### Scenario: As sete larguras

- **WHEN** os testes de ponta a ponta abrem `/eventos` em 360, 390, 430, 480, 768, 1024 e 1280 px
- **THEN** há zero violações de acessibilidade, nenhuma rolagem horizontal, nenhum pedido a domínio externo, todo link com
  pelo menos 44 × 44 px e um único título de nível 1
- **AND** a saída imprime quantas larguras e quantos alvos mediu

#### Scenario: Desempenho, acessibilidade e SEO

- **WHEN** a medição de desempenho roda com o site publicado e a R2 ligada
- **THEN** `/eventos` fica com pelo menos 90 em desempenho, 95 em acessibilidade e 95 em SEO, e a nota sai na saída

#### Scenario: A página some

- **WHEN** a página de Eventos deixa de existir com a R2 ligada
- **THEN** os testes ficam vermelhos, nomeando `/eventos` e o status recebido

### Requirement: No celular, as abas de Eventos dividem a largura por igual

Até 480 px de largura, as abas "Próximos" e "Anteriores" SHALL ocupar juntas toda a largura do controle, cada uma com metade.
Acima de 480 px, SHALL ficar como antes.

#### Scenario: Em 390 px

- **WHEN** alguém abre `/eventos` em 360, 390, 430 ou 480 px
- **THEN** as duas abas têm a mesma largura, sem vão à direita, e cada uma mede pelo menos 44 × 44 px

#### Scenario: Acima de 480 px

- **WHEN** alguém abre `/eventos` em 768, 1024 ou 1280 px
- **THEN** as abas têm a mesma largura e a mesma posição de antes desta entrega

### Requirement: O cartão de evento com inscrição mostra o ícone de link externo

Em "Próximos", o cartão de um evento com link de inscrição SHALL mostrar, junto do título, o mesmo ícone de link externo dos
cartões de notícia. O ícone SHALL ser decorativo e NÃO SHALL mudar o nome acessível do link. Cartão sem link NÃO SHALL mostrar
o ícone.

#### Scenario: Um próximo evento com inscrição

- **WHEN** alguém vê, em "Próximos", o cartão de um evento com link de inscrição, sem passar o mouse
- **THEN** o ícone de link externo está ao lado do título
- **AND** o leitor de tela anuncia só o título e que o link abre em nova aba

#### Scenario: Um evento sem link

- **WHEN** o evento não tem link de inscrição, ou está em "Anteriores"
- **THEN** o cartão não mostra o ícone
