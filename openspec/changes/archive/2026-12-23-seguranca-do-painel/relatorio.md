# Relatório — seguranca-do-painel

## especificador

- **Artefatos:** `proposal.md`, `design.md`, `tasks.md` e `specs/` (`escrita-de-conteudo`, nova; `camada-de-dados`, `fundacao-e-ci`,
  `cabecalhos-de-seguranca`, `equipe-de-agentes`) · 15 requisitos (12 novos, 3 modificados) · 14 tarefas
- **Questões em aberto:** Q1 (divisão da R3), Q5 (autoria), Q6 (mensagens), Q7 (tamanhos) e Q8 (edital), do gestor; Q2 (chave), Q3
  (token) e Q4 (LB-22 e LB-34), do Gabriel. Recomendo (a) nas oito
- **Apontado, e não decidido:**
  - na Q3 (a), a conta dos agentes não pode aprovar PR aberto por outra conta; os ajustes que fecham isso não foram lidos na documentação
    (design D2);
  - `noticias.corpo` não tem limite no banco; proponho deixar `corpo` e `imagem_url` fora do contrato até a `painel-de-noticias` (Q7);
  - conta sem papel recebe "conflito", e não "recusada", porque a política esconde a linha sem erro (design D6);
  - a regra da LB-34 vale para páginas, redirecionamentos e rotas; os arquivos estáticos não foram medidos
- **Incompleto:** `openspec validate --strict` e `formatar:check` não foram rodados, porque este agente não roda comando. Não conferi se a
  credencial do protótipo já aparece fora de `prototipo/`

## dev-frontend

- **Arquivos:** `<caminhos>` · **tokens novos:** <nome e origem, ou "nenhum">
- **Comandos:** `verificar` <código> · `npm test` <n/n> · `playwright` <n/n>
- **Melhorias de UI ou UX propostas:** <o que e por quê, ou "nenhuma">
- **Incompleto:** <o que, ou "nada">

## dev-dados

### Tarefa 2.1 · a chave de produção só do terminal, 23/12/2026

- **Migrações, acesso por linha e tipos do banco:** nenhum nesta tarefa. `banco:rls` e `banco:tipos:check` não foram rodados.
- **Arquivos:** `scripts/arquivo-de-variaveis/funcoes.mjs`, `scripts/projetos-do-banco/funcoes.mjs`, `nomes-no-banco`,
  `conferir-chaves-do-banco` e `conferir-ambiente-local` (o script e o `funcoes.mjs` de cada um), `scripts/purgar-dado-pessoal.mjs`; em
  `tests/barreiras/`, `chave-de-producao.test.mjs` (novo), `nomes-no-banco`, `chaves-do-banco` e `ambiente-local`.
- **A regra:** os três scripts recusam, com 0 pedidos, a chave secreta em qualquer dos seis arquivos que o site lê, em qualquer nome e
  também em linha comentada, mesmo com a certa no terminal. O valor de prova é ignorado. Valor do terminal sem forma de chave secreta
  também é recusado. A purga sai com 1 quando não executada, como antes; os outros dois, com 2. Pedir só o projeto de teste não mudou.
- **Chaves antigas:** a de serviço antiga de produção (`SUPABASE_SERVICE_ROLE_KEY_ANTIGA`) segue a mesma regra: só do terminal, recusada
  no arquivo. A pública antiga e as duas antigas de teste continuam no `.env`.
- **`conferir-ambiente-local`:** a chave fora do lugar para com 1, e o registro da change não a aceita. O resto da conferência continua
  a ser feito e dito. **Além do pedido:** o módulo que ela passou a rodar entrou nos arquivos vigiados, que eram 2 e são 3.
- **RP-12, contra o código de hoje:** `chave-de-producao.test.mjs`, 31 vermelhos de 37; destes, 6 da função nova, vermelhos porque ela não
  existia, 17 pelo código de saída ou pelo número de pedidos, e 8 só pelo motivo dito (já saíam sem pedido, por outra falta). Com a chave no `.env`, o código de hoje fazia 30, 10, 2 e 2 pedidos ao serviço falso (contagem,
  conferência das chaves, purga simulada e purga). Os 6 que já passavam são o que não muda, ou o que já era recusado por outro motivo. Os
  três testes antigos, adaptados: 48 vermelhos de 130. Depois da mudança, todos verdes.
- **Comandos:** `npm test` 0 (76 arquivos, 3.593 testes; antes, 75 e 3.556) · `lint` 0 · `formatar:check` 0 · `verificar:tipos` 0 · busca
  de segredo 0 (102 arquivos, 0 achados).
- **De verdade, com a chave real ainda no `.env`:** `nomes-no-banco` sem chave no terminal, código 2 e "Nenhum pedido foi feito".
  `conferir-ambiente-local --change seguranca-do-painel`, código 1: a chave no `.env`, que é o certo até o Gabriel trocá-la, e três
  arquivos mudados por registrar. A purga e a conferência das chaves não foram rodadas de verdade.
- **Limites:** a de produção colada na linha da de teste não é vista. Cópia do `.env` com outro nome de arquivo não é lida.
- **Incompleto:** o critério "conferência com código 0" não foi atingido; depende da troca do `.env` e do registro dos três arquivos.
- **A decidir pelo líder técnico:** o passo 6 do `roteiro-do-gabriel.md` (passo 4 do D8) não funciona mais como escrito. Com a chave antiga
  no `.env`, o script recusa antes de perguntar ao banco, e PRODUCAO não aparece: isso não prova que ela morreu. A chave antiga tem de
  ir do `.env` para o terminal, e a linha ser trocada, antes de rodar.
- **Superado pela segunda passagem, no mesmo dia:** em "A regra", a recusa da linha `SUPABASE_SERVICE_ROLE_KEY` do `.env`; em
  "`conferir-ambiente-local`", o registro que não aceitava a chave; o "Incompleto" e o "A decidir" acima, porque o Gabriel manteve a chave.

### Tarefa 2.1, segunda passagem · a chave aceita no `.env`, 23/12/2026

- **Migrações, acesso por linha e tipos do banco:** nenhum. `banco:rls` e `banco:tipos:check` não foram rodados.
- **Arquivos:** os mesmos nove de `scripts/` da primeira passagem; em `tests/barreiras/`, `chave-de-producao`, `ambiente-local` e
  `chaves-do-banco`.
- **`conferir-ambiente-local`:** o registro aceita `chave SUPABASE_SERVICE_ROLE_KEY .env  # decisão`, e nenhum outro nome ou arquivo. Com a
  linha, a chave achada uma vez sai como `ACEITA`, também quando a conferência para antes do Git, e o resumo a conta. O registro passou a
  ser lido antes do Git.
- **Os três scripts:** a linha do `.env` é ignorada, com um aviso, e nunca usada. Outro nome, outro arquivo e a antiga continuam recusados.
- **Decidido por mim, a conferir:** a linha repetida no `.env` também faz os três scripts recusarem, com 0 pedidos; o design só o diz para
  a conferência. Uma linha única e comentada, com esse nome, conta como a aceita, nos quatro.
- **RP-12, contra o código da primeira passagem:** 20 vermelhos de 98 nos dois arquivos de teste, todos os novos ou mudados; depois, 98 de
  98. Nos 4 da chave repetida nos scripts e nas recusas da linha do registro, o código anterior já recusava, e o vermelho veio da mensagem
  ou da parte que aceita. Por isso, três mutações no código novo: registro que aceita qualquer nome, 2 vermelhos; aceite da repetida, 2;
  aceite em qualquer arquivo, 6. Desfeitas, com o sha256 conferido.
- **Comandos:** `npm test` 0 (76 arquivos, 3.608 testes) · `lint` 0 · `formatar:check` 0 · `verificar:tipos` 0 · busca de segredo 0 (102
  arquivos, 0 achados).
