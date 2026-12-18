# Spec delta · publicacao-do-site

## MODIFIED Requirements

### Requirement: Os dois modos são verificados a cada alteração

Os testes de ponta a ponta SHALL verificar os dois modos sobre as mesmas rotas: `/vitrine` e cada
página da lista única de páginas públicas, fora a raiz. Eles SHALL imprimir quantas verificaram, e
SHALL conferir o status e o destino da primeira resposta de `/sobre` e de um endereço inexistente. A
verificação do modo não publicado SHALL ter sido vista falhando com o interruptor removido, e
voltando ao verde.

#### Scenario: Modo não publicado

- **WHEN** os testes de ponta a ponta rodam contra o portal com o site não publicado
- **THEN** cada uma dessas rotas responde primeiro com 307 para a raiz, e, seguido o
  redirecionamento, mostra a logo, a frase "Portal em construção" e os canais de Instagram e e-mail
- **AND** a raiz tem zero violações de acessibilidade e nenhuma rolagem horizontal em nenhuma das
  sete larguras
- **AND** a saída imprime `rotas verificadas:` com o número dessas rotas, que é 6 com as seis páginas
  de hoje

#### Scenario: A primeira resposta, sem seguir redirecionamento

- **WHEN** os testes pedem `/sobre` e `/endereco-que-nao-existe` sem seguir redirecionamento
- **THEN** com o site não publicado, os dois recebem 307, e o caminho do destino é `/`, venha ele
  absoluto ou relativo
- **AND** com o site publicado, `/sobre` recebe 200 e `/endereco-que-nao-existe` recebe 404, os dois
  sem destino de redirecionamento

#### Scenario: Modo publicado

- **WHEN** os testes de ponta a ponta rodam contra o portal com o site publicado
- **THEN** nenhuma das mesmas rotas mostra a página em construção
- **AND** a saída imprime `rotas verificadas:` com o mesmo número do modo não publicado

#### Scenario: O interruptor some do código

- **WHEN** o interruptor é removido e os testes do modo não publicado rodam
- **THEN** ficam vermelhos, nomeando as rotas que responderam sem redirecionar para a raiz
- **AND** com o interruptor de volta, ficam verdes de novo

#### Scenario: Uma página nova entra na lista única

- **WHEN** uma página é acrescentada à lista única
- **THEN** os testes dos dois modos passam a verificá-la, sem ninguém editar a lista de rotas deles
- **AND** se a lista única chegar vazia, os testes ficam vermelhos
