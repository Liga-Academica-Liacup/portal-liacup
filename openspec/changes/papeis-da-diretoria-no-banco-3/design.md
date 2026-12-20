# Design · papeis-da-diretoria-no-banco-3

## Contexto

O motivo e as questões estão na [proposta](proposal.md). O texto abaixo supõe a opção recomendada em cada Qn. Onde a
escolha muda o trabalho, a decisão diz o que muda.

**Lido no código em 20/12/2026, na `main` `49c26a3`:**

- **Barreira 3.** O passo do valor real roda no job `Chave fora do pacote`, sobre o build do job
  `Build para a barreira da chave`, que não tem a chave no ambiente. Uma página compilada que lê a chave recebe vazio, e a
  barreira não acha nada (LB-10). O script lê só 9 extensões de texto (`LEGIVEIS`); o resto do build não é lido nem
  declarado. O `Verificacoes` compila em todo PR, mas não roda a barreira.
- **Na máquina** o caso é outro: o site, ao compilar, carrega o `.env`, então o build local já tem a chave real no ambiente.
  Ali o defeito é o do LB-21: a barreira tira só aspas duplas, e procura um texto que não é o que o site carregou.
- **Lint.** A barreira 2 recusa `process.env.SUPABASE_SERVICE_ROLE_KEY` e o texto `'SUPABASE_SERVICE_ROLE_KEY'`. Não pega
  `const { SUPABASE_SERVICE_ROLE_KEY } = process.env`, nem `const e = process.env; e.SUPABASE_SERVICE_ROLE_KEY` (LB-11).
  As exceções são `src/lib/supabase/servidor.ts` e `scripts/**`. Em `tests/`, `nome in process.env` e
  `process.env[nome]` aparecem hoje.
- **Leitores do `.env`.** Cinco formas diferentes: `verificar-chave-de-servico.mjs` e `manter-banco-acordado/funcoes.mjs`
  tiram só aspas duplas; `verificar-tipos-do-banco.mjs` e `purgar-dado-pessoal.mjs` têm leitura própria;
  `projetos-do-banco/funcoes.mjs` tira aspas simples e duplas e recusa linha repetida. Nenhum trata comentário no fim da
  linha nem `export`. A orientação (README:961 e `.env.example:3`) manda copiar para `.env.local`; os scripts leem o
  `.env`.
- **Verificador.** A consulta do catálogo lê só `public` e `privado`. A API dos dois projetos expõe `public` e
  `graphql_public` (medido na `tipos-do-banco-graphql-public`), e o `config.toml` local também. A regra do papel olha só
  política. A única regra para função é a do `search_path`.
- **GraphQL.** Nos dois projetos da hospedagem, a entrada GraphQL respondeu "pg_graphql extension is not enabled", e no
  teste a lista de extensões não a traz.

**Não medido, e se mede na tarefa 2.1, só com leitura:**

- M1. Se o banco local nasce com a extensão do GraphQL instalada, e se ela está disponível para ser ligada.
- M2. Os objetos do `graphql_public` no banco local e no projeto de teste: nome, dono, se rodam com o poder do dono,
  privilégios e corpo. Se o corpo é igual nos dois.
- M3. Se o banco guarda, num lugar que a consulta do catálogo alcança, a lista de esquemas que a API expõe.
- M4. Se a consulta nova roda no teste com o token de teste.

## Objetivos e não objetivos

- **Objetivo:** que nenhuma das três barreiras da chave e nenhuma regra do verificador diga VERIFICADO sem ter olhado o
  que diz que olhou.
- **Não objetivo:** página feita a cada pedido (R3), regra por papel além de "abre ou não abre", e mudar a forma do job
  da chave real.

## Decisões

### D1. Um leitor só para o arquivo de variáveis (LB-21, Q2 (c))

Um módulo em `scripts/`, só com `node:fs` e `node:path`, lê o `.env` da raiz e devolve o valor de um nome. Ele segue as
regras do carregador do site para o mesmo texto: aspas simples, duplas e crase, comentário no fim da linha fora das
aspas, espaço em volta, `export` na frente, fim de linha CRLF e marca de ordem de bytes. Linha repetida é recusada, como já
faz `projetos-do-banco`.