- **De verdade:** `nomes-no-banco` sem chave no terminal, código 2, com o aviso e "Nenhum pedido foi feito". A conferência, código 1, pela
  chave ainda sem linha no registro e pelos três arquivos mudados. A purga e a conferência das chaves não foram rodadas de verdade.
- **Recusa da barreira:** uma, num comando que escrevia os testes e cujo texto citava o Git; feito pelas ferramentas de edição.
- **Incompleto:** a conferência com código 0 depende de o líder técnico registrar a linha da chave e os três sha256.

### Tarefas 3.1 e 3.2 · as células e a migração `0018`, 23/12/2026

- **Migração:** `0018_conta_autoria_e_tamanhos.sql`, aplicada no banco local e no projeto de teste. **Não está em produção.** Tabelas: as 11
  coleções (concessão por coluna e padrão da autoria) e `mensagens` (só `situacao`); `eventos` ganhou os dois limites. Muda a função
  `privado.abre_o_banco()`. Nenhuma tabela nova.
- **Arquivos:** a migração; `scripts/verificar-rls/lista-nominal.mjs`; em `tests/politicas/`, `autoria-e-identidade` e
  `tamanhos-do-evento` (novos), `matriz`, `papel-recusa`, `mensagens`, `enderecos` e `categoria-e-fonte`; em `tests/barreiras/`,
  `migracoes-de-acesso` e a contagem de migrações do `producao-sem-exemplo` (17 para 18).
- **RP-12, sem a `0018`:** 181 testes vermelhos de 589, iguais no banco local e no de teste: conta banida 35, conta apagada 35, banimento com
  prazo 1, autoria e identidade 99 (88 de recusa e 11 da autora), mensagens 7, tamanhos 4. Os outros 408 ficaram verdes, entre eles todas as
  células antigas, já sem mandar `id`. "Arquivar um álbum leva as fotos" é permissão, e já era verde.
- **A conta apagada:** a exclusão suave do Supabase limpa o papel (medido no banco local: o `app_metadata` volta vazio). A célula apaga pela
  API e devolve o papel, e por isso fica vermelha também no projeto de teste. No banco local, com um gatilho temporário que deixa mudar só
  `deleted_at`, com o papel intacto: 35 de 35 vermelhas.
- **Com a política aberta, no banco local:** as 175 das cinco contas antigas vermelhas, antes e depois da `0018`, e também a do público que
  cria notícia. A célula de criação agora confere também qual porta recusou, a política ou a concessão, pelo texto do erro.
- **Outra mutação, no banco local:** a função sem o "ou vencido" deixa vermelho só o teste do banimento com prazo.
- **O teste das migrações:** vermelho com cada uma das quatro colunas concedida (1 de 32 em cada), com o md5 antigo (1), com a concessão da
  tabela de volta (1) e com a lista nominal trazendo uma coluna do banco (11). Desfeitas, com o sha256 conferido.
- **Depois da `0018`:** 630 células, 120 de permissão e 510 de recusa (antes, 433: 97 e 336); 463 fatos do catálogo (antes, 328).
- **Comandos, todos com código 0:** `test:banco:local` (589 testes, 630 células, 463 fatos) · `test:banco` (589 testes, 630 células) ·
  `banco:rls` (463 fatos, 0 sobram, 0 faltam) · `npm test` (76 arquivos, 3.624 testes) · `lint` · `formatar:check` · `verificar:tipos` ·
  busca de segredo (113 arquivos, 0 achados).
- **Tipos:** gerados do banco local antes e depois da `0018`, 0 linhas diferentes. Contra o arquivo versionado, 39 linhas diferentes, todas
  da forma do gerador (versão do PostgREST, `ComputedFields`, parênteses), e nenhuma de tabela ou coluna. `banco:tipos:check` não foi rodado.
- **Além do pedido:** em `mensagens`, também `assunto` (está na spec), `alterado_em` e `id`; nos tamanhos, o texto vazio e o limite em emoji.
- **Limites:** os `check` valem para as linhas que já existem. Se produção tiver evento com descrição ou local vazio ou acima do limite, a
  `0018` não se aplica lá; isso não foi medido. As contas do projeto de teste saem pelo `apagarContas`, que falha se sobrar alguma, e
  não falhou; não houve contagem à parte.
- **Incompleto:** `banco:tipos:check` e a `0018` em produção, que são do Gabriel, depois do merge.

### Tarefas 4.1 e 4.2 · a escrita com contrato e a data do evento, 23/12/2026

- **Migrações e tipos do banco:** nenhuma mudança. `banco:rls` contra o projeto de teste e `banco:tipos:check` não foram rodados; o
  verificador rodou no banco local (463 fatos, 0 sobram, 0 faltam).
- **Arquivos:** em `src/lib/supabase/`, `contrato-de-escrita.ts` e o teste dele (novos), `ciclo-de-vida.ts`, o teste de unidade dele (novo),
  `pedido-ao-banco.ts` (só exporta a espera de 5 segundos) e `README.md`; `regras.ts` e `regras.test.ts` de eventos; `regras.test.ts` de
  notícias; `tests/banco/ciclo-de-vida.test.ts`, que fica fora de `tests/politicas/`, mas é o teste da escrita.
- **RP-12 da 4.1, contra o código de hoje:** 81 vermelhos de 95 na unidade, com a rede falsa, entre eles `autor_id` e o campo inventado
  enviados ao banco, as coleções sem contrato, os seis textos um caractere acima e a mensagem do banco no resultado. No projeto de teste, 5 de
  21. Com a `0018` já aplicada, o banco recusa `autor_id`: o vermelho é o pedido feito e a mensagem devolvida, e não a linha gravada. Os 14
  que já passavam são o que não muda: todos os campos aceitos, arquivar e restaurar nas onze, e o conflito que devolve o texto.
- **RP-12 da 4.2:** com −3 fixo, 20 vermelhos, as cinco datas de horário de verão nos quatro fusos.
- **Outras nove mutações, todas vermelhas:** dia não conferido (3), só um palpite de fuso (8), contagem por unidade do JavaScript (6),
  descrição com 2.001 (2), endereço com 2.001 (2), categoria a mais (1), `corpo` no contrato (2), `fonte` obrigatória (1), uma das onze a
  menos (2). O nome cru da coleção no registro: 1. Desfeitas, com o sha256 conferido.
- **Medido:** 71 recusas por contrato com 0 pedidos; 48 idas e voltas de data; 15 campos e 6 limites comparados com as migrações.
- **Comandos, todos com código 0:** `npm test` (78 arquivos, 3.790 testes) · `test:banco:local` (606 testes, 463 fatos) · `test:banco` (606
  testes; 630 células, 120 de permissão e 510 de recusa, o mesmo número de antes) · `verificar`.
- **Decidido por mim, a conferir:**
  - o tempo limite da escrita é o da leitura, 5 segundos. Se ele acaba, o banco pode ter gravado; repetir dá "conflito";
  - só a classe 23 do banco (restrições) é "inválida". Um identificador malformado dá "indisponível", como a spec diz ("erro de outro tipo");
  - `data_evento` só aceita a forma que a função da data devolve; a que o banco devolve na leitura é recusada;
  - a meia-noite que o relógio pula no começo do horário de verão não existe, e o dia sem hora é recusado nesse dia; com hora, é aceito. Hoje
    não há horário de verão. A hora que se repete no fim dele vale a primeira vez;
  - o resumo vazio é aceito, porque o banco o aceita; os outros textos vazios são recusados, como no banco;
  - sem Zod, que o PADRÕES §4 pede: seria dependência nova, e a proposta diz nenhuma. A escolha fica para a change da primeira tela.
