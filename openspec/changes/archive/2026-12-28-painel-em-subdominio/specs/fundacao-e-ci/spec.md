# Delta · fundacao-e-ci

## MODIFIED Requirements

### Requirement: Os prints das páginas públicas acompanham cada execução

O job `Verificacoes` SHALL guardar, como anexo baixável de cada execução em que os passos
anteriores passam, um print de página inteira de cada página da lista única de páginas públicas,
com o site publicado, em 390 e 1280 px, com todas as imagens da página carregadas.
A saída SHALL dizer quantas páginas, larguras e prints fez. Página que não responde SHALL deixar o
job vermelho.

#### Scenario: Uma execução sobre uma alteração proposta

- **WHEN** o CI roda sobre uma alteração proposta e as verificações anteriores passam
- **THEN** a execução traz o anexo dos prints, com o número de páginas da lista vezes 2 arquivos
- **AND** a saída diz o número de páginas, de larguras e de prints

#### Scenario: Uma imagem que só carrega quando a página rola

- **WHEN** uma página tem uma imagem longe do topo, que o navegador só carrega quando ela se aproxima da tela
- **THEN** o print sai com essa imagem carregada
- **AND** uma imagem que não carrega nem assim deixa o passo vermelho, nomeando a página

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
