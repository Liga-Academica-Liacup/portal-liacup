# Design — respostas da liga, 07/12/2026

## Context

Ver `proposal.md`, seção Why. Estado lido na `main` `616a4dc` pelo especificador:

| O que | Situação |
| --- | --- |
| Equipe | `features/equipe/conteudo.ts`: `faixa`, `titulos` (`diretoria`, `fundadores`, `docentes`), `cargos` (`{ cargo, linha }`, seis), `fundadores` (cinco), `docentes`. Componentes `CartoesDaDiretoria`, `FundadoresDiscentes`, `ListaDeDocentes`, `CirculoDeIniciais`, `FaixaDaEquipe`, `TituloDoBloco`. O teste de unidade exige 6 cargos, 5 fundadores e 2 docentes |
| Sobre | `features/sobre/conteudo.ts`: `titulo` "Sobre a LIACUP", `apresentacao` (§2.1), `historia`, `objetivos`, `secaoDosDocentes`. `FaixaDoSobre` desenha só o `h1` e a apresentação, sobre `--color-accent-800`, com a borboleta do canto; `HistoriaDaLiga` desenha o título de seção, um parágrafo e o `QuadroSemFoto` |
| Processo seletivo | `features/processo-seletivo/conteudo.ts`: `etapas` como `{ nome, carater }`; `Etapas.tsx` desenha os dois como dois parágrafos |
| Números | `features/numeros-da-liga/conteudo.ts`: `{ valor, rotulo }`, os dois `string`; hoje 21, 7, 4 e 2026. O "100%" cabe no tipo sem mudança |
| Lista única | `src/lib/utils/paginas-publicas.json`: a descrição da Equipe é a frase de 22/11 do §4 |
| Leitores do e2e | `leitura-da-inicial.ts:63-69` lê os números do parêntese "Os indicadores aprovados (...)" do §9 com `/\d+/`, que não pega "100%"; `:107` lê os rótulos da linha "Inicial, números" da §7 pela forma `rótulos do protótipo: (...). São rótulos`. `sobre-e-equipe.ts:210-221` lê o §4.2 (cinco fundadores) e a tabela do §4.3 pela forma de três colunas `| I | cargo | linha |` |
| Testes que leem o protótipo | `contato.spec.ts:36`, `leitura-da-inicial.ts:30` e o apoio de `equipe.spec.ts` (`PROTOTIPO_DE_EXEMPLO`) |
| Protótipo novo | `C:\Projetos\prototipo-2026-12-07.html`, fora do repositório: md5 `dd5655d2e1c8761340a8b18bff41a3a6`, 1.445.177 bytes (conferido pelo líder técnico). O de hoje tem 1.376.572 bytes |
| Lido no protótipo novo, por busca de texto | Sobre: sobretítulo "Sobre a LIACUP" (12 px, maiúsculas, `--color-accent-300`), `h1` "A borboleta não é enfeite" (`--color-bg`), parágrafo "A metamorfose das borboletas é simbolicamente associada às transformações radicais que os seres humanos passam em suas vidas." (19 px, `--color-accent-200`). Equipe: diretoria em `repeat(4,minmax(0,1fr))` com `data-resp4` e vão 26 px; cada cartão com círculo de 150 px, `h3` com o nome (18 px, `--color-accent-800`), cargo (13 px, `--color-accent-700`) e curso (13 px, `--color-neutral-600`). Processo seletivo: cada etapa com uma linha de título e um parágrafo de descrição (14,5 px, `--color-neutral-700`). O roteiro dos prints procura o Sobre pelo `h1` "A borboleta não é enfeite", que continua no arquivo novo |

## Goals / Non-Goals

**Goals:**

- Todo texto novo da tela sai do documento, com a origem escrita ao lado.
- Nenhum componente guarda texto; o que muda são os arquivos de conteúdo e as duas composições
  (faixa do Sobre e cartão do cargo).
- A produção continua igual.

**Non-Goals:** ver "Fora de escopo" da proposta.

## Decisions

### D1 — O texto exato das edições dos documentos