- **Pacote do navegador:** nenhum componente de cliente importa os arquivos mudados. Não gerei build: o `verificar` leu o que já estava na
  pasta, anterior a esta tarefa.
- **Incompleto:** a função de criar, que nasce com o painel (D5); o contrato já diz os campos obrigatórios. Nenhum `dados.ts` chama a escrita
  ainda. A restrição do banco como "inválida" só foi vista com a rede falsa, porque o contrato barra antes tudo o que o banco barraria.

## guardiao-visual

- **Comparado:** <n> páginas × <larguras> · lado a lado em `openspec/changes/<change>/prints/`
- **Diferenças:** <n> — <n> adaptação aprovada · <n> correção obrigatória · <n> melhoria a
  aprovar · <n> defeito
- **Cada diferença, uma linha:** <onde · o que mudou · caso>
- **Não comparado:** <qual página e por quê, ou "nada">

## qa-acessibilidade

### Tarefas 5.1 a 5.3 · as barreiras, primeira rodada, 23/12/2026

- **Cobertura:** a suíte inteira do Playwright em 360, 390, 430, 480, 768, 1024 e 1280 px, mais o WebKit em 390 e 1280. Nenhuma tela muda
  nesta change: axe, rolagem, alvos e foco são os dos testes que já existiam, sem falha; não refiz a conta por página.
- **AS-11:** 153 arquivos lidos · 0 ações · 1 rota · 1 exceção (o GET da imagem) · 0 problemas.
- **LB-22:** credencial lida do protótipo · 1.103 arquivos lidos · 0 ocorrências fora dele, nem em documento antigo.
- **AS-12:** 25 chaves lidas do `config.toml` · 2 conferidas · 0 ligadas. **`.env.example`:** igual ao `ci.yml`.
- **AS-01 e LB-34, por largura:** o valor de prova confirmado no processo dos 4 servidores; 14 endereços em cada (10 páginas, 1 rota, 3 outros):

| Servidor | Respostas | HTML | RSC | RSC antecipada | OPTIONS | Páginas no ar | Cabeçalhos | Falhas |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 3000 | 76 | 14 | 24 | 24 | 14 | 7 | 940 | 0 |
| 3001 | 64 | 14 | 18 | 18 | 14 | 2 | 681 | 0 |
| 3003 | 80 | 14 | 26 | 26 | 14 | 9 | 962 | 0 |
| 3004 | 64 | 14 | 18 | 18 | 14 | 2 | 681 | 0 |

- **Arquivos estáticos, só medidos:** 20 por largura, 0 com `Access-Control-Allow-Origin`.
- **Regra A:** 21 comparações (3 modos × 7 larguras), 6 de 6 páginas iguais ao retrato em cada. As duas leituras do `git diff main --stat`
  da 5.3 sem saída.
- **RP-12, plantado no repositório e desfeito** (sha256 de 366 arquivos igual antes e depois, `0f77030b…a884`): ação e rota sem a guarda;
  a senha do protótipo num documento (a falha deu só arquivo e linha); cadastro e login anônimo ligados; página e cabeçalho de rota com o
  valor; o cabeçalho de origem em tudo; a 3004 com outro valor. **Em pasta temporária ou em memória:** guarda depois de outra chamada e
  outras 14 formas erradas de ação no topo, 4 dentro de função, os 7 métodos de rota; protótipo sem a credencial; `.env.example` diferente.
- **Falso verde achado e corrigido no meu teste:** o Next responde ao pedido RSC com um 307 para o mesmo endereço com `_rsc`; sem segui-lo,
  quase nenhum corpo RSC era lido. Agora toda página no ar tem de ser lida nas duas formas RSC.
- **Teste existente alterado:** `chaves-do-banco.test.mjs` exigia a chave de produção vazia no `.env.example`, e ficou vermelho com o valor
  de prova. Passa a exigir exatamente esse valor; os outros 5 nomes continuam tendo de ser vazios.
- **Comandos:** `npx playwright test --trace off` 0 (929 passaram, 28 pulados por condição dos testes antigos) · `npm test` 0 (81 arquivos,
  3.826 testes) · `lint` 0 · `formatar:check` 0 · `verificar:tipos` 0.
- **Defeitos no site:** nenhum achado.
- **Sem cobertura:** cabeçalho posto pela Vercel (é do P23); o que a guarda faz por dentro, que ainda não existe; `robots.ts` e `sitemap.ts`
  fora da AS-11 (as respostas deles são lidas no e2e); credencial dentro de imagem ou cortada em pedaços; cadastro dos projetos
  hospedados; o site à parte da 3005, que sobe sem o valor de prova; o `.env.example` real não foi mexido para ver o vermelho.

## revisor

### Primeira rodada, 23/12/2026

- **Veredito:** aprovado com ressalva.
- **Conferiu:** 52 arquivos do diff e os 11 da change · 3 critérios de aceite, nenhum conclusivo só por leitura · as 11 regras do papel.
- **Achados corrigidos pelo líder técnico, só texto:** A1, o `.env.example` dizia que a chave de produção não fica em arquivo, contra o
  aceite; A2, a §3 da R2 tratava a chave no `.env` pela condição antiga; A4, a LB-34 faltava na §3 da R3; A8, sobra de edição no
  `tasks.md`.
- **Com destino no PLANO:** A3, o `contrato-de-escrita.test.ts` lê só a primeira concessão de escrita de cada tabela, certo hoje
  (`painel-de-eventos`); A5, o contrato sem Zod (`painel-de-noticias`).
- **A levar ao gestor:** A6, os documentos já dizem que a `main` exige a aprovação do Gabriel, e isso só vale com a tarefa 1.2 feita: o
  conjunto `21128245` se lê antes do PR e antes do merge; A7, o `CLAUDE.md` e o `EQUIPE-DE-AGENTES.md` além da regra 11.
- **Não conseguiu conferir:** execução de teste, contadores e vermelhos; md5 e sha256; o diff linha a linha; GitHub, Supabase e Vercel.

### Segunda rodada, 23/12/2026 · só o diff das correções, por decisão do gestor

- **Veredito:** aprovado com ressalva; nada pede correção agora. Leu os 4 arquivos corrigidos contra o código e as decisões.
- **Ressalvas acertadas pelo líder técnico, só texto, depois desta rodada:** R1, o follow-up do `tasks.md` misturava o que é da change com o
  que é do grupo; R2, a prova do `CODEOWNERS` é do primeiro PR depois do merge do grupo; R3, a §6 atribuía ao Gabriel o fim das duas
  condições da chave de produção, e a frase dele não as cita: o texto passa a dizer que é decisão do gestor e que falta a confirmação
  dele; R4, arquivar a change não encerra o risco do token. **O `revisor` não leu esse último texto:** seria a terceira rodada. O
  `guardiao-appsec` o lê na segunda passagem dele, e vai dito no Portão 2 local.
- **R5, a cumprir no envio:** o `.env.example` tem de entrar no commit do Portão 2 local, senão o `npm test` reprova nesse sha.

### Terceira rodada, 23/12/2026 · só o diff de textos, autorizada pela Q12 (a)

- **Veredito:** APROVADO COM RESSALVA; nada bloqueia, e nada pede correção fora de texto. Pela Q12 (a), os seis achados ficam como desvio, sem
  correção e sem quarta rodada:
  - A1 · PLANO:147 e README:631-633: falta, entre as condições da primeira conta em produção, a prova do `CODEOWNERS` da linha do token.
  - A2 · SEGURANCA:1270: a saída nova do risco do token não está atribuída ao gestor (23:25); o aceite do Gabriel dizia "A saída fica na
    seguranca-do-painel".
  - A3 · este relatório, na nota da Q13: afirma que o README e o PLANO trazem a leitura do gestor; só a §6 a traz, e os dois apontam para ela.
  - A4 · README:1082-1083 e 1141-1143: o passo da R1 não diz os três fatos da pergunta sobre a chave nem pede o registro; o da R2 cita só
    as páginas.
  - A5 · SEGURANCA:1307-1308: a LB-32 e a LB-33 não têm a volta à lista se o grupo não for incorporado.
  - A6 · o `tasks.md` tem uma quinta obrigação para depois do merge, a execução da agenda da Vercel, que o PLANO não herdou.
