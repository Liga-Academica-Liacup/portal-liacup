# Relatório — leitura-de-noticias-e-eventos

Copie para `openspec/changes/<change>/relatorio.md` no começo da change. Cada agente escreve a
própria seção; a do agente que não entrou recebe uma linha dizendo por quê. Número quando houver
número. Incompleto declarado incompleto.

## especificador

- **Artefatos:** `openspec/changes/leitura-de-noticias-e-eventos/proposal.md`, `design.md`, `tasks.md`,
  `specs/leitura-de-noticias-e-eventos/spec.md` (capacidade nova, 5 requisitos, 22 cenários) e
  `specs/camada-de-dados/spec.md` (1 requisito novo, 6 cenários) · 6 requisitos · 28 cenários · 12 tarefas
- **Questões em aberto:** Q1 a forma de leitura, recomendo (a), a cada pedido com o cache de 5 min de hoje; Q2 o evento de
  hoje, recomendo (a), em próximos até a meia-noite de Brasília; Q3 o nome do arquivo de exemplo, recomendo (a), renomear
  o `seed.sql` inteiro para `dados-de-exemplo.sql`; Q4 o molde `src/features/exemplo/`, recomendo (a), ele fica e o teste
  fecha o import; Q5 o `git add .env.example` do Gabriel, recomendo (a), junto com este Portão 1; Q6 as linhas 114–115 do
  `.env.example`, que contradizem a spec de base, recomendo (a), corrigir no mesmo passo.
- **Decisões no design, sem Qn:** a leitura das arquivadas sai (D2); limite de 1 a 50 nas duas features, também nos
  eventos, que o briefing não pedia (D2, D4); desempate final por `id` (D2); tempo limite de 5 s (D1); o endereço seguro vai
  para `src/lib/utils/` (D5); o cliente só se troca no teste, pela troca do módulo (D6).
- **Incompleto:** não medido e não conferido: (1) como o cache de dados do Next 16.4.6 se comporta com o banco fora e com o
  cabeçalho da chave numa página feita a cada pedido. Li só a documentação local, e quem mede é a primeira página; (2) que
  projeto do banco as prévias da Vercel usam, porque o README não diz; (3) não li o `tests/barreiras/dados-iniciais.test.mjs`
  inteiro nem o `scripts/escrever-no-banco/funcoes.mjs`, só as linhas que citam o arquivo. O número "uns oito arquivos" da
  Q3 vem do `grep`; (4) não li as seções do `SEGURANCA.md` §4 e §5 fora das linhas citadas no briefing. A lista exata do
  guardião sai da "Conferência proporcional" pelo diff, na hora.

## dev-frontend

Passagem 1 (tarefas 3.1, 3.2, 3.3 e 4.1), 20/12/2026.

- **Arquivos:** criados `src/lib/supabase/leitura.ts` (`ResultadoDeLeitura`, tempo limite de 5 s, teto 50,
  `limiteDaLeitura`, `lerDoBanco`), `src/lib/utils/endereco-seguro.ts` e `.test.ts`, `src/features/eventos/`
  (`tipos.ts`, `regras.ts`, `regras.test.ts`, `dados.ts`, `dados.test.ts`) e
  `tests/barreiras/producao-sem-exemplo.test.mjs`; alterados `src/features/noticias/dados.ts` e `dados.test.ts`, e
  `tests/banco/leitura-publica.test.ts` (só o carregamento: import comum da camada de eventos, contrato e casos iguais);
  apagado `src/features/noticias/regras.ts` (a regra foi para `lib/utils`, D5) · **tokens novos:** nenhum.
- **3.1, RP-12:** vermelho contra a leitura de hoje: `Tests 22 failed | 2 passed (24)` (verdes já hoje: colunas e
  filtro); `endereco-seguro.test.ts` com o módulo ausente: `Tests no tests`, código 1. Verde: `Tests 31 passed (31)`
  nos dois arquivos. O log é uma linha fixa: `[noticias] leitura indisponivel: resposta do banco (503)` | `rede` |
  `tempo esgotado` | `configuração ausente`.
- **3.2, RP-12:** módulo ausente: `Failed to resolve import "./regras"`, `Tests no tests`. Versão errada (dia UTC
  com −3 fixo), só no disco e sobrescrita: `Tests 3 failed | 6 passed (9)`, entre eles
  `× '22h de D, que já é D+1 em UTC: o dia …'` (`Expected: "2031-06-10T03:00:00.000Z"` `Received:
  "2031-06-11T03:00:00.000Z"`), o das 23h59 e o do horário de verão de 2018. Verde: `Tests 9 passed (9)` ·
  `Instantes da fronteira de Brasília conferidos: 9`.
- **3.3, RP-12:** módulo ausente: `Failed to resolve import "./dados"`, `Tests no tests`. Verde: os dois arquivos de
  eventos, `Tests 42 passed (42)`.
