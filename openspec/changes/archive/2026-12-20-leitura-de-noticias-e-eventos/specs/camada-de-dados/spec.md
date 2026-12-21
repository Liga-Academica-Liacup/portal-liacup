## ADDED Requirements

### Requirement: Os dados de exemplo têm "exemplo" no nome e nunca chegam à produção

Todo arquivo com dados de exemplo SHALL ter "exemplo" no nome. Nenhum código que vai ao site publicado SHALL importar ou
nomear um arquivo de exemplo, nenhuma migração SHALL trazer dado marcado como exemplo, e o arquivo de exemplo do banco SHALL
ser carregado só no banco local e no projeto de teste. Uma verificação automática SHALL conferir isso em todo envio.

#### Scenario: Um código do site passa a ler um exemplo

- **WHEN** um arquivo do código que vai ao site publicado importa ou nomeia um arquivo de exemplo
- **THEN** a verificação fica vermelha e nomeia os dois arquivos

#### Scenario: Uma migração traz dado de exemplo

- **WHEN** uma migração traz a marca de exemplo, ou cita o arquivo de exemplo
- **THEN** a verificação fica vermelha e nomeia a migração

#### Scenario: O arquivo de exemplo é citado fora do lugar

- **WHEN** um arquivo fora da lista fechada de quem pode carregar dados de exemplo cita o arquivo de exemplo do banco
- **THEN** a verificação fica vermelha e nomeia o arquivo

#### Scenario: Nada fora do lugar

- **WHEN** nenhum desses casos acontece
- **THEN** a verificação fica verde
- **AND** a saída diz quantos arquivos do site, quantas migrações e quantas citações do arquivo de exemplo conferiu

#### Scenario: Alguém pede os dados de exemplo em produção

- **WHEN** alguém manda carregar os dados de exemplo no projeto de produção
- **THEN** o comando termina como não executado, e nenhum pedido chega ao banco

#### Scenario: Os dados de exemplo são carregados meses depois

- **WHEN** os dados de exemplo são carregados em qualquer data
- **THEN** o evento de exemplo futuro tem data depois do dia da carga, e o passado, antes
