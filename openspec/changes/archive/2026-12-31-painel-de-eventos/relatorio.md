# Relatório — painel-de-eventos

## especificador

- **Artefatos:** `proposal.md`, `design.md`, `tasks.md` e sete specs (`painel-de-eventos`, `painel-de-noticias`, `entrada-no-painel`, `escrita-de-conteudo`,
  `publicacao-do-site`, `camada-de-dados` e `fundacao-e-ci`) · 21 requisitos: 11 novos e 10 modificados · 15 tarefas, sem folga
- **Questões em aberto:** Q1 a Q9, todas com a (a) recomendada. A Q8 atende ao briefing só em parte: sem JavaScript, o texto ainda se perde
- **Incompleto:** `openspec validate --strict` não rodado, porque este agente não tem terminal. Lidos no código, e não medidos: o achado da Q8 e o que o Next faz
  depois da ação com JavaScript, que a 2.3 prova primeiro. O tempo da Q7 é estimativa. Os 120 caracteres da observação são proposta, sem fonte no briefing

## dev-frontend

### 3.1, a moldura e as peças comuns (31/12/2026)

- Tabela, busca, avisos, cartão de "Salvar", etiqueta, linha de ações, formulário e leitura do arquivado em `src/componentes/padroes/`; os textos da moldura em
  `src/app/(painel)/textos-da-moldura.ts`. Maior componente: 109 linhas. Nenhum token novo.
- **As notícias não mudaram:** 351 prints iguais aos da base, 0 diferentes, 0 pixels.
- `npm run verificar`: código 0. `npm test -- --exclude "out/**"`: código 0, 5.900 casos. `npm run build`: código 0.
- **Vermelhos vistos:** "Abrir menu" escrito de volta nas notícias, 1 falha; um import de feature numa peça comum, recusado pelo ESLint.
- **Limite:** "Notícias" fica fora da conferência de texto repetido, porque também é o título da lista.
- **O primeiro `npm test` causou o incidente** registrado no fim deste arquivo.

### 3.2, a foto e a arquivada, nas notícias (31/12/2026)

- "Não usar esta foto" esvazia o campo e o erro, leva o foco ao botão de escolher e não mexe na foto guardada; "Tirar a foto" só com foto guardada; na arquivada, a
  situação em cima e a foto embaixo. Nenhum token nem CSS novo. `src/features/noticias/conteudo.test.ts` ganhou o texto novo, sem outro valor mudado.
- **Prints contra a base:** 321 iguais e 30 diferentes, em cinco telas (`arquivada-com-foto`, `edicao-foto-trocada`, `nova-foto-escolhida`, `nova-foto-recusada` e
  `nova-foto-sem-descricao`), todas com motivo no D8.
- **Sete defeitos plantados, sete vermelhos:** tira a guardada (2 falhas), perde o foco (2), o arquivo fica no campo (3), a cópia vai no envio (4), fica o erro do servidor (1)
  ou o do navegador (1), "Tirar a foto" sem foto guardada (2). O modo automático negou o primeiro comando, que os plantaria nos arquivos do repositório; foram plantados só em memória.
- `npm run build`: código 0. `npm run verificar` e `npm test`: código 1 na rodada final, com as telas dos eventos pela metade na mesma árvore (16 falhas, do item novo do menu).
  Repetidos no fim da 3.4.
- **Falta provar em navegador** o foco, o campo esvaziado e o envio (4.1).

### 3.3 e 3.4, a lista, o formulário e o arquivado (31/12/2026)

- Telas em `src/app/(painel)/painel/eventos/` e componentes em `src/features/eventos/componentes/`; o maior tem 96 linhas. O `Campo` ganhou o tipo `hora`, nativo. Nenhum token
  novo. `src/proxy.ts` não mudou: a regra do endereço do painel já cobria `/eventos`.
- **28 defeitos plantados, 28 vermelhos,** numa cópia fora do projeto: os cinco da 3.3 e os seis da 3.4, e mais 17 (guarda, `semConta` numa página, banco fora virando lista
  vazia, lista presa à R2, versão lida da página, caixa no evento comum, texto fora do D9, entre outros).
- `npm run verificar`: código 0. `npm test -- --exclude "out/**"`: código 0, 5.978 casos. `npm run build`: código 0.
- **No banco local, com a R2 desligada:** 16 telas e estados em 5 janelas, 80 medidas, com rolagem 0, alvos abaixo de 44 px 0 e campos abaixo de 16 px 0; axe com 0 violações nas 16,
  em 1280. "Salvar" inteiro em 1280 por 720; no pior caso, termina em 470 px.
- **Escolhas de texto, para o gestor:** o nome falado do ícone leva a data e a hora, porque a liga repete títulos; "Escreva mais do título para achar os outros."; e o filtro diz
  "Todas", como nas notícias. A segunda mudou `regras-do-formulario.test.ts`, que nasceu nesta change, de "as outras" para "os outros".
- **Proposta, não feita:** o "!" de um erro com duas linhas ficaria melhor no alto; mudaria as telas de notícias.

## dev-dados

### 2.1, a migração `0024` (31/12/2026, só no banco local)

- **Vermelhos vistos:** antes da `0024`, 25 de 32 casos; o tipo e a observação sem o máximo, sem restrição e com só espaços; o fim igual ao início; duas concessões a
  mais e duas a menos; a política aberta ao público e à conta sem papel; a coluna fora da lista nominal, e a lista antiga (9 fatos sobrando).
- `npm run test:banco:local`: código 0, 862 casos (836 na base). Verificador: 487 fatos (478 na base), 0 sobram, 0 faltam.
- **O caminho de volta, ensaiado:** o esquema igual ao de antes, a linha do evento inteira, e a `0024` reaplicada com o mesmo resultado.
- **As leituras públicas com a `0024`:** 16 de 16. Feitas na árvore atual, e não numa cópia do `b6c9734`: a barreira recusou exportar a cópia. O `eventos/dados.ts` e
  a leitura comum estavam idênticos aos dele, e a consulta pública das notícias também.
- **A saber:** o banco aceita um texto só com o caractere invisível U+200B, como já faz na descrição da foto; o verificador não lê as restrições de tamanho, que a
  suíte segura.

### 2.2, as funções comuns (31/12/2026)

- Busca, contagem, versão, dia de hoje, situação e endereços por seção em `src/lib/utils/`; ler e gravar com a sessão em `src/lib/supabase/conteudo-do-painel.ts`.
- **Vermelho visto:** um import de `noticias` plantado em `eventos` e em `lib`: 2 erros do ESLint, código 1; desfeito, código 0.
- `npm run verificar`: código 0. `npm test`: 5.594 passaram e **3 falharam**, todas do contrato de escrita dos eventos, que a `0024` já mudou no banco; fecham na 2.4.
- Os 5.597 nomes de caso são os da base, 0 a menos. Nenhum valor esperado mudou.

### 2.3, o salvar com o serviço de contas fora (31/12/2026)

- **A primeira prova do D7, no site compilado:** com JavaScript, a página não é montada de novo. Em 8 casos (conexão que cai, 503, 429 e sem resposta, na nova e na
  edição), 1 pedido ao serviço de contas, com o texto e o cookie iguais; em mais 2, com o token vencido, o mesmo fim. A segunda tentativa gravou nos 10.
- **Sem JavaScript,** leva à entrada e o texto se perde, como na Q8.
- **Vermelhos vistos, no código de verdade:** o cookie apagado (10 testes), sem sessão e sem papel também devolvendo (18), criar que segue sem conta (3), a devolução na
  terceira instrução (1), a foto aberta antes da conferência (9) e uma página com o destino novo (2). Na barreira, mais 26 exemplos plantados que reprovam.
- **Limite da barreira:** ela não lê o que a função da devolução faz por dentro.
- **Achado:** `renovacao-que-falha.ts` ficou vermelho fora da lista do D10. Virou a Q10.

### 2.4, primeira parte: contrato, data e leitura (31/12/2026)

- `npm test`: código 0, 5.808 casos. `npm run test:banco:local`: código 0 na segunda vez, 883 casos, 487 fatos.
- **44 vermelhos vistos,** em cópias fora do repositório: 6 no contrato, 10 na data, 6 no fim gravado, 12 na leitura e nos endereços e 10 com o banco.
- **A primeira execução do banco saiu com 1,** num caso que já existia: "tirada do ar…", de `portas-da-foto.test.ts`, que falha às vezes por arredondamento do relógio
  falso. Não corrigido, por estar fora do escopo; vai ao gestor.
- **Decidido onde o D4 não diz:** fim digitado com a caixa marcada vale o digitado; fim em outro dia e sem início conta como sem início; dia sem meia-noite e sem hora
  acusa o início; e o fim `infinity` tem frase própria no D9.

### 2.4, segunda parte: criar e salvar (31/12/2026)