O líder técnico aplica, depois do Portão 1, este texto, com as decisões do Gabriel. O que a decisão
mudar, muda aqui antes. Nada mais muda nos documentos.

**`docs/conteudo-institucional.md`:**

1. **§1**, uma linha nova na tabela, depois de "Mandato da diretoria":
   `| Nome e marca da UnB | Uso autorizado no site | Liga, pelo Christian, 07/12/2026 ("Pode") |`.
2. **§2.7, nova**, no fim da seção 2, depois da 2.6 (a numeração não muda, para os leitores do e2e
   que procuram "### 2.1" a "### 2.6"):

   ```
   ### 2.7 Faixa do topo — **Sobre**

   _Fonte: protótipo aprovado. A liga confirmou em 07/12/2026, pelo Christian: "Não foi a gente que fez esse título / Mas pode deixar / É bom a explicação / Relacionado com o cp" (cp: cuidados paliativos)._

   - **Título:** A borboleta não é enfeite
   - **Frase, logo abaixo do título:** A metamorfose das borboletas é simbolicamente associada às transformações radicais que os seres humanos passam em suas vidas.
   ```
3. **§3**, depois do parágrafo "**Continua pendente de confirmação.** (...)": "**Nome confirmado**
   _(liga, pelo Christian, 07/12/2026)_: é "Secretaria mesmo". A hipótese de mídia e comunicação,
   acima, fica descartada. O texto continua provisório: a resposta confirmou o nome, não o texto."
4. **§4**, a descrição (Q2 (a)) substitui a de 22/11, para o leitor do e2e achar uma só:
   "**Descrição da página Equipe para buscadores** _(decisão do Gabriel, 07/12/2026, Q2 da
   respostas-da-liga; substitui a de 22/11/2026, que citava os fundadores)_:" e, na citação, "Diretoria
   e docentes orientadoras da Liga Acadêmica Multiprofissional de Cuidados Paliativos (LIACUP)."
5. **§4**, logo abaixo da descrição: "**Ligantes** _(liga, pelo Christian, 07/12/2026: "Não";
   decisão do Gabriel, 07/12/2026)_: o site não mostra os ligantes, nem nome, nem foto, nem número."
6. **§4.2**, abaixo da linha dos nomes: "_Não vai para a tela desde 07/12/2026: a página Equipe mostra
   só a diretoria (decisão do Gabriel). Fica aqui como registro do Estatuto._"
7. **§4.3**, entre a tabela (que não muda) e o aviso dos 8 cargos:

   ```
   **Confirmado pela liga** _(pelo Christian, 07/12/2026)_: "Tudo certo igual foi colocado mas a diretoria de mídia é junto da pesquisa".

   **Quem ocupa cada cargo** _(liga, pelo Christian, 07/12/2026: "Eloah - presidente / Christian - vice e financeiro / Carlos - mídia e pesquisa / Ágata - extensão / Helena - secretaria"; nomes completos do §4.2, decisão do Gabriel, 07/12/2026)_:

   - Presidente: Eloah Pires de Almeida
   - Vice-presidente: Christian Lisboa de Souza
   - Diretor(a) financeiro(a): Christian Lisboa de Souza
   - Secretário(a)-Geral: Helena de Souza Fernandes
   - Diretor(a) de ensino e extensão: Ágata Heloisa Pereira da Conceição
   - Diretor(a) de pesquisa e mídia: Carlos Gabriel Moreira Novais
   ```

   Lista, e não coluna nova na tabela: a tabela fica como registro do Estatuto, e o leitor de três
   colunas do e2e continua servindo.
8. **§5.1**, depois do aviso: "**Próximo processo seletivo** _(liga, pelo Christian, 07/12/2026:
   "Começo do semestre"; decisão do Gabriel, 07/12/2026)_: não vai ter processo seletivo por agora.
   A página fica no estado fechado, com o aviso acima, sem data nem previsão do próximo."
