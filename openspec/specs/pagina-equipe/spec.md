# pagina-equipe Specification

## Purpose
A página Equipe: mostra os seis cargos da diretoria, com o nome de quem ocupa cada um, e as
docentes orientadoras, com o texto aprovado pela liga, sem foto nem bloco que a liga não mandou. O
site não mostra os ligantes. Nasceu na change `pagina-sobre-e-equipe` (R1); os nomes da diretoria
entraram, e os fundadores discentes saíram, na `respostas-da-liga` (R1). As fotos entram numa change
própria, quando a liga mandar.

## Requirements

### Requirement: A página Equipe mostra a estrutura da liga, sem nome que o documento não tem

Com o site publicado, `/equipe` SHALL mostrar, na ordem do protótipo aprovado, a faixa do topo, a
diretoria e os docentes orientadores, sem bloco de ligantes e sem bloco de fundadores discentes. A
diretoria SHALL mostrar um cartão por pessoa, com o nome completo dela como título, como o documento de
conteúdo registra, e, embaixo, uma linha de cargo e uma descrição. Os seis cargos do documento SHALL
aparecer, cada um uma vez, e nenhum nome de pessoa que o documento não registre.

#### Scenario: A faixa do topo

- **WHEN** alguém abre `/equipe` com o site publicado, em qualquer largura
- **THEN** vê o sobretítulo "Equipe" e o título principal "Quem faz a LIACUP"
- **AND** não aparece "Gestão 2026" nem a frase que cita diretoria, ligantes e professoras

#### Scenario: Os seis cargos da diretoria

- **WHEN** alguém lê o bloco "Diretoria"
- **THEN** vê cinco cartões, um por pessoa, cada um com o nome completo como título de nível 3, logo
  abaixo o cargo e, abaixo do cargo, a linha dele na coluna "Em uma linha" da seção 4.3 do documento de
  conteúdo, palavra por palavra
- **AND** os cartões são, nesta ordem: "Eloah Pires de Almeida", "Presidente"; "Christian Lisboa de
  Souza", "Vice-presidente e diretor(a) financeiro(a)"; "Helena de Souza Fernandes",
  "Secretário(a)-Geral"; "Ágata Heloisa Pereira da Conceição", "Diretor(a) de ensino e extensão"; e
  "Carlos Gabriel Moreira Novais", "Diretor(a) de pesquisa e mídia"
- **AND** nenhum cartão mostra curso nem semestre
- **AND** nenhum cartão tem círculo de foto, borboleta nem imagem no lugar do círculo, porque a liga
  ainda não mandou as fotos

#### Scenario: Uma pessoa em dois cargos

- **WHEN** alguém lê o cartão "Christian Lisboa de Souza"
- **THEN** vê uma linha de cargo só, "Vice-presidente e diretor(a) financeiro(a)": os dois nomes da
  seção 4.3, na ordem do documento, ligados por "e", com o segundo começando em minúscula
- **AND** vê uma descrição só, as duas linhas da seção 4.3 na ordem dos cargos, com as palavras e as
  maiúsculas do documento, ligadas por ponto e espaço: "Substitui e supervisiona junto à presidência;
  também coordena o processo seletivo. Tesouraria, balanços semestrais e captação de recursos"
- **AND** os cinco títulos de nível 3 do bloco são diferentes entre si, e nenhum é um cargo

#### Scenario: A ordem e a grade dos cartões

- **WHEN** a página é aberta em 390 px e em 1280 px
- **THEN** os cartões seguem a ordem da seção 4.3 do documento de conteúdo, pelo primeiro cargo de cada
  pessoa
- **AND** os cartões de uma mesma linha da grade ficam alinhados pelo topo, com alturas de texto
  diferentes
- **AND** em 1280 px o quinto cartão fica na segunda linha, na primeira coluna

#### Scenario: Os fundadores discentes

- **WHEN** alguém lê a página inteira, em qualquer largura
- **THEN** não aparece o bloco "Fundadores discentes", nem como título nem como lista
- **AND** cada um dos cinco nomes da seção 4.2 do documento de conteúdo aparece uma vez só, como título
  do cartão da pessoa na diretoria

#### Scenario: Os docentes orientadores

- **WHEN** alguém lê o bloco "Docentes orientadores"
- **THEN** vê os mesmos dois cartões da página Sobre, com os mesmos nomes, cargos e formações da
  seção 4.1 do documento de conteúdo

#### Scenario: O que o protótipo tinha e a página não tem

- **WHEN** alguém lê a página inteira
- **THEN** não aparecem o bloco "Ligantes", "Foto do ligante",
  "(nome pendente)", "Nomes e fotos entram pelo painel", nenhum dos oito nomes de exemplo da
  diretoria do protótipo (como "Mariana Castro" e "Rafael Nunes"), nem os cargos de exemplo
  "Presidência" e "Vice-presidência", com maiúscula, "Diretoria científica", "Diretoria de
  extensão", "Diretoria de comunicação", "Secretaria" e "Diretoria de eventos"
