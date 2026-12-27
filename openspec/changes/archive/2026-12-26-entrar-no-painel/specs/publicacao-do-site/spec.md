## ADDED Requirements

### Requirement: O painel fica fora do ar até ser ligado

O portal SHALL ter um interruptor próprio do painel, que liga somente com o texto exato `true`, e só com o site publicado. Desligado, nenhum
endereço do painel SHALL responder e nenhuma ação dele SHALL funcionar, em qualquer endereço do site. Ligado ou não, o painel NÃO SHALL
aparecer no menu, no rodapé, no mapa do site nem no arquivo de robôs.

#### Scenario: Valores parecidos não ligam o painel

- **WHEN** o portal responde com o interruptor do painel ausente, vazio, `TRUE`, `1`, `sim`, `false` ou ` true` (com espaço)
- **THEN** o painel está desligado

#### Scenario: O endereço direto com o site publicado e o painel desligado

- **WHEN** alguém pede `/painel`, `/painel/entrar`, um endereço abaixo deles, um arquivo deles, como `/painel.html`, ou o mesmo endereço em
  forma codificada, sem seguir redirecionamento
- **THEN** recebe a mesma resposta de `/endereco-que-nao-existe`: status 404, com a página de não encontrada

#### Scenario: O endereço direto com o site não publicado

- **WHEN** alguém pede `/painel` ou `/painel/entrar` com o site não publicado, com o painel ligado ou desligado
- **THEN** recebe 307 para `/`, como qualquer outro endereço

#### Scenario: Uma ação chamada com o painel desligado

- **WHEN** alguém manda direto o pedido de cada ação do painel, em `/`, em `/sobre` e em `/painel/entrar`, com o painel desligado ou com o
  site não publicado
- **THEN** nenhuma acontece, o serviço de contas não é consultado e nenhum cookie é criado
- **AND** a saída diz quantas ações, endereços e servidores conferiu

#### Scenario: O visitante não vê diferença

- **WHEN** os testes comparam as páginas públicas com o retrato de antes, com o painel desligado
- **THEN** elas são iguais, e nenhuma cita `/painel`

#### Scenario: A homologação da R1

- **WHEN** a homologação é atualizada antes de a primeira conta existir em produção
- **THEN** `/painel` e `/painel/entrar` respondem 404 nela
