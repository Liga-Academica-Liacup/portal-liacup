# camada-de-dados

## ADDED Requirements

### Requirement: O tipo, o fim e a observação do evento são opcionais e têm limite no banco

O banco SHALL guardar no evento o tipo, até 60 caracteres, a observação, até 120, e a data e hora do fim, que SHALL ser depois da do início. Os três SHALL ser
opcionais. Texto vazio ou só com espaços SHALL ser recusado, de qualquer origem. O público SHALL ler os três nos eventos publicados e NÃO SHALL gravá-los; só a
diretoria os grava. A versão do portal anterior a eles SHALL continuar funcionando com o banco já mudado.

#### Scenario: Acima do limite ou vazio

- **WHEN** alguém com permissão de escrita, ou a chave de serviço, grava um tipo de 61 caracteres, uma observação de 121, ou um dos dois só com espaços
- **THEN** o banco recusa a gravação

#### Scenario: No limite ou sem valor

- **WHEN** o tipo tem 60 caracteres, a observação tem 120, ou os três faltam
- **THEN** o banco aceita

#### Scenario: O fim que não é depois do início

- **WHEN** alguém grava um evento com o fim igual ao início ou antes dele
- **THEN** o banco recusa a gravação

#### Scenario: Quem lê e quem grava

- **WHEN** um visitante, uma conta sem papel e uma conta da diretoria tentam ler e gravar os três campos
- **THEN** o visitante lê só os dos eventos publicados, e só a conta da diretoria grava

#### Scenario: O portal de antes com o banco de agora

- **WHEN** a versão do portal anterior a esta mudança lê os eventos e as notícias com o banco já mudado
- **THEN** as páginas mostram o mesmo de antes

#### Scenario: A verificação de acesso

- **WHEN** a verificação de acesso compara o banco com a lista escrita
- **THEN** os três campos estão nela, sem sobra nem falta, e um acesso a mais ou a menos a deixa vermelha
