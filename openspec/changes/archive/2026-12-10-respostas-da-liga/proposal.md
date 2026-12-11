# Proposta — respostas da liga, 07/12/2026

## Why

A liga respondeu em 07/12/2026, pelo Christian (vice-presidente), às perguntas pendentes, e o Gabriel
decidiu o resto no mesmo dia. Esta change registra as respostas no `docs/conteudo-institucional.md`,
com a origem de cada frase ("liga, pelo Christian, 07/12/2026" ou "Gabriel, 07/12/2026"), e as leva
a quatro telas: `/equipe`, `/sobre`, `/processo-seletivo` e a inicial. Junto entra a exportação nova
do protótipo, em que o Gabriel trocou os dois números da inicial que falavam dos ligantes, com o
aval da liga.

## What Changes

1. **O documento de conteúdo** (tarefa 1.1, pelo líder técnico, depois do Portão 1, com o texto
   exato do `design.md`, D1). Cada frase nova cita a origem:
   - §1: nome e marca da UnB liberados (resposta 12); vão para os dados estruturados na
     `lancamento-r1`, fora daqui;
   - §2.7, nova: o título "A borboleta não é enfeite" e a frase da metamorfose, como texto aprovado
     do Sobre (resposta 8);
   - §3: "Secretaria" confirmado como nome da frente (resposta 9); o texto continua provisório;
   - §4: a descrição de SEO da Equipe pela **Q2**; os ligantes não entram no site (resposta 3);
     §4.2 deixa de ir para a tela e fica como registro do Estatuto; §4.3 ganha a confirmação dos seis
     cargos (resposta 1) e a lista de quem ocupa cada um, com os nomes completos do §4.2 (resposta 2
     e decisão do Gabriel);
   - §5.1: não há processo seletivo previsto por agora (resposta 11 e decisão do Gabriel); a página
     continua fechada, sem data;
   - §5.5: a explicação do produto na etapa 2 (resposta 7), pela **Q3** e pela **Q4**;
   - §8: o placar refeito; §9: os números novos (resposta 10 e decisão do Gabriel).
2. **O protótipo novo** (tarefa 2.1), pela **Q1**: o arquivo exportado em 07/12/2026 substitui o
   `prototipo/Portal-LIACUP.html`, depois de conferido o md5, e os 23 prints do gabarito são
   regerados. Os esperados de mudar são os da inicial e os de `/contato`; o `menu-aberto-390`, que é
   tirado sobre a página Contato, pode mudar também. Print que mudar fora desses é classificado; se
   a mudança for de conteúdo, o trabalho para e volta como Qn.
3. **`/equipe`:** cada um dos seis cartões de cargo mostra o nome completo de quem o ocupa, na
   hierarquia da **Q6**, com o título do cargo pela **Q7**; Christian Lisboa de Souza aparece em
   dois cartões (Vice-presidente e Diretor(a) financeiro(a)). Sai o bloco "Fundadores discentes". O
   círculo de foto fica como está, sem círculo, até as fotos chegarem. A grade continua a do
   gabarito (ver "Apontado"). A descrição de SEO da página muda pela **Q2**.
4. **`/sobre`:** a faixa do topo volta ao gabarito: sobretítulo "Sobre a LIACUP", título principal
   "A borboleta não é enfeite" e a frase da metamorfose. Desfaz a Q2 (b) da `pagina-sobre-e-equipe`,
   agora com fonte. A apresentação do §2.1, que estava na faixa, vai para onde a **Q5** decidir. O
   título da aba ("Sobre · LIACUP") e a descrição de SEO não mudam.
5. **`/processo-seletivo`:** a etapa 2, "Análise do produto", ganha a explicação do produto (**Q3**
   e **Q4**). Nada mais muda na página: ela continua no estado fechado, sem data do próximo.
6. **Inicial:** os quatro cartões ficam como estão. Só os dois que falam dos ligantes mudam: "21 ·
   membros ativos" vira "4 · frentes de trabalho" (§3) e "7 · cursos representados" vira "100% ·
   eventos gratuitos" (§6, "Os eventos são gratuitos"). "4 · ações realizadas" e "2026 · ano de
   fundação" ficam. A ordem é frentes, eventos gratuitos, ações e fundação. Nenhum layout muda.