- **Não conferiu:** o diff linha a linha, execução de teste, painéis e GitHub.

## guardiao-appsec

O guardião não escreve: o líder técnico registra o relatório em uma tela por passagem, com a lista
de achados inteira; a saída de comando e o aceite do Gabriel vão literais.

### Passagem 1, 23/12/2026 · modo diff, checklist inteiro (passo 1, lista do gatilho)

- **Veredito:** APROVADO COM RESSALVAS · bloqueante 0 · alta 0 · média 0 · baixa 2 · informativa 3 · conferência completa, 62 arquivos (o
  PLANO em parte, nas linhas 105 a 226).
- **Achados, todos:**
  1. AS-17 com AS-09 · baixa · provável · `tasks.md:18-19`. A 1.2 só mandava ler "1 aprovação". Cenário: a caixa do dono do código fica
     desmarcada, a tarefa é dada como feita, e uma sessão com o token dos agentes aprova e incorpora o PR de outra conta, com um `ci.yml`
     que manda para fora os segredos. Critério: a saída do conjunto no relatório, com seis valores, antes do merge; depois dele, a prova de
     que o GitHub reconhece o dono do código. **Corrigido** no `tasks.md`; as leituras vêm nos momentos ditos lá.
  2. AS-01 com AS-10 · baixa · confirmado · `docs/SEGURANCA.md:1272`. A linha da chave deixava as condições antigas em negrito, sem dizer que
     o aceite novo as substituiu, nem que o risco cresce com conta e dado pessoal em produção. Cenário: alguém conta com uma trava que não
     existe mais. Critério: a linha diz o que deixou de valer, por qual decisão e quando, e que a pergunta é a única trava. **Corrigido.**
  3. AS-17 com AS-09 · informativa · confirmado. Os documentos dão como fato a conta separada e a aprovação do dono do código, e hoje o
     conjunto pede 0. Critério: a 1.2 lida antes do merge; sem ela, o texto volta ao estado real. **Aberto até a 1.2.**
  4. AS-10 com AS-11 · informativa · confirmado. A §3 dizia "resolvida" sem dizer que a `0018` não está em produção. **Corrigido** na §3; a
     saída do verificador de produção vem no dia do merge.
  5. AS-16 com AS-10 · informativa · confirmado, anterior à change · `scripts/purgar-dado-pessoal.mjs:135-137`. Na falha da segunda tabela, a
     saída diz 0 apagados mesmo com a primeira já apagada, e o destino não é conferido. Critério: a saída diz o que foi apagado, e o destino
     é conferido antes. **Anotado no PLANO** para a `seguranca-do-formulario`.
- **Linhas da §6:** LB-32 e LB-33 saem; LB-12 sai com a ressalva da evidência de produção no mesmo dia; LB-22 e LB-34 ficam; a do token só
  sai com a 1.2 feita e lida.
- **Q9 (a):** com as três regras ligadas e a dispensa vazia, nenhuma aprovação da conta dos agentes basta. O `CODEOWNERS` vale pela branch
  base: no PR desta change ainda não vale, e ali seguram a aprovação de outra conta e a do envio mais recente. O `g-andradd` precisa ter
  escrita no repositório.
- **A2 e A4 da `papeis-da-diretoria-no-banco-2`:** resolvidas na `0018`; em produção, só depois de aplicada.
- **Pedidos de comando:** P1 · AS-17 · a leitura do conjunto `21128245`, para depois da 1.2. Lida também agora, código 0: `"enforcement":"active"`,
  `"required_approving_review_count":0`, `"dismiss_stale_reviews_on_push":true`, `"require_code_owner_review":false`,
  `"require_last_push_approval":false`, `"bypass_actors":[]`. P2 · AS-09 · o diff do `ci.yml`: 7 linhas, só de comentário, código 0.
- **Não verificado:** AS-15 na prévia (P23); a regra da `main` depois da 1.2; a `0018` em produção; a execução das suítes.
- **Riscos aceitos pelo Gabriel nesta change:** a LB-22 e a LB-34 (Q4 (a)) e a chave de produção no `.env` (23/12/2026 21:15), literais nas
  seções do líder técnico, abaixo.
- **Leituras depois da passagem:** `git status` igual, índice vazio, `HEAD` `03a0b61`, 222 commits, `main` remota e conjunto iguais, conferência
  do ambiente com 0.

### Passagem 2, 23/12/2026 · modo diff, só as correções de texto, por decisão do gestor

- **Veredito:** APROVADO COM RESSALVAS · bloqueante 0 · alta 0 · média 0 · baixa 4 · informativa 2.
- **Achados, todos:**
  1. AS-17 com AS-09 · baixa · provável · `docs/SEGURANCA.md:1269`. A linha do token se encerraria nas leituras de antes do PR, quando o
     `CODEOWNERS` ainda não está na `main`. Cenário: nessa janela, a conta dos agentes aprova e incorpora o PR aberto por outra conta, com o
     risco dado como encerrado. Critério: a linha só sai com o `CODEOWNERS` na `main` e reconhecido, ou declara a janela; a coluna aponta quem resolve.
  2. AS-09 com AS-17 · baixa · provável · `tasks.md:16-22`, `:85-87`, `:99-112`; PLANO `:146-147`. As obrigações do grupo ficariam num
     `tasks.md` arquivado. Cenário: ninguém confere o `CODEOWNERS` depois do merge, e um erro nele deixa a revisão do dono sem efeito.
     Critério: as quatro obrigações num documento vivo que a `entrar-no-painel` lê, com momento e responsável; o PLANO diz que a regra vem com o grupo.
  3. AS-01 com AS-10 · baixa · confirmado · `README.md:1080` e `:1139-1142`; `docs/SEGURANCA.md:294-295`. O lançamento da R2 pedia só a
     pergunta sobre a chave. Cenário: a página lê produção com a chave ao alcance dos agentes, contra uma condição que o Gabriel escreveu e não
     retirou. Critério: o lançamento da R2 e a primeira conta exigem a confirmação literal, ou a chave fora do `.env`.
  4. AS-10 · baixa · provável · `docs/SEGURANCA.md:1305`. A LB-12 só voltava se a `0018` não fosse no dia do merge. Cenário: uma conta com papel
     criada em produção antes do merge altera mensagens. Critério: a linha diz que a falha continua lá até a `0018`, e volta também nesse caso, ou
     se o grupo não for incorporado.
  5. AS-17 · informativa · confirmado. Os caminhos desta change na §6 mudam no archive. Critério: depois dele, todos existem no disco.
  6. AS-03 com AS-06 · informativa · confirmado. A §3 e as linhas da LB-32 e da LB-33 não diziam que o código só entra na `main` com o PR do grupo.
- **Todos acertados pelo líder técnico, só em texto, depois desta passagem.** Por isso, os dois agentes rodam de novo antes do Portão 2 local,
  e a terceira rodada vai antes ao gestor.
- **Pedidos de comando:** P1 · AS-09 · o conjunto `21128245`, código 0: `"bypass_actors":[]`, `"enforcement":"active"`,
  `"dismiss_stale_reviews_on_push":true`, `"required_approving_review_count":0`: passa. P2 · AS-01 · o que mudou depois do `7da125a`: nenhum
  commit; na árvore, só `.env.example`, `README.md`, `docs/` e a pasta da change: passa.
