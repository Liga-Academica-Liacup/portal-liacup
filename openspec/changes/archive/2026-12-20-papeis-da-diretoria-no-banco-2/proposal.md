# Proposta · papeis-da-diretoria-no-banco-2 (R2-1-2)

## Por quê

A R3 vai criar contas da diretoria, e hoje o banco trata qualquer conta autenticada como diretoria: ela lê
mensagens e rascunhos e altera o site (LB-01, bloqueante). Também hoje, carregar os dados de exemplo apaga
11 coleções inteiras do projeto ligado, e o projeto ligado nesta máquina é o de **produção** (LB-03). Esta
change fecha os dois, com mais seis achados de banco, antes de existir conta ou dado real em produção.

**Medido em 20/12/2026** (`node scripts/nomes-no-banco.mjs`, código 0, 32 de 32 contagens): produção com 0 em
tudo; teste com 27 linhas dos dados de exemplo antigos, 0 nomes, 1 mensagem, 1 registro de origem e 1 conta.

## O que muda

1. **O registro** da entrega final da change anterior, no `relatorio.md`.
2. **O papel (LB-01).** Só conta com papel atribuído por administrador lê ou escreve nas 11 coleções e nas
   mensagens. Retirar o papel vale na hora. "Administrador" aqui é quem tem a chave de serviço; a tela de
   papéis é da R5.
3. **Os dados de exemplo (LB-03).** Só mexem nas próprias linhas e nunca rodam em produção. Todo comando que
   escreve no banco pela CLI diz o projeto por extenso.
4. **Os endereços (LB-19).** O banco só aceita `https://` nas 10 colunas de endereço, e a leitura de notícias
   descarta o que não for.
5. **As concessões (LB-20, LB-30).** O público deixa de ler `autor_id`, e saem os privilégios que sobraram.
6. **O verificador (LB-20, LB-29, LB-31).** Compara o banco com uma lista nominal e cita o projeto que de fato
   consultou. A decisão sobre forçar a segurança por linha fica registrada.
7. **O CI (LB-09).** A suíte de políticas roda em todo PR, num banco local criado na hora, sem segredo.
8. **A retirada de nomes.** Para se a primeira tabela apagar um número diferente do contado, e reconhece os
   blocos do `.env` trocados.
9. **A contagem com dono e momento** (Q12 (a) da change anterior) e **o token restrito** da CLI do Supabase.

## O que é do Gabriel

A Q2, que é credencial dele, e **uma lista numerada** de 6 passos no [`design.md`](design.md), cada um com o
que muda, como conferir e como voltar atrás. Três passos vêm antes do merge e três depois. Nada começa antes
do Portão 1 e da resposta dele.

## Critérios de aceite

1. LB-01, LB-03, LB-09, LB-19, LB-20, LB-29, LB-30 e LB-31 fora da tabela da §6, com evidência, ou de volta
   como Qn com o motivo.
2. A recusa do LB-01 vista falhando contra as políticas de hoje e passando depois, para conta sem papel, com o
   papel nos metadados que ela mesma edita, com papel desconhecido e com papel retirado em sessão aberta.
3. A suíte de banco no CI vermelha com uma política plantada errada, e verde de novo sem ela.
4. Semear em produção recusado antes de qualquer pedido ao banco.
5. Produção com 0 contas e 0 dado pessoal no fim, pela contagem.
6. `npm run verificar`, `npm test`, `npx playwright test`, `npm run test:banco` e `openspec validate --all
   --strict` com código 0; `git diff --exit-code main -- src/app public` com código 0.

## Questões para o Portão 1

**Q1. O tamanho.**

- (a) Uma change, com 15 tarefas; se o LB-09 não fechar, só ele vai para a `-3` · custo: está no limite.
- (b) Dividir já: LB-01, LB-03, token, contagem e limites da retirada agora; o resto depois · custo: um ciclo
  a mais e duas idas a produção.
- Recomendo (a), porque as migrações vão a produção uma vez só.

**Q2. A forma do token da CLI** (do Gabriel, é credencial). As permissões de um token valem iguais para todos
os projetos dele e não se editam depois. "Database" com escrita deixa rodar qualquer SQL.

- (a) Dois tokens. O de **TESTE**: "Database" com escrita e "Project settings" leitura, 90 dias, guardado pela
  CLI na máquina, ao alcance dos agentes. O de **PRODUÇÃO**: as mesmas permissões, criado no dia, posto só
  numa variável do terminal do Gabriel e apagado em seguida · custo: criar dois, e os comandos que miram
  produção não rodam pelos agentes.
- (b) Um token para os dois projetos, guardado na máquina, como diz o PLANO · custo: os agentes passam a poder
  rodar qualquer SQL em produção.
- (c) Um token para os dois, só no terminal do Gabriel · custo: os comandos `banco:*` não voltam para os
  agentes, e cada um vira pedido a ele.
- Recomendo (a), porque devolve o trabalho no teste sem deixar guardada uma credencial que altera o esquema de
  produção. Se faltar uma permissão, o token é recriado: a lista exata que a migração pede não está publicada.

**Q3. Onde mora o papel.**

- (a) Nos metadados da conta que só a chave de serviço escreve, lidos pelo banco a cada consulta, por uma
  função que a API não expõe · custo: não há histórico de quem deu o papel.