- **Sem dependência em tempo de execução:** o job `Chave fora do pacote` não instala nada, e a barreira roda com o `node`
  direto. Por isso o leitor não pode importar o carregador do Next.
- **O teste compara com o próprio site.** Um teste em `tests/barreiras/` passa a mesma tabela de casos pelo leitor e pelo
  carregador de variáveis que o Next já instala, e exige o mesmo valor. É a única importação dele, e só no teste. Nenhuma
  linha nova no `package.json`. Se uma atualização do Next mudar o carregador de lugar, o teste fica vermelho, e isso é o
  aviso certo.
- **Q2 (c).** O leitor também olha o `.env.local`: se ele trouxer um nome pedido, o script termina como não verificado,
  nomeando a variável e os dois arquivos, sem o valor. README e `.env.example` passam a mandar os valores para o `.env`.
  Com (a), sai essa conferência. Com (b), o leitor lê os dois arquivos na ordem do site, e o inventário da §5 é refeito.
- Os cinco leitores de hoje passam a usar o módulo. O `ambiente.ts` dos testes de política fica fora: ele leva ao ambiente
  só três nomes, por regra própria já auditada, e trocar a leitura dele muda o que a §5 descreve. Fica dito.

### D2. O valor de prova no build do `Verificacoes` (LB-10, Q1 (a))

- O passo `Build` do `Verificacoes` recebe `SUPABASE_SERVICE_ROLE_KEY` com um valor de prova, escrito no próprio `ci.yml`.
  O valor é longo, único, diz que não é segredo e não tem forma de chave (`sb_secret_`, `eyJ`, `sbp_`). Assim a busca de
  segredo não o acusa.
- Um passo novo, logo depois do `Build`, roda a barreira 3 com o mesmo valor no ambiente. A barreira já procura o valor
  que recebe; o que muda é que ele de fato estava no build.
- **A barreira lê todo arquivo**, como bytes, e procura o valor nos bytes. Arquivo comprimido não é descomprimido: entra
  numa contagem própria, com os caminhos, como "não lido por inteiro". A saída traz arquivos lidos, não lidos e
  ocorrências.
- **O valor de prova é um só nos dois passos.** Um teste em `tests/barreiras/` lê o `ci.yml` e exige que os dois passos do
  `Verificacoes` tragam o mesmo literal, e que nenhum dos dois cite `secrets.`. Sem isso, o passo do build poderia perder o
  valor e a barreira diria VERIFICADO de novo.
- **O job da chave real fica como está.** Ele ainda pega a chave real escrita no código. O alcance dele fica dito no
  comentário do `ci.yml` e na §5. Nenhuma verificação sai do CI.
- Por que não levar a chave real ao build: a A1 da `ajustar-ci-ao-novo-fluxo` tirou o build de todo job com segredo, e a
  spec "Nenhum código de dependência roda antes do segredo" exige isso.
- Com Q1 (b), entra também um passo que lê as respostas das páginas abertas pelo e2e, com o servidor de teste rodando com
  o valor de prova; o `qa-acessibilidade` passa a entrar, porque mexe em `tests/e2e/`.

### D3. O lint da desestruturação e do apelido (LB-11)

A barreira 2 ganha um seletor: todo uso de `process.env` que não seja o objeto de uma leitura de membro
(`process.env.X` ou `process.env['X']`) é recusado. Isso pega a desestruturação, a cópia para outro nome, a passagem do
ambiente inteiro como argumento e o `in`. A mensagem aponta o RP-09, como as outras.

- Vale onde a barreira 2 vale. As exceções de hoje continuam (`servidor.ts` e `scripts/**`). Entra `tests/**`, com o
  motivo escrito no mesmo bloco: teste nunca é empacotado, e os testes de política leem o ambiente por nome. A medida
  conta quantos arquivos de `tests/` a regra pegaria sem a exceção, e o número vai ao relatório.
- **Limite dito:** `process.env[variavel]`, com nome montado, continua passando no lint. A barreira 3 é a que pega o
  vazamento.

### D4. Todo esquema exposto (Q12 (a) da `tipos-do-banco-graphql-public`)

- A consulta do catálogo lê os esquemas de uma lista: `public`, `graphql_public` e `privado`. Os dois primeiros são os
  que a API expõe hoje, nos dois projetos e no `config.toml`.