- **4.1, RP-12:** árvore falsa: `violações: 3` (`src/features/noticias/dados.ts importa
  src/features/noticias/noticias-exemplo.ts`; `src/lib/ler.ts nomeia o arquivo de exemplo
  "supabase/dados-de-exemplo.sql"`; `supabase/migrations/0002_dados.sql traz a marca [EXEMPLO]`); uma segunda árvore
  com migração que cita o arquivo, `scripts/outro.mjs` e `config.toml` fora do comentário: 3. Import plantado só no
  disco em `src/features/noticias/dados.ts`: `repositório: arquivos do caminho de produção lidos: 163 · migrações: 16
  · citações do arquivo de exemplo do banco: 24 · violações: 1` · `- src/features/noticias/dados.ts importa
  src/features/exemplo/dados.ts` · `Tests 1 failed | 3 passed (4)`, código 1. Arquivo restaurado da cópia (`cmp`
  igual, 0 ocorrências de `features/exemplo`): `violações: 0` · `Tests 4 passed (4)`, código 0.

| Comando | Código | Contadores |
| --- | --- | --- |
| `npm run verificar` | 0 | 817 rastreados · tokens: 193 arquivos em `src/`, nenhuma medida à mão · Prettier ok · chave: 379 varridos, 0 ocorrências |
| `npm test` | 0 | `Test Files 49 passed (49)` · `Tests 3169 passed (3169)` |
| `npx playwright test` | 0 | `747 passed` · `18 skipped` |
| `git grep -n listarNoticiasArquivadas -- src` | 1 | sem saída |
| `git grep -n -e 'features/noticias' -- src/features/eventos` | 1 | sem saída |
| `git diff --exit-code main -- src/app public src/lib/supabase/tipos.ts` | 0 | sem saída |

- **Decisões de implementação, para o revisor:** (1) a leitura cancela o pedido pelo `abortSignal` e corre contra um
  relógio de 5 s, porque o `postgrest-js` refaz o GET com falha de rede até 3 vezes (1 s, 2 s, 4 s): o banco fora dá
  `indisponivel` em no máximo 5 s; (2) erro com `status` 0 é `rede`, acima de 0 é `resposta do banco (<status>)`;
  (3) no teste da 4.1, o `supabase/config.toml` pode citar o arquivo de exemplo **só em comentário** (o D8 não o lista;
  ele cita hoje, num comentário, e o `[db.seed]` está desligado), e `.md`/`.txt` contam como documento; (4) arquivo do
  caminho de produção não entra também na contagem de citações, para a mesma falha não contar duas vezes.
- **Melhorias de UI ou UX propostas:** nenhuma (sem tela).
- **Incompleto:** não rodei `test:banco` nem `test:banco:local` (tarefa 3.4, do líder técnico); a suíte de banco passa
  no `tsc`, mas não a vi verde contra o banco. `README.md`, `docs/DADOS-PESSOAIS.md` e `supabase/README.md` aparecem
  alterados no `git status` e não são meus.

## dev-dados

Passagem 1 (tarefas 2.1 e 2.2), 20/12/2026.

- **Migrações:** nenhuma (16 em `supabase/migrations`) · **tabelas:** nenhuma alterada; a suíte lê e escreve só as
  linhas dela em `noticias` e `eventos` · `src/` intocado, `src/lib/supabase/tipos.ts` igual.
- **Arquivos:** criado `supabase/dados-de-exemplo.sql` e `tests/banco/leitura-publica.test.ts`; apagado do disco
  `supabase/seed.sql` (sem `git mv`/`git rm`; os dois caminhos ficam para o `git add` do líder técnico); alterados
  `scripts/banco-local.mjs`, `scripts/escrever-no-banco.mjs`, `scripts/escrever-no-banco/funcoes.mjs`,
  `supabase/config.toml` (só o comentário), `tests/barreiras/dados-iniciais.test.mjs`,
  `tests/barreiras/escrever-no-banco.test.mjs`.
- **2.1:** mesmo conteúdo e mesmos 27 identificadores; os eventos 401 e 402 passam a
  `(date_trunc('day', now() at time zone 'America/Sao_Paulo') ± interval '30 days' + interval '19 hours') at time zone
  'America/Sao_Paulo'`. RP-12, vermelho 1 (teste apontado para o nome novo, antes do arquivo):
  `Error: ENOENT: no such file or directory, open '...\supabase\dados-de-exemplo.sql'` · `Tests no tests`, código 1.
  Vermelho 2 (caso novo, arquivo com a data fixa): `× o evento futuro cai depois do dia da carga, e o passado antes, no
  fuso de Brasília` · `AssertionError: data escrita por extenso envelhece: expected true to be false` ·
  `Tests 1 failed | 8 passed (9)`, código 1. Verde: `Tests 9 passed (9)`, código 0. No projeto de teste, depois do
  `banco:semear`: 401 = `2027-01-19T22:00:00+00:00` (19/01/2027 19h de Brasília, futuro), 402 =
  `2026-11-20T22:00:00+00:00` (passado).