7. **Pendência Q22 (b) da `pagina-sobre-e-equipe`:** os nomes de uma letra nos testes da Equipe e da
   lista de páginas (PADROES §6), só renomeados. As linhas andaram desde o registro: hoje são
   `src/features/equipe/conteudo.test.ts:67-68`, `src/lib/utils/paginas-publicas.test.ts:110` e
   `:120` (eram `:116`), `tests/e2e/listas-anunciadas.spec.ts:75-76` e
   `tests/e2e/paginas-publicas.spec.ts:603`, `:605` e `:613-614` (eram `:602-610`).
8. **Os outros documentos**, pela **Q8**: a `REFERENCIA-VISUAL.md` §1 (a data da exportação nova) e
   as linhas da §7 que a change contradiria; o `docs/SEGURANCA.md` §5 (o parágrafo que descreve o
   arquivo do protótipo) e §7 (a origem dos prints novos); e, se a Q8 for (b), três trechos do
   `docs/PLANO-DE-DESENVOLVIMENTO.md`.
9. **O guardião faz o checklist inteiro** (passo 1 da conferência proporcional, `SEGURANCA.md`
   §5): o `docs/SEGURANCA.md` está na lista do gatilho, e o `prototipo/` está fora da lista de tela.
   Com a Q8 (b), o `docs/PLANO-DE-DESENVOLVIMENTO.md` também está no gatilho; a classificação não
   muda.

As specs, o `design.md` e as tarefas seguem as recomendações das Q1 a Q8.

**Critérios de aceite** (os do briefing):

- Lado a lado do `guardiao-visual` em 390 e 1280 px das quatro páginas contra os prints novos do
  protótipo, com cada diferença classificada. Na inicial, só os dois cartões trocados podem diferir
  da captura do site guardada nos prints arquivados da `inicio-completo` (ver "Apontado", sobre a
  altura em 390 px).
- Texto idêntico ao documento, palavra por palavra, por teste, nas quatro páginas; nenhum
  "Fundadores discentes", "membros ativos" nem "cursos representados" na tela.
- e2e verde nas 7 larguras, nos dois modos do interruptor; axe 0; nenhuma rolagem horizontal;
  Lighthouse ≥ 90, acessibilidade ≥ 95 e SEO ≥ 95 nas quatro páginas, publicadas.
- Com o site não publicado, `/equipe`, `/sobre` e `/processo-seletivo` respondem 307 para `/`, e a
  raiz continua a página em construção, idêntica ao print arquivado.
- P23 com 200 e sem `Location` em `/`, `/equipe`, `/sobre` e `/processo-seletivo`, na prévia da
  branch, com o host e o commit confirmados pelo Gabriel, registrado e commitado antes do merge.

**Conta de tarefas: 14 de 15** (`tasks.md`; 13 se a Q8 for (a)). A change não se divide.

## Apontado pelo especificador

- **A grade de 3 colunas não é pedida pelo gabarito.** No protótipo novo, a diretoria é uma grade de
  4 colunas (`repeat(4,minmax(0,1fr))`, `data-resp4`, vão 26 px), com 8 cartões de exemplo; o site
  já faz 4 no desktop e 2 no celular. Com 6 cargos, ficam 4 + 2 no desktop. Como o briefing condiciona
  as 3 colunas ao gabarito, elas não entram. Se o Gabriel quiser 3 + 3, é melhoria de UI a aprovar
  lado a lado, numa linha da §7.
- **O círculo da diretoria não gera conflito.** A §7 diz que os círculos "voltam quando a liga
  mandar nomes e fotos"; chegaram os nomes, não as fotos. O briefing diz "fica como está". A
  diferença contra o gabarito (círculo de 150 px em cada cartão) já foi classificada na
  `pagina-sobre-e-equipe` e continua igual.
- **No gabarito, o nome é o título do cartão.** O cartão do protótipo traz o círculo, o nome como
  título de nível 3, o cargo e o curso. O site tem o cargo como título e a linha do §4.3. Onde o nome
  entra é a Q6.
- **O título principal do Sobre muda.** Com o gabarito, o `h1` passa a ser "A borboleta não é
  enfeite", e "Sobre a LIACUP" vira sobretítulo. A aba continua "Sobre · LIACUP" (lista única), e a
  regra de um `h1` por página continua valendo.
