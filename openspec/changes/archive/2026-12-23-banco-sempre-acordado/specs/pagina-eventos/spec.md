## MODIFIED Requirements

### Requirement: A página de Eventos diz quando não há evento e quando o banco não responde

Os estados sem próximos, sem anteriores e indisponível SHALL trazer o título, a frase de apoio e as ações aprovados na Q3 do
Portão 1, PROVISÓRIOS até a liga aprovar, com as abas na tela, e NÃO SHALL mostrar mensagem, código ou conteúdo vindo do
banco. "Tentar de novo" SHALL recarregar a página; nos 30 s depois de uma falha, SHALL repetir o aviso sem consultar o banco.

#### Scenario: Nenhum próximo evento

- **WHEN** o banco responde e não há evento de hoje em diante
- **THEN** a página mostra "Nosso próximo encontro está sendo preparado.", a frase "Enquanto isso, acompanhe a Liga no
  Instagram @liacup.unb." e o link "Acompanhar no Instagram", em nova aba, com as abas e sem cartão

#### Scenario: Nenhum evento anterior

- **WHEN** o banco responde e não há evento de antes de hoje
- **THEN** a página mostra "Nenhum evento anterior por aqui ainda.", a frase "Os encontros da Liga que já aconteceram vão
  aparecer aqui." e o link "Ver os próximos eventos", para `/eventos`, com as abas e sem cartão

#### Scenario: O banco não responde

- **WHEN** a leitura diz que o banco está indisponível
- **THEN** a página responde 200 e mostra "Não conseguimos carregar os eventos agora.", a frase "Tente de novo em alguns
  minutos." e as abas, sem cartão e sem nenhum texto do banco
- **AND** mostra o link "Acompanhar no Instagram", em nova aba, e o link "Tentar de novo", para o mesmo endereço

#### Scenario: Tentar de novo

- **WHEN** alguém ativa "Tentar de novo" mais de 30 s depois da falha, e o banco já voltou
- **THEN** a página é pedida outra vez, o banco é consultado de novo e a lista da mesma aba aparece

#### Scenario: Tentar de novo logo depois da falha

- **WHEN** alguém ativa "Tentar de novo" menos de 30 s depois da falha
- **THEN** a página chega na hora, com o mesmo aviso, e o banco não recebe pedido