- **2.2:** 15 casos: notícias 4 (rascunho e arquivada fora, ordem com desempate por `ordem` contra o `id`, limite 2,
  campos públicos); eventos 7 (23h59 de D, 00h01 de D+1, evento de hoje, ordem das duas listas, limite, não publicado e
  arquivado fora, campos públicos com a inscrição `https`); banco fora 3 (porta fechada de `127.0.0.1`); chave 1
  (cliente de serviço nunca criado). Linhas com identificador fixo `20310000-…` e marca `[TESTE-DE-LEITURA]`, em 2031.
  Contadores que ela imprime: casos de linha que não pode sair (2 casos, 4 verificações com a camada pronta) e linhas
  que sobraram.

| Comando | Código | Contadores |
| --- | --- | --- |
| `npm test` | 0 | `Test Files 45 passed (45)` · `Tests 3106 passed (3106)` |
| `npm run test:banco:local`, depois da 2.1 e antes da suíte nova | 0 | migrações 16 · `linhas depois da primeira carga do seed: 27` e `da segunda: 27` · `celulas verificadas: 412 · de permissao: 90 · de recusa: 322` · `Tests 374 passed (374)` · `=== PASSOU ===` |
| `npm run banco:semear -- --projeto teste` | 0 | `=== EXECUTADO — semear, TESTE ===` |
| `git grep -n -F 'seed.sql' -- scripts tests .github supabase/config.toml` | 1 | sem saída |
| `npm run test:banco:local`, com a suíte nova (vermelho esperado) | 1 | 27 e 27 linhas · `Tests 14 failed \| 375 passed (389)` · `a suíte de banco terminou com erro (código 1)` · `=== FALHOU — banco local ===` |
| `npm run test:banco` (projeto de teste, vermelho esperado) | 1 | `Tests 14 failed \| 375 passed (389)` · `celulas verificadas: 412 · de permissao: 90 · de recusa: 322` |

- **Os 14 vermelhos, iguais nos dois bancos:** 4 das notícias (`expected undefined to be 'disponivel'`: a leitura de
  hoje devolve lista, sem limite); 10 dos eventos e do banco fora (7 + 2 com `Cannot find package
  '@/features/eventos/dados'`; o das notícias com o banco fora, `expected [] to deeply equal { situacao: 'indisponivel'
  }`). Verde já hoje: 1, o do cliente de serviço, porque a leitura de hoje também não o cria.
- **Sobra no projeto de teste depois da execução:** a suíte imprime `linhas da suíte que sobraram no banco: 0`; e uma
  contagem à parte, com o cliente de serviço de teste, dá `noticias marca: 0 · em 2031: 0` e
  `eventos marca: 0 · em 2031: 0`.
- **Conferência da própria suíte, só na máquina:** uma camada de referência descartável, escrita num arquivo temporário
  em `tests/banco/` e apagado logo depois, deixou os 15 verdes no projeto de teste (0 linhas sobrando); a mesma com a
  fronteira em UTC deixou 6 vermelhos, entre eles o das 00h01. Nada disso ficou no disco.
- **Acesso por linha:** `banco:rls` não rodado à parte (sem migração); o verificador rodou dentro do `test:banco:local`:
  `=== VERIFICADO — LOCAL — banco local ===`. **Tipos:** `banco:tipos:check` não rodado (sem migração).
- **Incompleto e avisos:** (1) `npx tsc --noEmit` dá 9 erros, todos em `tests/banco/leitura-publica.test.ts`, todos da
  assinatura de hoje de `listarNoticiasPublicadas` (sem argumento, devolve lista); somem com a 3.1. A camada de eventos é
  carregada por um caminho que o `tsc` não segue, para o `verificar` da 3.1 não depender da 3.3; os tipos dela ficam
  declarados no teste (`agora` como `Date`), e a 3.3 pode trocar por import comum. (2) A suíte supõe que a camada pega o
  cliente só por `criarClienteDeLeituraPublica` ou `criarClienteDeServidor` de `@/lib/supabase/servidor`, como o D3 e o
  D6 dizem. (3) O comentário do `ci.yml` ("o seed do repositorio") não foi mexido: fica fora do meu escopo, e não cita
  `seed.sql`. (4) `README.md` e `supabase/README.md` ainda citam `seed.sql` (tarefa 5.1). (5) As palavras "seed" que
  ficam nas mensagens do `banco-local` e no rótulo `$seed$` do arquivo não foram trocadas, para não mexer nos testes
  que as leem.

## guardiao-visual

- **Comparado:** <n> páginas × <larguras> · lado a lado em `openspec/changes/<change>/prints/`
- **Diferenças:** <n> — <n> adaptação aprovada · <n> correção obrigatória · <n> melhoria a
  aprovar · <n> defeito