9. **§5.5**, a linha 2 (Q3 (a) e Q4 (a)): "2. Análise do produto · Etapa eliminatória. Produto é a
   produção subjetiva e individual de um material que nós solicitamos durante a etapa de
   inscrição." e, abaixo da lista: "_Explicação do produto na etapa 2: liga, pelo Christian,
   07/12/2026; o ponto final foi acrescentado (decisão do Gabriel, 07/12/2026, Q3 da
   respostas-da-liga)._" A linha continua com um só " · ", e o `Etapas.tsx` continua quebrando ali.
10. **§8**, a tabela refeita: "Descrição das frentes de Projetos" continua como está; "Fotos dos
    ligantes" vira **Encerrado** ("a liga não quer os ligantes no site", 07/12/2026); "Etapas do
    processo seletivo (§5.5)" vira **Resolvido** (o produto, 07/12/2026), mantida a nota da R3;
    "Nomes da diretoria atual" vira **Resolvido** (§4.3, 07/12/2026). Linhas novas: "Nome da frente
    Secretaria" **Resolvido**; "Números da home" **Resolvido** (§9); "Nome e marca da UnB"
    **Resolvido** (§1); "Fotos da diretoria e das orientadoras" Pendente ("Sim, depois envio
    certinho"); "Foto da inicial" Pendente ("Vou procurar"); "Foto de atividade para o Sobre"
    Pendente ("Vou procurar"). O placar: "**Placar: de 22 itens, 14 resolvidos e 1 encerrado.**
    Restam 7, e quatro deles são fotos." (contado pelo especificador; o líder técnico reconta pelas
    linhas da tabela e corrige o número, se diferir, dizendo no relatório).
11. **§9**, o parágrafo inteiro troca por:

    ```
    **Indicadores da home** _(decisão do Gabriel, 07/12/2026; a liga, pelo Christian, respondeu que os números antigos "Não, vai mudar", e não quer número de ligantes no site)_:

    Os indicadores aprovados (4 frentes de trabalho, 100% de eventos gratuitos, 4 ações realizadas, fundação em 2026) são os que a home mostra. As frentes são as quatro do §3; "eventos gratuitos" vem da resposta "Os eventos são gratuitos" (§6). Revisar esses números faz parte da passagem de gestão.

    _Até 07/12/2026, os indicadores eram 21 membros, 7 cursos, 4 ações e fundação em 2026._
    ```

    Um só parêntese depois de "Os indicadores aprovados", com quatro partes separadas por vírgula,
    como o leitor do e2e espera; a linha antiga fica sem parêntese.

**`docs/REFERENCIA-VISUAL.md`:**

- **§1**, depois da frase do arquivo de 18/11: "Exportação nova em 07/12/2026
  (`prototipo-2026-12-07.html`, 1.445.177 bytes, md5 `dd5655d2e1c8761340a8b18bff41a3a6`), com uma
  mudança de conteúdo feita pelo Gabriel no Claude Design e aprovada pela liga, pelo Christian, no
  mesmo dia: os números da inicial "21 · membros ativos" e "7 · cursos representados" viraram "4 ·
  frentes de trabalho" e "100% · eventos gratuitos". O resto da diferença é da ferramenta de
  exportação; com ela, os quadros de contato da inicial e de Contato passam a mostrar a logo da liga
  e o ícone do Gmail. O design é o mesmo (Q1 (a) da `respostas-da-liga`)."
- **§7, "Sobre, faixa do topo"** (Q5 (a)): "Sobretítulo "Sobre a LIACUP", título principal "A
  borboleta não é enfeite" e, abaixo, a frase da metamorfose, como no protótipo; o título e a frase
  são texto do `conteudo-institucional.md` §2.7, confirmado pela liga em 07/12/2026. A apresentação
  do §2.1 vai como primeiro parágrafo de "Como a Liga começou", antes da história do §2.2. "Sobre a
  LIACUP" é rótulo de interface. Pares sobre `--color-accent-800` medidos e nomeados (Gabriel,
  07/12/2026, Q5 (a) da `respostas-da-liga`, que substitui a Q2 (b) da `pagina-sobre-e-equipe`)".
- **§7, "Sobre e Equipe, títulos de seção"**: na parte da Equipe, "Diretoria" e "Docentes
  orientadores"; sai "Fundadores discentes" (título do §4.2), com "(o bloco "Fundadores discentes"
  saiu em 07/12/2026, decisão do Gabriel, `respostas-da-liga`)".