- (b) Tabela `perfis`, como no esboço do ADR-0001 · custo: mais uma tabela com políticas próprias, e os tipos
  mudam: o CI da `main` fica vermelho entre o merge e a migração.
- (c) Só no token da sessão · custo: papel retirado continua valendo por até 1 h.
- Recomendo (a), porque a retirada vale na hora e nenhum esquema público muda.

**Q4. Que papéis abrem o banco agora.** O ADR-0001 cita administrador, editor e colaborador, sem dizer o que
cada um pode.

- (a) Administrador e editor têm o acesso que hoje é de toda conta; colaborador é recusado até a R3 ou a R5
  definir · custo: uma migração quando isso for decidido.
- (b) Os três · custo: o colaborador nasce lendo mensagens, sem ninguém ter decidido isso.
- Recomendo (a), porque abrir depois é mais seguro que fechar depois.

**Q5. O LB-09 no CI.** Hoje o `Verificacoes` leva 11m47s no PR e cerca de 14 min no push, com limite de 20.

- (a) Passo dentro do `Verificacoes` · custo: mais 3 a 6 min por execução, **estimados, não medidos**; o limite
  sobe para 30 min.
- (b) Job paralelo · custo: só barra o merge se o Gabriel mudar o conjunto de regras.
- (c) Só quando o PR toca no banco · custo: a lista de caminhos pode esquecer algum.
- Recomendo (a), porque barra o merge sem mexer na proteção da `main`.
- **Fica de fora em qualquer opção:** a configuração real de login dos projetos, o estado real de produção
  (conferido por `banco:rls:producao` antes de cada release), armazenamento e tempo real.

**Q6. Forçar a segurança por linha também para o dono das tabelas (LB-29).**

- (a) Não forçar, com a decisão registrada · custo: nenhum conhecido.
- (b) Forçar · custo: uma migração a mais, sem proteção nova, se o dono das tabelas ignora a regra mesmo forçada.
- Recomendo (a); uma consulta ao catálogo confirma o motivo antes de registrar.

**Q7. Quando as migrações vão a produção, e quando as linhas saem da §6.**

- (a) Depois do merge, no mesmo dia, pelo Gabriel. As linhas saem da §6 no PR, com a evidência do teste e do
  banco local; a de produção fica na entrega final e no primeiro registro da `-3` · custo: por algumas horas a
  §6 diz "resolvido" e produção ainda tem as políticas antigas.
- (b) Antes do merge, depois do Portão 2 · custo: exceção escrita à regra, e produção à frente da `main`.
- (c) As linhas que dependem da migração só saem na `-3` · custo: o critério 1 não fecha aqui.
- Recomendo (a). **Vale para o LB-01, LB-19, LB-20 e LB-30, que dependem da migração.** Até ela, o que protege
  produção é o cadastro público e o login anônimo desligados, com 0 contas. Se a migração não acontecer no
  dia, as quatro linhas voltam para a §6.

## O que fica dito sem solução

- **A chave de serviço de produção já mora no `.env`**, ao alcance dos agentes: com ela se lê e se escreve
  linha, e se atribui papel. A Q2 (a) evita acrescentar a isso o poder de rodar qualquer SQL; não tira o que já
  existe.
- Com a Q2 (a), `banco:rls:producao`, `banco:tipos` e `banco:tipos:check`, que miram produção, continuam sem
  rodar pelos agentes. O job `Tipos do banco` segue conferindo na `main`.
- Quem rodar a CLI à mão contra produção ainda insere linhas `[EXEMPLO]`, mas não apaga nada alheio.
- **Não feito aqui:** o `rel="noopener noreferrer"` do LB-19. Nenhuma página mostra o link ainda; vai para a
  `pagina-noticias`.
- O critério do LB-09 falava em projeto de teste; com banco local, nenhum segredo entra em job de PR.

## Fora de escopo

- LB-10, LB-11 e LB-21 (`papeis-da-diretoria-no-banco-3`); LB-04 e LB-12 (R4).
- Telas, login, notícias e eventos, o painel (R3), a tela de papéis (R5) e `SITE_PUBLICADO`.
- Qualquer conta ou dado pessoal em produção. Se algo pedir, a change para e vai ao gestor.
- `.claude/settings*.json` e `.claude/ganchos/`.

## Capacidades

### Modificadas

- `camada-de-dados` (5 requisitos novos e 2 modificados): papel só por administrador; dados iniciais que só
  mexem nas próprias linhas; projeto dito por extenso; endereço só `https`; autoria fora da leitura pública; o
  verificador com lista nominal; a retirada que para na primeira diferença.
- `fundacao-e-ci` (1 novo): a suíte de banco em todo PR, sem segredo.
- `equipe-de-agentes` (1 novo e 1 modificado): a contagem com dono e momento; a credencial do banco que pode
  ficar na máquina.

## Impacto

- **Código:** migrações a partir da `0014`, `seed.sql`, scripts do banco, testes, `ci.yml`, `package.json` (só
  comandos) e a leitura de notícias. Nenhuma dependência nova, nenhuma tela.
- **Documentos:** `SEGURANCA.md`, `CLAUDE.md`, `README.md`, `supabase/README.md`, `DADOS-PESSOAIS.md` e PLANO.
- **Guardião:** checklist inteiro.
- **Tamanho:** 15 tarefas, no limite.
