# Spec Delta

## ADDED Requirements

### Requirement: A liga revisa o site num endereço de homologação fechado e fora dos buscadores

Enquanto a produção mostra a página em construção, o site publicado SHALL estar num endereço de
homologação da hospedagem, alcançável só por quem tem o link compartilhável ou login na hospedagem.
O endereço SHALL servir a mesma versão da versão principal da qual foi atualizado, e cada página
SHALL responder dizendo ao buscador que não a indexe.

#### Scenario: Cada página da homologação

- **WHEN** alguém autorizado pede, no endereço de homologação, cada uma das seis páginas da lista
  única: a raiz, o Processo seletivo, o Sobre, Projetos, a Equipe e Contato
- **THEN** cada uma responde 200, sem redirecionamento, servindo a própria página, e não a página em
  construção
- **AND** cada resposta traz o cabeçalho que diz ao buscador para não indexar a página

#### Scenario: Sem o link e sem login

- **WHEN** alguém sem o link compartilhável e sem login na hospedagem pede a raiz do endereço de
  homologação
- **THEN** não recebe a página: a hospedagem responde pedindo autenticação, sem o conteúdo do site

#### Scenario: A produção não muda durante a homologação

- **WHEN** alguém pede a produção enquanto a liga revisa a homologação
- **THEN** a raiz mostra a página em construção, e as outras páginas levam a ela

#### Scenario: O que a liga vê é o que está na versão principal

- **WHEN** a homologação é conferida
- **THEN** o commit que ela serve, confirmado no painel da hospedagem, não difere em nenhum arquivo
  da versão principal da qual foi atualizada

### Requirement: Quem mantém sabe atualizar a homologação

O guia do projeto SHALL explicar, sem exigir leitura de código, como a homologação é atualizada a
partir da versão principal, como se gera o link compartilhável que a liga usa e que existe um link
por conta. Que gerar outro link revoga o anterior SHALL aparecer como informação recebida e não
conferida, com o que fazer se for assim.

#### Scenario: A diretoria do ano seguinte abre uma homologação

- **WHEN** uma pessoa sem formação em tecnologia lê o guia do projeto
- **THEN** encontra como trazer a versão principal para o ramo de homologação, sem apagar o que já
  estava nele
- **AND** encontra como gerar o link compartilhável e que existe um link por conta
- **AND** encontra que não foi conferido se gerar um novo invalida o anterior, e que, se invalidar,
  quem já recebeu o link antigo precisa do novo

### Requirement: O link compartilhável da homologação é tratado como segredo

O guia do projeto SHALL tratar o link compartilhável como segredo: dizer que quem o tem vê o site
antes do lançamento sem login, que ele vai à liga por mensagem direta, fora do repositório, e o que
fazer se ele vazar.

#### Scenario: O link compartilhável é tratado como segredo

- **WHEN** quem mantém vai mandar o link compartilhável à liga
- **THEN** o guia diz que o link dá acesso ao site antes do lançamento sem login, e que ele vai por
  mensagem direta, nunca num arquivo do repositório, num commit, num pedido de incorporação ou no
  relatório de uma change
- **AND** o guia diz o que fazer se ele vazar, e declara que o modo de desligá-lo não foi conferido