- **§7, "Sobre e Equipe, círculo da foto"**: a frase dos cargos passa a "Cargos da diretoria: sem
  círculo enquanto a liga não manda as fotos. Os nomes chegaram em 07/12/2026 e vão no cartão,
  logo abaixo do título do cargo (Q6 (a) da `respostas-da-liga`). Os círculos voltam com as fotos".
- **§7, "Inicial, números"**: os números passam a "(4, 100%, 4 e 2026)", os rótulos a "rótulos do
  protótipo: "frentes de trabalho", "eventos gratuitos", "ações realizadas" e "ano de fundação". São
  rótulos de interface (...)", e sai "o "21" vai como está no §9, e a liga confere os números na
  homologação"; no fim, "(Gabriel, 07/12/2026, `respostas-da-liga`; protótipo exportado em
  07/12/2026)". A forma "rótulos do protótipo: (...). São rótulos", que o leitor do e2e usa, fica.
  O resto da linha (pares e preenchimento) não muda.

**`docs/PLANO-DE-DESENVOLVIMENTO.md`** (só com a Q8 (b)):

- Linha 117, `homologacao-r1`: "(foto do hero, texto da Secretaria, acréscimo do FAQ 1, números
  atualizados, fotos dos ligantes)" troca por "(foto do hero, foto do Sobre, fotos da diretoria e
  das orientadoras, texto da Secretaria, acréscimo do FAQ 1; Gabriel, 07/12/2026,
  respostas-da-liga)".
- §11, linha 191: "~~Números da home~~ | **Resolvido em 07/12/2026**: 4 frentes de trabalho, 100% de
  eventos gratuitos, 4 ações e fundação em 2026 (`respostas-da-liga`)".
- §11, linha 192: "~~Confirmação do uso do nome e da marca UnB~~ | **Liberado pela liga em
  07/12/2026**; entra nos dados estruturados na `lancamento-r1`".
- §11, linha 193: "~~Fotos dos ligantes~~ | **Encerrado em 07/12/2026**: a liga não quer os ligantes
  no site. Ficam para a homologação as fotos da diretoria e das orientadoras, a da inicial e a do
  Sobre".

O tachado segue o precedente da linha "~~Arquivo do protótipo~~" da mesma tabela.

**`prototipo/README.md`** (Q1 (a), com o limite escrito pelo Gabriel no Portão 1), linha 3: o
"sem nenhuma alteração" sai, e entra a regra: o protótipo só muda com o aval da liga e a
autorização do Gabriel, e só no conteúdo; o desenho continua não mudando. Cita a troca de
07/12/2026 (os dois números da inicial, aprovada pela liga, pelo Christian) e aponta para a
`docs/REFERENCIA-VISUAL.md` §1, que traz a mesma regra no parágrafo da exportação nova.

### D2 — O protótipo e o gabarito

- O líder técnico confere o md5 do arquivo de fora, copia sobre `prototipo/Portal-LIACUP.html`,
  confere o md5 da cópia e roda `npm run prints:prototipo`. O comando imprime "23 de 23" e nenhuma
  imagem estranha.
- `git status --porcelain -- prototipo/prints` mostra quais mudaram. **Esperados:** `inicio-390`,
  `inicio-1280`, `contato-390`, `contato-1280` e, possivelmente, `menu-aberto-390` (tirado sobre a
  página Contato). Outro print que mudar: o líder técnico abre os dois, classifica (animação ou tempo
  de carregamento, ou conteúdo) e, se for conteúdo, para e traz como Qn.
- Logo depois, antes de qualquer mudança de tela, rodam os testes que leem o protótipo
  (`contato.spec.ts`, `pagina-inicial.spec.ts`, `equipe.spec.ts` e `sobre.spec.ts`). Se algum
  quebrar por causa do arquivo novo, para e traz como Qn; o `contato.spec.ts` não muda.
