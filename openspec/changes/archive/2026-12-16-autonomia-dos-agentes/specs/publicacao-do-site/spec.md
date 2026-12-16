## MODIFIED Requirements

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
- **THEN** o commit que ela serve, lido só por consulta de leitura ao registro de implantações que a
  hospedagem publica no repositório, não difere em nenhum arquivo da versão principal da qual foi
  atualizada
- **AND** se o registro não mostra implantação desse commit, a conferência fica não concluída, com
  o motivo
