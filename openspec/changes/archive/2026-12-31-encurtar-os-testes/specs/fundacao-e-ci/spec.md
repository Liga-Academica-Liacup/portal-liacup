# Delta · fundacao-e-ci

## ADDED Requirements

### Requirement: A suíte do painel roda só alguns arquivos, e diz que foi só uma parte

No banco local, a suíte do painel SHALL poder rodar só os arquivos de teste pedidos pelo nome inteiro, e SHALL terminar com código 0 quando tudo o
que rodou passou. A saída SHALL dizer que foi só uma parte, com os arquivos, e NÃO SHALL se confundir com a da suíte inteira. Esse modo NÃO SHALL existir no projeto de
teste nem no CI, e NÃO SHALL entregar números à soma das partes.

#### Scenario: Só os arquivos pedidos, e tudo passa

- **WHEN** alguém pede um ou mais arquivos do painel, no banco local, e todos os casos passam
- **THEN** rodam todos os casos desses arquivos e nenhum de outro arquivo de teste, primeiro os que podem rodar juntos e depois os que rodam sozinhos
- **AND** a conferência de que nada ficou no banco roda por último
- **AND** o comando termina com código 0, e a última linha diz que foi só uma parte, e quais arquivos

#### Scenario: Um caso falha

- **WHEN** um caso de um dos arquivos pedidos falha, ou algo dos testes fica no banco
- **THEN** o comando termina com código 1, e a saída diz que era só uma parte

#### Scenario: Um pedido que não vale

- **WHEN** o nome não existe, está incompleto ou repetido, ou o pedido vem junto de uma das partes da suíte ou para o projeto de teste
- **THEN** o comando termina com código 2, diz o motivo, e nenhum banco sobe nem pedido sai

#### Scenario: Uma exigência que só vale na suíte inteira

- **WHEN** os arquivos pedidos não pedem nenhum link de troca de senha
- **THEN** a conferência do fim passa, e a saída diz que essa exigência não foi conferida
- **AND** na suíte inteira e em cada uma das duas partes, a falta desse pedido continua a reprovar

#### Scenario: O CI pede só alguns arquivos

- **WHEN** alguém põe esse modo num job do CI
- **THEN** a suíte de testes fica vermelha e nomeia o job
