## MODIFIED Requirements

### Requirement: Publicar troca o edital de uma vez, depois de uma confirmação

Publicar SHALL pedir confirmação, que mostra como o edital fica no site, diz qual edital sai e é apagado, quando há um, e diz como estão as
inscrições agora e que este passo não as muda. O botão da amostra SHALL baixar o que está à espera. A troca SHALL acontecer de uma vez: nunca dois editais no site, nem um momento sem nenhum. O arquivo que saiu SHALL ser
apagado do portal.

#### Scenario: O primeiro edital

- **WHEN** a pessoa confirma a publicação e não havia edital no site
- **THEN** a visita seguinte a `/processo-seletivo` oferece o edital
- **AND** não há mais nada à espera

#### Scenario: No lugar de outro

- **WHEN** a pessoa abre a confirmação com o Edital 02/2026 no site e o 03/2026 à espera
- **THEN** lê que o 02/2026 é apagado do portal e que vale guardar uma cópia, e encontra ali o link que o baixa
- **AND** depois de confirmar, a visita seguinte oferece o 03/2026, e só ele

#### Scenario: O estado das inscrições na confirmação

- **WHEN** a pessoa abre a confirmação com as inscrições fechadas, marcadas, abertas ou encerradas
- **THEN** lê o estado verdadeiro, e só com elas fechadas lê que a página continua dizendo que as inscrições estão fechadas
- **AND** se não for possível conferir, lê isso, e pode publicar o edital do mesmo jeito

#### Scenario: Cancelar

- **WHEN** a pessoa cancela
- **THEN** o site não muda, e o edital continua à espera
