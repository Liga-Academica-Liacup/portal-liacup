# Proposta · papeis-da-diretoria-no-banco-3 (R2-1-3)

## Por quê

É a terceira e última parte da divisão da Q1 (a) da `papeis-da-diretoria-no-banco`. Três barreiras da chave de serviço
podem dizer VERIFICADO sem ter verificado (LB-10, LB-11 e LB-21, com prazo nesta change na §6 do `SEGURANCA.md`). O
verificador de acesso não lê todo esquema que a API expõe, e não acusa se o GraphQL for ligado (Q12 (a) da
`tipos-do-banco-graphql-public`). A regra do papel não vale para visão nem para função (Q8 (a) da `-2`). As três precisam
fechar antes de uma página ler o banco.

Sem tela e sem migração nova prevista.

## Regras desta change

- **Nenhuma escrita em produção, nenhuma conta e nenhum dado pessoal em produção.** Se algo pedir, a change para e vai ao
  gestor.
- Todo objeto plantado para ver uma regra falhar vai **só no banco local**: nunca no projeto de teste, nunca em produção e
  nunca em migração versionada.
- O `banco:semear` roda só com `--projeto teste`. O projeto de teste só é **lido** pelo verificador. A suíte de políticas
  cria e apaga as contas dela no teste, como já faz hoje.
- Nenhuma tela muda: `git diff --exit-code main -- src/app public src/lib/supabase/tipos.ts` sai com 0.

## O que muda

1. **O registro** da entrega final da `-2` e da `tipos-do-banco-graphql-public`, e a ampliação do Gabriel na linha da
   chave secreta de produção da §6, literal.
2. **LB-21.** Os scripts leem o arquivo de variáveis do mesmo jeito que o site o lê: aspas simples, duplas, comentário e o
   resto. Hoje há cinco leitores diferentes; passa a haver um. O arquivo lido bate com a orientação (Q2).
3. **LB-10.** A barreira 3 passa a procurar, em todo PR, um valor que de fato estava no ambiente do build: um valor de
   prova, sem segredo nenhum. Ela lê todo arquivo do build, e declara o que não conseguiu ler (Q1).
4. **LB-11.** O lint recusa a chave lida por desestruturação ou por apelido do ambiente.
5. **O verificador de acesso** lê todo esquema que a API expõe, e não só `public` e `privado`. Aplica a regra do papel a
   visão e a função. Acusa se o GraphQL for ligado (Q3 e Q6).
6. **Os textos** (Q8 e Q9 (a) da `-2`): as trocas no `SEGURANCA.md`, um ADR novo sobre o papel em `app_metadata` e o
   `.claude/agents/dev-dados.md:34` (Q4).

Cada barreira é vista falhando antes de passar (RP-12). Vermelho e verde, com o contador, vão ao `relatorio.md`.

## Critérios de aceite

1. LB-10, LB-11 e LB-21 fora da tabela da §6, com evidência, ou de volta como Qn com o motivo.
2. O verificador visto falhando no banco local com cinco objetos plantados: uma tabela sem RLS no `graphql_public`, uma
   visão fora da regra do papel, uma visão materializada aberta à API, uma função fora da regra do papel e o GraphQL
   ligado. Visto verde de novo sem eles. Depois, VERIFICADO no projeto de teste.
3. A barreira 3 vista vermelha com uma página que passa o valor de prova por prop. As duas formas de leitura do LB-11 vistas
   vermelhas no lint. O LB-21 visto falhando com aspas simples.
4. `npm run verificar`, `npm test`, `npx playwright test`, `npm run test:banco`, `npm run test:banco:local` e
   `npx --no-install openspec validate --all --strict` com código 0.
5. `git diff --exit-code main -- src/app public src/lib/supabase/tipos.ts` com código 0, e nenhuma migração nova em
   `supabase/migrations/`.

## O que não pede o Gabriel

O VERIFICADO no projeto de teste usa o token de teste que já está na máquina (`cli-teste-liacup-2026-12`, vence em
20/03/2027). Na `-2`, esse mesmo token rodou o `banco:rls` no teste com código 0. Só a Q4 (a), se for a escolhida, chega ao
Gabriel, porque é arquivo do `.claude/`.

## Questões para o Portão 1

**Q1. A forma do LB-10 no CI.** Pela A1, o build roda em job sem segredo, então a chave real não pode ir a ele.

- (a) Um valor de prova, escrito no próprio `ci.yml` e sem segredo nenhum, no ambiente do passo `Build` do `Verificacoes`.
  Um passo novo procura esse valor no build inteiro, em todo PR. O job da chave real continua como está · custo: só pega a
  chave que entra na página compilada; página feita a cada pedido fica fora, e isso fica dito na §3 da R3.
- (b) O mesmo de (a), mais a busca do valor de prova nas respostas das páginas que o e2e abre, com o servidor rodando com
  esse valor · custo: mexe nos testes de ponta a ponta e no servidor de teste; hoje nenhuma página é feita a cada pedido.
- Recomendo (a), porque cumpre o critério do auditor com um passo e a página feita a cada pedido só nasce na R3.

**Q2. Que arquivo os scripts leem (LB-21).** A orientação manda copiar para `.env.local`. Os scripts leem só o `.env`. O
site lê os dois, e o `.env.local` vence.

- (a) Os scripts continuam lendo o `.env`, e o README e o `.env.example` passam a mandar os valores para o `.env` · custo:
  quem já tem `.env.local` com o mesmo nome continua vendo um valor no site e outro no script.
