## ADDED Requirements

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
