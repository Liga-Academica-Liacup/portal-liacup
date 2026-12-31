# pagina-noticias Specification

## Purpose

A página de Notícias, para quem visita o site: a lista das notícias publicadas, das mais novas, com o
filtro por categoria e o título de cada cartão abrindo a publicação original em outra aba. Ela só
existe com o interruptor da R2 ligado; desligado, nada da R1 muda. Nasceu na change `pagina-noticias`
(R2), com as categorias e os textos provisórios até a liga aprová-los.

## Requirements

### Requirement: A página de Notícias lista as publicadas pela composição do protótipo

Com o site publicado e a R2 ligada, `/noticias` SHALL mostrar, na ordem do protótipo aprovado, o sobretítulo "Notícias",
um único título de nível 1 "O que a Liga tem feito", o texto de abertura, o filtro e os cartões das notícias publicadas e
não arquivadas, da mais recente para a mais antiga, até o teto da leitura. Os textos SHALL ser os aprovados na Q4 do
Portão 1 desta change.

#### Scenario: A página com notícias

- **WHEN** alguém abre `/noticias` com o site publicado, a R2 ligada e notícias publicadas no banco
- **THEN** vê o sobretítulo, o título "O que a Liga tem feito", a abertura "Notícias da liga e do campo dos cuidados
  paliativos no geral. Os cards com o ícone de link abrem a publicação original em uma nova aba.", o filtro e um cartão
  por notícia publicada, da mais recente para a mais antiga
- **AND** não vê rascunho nem notícia arquivada

#### Scenario: No celular e no desktop

- **WHEN** alguém abre `/noticias` em 390 px e em 1280 px
- **THEN** os cartões ficam numa coluna em 390 px e em três colunas em 1280 px, como no protótipo, sem rolagem horizontal

### Requirement: O filtro mostra todas ou uma categoria, e diz qual está escolhida

O filtro SHALL ter três opções, "Todas", "Notícias da liga" e "Paliativos no geral", operáveis por toque e por teclado,
com a escolhida anunciada como atual e marcada também por um traço, e não só pela cor. Cada opção SHALL ter um endereço
próprio, que funciona sem script e pode ser compartilhado.

#### Scenario: Escolher uma categoria

- **WHEN** alguém escolhe "Paliativos no geral"
- **THEN** a página mostra só as notícias dessa categoria, e "Paliativos no geral" é anunciada como a opção atual
- **AND** o endereço muda para o da categoria, e abrir esse endereço numa aba nova mostra o mesmo resultado

#### Scenario: Voltar para todas

- **WHEN** alguém escolhe "Todas"
- **THEN** a página mostra as notícias das duas categorias, e "Todas" é anunciada como a opção atual

#### Scenario: Uma categoria desconhecida no endereço

- **WHEN** alguém abre `/noticias` com uma categoria que não existe no endereço
- **THEN** a página mostra "Todas", sem erro, e o endereço canônico continua `/noticias`

#### Scenario: Só pelo teclado

- **WHEN** alguém percorre o filtro com Tab e escolhe uma opção com Enter
- **THEN** cada opção recebe foco visível, mede pelo menos 44 × 44 px, e a escolha funciona

### Requirement: O cartão mostra a notícia e, quando há link, abre a publicação original em outra aba

Cada cartão SHALL mostrar a categoria, o título, o resumo, a data no formato do protótipo e, se houver, a fonte. Com link
externo, o título SHALL ser um link que abre a publicação original em outra aba, com `rel="noopener noreferrer"`, o ícone de link decorativo e o
nome acessível dizendo que abre em nova aba. Sem link, o título SHALL ser texto, sem ícone.

#### Scenario: Uma notícia com link externo

- **WHEN** alguém ativa o título de uma notícia com link externo
- **THEN** a publicação original abre em outra aba
- **AND** o link declara que não passa à página aberta nem acesso à de origem nem o endereço de origem
- **AND** o leitor de tela anuncia o título e que o link abre em nova aba, e não anuncia o ícone

#### Scenario: Uma notícia sem link externo

- **WHEN** alguém lê um cartão de notícia sem link externo
- **THEN** o título é texto, não é link e não tem o ícone

#### Scenario: A data não muda de dia

- **WHEN** uma notícia tem a data 10 de agosto de 2026
- **THEN** o cartão mostra "10 ago 2026", em qualquer fuso do servidor

#### Scenario: A fonte

- **WHEN** a notícia tem fonte
- **THEN** o cartão mostra a data e a fonte separadas por " · "
- **AND** sem fonte, mostra só a data