- **O código é o da passagem 1:** depois dela só mudaram `docs/`, `README.md`, `.env.example` e a pasta da change (leituras do `git status`).
- **Não verificado:** a execução dos testes; o resto igual à passagem 1.

### Passagem 3, 23/12/2026 · modo diff, só os textos depois do `7da125a`, autorizada pela Q12 (a)

- **Veredito:** APROVADO COM RESSALVAS · bloqueante 0 · alta 0 · média 1 · baixa 3 · informativa 3. As sete pedem só mudança de texto; nenhuma
  é explorável hoje. Pela Q12 (a), ficam como desvio, sem correção e sem quarta rodada. O guardião ressalva: "isso não dispensa o critério
  da A1 no momento indicado". Por isso a A1 vai ao gestor no Portão 2 local (Q15).
- **LB-12, LB-32 e LB-33:** podem sair da lista de riscos em aberto; conferido no código.
- **Achados, todos:**
  - **A1 · AS-01 com AS-10 · média · confirmado** · SEGURANCA:1271; reflexos em :294-295, README:631-633, :1082-1083 e :1141-1143. As duas
    condições da chave de produção passaram ao histórico por leitura do gestor e só voltam "se ele discordar": o silêncio do Gabriel vale
    como aceite, e agente nenhum aceita risco. Cenário: a primeira conta nasce, ou a R2 liga, sem resposta dele, e a chave que ignora as
    regras do banco fica ao alcance dos agentes com dado real. Critério: a §6 diz que (a) as condições ficam suspensas por leitura do
    gestor, e não retiradas; (b) conta, dado pessoal ou página que lê o banco só entra em produção depois da resposta literal do Gabriel a
    uma pergunta que nomeie o fato, transcrita com data; (c) sem resposta, volta a bloquear; (d) os momentos são cada lançamento, a primeira
    conta e o primeiro dado pessoal. Prazo: antes do primeiro desses fatos. Uma resposta do Gabriel que cite as duas condições também resolve.
  - **A2 · AS-03 e AS-06 · baixa · confirmado** · SEGURANCA:1307-1308. Cenário: o grupo é abandonado, a função antiga continua na `main`, e a
    lista não avisa. Critério: a LB-32 e a LB-33 voltam aos riscos em aberto se o grupo não for incorporado.
  - **A3 · AS-17 com AS-09 · baixa · confirmado** · PLANO:147 e README:631-633. Cenário: a primeira conta nasce sem a prova do `CODEOWNERS`.
    Critério: os dois textos põem essa prova entre as condições da primeira conta.
  - **A4 · AS-02 · baixa · confirmado** · README:1141-1146. O "Antes de lançar" da R2 não cita a trava da §3, a evidência de que produção e
    prévia têm guardados separados, nem a lista de dispensa vazia. Cenário: produção mostra os exemplos do projeto de teste. Critério: o
    passo cita a trava, com o responsável, e aponta para a conferência da lista.
  - **I1 · AS-01, AS-10 e AS-16 · informativa · provável** · SEGURANCA:1271 e README:655-657. Produção tem uma chave secreta só: excluída na
    entrega final, o job "Chave fora do pacote" procura um valor morto, e a purga e a contagem ficam sem chave. Critério: a regra da
    entrega final diz o que a substitui.
  - **I2 · AS-10 · informativa · confirmado** · PLANO:147. A obrigação da `0018` não traz os cuidados do `tasks.md`. Critério: trazer, ou
    apontar para o caminho arquivado.
  - **I3 · AS-10 · informativa · confirmado** · SEGURANCA:1306. "Hoje não há conta nem mensagem" vem da contagem de 21/12/2026. Critério: a
    data no lugar de "hoje".
- **Pedido de comando:** P1 · AS-09 · o que mudou entre `7da125a` e `085eb3f`, código 0: `README.md`, `docs/PLANO-DE-DESENVOLVIMENTO.md`,
  `docs/SEGURANCA.md`, `relatorio.md` e `tasks.md`; na árvore, só os quatro primeiros e o `.env.example`: passa.
- **Não verificado:** a prévia; os contadores dos testes; a contagem de produção de 21/12, o conjunto e a ausência da chave `ci`, recebidos
  como relato.
- **Leituras depois da terceira rodada dos dois, que rodaram ao mesmo tempo:** `git status` e índice iguais aos de antes, `HEAD` `085eb3f`,
  224 commits, `main` remota `03a0b61`, conjunto `21128245` sem mudança, conferência do ambiente com 0.
- **Depois desta passagem, só mudança mecânica do archive:** os caminhos desta change na `SEGURANCA.md` e o propósito da spec nova.
- **Destino proposto dos achados de texto dos dois:** a primeira tarefa de documento da `entrar-no-painel` (Q14 (a)).

## Líder técnico — conferência de escopo

Escopo de escrita é instrução, não trava: depois de cada passagem, o `git status` só pode mostrar
arquivos do escopo daquele agente. Escopos esperados — `especificador` `openspec/` ·
`dev-frontend` `src/` · `dev-dados` `src/` e `supabase/` · `guardiao-visual` prints da change ·
`qa-acessibilidade` `tests/` · `revisor` nenhum · `guardiao-appsec` nenhum.

- **Arquivos fora do escopo, por agente:** `especificador`, 1ª passagem (23/12/2026): nenhum. Índice vazio, `HEAD` `03a0b61`, 222
  commits alcançáveis e `main` remota iguais antes e depois; a branch não existe no remoto. Conferência do ambiente com código 0.

## Líder técnico — até o Portão 1, 23/12/2026

- **Lado do GitHub:** `main` remota `03a0b613a06294f356b444d83788009e5327c46f` · sem PR · conjunto `21128245` `active`, 0 dispensas (o
  campo veio), `never`, `deletion,non_fast_forward,pull_request,required_status_checks`, 0 aprovações pedidas, `updated_at`
  `2026-08-21T02:42:54.187-03:00`, igual ao de antes.
- **`Access-Control-Allow-Origin` em produção, `curl -I`, 21:40 UTC:** ausente em `/` dos dois endereços, em `/painel` (307) e em
  `/robots.txt` (200). Às 21:50 UTC, ausente também numa resposta 404. Arquivo estático não medido.
- **Agenda da Vercel:** não verificada. Às 21:50 UTC a primeira execução (`/eventos`, 23h UTC) ainda não tinha chegado.
- **Recusas da barreira:** 6 comandos meus, todos de leitura. Um `gh api` do conjunto de regras com o endereço por marcador, refeito uma
  vez com o endereço por extenso, na forma da lista; três buscas de texto que citavam `gh api` ou a pasta dos ganchos, trocadas pela
  ferramenta de busca ou abandonadas; um `sha256sum` da configuração, dispensado porque a conferência do ambiente já o mostra; e a
  procura da credencial do protótipo fora de `prototipo/`, abandonada. Essa procura fica para a tarefa 5.1.
- **Documentação lida por agente de leitura de páginas:** GitHub (aprovação, ambientes, regras, permissões) e Supabase (chaves, sessões,
  exclusão, tokens). As permissões de incorporar e de abrir PR vieram de resumo, e não de texto literal.

## Líder técnico — tarefa 1.1, o registro, 23/12/2026

Escrito antes da primeira linha de código: `git diff main --stat -- src tests scripts supabase` sem saída.

**1. A entrega final da `banco-sempre-acordado`** (fonte: ponte, `historico/2026-12-23-1835-banco-sempre-acordado-entrega-final.md`):

