# cabecalhos-de-seguranca Specification

## Purpose
Que toda resposta do portal diga ao navegador como se proteger: de onde pode vir script, que o site
não se embute em outro, que só se fala com ele por conexão segura e o que ele não usa. Nasceu na
change `preparar-lancamento` (R1), antes do lançamento.

## Requirements

### Requirement: Toda resposta do site traz os cabeçalhos de segurança

Toda resposta do portal, nos dois modos do interruptor, SHALL trazer a política de conteúdo, com a
proibição de ser embutido em outro site, a exigência de conexão segura por pelo menos um ano, a
proibição de adivinhar o tipo do arquivo, a política de envio do endereço de origem e a política de
recursos do navegador.

#### Scenario: As páginas da lista com o site publicado

- **WHEN** alguém pede cada página da lista única com o site publicado
- **THEN** cada resposta traz `Content-Security-Policy` com `frame-ancestors 'none'`,
  `Strict-Transport-Security` com `max-age` de pelo menos 31536000, `X-Content-Type-Options:
  nosniff`, `Referrer-Policy: strict-origin-when-cross-origin` e `Permissions-Policy` negando
  câmera, microfone e localização
- **AND** a saída do teste imprime quantas rotas e quantos cabeçalhos conferiu

#### Scenario: A raiz e o redirecionamento com o site não publicado

- **WHEN** alguém pede a raiz e `/sobre` com o site não publicado, sem seguir redirecionamento
- **THEN** a raiz responde a página em construção e `/sobre` responde 307 para `/`
- **AND** as duas respostas trazem os mesmos cabeçalhos do cenário anterior

#### Scenario: A resposta de página não encontrada

- **WHEN** alguém pede `/endereco-que-nao-existe` com o site publicado
- **THEN** a resposta 404 traz os mesmos cabeçalhos

#### Scenario: A produção não muda de tela

- **WHEN** alguém abre a raiz com o site não publicado, em 390 e 1280 px
- **THEN** a tela é a mesma de antes desta change, pixel a pixel

### Requirement: Só roda script do próprio site, autorizado a cada resposta

A política de conteúdo SHALL permitir script só do próprio site e só quando autorizado por um valor
novo a cada resposta, sem liberar script embutido de forma geral, e SHALL proibir objeto embutido e
troca do endereço base.

#### Scenario: A política não libera script embutido

- **WHEN** alguém lê a política de conteúdo de uma página da lista
- **THEN** a regra de script não contém `'unsafe-inline'` nem `'unsafe-eval'`, e contém um valor de
  autorização
- **AND** a política contém `object-src 'none'` e `base-uri 'self'`

#### Scenario: O valor de autorização muda a cada resposta

- **WHEN** alguém pede a mesma página da lista duas vezes
- **THEN** o valor de autorização da política é diferente nas duas respostas

#### Scenario: Script injetado não roda

- **WHEN** uma página da lista chega ao navegador, no teste, com um script embutido a mais no
  documento, sem o valor de autorização
- **THEN** o navegador não o executa e registra uma violação da política

### Requirement: As páginas funcionam dentro da própria política

Cada página da lista, a página de não encontrada e a raiz não publicada SHALL abrir e funcionar sem
nenhuma violação da política de conteúdo, mantendo as notas mínimas de desempenho, acessibilidade e
SEO que já valem para elas.

#### Scenario: Nenhuma violação nas sete larguras

- **WHEN** os testes de ponta a ponta abrem cada página da lista com o site publicado, e a raiz com o
  site não publicado, nas sete larguras
- **THEN** nenhuma violação da política de conteúdo é registrada
- **AND** a saída imprime quantas páginas e quantas violações mediu

#### Scenario: O menu lateral continua abrindo

- **WHEN** alguém abre o menu lateral em 390 px, com a política em vigor
- **THEN** o menu abre e fecha como antes, sem violação registrada

#### Scenario: As notas continuam

- **WHEN** a medição de desempenho roda contra a versão compilada, com a política em vigor
- **THEN** cada página da lista fica com pelo menos 90 em desempenho, 95 em acessibilidade e 95 em
  SEO

### Requirement: Os endereços que escapam do interruptor têm política própria, sem valor de autorização

Os endereços que não passam pelo interruptor (`_next/static`, `_next/image` e as extensões de
imagem e de fonte) SHALL responder com uma política sem valor de autorização, com script só do
próprio site, sem `'unsafe-inline'` fora do desenvolvimento, e com estilo embutido liberado só pelo
hash de cada texto conhecido.

#### Scenario: Um endereço com extensão que não existe

- **WHEN** alguém pede `/qualquer.png`, com o site publicado ou não publicado
- **THEN** a resposta 404 traz os cabeçalhos do primeiro requisito, com a política sem valor de
  autorização
- **AND** é a exceção decidida (Q10 (b) do gestor): o script do framework não roda ali, e o navegador
  registra a recusa dele e nenhuma recusa de estilo

#### Scenario: A página de não encontrada do framework continua arrumada

