# Spec delta · fundacao-e-ci

## MODIFIED Requirements

### Requirement: Toda ação externa do CI é presa por versão imutável

Toda ação externa usada pelo CI SHALL ser referida pelo identificador completo do commit, com a
versão legível num comentário na mesma linha. Uma verificação, que roda na máquina e no CI, SHALL
acusar com arquivo e linha toda referência por etiqueta, ramo ou sem o comentário, e SHALL dizer
quantas referências conferiu.

#### Scenario: Uma ação presa por etiqueta

- **WHEN** um fluxo do CI refere uma ação externa por etiqueta de versão ou por ramo
- **THEN** a verificação falha e nomeia o arquivo e a linha
- **AND** diz quantas referências conferiu e quantas estão fora da regra

#### Scenario: Uma ação presa sem a versão no comentário

- **WHEN** uma ação externa é referida pelo commit, sem a versão num comentário na mesma linha
- **THEN** a verificação falha e nomeia o arquivo e a linha

#### Scenario: Todas as ações presas

- **WHEN** toda ação externa está presa pelo commit, com a versão no comentário
- **THEN** a verificação passa e diz quantos arquivos de fluxo leu e quantas referências conferiu
- **AND** a ação do próprio repositório, se houver, é aceita e contada à parte

#### Scenario: Nenhum fluxo encontrado

- **WHEN** a verificação não encontra nenhum arquivo de fluxo do CI
- **THEN** ela termina como não verificada, com erro, e não como aprovada

#### Scenario: A referência vem na forma compacta

- **WHEN** um fluxo do CI refere uma ação externa por etiqueta dentro de uma lista ou de um mapa
  escritos numa linha só
- **THEN** a verificação falha e nomeia o arquivo e a linha, como na forma de várias linhas

#### Scenario: A forma compacta se espalha por várias linhas

- **WHEN** um fluxo do CI refere uma ação dentro de uma lista ou de um mapa compactos que abrem numa
  linha e fecham em outra
- **THEN** a verificação falha e nomeia o arquivo e a linha, mesmo que a ação esteja presa pelo commit
- **AND** a referência nunca deixa de ser contada em silêncio

#### Scenario: A ação do próprio repositório fica fora da pasta de sempre

- **WHEN** um fluxo usa uma ação do próprio repositório guardada em qualquer pasta, e essa ação
  refere uma ação externa por etiqueta
- **THEN** a verificação lê a definição dessa ação, falha e nomeia o arquivo e a linha dela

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

#### Scenario: O link compartilhável da homologação

- **WHEN** um commit ainda não enviado, um arquivo da árvore de trabalho ou um texto de mensagem já
  gravado para o envio traz o parâmetro do link compartilhável da homologação seguido de um valor
- **THEN** a busca falha como faz com uma chave, sem mostrar o valor
- **AND** um texto que só cita o nome do parâmetro não é acusado

#### Scenario: Chave dentro de arquivo binário

- **WHEN** um arquivo binário a enviar traz, em texto não comprimido, uma chave no formato real
- **THEN** a busca falha e nomeia o arquivo
- **AND** o limite do conteúdo comprimido fica declarado na documentação de segurança

#### Scenario: Sem a referência da versão principal remota

- **WHEN** a máquina não tem a referência local da versão principal remota, ou o Git falha
- **THEN** a busca termina como não verificada, com um código de saída diferente do de achado e do
  de nada achado

#### Scenario: Chave gravada com dois bytes por caractere

- **WHEN** um arquivo a enviar, gravado inteiro em UTF-16, de qualquer ordem de bytes, com ou sem a
  marca de ordem no começo, traz uma chave no formato real
- **THEN** a busca falha e nomeia o arquivo, a linha e o formato
- **AND** o limite do trecho em UTF-16 dentro de um arquivo que, no todo, não é UTF-16 fica declarado
  na documentação de segurança

#### Scenario: Chave no nome do arquivo

- **WHEN** o nome ou o caminho de um arquivo a enviar contém uma chave no formato real
- **THEN** a busca falha e diz que o achado está no nome, sem mostrar o valor

#### Scenario: Chave no nome e no conteúdo do mesmo arquivo

- **WHEN** um arquivo a enviar tem uma chave no nome e outra no conteúdo
- **THEN** a busca traz os dois achados, e cada um diz se está no nome ou no conteúdo
- **AND** a linha do achado do conteúdo é a do conteúdo, e o nome do arquivo não aparece em nenhum dos
  dois

### Requirement: As specs da ferramenta de especificação são validadas no portão

O job `Verificacoes` e a verificação local SHALL validar, em modo estrito, todas as specs e todas
as changes em andamento, com a versão da ferramenta de especificação presa no projeto. A validação
SHALL falhar também por aviso, e SHALL dizer quantos itens validou.

#### Scenario: Uma spec inválida numa alteração proposta

- **WHEN** uma alteração proposta traz uma spec ou uma change inválida, como um requisito sem
  cenário
- **THEN** o job `Verificacoes` fica vermelho, nomeando o item
- **AND** o botão de incorporar fica bloqueado

#### Scenario: Um aviso em modo estrito

- **WHEN** um cenário não tem o gatilho ou o resultado, o que a ferramenta trata como aviso
- **THEN** a validação falha do mesmo jeito

#### Scenario: Tudo válido

- **WHEN** todas as specs e changes são válidas
- **THEN** a validação passa e diz quantos itens validou e quantos falharam

#### Scenario: A ferramenta conta falha e termina sem erro

- **WHEN** a ferramenta diz que pelo menos um item falhou, mas termina com código de sucesso
- **THEN** a validação falha, e diz quantos itens falharam

#### Scenario: A versão da ferramenta

- **WHEN** a validação roda no CI ou na máquina
- **THEN** ela usa a versão presa no projeto, igual à versão documentada para quem mantém
- **AND** se a versão instalada for diferente da presa no projeto, ela termina como não verificada,
  com erro, dizendo as duas versões

### Requirement: Os prints das páginas públicas acompanham cada execução

O job `Verificacoes` SHALL guardar, como anexo baixável de cada execução em que os passos
anteriores passam, um print de página inteira de cada página da lista única de páginas públicas,
com o site publicado, em 390 e 1280 px.
A saída SHALL dizer quantas páginas, larguras e prints fez. Página que não responde SHALL deixar o
job vermelho.

#### Scenario: Uma execução sobre uma alteração proposta

- **WHEN** o CI roda sobre uma alteração proposta e as verificações anteriores passam
- **THEN** a execução traz o anexo dos prints, com o número de páginas da lista vezes 2 arquivos
- **AND** a saída diz o número de páginas, de larguras e de prints

#### Scenario: Uma página da lista não responde

- **WHEN** uma página da lista única não responde com sucesso
- **THEN** o passo fica vermelho e nomeia a página
- **AND** o job `Verificacoes` fica vermelho

#### Scenario: A lista não chega

- **WHEN** a rotina dos prints encontra a lista única vazia, ou termina com menos prints do que
  páginas vezes larguras
- **THEN** ela termina como não verificada, com erro, e não como aprovada

#### Scenario: A porta da rotina já está em uso

- **WHEN** outro programa já responde na porta que a rotina dos prints usa
- **THEN** ela termina como não verificada, com erro, nomeando a porta, sem fazer nenhum print
- **AND** com a porta livre, ela roda normalmente

#### Scenario: Uma página nova entra na lista

- **WHEN** uma página é acrescentada à lista única
- **THEN** a execução seguinte traz os prints dela, sem ninguém editar a rotina dos prints