- **A comparação da inicial com o arquivo** (critério do briefing): a referência é o recorte do site
  em `openspec/changes/archive/2026-11-23-inicio-completo/prints/lado-a-lado-inicio-{390,1280}.png`,
  pela moldura de 1 px, como o D5 da `inicio-completo`. A comparação é **por bloco** (hero, números,
  faixa, contato, rodapé), cada um recortado pela posição dele no DOM das duas capturas. Esperado: 0
  pixel diferente fora do bloco dos números, e, dentro dele, diferença só nos dois primeiros
  cartões. Se a altura dos cartões mudar em 390 px (no protótipo, a página ficou 22 px mais curta),
  o deslocamento é medido e registrado, e os blocos abaixo são comparados alinhados pelo topo de
  cada um.

### D3 — A Equipe

- **Conteúdo:** cada cargo ganha o campo do ocupante (o dev escolhe o nome, por exemplo
  `ocupante: string`), com o tipo em `tipos.ts`. Saem `fundadores` e `titulos.fundadores`, o tipo
  deles, o componente `FundadoresDiscentes` (`.tsx` e `.module.css`) e o uso dele na rota. O
  comentário do `conteudo.ts` passa a dizer de onde vêm os nomes (§4.3, lista "Quem ocupa cada
  cargo") e que o §4.2 não vai à tela.
- **Teste de unidade:** exige 6 cargos, cada um com ocupante não vazio, e 2 docentes; deixa de contar
  fundadores. Imprime `Equipe · cargos: 6 · ocupantes: 6 (5 pessoas) · docentes: 2`. O "repetido"
  não vale para ocupante: Christian aparece duas vezes, de propósito.
- **Cartão (Q6 (a)):** o cargo continua `h3`; o nome vem num parágrafo logo abaixo, e a linha do
  §4.3 depois. A letra do nome segue a do nome no cartão do protótipo (fonte dos títulos, cor
  `--color-accent-800`), em tamanho a medir pelo dev, sem passar o do `h3`; se pedir token novo,
  ele é acrescentado, com a origem. Contraste do nome contra o fundo do cartão, medido e nomeado.
  Sem círculo. **Mudado no apply (Gabriel, 08/12/2026, Q10 (b)):** o nome vai na fonte do texto
  (Figtree), em `--color-accent-700`, no mesmo tamanho (`--font-size-nome-do-ocupante`, 15,5 px);
  o cargo continua o título do cartão. Em 390 px, na fonte e na cor dos títulos, o nome se lia como
  parte do cargo.
- **Q7 (a):** os títulos dos cargos ficam os do Estatuto, como hoje.
- **Grade:** não muda: 2 colunas até 1024 px e 4 acima (`data-resp4`), 4 + 2 com seis cartões.
- **A rota** da Equipe compõe faixa, diretoria e docentes.

### D4 — O Sobre

- **Conteúdo:** `CONTEUDO_DO_SOBRE` ganha a faixa com `sobretitulo` "Sobre a LIACUP" (rótulo de
  interface, §7), `titulo` "A borboleta não é enfeite" e `frase` (os dois do §2.7). A apresentação do
  §2.1 passa para a `historia`, como primeiro parágrafo (Q5 (a)); o dev escolhe a forma (por exemplo,
  `historia.paragrafos: [apresentacao, texto]`). O teste de unidade do Sobre acompanha.
- **`FaixaDoSobre`:** sobretítulo em parágrafo, `h1` e a frase. A letra do sobretítulo é a do
  protótipo (12 px, maiúsculas, espaçamento `.16em`, `--color-accent-300`); se já houver tokens do
  sobretítulo da faixa da Equipe ou da do processo seletivo, usa os mesmos. A frase fica com a classe
  da apresentação de hoje (19 px, `--color-accent-200`).
- **Contraste (RP-09)**, calculado pelo especificador a partir dos hexadecimais do `tokens.css`,
  arredondado para baixo, sobre `--color-accent-800` `#4e3260`: sobretítulo `--color-accent-300`
  `#dcc5e8` **6,76:1** (é texto pequeno: o mínimo é 4,5); título `--color-bg` 9,05:1 e frase
  `--color-accent-200` 8,52:1, os dois já medidos no comentário do CSS. O dev mede no pixel; abaixo
  do mínimo, para e reporta.
- **`HistoriaDaLiga`:** dois parágrafos, na ordem 2.1 e 2.2. O quadro continua ao lado dos dois no
  desktop e abaixo no celular.

### D5 — A etapa 2

- Com a Q4 (a), só o `carater` da etapa 2 no `conteudo.ts` muda, para o texto do §5.5. `Etapas.tsx`,
  o tipo e o CSS não mudam. O teste de unidade não muda (cinco etapas, nenhuma vazia).
- O e2e de `/processo-seletivo` já lê o §5.5 e separa no " · "; se ele tiver uma lista fixa dos
  caráteres, o `qa-acessibilidade` passa a ler do documento. Junto, o e2e procura "Começo do
  semestre" na página inteira, com todas as perguntas abertas: 0.

### D6 — Os números e a descrição da Equipe

- `NUMEROS_DA_LIGA`: `{ '4', 'frentes de trabalho' }`, `{ '100%', 'eventos gratuitos' }`, `{ '4',
  'ações realizadas' }`, `{ '2026', 'ano de fundação' }`. O tipo não muda (`valor: string`). O
  comentário do arquivo troca a origem (§9 de 07/12/2026 e a linha da §7).
- **Leitor do e2e:** `leitura-da-inicial.ts` passa a ler o valor de cada parte do parêntese com o
  sinal de porcentagem (por exemplo, `/\d+%?/`), e o "100%" é comparado inteiro. A leitura dos
  rótulos da §7 não muda, porque a forma da linha fica.
- **Composição:** nenhuma. Se o "100%" na fonte dos números passar da largura do cartão em 360 px, o
  dev para e reporta (não diminui a fonte por conta própria).
- `paginas-publicas.json`: a `descricao` de `/equipe` vira a frase da Q2 (a), 102 caracteres. A
  verificação da lista (70 a 160, sem repetição) e o e2e de metadados seguem iguais.

### D7 — A pendência Q22 (b)

Só renomeação, para nomes por extenso (PADROES §6), sem mudar asserção, mensagem nem contagem:
`src/features/equipe/conteudo.test.ts:67-68` (`i`, `d`), `src/lib/utils/paginas-publicas.test.ts:110`
e `:120` (`p`), `tests/e2e/listas-anunciadas.spec.ts:75-76` (`l`) e
`tests/e2e/paginas-publicas.spec.ts:603` (`a`, `b`), `:605` (`p`) e `:613-614` (`t`). As linhas são
as de hoje; o `conteudo.test.ts` muda também pela D3, e quem o edita confere que nenhum nome de uma
letra sobra. Conferência: os dois `npm test` e o e2e com as mesmas contagens antes e depois.

### D8 — Verificações e RP-12

O `qa-acessibilidade` muda os leitores e specs que leem o documento, sem copiar texto:

1. **Equipe** (`sobre-e-equipe.ts`, `equipe.spec.ts`): lê a lista "Quem ocupa cada cargo" do §4.3 e
   confere cada nome logo abaixo do título do cargo; deixa de ler o §4.2 e passa a exigir que
   "Fundadores discentes" e os cinco nomes como lista própria não apareçam; imprime `cargos lidos: 6
   · ocupantes: 6 (5 pessoas) · docentes: 2`. Mede o contraste do nome.
2. **Sobre** (`sobre-e-equipe.ts`, `sobre.spec.ts`): lê o §2.7 (título e frase) e confere a faixa;
   confere a apresentação do §2.1 como primeiro parágrafo da história; um `h1`, "A borboleta não é
   enfeite"; mede o contraste do sobretítulo, do título e da frase sobre a faixa.
3. **Processo seletivo:** a etapa 2 lida do §5.5 com a explicação; "Começo do semestre" ausente.
4. **Inicial** (`leitura-da-inicial.ts`, `pagina-inicial.spec.ts`): o "100%" (D6); "membros ativos"
   e "cursos representados" entre os termos proibidos da raiz inteira.
5. **Q22 (b)** nos dois arquivos do e2e (D7).
6. `interruptor.spec.ts`, `contato.spec.ts`, `projetos.spec.ts` e `playwright.config.ts` não mudam.

Demonstrações de falha, cada uma com a saída vermelha e a verde no relatório:

| # | Violação temporária | Vermelho esperado |
| --- | --- | --- |
| 1 | Um ocupante trocado no conteúdo da Equipe | e2e: o cargo, o nome esperado do §4.3 e o recebido |
| 2 | Um cargo sem ocupante | unidade: o cargo |
| 3 | O bloco dos fundadores de volta na rota | e2e: "Fundadores discentes" e onde |
| 4 | Uma palavra da frase da metamorfose trocada | e2e: o trecho, o esperado do §2.7 e o recebido |
| 5 | A apresentação de volta à faixa, fora da história | e2e: a apresentação não é o primeiro parágrafo da história |
| 6 | O sobretítulo da faixa do Sobre em `--color-accent-600` | e2e de contraste: as duas cores e a medida |
| 7 | "Etapa eliminatória." sem a explicação na etapa 2 | e2e: a etapa, o esperado do §5.5 e o recebido |
| 8 | "100%" trocado por "100" | e2e: o número 2, o esperado "100%" e o recebido |
| 9 | "membros ativos" de volta no lugar do rótulo | e2e: o termo e o bloco |

Depois, `git status --porcelain` igual ao de antes, `sha256sum -c` com OK nos arquivos tocados e
`git grep -c --untracked DEMO-RP12 -- src tests/e2e` com código 1. Nenhuma demonstração toca
`src/proxy.ts`.

### D9 — Escopo nominal e conferência proporcional

| Quem | Arquivos |
| --- | --- |
| `dev-frontend` | `src/features/equipe/` (`conteudo.ts`, `tipos.ts`, `regras.ts`, `conteudo.test.ts`, `CartoesDaDiretoria.*`; apaga `FundadoresDiscentes.*`); `src/features/sobre/` (`conteudo.ts`, `tipos.ts`, `regras.ts` se a conferência pedir, `conteudo.test.ts`, `FaixaDoSobre.*`, `HistoriaDaLiga.*`); `src/features/processo-seletivo/conteudo.ts`, só a linha da etapa 2; `src/features/numeros-da-liga/conteudo.ts`; as rotas de `/equipe` e `/sobre` em `src/app/(site)/(publicas)/`; `src/lib/utils/paginas-publicas.json`, só a descrição da Equipe; `src/lib/utils/paginas-publicas.test.ts`, só a D7; `src/estilos/tokens.css`, só linhas acrescentadas, se preciso |
| `qa-acessibilidade` | `tests/e2e/` (D8) |
| `guardiao-visual` | `openspec/changes/respostas-da-liga/prints/` |
| Líder técnico | `docs/conteudo-institucional.md`, `docs/REFERENCIA-VISUAL.md`, `prototipo/` (o arquivo, os prints e a linha 3 do `README.md`), `docs/PLANO-DE-DESENVOLVIMENTO.md` (Q8 (b)), `docs/SEGURANCA.md` §5 e §7, o `relatorio.md` |
| `especificador` | `openspec/changes/respostas-da-liga/` |

**Não mudam:** `src/proxy.ts`, `src/app/layout.tsx`, `src/app/(site)/em-construcao/`,
`src/componentes/`, o `Etapas.tsx` e os outros componentes do processo seletivo, as features de
contato e projetos, `assets/`, `public/`, `scripts/`, `.github/`, `package*.json`,
`playwright.config.ts`, `lighthouserc.json`, `docs/PADROES-DE-CODIGO.md`, `docs/constitution.md` e
`openspec/specs/`. Arquivo fora das listas é desvio, nomeado na entrega.

**Conferência proporcional do guardião** (`SEGURANCA.md` §5): **passo 1, checklist inteiro**. O
`docs/SEGURANCA.md` está na lista do gatilho (o parágrafo do protótipo na §5 e as linhas de origem da
§7); o `prototipo/` não está na lista de tela; com a Q8 (b), o `docs/PLANO-DE-DESENVOLVIMENTO.md`
também está no gatilho. Nenhum arquivo do diff previsto acrescenta `process.env` nem `NEXT_PUBLIC_`.

### D10 — O P23

Pela forma da `SEGURANCA.md` §5, sem mudança nela. Com a branch prevista `feat/respostas-da-liga`, o
host é `portal-liacup-git-feat-respostas-da-liga-liacup1.vercel.app` (48 caracteres antes de
`.vercel.app`, contados à mão; abaixo do corte de 63). Se a branch tiver outro nome, o host muda. Rotas
`/`, `/equipe`, `/sobre` e `/processo-seletivo`. O Gabriel confirma o host, letra por letra, e o
commit no painel da Vercel antes do `curl`. Esperado em cada rota: `200`, sem `Location`, com
`X-Matched-Path` da própria rota (e não `/em-construcao`). Registrado no `relatorio.md` e commitado
antes do merge.

### Fontes do texto que vai ao ar

| Texto | Fonte |
| --- | --- |
| Nomes da diretoria | §4.3, "Quem ocupa cada cargo" (liga e Gabriel, 07/12/2026) |
| "A borboleta não é enfeite" e a frase da metamorfose | §2.7 (protótipo, confirmado pela liga em 07/12/2026) |
| "Sobre a LIACUP", sobretítulo | §7, rótulo de interface |
| Explicação do produto | §5.5 (liga, 07/12/2026; Q3 (a)) |
| "4", "100%", "4", "2026" | §9 de 07/12/2026 |
| Rótulos dos números | §7, "Inicial, números" (protótipo exportado em 07/12/2026) |
| Descrição da Equipe | §4 (Q2 (a)) |

## Risks / Trade-offs

| Risco | Mitigação |
| --- | --- |
| O arquivo novo quebrar um teste que lê o protótipo | D2: os testes rodam logo depois da troca, antes das telas; quebrou, para e vira Qn; `contato.spec.ts` não muda |
| Um print do gabarito mudar por conteúdo fora do esperado | D2: classificação pelo líder técnico; conteúdo vira Qn |
| A inicial ficar mais curta em 390 px e a comparação acusar tudo abaixo | D2: comparação por bloco, com o deslocamento medido e registrado |
| A nota nova do §3 mudar o que o e2e de Projetos lê da Secretaria | A nota é parágrafo comum, fora da citação que o leitor procura; `projetos.spec.ts` roda sem mudança na tarefa 4.1 |
| A §2.7 nova entrar na leitura da 2.6 | Os leitores cortam no próximo título; o `qa-acessibilidade` confere a contagem de parágrafos da 2.6 (1) |
| O "100%" não caber no cartão em 360 px | D6: o dev mede e, se não couber, para e reporta |
| Dois "Christian" lidos como repetição | D3: a regra de repetido não vale para ocupante; o cenário "Uma pessoa em dois cargos" |
| O placar do §8 contado errado | D1, item 10: o líder técnico reconta pelas linhas e registra |
| `openspec validate` recusar o delta | O especificador não rodou o validador (sem terminal). O líder técnico roda antes do Portão 1 |

## Open Questions

As oito Qn da proposta, "Questões para o Portão 1". As specs, este design e as tarefas seguem a
recomendação de cada uma.

| Qn | Assunto | Recomendação |
| --- | --- | --- |
| Q1 | Protótipo novo e constitution §4 | (a) trocar, registrando na §1 e no README |
| Q2 | Descrição de SEO da Equipe | (a) a sugestão do gestor |
| Q3 | Texto do produto | (a) como veio, com ponto final |
| Q4 | Lugar do produto na etapa 2 | (a) no parágrafo do caráter |
| Q5 | Lugar do §2.1 no Sobre | (a) primeiro parágrafo de "Como a Liga começou" |
| Q6 | Nome no cartão do cargo | (a) cargo como título, nome abaixo, linha depois |
| Q7 | Forma dos títulos dos cargos | (a) a do Estatuto |
| Q8 | Documentos desatualizados | (b) §1 e quatro linhas da §7, mais três trechos do plano |