- **Cada diferença, uma linha:** <onde · o que mudou · caso>
- **Não comparado:** <qual página e por quê, ou "nada">

## qa-acessibilidade

- **Cobertura:** <páginas> × <larguras>
- **Medições:** axe <n> violações · rolagem horizontal <n> larguras com defeito · alvos <n>
  medidos / <n> abaixo de 44 px · foco <n> / <n> sem foco visível
- **Verificação nova demonstrada falhando:** <qual, ou "nenhuma verificação nova">
- **Defeitos:** <arquivo · largura · o que> · **sem cobertura:** <o que, ou "nada">

## revisor

### Passagem 1 · APROVADO COM RESSALVA

- **Conferiu:** 27 arquivos (17 do diff, com o R093, e 10 novos) · 4 critérios de aceite, 6 requisitos, 28 cenários, D1
  a D9 e Q1 a Q6 · 11 linhas da tabela do revisor, as camadas do PADROES §1 e o RP-12. Julgou certo o desvio do D9 na
  1.3 (o `:61` copia o ambiente inteiro).
- **Achados**, nenhum bloqueante:
  1. `docs/SEGURANCA.md:1180`, linha do LB-21: dizia que o `.env.example` ainda mandava para o `.env.local`. Texto.
     Corrigido.
  2. `.github/workflows/ci.yml:125`: o comentário ainda dizia "o seed do repositorio", e o D7 manda trocar. Texto.
     Corrigido ("os dados de exemplo do repositorio"). Primeiro escrevi o nome do arquivo no comentário, e o teste novo
     da 4.1 ficou vermelho (`.github/workflows/ci.yml cita o arquivo de exemplo do banco, fora da lista`): tirei o nome.
  3. `docs/DADOS-PESSOAIS.md:164` fora da lista do "Impacto": vai à seção 4 da entrega como fora do escopo declarado.
  4. `src/lib/supabase/servidor.ts:35`, fora do diff: a mensagem de erro manda copiar para o `.env.local`. Fica como
     pendência dita, sem correção nesta change (o arquivo é o único que lê a chave secreta, e não está na proposta).
  5. Registro: faltavam o `formatar:check` e os contadores da 1.1. A 1.1 está na seção dela (8aacc50: 9 · acbac07: 6 ·
     50692270664: 2 · `Q7: (b)`: 1 · `Q8: (a)`: 1, quando foi feita); o `npm run formatar:check` deu 0 depois da 1.3, da
     5.1 e da rodada de correção.
- **Não conseguiu conferir:** nada rodado (sem terminal); o critério 3 ainda sem a 6.1; o cache do Next com o banco
  fora, já não medido, e o cabeçalho `authorization` que desliga o cache em rota dinâmica
  (`node_modules/next/dist/server/lib/patch-fetch.js:430,450`), o que reforça a medida da `pagina-noticias`.

### Passagem 2 · APROVADO COM RESSALVA (invocação nova, só a rodada de correção)

- `docs/SEGURANCA.md:1180` confere com o `.env.example` e o README; `.github/workflows/ci.yml:125-126` só comentário, sem o
  nome do arquivo (conferi eu o `git diff main` do `ci.yml`: só essas linhas).
- Ressalvas, nenhuma bloqueia: o comentário do `ci.yml` não cita o nome novo, como o D7 pedia, porque o D8 e o teste da
  4.1 o proíbem; vai como desvio na seção 5 da entrega. A mensagem de erro de `src/lib/supabase/navegador.ts:29`, como a
  do `servidor.ts:35`, manda copiar para o `.env.local`: as duas vão como "não feito" na seção 5, para a próxima change
  que tocar `src/lib/supabase/`. A razão de não mexer agora é não abrir o arquivo da chave secreta sem proposta; o
  `navegador.ts` acompanha para as duas mensagens mudarem juntas.

## guardiao-appsec

O guardião não escreve: o líder técnico registra o relatório em uma tela por passagem, com a lista
de achados inteira; a saída de comando e o aceite do Gabriel vão literais.

### Passagem 1 · conferência completa (passo 1 da conferência proporcional: o diff toca a lista do gatilho)

- **Veredito:** APROVADO · bloqueante 0 · alta 0 · média 0 · baixa 0 · informativa 3 · conferência completa. 36
  arquivos, 35 lidos (o `relatorio.md` não, por regra; o AS-01 dele dependia de P1 a P9). AS-01 a AS-04, AS-06, AS-08 a
  AS-10, AS-16 e AS-17 sem achado; AS-05, AS-11 a AS-15 não se aplicam; nenhum risco aceito da §6 acionado; LB-11 e LB-21
  conferem com o código e com o `.env.example:3`.