> **Estado:** incorporada à `main`, com o CI verde nos quatro jobs
>
> Branch `main` · HEAD `03a0b613a06294f356b444d83788009e5327c46f` · PR 44 incorporado em 23/12/2026, 21:06:59 UTC
> Antes do merge: `headRefOid` `ddd00559379877cea6f64f2260319a2a4a19fcdf`, igual ao aprovado, base `main`, CI verde.
>
> Job do CI da `main` (execução 51438237512): Verificacoes, verde, 25m44s; Tipos do banco, verde; Build para a barreira da chave,
> verde; Chave fora do pacote, verde.

A aprovação do gestor (fonte: `historico/2026-12-23-1810-banco-sempre-acordado-portao-2-aprovado.md`):

> **Portão 2 aprovado pelo gestor no sha `ddd00559379877cea6f64f2260319a2a4a19fcdf`** (PR 44).

**2. A primeira execução da agenda da Vercel: não verificada.** Era a de `/eventos`, às 23h UTC de 23/12/2026, e só se vê no painel. O
gestor a leva ao Gabriel com os passos do lançamento da R2. Com o site não publicado, `/eventos` responde 307 para `/`: ela não lê o banco.

**3. O Portão 1** (fonte: ponte, `para-o-dev.md`, 23/12/2026 20:55, com cópia em
`historico/2026-12-23-2055-seguranca-do-painel-portao-1-aprovado.md`):

> **Portão 1 aprovado pelo gestor**, com a proposta de 14 tarefas na branch `claude/project-thread-phawzu`, sobre a `main` em `03a0b61`.

As decisões do gestor:

> - **Q1 (a).** A R3 em seis changes, na ordem da proposta. Ajuste pela direção do Gabriel abaixo: a `aceite-da-r3` vai para o fim, junto com os lançamentos, e não segura as changes seguintes.
> - **Q5 (a).** Permissão coluna a coluna para a autoria, com a recusa vista.
> - **Q6 (a).** Na mesma `0018`, a diretoria só altera a `situacao` das mensagens. A LB-12 sai da §6 só com a conferência do `guardiao-appsec` nesta change.
> - **Q7 (a).** Descrição de evento com 2.000 caracteres e local com 200, no banco e no servidor; endereços com 2.000, só no servidor. O `corpo` e a `imagem_url` das notícias ficam fora até a `painel-de-noticias`.
> - **Q8 (a).** O edital como arquivo vira change própria, depois do login. O PLANO muda nesta change.
> - **D9:** o `dev-dados` escrevendo em `scripts/` e em testes nesta change está aceito, registrado no relatório.

As decisões do Gabriel:

> Pergunta do gestor, 23/12/2026 20:45: "Você aceita as três recomendações: chave criada só no dia de usar, segunda conta para os agentes com a sua aprovação em cada PR, e a frase do item 3?" A frase do item 3 era: "aceito a LB-22 e a LB-34 em aberto até a entrar-no-painel, voltando a bloquear se houver conta em produção antes".
>
> Resposta do Gabriel, 23/12/2026 20:46, literal:
>
> "Como a diretoria nao responde e acho que vao ficar um tempo sem responder. e eu estou dando uma agilizada/corrida nesse projeto pra finalizarmos logo, acho que vale a gnt ir adiantando o maximo, principalmente nessas pausas que estamos fazendo entre as "entregas" que tinhamos separado em algumas entregas, a gnt nao focar tanto nisso agora e buscar focar depois sabe? mas assim, ainda assim é bom ir entregando de uma forma esperando que eles vao responder a gnt em algum momento antes de finalizarmos e precisamos entregar algo sabe? por exemplo das imagens das noticias nao irem agora, eu acho valido pq isso só vai quando a area de adm estiver pronta e eles podem nos responder antes disso por exemplo, mas se n responderem, a gnt já implementa depois sabe? Entao vamos seguir, eu aprovo sim suas recomendaçoes"
>
> Valem então **Q2 (a)**, **Q3 (a)** e **Q4 (a)**, com a frase da Q4 registrada literal na §6 como aceite dele.

A direção sobre o ritmo, como o gestor a aplica:

> - Não paramos mais nas pausas entre as releases. Os lançamentos (R1 e R2) e a `aceite-da-r3` ficam para o fim, juntos, quando a liga responder. As changes de código seguem uma atrás da outra, na ordem do PLANO, com tudo escondido por interruptor como hoje.
> - O que depende da liga continua como hoje: texto provisório, pedido no documento de insumos, e a troca depois. Nada espera a resposta para ser construído.
> - A segurança e os portões não mudam: Portão 1, Portão 2, a dieta e os passos do Gabriel em produção continuam como estão.

**Tarefa 1.2, antes do roteiro: a conta dos agentes precisa ser membro da organização.** O README, em "Renovar o token do GitHub", já diz,
e a documentação do GitHub lida em 23/12/2026 lista, entre os limites do token de granularidade fina, contribuir em repositório de que a
pessoa é só colaboradora externa. O gestor pediu para ver esse caso antes de o roteiro ir ao Gabriel: vai como Q9.

## Líder técnico — depois da tarefa 2.1, 23/12/2026

- **Leituras depois da passagem do `dev-dados`:** só arquivos do escopo do D9; índice vazio; `HEAD` `03a0b61`; 222 commits; `main` remota
  igual; branch ainda sem par no remoto; sem PR; conjunto `21128245` com o mesmo `updated_at`.
- **Conferência do ambiente:** os três arquivos mudados entraram no `ambiente-decidido.txt`, com o diff lido. Ela sai com 1 só pela chave
  real no `.env`, que o Gabriel troca. **A tarefa 2.1 fica aberta por esse critério.**
- **Parada:** a spec `equipe-de-agentes` diz que, com a chave no arquivo, "o próximo agente não é chamado". A 3.1 espera. Vai ao gestor
  como Q10, com a ordem nova da prova do D8: como escrita, ela não prova mais nada, porque o script recusa a chave do `.env` antes de
  perguntar ao banco.
- **Recusas da barreira, mais quatro:** uma leitura minha do `git status` com a opção `-c`, refeita sem ela; duas escritas minhas destes
  documentos pelo terminal, recusadas pelo texto que levavam, e feitas pelas ferramentas de edição; e a que o `dev-dados` relatou, num
  comando cujo texto citava o Git, também trocada pela ferramenta de escrita.

## Líder técnico — Q9 e Q10 decididas pelo gestor, 23/12/2026 21:25

Fonte: ponte, `para-o-dev.md`, com cópia em `historico/2026-12-23-2116-seguranca-do-painel-q9-e-q10-decididas.md`. Literal:

> - **Q9 (a).** A conta dos agentes entra como membro comum da organização, com escrita só no portal, e a `main` passa a exigir também a revisão do dono do código, com o Gabriel como dono de tudo no `.github/CODEOWNERS` novo, inclusive do próprio `CODEOWNERS`. O `guardiao-appsec` confere na 5.x que nenhuma aprovação da conta dos agentes basta para incorporar.
> - **Q10 (a).** O roteiro vai em duas vezes: a parte 1 (a chave) agora; as partes 2 e 3 (conta, token e regra da `main`) antes de abrir o PR. Até a parte 1 estar feita e confirmada, nenhum agente é chamado, como a spec manda; nada de exceção na conferência.
> - **A prova em nova ordem** (contagem antes, apagar a chave antiga, contagem depois) está aprovada. A primeira contagem é a que mostra que a chave copiada era a certa.

A correção no roteiro, já feita:

> - Na parte 3, troque "Se preferir, o líder técnico faz esta parte no seu Chrome" por **"Se preferir, o gestor faz esta parte no seu Chrome, com a sua permissão"**. A regra da `main` limita justamente o que os agentes do repositório fazem; quem ela limita não pode ser quem a muda.
> - O resto do roteiro pode ir como está. Mande agora ao Gabriel só a parte 1, com o "Antes" (passos 1 a 7), e guarde as partes 2 e 3 para antes do PR. Se a parte 2 ou 3 mudar daqui até lá, volta a mim.

