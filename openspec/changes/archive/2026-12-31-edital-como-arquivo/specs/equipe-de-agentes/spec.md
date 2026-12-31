## MODIFIED Requirements

### Requirement: Os portões são do gestor, e o Gabriel recebe só o que é dele

A proposta de toda change SHALL ser aprovada pelo gestor no Portão 1, e a entrega, no Portão 2, ambas
pela ponte: um Portão 2 local no fim de cada change e, no fim do grupo, o da alteração proposta
aberta, com o CI verde. Nenhuma linha de código SHALL vir antes do Portão 1. O que é só do Gabriel
(aceitar risco, painéis externos, publicação e domínio, configuração que segura a barreira, gasto e
decisão de produto) SHALL ir à entrega numa linha que pede a ele.

#### Scenario: A proposta fica pronta

- **WHEN** o especificador termina a proposta de uma change
- **THEN** o líder técnico a grava na ponte e para
- **AND** nenhuma linha de código é escrita até o gestor aprovar o Portão 1

#### Scenario: Uma change termina no meio do grupo

- **WHEN** uma change que não fecha o grupo termina
- **THEN** o líder técnico grava na ponte o commit enviado e a evidência dos testes do que ela tocou, sem abrir alteração proposta,
  e para

#### Scenario: A entrega precisa de algo que só o Gabriel faz

- **WHEN** a change depende de um passo que é só do Gabriel
- **THEN** a entrega traz uma linha que começa com `PEDE AO GABRIEL:`, dizendo o quê e por quê
- **AND** nenhum agente faz esse passo no lugar dele

#### Scenario: Um agente pede correção pela terceira vez

- **WHEN** o mesmo agente pede correção numa terceira rodada
- **THEN** o líder técnico para e leva a decisão ao gestor
- **AND** ela só vai ao Gabriel se for do que é só dele

### Requirement: Um grupo de changes vai à versão principal numa alteração proposta só

Changes seguidas SHALL ficar na mesma branch e ser incorporadas juntas. Cada uma SHALL continuar com proposta, revisão, auditoria e Portão 2
local próprios, e a seguinte SHALL partir do commit aprovado nele. O grupo NÃO SHALL ter número fixo de changes: o gestor SHALL dizer no
plano quais entram e qual fecha. Ele SHALL fechar antes se um passo em produção não puder esperar, ou se aparecer um defeito que só o CI ou a
prévia mostrem.

#### Scenario: A proposta diz o lugar da change no grupo

- **WHEN** a proposta de uma change vai ao Portão 1
- **THEN** ela diz se a change entra no grupo aberto ou o fecha

#### Scenario: O grupo fecha

- **WHEN** a última change do grupo é aprovada no Portão 2 local
- **THEN** o líder técnico abre uma alteração proposta só, com todas as changes do grupo, e o Portão 2 do grupo é no commit final dela, com o CI
  verde

#### Scenario: Uma obrigação fica para o fim do grupo

- **WHEN** uma change é arquivada com um passo que só acontece no fim do grupo
- **THEN** o passo fica escrito no plano do projeto, com quem o faz e quando, e a change que fecha o grupo o copia para as próprias tarefas

## ADDED Requirements

### Requirement: Na máquina, cada change roda só os testes do que tocou

A suíte inteira SHALL rodar no CI da alteração proposta do grupo, e SHALL continuar sendo condição da incorporação. Na máquina, ela SHALL rodar uma
vez por release, na change de aceite dela, e cada change SHALL rodar só os testes de navegador do que tocou.

#### Scenario: Uma change altera uma tela no meio do grupo

- **WHEN** a change é conferida na máquina antes do commit
- **THEN** rodam as conferências estáticas, os testes de unidade e só os testes de navegador dos arquivos novos ou tocados
- **AND** nenhum caso é cortado, e nada do CI muda