- (b) Os scripts leem os dois arquivos, na ordem do site · custo: um valor do `.env.local` passa a chegar aos scripts que
  falam com produção, e o inventário da §5 muda inteiro.
- (c) O mesmo de (a), e o script para, como não verificado, quando o `.env.local` traz um nome que ele usa · custo: uma
  conferência a mais, e quem tem os dois arquivos precisa juntar num só.
- Recomendo (c), porque o script nunca lê um valor diferente do que o site usa sem dizer.

**Q3. O GraphQL no banco local.** Não se sabe ainda se o banco local nasce com o GraphQL ligado. A tarefa 2.1 mede. Esta Qn
só vale se ele vier ligado; se vier desligado, ela cai.

- (a) O script do banco local desliga o GraphQL depois de subir, como está na hospedagem, sem migração · custo: o banco
  local fica diferente da imagem padrão, e isso fica dito.
- (b) Uma migração que desliga · custo: é escrita em produção, fora desta change; o verificador espera a próxima.
- (c) O verificador aceita o GraphQL ligado só no banco local · custo: o CI deixa de provar a regra que esta change cria.
- Recomendo (a), porque o CI passa a provar a regra sem tocar em produção.

**Q4. O `.claude/agents/dev-dados.md:34`.** Ele manda rodar o `banco:tipos:check`, que o token de teste não alcança. É o
único arquivo do `.claude/` desta change.

- (a) Um pacote só para ele: o líder técnico prepara em `liacup-ponte/copiar/`, o gestor confere, e o Gabriel copia ·
  custo: uma ida ao Gabriel por uma linha, e o sha256 novo no `ambiente-decidido.txt`.
- (b) Fecha com motivo até a próxima change que tocar o `.claude/`, com uma linha no PLANO · custo: até lá, o agente segue
  uma instrução que termina como não verificada, e diz isso no relatório.
- Recomendo (b), porque o erro aparece sozinho e não vale uma ida ao Gabriel. Na mesma linha do PLANO entra o escopo de
  escrita do `dev-dados`, que não cita `scripts/` nem `tests/`.

**Q5. O tamanho.**

- (a) Uma change, com 15 tarefas. Se a sessão não couber, saem nesta ordem: a 5.4, a 5.3 e as trocas da Q8 na 5.2, para a
  `leitura-de-noticias-e-eventos` · custo: está no limite.
- (b) Dividir já, e os textos do item 5 do briefing saem agora · custo: um ciclo a mais e o ADR adiado sem necessidade.
- Recomendo (a), porque os textos são curtos e o corte já está ordenado.

**Q6. A função do GraphQL que a API expõe.** Se a medida da tarefa 2.1 mostrar que `graphql_public.graphql` roda com o poder
do dono e é executável pelo público, a regra nova acusa ela. Se não, esta Qn cai.

- (a) Exceção nomeada no verificador, com o motivo "da plataforma, e o GraphQL desligado", que vale só enquanto o
  verificador vir o GraphQL desligado · custo: uma exceção na lista, que o revisor e o guardião conferem.
- (b) Retirar a execução do público por migração · custo: é escrita em produção, fora desta change, e mexe em objeto da
  plataforma.
- Recomendo (a), porque a regra do GraphQL ligado já cobre o caso em que a função passaria a responder.

## O que fica dito sem solução

- A barreira 3 não alcança página feita a cada pedido, que nunca passa pelo build (Q1 (a)).
- O lint não alcança a leitura por nome montado numa variável. A barreira 3 continua sendo a que pega o vazamento.
- O `graphql_public` de produção não é lido nesta change: o token da máquina não alcança produção. O verificador de produção
  roda antes da release, pelo Gabriel. Se a plataforma tiver versões diferentes nos dois projetos, a lista nominal pode
  diferir ali.
- A linha da chave secreta de produção no `.env` continua aceita, com a ampliação do Gabriel.

## Fora de escopo

- Telas, notícias e eventos (as próximas changes da R2), o painel (R3) e `SITE_PUBLICADO`.
- Qualquer escrita em produção, migração nova, conta ou dado pessoal em produção.
- LB-04, LB-12, LB-13, LB-22, LB-23 e as demais linhas da §6 com outro prazo.
- `.claude/settings*.json` e `.claude/ganchos/`.

## Capacidades

### Modificadas

- `camada-de-dados` (3 requisitos novos): o verificador lê todo esquema exposto; a regra do papel vale para visão e
  função; o GraphQL ligado é acusado.
- `fundacao-e-ci` (3 requisitos novos): a barreira 3 procura um valor que estava no build; o lint recusa desestruturação
  e apelido do ambiente; os scripts leem as variáveis como o site.

## Impacto

- **Código:** `scripts/` (leitor único, barreira 3, verificador), `supabase/verificacoes/catalogo-de-acesso.sql`, talvez
  `supabase/config.toml` e o script do banco local (Q3), `eslint.config.mjs`, `.github/workflows/ci.yml` e testes em
  `tests/barreiras/`. Nenhuma migração, nenhuma tela.
- **Dependência:** nenhuma nova no `package.json`. O teste do LB-21 compara com o carregador de variáveis que o Next já
  instala, para comparar com o próprio site e não com uma cópia (design, D1).
- **Documentos:** `SEGURANCA.md` (§3, §5 e §6), `README.md`, `.env.example`, um ADR novo, o PLANO e, na Q4 (a),
  `.claude/agents/dev-dados.md`.
- **Guardião:** checklist inteiro. O diff mexe em scripts de verificação, no lint, no CI e em `supabase/`.
- **Tamanho:** 15 tarefas, no limite.