- **WHEN** alguém abre `/qualquer.png` com o site não publicado
- **THEN** a página do framework aparece centralizada, como na produção, sem recusa de estilo,
  porque o estilo dela é liberado pelo hash de cada um dos seus cinco textos

#### Scenario: A política sem valor de autorização lista só os hashes conhecidos

- **WHEN** o teste de unidade lê a política sem valor de autorização fora do desenvolvimento
- **THEN** os hashes de estilo são exatamente o da imagem e os cinco da página do framework, e
  nenhum outro
- **AND** nenhuma diretiva leva `'unsafe-inline'`

### Requirement: Os cabeçalhos são verificados a cada alteração e na prévia

Os testes de ponta a ponta SHALL ler os cabeçalhos de cada rota da lista única, que é a fonte das
rotas, e a prévia da branch SHALL ter os cabeçalhos conferidos antes do Portão 2, no commit certo.
Cada verificação SHALL ter sido vista falhando.

#### Scenario: Um cabeçalho é retirado

- **WHEN** um dos cabeçalhos deixa de ser enviado e os testes rodam
- **THEN** ficam vermelhos, nomeando o cabeçalho e cada rota em que faltou
- **AND** com o cabeçalho de volta, ficam verdes

#### Scenario: Uma página entra na lista

- **WHEN** uma entrada nova é acrescentada à lista, e nenhum teste é alterado
- **THEN** os cabeçalhos dela passam a ser lidos, e o contador de rotas sobe em um

#### Scenario: A prévia da branch

- **WHEN** a prévia da branch é conferida antes do Portão 2
- **THEN** o commit dela é achado pelo identificador completo de 40 caracteres, só por consulta de
  leitura ao registro de implantações que a hospedagem publica no repositório
- **AND** cada página da lista, pedida à prévia, traz os cabeçalhos do primeiro requisito
- **AND** se o registro não mostra implantação desse commit, a conferência fica não concluída, com o
  motivo

### Requirement: Nenhuma página nem rota libera a leitura por outro site

Nenhuma página, redirecionamento ou rota do portal SHALL trazer o cabeçalho que autoriza outro site a ler a resposta
(`Access-Control-Allow-Origin`). Isso SHALL ser conferido a cada alteração, nos dois modos do interruptor, e na prévia da branch. Os
arquivos estáticos, iguais para todo visitante, ficam fora da regra.

#### Scenario: As páginas e as rotas

- **WHEN** os testes de ponta a ponta pedem cada página da lista única, cada rota, a raiz não publicada e um redirecionamento
- **THEN** nenhuma resposta traz o cabeçalho
- **AND** a saída diz quantas respostas leu

#### Scenario: O cabeçalho volta

- **WHEN** uma mudança faz uma página responder com o cabeçalho
- **THEN** o teste fica vermelho e nomeia a página

#### Scenario: A prévia da branch

- **WHEN** a prévia da branch é conferida antes do Portão 2
- **THEN** nenhuma página, redirecionamento ou rota traz o cabeçalho, inclusive posto pela hospedagem
- **AND** o que os arquivos estáticos trazem fica registrado

### Requirement: As respostas do painel têm cabeçalhos próprios, mais fechados

Toda resposta do endereço do painel que passa pelo interruptor, inclusive a de não encontrada e a de desvio, SHALL trazer, além dos cabeçalhos
de segurança do site, a proibição de guardar, a de indexar, a de mandar o endereço da página a outro endereço e a de ser alcançada pela janela
de outro. A política de conteúdo dela NÃO SHALL aceitar imagem embutida no documento. Na prévia, isso SHALL valer nos endereços do painel.

#### Scenario: Os cabeçalhos em cada tipo de resposta

- **WHEN** os testes pedem ao endereço do painel uma tela dele, um endereço que não existe, um começado por `/painel` e a raiz sem sessão, que
  desvia para a entrada
- **THEN** cada resposta traz, uma vez só, `Cache-Control` com `private` e `no-store`, `X-Robots-Tag: noindex, nofollow`,
  `Referrer-Policy: same-origin`, `Cross-Origin-Opener-Policy: same-origin` e uma `Content-Security-Policy` sem `data:` em imagem
- **AND** traz também a exigência de conexão segura, a proibição de adivinhar o tipo do arquivo e a política de recursos do navegador
- **AND** a saída diz quantas respostas e quantos cabeçalhos conferiu

#### Scenario: O painel funciona dentro da própria política

- **WHEN** os testes entram, erram, pedem o link, trocam a senha e saem, no endereço do painel
- **THEN** nenhuma violação da política de conteúdo é registrada, e nenhuma ação é barrada

#### Scenario: Um cabeçalho do painel é retirado

- **WHEN** um desses cabeçalhos deixa de ser enviado num dos três tipos de resposta
- **THEN** os testes ficam vermelhos e nomeiam o cabeçalho e o endereço

#### Scenario: O site não muda

- **WHEN** alguém pede uma página da lista única no endereço do site
- **THEN** os cabeçalhos são os de antes desta change