- **Na inicial, a altura pode mudar em 390 px.** No protótipo novo, a inicial fica 22 px mais curta,
  porque "eventos gratuitos" cabe numa linha e "cursos representados" quebrava em duas. Se o site
  fizer o mesmo, tudo abaixo dos números sobe. A comparação com a captura arquivada é por bloco, e o
  deslocamento é medido e registrado (`design.md`, D2).
- **Testes que leem o protótipo.** `contato.spec.ts`, `leitura-da-inicial.ts` e o apoio da Equipe
  leem o `prototipo/Portal-LIACUP.html` para achar o texto de exemplo proibido. Com o arquivo novo,
  eles rodam antes de qualquer mudança de tela (tarefa 2.1). Se algum quebrar por causa do arquivo,
  o trabalho para e volta como Qn, e o `contato.spec.ts` não muda.

## Questões para o Portão 1

As specs, o `design.md` e as tarefas seguem a recomendação de cada uma.

**Q1. O protótipo novo e a constitution §4.** A constitution diz "o design do protótipo foi aprovado
pela liga e não muda", e o `prototipo/README.md` diz que o arquivo "está aqui como foi aprovado, sem
nenhuma alteração". O arquivo novo muda o conteúdo de dois cartões; o layout é o mesmo.

- (a) Trocar o arquivo, como o briefing: o que muda é conteúdo, aprovado pela liga em 07/12, e o
  design é o mesmo. A §1 da `REFERENCIA-VISUAL.md` e a linha 3 do `README.md` dizem isso, com a data.
  Custo: o gabarito passa a ter duas exportações na história; abre o precedente de editar o
  protótipo com o aval da liga.
- (b) Não trocar: o gabarito fica o de 18/11, e os dois cartões do site entram no lado a lado como
  decisão do Gabriel. Custo: o gabarito mostra números que a liga já trocou, e os quadros de
  contato continuam com os marcadores no lugar das imagens.
- Recomendo (a), porque a constitution protege o design, e a troca é de conteúdo, aprovada pela liga.

**Q2. A descrição de SEO da Equipe.** Hoje: "Diretoria, docentes orientadoras e fundadores da Liga
Acadêmica Multiprofissional de Cuidados Paliativos (LIACUP)."

- (a) A sugestão do gestor: "Diretoria e docentes orientadoras da Liga Acadêmica Multiprofissional de
  Cuidados Paliativos (LIACUP)." (102 caracteres, contados à mão; dentro de 70 a 160). Custo: uma
  frase nova no §4, que substitui a de 22/11.
- (b) Manter a de hoje. Custo: promete fundadores numa página que não tem mais o bloco.
- (c) O Gabriel escreve outra. Custo: mais uma rodada.
- Recomendo (a), porque descreve o que a página mostra e cabe no tamanho.

**Q3. O texto da explicação do produto.** A liga escreveu: "Produto é a produção subjetiva e
individual de um material que nós solicitamos durante a etapa de inscrição", sem ponto final.

- (a) A frase como veio, com o ponto final acrescentado, registrado no §5.5. Custo: um sinal que a
  liga não escreveu.
- (b) A frase como veio, sem ponto. Custo: a única linha sem ponto ao lado de linhas com ponto.
- (c) Uma versão de uma linha escrita pelo Gabriel. Custo: texto novo, que a liga não viu.
- Recomendo (a), porque só a pontuação muda, e ela fica registrada.

**Q4. Onde a explicação aparece na etapa 2.** No gabarito, cada etapa tem uma linha de título e um
parágrafo de descrição; no site, o título é o nome, e o parágrafo, o caráter ("Etapa eliminatória.").

- (a) No mesmo parágrafo do caráter: "Etapa eliminatória. Produto é a produção (...) etapa de
  inscrição." Custo: um parágrafo mais longo só na etapa 2; nenhum componente muda.
- (b) Num parágrafo próprio, abaixo do caráter, só na etapa 2. Custo: um campo novo no tipo da etapa
  e no componente, e um formato novo no §5.5.
- (c) Numa nota abaixo da linha do tempo. Custo: a explicação fica longe da etapa que ela explica.
- Recomendo (a), porque mantém um parágrafo por etapa, como o gabarito, sem mudar componente.

**Q5. Para onde vai a apresentação do §2.1 no Sobre.** Com a faixa no gabarito, o §2.1 sai dela. No
protótipo, a página não tem outro lugar para apresentação: a faixa e, abaixo, "Como a Liga começou",
cujo texto era um aviso de pendência sem tamanho definido.