- `npm test`: código 0, 5.900 casos. `npm run test:banco:local`: código 0, 888 casos, 487 fatos.
- **41 defeitos plantados.** 37 em unidade e barreira, vermelhos; um deles passou verde na primeira rodada, porque o teste não alcançava o ramo, e foi visto vermelho
  depois de trocado o caso. 4 com o banco, vermelhos.
- **Dois verdes que ficam:** abrir só a política de criar, ou só a de alterar, não deixa o teste dos eventos vermelho. Provável, e não isolado: gravar também exige a de ler.
- **Decidido no código:** campo a mais no pedido recusa tudo, sem ir ao banco; o evento novo abre com a data vazia; e, sem resposta na leitura do fim gravado, o aviso
  é o da falta de confirmação, embora nada tenha sido gravado.

## guardiao-visual

- **Comparado (31/12/2026):** 3 telas com par no protótipo, em 390 e 1280 · 18 folhas em `prints/`, nesta pasta, com o e-mail fictício do menu coberto.
- **Diferenças:** 34 — 17 já decididas · 15 iguais às das telas de notícias aprovadas · 2 novas · 0 defeito.
- **As novas:** a data do arquivado por extenso (Q13) e a data vazia no evento novo (Q14).
- **As decididas** estão na linha nova da §7 da `REFERENCIA-VISUAL.md`. As iguais às das notícias: "(opcional)", bordas e rótulos, canto e altura da descrição, margens de 1 a 4 px, itens do
  menu a cada 50 px, coluna do título mais estreita e, em 390, a etiqueta e o ícone à esquerda no cartão.
- **Por pixel contra as notícias:** 7 recortes, 0 diferentes.
- **A troca dos cartões na notícia (31/12/2026),** 34 prints, 17 telas em 390 e 1024: a única mudança que se vê é a troca de lugar de "Imagem" e "Salvar". 0 pixels diferentes até o fim dos campos;
  o vão entre os cartões, 35 px antes e depois. Sobra arredondamento de até 1 px na posição, que se nota em pixels e não a olho. Em 1280, os 16 prints do conteúdo são idênticos.
- **Não comparado:** 1024, o menu aberto em 390, foco e mouse por cima; data e hora num navegador em português e no Safari. Nos prints, elas saem em inglês, porque é o idioma do navegador da
  prova.

## qa-acessibilidade

- **Cobertura:** as telas de eventos em 126 estados no Chromium e 63 no WebKit, nas nove janelas; as de notícias, pelos testes que já existiam e pela comparação de imagens.
- **Medições dos eventos:** axe 0 · rolagem horizontal 0 · alvos 1.145 no Chromium e 622 no WebKit, 0 abaixo de 44 px · campos 657 e 378 · focos 299 e 244, 0 sem foco visível (57 dos 244 são links
  focados sem o Tab, no WebKit) · dicas dos ícones 27, 0 cobertas. O foco foi medido em 390 e 1280; em todas as janelas, só no evento novo vazio.
- **"Salvar" do evento em 1280 por 720:** inteiro nos 5 estados que a spec pede. Com erro só no link, o último campo, a tela rola 505 px e "Salvar" sai da vista: fora da spec, só registrado.
- **Defeito em `src/` (1):** "Tirar a foto" marcada some, sem JavaScript, quando se salva com o banco fora. Voltou ao `dev-frontend` (ver abaixo).

### 4.1 e as medidas da 4.2 (31/12/2026)

| Parte da suíte do painel | Código | Casos | Tempo | Base na máquina | Estimativa do D11 (CI) |
| --- | --- | --- | --- | --- | --- |
| juntos | **1** | 307 de 309 | 5,3 min | 5,9 | 5,9 a 6,1 |
| em série | 0 | 36 de 36 | 3,1 min | 4,6 | 4,1 a 4,2 |

- **As duas falhas de "juntos":** o defeito acima; e `noticias.painel.ts`, por causa de um teste novo que abria a inicial do site e deixava guardada a lista sem a testemunha, corrigido no teste.
- **Outros:** `npm test` 0 (5.982); `painel-desligado` 0 (12).
- **Os casos lentos da base, sozinhos,** todos verdes: "documento" 5,3 s; "com JavaScript" 9,3 s; "foto mandada sem a tela" 14,7 s; "mais de cem notícias" 10,0 s. Que os tempos esgotados
  da base eram carga da máquina continua sem prova.
- **Q10 completa, as quatro ações, 429 e 401:** 88 pedidos a páginas, 4 a portas e 480 a ações, com 440 renovações recusadas e 0 falhas. Renovação recusada: 32 chamadas, 32 à entrada, 0 formulários.
- **Pedidos diretos aos eventos:** 24 recusados, 22 com campo a mais e 47 fora da forma; nenhum gravou.
- **"Não usar esta foto", em navegador:** 3 desistências, 0 arquivos que ficaram, a foto guardada intacta. Enviou 2.184 e 2.809 bytes; com a foto, 727.705. No WebKit, os bytes não foram medidos.
- **A ordem nova das notícias,** no Chromium e no WebKit: em 390 e 1024, campos, foto e "Salvar"; em 1025 e 1280, "Salvar" em cima. "Salvar" inteiro em 1280 por 720; com erro só na foto, o foco
  vai a ela em 390 e 1280. A ordem do Tab no computador não pareceu confusa.
- **Vermelhos vistos, antes da ordem nova:** a página pública no endereço do painel; o `Origin` retirado; a condição de arquivado retirada; o cookie apagado ao salvar; o campo a mais aceito; o fim
  apagado calado; o texto perdido (2); o 400 devolvendo o formulário (16); as contas fora levando à entrada (24); o 401 como recusa (36, com as duas ações dos eventos).
- **Vermelhos vistos, depois dela:** "Salvar" antes da foto em 390 e a foto antes de "Salvar" em 1280, nos dois navegadores; "Salvar" empurrado para baixo; "Não usar" sem esvaziar o campo (3); o
  rascunho publicado aparecendo em `/eventos` e na agenda.
- **Imagens, a base contra o código com a ordem nova (351):** públicas, 15 com 0 pixels; em 1280, no conteúdo, só as cinco telas do D8; no menu, 47 de 47 com 314 pixels, na linha nova. Em 390 e
  1024, mudam os formulários e a arquivada com foto.
- **Não medido:** serviços fora, evento publicado e pedidos diretos dos eventos no WebKit; leitor de tela e aparelho reais; o projeto de teste remoto e o CI.

**Valores esperados que mudaram:**

| Teste | De | Para | Origem |
| --- | --- | --- | --- |
| `dois-enderecos` | `/eventos` no painel, 404 | `307 /entrar` | D10 |
| `telas`, `telas-das-noticias` | menu com 2 itens; 3 telas, 4 cores | 3 itens; 4 telas, 6 cores | D10, o menu |
| `caminho-inteiro` | 21 links | 23 | D10, o menu |
| `pedidos-das-noticias`; `painel-desligado` | 6 ações que gravam; 10 ações | 8; 12 | D10, contagens que crescem |
| `foto-no-formulario`; `salvar-e-o-controle-da-foto` | "Tirar a foto" em notícia nova, 4 paradas; 7 conferidos | "Não usar esta foto", 5; 8 | D10, D8 |
| `salvar-e-o-controle-da-foto`, `foto-no-formulario`, `navegadores` e `noticias.painel.ts` | "Salvar" e depois a foto | a foto e depois "Salvar" | Gabriel, 31/12/2026 03:01 |

O último arquivo não estava na lista do gestor.

### 1.2, a base (31/12/2026, 00:06 a 00:50, código do `b6c9734`)

| Comando | Código | Contadores | Tempo |
| --- | --- | --- | --- |
| `npm run verificar` | 0 | | 143 s |
| `npm test` | 0 | 5.597, em 139 arquivos | 91 s |
| `npm run build` | 0 | | 21 s |
| `npm run test:banco:local` | 0 | 836; lista nominal 478, 0 sobram, 0 faltam | 126 s |
| `npm run test:painel:local`, duas vezes | **1** | 250 passaram, 1 falhou, 32 não rodaram | 6,1 e 5,6 min |
| só os juntos | **1** | 250 passaram, 1 falhou | 5,9 min |
| só os em série | 0 | 32 | 4,6 min |

- **Não há execução verde do painel inteiro nesta base.** As três falhas são o limite de 30 s: `dois-enderecos.painel.ts:147` ("documento"), duas vezes, e
  `a-servico-fora.painel.ts:169` ("com JavaScript"), uma. Nenhuma conferência reprovou, e cada um dos 283 casos passou ao menos uma vez. Causa provável, não provada:
  um jogo aberto na máquina. Os tempos valem com essa carga e se repetem com ela livre.
