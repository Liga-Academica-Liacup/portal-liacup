## ADDED Requirements

### Requirement: A barreira da chave procura um valor que estava no build

Em toda alteração proposta, o job `Verificacoes` SHALL compilar o site com um valor de prova, sem segredo, no lugar da
chave de serviço, e SHALL procurar esse valor em todo arquivo do build. A barreira SHALL ler todo arquivo, de qualquer
extensão, ou declarar na saída quais não conseguiu ler. Nenhum segredo SHALL chegar a esse job.

#### Scenario: Uma página passa a chave por prop

- **WHEN** uma página compilada recebe, de um componente de servidor, o valor da chave como prop
- **THEN** a barreira falha e nomeia o arquivo do build em que o valor apareceu, sem mostrar o valor
- **AND** o job `Verificacoes` fica vermelho

#### Scenario: O valor de prova não chegou ao build

- **WHEN** a configuração do passo de compilação e a da barreira não trazem o mesmo valor de prova
- **THEN** a verificação da configuração do CI falha, antes de a barreira dizer verificado

#### Scenario: Um arquivo que a barreira não lê

- **WHEN** o build traz um arquivo que a barreira não consegue ler por inteiro
- **THEN** a saída diz quantos arquivos não foram lidos e quais

#### Scenario: O build sem vazamento

- **WHEN** nenhum arquivo do build traz o valor de prova
- **THEN** a barreira termina verificada e diz quantos arquivos leu

#### Scenario: A configuração do job, lida

- **WHEN** alguém lê a configuração do job `Verificacoes`
- **THEN** o valor de prova está escrito nela, não é segredo, e nenhum segredo é citado

### Requirement: A análise estática recusa a chave lida por desestruturação ou apelido

Fora do único arquivo autorizado a ler a chave de serviço e dos programas de linha de comando que nunca são empacotados, a
análise estática SHALL recusar a leitura do ambiente por desestruturação e a cópia do ambiente para outro nome, além da
leitura direta que já recusa.

#### Scenario: A chave lida por desestruturação

- **WHEN** um arquivo do site lê a chave de serviço desestruturando o ambiente
- **THEN** a análise estática falha, nomeando o arquivo e a linha

#### Scenario: O ambiente copiado para outro nome

- **WHEN** um arquivo do site guarda o ambiente inteiro num outro nome e lê a chave por ele
- **THEN** a análise estática falha, nomeando o arquivo e a linha

#### Scenario: O código de hoje

- **WHEN** a análise estática roda sobre o código sem nenhum desses casos
- **THEN** ela termina sem erro

### Requirement: Os scripts leem as variáveis como o site as lê

Todo script do projeto que lê o arquivo de variáveis SHALL obter, para cada nome, o mesmo valor que o site obteria do
mesmo arquivo, com aspas simples, duplas ou nenhuma, e com comentário no fim da linha. O arquivo lido SHALL ser o que a
orientação de instalação manda preencher. Linha repetida SHALL ser recusada, e não escolhida.

#### Scenario: O valor entre aspas simples

- **WHEN** o arquivo de variáveis traz a chave entre aspas simples
- **THEN** o script usa o valor sem as aspas, igual ao que o site usa
- **AND** a busca da chave no build não termina verificada por ter procurado o texto errado

#### Scenario: Comentário no fim da linha

- **WHEN** a linha da variável termina com um comentário
- **THEN** o script usa o valor sem o comentário, igual ao que o site usa

#### Scenario: A mesma variável em dois arquivos

- **WHEN** a variável que o script usa também aparece no outro arquivo de variáveis que o site carrega
- **THEN** o script termina como não verificado e nomeia a variável e os dois arquivos, sem mostrar o valor