- (a) Como primeiro parágrafo de "Como a Liga começou", antes da história do §2.2. Custo: a
  apresentação fica sob o título "Como a Liga começou"; o bloco cresce.
- (b) Como segundo parágrafo da faixa, abaixo da frase da metamorfose. Custo: a faixa fica mais alta
  que no gabarito, diferença a classificar.
- (c) Sai da página e fica só no documento. Custo: o Sobre perde a definição da liga.
- (d) Num bloco novo, sem título, entre a faixa e a história. Custo: um bloco que o gabarito não tem.
- Recomendo (a), porque a faixa fica igual ao gabarito, e o texto entra onde o gabarito já tinha
  lugar para texto.

**Q6. Onde o nome entra no cartão do cargo.**

- (a) O cargo continua título de nível 3; o nome vem logo abaixo, e a linha do §4.3 depois. Custo:
  ordem diferente do gabarito, que põe o nome primeiro, a classificar.
- (b) O nome vira título de nível 3, como no gabarito; o cargo e a linha vêm abaixo. Custo: dois
  títulos iguais, "Christian Lisboa de Souza", na navegação por títulos do leitor de tela.
- (c) Como (b), sem a linha do §4.3, como no gabarito, que não tem linha. Custo: some um texto
  aprovado.
- Recomendo (a), porque os títulos continuam únicos e a linha aprovada fica.

**Q7. A forma dos títulos dos cargos.** O §4.3 traz a forma do Estatuto ("Diretor(a) financeiro(a)",
"Secretário(a)-Geral"...); o Gabriel escreveu "diretor financeiro" e "secretária-geral".

