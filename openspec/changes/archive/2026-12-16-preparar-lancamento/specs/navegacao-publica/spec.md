# Spec Delta

## ADDED Requirements

### Requirement: Endereço sem página mostra a página de não encontrada com a moldura do site

Com o site publicado, todo endereço sem página SHALL responder 404 com o cabeçalho e o rodapé das
páginas públicas, um título principal, um link para a página inicial e o título da aba no formato
das páginas do site, dizendo ao buscador que não a indexe. Com o site não publicado, o interruptor
continua mandando esse endereço para a raiz.

#### Scenario: Endereço inexistente com o site publicado

- **WHEN** alguém abre `/endereco-que-nao-existe` com o site publicado
- **THEN** recebe status 404, sem redirecionamento
- **AND** vê o cabeçalho e o rodapé das páginas públicas, um único título de nível 1 "Página não
  encontrada" e o link "Voltar para a página inicial", que leva a `/`
- **AND** o título da aba é "Página não encontrada · LIACUP", e a página diz ao buscador que não a
  indexe

#### Scenario: O endereço próprio da página em construção, com o site publicado

- **WHEN** alguém abre `/em-construcao` com o site publicado
- **THEN** recebe a mesma página de não encontrada, com status 404

#### Scenario: Nenhum destino marcado como atual

- **WHEN** alguém abre a página de não encontrada
- **THEN** nenhum link do cabeçalho, do menu ou do rodapé é anunciado como página atual

#### Scenario: Endereço inexistente com o site não publicado

- **WHEN** alguém pede `/endereco-que-nao-existe` com o site não publicado, sem seguir
  redirecionamento
- **THEN** recebe 307 para `/`, como antes desta change

#### Scenario: A página de não encontrada nas sete larguras

- **WHEN** os testes de ponta a ponta abrem a página de não encontrada com o site publicado, em 360,
  390, 430, 480, 768, 1024 e 1280 px
- **THEN** ela tem zero violações de acessibilidade, nenhuma rolagem horizontal e nenhum pedido a
  domínio externo, e o link para a inicial mede pelo menos 44 × 44 px
- **AND** a saída imprime em quantas larguras mediu

#### Scenario: O link para a inicial some

- **WHEN** a página de não encontrada perde o link para a inicial
- **THEN** o teste fica vermelho, nomeando a largura e o link que faltou