- **Unidade, 27 a mais que os 5.570 do CI:** casos do `git-de-escrita.test.mjs` que só existem no Windows (28 a mais, 1 a menos). Lido no código.
- **Prints:** 57 telas e estados, 351 arquivos, em 390, 1024 e 1280, em `C:\Projetos\liacup-ponte\base-painel-de-eventos\`, com o roteiro, o comparador e os nomes dos casos.
- **RP-12, o comparador:** duas rodadas do mesmo código, 351 iguais e 0 pixels, código 0; com um pixel plantado, 1 diferente, código 1; sem prints, código 2.
- **Não rodado:** a suíte do site; a referência é a do CI (984 e 28 pulados).

### Q10, o teste da renovação (31/12/2026)

- **As seis condições, cumpridas para as duas ações das notícias.** A lista das ações nomeadas mora em `tests/acoes-sem-conta.mjs`, lida pela barreira e por este teste.
- **429 e 401:** 292 pedidos a ações, 100 levados à entrada pela guarda, 8 com o formulário devolvido, 172 em tela que não conhece a ação e 12 das que não pedem conta; 0
  falhas. **Recusada (400), banida e sem papel:** 16 chamadas, 16 à entrada, 0 formulários.
- **Vermelhos vistos:** a quinta ação (8 falhas), a sessão gravada na resposta (20), o 400 devolvendo o formulário, as de salvar indo à entrada (12), o texto que não
  veio no pedido (2) e o quinto nome só na lista (5 na barreira). Todos esses param no 429.
- **O 401, visto vermelho depois:** com ele posto entre as recusas, 20 falhas, todas do 401 (4 na porta da foto e 16 nas duas ações de salvar). Sem o defeito, 0.
- **Falta:** as duas ações dos eventos, quando as telas existirem (4.1).

### Q11 e Q12, o que mudou (31/12/2026)

- **Q11, `vitest.config.mts`:** os testes de banco, de políticas e de ponta a ponta ficam fora do `npm test` pelo tipo, em qualquer pasta, e `out/` inteira também. Com 7 arquivos
  vazios plantados: `exclude` antigo, 5.914 casos listados, os 7 entre eles; novo, 5.907 e nenhum plantado. Sem plantar, as duas listas são iguais, nome por nome.
  **Limite:** uma cópia de `src/` dentro do projeto e fora de `out/` ainda teria os testes de unidade listados.
- **Q12, `portas-da-foto.test.ts`:** o relógio falso começa em milissegundo inteiro. Na mesma hora fixa, antes: código 1, 1 de 7 vermelho; depois: código 0, 7 de 7. Nenhum
  valor esperado mudou.

## revisor

### 1ª passagem (31/12/2026), só leitura

- **Veredito:** aprovado, com 6 notas e nada a corrigir antes do Portão 2.
- **Conferiu:** o diff inteiro (91 alterados e 14 apagados) e os arquivos novos · 7 specs, 21 requisitos · os vermelhos de cada tarefa · a regra D: nenhum valor esperado mudou fora do quadro do D10.
- **Notas, todas atendidas:** (1) os três eventos fixos da suíte, em `tests/painel/apoio.ts`, podiam dar falso vermelho depois de uma execução interrompida: não podem, porque a suíte local refaz o banco
  antes de cada execução (`scripts/banco-local/funcoes.mjs`), e agora o comentário diz isso; (2) `EventoArquivado.tsx` não dizia que há um
  fim que a tela não consegue mostrar; (3) um comentário fora do lugar em `a-servico-fora.painel.ts`; (4) um comentário de `CartaoDeSalvar.tsx` que mandava às notícias; (5) a linha 154 do PLANO, com
  heranças que passaram à `publicar-eventos`; (6) os marcadores do modelo neste relatório.
- **Não conseguiu conferir:** execução, aparência e banco. Não leu `telas-dos-eventos.painel.ts`, `caminho-dos-eventos.painel.ts` nem a constitution inteira. Pediu `migracoes-de-acesso.test.mjs`: código 0,
  53 casos.

### 2ª passagem (31/12/2026), contexto limpo, depois das correções

- **Veredito:** aprovado, com 3 notas e nada a corrigir antes do Portão 2.
- **Conferiu:** as 7.860 linhas do diff e os arquivos novos · as 7 specs · as mudanças de lugar, comparadas uma a uma · a regra D e os vermelhos.
- **Notas:**
  1. `voltar-a-0024.sql`, linhas 8 e 9: o comentário diz que a lista não abre sem as três colunas. Ela abre; o que falha é abrir a edição, criar e salvar. A ordem mandada continua certa.
  2. `eventos/acoes.ts`, linhas 103 a 106: com o evento mudado por outra pessoa e um campo errado, a frase do fim gravado some, e a caixa fica sem o motivo. Nada se grava nem se perde; no envio
     seguinte, a frase volta.
  3. "Um evento que já passou": o código cumpre, e nenhum teste edita um evento passado e confere que ele fica em "Anteriores".
- **Não conseguiu conferir:** execução, aparência e banco. Uma busca de texto dele devolveu, sem querer, um trecho da linha da 1ª passagem sobre o que ela não conferiu; não usado no veredito.

As três notas foram corrigidas na terceira rodada, pela Q17 (a) (05:08), mais abaixo.

### 3ª passagem (31/12/2026), contexto limpo, autorizada na Q17

- **Veredito:** aprovado, sem correção pedida, com 4 notas baixas.
- **Conferiu:** os 215 caminhos mudados · 7 specs, 126 cenários · as specs em `openspec/specs/`, iguais às da change, e o Purpose · as mudanças de lugar · que `porId` não afrouxa · a soma da §7, 471.
- **Notas:** (1) `renovacao-que-falha.ts:275`, um comentário acima da linha errada; (2) o caminho antigo dos prints neste relatório, já trocado; (3) `textos-do-painel.ts`, "as outras" num texto comum, que
  os eventos precisam trocar por "os outros"; (4) `README.md:1388`, "ou você mesma", anterior a esta change. A 1, a 3 e a 4 vão para a `publicar-eventos`, escritas no PLANO.
- **Não conseguiu conferir:** execução, aparência e banco. Não abriu os prints.

## guardiao-appsec

O guardião não escreve: o líder técnico registra o relatório em uma tela por passagem, com a lista
de achados inteira; a saída de comando e o aceite do Gabriel vão literais.

### 1ª passagem (31/12/2026), checklist inteiro

- **Veredito:** APROVADO COM RESSALVAS · bloqueante 0 · alta 0 · média 0 · baixa 2 · informativa 1.
- **Um a um:** AS-02, AS-03, AS-04, AS-05, AS-06 e AS-11 sem achado; AS-16 com A1 e A2. AS-01, AS-07, AS-09, AS-10, AS-12 e AS-14 sem achado. AS-08, nenhuma dependência nova. AS-13 e AS-17 não se
  aplicam. AS-15, a prévia não verificada: só existe no PR do grupo.
- **Achados:**
  - **A1 · AS-16 · baixa · confirmado** · `docs/DADOS-PESSOAIS.md` §1.7 e §2: o nome de quem fala num evento não tinha finalidade, base legal nem prazo. **Critério:** as três linhas na §2, como proposta
    sem revisão jurídica, antes do PR do grupo. **Escritas,** à espera do Gabriel.
  - **A2 · AS-16 · baixa · confirmado, já declarado e não aceito** · `BuscaDoPainel.tsx:46` e `SEGURANCA.md` §6: o texto da busca dos eventos vai no endereço. **Critério:** antes do PR do grupo, o aceite
    literal do Gabriel que nomeie a busca dos eventos, ou ela sai (Q9).
  - **A3 · AS-01 · informativa · confirmado** · `SEGURANCA.md` §7: os 18 prints esperam o aval do Gabriel (RP-14). **Critério:** o aval registrado antes do merge.
- **Pedidos de comando:** P1 e P2 (AS-01, `sb_secret_` e `eyJ` neste relatório): saída vazia, código 1 · P3 (`npm audit --audit-level=high`) e P4 (`npm audit --omit=dev`): "found 0 vulnerabilities", código 0.
- **Riscos aceitos pelo Gabriel:** nenhum.
- **Não verificado por ele:** o incidente de 31/12 e as decisões literais, que estão neste relatório, que ele não abre.

### 2ª passagem (31/12/2026), checklist inteiro, contexto limpo, depois das correções

- **Veredito:** APROVADO COM RESSALVAS · bloqueante 0 · alta 0 · média 0 · baixa 1 · informativa 1.
- **Um a um:** AS-02, AS-03, AS-04, AS-05, AS-06 e AS-11 sem achado; AS-16 com A1. AS-07, AS-08, AS-09, AS-10, AS-12, AS-14 e AS-17 sem achado; AS-13 não se aplica; AS-15, a prévia não verificada.
- **Achados:**
  - **A1 · AS-16 · baixa · confirmado, já declarado e não aceito** · `BuscaDoPainel.tsx:46-50`, na lista de eventos; `SEGURANCA.md:1630-1631`. Alguém busca o nome de quem vai falar, e ele fica no
    histórico do aparelho e, por pouco tempo, nos registros da Vercel e do Supabase. Não é explorável hoje: o painel não está no ar. **Critério,** antes do PR do grupo, um dos três: o aceite escrito do
    Gabriel que nomeie a busca dos eventos, com prazo e linha na §6; a busca fora do diff; ou o texto fora do endereço, provado por teste.
  - **A2 · AS-01 · informativa · confirmado** · `SEGURANCA.md:1739`: o total dizia 453 arquivos, e a soma da tabela dá 471, com os 18 prints desta change. **Critério:** o total igual à soma, e os 18
    citados na enumeração. **Corrigido pelo líder técnico no archive,** no mesmo passo em que o caminho dos prints muda. A 3ª passagem conferiu a conta.
- **Pedidos de comando,** neste relatório: P1 (`sb_secret_`), P2 (o começo de um token JWT) e P3 (`_vercel_share=`), com a saída vazia e código 1 nos três.
- **Riscos aceitos pelo Gabriel:** nenhum.

### 3ª passagem (31/12/2026), checklist inteiro, contexto limpo, autorizada na Q17

- **Veredito:** APROVADO COM RESSALVAS · bloqueante 0 · alta 0 · média 0 · baixa 1 · informativa 1.
- **Um a um:** AS-02, AS-03, AS-04, AS-05, AS-06 e AS-11 sem achado; AS-16 com A1. AS-07, AS-08, AS-09, AS-12, AS-14 e AS-17 sem achado; AS-10 com A2; AS-13 não se aplica; AS-15, a prévia não
  verificada. Nenhum teste de recusa ficou mais fraco, nos que ele leu.
- **Achados:**
  - **A1 · AS-16 · baixa · confirmado, já declarado e não aceito** · `BuscaDoPainel.tsx:46-50` e `eventos/page.tsx:31-35`; `SEGURANCA.md:541` e `:1630-1631`. O nome de quem vai falar, buscado, fica no
    histórico do navegador e no registro da hospedagem. Nenhuma exposição hoje. **Critério,** antes do PR do grupo: o aceite escrito do Gabriel para os eventos, com prazo e linha na §6; ou nenhum texto
    digitado no endereço, com teste e os documentos atualizados.
  - **A2 · AS-10 · informativa · confirmado** · `0023_foto_das_noticias.sql:8` e `:50`: o comentário de `noticias.imagem_url` diz que ela sai na `painel-de-eventos`, e a saída passou para a
    `publicar-eventos` (Q6 (a)). **Critério:** a coluna sai com a `0025`, e o comentário some com ela; se a `0025` for adiada para outro grupo, uma migração nova corrige o comentário.
- **Pedidos de comando,** nos dois `relatorio.md` do diff: P1 e P3 a P6, saída vazia, código 1. **P2** (o começo de um token JWT, neste relatório): contagem 1, código 0. Era o próprio padrão da busca,
  escrito aqui pelo líder técnico ao registrar a 2ª passagem, e não um valor. Tirado do texto, a P2 foi rodada de novo: saída vazia, código 1.
- **Riscos aceitos pelo Gabriel:** nenhum.
- **Não verificado por ele:** 14 dos 18 prints, parte dos testes de tela e de medida, e a execução das suítes.

## Líder técnico — conferência de escopo

Escopo de escrita é instrução, não trava: depois de cada passagem, o `git status` só pode mostrar
arquivos do escopo daquele agente. Escopos esperados — `especificador` `openspec/` ·
`dev-frontend` `src/` · `dev-dados` `src/` e `supabase/` · `guardiao-visual` prints da change ·
`qa-acessibilidade` `tests/` · `revisor` nenhum · `guardiao-appsec` nenhum.

- **Arquivos fora do escopo, por agente:** nenhum. O `dev-dados` escreveu também em `scripts/verificar-rls/`, `tests/banco/`, `tests/politicas/` e `tests/barreiras/`, como o D12 prevê, e o
  `qa-acessibilidade`, no `vitest.config.mts` e em `tests/banco/portas-da-foto.test.ts`, pela Q11 e pela Q12.

## Portão 1, as Qn, literais (31/12/2026)

**Q1. A divisão.**

- (a) As três changes do quadro acima · custo: mais um Portão 1.
- (b) Tudo numa change só · custo: passa de 15 tarefas.
- Recomendo (a). São três, e o edital cabe no grupo. Se esta estourar, "Não usar esta foto" e a ordem da arquivada (3.2) passam para a segunda.

**Q2. O tipo do evento.**

- (a) Texto livre, opcional, até 60 caracteres, com exemplos na ajuda. Tipo novo: a pessoa escreve, e pronto · custo: o mesmo tipo pode sair escrito de dois
  jeitos, como "Roda de conversa" e "Rodas de conversa".
- (b) Lista fechada · custo: cada tipo novo pede uma change, e também uma migração se a lista estiver no banco. A liga precisaria dizer os tipos agora.
- Recomendo (a), porque é o que o protótipo mostra, e a diretoria não depende de ninguém.

**Q3. Evento que já passou.**

- (a) Dá para editar tudo e, na change seguinte, para publicar. A confirmação diz que ele vai para "Anteriores" · custo: um erro no ano publica direto no
  passado, e só essa frase avisa.
- (b) Só leitura depois da data · custo: não se corrige um erro nem se registra o que a liga já fez.
- Recomendo (a), porque "Anteriores" é o registro da liga.

**Q4. Evento que passa da meia-noite ou dura mais de um dia.**

- (a) Não entra agora. O formulário pede só a hora do fim, no mesmo dia, e recusa com uma frase que diz o que fazer. Uma jornada vira um evento por dia · custo:
  a jornada aparece repetida na agenda.
- (b) Entra agora · custo: muda o quadro da data, a separação por dia, a inicial e o formulário; passa de 15 tarefas.
- Recomendo (a). O banco já guarda o fim com data e hora, e mudar depois não pede outra coluna.

**Q5. Hora de fim sem hora de início.**

- (a) Recusada, com a frase no campo do início · custo: não se registra "até as 21h".
- (b) Aceita · custo: o início seria gravado às 00h00, que quer dizer "sem hora", e o site teria de adivinhar.
- Recomendo (a).

**Q6. Quando apagar `noticias.imagem_url`.**

- (a) Na `publicar-eventos`, pela `0025`, no mesmo passo do Gabriel. Ela se recusa a apagar se houver algum valor · custo: o caminho de volta recria a
  coluna, mas não os valores.
- (b) Depois do merge · custo: mais um passo do Gabriel em produção, fora do grupo.
- Recomendo (a). O código do `b6c9734` já não lê a coluna. Antes, a prova: as leituras públicas dele funcionando num banco local sem ela.

**Q7. O tempo dos testes do painel.** Estimativa, e não medida (a conta está no design, D11):

| Parte | Hoje | Depois desta change |
| --- | --- | --- |
| Os que rodam juntos | 4,7 min | perto de 6,1 |
| Os em série | 3,7 min | perto de 4,2 |

- (a) Seguir, e parar e levar ao gestor se uma parte passar de 8 min no CI ou de 8,5 na máquina · custo: pode haver uma parada no meio.
- (b) Dividir em mais partes agora · custo: mexe no CI, e pede a palavra escrita do Gabriel.
- Recomendo (a). A `publicar-eventos` também soma, e refaz a conta com o número medido aqui.

**Q8. O salvar com o serviço de contas fora, sem JavaScript.** Achado na leitura do código, não medido: depois do envio sem JavaScript, o servidor monta a
página de novo, e a conferência da própria página leva à entrada, que encerra a sessão. Mudar só as ações, como foi pedido, não salva o texto ali.

- (a) A saída nova vale só nas quatro ações de salvar. Com JavaScript, o texto e a sessão ficam. Sem ele, continua como hoje, escrito na §3 do `SEGURANCA.md` ·
  custo: quem usa sem JavaScript ainda perde o texto nesse caso.
- (b) Também nas quatro páginas de formulário · custo: páginas que abrem sem confirmar quem pede, mais exceções na barreira e mais testes; não cabe nas 15.
- Recomendo (a). **Ela atende ao briefing só em parte.**

**Q9. O texto da busca no endereço, também nos eventos.** O Gabriel aceitou esse risco em 30/12/2026, até a `aceite-da-r3`, falando da busca das notícias.

- (a) A busca dos eventos funciona igual, e o gestor confirma com ele, no fim do grupo, que o aceite vale para as duas · custo: uma pergunta a mais.
- (b) Os eventos sem busca até a `aceite-da-r3` · custo: as duas seções deixam de ser iguais.
- Recomendo (a). O painel está desligado, e nada chega a produção antes da resposta. Se ele não confirmar, a busca sai antes do PR.

## Portão 1, a aprovação do gestor, literal (31/12/2026 00:03)

> # Portão 1: aprovado, com três ajustes
>
> Li a proposta, o design e as tarefas. Estão claros, e a Q8 veio dita com franqueza. **Pode implementar**, com os ajustes da seção 2 no texto antes do código.
>
> # 1. As respostas
>
> - **Q1: (a).** Três changes, com o edital fechando. Se estourar, a 3.2 passa para a `publicar-eventos`.
> - **Q2: (a).** Tipo em texto livre, até 60.
> - **Q3: (a).** Evento passado se edita e, na change seguinte, se publica, com a frase de que vai para "Anteriores".
> - **Q4: (a).** Um evento por dia. Escreva no PLANO, na lista do que pode voltar: a liga tem jornada, e se ela durar mais de um dia vai aparecer repetida. Eu aviso o Gabriel no fim do grupo.
> - **Q5: (a).** Fim sem início, recusado.
> - **Q6: (a).** Na `publicar-eventos`, pela `0025`, que se recusa a apagar se houver valor. Antes, as duas provas que você propôs: o código do `b6c9734`, que é o que está no ar, funcionando num banco local sem a coluna; e, no roteiro do Gabriel, a contagem de valores em produção.
> - **Q7: (a).** Seguir, e parar se uma parte passar de 8 min no CI ou de 8,5 na máquina. Sem cortar caso, subir teto nem aumentar processos.
> - **Q8: (a).** Só nas quatro ações de salvar. Não abro página sem conferir a conta. Vale a sua primeira prova da 2.3: se a página for montada de novo com JavaScript, pare e traga.
> - **Q9: (a).** A mesma busca, e eu pergunto ao Gabriel no fim do grupo. O aceite é dele: até lá, a §6 diz "à espera", e não "aceito".
>
> **As duas escolhas, confirmadas:** observação até 120 caracteres; link de inscrição por último.
>
> # 2. Os três ajustes
>
> 1. **A ajuda da descrição.** Evento de liga anuncia quem vai falar, e "Não escreva nome" mandaria a diretoria fazer o que ela não vai cumprir. Troque por: "Pode ter o nome de quem vai falar no evento. Nunca telefone nem dado de paciente." Na observação: "Uma linha curta, como Aberto ao público." No local, sem aviso. No `DADOS-PESSOAIS.md`, o nome de quem fala entra como dado que vai ao site, com a autorização da pessoa pedida pela liga, e com o jeito de tirar. Os textos são provisórios e vão ao Gabriel no fim. Os exemplos continuam sem nome nenhum, nem inventado.
> 2. **O evento com fim em outro dia, gravado por fora do painel.** O banco aceita, e o formulário só tem a hora. Salvar não pode mudar esse fim calado. Diga no D4 o que a tela faz (minha preferência: avisar e não deixar salvar enquanto o fim não for corrigido ou apagado) e ponha um caso de teste. Vale igual para o fim sem início.
> 3. **O aviso de "este evento está no site".** Nesta change, ninguém provou ainda que o site muda depois de salvar um evento. A frase só pode dizer "em alguns minutos" se for verdade para um evento já publicado por fora. Confira, ou escreva outra frase até a `publicar-eventos`.
>
> Nenhum dos três pede nova rodada comigo. Ajuste a proposta, o design e a spec, rode a validação e siga.

## Q10, literal (31/12/2026)

**Q10. O teste `renovacao-que-falha.ts` pode aceitar o formulário nas ações de salvar?**

Ele simula o token vencido com a renovação respondendo 429 ou 401, e exige que **toda** ação do painel leve à entrada. Pela sua Q8 (a), criar e salvar agora devolvem o formulário quando o serviço de contas não responde. O portal já trata o 429 e o 401 da renovação como "não respondeu", desde a `imagem-das-noticias`. Eu devia ter posto essa linha no D10, e não pus.

- (a) Só para as ações de salvar nomeadas na barreira, e só com JavaScript, o teste aceita o formulário com o aviso novo. Continua a exigir ali: nenhum conteúdo na resposta, nenhuma sessão gravada, o cookie intocado e nada gravado no banco. As outras ações, as páginas e as portas, sem JavaScript também, ficam como hoje. A linha entra no D10 · custo: um valor esperado a mais que muda, num teste de segurança.
- (b) Com o token vencido, salvar continua levando à entrada, e só o token ainda válido devolve o formulário · custo: quem escreve por muito tempo, que é quem mais tem o token vencido, perde o texto justo nesse caso; e a guarda passa a distinguir dois tipos de "não respondeu".
- Recomendo (a), porque é o que a spec aprovada já pede, e o teste continua provando que nada vaza nem se grava.

### A decisão do gestor, literal (31/12/2026 01:30)

> # Q10: (a)
>
> Li a guarda, a sessão, o diff das duas ações e o teste inteiro. A (a) é o que a Q8 já queria, e a (b) tiraria o texto justamente de quem escreveu por mais tempo. O 429 e o 401 da renovação querem dizer "não deu para conferir", e não "esta pessoa não pode": quem o serviço recusa responde com 400, 403, 404 ou 422, e continua indo à entrada.
>
> **Você fez certo em não editar o teste e trazer.**
>
> **Condições, porque é um teste de segurança:**
>
> 1. **A lista das ações que podem devolver o formulário é a da barreira,** com os quatro nomes. O teste não aceita o formulário em outra ação, em página nem em porta.
> 2. **O caso novo é exato, e não um "ou".** Para essas ações, com JavaScript e na tela que as conhece, o esperado passa a ser só o formulário com o aviso `sem-conta`. Ir à entrada ali vira falha. Sem JavaScript, o esperado continua a ser só a entrada.
> 3. **Tudo o que ele cobra hoje continua:** nenhum conteúdo do banco na resposta, nenhuma sessão gravada e nada gravado. A mais: nenhum `set-cookie` nessa resposta. O texto que volta é só o que veio no próprio pedido.
> 4. **Os contadores separam** o que a guarda levou à entrada do que ela devolveu. A soma de cada ação continua exigida, para o caso não passar sem rodar.
> 5. **A prova do outro lado:** na mesma ação de salvar, uma renovação **recusada** (400) e uma conta banida ou sem papel levam à entrada, sem formulário, com e sem JavaScript. Se já existe esse caso, aponte qual; se não, crie.
> 6. **RP-12:** visto vermelho com uma quinta ação devolvendo o formulário, com a sessão gravada na resposta, e com o 400 devolvendo o formulário.
>
> A linha entra no D10, com teste, de, para e spec. O 401 roda também, e não só o 429.
>
> # Os testes lentos na máquina
>
> - **Não mexa em limite nenhum,** como você já fez. Repita os que falharam sozinhos, com a máquina livre e sem outro trabalho seu ao mesmo tempo.
> - Se passarem, registre "carga da máquina, não provado". Se um deles falhar de novo sozinho, é achado, e vem a mim.
> - Quem confirma a suíte inteira é a rodada da 6.1 e, no fim do grupo, o CI. A 6.1 não fecha com caso vermelho.
>
> Os números da `0024` estão bons. Siga.

## Incidente: testes de banco no projeto de teste hospedado (31/12/2026)

- **Quando:** entre 01:55 e 01:58, hora de Brasília. **Produção não foi tocada:** `tests/politicas/ambiente.ts` recusa o endereço dela.
- **Causa:** o `qa-acessibilidade` deixou uma cópia dos testes em `out/prova/`, e o `dev-frontend` rodou `npm test`. O `vitest.config.mts` só excluía os testes de banco
  da raiz, e os da cópia rodaram com o endereço que o `.env` dá: o do projeto de teste.
- **O que se gravou:** contas, notícias, fotos e registros do limite de tentativas, todos fictícios, que a suíte cria e apaga.
- **O que sobrou, lido às 02:02:** uma conta fictícia, criada à 01:56. Nas tabelas com data de criação, nenhuma linha nova; nenhuma foto. Registros do limite de
  tentativas: 135, dos quais não se sabe quantos são desta vez; a limpeza de 24 horas cuida.
- **O que não se sabe:** quantas linhas e contas existiram durante a execução, e se a foto a menos que o teste contou era de teste.
- **A conta fictícia, apagada** com a autorização do gestor (Q11 (a)), depois de conferidas as três condições: domínio fictício, criada entre 01:55 e 01:58 e 0 linhas
  ligadas a ela, em 10 colunas de autoria. Contas antes, 2; depois, 1.
- **A outra conta não é nossa** e não foi tocada. O cadastro público do projeto de teste está desligado, e a entrada anônima também. Ela tem o papel da diretoria e já
  entrou.
- **De quem é a outra conta:** do Gabriel. Resposta dele na conversa, literal, 31/12/2026 02:21: "fui eu que criei pra poder acessar local o site". Ela fica como está.
- **Desde então:** cópia de teste não mora dentro da pasta do projeto, e o `exclude` passa a ser por tipo de teste.

## Q11 e Q12, literais (31/12/2026)

**Q11. Fecho a porta por onde isso passou, e apago a conta que sobrou?**

- (a) `out/**` entra no `exclude` do `vitest.config.mts`, nesta change, e eu apago só a conta fictícia da 01:56 · custo: um arquivo fora da lista do D10. `out/` é ignorada pelo repositório, e nenhum teste nosso mora lá: nenhum caso deixa de rodar.
- (b) Só a regra escrita para os agentes, e a conta fica · custo: a mesma falha pode voltar.
- Recomendo (a). Enquanto isso, os agentes já rodam com `--exclude "out/**"` e não copiam testes para dentro da pasta do projeto.

**Q12. Um teste que já existia falha às vezes.** "tirada do ar, deixa de abrir no site em até 60 segundos", em `tests/banco/portas-da-foto.test.ts`. O relógio falso soma frações, e a conta de 1 segundo às vezes dá outro número. O agente simulou e estimou cerca de 20% das vezes, conforme a hora do relógio; eu não repeti essa conta.

- (a) Arredondar o relógio do teste, nesta change, sem mudar valor esperado nem tempo · custo: mais um arquivo fora da lista.
- (b) Deixar, e repetir quando falhar · custo: o CI do grupo pode ficar vermelho por isso.
- Recomendo (a).

### A decisão do gestor, literal (31/12/2026 02:10)

> # 2. Q11: (a), com um ajuste
>
> - **O `exclude` protege por tipo de teste, e não por pasta.** `out/**` só fecha a porta de hoje: uma cópia em outro lugar passaria de novo. Use `**/tests/politicas/**`, `**/tests/banco/**` e `**/tests/e2e/**`, em qualquer profundidade, e `out/**` também. Os `include` das outras configurações não mudam.
> - **RP-12:** com uma cópia plantada em `out/` e outra fora dela, `npm test` não pode listar nenhuma. **Prove só listando** (`npx vitest list`), sem rodar. Tire as cópias no fim.
> - **Prove também que nada deixou de rodar:** o número de casos do `npm test` igual, antes e depois.
> - A regra escrita para os agentes fica: cópia de teste não mora dentro do projeto.
>
> **Apagar a conta fictícia da 01:56: pode.** Só ela, e só se as três coisas baterem: no domínio fictício dos testes, criada entre 01:55 e 01:58 de 31/12, e sem conteúdo nenhum ligado a ela. Se uma não bater, não apague. Conte antes e depois. Os registros do limite de tentativas ficam: a limpeza de 24 horas cuida.
>
> # 3. A conta que não é nossa
>
> **Ninguém apaga, altera nem abre.** O e-mail dela não vai para a ponte, o relatório nem a conversa. O coordenador pergunta à thread das notícias e ao Gabriel. Ela já aparecia na contagem dele das 23:13 (`contas: 1`).
>
> Preciso de três respostas, só com leitura e pelos meios que o projeto já tem, sem passar chave ao terminal:
>
> 1. O cadastro aberto ao público está desligado no projeto de teste hospedado? No `config.toml` está, mas ele só vale para o banco local.
> 2. Essa conta tem o papel da diretoria? Só sim ou não.
> 3. Ela já entrou alguma vez? Só sim ou não.
>
> Se não houver meio permitido de ler alguma, escreva "não lida", e ela vira pergunta ao Gabriel. **Se o cadastro estiver aberto, me avise na hora.**
>
> # 4. Q12: (a)
>
> Arredonde o relógio do teste. O valor esperado, o prazo de 60 segundos e os passos ficam iguais. **RP-12:** mostre a falha com uma hora fixa em que ela acontece, e o verde na mesma hora depois do ajuste. Os 20% ficam escritos como estimativa.
>
> As duas linhas entram no D10, como arquivos a mais, sem valor esperado mudado.
>
> # 5. A Q10
>
> As seis condições estão no caminho certo. Falta só o que você já disse: as duas ações dos eventos, e um defeito plantado que chegue ao 401. Rode o 401 primeiro, ou sozinho, para vê-lo vermelho.
>
> Os 351 prints das notícias sem um pixel de diferença são a prova que eu mais queria. Siga.

## Q13, Q14 e Q15, literais (31/12/2026)

**Q13. Como aparece a data no evento arquivado?** O evento mostra "21 de agosto de 2026". A notícia arquivada mostra "25 nov 2026". O protótipo não tem essa tela, e o design não dizia.

- (a) Fica por extenso · custo: as duas seções escrevem a data de um jeito diferente.
- (b) Igual à notícia · custo: uma mudança pequena na tela e no teste.
- Recomendo (a), porque é a tela de conferir, e por extenso não há dúvida sobre o dia.

**Q14. O evento novo abre com a data vazia?** Na notícia, ela vem com o dia de hoje. O design não dizia.

- (a) Vazia, como está e como no protótipo · custo: a pessoa sempre escolhe a data.
- (b) Com o dia de hoje · custo: quem esquecer de trocar grava o evento no dia errado, sem nenhum aviso.
- Recomendo (a), porque o evento quase sempre é em outro dia.

**Q15. Três textos que o design não trazia exatos.** O nome que o leitor de tela fala no ícone leva também a data e a hora ("Editar: Roda de conversa, 20 de setembro de 2027, 19h00"); "Escreva mais do título para achar **os outros**."; e o filtro de situação diz "Todas", como nas notícias.

- (a) Ficam os três · custo: nenhum na tela.
- (b) O ícone só com o título · custo: a liga repete títulos, e dois links ficariam com o mesmo nome.
- Recomendo (a).

### A decisão do gestor, literal (31/12/2026 02:42)

> Change: painel-de-eventos · Etapa: prints vistos, Q13 a Q15 decididas · Data: 2026-12-31 02:42
>
> (O Portão 1 das 00:03, a Q10 das 01:30 e as Q11 e Q12 das 02:10 continuam valendo. Cópia em `historico/`.)
>
> # 1. As telas
>
> Vi as folhas de 1280, e em 390 a lista, o evento novo e a foto das notícias. As outras de 390 eu não abri. **Pode seguir para a revisão do diff**, depois dos testes. O aval das telas e dos textos continua sendo do Gabriel, no fim do grupo.
>
> O que conferi e está certo: a ordem dos campos segue o protótipo, com o link por último; "Salvar" no alto, na direita; o erro ao lado de cada campo; o fim em outro dia aparece por escrito e não se apaga calado; e, na notícia, "Tirar a foto" só com foto guardada.
>
> # 2. As decisões
>
> - **Q13: (a)**, por extenso no evento arquivado. A notícia fica como está.
> - **Q14: (a)**, a data do evento novo vem vazia. Um dia errado gravado sem aviso é pior que um campo a mais para preencher.
> - **Q15: (a)**, os três textos ficam.
>
> As três entram no D9 ou no design, no lugar delas.
>
> # 3. O "!" no erro de duas linhas
>
> **Fica para a `publicar-eventos`**, no alto, junto da primeira linha. É componente comum: mexer agora pediria de novo a prova das telas de notícias. Escreva no `PLANO`, para não se perder.
>
> # 4. Para as folhas do Gabriel
>
> - **Data e hora em português.** Nas folhas que ele vai receber no fim do grupo, abra o navegador da prova em `pt-BR`. Se os campos continuarem em inglês, uma linha na folha diz que é do navegador da prova. Não refaça as de agora.
> - As folhas do fim do grupo saem do código final, com os ícones de publicar e arquivar já na lista.
>
> # 5. O que espero no Portão 2 local
>
> Além do que já está pedido:
>
> - a Q10 completa, com as quatro ações, e o 401 visto vermelho por um defeito plantado;
> - as notícias comparadas com a base de novo, já com "Eventos" no menu: fora as cinco telas do D8, a única diferença pode ser a linha nova do menu;
> - os quatro testes lentos repetidos sozinhos, com a máquina livre, e o tempo de cada um;
> - o Safari e as larguras que faltam.

## Pedido do Gabriel: a imagem antes de "Salvar", no celular (31/12/2026)

Literal, no chat do projeto, 31/12/2026 03:01, trazido pelo coordenador: "noticia no celular, a imagem tem que vir antes de da parte de salvar". Substitui, no celular, a ordem aprovada na
`imagem-das-noticias`; o computador fica como estava. Entrou na spec `painel-de-noticias`, no D8 e na §7 da `REFERENCIA-VISUAL.md`.

**Q16. A ordem do teclado no computador.** No celular, a ordem passa a ser campos, imagem e "Salvar". No computador, "Salvar" continua em cima, na direita.

- (a) A ordem do celular vale no código em toda largura, e no computador "Salvar" sobe só no desenho · custo: no computador, o Tab passa pela imagem antes de chegar a "Salvar", que está acima dela.
- (b) O código fica como estava, e no celular a imagem sobe só no desenho · custo: no celular, o leitor de tela lê "Salvar" antes da imagem, ao contrário do que se vê.
- Recomendo (a), porque preencher tudo e só depois salvar é a ordem natural, e o celular é o pedido.

### A decisão do gestor, literal (31/12/2026 03:04; "Q16: (a), confirmada pelo gestor.", por mensagem)

> Change: painel-de-eventos · Etapa: pedido do Gabriel, a imagem antes do "Salvar" no celular · Data: 2026-12-31 03:04
>
> (Tudo o que as versões das 00:03, 01:30, 02:10 e 02:42 decidiram continua valendo: Q1 a Q15 e o que espero no Portão 2 local. Cópia em `historico/`.)
>
> # 1. O pedido
>
> Do Gabriel, no chat do projeto, às 03:01, literal:
>
> > noticia no celular, a imagem tem que vir antes de da parte de salvar
>
> É decisão de produto dele, e entra **nesta change**, antes da revisão do diff. Transcreva no `relatorio.md`.
>
> # 2. Como fica
>
> - **No celular e em toda largura de uma coluna só:** os campos, o cartão da Imagem e, por último, o do "Salvar". Vale para a notícia nova e para a edição, nas três situações que usam o formulário.
> - **No computador, com duas colunas, nada muda:** "Salvar" em cima e a Imagem embaixo, como ele aprovou em 30/12.
> - **A notícia arquivada não muda:** ela não tem "Salvar". Os eventos também não, porque não têm foto.
>
> # 3. A ordem do teclado
>
> Hoje a ordem do HTML é a que se vê: campos, "Salvar", foto. Com o pedido, uma das duas larguras fica diferente do HTML. **Decido: o HTML passa a ser campos, foto, "Salvar"**, e o CSS sobe o "Salvar" no computador.
>
> - No celular, que é o que mais se usa, o que se vê, o teclado e o leitor de tela ficam iguais.
> - No computador, o Tab passa pela foto antes do "Salvar", que está acima dela. É a ordem de quem preenche: a foto faz parte do que se salva.
> - **Um "Salvar" só.** Nada de repetir o cartão e esconder um, nem de trocar a ordem com JavaScript ou `tabindex`.
>
> Se o `qa-acessibilidade` achar que a ordem no computador confunde, pare e me traga, com o caso.
>
> # 4. Os testes que mudam de valor
>
> São os que conferem a ordem: `tests/painel/salvar-e-o-controle-da-foto.ts`, os dois que o usam (`foto-no-formulario.painel.ts` e `navegadores.painel.ts`) e o "a ordem do HTML é a que se vê" do `FotoNoFormulario.test.tsx`. O valor muda porque o Gabriel mudou a decisão; escreva isso ao lado de cada um.
>
> - O "Salvar" inteiro na primeira tela em 1280 por 720 **continua cobrado**, igual.
> - Com erro só na foto, o foco vai à foto, nas duas larguras, igual a hoje.
> - **RP-12:** dois vermelhos. "Salvar" antes da foto em 390, e foto antes do "Salvar" em 1280.
> - Rode só esses e os de foco do formulário agora. A suíte inteira roda uma vez, no fim, como já ia rodar.
>
> Se uma spec diz "Salvar" antes da foto no celular, ela muda no delta desta change. O `docs/REFERENCIA-VISUAL.md` registra a diferença do protótipo, com a data e o pedido dele.
>
> # 5. A comparação das notícias
>
> As telas do formulário de notícia em uma coluna entram na lista do que pode mudar, só pela ordem dos dois cartões. Em 1280, 0 pixels fora do que o D8 já mudava e da linha nova do menu.
>
> Mande um print em 390, antes e depois, da notícia nova e da edição com foto. Eu olho junto do Portão 2 local, sem você parar por isso.

### Feito pelo `dev-frontend` (31/12/2026)

- No HTML, em toda largura: campos, imagem, "Salvar". Com duas colunas, "Salvar" sobe por `order` no CSS; até 1024 px, volta à ordem do HTML. Um cartão só, sem JavaScript nem `tabindex`.
- Três defeitos plantados em memória, vistos vermelhos: a ordem antiga no HTML (2 falhas), sem o `order` (1) e o `order` também com uma coluna (1). Os dois do CSS falham pelo teste que lê o arquivo.
- Foco com erro só nos campos, só na foto e nos dois: 3 casos novos, no jsdom.
- Numa página solta, no Chromium e no WebKit: em 1280 e 1025, captura idêntica à da ordem antiga; em 1024 e 390, "Salvar" depois da imagem. A medida nas telas de verdade é do `qa-acessibilidade`.
- 29 arquivos de teste, 479 casos, 0 falhas; `tsc`, ESLint e Prettier 0.
- **Conferência do líder técnico:** `HEAD` `b6c9734`, 256 linhas em `rev-list --all`, índice vazio, `main` remota no mesmo sha, branch ainda sem envio, conjunto `21128245` igual, ambiente conferido
  sem diferença nova.

### A correção de "Tirar a foto" com o banco fora (31/12/2026)

- **O defeito:** sem JavaScript, com a caixa marcada e o banco fora ao salvar, a tela voltava sem ela; o segundo "Salvar" gravaria o texto e deixaria a foto, sem avisar (lido no código).
- **A correção, `dev-frontend`:** na edição, a caixa aparece com foto guardada ou com a resposta dizendo que ela já estava marcada, e volta marcada. A notícia nova continua sem a caixa.
- **RP-12:** o caso novo falhou antes da correção (1 falha). Depois, 197 testes das telas de notícias e 158 dos eventos, 0 falhas; `tsc`, ESLint e Prettier 0.
- **Nos eventos,** "Apagar o fim gravado" vem do próprio pedido, e não da página lida: não tem o defeito. A caixa marcada com o banco fora já na leitura foi pedida ao `qa-acessibilidade`.

### 4.1, a suíte do painel inteira e verde (31/12/2026, depois da correção)

| Parte | Código | Casos | Tempo dos testes | Com banco e build |
| --- | --- | --- | --- | --- |
| juntos | 0 | 311 de 311, mais 4 de 4 da conferência final | 5,1 min + 11,6 s | 6 min 12 s |
| em série | 0 | 36 de 36 | 3,1 min | 3 min 59 s |

- As duas abaixo do limite de 8,5 min na máquina. Estimativa do D11 no CI: 5,9 a 6,1 e 4,1 a 4,2.
- **"Tirar a foto" com o banco fora:** com e sem JavaScript, 0 gravações, e o segundo "Salvar" tira a foto e a descrição.
- **Caso novo, "Apagar o fim gravado" marcada, com o banco fora já na leitura:** a caixa volta marcada, nada é gravado, e o segundo "Salvar" apaga o fim. **Vermelhos:** a caixa que volta desmarcada
  (falha sem JavaScript; com ele, o navegador guarda a marca) e a caixa que some (falha nos dois).
- `tests/`: ESLint 0 erros e 3 avisos, em dois arquivos que esta change não mudou; `tsc` e Prettier 0.
- **Conferência do líder técnico:** `HEAD`, 256 linhas em `rev-list --all`, índice, remoto, conjunto `21128245` e ambiente iguais aos de antes; o agente só mudou `tests/`.

### Antes da revisão (31/12/2026 04:07)

- `npm run verificar`: 1 na primeira vez, porque o teste novo da ordem dos cartões trazia "1024px" escrito à mão. A largura saiu do teste, pelo líder técnico, porque ela já é medida no navegador, em
  1024 e 1025. Depois, 0; os 48 casos do arquivo, verdes.
- `npm test`: 0, com 5.984 casos em 149 arquivos.

## Líder técnico: a `0024` no projeto de teste (31/12/2026)

Depois da 5.2, com o banco local verde: `npm run test:banco:local`, código 0, 888 casos e 487 fatos, 0 sobram e 0 faltam.

| Comando | Código | Resultado |
| --- | --- | --- |
| `npm run banco:migrar -- --projeto teste` | 0 | só a `0024` na lista; `=== EXECUTADO — migrar, TESTE ===` |
| `npm run banco:rls` | 0 | os 487 fatos iguais aos da lista nominal |

A `0024` não se edita mais. Produção não foi tocada.

## Q17, a decisão do gestor, literal (31/12/2026 05:08)

A pergunta, como foi à ponte às 05:01, trocou a de antes: a suíte final achou um teste que dependia da ordem de criação, e a correção dele já pedia a terceira passagem.

**O que falhou.** No caminho dos eventos, no WebKit, sem JavaScript, o teste compara dois eventos em ordem de criação. O segundo ficou com a hora 3 segundos **antes** da do primeiro. O relógio do banco local andou para trás; por que, não sei. O conteúdo dos dois está certo, e nada foi gravado a mais. O defeito é do teste, que não devia depender dessa ordem. As outras 310 provas da parte passaram, e as 36 em série não chegaram a rodar.

**Q17. Corrigir o teste, e o que vai junto.** Mexer em `tests/` depois da revisão pede o `revisor` e o guardião de novo, e seria a terceira passagem de cada um. A segunda passagem do `revisor` também deixou três notas pequenas:

1. O evento mudou enquanto a pessoa o editava, e um campo está errado: some a frase sobre o fim gravado, e fica só a caixa "Apagar o fim gravado". Nada se grava nem se perde.
2. Falta um teste que edite um evento passado e confira que ele fica em "Anteriores".
3. O comentário do `voltar-a-0024.sql` diz que a lista não abre sem as colunas novas. Ela abre.

- (a) Corrigir agora o teste e as três notas, com a terceira passagem do `revisor` e do guardião · custo: mais uma rodada de cada agente e a suíte do painel de novo.
- (b) Corrigir agora só o teste, com a mesma terceira passagem, e deixar as notas para a `publicar-eventos` · custo: quase o mesmo, e três pendências.
- (c) Só repetir a suíte até dar verde · custo: o teste continua instável, e pode ficar vermelho no CI do PR.
- Recomendo (a), porque a terceira passagem já é necessária por causa do teste.

A resposta:

> Change: painel-de-eventos · Etapa: Q17 decidida, terceira rodada autorizada · Data: 2026-12-31 05:08
>
> (As decisões das 00:03, 01:30, 02:10, 02:42 e 03:04 continuam valendo. Cópia em `historico/`.)
>
> # 1. Q17: (a)
>
> Corrija o teste e as três notas, e rode a terceira passagem do `revisor` e do guardião. **Está autorizada**, uma de cada, em invocação nova. As passagens a mais do `dev-frontend` e do `qa-acessibilidade` que você contou na seção 5 ficam registradas, e as desta correção também estão autorizadas.
>
> Repetir até dar verde não serve, e você fez certo em não propor isso como saída.
>
> # 2. O teste
>
> - **Conserte a causa, e não só a linha 133.** Em `caminho-dos-eventos.ts`, a linha 154 (`const [depois] = await cenario.eventos()`) depende da mesma ordem: com o relógio para trás, ela pega o evento arquivado. Ache cada evento pelo `id`.
> - **Procure a mesma dependência no resto de `tests/painel/`,** nos eventos e nas notícias: todo lugar que pega "o primeiro", ou compara uma lista com **mais de um** item cuja ordem vem do `criado_em`. Comparar antes e depois da mesma leitura não é problema. Diga quantos achou e o que fez com cada um.
> - **O que se cobra não afrouxa:** os mesmos eventos, inteiros, e nenhum a mais. Só a ordem de criação deixa de ser exigida.
> - **RP-12:** com o `criado_em` do segundo evento posto 3 segundos antes do primeiro, vermelho com o teste antigo e verde com o novo. E um evento a mais no banco ainda dá vermelho.
> - A causa do relógio fica escrita como "não se sabe".
>
> # 3. As notas
>
> 1. **A caixa sem a frase:** "Apagar o fim gravado" nunca aparece sozinha, sem dizer do que se trata. Escolha a forma menor, sem consulta nova ao banco e sem perder a marca que a pessoa fez, com um teste. Se precisar de texto novo, use um que já esteja no D9; se nenhum servir, me traga a frase.
> 2. **O evento passado:** o teste que edita um e confere que ele continua em "Anteriores".
> 3. **O comentário do `voltar-a-0024.sql`:** corrigido. A `0024` em si não se toca.
>
> # 4. O que rodar
>
> - `npm run verificar`, `npm test`, `npm run build` e a suíte do painel inteira, as duas partes, com a máquina livre. As 36 em série precisam ter rodado depois da última mudança.
> - As outras da sua tabela valem como estão, **se** a correção não tocar no que elas medem. Diga quais você não repetiu, e por quê.
> - **Se a terceira passagem pedir correção, pare e me traga.** Nota que não pede correção vai para a `publicar-eventos`, sem quarta rodada.
>
> # 5. O que já olhei
>
> - A imagem antes do "Salvar", em 390, na notícia nova e na edição: é o que o Gabriel pediu.
> - A correção de "Tirar a foto" com o banco fora: boa, e bem achada.
> - A conta dos prints na §7, corrigida depois da passagem do guardião: a terceira passagem a confere.
>
> Depois disso, o commit, o envio sem PR e o Portão 2 local.

## Q18, literal, e a decisão do gestor (31/12/2026 05:12)

A frase do fim gravado agora volta junto dos outros erros, sem consulta nova e sem texto novo. Falta um caso, que já era assim antes: **a pessoa marcou a caixa "Apagar o fim gravado", e outro campo está errado.** A tela volta com a caixa marcada, o erro do outro campo, e sem a frase. O mesmo vale para quem digitou uma hora de fim que serve: a caixa volta desmarcada, com a hora no campo, sem a frase.

**Q18. A frase aparece também para quem já respondeu?** Você escreveu que a caixa "nunca aparece sozinha".

- (a) Não. A frase é o erro do campo e só aparece enquanto falta a resposta: a hora de fim ou a caixa · custo: nesses dois casos, a caixa aparece só com o nome dela.
- (b) Sim, sempre que a caixa estiver na tela · custo: o campo do fim fica com cara de erro, pedindo "marque a caixa" a quem já marcou, e o foco pode ir a ele sem haver o que corrigir. Mudam três valores esperados.
- Recomendo (a), porque quem chegou ali já leu a frase quando o evento abriu e já escolheu.

A resposta:

> Change: painel-de-eventos · Etapa: Q18 decidida · Data: 2026-12-31 05:12
>
> (A resposta das 05:08, com a Q17, continua valendo inteira, fora a nota 1, acertada aqui. Cópia em `historico/`.)
>
> # Q18: (a)
>
> A frase é o erro do campo, e erro só aparece enquanto falta a resposta. O meu "nunca aparece sozinha" foi largo demais: vale para quem **ainda não respondeu**. Para quem marcou a caixa ou digitou uma hora que serve, o nome "Apagar o fim gravado" basta, e um erro falso levaria o foco ao lugar errado.
>
> Um teste para cada caso, se ainda não houver:
>
> - sem resposta e com outro campo errado: a frase aparece;
> - caixa marcada e outro campo errado: a caixa volta marcada, sem a frase, e o foco vai ao campo errado;
> - hora de fim que serve e outro campo errado: a hora volta no campo, sem a frase.
>
> Pode rodar a suíte do painel inteira e a terceira passagem.

### O que mudou pelas notas 1 e 3 e pela Q18 (31/12/2026)

- **Nota 1, `dev-dados`:** em `regras-do-formulario.ts`, a frase do fim gravado se junta aos erros da conferência; no campo do fim, o erro da conferência vence. Sem consulta nova nem texto novo. O caso
  novo falhou antes da correção (`fim: null` no lugar da frase).
- **Nota 3, `dev-dados`:** o comentário do `voltar-a-0024.sql` diz agora que a lista abre, e que abrir a edição, criar e salvar falham. A `0024` não mudou.
- **Q18 (a), os três casos:** na ação, nos dois caminhos, 2 testes novos (vermelhos: 3 falhas sem a condição da caixa marcada e 2 sem a do campo vazio); no formulário, com o foco, 5 testes novos
  (vermelhos: 2, 2 e 1). Sem mudança de código.

### O teste que dependia da ordem de criação, e a nota 2, `qa-acessibilidade` (31/12/2026)

- **A causa:** 8 lugares, em 5 arquivos de `tests/painel/`, liam ou comparavam mais de um item na ordem do `criado_em`: `caminho-dos-eventos.ts` (133 e 154), `pedidos-dos-eventos.painel.ts` (279 e
  293), `pedidos-das-noticias.painel.ts` (482 e 493), `eventos-com-o-servico-fora.ts` (181 e 182) e `foto-com-o-servico-fora.ts` (214). Agora acham cada item pelo `id`, ou o arquivo pelo nome. Só a
  ordem deixou de ser exigida: os itens são os mesmos, inteiros, e nenhum a mais. Por que o relógio do banco local andou para trás, não se sabe.
- **Vermelhos vistos, numa cópia fora do projeto, sem `.env`, só com o banco local:** com o segundo item 3 s antes, o teste antigo falhou em 6 de 10 no Chromium e em 4 de 4 no WebKit, e o novo passou em
  todos; com a leitura em ordem invertida, cada um dos 8 lugares falhou no teste antigo, e a suíte inteira nova passou (312 e 36); com um item a mais, os 8 lugares falharam no novo.
- **Nota 2:** `eventos.painel.ts`, linha 407, corrige pela tela o local de um evento de 30 dias atrás e confere "Anteriores", "Rascunho" e que só `local` e `alterado_em` mudaram. Falhou com uma recusa de
  data passada plantada. Roda só no Chromium, com JavaScript.

| `npm run test:painel:local` | Código | Casos | Tempo dos testes | Com banco e build |
| --- | --- | --- | --- | --- |
| juntos | 0 | 312 de 312, mais 4 da conferência final | 5,0 min + 9,9 s | 6 min 17 s |
| em série | 0 | 36 de 36 | 3,0 min | 3 min 56 s |
