## MODIFIED Requirements

### Requirement: A busca de segredo cobre tudo o que o envio publica

O projeto SHALL oferecer uma busca de segredo que quem commita roda antes de cada commit e de cada
envio ao repositório remoto, sem o gerenciador de pacotes e com o Git só para leitura. Ela SHALL
examinar cada commit ainda não enviado à versão principal remota e as mudanças da árvore de trabalho
que ainda vão entrar num commit, procurando o formato de uma chave real, e não o prefixo solto. Cada
formato SHALL exigir um comprimento mínimo depois do prefixo, e nunca um comprimento exato.

#### Scenario: Chave num commit intermediário

- **WHEN** um commit ainda não enviado acrescenta uma chave no formato real, e um commit seguinte a
  apaga
- **THEN** a busca falha e nomeia o commit, o arquivo, a linha e o formato

#### Scenario: Chave na árvore de trabalho

- **WHEN** um arquivo rastreado alterado, ou um arquivo não rastreado que não está ignorado, tem uma
  chave no formato real e ainda não entrou em commit
- **THEN** a busca falha e nomeia o arquivo, a linha e o formato

#### Scenario: Chave mais longa que o formato publicado

- **WHEN** um arquivo a enviar tem uma chave com o prefixo de um formato conhecido e mais
  caracteres do que o formato publicado
- **THEN** a busca falha e nomeia o arquivo, a linha e o formato
- **AND** o número de caracteres da saída é o do trecho achado inteiro

#### Scenario: Texto que só cita o formato

- **WHEN** um arquivo cita o prefixo de uma chave, ou a própria expressão do formato, sem o
  comprimento de uma chave real
- **THEN** a busca não acusa esse arquivo

#### Scenario: Chave dentro de arquivo binário

- **WHEN** um arquivo binário a enviar traz, em texto não comprimido, uma chave no formato real
- **THEN** a busca falha e nomeia o arquivo
- **AND** o limite do conteúdo comprimido fica declarado na documentação de segurança

#### Scenario: Sem a referência da versão principal remota

- **WHEN** a máquina não tem a referência local da versão principal remota, ou o Git falha
- **THEN** a busca termina como não verificada, com um código de saída diferente do de achado e do
  de nada achado

#### Scenario: Chave gravada com dois bytes por caractere

- **WHEN** um arquivo a enviar traz uma chave no formato real gravada em UTF-16, de qualquer ordem
  de bytes, com ou sem a marca de ordem no começo
- **THEN** a busca falha e nomeia o arquivo, a linha e o formato

#### Scenario: Chave no nome do arquivo

- **WHEN** o nome ou o caminho de um arquivo a enviar contém uma chave no formato real
- **THEN** a busca falha e diz que o achado está no nome, sem mostrar o valor