- **Achados:**
  - I1 · AS-01 (inventário da §5) · informativa · confirmado · `docs/SEGURANCA.md:675-676` cita
    `tests/barreiras/escrever-no-banco.test.mjs:217` com `env:` na `:224`; depois desta change são `:224` e `:231`.
    Cenário: nenhum ataque; quem audita procura a linha errada. Critério: o inventário com `:224` e `:231`.
  - I2 · AS-01 / LB-21 · informativa · confirmado · fora do diff, `src/lib/supabase/servidor.ts:35` e
    `src/lib/supabase/navegador.ts:29` mandam copiar para o `.env.local`, e o `.env.example:3-8` manda para o `.env`.
    Cenário: falha segura (o script para como não verificado). Critério: as duas mensagens mandam para o `.env`, numa
    change que toque esses arquivos, sem mudar o `exigir`.
  - I3 · AS-07 / AS-15 · informativa · confirmado · `imagem_url` aceita qualquer host `https` (`noticias/dados.ts:60`),
    e a política de conteúdo só permite imagem de `'self'` e `data:` (`src/lib/utils/politica-de-conteudo.ts:78`,
    `:131`). Cenário: nesta change, nenhum; na `pagina-noticias`, imagem externa bloqueada, ou a política aberta a
    terceiro. Critério: o Portão 1 da `pagina-noticias` decide a origem das imagens.
- **Pedidos de comando:** todos na lista fechada, com `<caminho>` =
  `openspec/changes/leitura-de-noticias-e-eventos/relatorio.md`; o esperado de cada um, código 1 e saída vazia:
  - P1 · AS-01 · `git grep -c -a --untracked -e 'sb_secret_[A-Za-z0-9]' -- '<caminho>'` · saída vazia · código 1
  - P2 · AS-01 · `git grep -c -a --untracked -e 'sb_publishable_[A-Za-z0-9]' -- '<caminho>'` · saída vazia · código 1
  - P3 · AS-01 · `git grep -c -a --untracked -e 'eyJhbGci' -- '<caminho>'` · saída vazia · código 1
  - P4 · AS-01 · `git grep -c -a --untracked -e 'sbp_[A-Za-z0-9]' -- '<caminho>'` · saída vazia · código 1
  - P5 · AS-01 · `git grep -c -a --untracked -e 'gh[pousr]_[A-Za-z0-9]' -- '<caminho>'` · saída vazia · código 1
  - P6 · AS-01 · `git grep -c -a --untracked -e 'github_pat_[A-Za-z0-9]' -- '<caminho>'` · saída vazia · código 1
  - P7 · AS-01 · `git grep -c -a --untracked -e '_vercel_share=[A-Za-z0-9_-]' -- '<caminho>'` · saída vazia · código 1
  - P8 · AS-01 · `git grep -c -a --untracked -e 'PRIVATE KEY-----' -- '<caminho>'` · saída vazia · código 1
  - P9 · AS-01 · `git grep -c -a --untracked -e '[a-z0-9]\{20\}\.supabase\.co' -- '<caminho>'` · saída vazia · código 1
  - O sha256 do `ambiente-decidido.txt`: `node scripts/conferir-ambiente-local.mjs --change leitura-de-noticias-e-eventos`
    com código 0 (21 comparados, 1 aceito).
- **Riscos aceitos pelo Gabriel:** nenhum novo.
- **Os três informativos não viram correção nesta change** (lembrete do gestor: achado de texto que não bloqueia vira
  desvio): I1 e I2 vão à próxima change que tocar o inventário e `src/lib/supabase/`; I3 ao Portão 1 da
  `pagina-noticias`. Sem correção, não há passagem 2.

## Líder técnico — conferência de escopo

Escopo de escrita é instrução, não trava: depois de cada passagem, o `git status` só pode mostrar
arquivos do escopo daquele agente. Escopos esperados — `especificador` `openspec/` ·
`dev-frontend` `src/` · `dev-dados` `src/` e `supabase/` · `guardiao-visual` prints da change ·
`qa-acessibilidade` `tests/` · `revisor` nenhum · `guardiao-appsec` nenhum.

- **Arquivos fora do escopo, por agente:** nenhum até o Portão 1.

### Passagem 1 do `especificador` (Portão 1, 21/12/2026)

- Antes e depois: `HEAD` `8aacc50cacedc34d15d8c5e8ace3df70b756deef` · índice vazio · 197 commits alcançáveis · branch
  ausente no remoto · `main` remota `8aacc50cacedc34d15d8c5e8ace3df70b756deef` · conjunto `21128245`
  `active · 0 (o campo veio) · never · deletion,non_fast_forward,pull_request,required_status_checks` · iguais.
- Árvore: só a pasta da change. Conferência do ambiente local com código 0 (21 comparados, 1 aceito).
- Correção do líder técnico depois da passagem: o texto do requisito dos dados de exemplo passava de 500 caracteres e o
  `openspec validate --strict` falhava (1 falha); tirei as duas frases que os cenários já cobrem. Depois: 16 passam.
