## MODIFIED Requirements

### Requirement: A página de Notícias chega pronta do servidor, sem depender de JavaScript

A página SHALL esperar a leitura no servidor e chegar pronta, com a lista ou o estado, com JavaScript ou sem, e NÃO SHALL
mostrar carregando (Q13 (a) do gestor, 21/12/2026). O padrão dos estados SHALL manter a variante carregando, que diz só ao
leitor de tela o aviso de quem a usa, para uso fora de /noticias.

#### Scenario: Sem JavaScript

- **WHEN** a pessoa abre /noticias com o JavaScript desligado
- **THEN** a lista, o vazio, a categoria vazia e o indisponível aparecem como com JavaScript
- **AND** o "Tentar de novo" recarrega a página e, com o banco de volta e passados 30 s da falha, a lista aparece

#### Scenario: A leitura demora

- **WHEN** o banco demora a responder, dentro dos 5 s da camada
- **THEN** a página chega depois, já com a lista, sem carregando nem cartão fantasma, e nada muda de lugar depois de
  aberta

### Requirement: A página diz quando não há notícia e quando o banco não responde

Os estados vazio, categoria vazia e indisponível SHALL trazer o título aprovado na Q4 do Portão 1, uma frase de apoio
PROVISÓRIA (à espera da liga) e as ações com os rótulos aprovados pelo Gabriel em 21/12/2026, e NÃO SHALL mostrar
mensagem, código ou conteúdo vindo do banco. Com o banco indisponível, a página SHALL continuar de pé, com o título, a
abertura e a frase neutra. "Tentar de novo" SHALL recarregar a página; nos 30 s depois de uma falha, SHALL repetir o aviso sem
consultar o banco.

#### Scenario: Nenhuma notícia publicada

- **WHEN** o banco responde e não há notícia publicada
- **THEN** a página mostra o título "Nenhuma notícia publicada ainda.", a frase de apoio "As notícias da Liga vão
  aparecer aqui. Enquanto isso, acompanhe a Liga no Instagram @liacup.unb." e o link "Acompanhar no Instagram", em nova
  aba, sem o filtro e sem cartão

#### Scenario: Uma categoria vazia

- **WHEN** há notícias publicadas, mas nenhuma na categoria escolhida
- **THEN** a página mostra o título "Nenhuma notícia nesta categoria ainda.", a frase de apoio "Escolha outra categoria
  acima ou veja todas as notícias de uma vez." e o link "Ver todas as notícias", para /noticias, com o filtro

#### Scenario: O banco não responde

- **WHEN** a leitura diz que o banco está indisponível
- **THEN** a página responde 200 e mostra "Não conseguimos carregar as notícias agora. Tente de novo em alguns minutos.",
  dividida no ponto em título e frase de apoio, sem o filtro e sem cartão
- **AND** mostra o link "Tentar de novo", para o mesmo endereço, que recarrega a página, e o link "Acompanhar no
  Instagram", em nova aba
- **AND** nenhum texto do banco aparece na página

#### Scenario: Tentar de novo logo depois da falha

- **WHEN** alguém ativa "Tentar de novo" menos de 30 s depois da falha
- **THEN** a página chega na hora, com o mesmo aviso, e o banco não recebe pedido