- (a) Manter a forma do Estatuto. Custo: "(a)" ao lado de nomes conhecidos.
- (b) Flexionar pelo gênero de quem ocupa ("Diretor financeiro", "Secretária-Geral", "Diretora de
  ensino e extensão", "Diretor de pesquisa e mídia"). Custo: texto novo no §4.3, que muda a cada
  gestão, e os testes que leem a tabela do Estatuto passam a ler outra lista.
- Recomendo (a), porque o título é do cargo, que passa de gestão em gestão.

**Q8. Os documentos que a change deixaria desatualizados.** O briefing pede a §1 e a linha dos
números da §7 da `REFERENCIA-VISUAL.md`. Ficariam desatualizados também: na §7, a linha "Sobre,
faixa do topo" (diz que a borboleta e a frase "não vão ao ar"), a "Sobre e Equipe, títulos de seção"
(cita "Fundadores discentes") e a "Sobre e Equipe, círculo da foto" (cita "nomes e fotos"); no
`PLANO-DE-DESENVOLVIMENTO.md`, a linha da `homologacao-r1` (lista "números atualizados, fotos dos
ligantes") e três linhas da §11 (números da home, marca UnB, fotos dos ligantes).

- (a) Nesta change, a §1 e as quatro linhas da §7; o plano fica com o gestor. Custo: o plano diz
  coisas resolvidas até a change do gestor.
- (b) Como (a), mais a linha da `homologacao-r1` e as três da §11 do plano, com o texto do
  `design.md`, D1. Custo: uma tarefa a mais (14 de 15); o plano está no gatilho, mas o guardião já
  vai pelo checklist inteiro.
- (c) Só o que o briefing lista. Custo: a §7, que está acima da proposta na hierarquia, contradiz a
  tela do Sobre e da Equipe, e a change não pode ser aceita assim.
- Recomendo (b), pelo precedente da Q8 (a) da `inicio-completo`: com o guardião já no checklist
  inteiro, corrigir agora não custa revisão a mais.

## Fora de escopo

- Fotos de qualquer pessoa, da inicial e do Sobre (homologação). Círculo ou iniciais na diretoria.
- O JSON-LD com o nome e a marca da UnB (`lancamento-r1`).
- O estado "inscrições abertas" e qualquer data ou previsão de processo seletivo.
- O texto da frente Secretaria, que continua provisório; `/projetos` e `/contato` não mudam na tela.
- A grade de 3 colunas na diretoria; qualquer outra página.
- A correção do anel de foco das duas faixas (Q12 (c) da `inicio-completo`), que é da
  `lancamento-r1`.
- Mudar `docs/PADROES-DE-CODIGO.md`, `docs/constitution.md`, qualquer spec do gatilho, `.github/`,
  `scripts/`, `package*.json`, `src/proxy.ts`, `playwright.config.ts`, `lighthouserc.json` ou token
  existente. A lista única muda só na descrição da Equipe. O princípio 4 do plano (linha 12) não
  muda.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `pagina-equipe`: os nomes nos cartões, sem o bloco dos fundadores, o círculo até as fotos e o
  teste do texto. **3 requisitos MODIFIED.**
- `pagina-sobre`: a faixa do gabarito, a apresentação na história e o teste do texto. **2
  requisitos MODIFIED.**
- `pagina-processo-seletivo`: a explicação do produto e nenhuma previsão do próximo processo.
  **1 requisito MODIFIED.**
- `pagina-inicial`: os números novos e o lugar dos dados. **2 requisitos MODIFIED.**

**Não mudam:** `seo` (o título e a descrição de cada página continuam vindo da lista e do documento;
a frase da Equipe muda no documento, e o requisito já manda lê-la de lá), `referencia-visual` (o
gabarito continua com 23 prints, regerados pelo mesmo comando), `navegacao-publica` (a lista tem as
mesmas páginas), `pagina-contato`, `pagina-projetos`, `publicacao-do-site` e `fundacao-e-ci`.

## Requisitos permanentes

| RP | Aplica? | Em uma linha |
| --- | --- | --- |
| RP-01 | Sim | Nenhuma dependência nova |
| RP-02 | Sim | `verificar:tokens` com código 0 |
| RP-03 | Sim | Token novo só se o sobretítulo do Sobre pedir, acrescentado e com origem no protótipo |
| RP-04 | Não | Nenhum controle novo nem mudado |
| RP-05 | Sim | Zero rolagem horizontal nas 6 páginas, nas 7 larguras |
| RP-06 | Sim | Lighthouse nas 6 páginas publicadas e na raiz não publicada |
| RP-07 | Sim | axe 0 nas quatro páginas e na raiz não publicada |
| RP-08 | Sim | Cada diferença do lado a lado com veredito e motivo |
| RP-09 | Sim | Sobretítulo, título e frase da faixa do Sobre; nome no cartão do cargo: pares medidos e nomeados |
| RP-10 | Sim | O segredo de bypass do P23 nunca é versionado nem impresso |
| RP-11 | Não | Nenhuma tabela de banco |
| RP-12 | Sim | Toda verificação nova ou mudada vista falhando (`design.md`, D8) |
| RP-13 | Sim | `verificar:artefatos` com código 0; prints novos com origem na §7 |
| RP-14 | Sim | Lado a lado do guardião e aprovação nominal do Gabriel no Portão 2 |

## Impact

| O que | Efeito | Quem escreve |
| --- | --- | --- |
| `docs/conteudo-institucional.md` | §1, §2.7, §3, §4, §4.2, §4.3, §5.1, §5.5, §8 e §9 (`design.md`, D1) | líder técnico, depois do Portão 1 |
| `prototipo/` | O arquivo novo e os prints regerados; a linha 3 do `README.md` (Q1 (a)) | líder técnico |
| `src/` (lista no `design.md`, D9) | Equipe, Sobre, etapa 2, números, descrição da Equipe e a Q22 (b) nos testes de unidade | `dev-frontend` |
| `tests/e2e/` | Leitores e specs das quatro páginas; a Q22 (b) | `qa-acessibilidade` |
| `docs/REFERENCIA-VISUAL.md` | §1 e quatro linhas da §7 (Q8) | líder técnico, depois do Portão 1 |
| `docs/PLANO-DE-DESENVOLVIMENTO.md` | Com a Q8 (b), a linha da `homologacao-r1` e três linhas da §11 | líder técnico, depois do Portão 1 |
| `docs/SEGURANCA.md` | §5 (o parágrafo do protótipo) e §7 (origem, total e versão) | líder técnico, antes do guardião |
| Guardião | **Passo 1, checklist inteiro** (`docs/SEGURANCA.md` no gatilho; `prototipo/` fora da lista de tela) | `guardiao-appsec` |
| Produção | Nada muda: o interruptor serve a página em construção | — |
| Prévias | As quatro páginas com o conteúdo novo | — |
