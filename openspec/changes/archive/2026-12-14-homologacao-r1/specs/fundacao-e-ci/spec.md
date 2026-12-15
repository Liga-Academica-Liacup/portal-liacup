# Spec Delta

## MODIFIED Requirements

### Requirement: Acessibilidade e responsividade medidas, não prometidas

Toda página entregue SHALL ser medida automaticamente quanto a violações de acessibilidade e a
rolagem horizontal, com o resultado expresso em número. A medição SHALL rodar também no motor de
navegador que todo navegador do iPhone usa, em 390 e 1280 px.

#### Scenario: Teste de ponta a ponta roda sobre as páginas

- **WHEN** o CI roda os testes de ponta a ponta
- **THEN** o axe-core acusa zero violações
- **AND** nenhuma página tem rolagem horizontal em 360, 390, 430, 480, 768, 1024 e 1280 px

#### Scenario: O motor do iPhone

- **WHEN** o CI roda os testes de ponta a ponta
- **THEN** cada página da lista única, com o site publicado, e a raiz com o site não publicado são
  abertas também no motor do iPhone, em 390 e 1280 px, com zero violações de acessibilidade e
  nenhuma rolagem horizontal
- **AND** em 390 px, com o menu lateral aberto, não há violação de acessibilidade dentro dele
- **AND** a saída diz quantas páginas mediu em cada largura nesse motor

#### Scenario: Um defeito só no motor do iPhone

- **WHEN** uma página passa a ter rolagem horizontal ou violação de acessibilidade no motor do
  iPhone
- **THEN** o job `Verificacoes` fica vermelho, nomeando a página, a largura e o motor
- **AND** se o defeito estiver registrado como exceção, pela página, pela largura, pelo motor e pelo
  elemento, com o destino de correção, só ele deixa de reprovar, e a saída o imprime com o destino
- **AND** qualquer outro defeito, inclusive na mesma página e no mesmo motor, reprova

## ADDED Requirements

### Requirement: Toda página se reorganiza em 320 px e com o zoom de 200%

Cada página da lista única, com o site publicado, e a raiz com o site não publicado SHALL ser
medidas em 320 px de largura e numa janela de 640 × 450 px, que é a de uma tela de 1280 × 900 px com
o zoom do navegador em 200%. Nas duas, SHALL haver zero rolagem horizontal, zero texto cortado e zero
sobreposição de texto, com o menu lateral fechado e aberto, e a saída SHALL dizer quanto mediu.

#### Scenario: Em 320 px

- **WHEN** os testes de ponta a ponta abrem cada página em 320 px, com o menu fechado e, onde ele
  existe, aberto
- **THEN** não há rolagem horizontal
- **AND** nenhum texto visível é cortado por um elemento que esconde o que transborda, nem fica fora
  da janela
- **AND** nenhum par de textos visíveis tem as caixas cruzadas
- **AND** a saída diz quantas páginas, textos e pares mediu, quantos deixou de fora e por quê, e
  quantos defeitos achou

#### Scenario: Com o zoom de 200%

- **WHEN** os testes de ponta a ponta abrem cada página na janela de 640 × 450 px, com o menu fechado
  e, onde ele existe, aberto
- **THEN** valem as mesmas três medidas de 320 px, com a mesma saída

#### Scenario: Um texto passa a ser cortado

- **WHEN** um texto de uma página passa a transbordar de um elemento que esconde o excesso, em 320
  px ou com o zoom de 200%
- **THEN** o teste fica vermelho, nomeando a página, a largura, o estado do menu e o elemento
- **AND** um texto cortado nunca é registrado como defeito conhecido: ele reprova sempre

#### Scenario: Um defeito conhecido tem destino

- **WHEN** uma medida acha um defeito registrado como exceção, pelo elemento, pela página e pela
  largura, com o destino de correção
- **THEN** só esse defeito deixa de reprovar, e a saída o imprime com o destino
- **AND** qualquer outro defeito, inclusive na mesma página, reprova