### Requirement: O cartão reserva o lugar da foto

A foto, quando há, SHALL ficar numa faixa no alto, com descrição e espaço reservado. Sem foto, onde os cartões ficam lado a lado, SHALL haver no
lugar dela uma ilustração nas cores da liga, do mesmo tamanho, com três variações que se alternam entre as notícias; em coluna única, NÃO SHALL haver área de imagem.

#### Scenario: Uma notícia com foto

- **WHEN** alguém abre a inicial ou `/noticias` com uma notícia publicada que tem foto
- **THEN** o cartão mostra a foto numa faixa de 180 px de altura no computador e na proporção de 16 por 10 no celular
- **AND** o leitor de tela anuncia a descrição, e o cartão com link continua abrindo a publicação em qualquer ponto, também sobre a foto

#### Scenario: A foto chega depois

- **WHEN** a página aparece antes de a foto terminar de chegar, ou a foto não chega
- **THEN** nada muda de lugar, e o resto do cartão pode ser lido e usado

#### Scenario: Com foto e sem foto na mesma linha

- **WHEN** a lista tem uma notícia com foto ao lado de uma sem foto
- **THEN** a sem foto mostra uma ilustração, com céu em degradê, sol e morros, sem texto, que o leitor de tela não anuncia
- **AND** duas notícias seguidas sem foto não mostram a mesma variação
- **AND** não sobra espaço vazio antes da data por causa da foto do lado, e nada rola para o lado
- **AND** no celular, em coluna única, a sem foto não mostra ilustração

#### Scenario: O peso no celular

- **WHEN** alguém abre `/noticias` no celular com várias notícias com foto
- **THEN** as fotos fora da tela só são pedidas quando a pessoa chega perto delas
- **AND** a página continua com os mínimos de desempenho, acessibilidade e SEO das outras

### Requirement: A lista aparece de 12 em 12

Com JavaScript, `/noticias` SHALL mostrar as 12 notícias mais novas e, havendo mais, um botão "Mostrar mais" que revela 12 por vez, até o teto da
leitura, dentro da categoria escolhida. Revelar NÃO SHALL fazer pedido novo ao banco. Sem JavaScript, SHALL aparecer todas.
Se ele está ligado e não chega, SHALL aparecer todas em cerca de 10 segundos, sem botão.

#### Scenario: Mostrar mais

- **WHEN** há 30 notícias e a pessoa escolhe "Mostrar mais"
- **THEN** aparecem 24, o foco vai à primeira nova, e o leitor de tela é avisado
- **AND** a tela não volta ao topo, e nada do que já estava nela muda de lugar

#### Scenario: Não há mais

- **WHEN** todas as notícias já aparecem, ou são 12 ou menos
- **THEN** não há botão

#### Scenario: As que ainda não aparecem

- **WHEN** a página tem notícias ainda não reveladas
- **THEN** nem o teclado nem o leitor de tela chegam a elas, e as fotos delas não são pedidas

### Requirement: A página de Notícias chega pronta do servidor, sem depender de JavaScript

A página SHALL esperar a leitura no servidor e chegar pronta, com a lista ou o estado, com JavaScript ou sem, e NÃO SHALL
mostrar carregando (Q13 (a) do gestor, 21/12/2026). O padrão dos estados SHALL manter a variante carregando, que diz só ao
leitor de tela o aviso de quem a usa, para uso fora de /noticias.

#### Scenario: Sem JavaScript

- **WHEN** a pessoa abre /noticias com o JavaScript desligado
- **THEN** a lista, o vazio, a categoria vazia e o indisponível aparecem como com JavaScript
- **AND** o "Tentar de novo" recarrega a página e, com o banco de volta e passados 30 s da falha, a lista aparece

#### Scenario: A leitura demora

- **WHEN** o banco demora a responder, dentro dos 5 s da camada
- **THEN** a página chega depois, já com a lista, sem carregando nem cartão fantasma, e nada muda de lugar depois de
  aberta

### Requirement: A página diz quando não há notícia e quando o banco não responde

Os estados vazio, categoria vazia e indisponível SHALL trazer o título aprovado na Q4 do Portão 1, uma frase de apoio
PROVISÓRIA (à espera da liga) e as ações com os rótulos aprovados pelo Gabriel em 21/12/2026, e NÃO SHALL mostrar
mensagem, código ou conteúdo vindo do banco. Com o banco indisponível, a página SHALL continuar de pé, com o título, a
abertura e a frase neutra. "Tentar de novo" SHALL recarregar a página; nos 30 s depois de uma falha, SHALL repetir o aviso sem
consultar o banco.