- **AND** nenhum cargo mostrado é "Tesouraria"; a palavra só aparece na linha do Diretor(a)
  financeiro(a), que vem da seção 4.3 do documento de conteúdo
- **AND** nenhum número de ligantes aparece

#### Scenario: A ordem dos blocos no celular e no desktop

- **WHEN** a página é aberta em 390 px e em 1280 px
- **THEN** os blocos seguem a ordem da faixa, da diretoria e dos docentes, e há um único título
  principal, "Quem faz a LIACUP"
- **AND** a diretoria fica em duas colunas no celular e em quatro no desktop, como no protótipo
- **AND** os títulos dos blocos são de nível 2, e nenhum título pula nível

### Requirement: A página Equipe não mostra foto de pessoa nem marcador de conteúdo pendente

Enquanto a liga não manda as fotos da diretoria e das orientadoras, os cartões da diretoria SHALL ficar
sem círculo de foto, e o círculo da foto de cada docente SHALL mostrar as iniciais do nome dela,
tiradas do nome por uma regra fixa, como na página Sobre, sem que o leitor de tela as leia, e com
contraste medido. A página SHALL omitir todo marcador de conteúdo pendente e todo texto de
demonstração do protótipo.

#### Scenario: As iniciais no círculo

- **WHEN** alguém olha o cartão de um docente, em qualquer largura
- **THEN** o círculo da foto mostra as iniciais do nome da seção 4.1 do documento de conteúdo: a
  primeira letra da primeira palavra e a da última palavra do nome, sem os tratamentos "Profa." e
  "Dra.", em maiúsculas, "MC" para Mariana Sodário Cruz e "KG" para Kerolyn Ramos Garcia
- **AND** o círculo e as iniciais não são anunciados por leitor de tela, porque o nome completo
  está escrito ao lado
- **AND** nenhuma imagem de pessoa aparece

#### Scenario: O contraste das iniciais

- **WHEN** o contraste das iniciais é medido contra o fundo do círculo, no cartão da página
- **THEN** atinge pelo menos 4,5:1, ou 3:1 se as iniciais forem texto grande (pelo menos 24 px, ou
  18,66 px em negrito), com o tamanho registrado
- **AND** o registro nomeia a cor das iniciais, a cor do fundo do círculo e a superfície do cartão,
  que nesta página é outra que a do Sobre

#### Scenario: O nome no cartão do cargo é legível

- **WHEN** o contraste do nome, do cargo e da linha do cargo é medido contra o fundo do cartão, nas sete
  larguras
- **THEN** cada um atinge pelo menos 4,5:1
- **AND** o cargo aparece em lilás escuro, na fonte do texto, e a linha dele em outra cor, para os dois
  não se confundirem
- **AND** o registro nomeia a cor de cada texto e a do fundo do cartão

#### Scenario: Nada pendente nem de demonstração

- **WHEN** alguém lê a página inteira
- **THEN** não aparecem "Pendente", "(pendente)" nem "Foto"

### Requirement: O texto da página Equipe é o do documento de conteúdo, conferido por teste

Todo texto institucional da página SHALL ser, palavra por palavra, o do documento de conteúdo, e um
teste SHALL comparar a página publicada com o documento, lendo o documento, e não uma cópia do
texto. Os nomes da diretoria SHALL ser lidos da lista de quem ocupa cada cargo, na seção 4.3.

#### Scenario: A página confere com o documento

- **WHEN** os testes de ponta a ponta rodam com o site publicado
- **THEN** o nome de cada pessoa da diretoria, os cargos dela com as linhas e os dois docentes são
  idênticos aos do documento de conteúdo
- **AND** o número de cartões da diretoria é o de pessoas diferentes na lista da seção 4.3, e nenhum
  título se repete
- **AND** a saída imprime quantos trechos conferiu, quantos cargos leu do documento, seis, quantas
  pessoas, cinco, e quantos docentes, dois

#### Scenario: Página e documento divergem

- **WHEN** uma palavra da página difere do documento de conteúdo, um cargo aparece no cartão de outra
  pessoa, um cargo some da página ou uma pessoa tem dois cartões
- **THEN** o teste fica vermelho, nomeando o trecho, o texto esperado e o recebido

### Requirement: A página Equipe segue o interruptor

A página SHALL existir só com o site publicado. Com o site não publicado, o endereço dela SHALL
levar à raiz, que mostra a página em construção.

#### Scenario: Site não publicado

- **WHEN** alguém pede `/equipe` com o site não publicado
- **THEN** a primeira resposta é 307, com destino `/`, e o navegador chega à página em construção

#### Scenario: Site publicado

- **WHEN** alguém pede `/equipe` com o site publicado
- **THEN** recebe 200, sem redirecionamento e sem destino de redirecionamento na resposta