- **Se M3 achar onde o banco guarda a lista exposta**, a consulta lê também essa lista, e o verificador falha por esquema
  exposto que não está na dele. **Se não achar**, um teste exige que a lista do verificador seja igual à do `[api]
  schemas` do `config.toml`, e a saída diz que a lista da hospedagem não foi lida pelo banco. Nesse caso, o limite vai à §3:
  um esquema exposto só pelo painel não é visto.
- **Os objetos do `graphql_public` entram na lista nominal**, como medidos em M2. Se o corpo de uma função da plataforma
  diferir entre o banco local e o teste, ela entra na lista por nome, modo e privilégio, sem o corpo, e isso fica dito.

### D5. A regra do papel em visão e função (Q8 (a) da `-2`)

A consulta passa a trazer, para cada visão, se ela roda com os direitos de quem consulta. O verificador aplica três regras
só aos esquemas expostos, mesmo com o objeto na lista nominal:

1. visão comum alcançável por `anon`, `authenticated` ou `PUBLIC` precisa rodar com os direitos de quem consulta;
2. visão materializada não pode ser alcançável por esses papéis, porque nela a segurança por linha nunca vale;
3. função com poder do dono não pode ser executável por esses papéis.

As exceções ficam num mapa novo, com o motivo, como `SEM_EXIGIR_PAPEL_POR_DECISAO`. Ele nasce vazio, ou com a função do
GraphQL se a Q6 (a) valer. A função do papel, em `privado`, fica fora das três regras: o esquema não é exposto, e ela já
é conferida pelo corpo e pelo `search_path`.

### D6. O GraphQL ligado (Q12 (a) da `tipos-do-banco-graphql-public`, Q3 (a))

- A consulta do catálogo traz uma linha com o estado da extensão do GraphQL. Ligada, o verificador falha em qualquer
  alvo: local, teste ou produção. Desligada, a saída verificada diz isso.
- **Banco local (Q3 (a), só se M1 mostrar o GraphQL ligado):** o script do banco local desliga a extensão depois de subir
  e antes da suíte, e diz isso na saída. Nada vai para migração.

### D7. Onde se planta e como se volta ao verde (RP-12)

| Regra | O que se planta | Onde | Vermelho esperado | Volta ao verde | Quem | Onde mora o teste |
| --- | --- | --- | --- | --- | --- | --- |
| LB-21 | `.env` de teste com a chave entre aspas simples, com comentário no fim, com `export` | pasta temporária do teste | leitores de hoje dão valor diferente do site | o leitor novo dá o mesmo valor | `dev-dados` | `tests/barreiras/` |
| LB-10, arquivos | build falso com o valor num arquivo de extensão fora da lista de hoje | pasta temporária do teste | barreira de hoje diz VERIFICADO | barreira nova diz FALHA, com o caminho | `dev-frontend` | `tests/barreiras/` |
| LB-10, prop | página estática que recebe o valor de prova por prop | só na máquina, nunca no commit | passo da barreira FALHA, nomeando o arquivo | página tirada, `.next` apagado, build de novo: VERIFICADO | `dev-frontend` | saída no relatório |
| LB-10, configuração | `ci.yml` com valores de prova diferentes nos dois passos | texto no teste | teste vermelho | valores iguais: verde | `dev-frontend` | `tests/barreiras/` |
| LB-11 | código com desestruturação e com apelido do ambiente | texto passado ao lint pelo teste | 2 erros | código sem os dois: 0 erros | `dev-frontend` | `tests/barreiras/` |
| Esquema exposto | tabela sem RLS no `graphql_public` | banco local, por SQL avulso | verificador FALHA, nomeando a tabela | objeto apagado: VERIFICADO | `dev-dados` | catálogo simulado em `tests/barreiras/`, e saída no relatório |
| Visão | visão com direitos do dono, lida por `anon`, posta também na lista nominal no teste simulado | banco local, por SQL avulso | FALHA, nomeando a visão | apagada: VERIFICADO | `dev-dados` | idem |
| Visão materializada | visão materializada com leitura para `anon` | banco local | FALHA | apagada: VERIFICADO | `dev-dados` | idem |
| Função | função com poder do dono, executável por `anon`, na lista nominal no teste simulado | banco local | FALHA, nomeando a função | apagada: VERIFICADO | `dev-dados` | idem |
| GraphQL | a extensão ligada | banco local | FALHA, "GraphQL ligado" | desligada: VERIFICADO | `dev-dados` | idem |