## Líder técnico — a chave de produção fica, 23/12/2026 21:20

Fonte: ponte, `para-o-dev.md`, com cópia em `historico/2026-12-23-2120-seguranca-do-painel-chave-fica.md`. A parte 1 do roteiro, mandada
ao Gabriel às 21:08, está cancelada, e isso foi dito a ele. Mensagem dele ao gestor, 23/12/2026 21:15, literal:

> "nao, eu acabei de criar chave nova cara. nao quero criar mais. vamos até o final com elas. no final a gnt exclui. eu aceito essa vulnerabilidade. E aí até pelo menos a primeira entrega em produçao ali para a liga, vamos manter essa chave. Nessa entrega vc me pergunta se quero manter ela ou nao até a proxima entrega, e isso até o final quando entregarmos tudo"

As decisões do gestor, literais:

> - **A chave secreta de produção continua no `.env`**, como risco aceito pelo Gabriel, no lugar da Q2 (a). Nenhuma chave nova, nenhuma chave apagada agora. No fim do projeto, as chaves são excluídas.
> - **A linha da §6** ("Chave secreta de produção no `.env`") ganha o aceite novo, literal, com a regra dele: vale pelo menos até a primeira entrega em produção para a liga; em cada entrega em produção, o gestor pergunta ao Gabriel se ela fica até a entrega seguinte; isso se repete até a entrega final, quando a chave é excluída. O prazo da linha deixa de ser "R3, `seguranca-do-painel`". O aceite antigo e a ampliação de 20/12 ficam no histórico da linha.
> - **Antes de tudo, pergunte ao Gabriel se ele fez os passos 2 e 3** da parte 1. Se criou a `ci` e a pôs no GitHub, fica assim: as duas valem até o fim. Se criou a `ci` e não a pôs no GitHub, recomende apagá-la no Supabase, porque ela não está em uso e apagar não é criar; o CI segue com a de hoje. Registre o que ele disser.
> - **A Q3 (a) e a Q4 (a) continuam valendo.** As partes 2 e 3 do roteiro (conta dos agentes, token e regra da `main`, com a correção da parte 3) vão ao Gabriel antes do PR, como decidido.
>
> A conferência do ambiente não pode continuar parando os agentes por uma chave que o Gabriel decidiu manter. Ela passa a aceitar essa linha do `.env` como exceção com nome, apontando para o aceite novo, e a mostrar o aviso em toda passagem, como os outros riscos aceitos. Qualquer outra chave real em arquivo continua reprovando.

**Q11, decidida pelo líder técnico, por delegação do gestor ("decisão sua, com o mínimo de retrabalho"):**

- A exceção é uma linha do `ambiente-decidido.txt` da change (`chave SUPABASE_SERVICE_ROLE_KEY .env  # <o aceite>`). Só esse nome, nesse
  arquivo, uma vez só. Retirar o aceite é não escrever a linha na change seguinte.
- Os três scripts de produção continuam a usar só a chave do terminal. Deixam de parar por causa da linha aceita do `.env`, que ignoram com
  aviso: sem isso, a contagem de uma release seria impossível com a chave guardada.
- Proposta, design (D1, D8), specs e tarefas ajustados por mim. Continuam 14 tarefas.
- **A passagem do `dev-dados` que faz esse ajuste** é a única com a conferência em 1, e só por essa linha: é ela que a corrige.

**Resposta do Gabriel sobre a chave `ci`:** pendente.

## Líder técnico — depois das tarefas 4.1 e 4.2, 23/12/2026

- **Leituras depois da passagem do `dev-dados`:** arquivos no escopo, mais `tests/banco/ciclo-de-vida.test.ts`, que é o teste da escrita;
  índice vazio; `HEAD` `03a0b61`; 222 commits; `main` remota igual; branch ainda sem par no remoto; sem PR; conjunto `21128245` com o
  mesmo `updated_at`. O contrato, a escrita e a data foram lidos no diff.
- **A conferência do ambiente saiu com 1 nessa leitura**, por uma edição minha, e não do agente: o `CLAUDE.md` da tarefa 6.1, escrito
  enquanto ele trabalhava e ainda sem linha no registro. Registrado o sha256, ela foi rodada de novo antes do agente seguinte.
- **Desvios a levar ao gestor:** a regra 8 e o ciclo do `CLAUDE.md` mudaram além da regra 11 que a tarefa cita, para dizer que a `main`
  exige a aprovação do Gabriel; e o contrato não usa o Zod que o `PADROES-DE-CODIGO.md` §4 pede, porque seria dependência nova, e a
  proposta não prevê nenhuma. Fica para a change da primeira tela.

## Líder técnico — depois das tarefas 5.1 a 5.3 e da 6.1, 23/12/2026

- **Leituras depois da passagem do `qa-acessibilidade`:** arquivos no escopo dele (`tests/` e `playwright.config.ts`, que a 5.2 pede);
  índice vazio; `HEAD` `03a0b61`; 222 commits; `main` remota igual; branch ainda sem par no remoto; sem PR; conjunto `21128245` com o
  mesmo `updated_at`; conferência do ambiente com 0. Os testes novos foram lidos.
- **Teste existente mudado pelo agente:** `chaves-do-banco.test.mjs` exigia a chave vazia no `.env.example`. A 6.1 põe ali o valor de
  prova, e o teste passa a exigir exatamente esse valor. É mais estreito do que aceitar qualquer texto.
- **6.1 escrita:** `SEGURANCA.md` 3.22, PLANO, README, `DADOS-PESSOAIS.md`, `EQUIPE-DE-AGENTES.md` (a aprovação do Gabriel, além do que a
  tarefa cita), `CLAUDE.md`, o comentário do `ci.yml`, o `.env.example` e o `.github/CODEOWNERS`. **Fica aberta** até o Gabriel rodar o
  `git add .env.example`, e até as linhas da §6 terem o destino dito pelo guardião.
- **A LB-12, a LB-32, a LB-33 e a linha do token ficam nos riscos em aberto** até a conferência do guardião nesta change.
- **Para a `entrar-no-painel`:** a guarda `exigirPapelDaDiretoria` precisa ser a primeira instrução de cada ação e rota, com `await`, fora
  de `try`, importada com o próprio nome; outra forma reprova.

## Líder técnico — conferência final na máquina, 23/12/2026 (tarefa 7.1)

Todos com código 0: `npm run verificar` · `npm test` (81 arquivos, 3.826 testes) · `npm run test:banco:local` (606 testes, 630 células, 463
fatos) · `npm run test:banco` (606 testes, 630 células: 120 de permissão e 510 de recusa) · `npm run banco:rls` (projeto de teste, 463 fatos) ·
`npx playwright test --trace off` (929 passaram, 28 pulados por condição dos testes antigos) · `openspec validate --all --strict` (19 de 19).
Commit parcial `7da125a`, enviado à branch, sem o `.env.example`, que é do Gabriel.

## Líder técnico — menos PRs para a `main`, 23/12/2026

Fonte: ponte, `para-o-dev.md`, com cópias em `historico/2026-12-23-2125-seguranca-do-painel-acrescimo-menos-prs.md` e
`historico/2026-12-23-2325-seguranca-do-painel-acrescimo-itens-do-gabriel.md`. A das 21:25 só foi lida às 23:20. Por isso o líder técnico
pediu ao Gabriel, às 23:17, os passos do PR; às 23:20, disse a ele que a conta e a regra da `main` ficam para depois.

Mensagem do Gabriel ao gestor, 23/12/2026 21:19, literal:

> "O pr pra main é muito demorado tbm. vamos diminuir esses prs pra main pq cada um demora 20 minutos.. e isso é tempo de desenvolvimento gasto. entao vamos aumentar as entregas, acumular mais antes de mandar pra main"

