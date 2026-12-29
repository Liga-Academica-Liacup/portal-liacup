# Delta · entrada-no-painel

## MODIFIED Requirements

### Requirement: O link do e-mail e a volta ao site levam ao endereço certo

O link do e-mail da troca de senha SHALL levar a `/nova-senha`, no endereço do painel, que vem da configuração do serviço de contas. "Voltar ao
site", na tela de entrada, SHALL levar ao endereço do site e, na prévia, à raiz do mesmo endereço.

#### Scenario: O link do e-mail no banco local

- **WHEN** a suíte pede o link pela tela e lê o e-mail capturado
- **THEN** o link leva a `/nova-senha` no endereço local do painel, e não no do site, sem `/painel` no caminho
- **AND** ele abre a tela da troca direto, sem desvio

#### Scenario: Voltar ao site

- **WHEN** a pessoa escolhe "Voltar ao site" na tela de entrada, no endereço do painel
- **THEN** é levada à raiz do endereço do site, e não a uma página não encontrada

### Requirement: As telas da entrada dizem cada coisa uma vez e têm saída

O aviso que chega pelo endereço, no início do painel e na entrada, SHALL aparecer uma vez e não voltar quando a página é recarregada. A tela do
pedido do link e a da troca da senha SHALL oferecer o caminho para a entrada em todos os estados, inclusive sem internet. Para conta sem papel, a
da troca SHALL trocar o formulário pelo caminho para pedir outro link. Sem JavaScript, o aviso pode se repetir.

#### Scenario: O aviso ao recarregar

- **WHEN** a pessoa vê, no início do painel ou na entrada, que os outros aparelhos podem continuar abertos, e recarrega a página
- **THEN** o aviso não aparece de novo
- **AND** antes de recarregar, ele continuava na tela e foi anunciado ao leitor de tela

#### Scenario: A troca com uma conta sem papel

- **WHEN** a pessoa envia a senha nova com o link de uma conta sem papel
- **THEN** vê que a conta não tem acesso, o formulário sai da tela, e o foco vai para "Pedir outro link"

#### Scenario: Voltar da troca para a entrada

- **WHEN** a pessoa abre a tela da troca, com um link que vale ou não
- **THEN** encontra "Voltar para a entrada", que leva à tela de entrada
- **AND** mostrar esse caminho não encerra uma sessão aberta no aparelho

#### Scenario: O pedido do link sem internet

- **WHEN** a pessoa pede o link, com JavaScript, e o aparelho está sem internet
- **THEN** vê que não foi possível pedir agora, com o foco no caminho para tentar de novo
- **AND** encontra também "Voltar para a entrada", e mostrar esse caminho não encerra uma sessão aberta no aparelho