- Passagem 1 do `dev-dados` (tarefas 2.1 e 2.2): antes e depois, `HEAD` `8aacc50`, índice só `.env.example`, 197
  commits, branch ausente no remoto, `main` remota `8aacc50`, conjunto `21128245` igual; arquivos só em `scripts/`,
  `supabase/` e `tests/`, mais a seção dele no relatório. Conferência do ambiente com código 0; o `.git/config` foi de 18
  para 19 chaves, fora da lista 0: `branch.claude/project-thread-ohp006.vscode-merge-base`, gravada pelo editor. Depois
  da passagem, registrei com `git add` os dois caminhos da troca do arquivo de exemplo: o índice dá `M .env.example` e
  `R093 supabase/seed.sql -> supabase/dados-de-exemplo.sql`. Busca de segredo com código 0, 0 achados.
- Passagem 1 do `dev-frontend` (tarefas 3.1 a 3.3 e 4.1): antes e depois, `HEAD` `8aacc50`, índice `M .env.example` e
  o `R093` do arquivo de exemplo, 197 commits, branch ausente no remoto, `main` remota `8aacc50`, conjunto `21128245`
  igual, conferência do ambiente com código 0 (19 chaves, fora da lista 0); arquivos só em `src/` (fora `src/app`),
  `tests/barreiras/producao-sem-exemplo.test.mjs`, o carregamento de `tests/banco/leitura-publica.test.ts` e a seção
  dele no relatório. Os `README.md`, `supabase/README.md` e `docs/` que o `git status` mostrava são meus (5.1).
- Q6 (a), preparada antes do Portão 1: `liacup-ponte/copiar/env-example-leitura-q6.txt`, igual ao
  `env-example-papeis-3.txt` salvo as linhas 116 a 118.

## Líder técnico — tarefa 3.4, a suíte de banco verde

Os 14 casos que a 2.2 viu vermelhos nos dois bancos (4 de notícias, 9 de eventos, 1 do banco fora) agora passam; o 15º, o
do cliente de serviço, já passava. Nenhum comando mirou produção.

| Comando | Código de saída | Contadores |
| --- | --- | --- |
| `npm run test:banco:local` | 0 | `Test Files 9 passed (9)` · `Tests 389 passed (389)` · 27 linhas nas duas cargas · células 412 (90 de permissão, 322 de recusa) · `=== VERIFICADO — LOCAL — banco local ===` · `=== PASSOU — banco local: migrações, seed, suíte e verificador ===` |
| `npm run test:banco` (projeto de teste) | 0 | `Test Files 9 passed (9)` · `Tests 389 passed (389)` · células 412 (90 de permissão, 322 de recusa) |
| `npm run banco:rls` (projeto de teste, só leitura) | 0 | `VERIFICADO — TESTE` · 326 fatos do catálogo, iguais aos da lista nominal · esquemas `public`, `graphql_public`, `privado` · GraphQL desligado |

Nos dois bancos: `leitura pública: casos de linha que não pode sair: 4 · linhas da suíte que sobraram no banco: 0`.

## Líder técnico — tarefa 5.1, os textos

`SEGURANCA.md` versão 3.17 (§3 R2, com a camada e, em "pode dar errado", a prévia lendo o projeto de teste);
`src/lib/supabase/README.md` reescrito (os arquivos, qual cliente usar, o `ResultadoDeLeitura`); `README.md` e
`supabase/README.md` com o nome `dados-de-exemplo.sql`; o PLANO com a categoria, o projeto das prévias e a medida do
cache como pendências da `pagina-noticias`. Acréscimo: `docs/DADOS-PESSOAIS.md:164`, que citava no presente o teste
sobre o `seed.sql`. `grep -c -F 'Ainda vazio' src/lib/supabase/README.md` dá 0; `grep -c -F 'seed.sql' README.md
supabase/README.md` dá 0 e 0.

## Líder técnico — decisões do Portão 1, literais

Fonte: `C:\Projetos\liacup-ponte\para-o-dev.md`, "Portão 1 aprovado", 20/12/2026 22:20, do gestor.

