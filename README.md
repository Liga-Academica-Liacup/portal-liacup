# Portal LIACUP

Site institucional da **Liga Academica Multiprofissional de Cuidados Paliativos** da Universidade
de Brasilia (FCTS · Campus UnB Ceilandia).

Se voce esta lendo isto porque assumiu o projeto e nao conhece ninguem do time anterior: este
arquivo foi escrito para voce. Ele responde o que e o portal, como rodar, como testar, como
publicar, onde estao as decisoes e o que fazer quando alguma verificacao reclamar.

> **Estado atual: R0, a reorganização do projeto.** O que está no ar é uma página provisória com
> a logo e a frase "Portal em construção". Ela existe só para provar que o caminho do código até o
> ar funciona, e fica no ar até o lançamento da R1. As páginas de verdade — Sobre, Projetos,
> Equipe, Notícias, Processo seletivo — ainda não foram construídas. O que já está pronto por
> baixo: a fundação técnica, o CI, os componentes de base e a camada de dados do Supabase.
> O plano das releases está em
> [`docs/PLANO-DE-DESENVOLVIMENTO.md`](docs/PLANO-DE-DESENVOLVIMENTO.md).

---

## O que voce precisa instalar antes

| Ferramenta                    | Versao minima    | Para que                                  |
| ----------------------------- | ---------------- | ----------------------------------------- |
| [Node.js](https://nodejs.org) | **22**           | Roda o projeto. A versao esta no `.nvmrc` |
| [Git](https://git-scm.com)    | qualquer recente | Baixa e versiona o codigo                 |

Confira com `node -v`. Se aparecer algo menor que 22, instale a versao 22 antes de continuar.

## Como rodar

```bash
git clone <endereco-do-repositorio> portal-liacup
```

```bash
npm install
```

```bash
npm run dev
```

Abra <http://localhost:3000>. **`npm run dev` e o unico comando para trabalhar no projeto.**

## Como testar

```bash
npm run verificar
```

Roda as **oito** verificacoes em sequencia — artefatos gerados, acoes presas, specs do OpenSpec,
tipos, analise estatica, formatacao, tokens e chave de servico — e para na primeira que falhar.

```bash
npm test
```

```bash
npm run test:e2e
```

Na primeira vez, o teste de ponta a ponta pede que voce instale os navegadores. Ele diz o comando:
`npx playwright install chromium webkit`. O Chromium roda as sete larguras; o WebKit, que é o motor
de todo navegador do iPhone, roda as páginas em 390 e 1280 px (`homologacao-r1`). A mesma
conferência roda antes de `npm run prints:site` e `npm run prints:prototipo`, que só usam o
Chromium: eles também pedem o WebKit (cerca de 60 MiB, baixado uma vez).

O teste de ponta a ponta compila o site uma vez e sobe cinco processos: o banco falso, na porta 3990,
que responde no lugar do banco e só nesta máquina, e quatro servidores do site. Na 3000, o site
publicado, e na 3001, não publicado, os dois com a R2 desligada; na 3003, publicado, e na 3004, não
publicado, os dois com a R2 ligada. No fim, o teste sobe mais um
site, na 3005, e usa as portas 3991 e 3992 para adiantar o relógio. Antes de rodar, as oito
portas precisam estar livres: feche o `npm run dev` e qualquer `npm start`. Se uma
das cinco primeiras estiver ocupada, o teste usa o servidor que já está aberto em vez de compilar o site de novo,
e pode passar testando uma versão antiga do código.

**O login do painel tem a própria suíte**, porque precisa de contas de verdade, e o teste acima usa um banco
falso, sem contas:

```bash
npm run test:painel:local -- --parte=juntos
npm run test:painel:local -- --parte=em-serie
```

São duas partes, uma depois da outra, como no GitHub: num comando só, a suíte encosta no limite de 10 minutos e pode falhar no
encerramento.

Para rodar só alguns arquivos dessa suíte, diga o nome inteiro de cada um, sem pasta:

```bash
npm run test:painel:local -- --arquivo=a-edital.painel.ts --arquivo=foto.sozinho.painel.ts
```

A conferência de que nada ficou no banco roda por último, se os testes que rodam juntos passarem. Nome errado ou repetido, `--parte` junto e o `--arquivo` no
`npm run test:painel` são recusados, com código 2, antes de qualquer coisa rodar. **Verde aqui não é verde da suíte:** a última linha diz que foi só uma parte, e quem
roda tudo é o GitHub, no pedido de mudança. Nesse modo, ninguém cobra os links de senha: se o arquivo pedido é um que pede links, como o
`recuperar.painel.ts`, e nenhum link foi pedido, a conferência escreve "não conferido" e aceita. Enquanto ela roda, não rode o `npm run verificar`, que leria a cópia do site que ela apaga.

Cada execução do `npm run test:painel:local` sobe um banco na sua máquina, com o Docker, compila uma cópia do site, cria contas com senha sorteada, entra, erra, sai e
apaga tudo no fim. `npm run test:painel` faz o mesmo no projeto de **teste**, com as chaves de teste do `.env`; entre duas
execuções dela, espere um minuto, porque o serviço de contas recusa quem pede demais. Os dois comandos recusam o endereço de
produção antes de qualquer pedido, e nenhum grava print, vídeo nem o que foi digitado.

## Todos os comandos

| Comando                     | O que faz                                                                          |
| --------------------------- | ---------------------------------------------------------------------------------- |
| `npm run dev`               | Sobe o projeto para trabalhar                                                      |
| `npm run build`             | Gera a versao de producao                                                          |
| `npm start`                 | Sobe a versao ja compilada                                                         |
| `npm run verificar`         | As oito: artefatos + acoes + specs + tipos + analise + formatacao + tokens + chave |
| `npm run verificar:tipos`   | So a verificacao de tipos                                                          |
| `npm run lint`              | So a analise estatica                                                              |
| `npm run formatar:check`    | Confere formatacao sem alterar arquivo                                             |
| `npm run formatar`          | Corrige a formatacao                                                               |
| `npm run verificar:tokens`  | Procura cor e medida escritas a mao                                                |
| `npm run verificar:specs`   | Valida specs e changes com o OpenSpec do projeto, sem telemetria                   |
| `npm test`                  | Testes de unidade                                                                  |
| `npm run test:watch`        | Testes de unidade, reexecutando ao salvar                                          |
| `npm run test:e2e`          | Ponta a ponta: 7 larguras no Chromium, WebKit em 390 e 1280, janelas de 320 e 640  |
| `npm run test:painel:local` | O login do painel com contas de verdade, num banco criado na hora. Pede o Docker   |
| `npm run test:painel`       | O mesmo, no projeto de teste, com as chaves de teste do `.env`                     |
| `npm run test:desempenho`   | Lighthouse contra a versao compilada                                               |
| `npm run prints:site`       | Prints das paginas da lista unica em 390 e 1280 px, depois do `build`              |

---

## Quando uma verificacao falha

Nenhuma destas verificacoes existe para atrapalhar. Cada uma impede um problema especifico. Se uma
delas reclamar, ela esta fazendo o trabalho dela.

### `verificar:tipos` reclamou

**O que checa:** que os tipos batem, e que a caixa dos caminhos de import esta correta.

**Por que existe:** o Windows ignora maiuscula e minuscula em nome de arquivo; o Linux, onde o CI
roda, nao ignora. Um import escrito `componentes/Ui/Botao` funciona na sua maquina e quebra no CI.

**O que fazer:** a mensagem diz o arquivo e a linha. Se for caixa de import, corrija para bater
exatamente com o nome do arquivo.

### `lint` reclamou sobre `import/no-restricted-paths`

**O que checa:** a regra de dependencia entre camadas da secao 1 de `docs/PADROES-DE-CODIGO.md`.

**Por que existe:** e o que impede o projeto de virar um novelo. Se cada pedaco puder importar de
qualquer outro, em seis meses ninguem consegue mexer em nada sem entender tudo.

**O que fazer:** a mensagem diz qual camada tentou importar de qual. As regras principais:

- `componentes/ui` nao conhece feature, banco nem rota — recebe props e desenha;
- **uma feature nunca importa de outra** — duas features que precisam conversar conversam pela
  rota que as compoe, em `src/app/`;
- `lib` nao importa de `features`, `componentes` nem `app`.

Voce **nao** precisa registrar nada ao criar uma feature nova: a protecao dela e gerada sozinha.

### `verificar:tokens` reclamou

**O que checa:** cor ou medida escrita a mao fora de `src/estilos/tokens.css`.

**Por que existe:** uma cor solta num componente e uma cor que ninguem mais encontra quando a
identidade muda. Token e o unico lugar onde cor e medida moram.

**O que fazer:** a mensagem diz o valor encontrado **e qual token usar no lugar**. Se o valor
realmente nao existir como token, crie um em `tokens.css` — criar token novo e permitido; alterar
o valor de um token existente, nao.

### `formatar:check` reclamou

**O que fazer:** rode `npm run formatar`. Nao ha discussao de estilo neste projeto.

### `test:e2e` reclamou de rolagem horizontal

**O que checa:** que nenhuma pagina gera barra de rolagem lateral em 360, 390, 430, 480, 768, 1024
e 1280 px.

**Por que existe:** a maior parte do publico chega pelo celular, vindo do Instagram. Rolagem
lateral no celular e o defeito que mais irrita e o mais facil de nao perceber no computador.

**O que fazer:** a mensagem diz **qual largura** falhou. Geralmente e um elemento com largura fixa
onde deveria haver largura maxima.

### `test:e2e` reclamou de acessibilidade

**O que checa:** o axe-core roda sobre a pagina e nao pode acusar nenhuma violacao.

**Por que existe:** este e um site de saude, lido por pessoas idosas, por pessoas em sofrimento e
por pessoas com deficiencia. Acessibilidade e requisito de entrega, nao polimento.

**O que fazer:** a saida do axe descreve a violacao e o elemento. Os erros mais comuns sao imagem
sem texto alternativo, campo sem rotulo e contraste insuficiente.

### `test:desempenho` reclamou

**O que checa:** Lighthouse na versao compilada, exigindo desempenho maior ou igual a 90 e
acessibilidade maior ou igual a 95.

**O que NAO fazer:** baixar o limiar em `lighthouserc.json`. Se a nota caiu, alguma coisa piorou —
quase sempre uma imagem grande demais. Corrija a causa.

---

## Como publicar

Nao ha passo manual para a producao. O que entra na `main` vai para o ar sozinho, e toda alteracao proposta ganha
um endereco de pre-visualizacao proprio. Ate o lancamento da R1, o que vai para o ar fica atras do
interruptor `SITE_PUBLICADO`: o publico ve so a pagina em construcao (ver "Variaveis de ambiente").

O modelo de branches é **GitHub Flow**, escrito no
[`docs/ADR-0005-modelo-de-branches.md`](docs/ADR-0005-modelo-de-branches.md). Em uma frase:
**a `main` é sempre publicável, tudo entra por alteração proposta com CI verde, e incorporou está no
ar.**

O fluxo de trabalho, da F01 em diante:

1. crie um branch **a partir da `main`**: `git checkout -b feat/F02-camada-de-dados`;
2. abra uma alteracao proposta (pull request), uma por grupo de changes (o
   `docs/PLANO-DE-DESENVOLVIMENTO.md` diz quais);
3. o CI roda todas as verificacoes automaticamente;
4. revise pelo endereco de pre-visualizacao;
5. com o CI verde e o Portao 2 aprovado pelo gestor, o lider tecnico incorpora. **Com o CI vermelho, o botao de
   incorporar fica bloqueado.** O Portao 2 nao aparece no GitHub: ele e regra de trabalho, e o botao nao o cobra.
6. apague a branch depois de incorporada.

**Se o portal quebrar em produção**: branch `fix/` a partir da `main`, a menor correção possível,
alteração proposta com `URGENTE` no título. O CI verde continua obrigatório — leva minutos, e é o
que impede uma correção apressada de quebrar outra coisa. O procedimento completo está no ADR-0005,
seção 2.4. O `revisor` e o `guardiao-appsec` passam pela correção antes do merge, como em toda
change; o ADR-0005 é anterior ao guardião e não se edita.

> A F00 foi desenvolvida direto na `main`, como excecao de arranque: nao havia CI nem protecao a
> respeitar ainda, e o primeiro CI precisa rodar uma vez para que as verificacoes passem a existir.

### A homologação: o site que a liga revisa antes do lançamento

Desde a change `autonomia-dos-agentes` (16/12/2026, acordo de autonomia do Gabriel), quem atualiza
a homologação é o líder técnico, e só quando o gestor pede na ponte; o link compartilhável continua
com o responsável do projeto, no painel da Vercel. A liga revisa o site
publicado pelo **link compartilhável** da Vercel sobre a prévia da branch `release/1.0.0`, o ambiente
de homologação. A prévia responde `noindex`, e a produção continua mostrando a página em construção.

**Por que um link compartilhável, e não um domínio próprio:** no plano Hobby da Vercel, a Standard
Protection pede login em tudo, menos no domínio de produção; um domínio de homologação também
pediria login, e a liga não tem conta na Vercel. Fonte: documentação da Vercel, _Deployment
Protection_ (https://vercel.com/docs/security/deployment-protection), conferida pelo gestor em
10/12/2026: a Standard Protection protege todos os domínios, exceto os de produção.

**Para atualizar a homologação** com o que está na `main`, a pedido do gestor, o líder técnico roda,
cada comando sozinho, que é como a barreira do Git os libera (o `merge` e o `push` da
`release/1.0.0` só passam com ela como branch atual):

```bash
git switch main
git pull --ff-only
git switch release/1.0.0
git pull --ff-only
git merge --no-ff --no-edit main
git push origin release/1.0.0
git switch main
```

O `pull` da `main` vem primeiro porque o merge do PR acontece no GitHub, e a `main` local fica
atrás: sem ele, a homologação receberia a versão antiga. Logo depois, a entrega na ponte traz a
comparação abaixo com saída vazia.

A primeira atualização depois do merge da `autonomia-dos-agentes` foi do Gabriel, em 18/12/2026, porque a
`release/1.0.0` ainda tinha a barreira velha (`docs/SEGURANCA.md` §5, "Limite da branch sem a barreira
nova"). Desde então, quem atualiza é o líder técnico, quando o gestor pede.

A Vercel gera a prévia nova sozinha, e o link compartilhável continua o mesmo: o Gabriel conferiu depois
da atualização de 18/12/2026.

Ninguém faz commit direto na `release/1.0.0`: ela só recebe a `main`. A branch não tem regra de
proteção no GitHub (Gabriel, 11/12/2026), então nada impede o push direto: a conferência abaixo é
obrigatória. **Antes de mandar o link à
liga**, depois de cada atualização e antes de cada rodada de revisão da liga, confira que a
homologação tem só o que está na `main`:

```bash
git fetch origin
git diff --stat origin/main origin/release/1.0.0
```

Saída vazia: a homologação é igual à `main`. Qualquer linha quer dizer que a `release/1.0.0` mudou
sem passar pela `main`: não mande o link e avise o líder técnico.

**Para gerar o link:** no painel da Vercel, abra a implantação da `release/1.0.0` e use a opção de
compartilhar (_Share_; o nome pode mudar com a interface da Vercel) para copiar o link. **Limite:** um link compartilhável por conta (conferido na tabela de preços da
Deployment Protection da Vercel em 10/12/2026). Criar outro revoga o anterior: isso veio do briefing
da `homologacao-r1` e não foi conferido em documentação da Vercel. Se for assim, quem já recebeu o
link antigo precisa do novo.

**O link é como uma senha:** quem o tem vê o site antes do lançamento, sem login. Mande-o à liga
por mensagem direta, e nunca o escreva num arquivo do repositório, num commit, num PR ou no
relatório de uma change. Se ele vazar, desligue-o no mesmo painel em que o gerou e abra o endereço
antigo numa janela anônima: ele precisa pedir login. Como desligar não foi conferido nesta change;
se o endereço antigo continuar abrindo, avise o líder técnico.

### Configuracao inicial — feita uma vez, pelo responsavel do projeto

Estes cinco passos acontecem nas interfaces do GitHub e da Vercel, **nesta ordem**:

1. **Conectar a Vercel.** Em vercel.com, entrar com a conta do GitHub da liga, _Add New Project_,
   importar o repositorio e aceitar os padroes de Next.js. Isso ja entrega publicacao automatica da
   `main` e pre-visualizacao por alteracao proposta.
2. **Deixar o primeiro CI rodar.** Abra qualquer alteracao proposta e espere terminar.
3. **Proteger o ramo principal.** No GitHub, _Settings › Rules › Rulesets › New branch ruleset_
   para `main`, exigindo alteracao proposta antes de incorporar e exigindo que as verificacoes
   passem — selecionando, pelo nome, a verificacao `Verificacoes` que apareceu no passo 2. A regra
   nao pede aprovacao de outra pessoa, por decisao do Gabriel (26/12/2026; `docs/SEGURANCA.md`, secao 6).
4. **Deixar a lista de dispensa VAZIA.** No ruleset ela se chama _Bypass list_; nas protecoes
   classicas, o equivalente e marcar _Include administrators_. **Este e o passo que decide se a
   protecao vale para quem incorpora**, e e o unico da lista que nao da nenhum sinal quando fica
   errado — a regra aparece ativa, com as caixas certas marcadas, e simplesmente nao se aplica a
   quem tem permissao de administrador. Num repositorio onde so o dono incorpora, uma dispensa de
   administrador e uma protecao que nunca se aplica a nada.

> **A ordem importa e nao e detalhe.** A protecao so pode ser configurada depois que o CI rodou uma
> vez, porque antes disso o GitHub nao sabe quais verificacoes existem: a protecao fica vazia,
> parece configurada e nao barra nada.

5. **Criar os três ambientes dos segredos, um segredo em cada.** No GitHub, _Settings ›
   Environments › New environment_, três vezes:
   - `segredos-da-main`, com um segredo só, `SUPABASE_ACCESS_TOKEN`;
   - `chave-de-servico-da-main`, com um segredo só, `SUPABASE_SERVICE_ROLE_KEY`;
   - `chave-publica-da-main`, com um segredo só, `NEXT_PUBLIC_SUPABASE_ANON_KEY`: a chave pública
     do projeto de produção. É o ambiente da rotina que mantém o banco acordado (Q3 (a) da
     `banco-acordado-e-tipos`, Gabriel, 14/12/2026).

   Nos três, em _Deployment branches and tags_, escolher _Selected branches and tags_ e acrescentar
   só a `main`, sem revisor obrigatório. Nenhum segredo fica em _Settings › Secrets and variables ›
   Actions_ no nível do repositório, e nenhum no nível da organização: segredo de organização chega
   a todo job, e desfaria a separação. Os valores vêm do painel do Supabase, porque segredo do
   GitHub não se lê de volta. Um ambiente por segredo é decisão do Gabriel (Q1 (c) da
   `completar-ci-do-novo-fluxo`, 23/11/2026): o job que recebe um não recebe o outro.

> **O CI tem onze jobs, e só um é exigido: `Verificacoes`.** Em toda alteração proposta e em todo push para a
> `main`, sete jobs rodam ao mesmo tempo, **sem nenhum segredo**, e o `Verificacoes` confere os sete no fim:
>
> | Job                         | O que confere                                                                      |
> | --------------------------- | ---------------------------------------------------------------------------------- |
> | `Conferencias`              | Specs do OpenSpec, tipos, análise, formatação, tokens, testes de unidade e o build |
> | `Banco e painel`            | A suíte de banco e a do painel, num [banco local](#o-banco-local)                  |
> | `Painel, em serie`          | Os testes do painel que rodam um de cada vez, noutro banco local                   |
> | `Ponta a ponta, larguras A` | O site em 360, 430, 768 e 1280 px                                                  |
> | `Ponta a ponta, larguras B` | O site em 390, 480 e 1024 px                                                       |
> | `Ponta a ponta, em serie`   | O motor do iPhone e os estados das páginas da R2                                   |
> | `Desempenho`                | O Lighthouse e os prints das páginas, anexados por 7 dias                          |
>
> **O `Verificacoes` ficou vermelho?** Se outro job também está vermelho, abra esse outro: é ele que diz o que quebrou. Se só o
> `Verificacoes` está vermelho, a conta não fechou: ele soma os testes das três partes de ponta a ponta, e os das duas
> partes do painel, e compara com cada suíte inteira, para nenhum teste sumir na divisão. A mensagem dele diz a parte ou o projeto que falta.
>
> **Ao mexer na divisão:** job novo entra na lista `needs` do `Verificacoes`; projeto novo do Playwright entra em um job só, e o do
> painel, em uma parte de `scripts/testar-painel/partes.mjs`; e o número de testes pulados de propósito fica em `scripts/partes-do-ci/funcoes.mjs`, e muda junto com o teste que o muda.
>
> Os três restantes rodam **só no push para a `main`**, depois do merge:
> `Build para a barreira da chave`, sem segredo, compila o site e anexa o resultado;
> `Tipos do banco`, no ambiente `segredos-da-main`, confere os tipos do banco contra o esquema; e
> `Chave fora do pacote`, no ambiente `chave-de-servico-da-main`, baixa o build anexado, sem
> instalar nenhuma dependência, e procura a chave de serviço nele. Eles rodam depois do merge de
> propósito: assim o segredo só chega a código que já passou por revisão, e o GitHub recusa os
> ambientes a qualquer outro ramo (`docs/SEGURANCA.md` §5). O preço é que esses resultados só
> aparecem na `main`; se um deles ficar vermelho, a correção é imediata. Na alteração proposta, os
> três aparecem como pulados, e isso é o esperado.
>
> **Há mais dois fluxos, fora do CI. O primeiro é o `Banco acordado`** (`.github/workflows/banco-acordado.yml`,
> desde a `banco-acordado-e-tipos`). Ele roda todo dia, por agenda, e pelo botão de execução
> manual, sempre sobre a `main`, no ambiente `chave-publica-da-main`, sem instalar nenhuma
> dependência. Não roda em alteração proposta nem em push: ali ele não aparece, nem como pulado. O
> que ele faz, e o que fazer quando fica vermelho, está em
> [Quando o site fica esquisito num domingo](#quando-o-site-fica-esquisito-num-domingo).
>
> O segundo é o `Aviso de dependencias` (`.github/workflows/aviso-de-dependencias.yml`, desde a
> `aviso-semanal-de-dependencias`). Ele roda às segundas-feiras e pelo botão manual, sempre sobre a
> `main`, sem ambiente, sem segredo e sem instalar nada. Também não aparece em alteração proposta. Está em
> [O aviso semanal de segurança dos pacotes](#o-aviso-semanal-de-segurança-dos-pacotes).

**Depois de configurar, teste — e olhe TRES coisas, nao uma.** Crie um branch, quebre alguma coisa
de proposito, abra uma alteracao proposta e confira:

| #   | Onde olhar                                                         | O que significa                                                                                        |
| --- | ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------ |
| ①   | O botao de incorporar esta **bloqueado**?                          | Se estiver, e o unico dos tres sinais que ja e boa noticia                                             |
| ②   | O check `Verificacoes` tem a etiqueta **"Required"**?              | **Nao tem** → a protecao existe mas nao exige o check                                                  |
| ③   | Aparece **aviso de que voce esta passando por cima de uma regra**? | **Aparece** → a regra vale para outras pessoas e **nao para voce**: a lista de dispensa nao esta vazia |

**O botao sozinho nao basta**, e este e o ponto do quadro. Uma protecao que nao exige o check e uma
que dispensa administradores produzem **o mesmo botao verde e clicavel**, e se consertam de formas
diferentes: a primeira selecionando a verificacao, a segunda esvaziando a lista de dispensa. Quem
testa sendo dono do repositorio esta na pior posicao possivel para notar a diferenca — se o botao
abrir, e preciso saber se abriu porque a regra nao existe ou porque ela nao se aplica a voce.

Se der para incorporar com o CI vermelho, a protecao nao esta valendo — e todo o resto e decoracao.

> **Estado conferido em 26/08/2026**: ruleset `main-protegida`, **Active**, alvo `main`, 4 regras,
> **lista de dispensa vazia**. As protecoes classicas estao desligadas — os dois mecanismos coexistem
> na interface do GitHub, e procurar no lugar errado devolve "nao configurado" para um repositorio
> protegido. Se for conferir, olhe **Rules › Rulesets**, nao so _Branches_.

### Alteracao vinda de fork e propostas simultaneas

- **Fork:** nenhuma alteracao proposta recebe segredo, venha de fork ou de branch do proprio
  repositorio. A garantia e que cada segredo fica so no seu ambiente (`segredos-da-main`,
  `chave-de-servico-da-main` e `chave-publica-da-main`), que o GitHub so entrega a `main`, e nenhum
  no nivel do repositorio nem no da organizacao (passo 5 acima). Os fluxos `Banco acordado` e
  `Aviso de dependencias` nao rodam em alteracao proposta, e o segundo nao usa segredo nenhum. O conteudo do
  `ci.yml` ajuda, porque o `Verificacoes` nao pede segredo, mas nao basta sozinho: uma alteracao
  proposta pode mudar o arquivo. Uma alteracao vinda de fork roda as mesmas verificacoes que
  qualquer outra.
- **Duas propostas ao mesmo tempo:** cada uma recebe seu proprio endereco de pre-visualizacao. Uma
  nao sobrescreve a outra.

### Renovar o token do GitHub, a cada 180 dias

Os agentes usam o GitHub com um token que alcança só o `portal-liacup` e não administra nada: não muda
regra, ambiente nem segredo. Ele serve ao `gh` e ao `git push`, e vence em 180 dias. Vencido, os dois
param com erro de autenticação.

**O token é da conta `g-andradd`**, a do Gabriel, por decisão dele (26/12/2026): não há conta só dos agentes, e o que eles enviam sai no nome
dele. A `main` exige alteração proposta e o CI verde, e não a aprovação de outra pessoa. O líder técnico só incorpora depois do Portão 2 do
gestor. O risco está aceito em `docs/SEGURANCA.md`, seção 6. Quem renova é o Gabriel:

1. Em _Settings › Developer settings › Personal access tokens › Fine-grained tokens_, abra o token e use
   _Regenerate_, com 180 dias. Se criar outro: dona, a organização `Liga-Academica-Liacup`; só o
   repositório `portal-liacup`; **leitura e escrita** em _Contents_, _Pull requests_ e _Workflows_;
   **só leitura** em _Actions_, _Deployments_ e _Commit statuses_; nada mais. Se ele ficar como
   _pending_, uma conta dona da organização o aprova.
2. No terminal, `gh auth logout` e depois `gh auth login`: GitHub.com, HTTPS, **No** em "Authenticate Git
   with your GitHub credentials", e "Paste an authentication token".
3. No _Gerenciador de Credenciais_ do Windows, remova `git:https://github.com`. No envio seguinte, entre
   por **token**, e não pelo navegador, com o mesmo valor.
4. Anote a data nova de vencimento. O token nunca vai para arquivo, conversa ou captura de tela.

**O GitHub Desktop, o VS Code e o JetBrains ficam sem conta do GitHub na máquina em que os agentes
trabalham.** Enquanto alguém entra num desses programas, a credencial de administrador volta a ficar ao
alcance dos agentes: entre só quando precisar, e saia depois.

### Antes de cada release: a lista de dispensa

A proteção da `main` só vale para todos se a lista de dispensa estiver vazia. Em 20/12/2026, o token dos
agentes conseguia lê-la, mas isso pode mudar. Quando a leitura deles disser "não lida", antes da release o
Gabriel abre _Settings › Rules › Rulesets › `main-protegida`_, confere que _Bypass list_ está vazia e diz
isso por escrito, com a data. Sem essa confirmação, a release não vai ao ar.

---

## Como trabalhamos

O projeto usa **OpenSpec**: nenhuma linha de código entra sem uma proposta aprovada. O Spec Kit,
usado até agosto de 2026, saiu — está preservado em `docs/historico/spec-kit/`.

Cada pedaço de trabalho é uma _change_, pensada para caber em um a três dias. O ciclo tem quatro
comandos e **dois portões**, e os portões são as únicas paradas obrigatórias:

| Passo | Comando            | O que acontece                                                                                                  |
| ----- | ------------------ | --------------------------------------------------------------------------------------------------------------- |
| 1     | `openspec explore` | Pensar o problema antes de propor. Opcional                                                                     |
| 2     | `openspec propose` | Escreve `proposal.md`, as specs e `tasks.md` em `openspec/changes/<change>/`                                    |
| —     | **Portão 1**       | A proposta é revisada e aprovada. **Nenhuma linha de código antes disso**                                       |
| 3     | `openspec apply`   | A implementação acontece, com os testes e a comparação visual                                                   |
| 4     | `openspec archive` | **Antes do PR**: as specs da change entram em `openspec/specs/` e a change vai para `openspec/changes/archive/` |
| —     | **Portão 2**       | O PR é conferido contra a definição de pronto, e a prévia da Vercel é olhada antes do merge                     |

Várias changes seguidas vão num PR só, sem número fixo: o `docs/PLANO-DE-DESENVOLVIMENTO.md` diz quais entram e qual fecha. Cada uma tem um Portão 2 local, sem PR, e o do grupo é no PR.

O arquivamento vem **antes** do PR porque a `main` é protegida: arquivar depois do merge exigiria
um segundo PR só para isso. Se o Portão 2 pedir ajuste, a change volta do arquivo antes do merge.

`openspec/specs/` descreve **o sistema como ele é hoje**, e `openspec/changes/`, o que está em
andamento. Quem chega ao projeto lê o primeiro; quem vai mexer em alguma coisa escreve no segundo.

Quem faz o quê — o dono do produto, o gestor, o líder técnico e os subagentes — está em
[`docs/EQUIPE-DE-AGENTES.md`](docs/EQUIPE-DE-AGENTES.md). O ciclo completo, com os portões, está
na seção 9 de [`docs/PLANO-DE-DESENVOLVIMENTO.md`](docs/PLANO-DE-DESENVOLVIMENTO.md).

### A versão do OpenSpec importa

São **duas instalações na mesma versão, a 2.4.2**. A global, instalada com
`npm install -g @fission-ai/openspec@2.4.2`, é a que os `/opsx:*` usam; confira com
`openspec --version`. A do projeto é `devDependency` exata no `package.json` desde a
`completar-ci-do-novo-fluxo` (Q3 (a) do Gabriel, 23/11/2026), e é a que o `npm run verificar:specs`
e o CI usam, sempre com a telemetria e a checagem de versão desligadas (`scripts/validar-specs.mjs`).
Trocar de versão é uma change que muda as duas: a proposta traz a versão de antes e a de depois e a
saída de `openspec --version`, porque a ferramenta nova roda em todo `/opsx:*`.

**Uma exceção no `package.json`:** `"overrides": { "skills": "1.12.2" }`. O OpenSpec 2.4.2 prende a
`skills` na 1.10.1, que depende de um `tar` com aviso de segurança, e esta linha a troca pela 1.12.2, sem
aviso. Ela sai quando o OpenSpec pedir a `skills` 1.12.2 ou mais nova: confira a cada atualização dele. A
exceção não alcança a instalação global, que fica com a `skills` 1.10.1. Os `/opsx:*` não a usam; o
`openspec init` e a instalação de skills, sim.

Está escrito aqui por um motivo mecânico, não informativo. As seis skills de
`.claude/skills/openspec-*` são geradas pela ferramenta e ficam versionadas, o que é uma exceção
ao RP-13 de [`docs/PADROES-DE-CODIGO.md`](docs/PADROES-DE-CODIGO.md). A exceção se demonstra
rodando `openspec update --force` e exigindo que `git status --porcelain` não acuse nenhuma
delas — e esse resultado só vale contra a mesma versão do CLI. Numa versão diferente, um
`git status` sujo diria "alguém editou à mão" quando, na verdade, a ferramenta mudou.

**Hoje é esse o caso:** as skills versionadas são as da 2.1.0, e a 2.4.2 gera um texto diferente
(`atualizar-dependencias`, 27/12/2026). **Decidido em 01/01/2027** (`aviso-semanal-de-dependencias`):
ficam as de hoje, que funcionam com a 2.4.2, e a troca se revê na próxima mudança de versão do OpenSpec. Até lá, a demonstração se faz com a 2.1.0, numa cópia fora do repositório.

### A barreira do Git

Desde a change `autonomia-dos-agentes` (16/12/2026), quem escreve no Git é o líder técnico, a
sessão principal do Claude Code, e só pelas formas seguras da seção 3 do acordo de autonomia do
Gabriel; subagente não escreve. Para isso não depender só de instrução, todo comando que um agente
do Claude Code roda neste repositório, pelas três ferramentas que rodam comando (`Bash`,
`PowerShell` e `mcp__terminal__run_in_terminal`), passa antes pelo gancho
`.claude/ganchos/barrar-git-de-escrita.mjs`, registrado em `.claude/settings.json`:

O "só" e o "todo" abaixo valem pelo texto do comando: a barreira é contra engano, e não contra
agente que esconde o comando (ver o **Limite conhecido** mais abaixo nesta seção).

- **Deixa passar a todos** só a leitura do `git`: `status`, `diff`, `log`, `show`, `ls-files`,
  `ls-tree`, `grep`, `check-ignore`, `rev-parse`, `ls-remote`, `rev-list`, `merge-base`,
  `cat-file`, `blame`, `branch` só para listar e `version`.
- **Deixa passar ao líder técnico**, e não a subagente, as formas seguras, cada uma como comando
  simples e sozinho: `switch`, `checkout -b` (nunca criando `main` nem `release/…`), `add`
  (nunca `-f` nem `.env`), `commit -F mensagens-do-envio/<nome>` (nunca na `main` nem na
  `release/…`), `fetch`, `pull --ff-only` sem argumentos, `restore` de arquivo nomeado,
  `branch -d`, o `push` da branch atual para o `origin` (nunca da `main`), o
  `merge --no-ff --no-edit main` só na `release/1.0.0`; e do `gh`, a
  leitura (`pr view`, `pr checks`, `pr diff`, `run list`, `run view`, `api` só com GET), o
  `pr create` e o merge preso ao sha aprovado
  (`pr merge --merge --delete-branch --match-head-commit <sha>`), sem dispensa de
  administrador. A lista exata está no `docs/SEGURANCA.md` §5.
- **Recusa** todo o resto, inclusive disfarçado (`git -C . add`, `bash -c "git add …"`, depois de
  `;` ou `&&`, dentro de `$(…)`), o push forçado ou que apaga referência, `reset`, `rebase`,
  `stash`, `tag`, `config`, `commit --amend`, `gh` com `--admin`, `gh secret`, `gh repo`,
  `gh auth token`, o `-c` e as variáveis `GIT_*`, e o que ele não conseguir analisar. Também
  recusa um comando que só **cita** uma escrita fora da lista, como
  `grep "git push --force" arquivo`, ou um texto com a palavra "git" sozinha: aí o agente usa a
  ferramenta de leitura ou de edição.
- **As regras de negação** do mesmo arquivo seguram as formas diretas do que segue proibido se os
  ganchos forem desligados; as disfarçadas, com `git -C .` ou dentro de `bash -c`, não são pegas
  por elas (medido em 21/11/2026 com as regras de antes; a tarefa 4.1 da `autonomia-dos-agentes`
  mediu só que as regras novas distinguem maiúsculas), e negam por inteiro a
  `mcp__terminal__run_in_terminal`: nenhum agente digita no terminal do Gabriel neste projeto. O que
  o Gabriel digita no próprio terminal não passa por nada disso.
- **Vale na hora** em que o `.claude/settings.json` é salvo, sem reabrir nada.
- **Se a barreira não aparecer** (um `git add -n README.md` pedido a um subagente não é recusado;
  ao líder técnico ele passa de propósito), o
  Gabriel reabre a sessão do Claude Code e pede o teste de novo. Se continuar passando, a change
  para.

**A conferência do ambiente local** roda com o `node` direto, sem `npm run`:

```bash
node scripts/conferir-ambiente-local.mjs --change <nome-da-change>
```

Ela compara com a `main` os arquivos de configuração e de instrução dos agentes que estão no disco,
lê o `.git/config`, os ganchos do Git e o `.git/info/exclude`, e sai com código diferente de 0 em
toda diferença sem decisão registrada. As regras estão no `docs/SEGURANCA.md` §5.

**A busca de segredo antes do envio** roda antes de todo commit do líder técnico, logo depois da
conferência do ambiente e antes do `git add`, também com o `node` direto:

```bash
node scripts/buscar-segredo-antes-do-envio.mjs
```

Ela usa só leitura do Git e procura o **formato** de chave (o prefixo seguido do comprimento mínimo
de uma chave real), nunca o nome solto, em cada commit que o push vai publicar
(`origin/main..HEAD`, com a mensagem e o autor), nos arquivos alterados ou novos da árvore de
trabalho e na versão já preparada no índice. Diz quantos commits,
arquivos, linhas e formatos examinou, e nunca imprime o valor achado. Se ela não sair com código 0,
o líder técnico para e não faz o commit. Os formatos e os limites estão no
`docs/SEGURANCA.md` §5.

**Limite conhecido: a barreira é contra engano, não contra agente que esconde o comando.** O gancho
lê o texto do comando, e deixa passar o nome que o shell monta na hora (`${X:-git} add .`,
`g{i..i}t add .`, `$(printf 'g%s' it)`) e o script ou `npm run` que roda o Git por dentro
(`sh scripts/x.sh` com `git add` escrito no arquivo). Contra o subagente que faz isso valem as
leituras depois de cada passagem; contra um envio escondido do líder técnico, a proteção da `main`
no GitHub, a comparação vazia da homologação e a conferência do gestor no Portão 2. O que o líder
técnico mede depois de cada subagente: `git diff --cached --name-only` igual ao de antes,
`git rev-parse HEAD` e o número de linhas de
`git rev-list --all` iguais aos de antes, `git ls-remote origin <branch>` igual ao de antes, e a
conferência do ambiente. Mudança que nenhuma dessas leituras mostra não é pega.

---

## Onde ficam as decisoes

Nada neste projeto foi decidido por preferencia pessoal. Tudo o que e regra esta escrito em
`docs/`, e em caso de conflito vale a ordem abaixo — numero menor vence:

| #   | Documento                                                                                                                                                     | O que decide                                                     |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| 1   | [`docs/constitution.md`](docs/constitution.md)                                                                                                                | Os 10 princípios inegociáveis do projeto                         |
| 2   | Documento de aceite assinado pela liga                                                                                                                        | O que foi aprovado com a diretoria                               |
| 3   | [`docs/PADROES-DE-CODIGO.md`](docs/PADROES-DE-CODIGO.md), [`docs/REFERENCIA-VISUAL.md`](docs/REFERENCIA-VISUAL.md) e [`docs/SEGURANCA.md`](docs/SEGURANCA.md) | Estrutura de pastas, componentização, testes, visual e segurança |
| 4   | `openspec/changes/<change>/proposal.md` e `openspec/specs/`                                                                                                   | O comportamento daquela change e do sistema                      |
| 5   | `openspec/changes/<change>/design.md`                                                                                                                         | A tecnologia daquela change                                      |
| 6   | Preferência de implementação                                                                                                                                  | O resto                                                          |

Decisoes de arquitetura ficam em ADRs, que **nao se editam**: decisao nova substitui a anterior com
um ADR novo.

- [`docs/ADR-0001-stack.md`](docs/ADR-0001-stack.md) — por que Next.js, TypeScript, Supabase e Vercel
- [`docs/ADR-0002-envio-de-email.md`](docs/ADR-0002-envio-de-email.md) — por que Resend
- [`docs/ADR-0004-controles-e-fidelidade.md`](docs/ADR-0004-controles-e-fidelidade.md) — tamanho dos controles e verificação de fidelidade
- [`docs/ADR-0005-modelo-de-branches.md`](docs/ADR-0005-modelo-de-branches.md) — GitHub Flow, e por que não GitFlow
- [`docs/ADR-0003-tokens-e-acessibilidade.md`](docs/ADR-0003-tokens-e-acessibilidade.md) — de onde
  vem os tokens e as correcoes de contraste
- [`docs/ADR-0006-fonte-visual-e-validacao-humana.md`](docs/ADR-0006-fonte-visual-e-validacao-humana.md)
  — qual fonte decide o visual, e por que a validação final é humana
- [`docs/ADR-0007-papel-em-app-metadata.md`](docs/ADR-0007-papel-em-app-metadata.md) — onde mora o
  papel da diretoria, e por que não numa tabela `perfis`

Outros documentos uteis: [`docs/conteudo-institucional.md`](docs/conteudo-institucional.md) (os
textos aprovados pela liga), [`docs/REFERENCIA-VISUAL.md`](docs/REFERENCIA-VISUAL.md) (como o
visual segue o protótipo aprovado), [`docs/checklist-validacao.md`](docs/checklist-validacao.md)
(o que e conferido antes de cada entrega) e
[`docs/PLANO-DE-DESENVOLVIMENTO.md`](docs/PLANO-DE-DESENVOLVIMENTO.md).

O material da fase anterior — o Spec Kit e as specs das features F00 a F02 — está preservado em
`docs/historico/`, fora do caminho e disponível para consulta.

---

## O banco de dados

Tudo o que define o banco — esquema, políticas de acesso e dados de exemplo — mora **versionado** em
`supabase/`, não no painel do Supabase.

> **Nunca altere o banco pelo painel.** Ele serve para olhar. Alterar por lá **desalinha o
> repositório do que está no ar**, e quem fizer isso quebra a próxima migração. Esquema criado
> clicando existe só na conta de quem clicou: sem histórico, sem revisão, impossível de recriar.

| Comando                                      | O que faz                                                            | Projeto  |
| -------------------------------------------- | -------------------------------------------------------------------- | -------- |
| `npm run test:banco:local`                   | Migrações, exemplos, suíte e verificador num banco criado na hora    | nenhum   |
| `npm run test:banco`                         | Suíte das regras de acesso                                           | teste    |
| `npm run banco:migrar -- --projeto teste`    | Aplica as migrações pendentes                                        | teste    |
| `npm run banco:semear -- --projeto teste`    | Recarrega só as 27 linhas de exemplo do `dados-de-exemplo.sql`       | teste    |
| `npm run banco:rls`                          | Compara acesso, políticas, funções e concessões com a lista esperada | teste    |
| `npm run banco:tipos:check`                  | Falha se os tipos versionados estiverem velhos                       | produção |
| `npm run banco:tipos`                        | Regenera os tipos a partir do esquema                                | produção |
| `npm run banco:rls:producao`                 | A mesma comparação do `banco:rls`                                    | produção |
| `npm run banco:migrar -- --projeto producao` | Aplica as migrações pendentes                                        | produção |

**O projeto é sempre dito por extenso.** Sem `--projeto`, migrar e semear não rodam. Semear em produção é
recusado sempre. Nenhuma senha de banco fica no `.env`.

> **Se o projeto de produção for recriado no Supabase**, o identificador dele muda. Migrar, semear e `banco:rls`
> passam a recusar, e `banco:tipos` procura o projeto antigo e falha. Ele está fixo em `scripts/projetos-do-banco/funcoes.mjs`, de propósito, para nenhum comando confundir
> os dois projetos. A troca é uma alteração proposta, como qualquer outra.

### O token da CLI do Supabase

**Na máquina em que os agentes trabalham, a CLI entra com um token que só alcança o projeto de teste**, e nunca
com a conta inteira (decisão do Gabriel, 20/12/2026). Os comandos de produção da tabela são recusados com ele.
**Ele vence em 90 dias.** Para renovar:

1. No painel do Supabase, em _Account › Access Tokens_, crie um token com escopo, a partir da predefinição
   _No access_: só o projeto de teste, "Database" com escrita, "Project settings" e "Connection pooling" com leitura, 90 dias.
2. No Git Bash, rode o comando abaixo e cole o token quando ele pedir. O que você cola não aparece na tela.
3. Apague o token antigo no painel.

```bash
read -rsp 'Cole o token de TESTE e tecle Enter: ' T; echo; npx --no-install supabase login --token "$T"; unset T
```

**Para os comandos de produção**, quem é responsável pelo projeto cria outro token, com as mesmas permissões, só do
projeto de produção, com a menor validade que o painel oferecer. Ele vai só para uma variável daquele terminal, e nunca para o
`supabase login`. **Antes de criá-lo, feche toda sessão de agente** (Claude Code ou outro) naquela máquina, e só
abra de novo depois de apagá-lo. No fim, apague o token no painel e feche o terminal.

```bash
read -rsp 'Cole o token de PRODUCAO e tecle Enter: ' SUPABASE_ACCESS_TOKEN; echo; export SUPABASE_ACCESS_TOKEN
```

Nenhum valor de token vai para conversa, documento ou arquivo do repositório.

### O banco local

`npm run test:banco:local` cria um banco na sua máquina, aplica as migrações, carrega os exemplos duas vezes,
roda a suíte e o verificador, e apaga o banco no fim. Não usa nenhuma chave do `.env` nem toca nos projetos do
Supabase. Precisa do Docker Desktop aberto, e na primeira vez baixa as imagens. O CI roda o mesmo comando em toda
alteração proposta.

### Se for preciso desfazer a foto das notícias

A migração `0023` tem um caminho de volta escrito e ensaiado no banco local:
`openspec/changes/archive/`, na pasta que termina em `imagem-das-noticias`, arquivo `voltar-a-0023.sql`. O começo dele diz a ordem: primeiro o código
antigo volta ao ar, depois as fotos se apagam no painel do Supabase, e só então ele roda. **As fotos e as descrições se perdem.** Só se usa por decisão do
gestor, e em produção quem o roda é o Gabriel.

### Quem pode escrever no banco

Só conta com papel **administrador** ou **editor**. Conta sem papel não lê nem escreve nada,
nem o que já está publicado: o conteúdo publicado é lido pelo site sem conta nenhuma. O papel fica num campo que a própria conta não altera (`app_metadata`), e retirá-lo vale na consulta seguinte, mesmo com a sessão
aberta. Sair e trocar a senha também fecham o banco na hora, em todos os aparelhos, se o serviço de contas responder e a sessão de quem sai ainda valer. Na dúvida, entre e saia de novo, ou troque a senha
(os limites estão em `docs/SEGURANCA.md`, seção 3, R3). Não há conta em produção até a R3, quando o painel entra. **Antes da primeira**, as migrações `0018` a `0022` e a prova da contagem
precisam estar em produção; o Resend, pronto; e o Gabriel, ter respondido por
escrito à pergunta do gestor sobre a chave de produção continuar no `.env` com conta lá. Sem a resposta, não se cria
(`docs/SEGURANCA.md`, seção 6).

**Quem sai da diretoria perde o papel.** Banir ou apagar a conta no painel do Supabase também fecha o banco na
consulta seguinte, mesmo com a sessão aberta (migração `0018`), mas o papel sai do mesmo jeito: um banimento com prazo
termina sozinho. Depois disso, apague a conta de vez: só assim se desfaz a ligação dela com o que criou
(`docs/DADOS-PESSOAIS.md`, 1.5).

O banco preenche sozinho quem criou, quando e o identificador de cada linha, e recusa quem tentar gravá-los. **Coluna
nova só é gravada pela diretoria depois de uma concessão na migração**, e o verificador confere a lista.

### Contar o que há no banco

`node scripts/nomes-no-banco.mjs` diz, nos dois projetos, quantas linhas cada tabela tem e quantas
contas, baldes e arquivos existem. Só mostra quantidades, não altera nada e não precisa da CLI. **`ligantes` e
`docentes` têm de dar 0**, porque o banco não guarda nome de pessoa da liga. O que sair como `NAO MEDIDO` não é
zero: não se sabe quanto é.

Quem conta é o Gabriel, **antes de incorporar toda mudança que crie conta ou grave dado pessoal em produção, e
antes de cada release**, junto com a [lista de dispensa](#antes-de-cada-release-a-lista-de-dispensa). O líder
técnico registra a saída. A chave de produção só é aceita do terminal, como na seção seguinte.

### A chave secreta de produção

Ela abre o banco inteiro, sem regra nenhuma. Fica na linha `SUPABASE_SERVICE_ROLE_KEY` do `.env` do Gabriel, **como
risco aceito por ele em 23/12/2026** (`docs/SEGURANCA.md`, seção 6), até a entrega final, quando é excluída no
painel. A cada entrega em produção, o gestor pergunta se ela continua. Antes de excluí-la, crie outra para o job "Chave
fora do pacote", a purga e a contagem, que param sem ela.

Os quatro comandos que a usam (`scripts/nomes-no-banco.mjs`, `scripts/conferir-chaves-do-banco.mjs`, a purga e o
`npm run banco:prova` com `--projeto producao`) **ignoram a linha do `.env`** e só aceitam a chave do terminal, para ninguém falar com produção por engano. Com
as sessões de agente fechadas, no Git Bash, passe a chave para a janela, rode o comando e limpe:

```bash
export SUPABASE_SERVICE_ROLE_KEY="$(sed -n 's/^SUPABASE_SERVICE_ROLE_KEY=//p' .env | grep -oE 'sb_secret_[A-Za-z0-9_-]+')"
```

```bash
node scripts/nomes-no-banco.mjs
```

```bash
unset SUPABASE_SERVICE_ROLE_KEY
```

O primeiro e o último não mostram nada. Sem a chave no terminal, o comando termina como não executado. Chave
secreta em qualquer outra linha, ou em outro arquivo, também o faz parar, e reprova a conferência do ambiente local.

### Quando `banco:tipos:check` (ou o job `Tipos do banco`) fica vermelho

A conferência regera os tipos a partir do esquema de produção e compara com o arquivo versionado
`src/lib/supabase/tipos.ts`. Ela termina de um de três jeitos, e só o primeiro é verde:

| Termina em       | O que quer dizer                                                                             |
| ---------------- | -------------------------------------------------------------------------------------------- |
| `VERIFICADO`     | Os tipos versionados são iguais aos que o banco gera hoje                                    |
| `DIVERGENTE`     | Comparou, e há linhas diferentes: ela mostra as que só o banco tem e as que só o arquivo tem |
| `NAO VERIFICADO` | Não conseguiu regerar, e nada foi comparado. A linha `causa:` diz por quê                    |

**`NAO VERIFICADO`, pela causa:**

- **projeto pausado:** o Supabase pausou o projeto por inatividade. Retome-o no painel (seção
  [Quando o site fica esquisito num domingo](#quando-o-site-fica-esquisito-num-domingo)) e rode de
  novo. Refazer o login não adianta.
- **acesso recusado ou ausente:** na máquina dos agentes é o esperado, porque o token dela só alcança o projeto
  de teste; rode com o token de produção ([acima](#o-token-da-cli-do-supabase)); no CI, o segredo
  `SUPABASE_ACCESS_TOKEN` do ambiente `segredos-da-main` venceu ou foi apagado.
- **falha de rede:** a ferramenta não alcançou o Supabase. Confira a conexão e rode de novo.
- **não reconhecida:** leia a mensagem da ferramenta, que a conferência mostra logo acima, mascarada.

**`DIVERGENTE` sem ninguém ter mexido no banco.** Pode ser o próprio Supabase mudando o que o
gerador escreve, sem o esquema mudar: foi o que aconteceu em dezembro de 2026, quando entraram a
linha `PostgrestVersion` nova e uma linha `ComputedFields: never` por tabela. O caminho:

1. Rode `npm run banco:tipos` e olhe o diff de `src/lib/supabase/tipos.ts`.
2. Se **nenhuma** linha for de coluna, tabela, função ou política, é mudança do gerador: abra uma
   alteração proposta só com o arquivo regerado.
3. Se alguma for, o banco de produção mudou fora do repositório. Pare e avise o líder técnico:
   esquema se muda por migração versionada, nunca pelo painel.

**Toda tabela nasce com controle de acesso por linha ativo**, na mesma migração que a cria. Acesso
ativado sem política recusa tudo — ativa primeiro, abre depois. A chave pública do Supabase vai para
o navegador de propósito, e é só isso que impede qualquer pessoa de ler e escrever no banco.

> **Duas portas, não uma.** No Postgres, a **concessão** diz se um papel pode tocar na tabela e a
> **política** diz quais linhas ele vê. Uma tabela com políticas e sem concessão recusa tudo, e
> parece configurada. O `npm run banco:rls` mostra as duas colunas por isso — e falha quando encontra
> política sem concessão.

**Migração vai para produção depois do Portão 2 do grupo de changes e antes do merge**, num passo do Gabriel (Q4 (a) da
`entrar-no-painel`, gestor, 24/12/2026). Assim, o job "Tipos do banco", que roda no merge, já encontra produção migrada.
Durante o desenvolvimento, aplique só no banco local e no projeto de teste: é lá que ela deve quebrar.

## Quando o site fica esquisito num domingo

O Supabase do plano gratuito **pausa o banco por inatividade**. Ninguém aperta nada: ele simplesmente
para de responder até alguém entrar no painel e reativar. Esta seção existe para que a primeira
pessoa a encontrar o site estranho ache a explicação aqui, em vez de descobrir sozinha no pior
momento.

**O que acontece, por tipo de página:**

| Página                       | Com o banco pausado                                         |
| ---------------------------- | ----------------------------------------------------------- |
| Páginas públicas de conteúdo | **Continuam no ar**, mostrando a última versão boa          |
| A atualização dessas páginas | Falha em silêncio — o conteúdo fica alguns minutos atrasado |
| **Formulário de contato**    | **A mensagem não é gravada.** Quem escreveu perde o texto   |
| **Painel administrativo**    | **Não abre**                                                |

As páginas públicas sobrevivem porque o site **guarda a última resposta boa do banco** e a mostra
enquanto ele não responde, em vez de consultar o banco a cada acesso. **Isso não resolve a pausa — resolve que a pausa não derruba o
site.** Para quem visita, conteúdo de alguns minutos atrás é indistinguível de estar tudo em dia.

**O que continua quebrado, e está escrito assim de propósito:** o formulário e o painel exigem o
banco vivo. Não há como contornar isso do lado do site.

**Quando não há resposta guardada,** as notícias e os eventos mostram no lugar da lista um aviso de que
não foi possível carregar, e o resto da página continua normal. Depois de cada falha, o servidor do site
fica **30 segundos** sem perguntar de novo ao banco por aquela lista, para não se ocupar com um banco que
não responde. Por isso, quando o banco volta, o aviso pode continuar por até 30 segundos, e "Tentar de
novo" nesse intervalo o repete.

**O que fazer agora, se acontecer:** entre no painel do Supabase com a conta da liga e reative o
projeto. Ele volta em alguns minutos, e nada foi perdido além das mensagens que alguém tentou enviar
enquanto estava fora.

### A rotina que mantém o banco acordado

Desde a change `banco-acordado-e-tipos` (dezembro de 2026), o fluxo **`Banco acordado`** do GitHub
Actions roda **todo dia**, às 09:23 UTC (06:23 em Brasília; o GitHub pode atrasar), e faz 3 leituras
no banco de produção pela chave pública. Cada leitura pede só o identificador de, no máximo, uma
linha publicada das perguntas frequentes. Nada é escrito, nenhum dado pessoal é lido, e a saída não
mostra nem o conteúdo nem a chave.

> **O que a documentação diz e o que não foi medido.** Pela documentação do Supabase, lida em
> 22/12/2026, o projeto pausa quando o banco passa uma semana com pouca atividade, e alguns pedidos ao
> banco por dia costumam bastar ("typically"). É o que a rotina faz, mas não é garantia: não foi medido
> que ela, sozinha, evita a pausa. Entrar no painel do projeto também conta. Se o projeto pausar mesmo
> assim, a rotina fica vermelha em até um dia, e o caminho é o de baixo. O projeto pausado pode ser
> reativado por até 1 ano, com os dados.

**Para a rotina funcionar, uma vez:** o ambiente `chave-publica-da-main` existe no GitHub, com a
chave pública do projeto de produção e a regra só `main` (passo 5 da
[configuração inicial](#configuracao-inicial--feita-uma-vez-pelo-responsavel-do-projeto)). O
endereço do banco já é a variável `NEXT_PUBLIC_SUPABASE_URL` do repositório.

**Onde ver:** no GitHub, aba _Actions_, e, na lista da esquerda, _Banco acordado_.

| A execução termina em | Cor      | O que quer dizer                                                                 |
| --------------------- | -------- | -------------------------------------------------------------------------------- |
| `EXECUTADA`           | Verde    | O banco respondeu às 3 leituras. A última linha é `leituras: 3 · com sucesso: 3` |
| `FALHOU`              | Vermelha | O banco não respondeu como esperado. Cada leitura diz a causa                    |
| `NAO EXECUTADA`       | Vermelha | A chave ou o endereço não chegaram. Nenhum pedido foi feito                      |

**Quando ficar vermelha:**

1. Abra a execução e leia a causa de cada leitura. Resposta `540` é projeto pausado, pela
   documentação do Supabase. Com qualquer outra causa, o projeto também pode estar pausado: confira
   no painel.
2. Entre no painel do Supabase com a conta da liga. Se o projeto estiver pausado, reative-o e espere
   alguns minutos.
3. Rode a rotina à mão: aba _Actions_ › _Banco acordado_ › botão _Run workflow_, com a _Branch_ em
   `main`, e _Run workflow_ de novo. Precisa de permissão de escrita no repositório.
4. Confira o verde e a linha `leituras: 3 · com sucesso: 3`.
5. Se a causa for "chave recusada", a chave guardada no ambiente não vale mais: troque o segredo
   `NEXT_PUBLIC_SUPABASE_ANON_KEY` do ambiente `chave-publica-da-main` pelo valor que está no painel
   do Supabase. Se for `NAO EXECUTADA`, o ambiente ou o segredo não existem: refaça o passo 5 da
   configuração inicial.

**Na sua máquina,** são as mesmas 3 leituras e o mesmo resultado:
`node scripts/manter-banco-acordado.mjs`, com as linhas `NEXT_PUBLIC_SUPABASE_URL` e
`NEXT_PUBLIC_SUPABASE_ANON_KEY` no `.env`. O comando termina com código 0 (`EXECUTADA`), 1
(`FALHOU`) ou 2 (`NAO EXECUTADA`).

**Quem recebe o aviso de falha.** O próprio GitHub avisa, e a mais ninguém: a quem criou o fluxo
ou, se alguém mudou a agenda depois, a quem mudou por último, ou, se alguém desativou e reativou o
fluxo, a quem reativou. Hoje é a conta do Gabriel. O aviso
segue as preferências de notificação dessa conta: no GitHub, o ícone da caixa de entrada, no alto à
direita, depois _Manage notifications_ › _Notification settings_, na parte do GitHub Actions; dá
para receber só quando a execução falha. O aviso chegando ainda não foi visto.

**Na troca de diretoria,** quem assume precisa passar a receber esse aviso. Pela documentação do
GitHub, há dois caminhos. O mais simples, sem commit: na aba _Actions_, escolha o fluxo
`Banco acordado`, desative-o (_Disable workflow_, no menu de três pontos) e reative-o (_Enable
workflow_); o aviso passa a ir para quem reativou. O outro: um commit que muda a linha `cron` do
arquivo do fluxo (o minuto, por exemplo), por uma alteração proposta, como qualquer outra; o aviso
passa a ir para quem fez a mudança.

**O limite dos 60 dias.** Em repositório público, o GitHub desativa sozinho o fluxo agendado depois
de 60 dias sem atividade no repositório. Se acontecer, o fluxo para sem ficar vermelho, e a
documentação do GitHub não fala em aviso: aba _Actions_ › _Banco acordado_ › _Enable workflow_. Num
semestre parado, confira. A agenda da Vercel, abaixo, não tem esse limite e continua.

**Para desligar a rotina:** aba _Actions_ › _Banco acordado_ › botão das opções do fluxo (os três
pontos) › _Disable workflow_. O ambiente pode ficar: sem uso, não faz nada.

### A segunda rotina: a agenda da Vercel

Desde a change `banco-sempre-acordado` (dezembro de 2026), a própria Vercel abre três páginas do site,
uma vez por dia cada, como uma visita comum: a inicial (depois das 8h de Brasília), `/noticias` (depois
das 14h) e `/eventos` (depois das 20h). A página aberta lê o banco, que é o tipo de uso que a documentação do Supabase descreve. Não há
chave, nada é escrito, e a lista fica no arquivo `vercel.json`.

- **Ela só lê o banco com a R2 ligada em produção.** Até o lançamento da R2, as visitas acontecem e não
  chegam ao banco: quem o mantém acordado é só a rotina do GitHub.
- **Ela não avisa quando falha,** e a Vercel não tenta de novo. Quem avisa é a rotina do GitHub; por isso
  as duas ficam.
- **Onde ver:** no painel da Vercel, no projeto do portal, _Settings_ › _Cron Jobs_. Ali também se desliga.
- **Só vale no site de produção,** e muda quando uma alteração do `vercel.json` entra na `main`.
- **A Vercel chama os crons de legado** e indica no lugar deles o `schedules`, que em 22/12/2026 estava
  em teste. Os crons continuam valendo. Quando a Vercel pedir a troca, ela é só de configuração, no
  `vercel.json`; o código do site não muda.

### O aviso semanal de segurança dos pacotes

**Se você recebeu um e-mail do GitHub sobre "Aviso de dependencias", o site continua no ar, e nada
precisa ser feito no mesmo dia.** O aviso não mexe no site: ele só diz que alguém precisa olhar.

O portal usa pacotes prontos, feitos por outras pessoas. De vez em quando, alguém descobre uma falha
de segurança num deles e a publica. Toda segunda-feira, às 07:37 de Brasília (o GitHub pode atrasar),
o fluxo **`Aviso de dependencias`** compara os pacotes do portal com essa lista pública. Ele não usa
chave nenhuma, não instala nada e não muda nada.

**Como ler, antes de qualquer coisa:**

1. Abra o link do e-mail ou, no GitHub, a aba _Actions_, e, na lista da esquerda, _Aviso de
   dependencias_. Escolha a execução de cima.
2. Entre em _Aviso de dependencias_ e no passo _Conferir os pacotes contra os avisos
   publicados_.
3. Ache a linha que começa por `===`: ela diz o resultado, e a última linha da saída o repete. O
   GitHub põe o comando antes dela e, no vermelho, uma linha `Error:` depois. O e-mail é igual nos dois
   vermelhos, e só ali se vê qual é.

| O resultado     | Cor      | O que quer dizer                                                                                  |
| --------------- | -------- | ------------------------------------------------------------------------------------------------- |
| `SEM AVISO`     | Verde    | Nenhuma falha alta ou crítica conhecida. As menores aparecem contadas                             |
| `COM AVISO`     | Vermelha | Pelo menos um pacote tem uma falha alta ou crítica conhecida                                      |
| `NAO CONFERIDO` | Vermelha | Não deu para conferir. **Não é aviso de segurança:** em geral, o serviço do npm estava fora do ar |

**Se for `NAO CONFERIDO`:** rode de novo mais tarde, pelo botão _Run workflow_, com a _Branch_ em
`main`. Precisa de permissão de escrita no repositório. Se continuar por dois dias, peça ajuda a quem cuida
da parte técnica do portal, hoje o Gabriel, com o link da execução. Se a segunda linha disser "Não há prova
de que o npm consultou a lista certa de avisos" e isso se repetir, não adianta esperar: o comando precisa
ser acertado, por uma alteração proposta.

**Se for `COM AVISO`:** mande o link da execução a quem cuida da parte técnica do portal, hoje o
Gabriel, e peça uma atualização dos pacotes. A saída diz, para cada um:

- **"chega ao site":** o pacote faz parte do que o site usa. Peça para a mesma semana;
- **"de desenvolvimento, ou opcional no site":** pode fazer parte ou não. Trate como o de cima;
- **"só de desenvolvimento":** só serve para construir e testar o portal, e quem visita não depende
  dele. Pode esperar a próxima mudança;
- **"não deu para saber se chega ao site":** trate como se chegasse ao site;
- **se já há versão corrigida.** Se ainda não há, não existe o que atualizar: espera-se a correção.

Não atualize pacotes pelo botão do GitHub nem direto na `main`: a atualização é uma alteração proposta,
com os testes, como qualquer outra.

**Enquanto a correção não entra, o aviso fica vermelho toda segunda-feira. Isso é esperado.** Não
desligue o fluxo por causa disso: ele volta ao verde sozinho depois da correção.

**O que ele não vê:** falha que ainda ninguém publicou; e o que não é pacote do portal, como as ações
do GitHub, o Node e os programas instalados na sua máquina.

**Dois limites do GitHub:**

- **60 dias sem atividade no repositório desligam a agenda,** e nada fica vermelho. Depois de um
  semestre parado, confira: aba _Actions_ › _Aviso de dependencias_ › _Enable workflow_.
- **O e-mail vai a quem mexeu no fluxo por último,** hoje a conta do Gabriel. Na troca de diretoria, quem
  assume desativa e reativa o fluxo, como na rotina do banco, acima, e passa a receber.

**Na sua máquina,** é a mesma conferência: `node scripts/avisar-dependencias.mjs`. Ela termina com
código 0 (`SEM AVISO`), 1 (`COM AVISO`) ou 2 (`NAO CONFERIDO`).

### Quem recebe cada aviso

| Aviso                                           | Quem manda | Para quem                                     |
| ----------------------------------------------- | ---------- | --------------------------------------------- |
| A rotina do banco, no GitHub, falhou            | GitHub     | A conta que criou, mudou a agenda ou reativou |
| O projeto vai pausar, cerca de uma semana antes | Supabase   | O e-mail de quem é dono do projeto            |
| O projeto pausou                                | Supabase   | O e-mail de quem é dono do projeto            |
| O aviso semanal dos pacotes ficou vermelho      | GitHub     | A conta que criou, mudou a agenda ou reativou |
| Um dos dois foi desligado pelos 60 dias         | Ninguém    | Só se vê conferindo a aba _Actions_           |
| A visita da Vercel falhou                       | Ninguém    | Só se vê no painel da Vercel                  |

**Na R5, na passagem de bastão,** os avisos do GitHub e o e-mail do Supabase têm de chegar a uma conta da
liga, e não a uma pessoa: sem isso, a diretoria seguinte não fica sabendo que o banco vai pausar, nem que um pacote tem uma falha
de segurança.

**Qual chave é qual.** Desde 19/12/2026, a chave pública é a **publicável** do Supabase, que começa com
`sb_publishable_`, e a de serviço é a **secreta**, que começa com `sb_secret_`. As variáveis guardam os
nomes antigos (`…_ANON_KEY` e `…_SERVICE_ROLE_KEY`). As chaves do formato antigo estão desligadas nos
dois projetos, e o segredo que as assinava, revogado: não as religue.

## Apagar dado pessoal

De quem escreve para a liga, o banco do portal guarda duas coisas, as duas vindas do formulário de
contato: **as mensagens**, por **24 meses**, e um **resumo do endereço de quem enviou** — que não
permite voltar ao endereço —, por **24 horas**. Passado o prazo, esse dado precisa sair do banco. É uma obrigação, não uma faxina.

**Enquanto isso não é automático, depende de alguém rodar um comando.** A automação é da F25.
Rode isto **uma vez por mês** — anote no calendário da diretoria, junto das outras tarefas fixas. Antes, passe a
chave para o terminal, e no fim limpe a janela, como em
[A chave secreta de produção](#a-chave-secreta-de-produção):

```bash
npm run purgar:dado-pessoal
```

Antes de apagar de verdade, dá para ver o que sairia sem tirar nada:

```bash
npm run purgar:dado-pessoal:simular
```

**Como saber que deu certo.** O comando responde com duas linhas e um total, assim:

```text
  mensagens            prazo: 24 meses   apagados: 3
  controle_de_origem   prazo: 24 horas   apagados: 2

  total apagado: 5 registro(s)
```

**"apagados: 0" é um resultado bom** — quer dizer que nada tinha passado do prazo ainda. O que não é
bom é a mensagem `NAO EXECUTADA`: aí a purga não conseguiu nem olhar, e precisa rodar de novo. As
duas coisas são diferentes de propósito, porque "não havia o que apagar" e "não consegui apagar" se
parecem demais quando ninguém diz qual foi.

**O que é apagado não volta.** Não há lixeira, e é assim mesmo: dado pessoal guardado numa lixeira
continua guardado. Para o conteúdo do site é o contrário — apagar notícia, evento ou projeto apenas
arquiva, e o banco recusa a remoção definitiva até para a diretoria.

Finalidade, base legal e o que exatamente é guardado estão em
[docs/DADOS-PESSOAIS.md](docs/DADOS-PESSOAIS.md).

## Trocar a diretoria

A página Equipe mostra o nome de quem está na diretoria, e o mandato é de 1 ano. Quando a gestão muda,
os nomes de quem saiu precisam sair do site. Quem pede a troca está em
[docs/DADOS-PESSOAIS.md](docs/DADOS-PESSOAIS.md), seção 6.

São dois lugares, que mudam juntos, na mesma change:

1. **`docs/conteudo-institucional.md`, seção 4.3**, a lista "Quem ocupa cada cargo". Este documento só
   muda com decisão escrita do Gabriel.
2. **`src/features/equipe/conteudo.ts`**, o campo `ocupante` de cada cargo, com o nome igual ao do
   documento, letra por letra.

Quem ocupa dois cargos aparece num cartão só, e a página junta os dois cargos e as duas descrições
sozinha: basta escrever o mesmo nome nos dois.

Na mesma change, mudam também:

- **sempre**, a spec `openspec/specs/pagina-equipe`, que cita os nomes;
- se mudar **quantas pessoas são ou quem acumula dois cargos**, o
  `src/features/equipe/conteudo.test.ts`, que hoje espera cinco pessoas e o vice-presidente também como
  diretor financeiro;
- se entrar **alguém que não está na lista de fundadores da seção 4.2**, o `tests/e2e/equipe.spec.ts`,
  que ainda exige que toda pessoa da diretoria esteja naquela lista.

**Quem pede a retirada do próprio nome.** O nome de quem é da diretoria mora nos dois lugares acima e
nos arquivos da lista anterior. O das docentes mora na seção 4.1 do mesmo documento, no campo `docentes` do
`src/features/equipe/conteudo.ts` e nas specs `pagina-equipe` e `pagina-sobre`. Para achar todos, rode
`git grep -n "<sobrenome>"`. O banco não guarda nome de pessoa da liga: [conte o que há no banco](#contar-o-que-há-no-banco) e confira
`ligantes: 0` e `docentes: 0` nos dois projetos. Se houver linha, pare e avise o líder técnico: o mesmo
comando apaga as duas tabelas inteiras, sem volta, e só com a quantidade conferida. O
`npm run banco:semear` **não serve para isso**: ele só mexe nas próprias linhas de exemplo. Se o nome sair também da
seção 4.2, o `tests/e2e/sobre-e-equipe.ts` falha, porque exige cinco fundadores; o mesmo arquivo e o
`src/features/equipe/regras.ts` exigem duas docentes. **O nome continua no
histórico público do repositório.** Veja a seção 6.3 do [docs/DADOS-PESSOAIS.md](docs/DADOS-PESSOAIS.md).

**Como saber que deu certo.** `npm test` e `npm run test:e2e` terminam sem falha. O segundo compara a
página com o documento e nomeia o que estiver diferente.

## O design system: onde ver o sistema inteiro

O portal tem um conjunto de componentes de base — botão, cartão, etiqueta, campo de formulário,
separador, ícone e estado vazio — convertidos do design que a liga aprovou.

**Para ver todos eles, em todas as variantes e todos os estados, de uma vez só, abra a vitrine:**

```bash
npm run dev
```

Depois acesse <http://localhost:3000/vitrine>, com `SITE_PUBLICADO=true` no `.env`. Em
produção, o mesmo endereço, no domínio do portal, só depois do lançamento: até lá, ele leva à
página em construção (ver "Variaveis de ambiente").

A vitrine é interna: **não recebe link de nenhuma página pública e não é indexada por buscador**.
Ela existe para revisar o design system sem precisar navegar o site, e é sobre ela que rodam as
verificações de acessibilidade, de alvo de toque e de responsividade. Um teste automático falha se
alguém acrescentar um link do site público para ela.

**Regra ao criar componente novo**: se ele não aparece na vitrine, a entrega não está completa.

A explicação de **quando usar e quando não usar** cada componente fica no próprio arquivo dele, em
`src/componentes/ui/`. A vitrine mostra; o arquivo explica.

## Como o codigo esta organizado

```
src/
  app/            Rotas. So composicao e carregamento de dados
  app/(interno)/  Ferramentas internas, nao publicas — a vitrine mora aqui
  componentes/
    ui/           Blocos base. Nao conhecem feature, banco nem rota
    layout/       Cabecalho, rodape, menu
    padroes/      Composicoes reutilizaveis
  features/       Uma pasta por dominio. Uma NUNCA importa da outra
    exemplo/      Modelo a copiar: dados.ts, regras.ts, tipos.ts, componentes/
  lib/            Supabase, e-mail, funcoes puras
  estilos/        tokens.css (unica fonte de cor e medida) e global.css
tests/e2e/        Testes de ponta a ponta
scripts/          Verificacoes proprias do projeto
docs/             Decisoes, padroes e conteudo aprovado
docs/historico/   Material da fase anterior, preservado fora do caminho
openspec/         Propostas, specs e tarefas de cada change
```

`src/features/exemplo/` existe de proposito: e o **molde** que as features seguintes copiam. Ele
mostra onde mora o acesso a dados, onde mora a regra de negocio, e como um componente que exibe
dado trata os tres estados obrigatorios — carregando, erro e vazio.

## Como acrescentar uma página ao menu

O site tem **uma lista só** das páginas que existem: `src/lib/utils/paginas-publicas.json`. O
menu, o rodapé, o botão de destaque do cabeçalho, os botões da página inicial, os testes e o
Lighthouse leem dela. Ninguém edita o cabeçalho nem o rodapé para uma página aparecer.

**A regra:** a página entra na lista **na mesma change que cria a página, e nunca antes.** Link para
página que ainda não existe é o que a constitution proíbe (princípio 8), e os testes ficam
vermelhos se a lista tiver um endereço sem página.

Cada página é um bloco assim, na ordem em que deve aparecer no menu:

```json
{
  "endereco": "/sobre",
  "rotulo": "Sobre",
  "titulo": "Sobre · LIACUP",
  "descricao": "<uma frase do conteudo-institucional.md, de 70 a 160 caracteres>",
  "noMenu": true,
  "colunaDoRodape": "Portal",
  "destaque": false
}
```

- `endereco`: o endereço da página, começando com `/`;
- `rotulo`: o texto do link, como no protótipo;
- `titulo`: o título da aba e do buscador, no formato `<Nome da página> · LIACUP` (a Início usa o
  nome da liga por extenso). Não pode repetir o de outra página;
- `descricao`: o resumo que o buscador mostra, uma frase do `docs/conteudo-institucional.md`, sem
  mudar nada, de 70 a 160 caracteres. Não pode repetir a de outra página. Se nenhuma frase servir,
  é pergunta para o Gabriel: texto não se inventa;
- `noMenu`: `true` para aparecer no menu do cabeçalho e no menu do celular;
- `colunaDoRodape`: `"Portal"`, `"Conteúdo"` ou `null` (nenhuma). Coluna sem página não aparece;
- `destaque`: `true` só para a página do botão de destaque do cabeçalho (Processo seletivo). No
  máximo uma.

Depois de mexer na lista, rode `npm test`: ele confere a lista e diz o que está errado, pelo nome.

**Onde a página mora.** Cada página pública é uma pasta com o endereço dela dentro de
`src/app/(site)/(publicas)/`, com um `page.tsx`: `/processo-seletivo` mora em
`src/app/(site)/(publicas)/processo-seletivo/page.tsx`. A pasta `(publicas)`, com parênteses, não
entra no endereço: é ela que põe o cabeçalho e o rodapé em volta da página. O título e a descrição
não se escrevem na página: ela só declara `export const metadata = montarMetadados('/sobre')`, e
a função (`src/lib/utils/metadados.ts`) monta tudo a partir da lista. O texto e os dados de uma
página com conteúdo próprio moram em `src/features/<assunto>/`, como
`src/features/processo-seletivo/conteudo.ts`, e a página só compõe.

## Variaveis de ambiente

Copie `.env.example` para `.env` e preencha. **Nenhum segredo real entra no repositorio.**
O `.env.example` diz, ao lado de cada nome, para que a variável serve e se ela é segredo.

**Um arquivo só, o `.env`.** O site lê o `.env` e o `.env.local`, e o segundo vence; os scripts
leem só o `.env`. Por isso não use o `.env.local`: se ele, ou outro arquivo que o site lê antes do
`.env` (`.env.development`, `.env.production` e as versões `.local` deles), trouxer um nome que um
script usa, o script termina como não verificado, nomeando a variável e os dois arquivos, para nunca conferir um
valor diferente do que o site usa (Q2 (c) da `papeis-da-diretoria-no-banco-3`).

### `SITE_PUBLICADO`: o interruptor "em construção"

É ela que decide se quem visita vê o site ou só a página "Portal em construção". Ela existe para
que o trabalho entre na `main` aos poucos sem aparecer para o público antes do lançamento: lançar é
ligar o interruptor, e voltar atrás é desligá-lo. Não é segredo.

**Só o texto exato `true` publica.** `TRUE`, `True`, `1`, `sim`, um espaço antes do `true`, vazio
ou a variável ausente: o site fica **não publicado**. Erro de digitação esconde o site, nunca o
expõe antes da hora.

O que o visitante vê em cada modo:

| Endereço                                         | Site não publicado                                                                           | Site publicado (`true`)                                   |
| ------------------------------------------------ | -------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| A raiz (`/`)                                     | A página em construção, com `/` na barra                                                     | A página inicial                                          |
| `/em-construcao`                                 | A página em construção                                                                       | Página não encontrada (404)                               |
| `/robots.txt`                                    | Responde direto, sem redirecionar, pedindo aos buscadores que não leiam nada (`Disallow: /`) | Libera o site inteiro (`Allow: /`) e diz onde está o mapa |
| `/sitemap.xml`                                   | Página não encontrada (404), sem redirecionar                                                | O mapa do site, com as páginas da lista única             |
| Qualquer outro (`/vitrine`, `/sobre`, inventado) | É levado para a raiz (redirecionamento temporário, 307) e vê a página em construção          | A página que existe ali, ou página não encontrada (404)   |

**Como fica na Vercel.** Na tela do projeto, _Settings › Environment Variables_:

- **Production** (o endereço oficial do portal): **sem** `SITE_PUBLICADO` até o lançamento da R1.
  Sem a variável, o público vê só a página em construção;
- **Preview** (o endereço de pré-visualização de cada alteração proposta): `SITE_PUBLICADO` igual a
  `true`, para revisar o site como ele está na `main`.

**Mudar a variável só vale depois de uma nova implantação.** A Vercel lê a variável quando monta
cada versão do site, e a versão que já está no ar continua com o valor antigo. Para pedir uma nova
implantação: _Deployments_, na versão mais recente do ambiente que você mudou, menu `⋯` ›
_Redeploy_. Uma alteração nova incorporada na `main` também gera uma nova implantação.

- **Antes de lançar:** a [contagem do banco](#contar-o-que-há-no-banco), pelo Gabriel, com a chave no terminal, e a
  pergunta do gestor sobre [a chave de produção](#a-chave-secreta-de-produção), que diz se já há conta, dado pessoal ou
  página no ar lendo o banco de produção. A resposta do Gabriel fica registrada, palavra por palavra; sem ela, não se
  lança. E a [lista de dispensa](#antes-de-cada-release-a-lista-de-dispensa) vazia. Vale para a R1, a R2 e as seguintes.
- **Lançar a R1:** em _Production_, criar `SITE_PUBLICADO` com o valor `true` e pedir uma nova
  implantação.
- **Voltar atrás:** em _Production_, apagar a variável e pedir uma nova implantação.
- **Conferir depois:** abra `/vitrine` no endereço oficial. Publicado, ela abre; não publicado, você
  volta para a página em construção.

O `robots.txt` e o `sitemap.xml` acompanham o interruptor sozinhos: ligar o `SITE_PUBLICADO` libera
o site aos buscadores e publica o mapa na mesma implantação, sem nenhum outro passo. Desligar volta
a bloquear.

**Na sua máquina.** O `.env.example` já traz `SITE_PUBLICADO=true`: copiado para o `.env`,
`npm run dev` mostra o site inteiro. Para ver o que a produção mostra hoje, apague a linha do
`.env`, ou troque por `false`, e reinicie o `npm run dev`.

### `R2_PUBLICADA`: o interruptor das páginas da R2

É o segundo interruptor, só do que é da R2 (hoje, `/noticias`, `/eventos` e os blocos "Próximos eventos" e
"O que anda acontecendo" da página inicial). Ele existe para que eles entrem na `main` antes do lançamento da R2 sem aparecer para o
público nem na homologação da R1 (change `pagina-noticias`, Q1 (a)). Não é segredo.

**Só o texto exato `true` liga.** `TRUE`, `True`, `1`, `sim`, um espaço antes do `true`, vazio ou a
variável ausente: a R2 fica **desligada**. Erro de digitação esconde as páginas, nunca as expõe
antes da hora. O site lê a variável a cada visita, como o `SITE_PUBLICADO`.

**O `SITE_PUBLICADO` continua vencendo.** Com o site não publicado, `/noticias` e `/eventos` levam para
a raiz como qualquer outro endereço, com a R2 ligada ou desligada.

| Com o site publicado                                              | R2 desligada                                                     | R2 ligada (`true`)                                                               |
| ----------------------------------------------------------------- | ---------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| `/noticias`, `/eventos`, `/eventos/...`, `/noticias.html` e afins | Página não encontrada (404), igual a um endereço que não existe  | `/noticias` e `/eventos` abrem; os outros endereços desta linha continuam em 404 |
| A página inicial                                                  | Igual à da R1; só pergunta ao banco com o painel ligado (abaixo) | Com os blocos da agenda e das notícias, depois dos números                       |
| O menu e a coluna "Portal" do rodapé                              | Sem "Notícias" nem "Eventos", como na R1                         | "Notícias" e "Eventos", nessa ordem, logo depois de "Sobre"                      |
| O `sitemap.xml`                                                   | As seis páginas da R1                                            | As seis, `/noticias` e `/eventos`                                                |

Com a R2 desligada, as duas páginas nem rodam, então não consultam o banco. Quem decide isso é o
`src/proxy.ts`, e, se ele falhar, cada página responde 404 por conta própria, antes de ler o banco.
A página inicial continua no ar, e só monta cada bloco se a página dele estiver na lista das que estão no ar.
Com o painel ligado, ela pergunta ao banco pelas inscrições do processo seletivo, com a R2 ligada ou não.
Uma página entra na R2 pela marca `"release": "R2"` dela na lista única
(`src/lib/utils/paginas-publicas.json`).

**Como fica na Vercel.** Em _Settings › Environment Variables_:

- **Production:** **sem** `R2_PUBLICADA` até o lançamento da R2;
- **Preview** geral (as prévias de cada alteração proposta): `R2_PUBLICADA` igual a `true`, para
  revisar as páginas de Notícias e de Eventos e os dois blocos da inicial;
- **Preview** só da branch `release/1.0.0` (a homologação da R1): `R2_PUBLICADA` igual a `false`,
  para a liga revisar a R1 sem as páginas da R2 e sem os dois blocos da inicial.

**As páginas de Notícias e de Eventos e a página inicial leem o banco.** Onde a R2 estiver ligada, o mesmo ambiente precisa também de
`NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY`, e elas precisam existir quando o site é
montado, porque o endereço do banco entra no código nessa hora. Na **Preview** geral, as do projeto
de **teste** (Q2 (a) da `pagina-noticias`); em **Production**, as do projeto de **produção**, só no
lançamento da R2. Sem elas, as páginas abrem sempre com o aviso de que não conseguiram carregar
as notícias ou os eventos, e a inicial, com o mesmo aviso nos dois blocos. Aqui só entram essas duas: a chave secreta do banco nunca vai para a Vercel.

Como no `SITE_PUBLICADO`, **mudar a variável só vale depois de uma nova implantação**.

- **Antes de lançar:** o mesmo da R1: a contagem, a pergunta sobre a chave e a lista de dispensa. Na R2, a
  pergunta diz ao Gabriel que as páginas passam a ler o banco de produção com a chave ainda no `.env`, e, sem a resposta
  registrada, não se lança (`docs/SEGURANCA.md`, seção 6). E o líder técnico registra a evidência de que produção e
  prévia têm guardados separados (a trava da seção 3 do mesmo documento), para produção não mostrar os exemplos.
  **E mais uma, da foto das notícias:** a conversa com o Gabriel sobre os dois limites. A medida na prévia já foi feita, em
  30/12/2026, e está na seção 3 do `docs/SEGURANCA.md`; as leituras no Supabase foram deduzidas, e não contadas. A condição está na linha da `aceite-da-r3` do `docs/PLANO-DE-DESENVOLVIMENTO.md`. Sem ela, não se lança.
- **Lançar a R2:** em _Production_, conferir que `NEXT_PUBLIC_SUPABASE_URL` e
  `NEXT_PUBLIC_SUPABASE_ANON_KEY` apontam para o projeto de produção, criar `R2_PUBLICADA` com o
  valor `true` e pedir uma nova implantação.
- **Voltar atrás:** em _Production_, apagar `R2_PUBLICADA` e pedir uma nova implantação. As duas do
  banco podem ficar: com a R2 desligada, as duas páginas não rodam e não leem o banco.
- **Conferir depois:** abra `/noticias` e `/eventos` no endereço. Ligada, as páginas abrem, e a inicial
  mostra os dois blocos; desligada, aparece a página não encontrada, e a inicial fica sem eles.

**Na sua máquina.** O `.env.example` não traz a variável, então a R2 fica desligada. Para ver as
páginas de Notícias e de Eventos com o `npm run dev`, acrescente ao seu `.env` a linha `R2_PUBLICADA=true` (com o
`SITE_PUBLICADO=true` que já está lá) e reinicie o `npm run dev`. Para voltar à R1, apague a linha.
**Atenção:** com a R2 ligada, elas leem o banco para onde apontam as variáveis
`NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY` do seu `.env`. Para ver as notícias e os eventos de
exemplo, aponte as duas para o projeto de teste.
Os testes de ponta a ponta da R1 sobem o site com `R2_PUBLICADA=false`, explícito, para a linha do
seu `.env` não mudar o que eles conferem.

### O endereço do painel da diretoria

O painel tem endereço próprio, `https://painel.liacup.com.br`, e o site público não o cita em lugar nenhum. É o mesmo programa, no
mesmo projeto da Vercel: o que muda é por qual endereço a pessoa chegou (change `painel-em-subdominio`, 28/12/2026). O endereço está escrito
no código, em `src/lib/utils/lado-do-pedido.ts`, e não numa variável.

| Onde           | O site                  | O painel                                                   |
| -------------- | ----------------------- | ---------------------------------------------------------- |
| Produção       | `liacup.com.br` e `www` | `painel.liacup.com.br`, e a entrada em `/entrar`           |
| Prévia         | o endereço da prévia    | o mesmo endereço, com `/painel` no fim                     |
| Na sua máquina | `http://localhost:3000` | `http://painel.localhost:3000`, com o `npm run dev` aberto |

- **As telas**, em `painel.liacup.com.br` e na sua máquina: `/` (o início do painel), `/noticias` (a lista, a notícia nova e a
  edição), `/eventos` (a lista, o evento novo e a edição), `/processo-seletivo` (o edital), `/entrar`, `/recuperar-senha` e `/nova-senha` (change `enderecos-do-painel`, decisão do
  Gabriel de 28/12/2026). Ali, `/noticias`, `/eventos` e `/processo-seletivo` são as telas da diretoria; em `liacup.com.br`, continuam as páginas do site. Com o painel no ar, um endereço ali que comece por `/painel` não
  existe: dá "página não encontrada".
- **Na prévia, que não tem subdomínio, o painel continua em `/painel`**, `/painel/noticias`, `/painel/eventos`, `/painel/processo-seletivo`, `/painel/entrar`, `/painel/recuperar-senha` e `/painel/nova-senha`,
  junto do site. Por isso ela não prova os endereços curtos: na Vercel, a primeira prova deles é com o domínio e o painel ligado, na
  `aceite-da-r3`. Na máquina e no CI, os testes os conferem.
- **Limite da prévia:** ali, uma ação do painel enviada a outra tela, até a uma página do site, acontece, porque os dois têm o mesmo endereço. Só com
  a sessão e a origem certas, e só na conta de quem a enviou. Em `painel.liacup.com.br`, nada acontece. Os testes conferem os dois casos.
- **`/painel` ainda aparece por dentro**, com o painel no ar: a pasta do código chama-se assim, e o Next a escreve em cabeçalhos internos e
  nos dados da página. Não abre nada.
- Na sua máquina, `http://localhost:3000/painel` responde "página não encontrada", de propósito. O Chrome, o Edge e o Firefox acham
  `painel.localhost` sozinhos.
- **A prévia depende da `VERCEL_ENV`**, uma variável que a Vercel escreve. Se um dia `/painel` parar de abrir nas prévias, confira se as
  variáveis de sistema estão ligadas no projeto da Vercel. A falta dela só fecha: em produção, nada se abre por isso.
  **Na sua máquina é o contrário:** não a escreva no `.env`. Com ela, `painel.localhost` deixa de ser o painel.
- **Limite:** um endereço com barra no fim, como `/entrar/`, passa por dois desvios. Primeiro o próprio Next tira a barra (308), e só
  depois vem a resposta de verdade. É igual no site e no painel, ligado ou desligado.

### `PAINEL_PUBLICADO`: o interruptor do painel da diretoria

É o terceiro interruptor, só do painel. Ele existe para que o painel
entre na `main` sem aparecer para ninguém antes da hora, em dia diferente do lançamento da R2 (change
`entrar-no-painel`, Q2 (a)). Não é segredo.

**Só o texto exato `true` liga**, como nos outros dois. Qualquer outro valor, ou a variável ausente, deixa o
painel **desligado**. E o `SITE_PUBLICADO` vence: com o site não publicado, o painel fica
desligado, mesmo com `true`.

| Com o site publicado        | Painel desligado                                  | Painel ligado (`true`)                                 |
| --------------------------- | ------------------------------------------------- | ------------------------------------------------------ |
| `painel.liacup.com.br`      | Leva à página inicial do site, por enquanto (307) | O painel; quem não entrou é levado a `/entrar`         |
| `liacup.com.br/painel`      | Página não encontrada (404)                       | Página não encontrada (404)                            |
| `/painel`, numa prévia      | Página não encontrada (404)                       | A entrada abre                                         |
| As ações                    | Recusadas, sem nenhum pedido ao serviço de contas | Só pelo endereço do painel, com o limite de tentativas |
| Menu, rodapé e mapa do site | Não citam o painel                                | Não citam o painel                                     |

**Desligar o painel não apaga conta nenhuma** nem encerra a sessão de quem já tinha entrado: só fecha a porta. Ligou de
novo antes de 12 horas, quem estava dentro continua.

**Como fica na Vercel.** Em _Settings › Environment Variables_:

| Ambiente                       | `PAINEL_PUBLICADO`                      | `SAL_DO_RESUMO_DE_ORIGEM`                      |
| ------------------------------ | --------------------------------------- | ---------------------------------------------- |
| **Production**                 | **sem** a variável até a `aceite-da-r3` | no passo das migrações, com a prova registrada |
| **Preview** geral              | `true`                                  | um sal só das prévias                          |
| **Preview** da `release/1.0.0` | `false`                                 | não precisa                                    |

Quem põe os valores é o Gabriel, no fim do grupo de changes. Onde o painel estiver ligado, o mesmo ambiente precisa também das
duas variáveis do banco (`NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY`), e o banco, das migrações até a `0027` e da
[prova registrada](#sal_do_resumo_de_origem-o-segredo-do-limite-de-tentativas). **Mudar
a variável só vale depois de uma nova implantação.**

- **Ligar em produção** não é um passo só: antes vêm as condições da primeira conta, escritas no
  [plano](docs/PLANO-DE-DESENVOLVIMENTO.md), e a resposta do Gabriel sobre [a chave de produção](#a-chave-secreta-de-produção).
- **Voltar atrás:** em _Production_, apagar `PAINEL_PUBLICADO` e pedir uma nova implantação.
- **Conferir depois:** abra `https://painel.liacup.com.br/entrar`. Desligado, você cai na página inicial do site.

**Na sua máquina.** Para ver a tela com o `npm run dev`, acrescente ao seu `.env` a linha `PAINEL_PUBLICADO=true`, e aponte
as duas variáveis do banco para o projeto de **teste**, nunca para o de produção. Depois, abra `http://painel.localhost:3000`.

### `SAL_DO_RESUMO_DE_ORIGEM`: o segredo do limite de tentativas

O painel conta as tentativas de entrar para segurar quem tenta adivinhar uma senha: em 15 minutos, 5 com o mesmo e-mail e do
mesmo endereço, 20 do mesmo endereço e 30 com o mesmo e-mail. Em 1 hora, são 3 pedidos de link por e-mail e 10 por
endereço, e 10 trocas de senha por endereço. O banco guarda só resumos, e este sal é o que impede alguém de
desfazê-los ([docs/DADOS-PESSOAIS.md](docs/DADOS-PESSOAIS.md), seções 1.3 e 1.4).

**É segredo.** Sem prefixo `NEXT_PUBLIC_`, um valor diferente em cada ambiente, nunca no repositório. Para sortear um, na hora
de colar na Vercel, sem mostrá-lo na tela:

```bash
export SAL_DO_RESUMO_DE_ORIGEM="$(node.exe -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))")"
```

É `node.exe` porque, no Git Bash do Windows, o `node` dentro de `$( )` falha com "stdout is not a tty". Fora do Windows, o
comando é `node`. Confira só o tamanho, que precisa ser 43:

```bash
echo "tamanho: ${#SAL_DO_RESUMO_DE_ORIGEM}"
```

**Antes de copiar,** desligue o **histórico** e o **compartilhamento entre dispositivos** em _Configurações › Sistema › Área de
transferência_ do Windows. Com o histórico ligado, o Windows guarda o que você copiou, mesmo depois de copiar outra coisa por cima; com o
compartilhamento, o sal pode ir a outro aparelho. Só religue depois de limpar, no fim.

Ponha-o na área de transferência e cole na Vercel:

```bash
printf %s "$SAL_DO_RESUMO_DE_ORIGEM" | clip
```

Depois de registrar a prova, abaixo, limpe a janela e a área de transferência:

```bash
unset SAL_DO_RESUMO_DE_ORIGEM; printf %s "limpo" | clip
```

**Sem o sal, ninguém entra:** a tela diz "Não foi possível entrar agora. Tente de novo em alguns minutos.". É de propósito:
entrar sem o limite seria pior.

**Sal novo precisa ter a prova registrada, ou ninguém entra.** O banco só conta para quem prova que tem o sal, e guarda só um
resumo dessa prova. Assim, quem tem apenas a chave pública não mexe na contagem. O comando lê o sal **do terminal**, com pelo
menos 32 caracteres, e nunca do `.env`; com `--projeto producao`, pede também [a chave de produção](#a-chave-secreta-de-produção).
O rótulo é um nome seu para aquele sal:

```bash
npm run banco:prova -- registrar --projeto teste --rotulo previas
```

`listar` mostra os rótulos registrados, e `apagar` tira um.

**Para trocar o sal sem trancar ninguém, nesta ordem:** sorteie o novo; registre a prova dele com um rótulo novo; troque o
valor na Vercel e peça uma nova implantação; entre no painel para conferir; e só então apague o registro antigo. A troca zera
a contagem das tentativas, e nada mais.

### Notícias pelo painel

Em _Notícias_, a diretoria vê todas: o rascunho, a publicada e a arquivada. Cria com _Nova notícia_ e altera pelo lápis. A notícia nova
**fica como rascunho**, e quem visita o site não a vê até alguém publicar.

- **Publicar:** no formulário, _Revisar e publicar_ salva e mostra a notícia como ela fica no site; ali, _Publicar_ a põe no ar. Na lista, é o
  ícone do globo. Salvar, sozinho, nunca publica um rascunho.
- **Tirar do ar:** a notícia sai do site e volta a ser rascunho. Na lista, é o ícone do globo riscado.
- **Arquivar:** guarda a notícia que não se usa mais, e a tira do site, se ela estiver lá. _Restaurar_ a traz de volta, sempre como
  rascunho. Nada se apaga.
- **Achar uma notícia:** escreva parte do título, com ou sem acento, ou escolha a situação. Busque pelo assunto, e não pelo nome
  de alguém: o que se busca fica no endereço da página.
- **O site mostra só as 50 notícias mais novas,** 12 ao abrir e mais 12 a cada toque em _Mostrar mais_.
- **Pôr ou trocar a foto:** no cartão _Imagem_ do formulário, escolha um JPG, PNG ou WebP, escreva a descrição e salve. A descrição é obrigatória: é
  o que ouve quem não vê a foto. **Só use foto com a autorização de quem aparece nela**, e não escreva nomes na descrição.
- **Tirar a foto:** marque _Tirar a foto_ e salve. Ela é apagada e não dá para recuperar. No site, some em cerca de 2 minutos.
- **Se alguém pedir para sair de uma foto,** é por ali que se atende (`docs/DADOS-PESSOAIS.md`, 1.6). No mesmo dia, faça também a conferência abaixo.
- **Conferir se sobrou foto apagada:** uma vez por mês, e no dia em que alguém pedir para sair de uma foto. Quem faz é quem cuida do Supabase:
  1. abra o projeto do site em `supabase.com`, o que está no ar, e não o de teste, e toque em _SQL Editor_. Se ele mostrar um papel (_role_), deixe em
     `postgres`, como vem: com outro, a lista pode sair vazia mesmo tendo sobrado foto;
  2. cole a consulta abaixo e toque em _Run_. Pode rodar sem medo: ela só lê, e não apaga nem muda nada:

     ```sql
     select name, created_at, created_at < now() - interval '1 hour' as pode_apagar
     from storage.objects o
     where bucket_id = 'fotos-das-noticias'
       and not exists (select 1 from public.noticias n where n.foto_arquivo::text = o.name)
     order by created_at;
     ```

  3. se não vier nenhuma linha, não sobrou nenhuma;
  4. se vier alguma, é foto que nenhuma notícia usa. Olhe a coluna `pode_apagar`. Onde ela diz _false_, a foto foi enviada há menos de uma hora, e alguém
     pode estar salvando: espere completar a hora e rode a consulta de novo, sem dar o pedido por atendido. Se a foto é de quem pediu para sair, volte
     **no mesmo dia** para terminar. Onde ela diz _true_, abra _Storage_, entre em `fotos-das-noticias` e ache o arquivo com aquele
     nome. **Compare o código inteiro, letra por letra, antes de apagar:** ali nada impede apagar uma foto em uso, e não há como trazê-la de volta.
     Apague **só** as que a consulta mostrou com _true_. Não mude nenhuma configuração do balde: ele fica privado;
  5. rode a consulta de novo, para ver que as que você apagou sumiram.
- **Cabem perto de 950 fotos,** na conta mais apertada. O portal ainda não avisa quando o espaço está acabando.

- **Fonte é setor ou veículo**, como "Comunicação da UnB", e nunca o nome de uma pessoa. O portal não tem como conferir isso.
- **Depois de publicar, tirar do ar ou corrigir uma publicada,** confira no site, recarregando a página. Se ainda aparecer a versão antiga,
  recarregue de novo alguns segundos depois. Quem já estava com a página aberta só vê a mudança quando recarregar.
- **"Esta notícia mudou depois que você a abriu":** este envio não foi gravado, e o que você escreveu continua na tela. _Abrir a versão salva_ a
  mostra em outra aba. Pode ter sido outra pessoa, ou uma tentativa sua, anterior, que ficou sem resposta.
- **"Não recebemos a confirmação":** a mudança pode ter sido feita. Confira a lista antes de tentar de novo. Se ficarem dois rascunhos
  iguais, arquive um deles.
- **Depois de 12 horas sem usar o painel**, salvar leva à tela de entrada, e o que estava escrito se perde. Texto longo, escreva antes
  noutro lugar.

### Eventos pelo painel

Em _Eventos_, a diretoria vê todos, do mais distante no futuro ao mais antigo. Cria com _Novo evento_ e altera pelo lápis. O evento novo
**fica como rascunho**, e quem visita o site não o vê até alguém publicar.

- **Publicar:** no formulário, _Revisar e publicar_ salva e mostra o evento como ele fica no site; ali, _Publicar_ o põe no ar. Na lista, é o ícone
  do globo. Salvar, sozinho, nunca publica um rascunho.
- **Publicar um evento que já passou:** pode. Ele vai para "Anteriores", sem o link de inscrição, e a tela avisa.
- **Tirar do ar:** o evento sai do site e volta a ser rascunho. Na lista, é o ícone do globo riscado.
- **Arquivar:** guarda o evento que não se usa mais, e o tira do site, se ele estiver lá. _Restaurar_ o traz de volta, sempre como rascunho.
  Nada se apaga.
- **Depois de mudar a data, confira no site:** o evento pode passar de "Próximos" para "Anteriores", ou voltar, e a tela não avisa.
- **Tipo, hora de fim e observação** aparecem em `/eventos`. Na página inicial, só o tipo e a hora de fim.
- **"Próximos" e "Anteriores"** saem da data, sozinhos. Ninguém escolhe, e o evento muda de lado quando o dia dele passa.
- **Data e horas:** só a data é obrigatória. Sem hora, o site mostra só o dia. A hora de fim é no mesmo dia do início.
- **Evento de mais de um dia,** como uma jornada: crie um evento para cada dia.
- **"O fim gravado é…" ou "Há um fim gravado…":** alguém gravou o fim por fora do painel. Informe a hora de fim, ou marque _Apagar o fim gravado_, e
  salve.
- **Link de inscrição:** o endereço completo, começando com `https://`. O site o mostra enquanto o evento não passa.
- **Nome de quem vai falar,** só com a autorização da pessoa. Nunca telefone nem dado de paciente (`docs/DADOS-PESSOAIS.md`, 1.7).
- **Num evento que já está no site,** salvar vale para lá também. Confira recarregando a página, como nas notícias.
- Os avisos de quando não salvou são os das notícias, acima.

**"Não foi possível conferir a sua conta agora",** nas notícias e nos eventos: nada foi salvo, e o texto continua na tela. Espere alguns minutos e salve de
novo, sem fechar a página.

### Edital pelo painel

Em _Processo seletivo_, a diretoria põe o edital no site, em PDF. Há um de cada vez: o que está no site e, se alguém enviou outro, o que está à espera.

- **Enviar:** escreva o número, como `02/2026`, escolha o PDF, de até 3,5 MB e sem senha, e toque em _Enviar e revisar_. Nada vai ao site ainda.
- **Publicar:** a tela seguinte mostra o botão como ele fica no site. Toque nele para conferir se é o arquivo certo, e depois em _Publicar_.
- **Trocar:** envie o novo e publique. **O antigo é apagado do portal.** Antes de publicar, a tela oferece baixá-lo: é a última chance de guardar uma cópia.
- **Tirar do ar:** o edital sai do site, e o arquivo é apagado. Não há volta.
- **Descartar:** apaga o que está à espera. O site não muda.
- **O endereço antigo** ainda pode abrir o arquivo por cerca de 2 minutos. Quem já baixou continua com a cópia.
- **Publicar o edital não abre inscrição.** Quem abre são as datas do cronograma, na parte de baixo da mesma tela.
- **Antes de enviar, confira o que o arquivo traz.** Nunca telefone, e-mail pessoal, CPF nem lista de pessoas inscritas (`docs/DADOS-PESSOAIS.md`, 1.8).
- **Para tirar o nome de quem escreveu, no Word:** em _Arquivo › Informações_, _Verificar se há Problemas › Inspecionar Documento_, remova _Propriedades do Documento e Informações Pessoais_, e só então salve
  como PDF. **No Google Docs:** baixe em _Arquivo › Fazer download › Documento PDF_, e abra as propriedades do PDF para conferir se há nome ali.
- **"Este PDF tem um programa, um formulário ou um arquivo dentro":** abra o documento original e salve de novo como PDF simples. Se só existir o PDF, use _Imprimir › Salvar como PDF_.
- **"O arquivo ainda não foi apagado":** ele não está mais oferecido no site, e o portal tenta de novo na próxima mudança do edital, a partir do dia seguinte. **Se o arquivo traz dado de alguém, não espere:** quem cuida do
  Supabase o apaga no mesmo dia. É passo de pessoa, nunca de agente. **Faça o mesmo sempre que alguém tiver
  enviado, por engano, um arquivo com dado de alguém,** mesmo que já o tenha trocado, tirado ou descartado, e mesmo que a tela tenha dito que o envio não deu certo: em alguns casos o arquivo fica guardado sem que a tela avise:
  1. abra o projeto do site em `supabase.com`, o que está no ar, e não o de teste, e toque em _SQL Editor_, com o papel (_role_) em `postgres`, como vem;
  2. cole a consulta abaixo e toque em _Run_. Ela só lê:

     ```sql
     select name, created_at, created_at < now() - interval '1 hour' as pode_apagar
     from storage.objects o
     where bucket_id = 'editais'
       and not exists (
         select 1 from public.edital e where o.name in (e.arquivo::text, e.espera_arquivo::text)
       )
     order by created_at;
     ```

  3. se não vier nenhuma linha, não sobrou nada. Se vier com `pode_apagar` em _false_, alguém pode estar enviando: espere completar uma hora e rode de novo;
  4. onde vier _true_, abra _Storage_, entre em `editais` e ache o arquivo com aquele nome. **Compare o código inteiro antes de apagar:** ali nada impede apagar o edital que está no site. Não mude nenhuma configuração do
     balde;
  5. rode a consulta de novo, para ver que ele sumiu.

### Inscrições pelo painel

Em _Processo seletivo_, abaixo do edital, a diretoria escreve as datas e o link do formulário. **O site abre e fecha as inscrições sozinho,** pelo horário de Brasília. Não há botão de abrir.

- **Abrir:** preencha as sete linhas e toque em _Salvar e revisar_. Nada vai ao site ainda. A tela seguinte mostra como as datas aparecem: abra o formulário por ali, em _Fazer inscrição_ ou _Testar o formulário_, confira se é o certo e se ele aceita respostas, e
  toque em _Publicar_. Se o início é hoje ou já passou, as inscrições abrem na hora; se não, abrem sozinhas no dia.
- **O link:** no Google Formulários, toque em _Enviar_, escolha o link e copie. O da barra do navegador, enquanto você edita, não serve, e a tela avisa.
- **Prorrogar:** mude o fim das inscrições, salve, revise e publique. Confira se as entrevistas e o resultado continuam depois do novo fim.
- **Encerrar antes:** mude o fim para uma data ou hora que já passou, salve, revise e publique. As datas continuam na página.
- **Tirar do ar:** as datas e o link saem do site, e não há volta: para usá-los de novo, é preciso preencher outra vez.
- **No fim do prazo, feche também o formulário no Google.** O portal não faz isso, e quem já tem o link ainda consegue enviar.
- **Depois do dia do resultado,** a página volta sozinha ao normal, sem as datas.
- **"Não recebemos a confirmação":** a mudança pode ter valido ou não. Abra a tela de novo e o site, e confira antes de repetir. Espere alguns minutos e confira outra vez, principalmente se você encurtou o prazo.

### Quem esqueceu a senha do painel

1. Na tela de entrada, toque em **"Esqueci minha senha"** e digite o e-mail da conta. A resposta é a mesma para qualquer
   e-mail, de propósito: a tela não conta a ninguém quem tem conta.
2. Se a conta existir, o link chega em alguns minutos. Procure também no spam. Ele vale **1 hora** e **uma vez só**, e um pedido
   novo cancela o link anterior. Se o link disser que não vale mais logo depois de chegar, alguém pode ter feito outro pedido:
   use sempre o do último e-mail.
3. Abra o link e crie uma senha de pelo menos 12 caracteres. Uma frase serve. Os outros aparelhos saem, e este entra.

- **Quem errou muito a senha e ficou trancado** sai por aqui, sem esperar os 15 minutos.
- **O link não chegou:** confira se o e-mail é o da conta e se a pessoa ainda tem conta. Depois de 3 pedidos em 1 hora, nada
  mais é enviado, e vale o link do último e-mail. Se ninguém recebe, o problema é o envio: em produção, ele só funciona com o
  Resend ligado ao Supabase.
- **"Esta conta não tem acesso ao painel":** falta o papel ([quem pode escrever no banco](#quem-pode-escrever-no-banco)).
- **Na sua máquina, nenhum e-mail sai**: ele fica guardado no banco local. No projeto de teste, o Supabase só manda a quem é da
  equipe do projeto. O texto do e-mail fica em
  `supabase/modelos/troca-de-senha.html`; mudou ali, mude também no painel do Supabase de produção, que não lê esse arquivo.

### `VERCEL_AUTOMATION_BYPASS_SECRET`: segredo de uso local do líder técnico

É a chave que deixa um comando ler os cabeçalhos da prévia da Vercel, que tem proteção de acesso
(o pedido P23 do `docs/SEGURANCA.md`, seção 5). **É segredo:** mora só no `.env` de quem roda o
pedido, nunca no repositório, e o pedido a lê sem imprimi-la. O site não usa esta variável, e quem
só desenvolve não precisa dela. Nenhum código a lê pelo nome, e o `tests/politicas/ambiente.ts`, que
prepara os testes de política, só carrega do `.env` os três nomes do projeto de teste.

## Dependencias

O projeto tem **25 dependencias diretas** — 6 de execucao e 19 de desenvolvimento —, contadas no
`package.json` em 30/12/2026. A ultima a entrar, `sharp`, que trata a foto das noticias no servidor, esta justificada no
`design.md` (D3) da `imagem-das-noticias`; a anterior, `@supabase/ssr`, na proposta da `entrar-no-painel`; e a de antes dela, `@fission-ai/openspec`, na da `completar-ci-do-novo-fluxo` (Q3 (a)); a origem de cada uma das outras nao foi
reconferida nessa change. As da fundacao estao justificadas em
[`docs/historico/specs/001-fundacao-tecnica/plan.md`](docs/historico/specs/001-fundacao-tecnica/plan.md).

**Dependencia nova se justifica na tabela do plano ANTES de entrar, nao depois.** Nao e burocracia:
cada biblioteca e uma coisa a mais para a proxima pessoa entender.