#### Scenario: Nenhuma notícia publicada

- **WHEN** o banco responde e não há notícia publicada
- **THEN** a página mostra o título "Nenhuma notícia publicada ainda.", a frase de apoio "As notícias da Liga vão
  aparecer aqui. Enquanto isso, acompanhe a Liga no Instagram @liacup.unb." e o link "Acompanhar no Instagram", em nova
  aba, sem o filtro e sem cartão

#### Scenario: Uma categoria vazia

- **WHEN** há notícias publicadas, mas nenhuma na categoria escolhida
- **THEN** a página mostra o título "Nenhuma notícia nesta categoria ainda.", a frase de apoio "Escolha outra categoria
  acima ou veja todas as notícias de uma vez." e o link "Ver todas as notícias", para /noticias, com o filtro

#### Scenario: O banco não responde

- **WHEN** a leitura diz que o banco está indisponível
- **THEN** a página responde 200 e mostra "Não conseguimos carregar as notícias agora. Tente de novo em alguns minutos.",
  dividida no ponto em título e frase de apoio, sem o filtro e sem cartão
- **AND** mostra o link "Tentar de novo", para o mesmo endereço, que recarrega a página, e o link "Acompanhar no
  Instagram", em nova aba
- **AND** nenhum texto do banco aparece na página

#### Scenario: Tentar de novo logo depois da falha

- **WHEN** alguém ativa "Tentar de novo" menos de 30 s depois da falha
- **THEN** a página chega na hora, com o mesmo aviso, e o banco não recebe pedido

### Requirement: A página de Notícias declara título, descrição e endereço canônico próprios

Com a R2 ligada, `/noticias` SHALL ter o título da aba "Notícias · LIACUP", a descrição aprovada na Q4 do Portão 1, o
endereço canônico `https://liacup.com.br/noticias` e os dados de compartilhamento, montados pela mesma função das outras
páginas.

#### Scenario: O que a página entrega ao buscador

- **WHEN** alguém pede `/noticias` com o site publicado e a R2 ligada
- **THEN** o título é "Notícias · LIACUP", a descrição tem de 70 a 160 caracteres, o canônico é
  `https://liacup.com.br/noticias`, e há a imagem de compartilhamento das outras páginas

### Requirement: A página de Notícias é medida como as outras páginas da lista

Com o site publicado e a R2 ligada, os testes de ponta a ponta SHALL medir `/noticias` nas sete larguras, com cartões
vindos de dados de exemplo fora de produção, e a medição de desempenho SHALL medi-la, com os mesmos mínimos das outras
páginas.

#### Scenario: As sete larguras

- **WHEN** os testes de ponta a ponta abrem `/noticias` em 360, 390, 430, 480, 768, 1024 e 1280 px
- **THEN** há zero violações de acessibilidade, nenhuma rolagem horizontal, nenhum pedido a domínio externo, todo link e
  opção do filtro com pelo menos 44 × 44 px e um único título de nível 1
- **AND** a saída imprime quantas larguras e quantos alvos mediu

#### Scenario: Desempenho, acessibilidade e SEO

- **WHEN** a medição de desempenho roda com o site publicado e a R2 ligada
- **THEN** `/noticias` fica com pelo menos 90 em desempenho, 95 em acessibilidade e 95 em SEO, e a nota sai na saída

#### Scenario: A página some

- **WHEN** a página de Notícias deixa de existir com a R2 ligada
- **THEN** os testes ficam vermelhos, nomeando `/noticias` e o status recebido

### Requirement: A troca de categoria dá sinal enquanto a página nova não chega

Com script, enquanto a troca de categoria não termina, a opção escolhida SHALL mostrar que está em espera, de um jeito que
não depende só da cor, e SHALL ser dita ocupada à tecnologia assistiva. A lista que está na tela SHALL continuar visível até
a nova chegar. Sem script, nada SHALL mudar.

#### Scenario: A troca demora

- **WHEN** alguém escolhe outra categoria, com script, e a resposta demora
- **THEN** a opção escolhida é marcada na tela e dita ocupada, sem mudar de tamanho, e a lista de antes continua na tela
- **AND** quando a página nova chega, a marca some, e a opção escolhida é anunciada como a atual

#### Scenario: Sem script

- **WHEN** alguém escolhe uma categoria com o JavaScript desligado
- **THEN** a página da categoria abre como antes desta change