- **A página plantada do LB-10** é compilada com o valor de prova no ambiente do processo, que vence o `.env` na compilação
  do site. Assim a chave real da máquina não entra no build plantado. Isso é regra do carregador do site, não medida
  aqui: a própria prova confere, porque o vermelho só sai se o valor de prova estiver no build. Sem o vermelho, a prova
  para, o `.next` é apagado, e o caso volta ao líder técnico. Depois da prova, o `.next` é apagado. A prova não vai ao CI
  com página plantada: a prévia da Vercel compila com as variáveis dela, e uma página plantada poderia levar a chave real
  a uma prévia.
- **O SQL plantado** fica numa pasta temporária fora do repositório e roda só pelo modo local. Nenhum arquivo plantado
  entra em `supabase/migrations/`. A tarefa confere com `git status` e com a contagem de migrações.

### D8. Os textos

- **§6:** LB-10, LB-11 e LB-21 vão para "Saíram da lista", com a evidência. A linha da chave secreta de produção ganha a
  ampliação do Gabriel, literal (tarefa 1.1).
- **§5:** o inventário de leitura do `.env` e de processo filho é refeito com as linhas novas. Isso já cobre a primeira
  troca da Q8 (`tipos-do-banco.test.mjs:928` e `:930`, hoje `:931` e `:933`, que podem mudar de novo).
- **§3, R2:** os esquemas expostos e o GraphQL desligado, com a conferência (D4 e D6); a regra do papel em visão e função,
  com o limite; a autoria gravada por outra pessoa, que se trata na `seguranca-do-painel`. **§3, R3:** página feita a cada
  pedido fora da barreira 3 (Q1 (a)).
- **README e `.env.example`:** o arquivo que se preenche (Q2).
- **ADR novo**, o próximo número livre: o papel em `app_metadata`, no lugar da tabela `perfis` do ADR-0001, com o motivo
  da Q3 (a) da `-2`. O ADR-0001 não muda.
- **`.claude/agents/dev-dados.md:34`:** Q4. Em (b), uma linha no PLANO, na próxima change que tocar o `.claude/`.

### D9. Quem entra

- `dev-dados`: D1, D4, D5, D6 e a medida M1 a M4. Escopo por esta proposta: `scripts/`, `supabase/verificacoes/`,
  `supabase/config.toml` e o script do banco local (só na Q3 (a)), e `tests/barreiras/`.
- `dev-frontend`: D2 e D3, depois do D1, porque usa o leitor novo na barreira. Escopo por esta proposta:
  `scripts/verificar-chave-de-servico.mjs`, `eslint.config.mjs`, `.github/workflows/ci.yml` e `tests/barreiras/`.
- `qa-acessibilidade`: não entra. Não há tela nem teste de ponta a ponta novo. Entra só com a Q1 (b).
- `guardiao-visual`: não entra. Não há tela.
- `revisor` e `guardiao-appsec`, com o checklist inteiro.

## Riscos e trade-offs

- [O `graphql_public` de produção difere do de teste, porque a plataforma está em versões diferentes nos dois] → o
  verificador de produção pode falhar na próxima conferência antes da release. A conferência é do Gabriel, e a diferença
  vira change. Fica dito na entrega.
- [O valor de prova sair do passo do build numa edição futura do `ci.yml`] → o teste da configuração (D2).
- [A regra de visão barrar uma visão legítima numa change futura] → a exceção nomeada, que o revisor e o guardião leem.
- [A desativação do GraphQL no banco local esconder uma diferença da imagem padrão] → a saída do script diz que desligou,
  e o verificador continua lendo o estado.
- [O teste do LB-21 depender do carregador do Next] → se ele mudar, o teste fica vermelho, e a troca vira assunto de
  change.

## Plano de implantação

Sem migração e sem passo em produção. O CI do PR prova D2 e D3 no `Verificacoes`, e o passo do banco local prova D4 a D6.
O VERIFICADO no projeto de teste é só leitura. Para voltar atrás, basta reverter o merge: nada fica no banco.
