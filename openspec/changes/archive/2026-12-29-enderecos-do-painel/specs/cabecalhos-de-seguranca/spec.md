# Delta · cabecalhos-de-seguranca

## MODIFIED Requirements

### Requirement: As respostas do painel têm cabeçalhos próprios, mais fechados

Toda resposta do endereço do painel que passa pelo interruptor, inclusive a de não encontrada e a de desvio, SHALL trazer, além dos cabeçalhos
de segurança do site, a proibição de guardar, a de indexar, a de mandar o endereço da página a outro endereço e a de ser alcançada pela janela
de outro. A política de conteúdo dela NÃO SHALL aceitar imagem embutida no documento. Na prévia, isso SHALL valer nos endereços do painel.

#### Scenario: Os cabeçalhos em cada tipo de resposta

- **WHEN** os testes pedem ao endereço do painel uma tela dele, um endereço que não existe, um começado por `/painel` e a raiz sem sessão, que
  desvia para a entrada
- **THEN** cada resposta traz, uma vez só, `Cache-Control` com `private` e `no-store`, `X-Robots-Tag: noindex, nofollow`,
  `Referrer-Policy: same-origin`, `Cross-Origin-Opener-Policy: same-origin` e uma `Content-Security-Policy` sem `data:` em imagem
- **AND** traz também a exigência de conexão segura, a proibição de adivinhar o tipo do arquivo e a política de recursos do navegador
- **AND** a saída diz quantas respostas e quantos cabeçalhos conferiu

#### Scenario: O painel funciona dentro da própria política

- **WHEN** os testes entram, erram, pedem o link, trocam a senha e saem, no endereço do painel
- **THEN** nenhuma violação da política de conteúdo é registrada, e nenhuma ação é barrada

#### Scenario: Um cabeçalho do painel é retirado

- **WHEN** um desses cabeçalhos deixa de ser enviado num dos três tipos de resposta
- **THEN** os testes ficam vermelhos e nomeiam o cabeçalho e o endereço

#### Scenario: O site não muda

- **WHEN** alguém pede uma página da lista única no endereço do site
- **THEN** os cabeçalhos são os de antes desta change