Como o gestor a aplica, literal:

> - **Um PR para a `main` a cada grupo de changes**, e não a cada change. A change continua sendo a unidade de proposta e revisão: Portão 1, dieta de 15 tarefas, `revisor` e `guardiao-appsec` por change, como hoje.
> - **Fim de cada change, sem PR:** a suíte inteira na máquina (`npm run verificar`, `npm test`, `npx playwright test`, os de banco e o `openspec validate`), o archive, o commit e o push da branch, e um **Portão 2 local** na ponte, com o sha e essa evidência. Eu aprovo esse sha, e a change seguinte começa na mesma branch, a partir dele.
> - **Fim do grupo:** aí o PR, o CI uma vez só, a prévia com o P23, as partes do Gabriel que forem "antes do PR", e o **Portão 2 do grupo** no sha final com o CI já verde. Merge preso a esse sha, como hoje.
> - **O grupo fecha** quando houver passo em produção que não pode esperar, quando um portão pedir o CI ou a prévia para decidir algo, ou depois de três changes, o que vier primeiro. No Portão 1 de cada change, diga se ela entra no grupo aberto ou o fecha.
> - **Primeiro grupo:** a `seguranca-do-painel` e a `entrar-no-painel` juntas, porque são a segurança e o login. A migração `0018` vai a produção depois do merge do grupo, como passo do Gabriel; nada depende dela antes de existir conta.
> - **Junto, uma Qn no Portão 1 da `entrar-no-painel`:** o que dá para cortar no tempo do CI sem afrouxar nada, por exemplo dividir os testes de ponta a ponta em jobs paralelos (o repositório é público, sem custo de minutos), com o job `Verificacoes` continuando a ser o único que a regra da `main` exige, para não pedir passo no painel. Traga o ganho medido e o custo.

O acréscimo das 23:25, literal:

> - **Agora, do Gabriel, só os itens 1 e 2:** a resposta sobre a chave `ci` e o `git add .env.example`. Ele responde direto a você.
> - **Os itens 3 e 4** (a conta dos agentes, o token e a regra da `main`) ficam para o fim do grupo, antes do PR, quando você já vai estar parado. Mande de novo nessa hora, iguais, a não ser que algo mude; se mudar, vem a mim antes. A parte 4 continua podendo ser feita por mim no Chrome dele.
> - **A 2ª rodada do `revisor` e do `guardiao-appsec`** sobre as ressalvas desta change não precisa esperar a regra da `main`: rode agora, só no diff das correções. A conferência da regra e da conta nova entra no Portão 2 do grupo.
> - Depois disso, o commit, o push da branch e o **Portão 2 local** na ponte, com o sha e a evidência da suíte inteira na máquina. Para e espera a minha aprovação antes de começar a `entrar-no-painel` na mesma branch.

Por isso, a tarefa 1.2, a 7.3 e a linha do token na §6 ficam abertas para o grupo.

## Líder técnico — Q12 a Q14 e a chave `ci`, 23/12/2026

Fonte: ponte, `para-o-dev.md`, etapa das 23:40 com o acréscimo das 23:50; cópias em
`historico/2026-12-23-2340-seguranca-do-painel-q12-a-q14-decididas.md` e `historico/2026-12-23-2350-seguranca-do-painel-acrescimo-chave-ci.md`.
As perguntas, com as opções, estão em `historico/2026-12-23-2328-seguranca-do-painel-q12-a-q14.md`. Decisões do gestor, literais:

> - **Q12 (a).** Está autorizada a 3ª rodada do `revisor` e a 3ª passagem do `guardiao-appsec`, cada uma numa invocação nova, só no diff `7da125a..085eb3f` mais o `.env.example`. Achado de texto que não bloqueia vira desvio no relatório, sem 4ª rodada.
> - **Q13: sem nova pergunta ao Gabriel agora.** Leio a frase dele das 21:15 ("vamos até o final com elas. no final a gnt exclui. eu aceito essa vulnerabilidade", com a pergunta em cada entrega) como substituindo as duas condições antigas: o ponto em que elas bloqueavam vira o ponto em que eu pergunto. Registre assim na §6, como leitura do gestor, com a frase dele literal ao lado. Em cada entrega em produção, a minha pergunta a ele diz explicitamente se já há conta, dado pessoal ou página no ar lendo o banco de produção. Vou contar isso a ele em uma linha; se ele discordar, volta a você.
> - **Q14 (a).** A forma nova (um PR por grupo) entra no `CLAUDE.md`, no `EQUIPE-DE-AGENTES.md` e no PLANO na `entrar-no-painel`, como a primeira tarefa de documento. Até lá, vale o que está nas pontes.
> - **Desvios aceitos:** o contrato de escrita sem o Zod, com destino na `painel-de-noticias`; o `CLAUDE.md` e o `EQUIPE-DE-AGENTES.md` já dizendo que a `main` exige a aprovação do Gabriel, que passa a ser verdade antes do PR do grupo; o teste do `.env.example` exigindo o valor de prova.
> - **Sobre a `0018` e os limites novos:** a última contagem de produção, de 21/12, deu 0 em tudo, eventos incluídos. Se algo mudar até a migração, a contagem do Gabriel antes dela mostra.

O acréscimo, literal:

> O Gabriel pediu ao gestor, 23/12/2026 23:29, literal: "faça essa parte por mim". Conferi no Chrome dele, numa aba nova, sem revelar valor nenhum:
>
> - **Supabase, produção** (`yrmingntgzsojwnqfhmn`, _API Keys_): uma chave secreta só, `default`. **Não existe chave `ci`.** No projeto de teste, também só a `default`.
> - **GitHub, ambiente `chave-de-servico-da-main`:** o segredo `SUPABASE_SERVICE_ROLE_KEY` com a última atualização em 19/12/2026 00:32, sem mudança.
> - Logo, os passos 2 e 3 da parte 1 não foram feitos, e não há nada para apagar. Registre assim, como resposta à sua pergunta 1.
>
> **`.env.example`:** conferi no disco, sem mostrar valores, que a única linha de variável que muda é `SUPABASE_SERVICE_ROLE_KEY`, com exatamente o valor de prova, mais comentários; as duas menções a `sb_publishable_` e `sb_secret_` são só os prefixos, em comentário. O `git add` continua com o Gabriel: o terminal não aceita digitação por controle remoto, e um `git add` rodado do meu lado pode deixar trava no `.git` dele.

- **Q13 na §6, no README e no PLANO:** o texto diz que é leitura do gestor, com a frase do Gabriel ao lado, e que as duas condições voltam se
  ele discordar. As exigências de confirmação escrita viraram a pergunta do gestor, com a resposta registrada.
- **Chave `ci`:** não existe. Quem conferiu foi o gestor, no painel; o líder técnico não viu o painel.
- **`.env.example`:** adicionado ao índice, visto às 23:33. O líder técnico não o adicionou.

## Líder técnico — archive, 23/12/2026

- `openspec archive` com código 0: 13 requisitos acrescentados e 3 alterados, em cinco specs; propósito da `escrita-de-conteudo` escrito.
- A validação das specs juntas falhou depois dele: o requisito da incorporação, na `equipe-de-agentes`, passou de 500 caracteres. Ele foi
  dividido em dois, antes e depois da incorporação, com as mesmas frases e os mesmos cenários; só o nome de um cenário mudou. O pedaço
  arquivado da change fica como estava. Nenhum agente releu essa divisão. Depois dela, a validação dá 19 de 19.
- Os caminhos desta change na `SEGURANCA.md` apontam para a pasta arquivada.
- Ficam abertas, para o fim do grupo com a `entrar-no-painel`: as tarefas 1.2 e 7.3.