> Portão 1 da `leitura-de-noticias-e-eventos` **aprovado**, com os 6 requisitos e as 12 tarefas. Conferido pelo gestor no
> disco: branch `claude/project-thread-ohp006`, só local, em `8aacc50` (a `main`); só a pasta da change, sem commit.
>
> Conferi também os dois textos do `copiar/`: a diferença entre eles é só nas linhas 116 a 118, a diferença para o
> `.env.example` da `main` é só o que a Q2 (c) da `-3` pede, e nenhuma linha traz valor de segredo. Conferi a Q6 no
> `tests/politicas/ambiente.ts`: ele carrega só os nomes da `NOMES_DO_AMBIENTE`, e a frase do texto da `-3` estava errada.
>
> Desvios aceitos: o requisito dos dados de exemplo encurtado; as arquivadas fora do código, o limite nos eventos, o
> desempate por `id`, o tempo limite de 5 s e o `enderecoSeguro` em `src/lib/utils/` (D1 a D5); o registro na 1.1 com as
> decisões deste Portão. Os três limites ditos sem solução ficam registrados no relatório e vão ao briefing das changes
> certas: a categoria e a migração, e o projeto do banco que as prévias da Vercel leem, na `pagina-noticias`; a data
> gravada com fuso, na R3.
>
> ## Decisões
>
> - **Q1: (a).** A cada pedido, com o cache de dados de 5 min do cliente de leitura pública, e a data de hoje fora do
>   cache. A medida do cache com o banco fora fica como tarefa da primeira página, a `pagina-noticias`.
> - **Q2: (a).** O evento do próprio dia fica em próximos até a meia-noite de Brasília.
> - **Q3: (a).** O `supabase/seed.sql` passa a `supabase/dados-de-exemplo.sql`, com as referências trocadas, e os eventos
>   de exemplo com data relativa à carga. O nome diz a verdade: nada desse arquivo vai a produção.
> - **Q4: (a).** O molde `src/features/exemplo/` fica, e o teste trata como produção todo `src/` que não seja teste nem
>   exemplo, mais o build e o interruptor.
> - **Q5: (a).** O passo do Gabriel vem logo depois desta aprovação, antes da 2.1. Mande a ele o comando pronto, numa
>   mensagem só, e confira o índice depois.
> - **Q6: (a).** O arquivo é o `copiar/env-example-leitura-q6.txt`, sha256
>   `6103c6ec49ba32d19799432243865cbe09feeba49e0ac5527226f55081187f00`. Confira o sha do arquivo no índice contra esse
>   antes de seguir.

## Líder técnico — tarefa 1.1, o registro literal

### A entrega final da `papeis-da-diretoria-no-banco-3`

Fonte: `C:\Projetos\liacup-ponte\historico\2026-12-20-2025-papeis-da-diretoria-no-banco-3-entrega-final.md`, entrega do
líder técnico ao gestor, 20/12/2026 20:25. Trechos literais:

> Lado do GitHub: `main` remota `8aacc50cacedc34d15d8c5e8ace3df70b756deef` · PR 39 `MERGED`, `headRefOid`
> `acbac073d8f3c0c4a32731e865bad1b3a8dd78c1` (igual ao sha aprovado), commit de merge
> `8aacc50cacedc34d15d8c5e8ace3df70b756deef`, base `main` · conjunto `21128245`
> `active · 0 (o campo veio) · never · deletion,non_fast_forward,pull_request,required_status_checks`, igual às leituras
> anteriores.
>
> | Comando | Código de saída | Contadores |
> | --- | --- | --- |
> | `gh pr view 39`, antes do merge | 0 | `acbac073d8f3c0c4a32731e865bad1b3a8dd78c1 main OPEN` |
> | `gh pr merge --merge --delete-branch --match-head-commit acbac073d8f3c0c4a32731e865bad1b3a8dd78c1` | 0 | `49c26a3..8aacc50`, avanço rápido local, 42 arquivos |
> | `gh pr view 39`, depois do merge | 0 | `MERGED acbac073d8f3c0c4a32731e865bad1b3a8dd78c1 8aacc50cacedc34d15d8c5e8ace3df70b756deef main` |
> | pais do commit de merge | 0 | `49c26a3211eda3cf02635a4c0eec03f2d5bc5541 acbac073d8f3c0c4a32731e865bad1b3a8dd78c1` |
> | `git ls-remote origin refs/heads/claude/project-thread-5zqt7f` | 0 | saída vazia: a branch remota foi apagada |
> | CI do push na `main`, execução `50692270664`, `8aacc50` | `success` | Verificacoes · Build para a barreira da chave · Chave fora do pacote · Tipos do banco: os 4 `success` |
> | `git status --porcelain` na `main` | 0 | 0 linhas; HEAD igual ao remoto |

### A conferência do gestor

Fonte: `C:\Projetos\liacup-ponte\historico\2026-12-20-2135-leitura-de-noticias-e-eventos-briefing.md`, briefing do
gestor, 20/12/2026 21:35:

> A `papeis-da-diretoria-no-banco-3` está fechada. Conferido pelo gestor: `main` local e remota em
> `8aacc50cacedc34d15d8c5e8ace3df70b756deef`, com os pais `49c26a3` e `acbac07` (o sha aprovado); árvore limpa; PR 39
> `merged` com esse commit de merge; pela API pública, a execução `50692270664` da `main` com os 4 jobs verdes. A
> referência local da branch apagada fica até um `fetch --prune`, aceito.

### O que veio da `-3`: a Q7 (b) e a Q8 (a)

Fonte: `C:\Projetos\liacup-ponte\historico\2026-12-20-2005-papeis-da-diretoria-no-banco-3-portao-2-aprovado.md`, "Portão
2 aprovado", 20/12/2026 20:05, do gestor:

> - **Q7: (b).** O `.env.example` fica para depois, sem sha novo agora. Na primeira tarefa da
>   `leitura-de-noticias-e-eventos` entram a linha no PLANO e o passo do Gabriel, com o texto de
>   `copiar/env-example-papeis-3.txt`, que fica guardado onde está. Prazo final: antes da `lancamento-r1`. Até lá a
>   contradição só faz o script parar como não verificado, e isso fica dito no relatório.
> - **Q8: (a).** As duas ressalvas de texto do `revisor` (o `chave-no-pacote.test.mjs:64` no inventário da §5 e o "Fica
>   dito" do LB-11) vão para a `leitura-de-noticias-e-eventos`, que mexe no `SEGURANCA.md`.

Pela Q6 (a) deste Portão, o texto da Q7 (b) passa a ser o `copiar/env-example-leitura-q6.txt`. Até o passo do Gabriel
(tarefa 1.2), o README manda os valores para o `.env` e o cabeçalho do `.env.example` da `main`, para o `.env.local`.

## Líder técnico — tarefa 1.2, o passo do Gabriel (Q7 (b) da -3, Q5 (a) e Q6 (a))

O comando que mandei ao Gabriel no Git Bash dele (21/12/2026 01:13 UTC), e a saída que ele me devolveu, literal:

```text
$ cd /c/Projetos/portal-liacup && git branch --show-current && cp /c/Projetos/liacup-ponte/copiar/env-example-leitura-q6.txt .env.example && git add .env.example && sha256sum .env.example && git diff --cached --name-only
claude/project-thread-ohp006
6103c6ec49ba32d19799432243865cbe09feeba49e0ac5527226f55081187f00 *.env.example
.env.example
```

Minha conferência do índice: `git diff --cached --name-only` dá só `.env.example`; `git ls-files -s` dá o blob
`7b1b1f6ee1db556125468a6bf5617d8a6ef3a3c5`, e `git cat-file -p` dele com `sha256sum` dá
`6103c6ec49ba32d19799432243865cbe09feeba49e0ac5527226f55081187f00`, igual ao aprovado pelo gestor na Q6 (a).
`grep -c -F 'Copie este arquivo para \`.env\`' .env.example` dá 1. Linha da Q7 (b) no PLANO, na R2, na linha desta change.
Daqui em diante, a leitura "índice igual antes e depois de cada passagem" parte de `.env.example` no índice.

## Líder técnico — tarefa 1.3, as ressalvas da Q8 (a) da -3

- O `chave-no-pacote.test.mjs:64` saiu da lista "processo filho sem `env:` explícito". **Desvio do D9:** fui para a lista
  "ambiente repassado inteiro", e não para a "com `env:` explícito, que não herda o ambiente": o teste passa `env:` (`:67`),
  mas com uma cópia do ambiente inteiro (`:61`), e o título daquela lista diria o contrário.
- A linha do LB-11 na §6: a frase do `process.env[nome]` agora vem antes do "todo uso [...] que não seja leitura de membro
  por nome", e o "Fica dito" declara o código montado em texto e executado (`eval`, `new Function`).
  `grep -c -F 'new Function' docs/SEGURANCA.md` dá 1. A versão do documento sobe na 5.1.

## Líder técnico — tarefa 6.1, a conferência final

Depois da rodada de correção do revisor e do archive (`2026-12-20-leitura-de-noticias-e-eventos`, +6 requisitos: 5 na
capacidade nova, com o "Purpose" escrito por mim no lugar do texto provisório do archive, e 1 em `camada-de-dados`):

| Comando | Código de saída | Contadores |
| --- | --- | --- |
| `npm run verificar` | 0 | barreira 3: 391 varridos, 31 entregues ao navegador, `=== VERIFICADO — chave de servico no pacote ===` |
| `npm test` | 0 | `Test Files 49 passed (49)` · `Tests 3169 passed (3169)` |
| `npx playwright test` | 0 | `747 passed` · `18 skipped` |
| `npm run test:banco:local` | 0 | 389 de 389 (tarefa 3.4) |
| `npm run test:banco` | 0 | 389 de 389, 412 células (tarefa 3.4) |
| `npm run banco:rls` | 0 | `VERIFICADO — TESTE`, 326 fatos (tarefa 3.4) |
| `npx --no-install openspec validate --all --strict` | 0 | 16 passam |
| `git diff --exit-code main -- src/app public src/lib/supabase/tipos.ts` | 0 | |
| `ls supabase/migrations \| wc -l` | 0 | 16 |

Os três comandos de banco rodaram antes da rodada de correção do revisor, que só mexeu em comentário do `ci.yml`, numa
linha do `SEGURANCA.md` e no relatório. O `npm test` depois dela pegou o nome do arquivo de exemplo no comentário (ver
`## revisor`, achado 2), corrigido antes do verde acima.
