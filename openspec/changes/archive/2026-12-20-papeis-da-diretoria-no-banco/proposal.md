# Proposta · papeis-da-diretoria-no-banco (R2-1)

## Por quê

A R2 vai pôr dado de verdade no banco. Antes disso, três riscos já conhecidos precisam acabar: a chave
de serviço de produção que passou por código de PR no CI continua valendo; os agentes usam o GitHub com
a conta administradora do Gabriel; e os nomes da diretoria e das docentes podem estar no banco, sem
passo para retirá-los. Os três dependem de passos do Gabriel, que aqui vêm numa lista só.

## O inventário da §6 do `SEGURANCA.md`

São 13 linhas com esta change como prazo.

| Linhas | Destino proposto (Q1 (a)) |
| --- | --- |
| A da `ajustar-ci-ao-novo-fluxo` (chave exposta) e Achado 1 da `limpeza-do-ci-e-processo` (`gh` administrador) | **Saem aqui** |
| LB-01, LB-03, LB-09, LB-19, LB-20, LB-29, LB-30 e LB-31 | `papeis-da-diretoria-no-banco-2`, o banco, a começar pelo LB-01 |
| LB-10, LB-11 e LB-21 | `papeis-da-diretoria-no-banco-3`, as barreiras de código |

As 11 que ficam mantêm o prazo R2 e o aceite; só muda a change que as resolve. **O LB-01 continua
aberto**, com a condição do aceite: cadastro público e login anônimo desligados, conferidos de novo pelo
Gabriel no passo 1.

A linha A só sai com dois requisitos que o guardião deixou em 22/11/2026: **M1**, o segredo JWT legado
também revogado, com confirmação escrita do Gabriel; e **B1**, a contagem registrada de contas, linhas e
arquivos guardados, igual à esperada, antes de qualquer change que leia o banco.

## O que muda

1. **O registro** pedido pelo briefing, no `relatorio.md`.
2. **As chaves.** Os dois projetos do Supabase passam às chaves novas; as antigas são desativadas e o
   segredo JWT legado, revogado. Um script confere, sem mostrar valor, que as novas são aceitas e as
   antigas, recusadas. A rotina `Banco acordado` deixa de mandar a chave em dois cabeçalhos.
3. **O GitHub dos agentes.** O `gh` e o `git push` passam a um token só do repositório do portal, sem
   poder de administrador, com validade de 180 dias.
   **E as outras duas credenciais de conta inteira saem desta máquina:** o Gabriel sai do GitHub Desktop e
   da CLI do Supabase, e só entra de novo quando precisar (achado desta proposta, aceito no Portão 1).
4. **Os nomes.** Saem do `supabase/seed.sql` e das tabelas `ligantes` e `docentes`, nos dois projetos, por
   um script que conta antes e só apaga a quantidade esperada. O README e o `DADOS-PESSOAIS.md` ganham o
   passo para quem pede a retirada do próprio nome.
5. **Os textos:** o cabeçalho do `seed.sql`; a N2 da `preparar-lancamento-2`, fechada ao reescrever a
   §6.3; e a nota "Transição (Q15…)" do `CLAUDE.md`, que sai porque o Gabriel atualizou a `release/1.0.0`
   em 18/12/2026 (`a62e345`). O `CLAUDE.md` é instrução de agente (AS-17): estas são as únicas mudanças
   nele, com a leitura da lista de dispensa (Q7).

## O que é do Gabriel

- Os passos de painel e de terminal, em **uma lista numerada** no [`design.md`](design.md), cada um com o
  que muda, como conferir e como voltar atrás. Nada começa antes do Portão 1 e da resposta dele.
- A Q2 e a Q3, que são credenciais dele, e a saída do GitHub Desktop e da CLI do Supabase (passo 13).
- **A retirada dos nomes em produção, que é definitiva**, depois de a contagem ir ao gestor.
- A confirmação escrita de que o segredo JWT legado foi revogado nos dois projetos.

## Critérios de aceite

1. As linhas A e Achado 1 fora da tabela da §6, com evidência; as outras 11 apontando para a change que as
   recebe.
2. Chaves antigas aceitas antes e recusadas depois, nos dois projetos, inclusive a de serviço antiga
   mandada junto com a pública nova (M1).
3. Com as chaves novas: `Banco acordado` verde, os 4 jobs do CI da `main` verdes, e produção e prévia
   respondendo.
4. Uma escrita de administrador recusada com a credencial nova; cada forma do `gh` da lista fechada
   medida, e a que falhar, levada ao gestor. As entradas do GitHub Desktop e da CLI do Supabase fora do
   Gerenciador de Credenciais, conferidas só pela existência, antes e depois.
5. Nenhum nome de pessoa no `seed.sql`; 0 linhas em `ligantes` e `docentes`, nos dois projetos.
6. A contagem de produção (B1) registrada e comparada com a esperada.
7. `npm run verificar`, `npm test`, `npx playwright test` e `openspec validate --all --strict` com código
   0; `git diff --exit-code main -- src/app public` com código 0; a raiz não publicada idêntica.

**Do briefing, ficam para as outras changes:** a correção dos 11 achados LB, cada um com teste visto
falhando. Esta change não os atende.

## Questões para o Portão 1

**Decididas em 18/12/2026: todas em (a).** A Q1, a Q4, a Q5 e a Q7, pelo gestor, no Portão 1 (22:12). A Q2, a
Q3 e a Q6, com o "sim" do Gabriel (22:09), que aceitou também o achado do GitHub Desktop e da CLI do
Supabase. A pergunta e a resposta literais ficam no `relatorio.md`. As opções continuam abaixo, como foram
apresentadas.

**Q1. A divisão.**

- (a) Três changes: esta; `papeis-da-diretoria-no-banco-2`, o banco (LB-01 primeiro, LB-03, LB-09, LB-19,
  LB-20, LB-29, LB-30 e LB-31); e `papeis-da-diretoria-no-banco-3`, as barreiras de código (LB-10, LB-11 e
  LB-21) · custo: um ciclo a mais.
- (b) Duas, como a direção do gestor, com os 11 achados na segunda · custo: 11 correções, cada uma com
  teste visto falhando, dificilmente cabem em 15 tarefas.
- Recomendo (a), porque a segunda já nasceria no limite. O LB-09 leva uma tensão para ela: a spec proíbe
  segredo em job de PR, e o critério dele pede a suíte em todo PR. A saída a avaliar lá é o banco local no
  CI, sem segredo.

**Q2. A credencial do `gh`** (do Gabriel).

- (a) Token de granularidade fina do Gabriel, só no repositório do portal · deixa: ler, enviar branch,
  abrir e incorporar PR · deixa de fazer: mudar conjunto de regras, ambientes, segredos e configurações ·
  custo: renovar a cada 180 dias; os PRs continuam em nome do Gabriel.
- (b) Conta de máquina com papel de escrita na organização · deixa: o mesmo, com autoria separada ·
  deixa de fazer: administrar · custo: conta nova; o papel de escrita pode alcançar mais do que o token
  limitado.
- (c) Conta de máquina com token de granularidade fina · o mais fechado · custo: o mais trabalhoso.
- Recomendo (a), porque tira o poder de administrador sem conta nova.

**Q3. A credencial do `git push`** (do Gabriel). Ela não é a do `gh`: mora no Gerenciador de Credenciais do
Windows.

- (a) O mesmo token novo também nela · custo: um passo a mais, e as duas vencem juntas.
- (b) Só o `gh`, como o briefing diz · custo: a credencial do Windows continua a da conta administradora,
  alcançável por agente.
- Recomendo (a), porque trocar só uma deixa a outra porta aberta.

**Q4. Os nomes das variáveis.**

- (a) Ficam · custo: `ANON_KEY` passa a guardar uma chave publicável, o que o `.env.example` explica.
- (b) Mudam · custo: mexe em código, CI, Vercel e ambientes no meio da troca.
- Recomendo (a), porque a troca fica só nos valores.

**Q5. O segredo JWT legado.**

- (a) Revogar nos dois projetos, que é a exigência M1 · custo: mais passos no painel, com cerca de 5
  minutos entre uma mudança e outra.
- (b) Só se a medição mostrar que o JWT antigo ainda passa · custo: depende de uma medição de hoje.
- Recomendo (a), porque a garantia não fica presa a uma medição só.

**Q6. A retirada dos nomes.**

- (a) O script com a contagem esperada · custo: um script a manter.
- (b) Uma migração que esvazia as duas tabelas · custo: apaga sem conferir quantas linhas havia, e repete
  em todo banco recriado.
- Recomendo (a), porque a quantidade é conferida antes de algo que não tem volta.

**Q7. A lista de dispensa do conjunto `21128245` depois da troca.** Pela documentação, o GitHub só a mostra
a quem pode mudar o conjunto; e a leitura de hoje daria "0 dispensas" sobre um campo que não veio.

- (a) A leitura dos agentes passa a dizer "não lida" quando o campo falta, e o Gabriel confere a lista
  vazia no painel antes de cada release · custo: entre releases, ninguém vê uma dispensa nova.
- (b) Dar ao token a permissão de administração só de leitura e medir se a lista volta · custo: mais
  alcance de leitura, e pode não funcionar.
- Recomendo (a), medindo primeiro se o campo some.

## O que fica dito sem solução

- O agente roda com o usuário do Windows do Gabriel e alcança o que estiver guardado nele. Enquanto o
  Gabriel estiver de novo no GitHub Desktop ou na CLI do Supabase, essa credencial volta a ficar ao alcance.
- A chave de serviço nova mora no mesmo `.env` que a antiga.
- Os nomes continuam no histórico público do Git.

## Fora de escopo

- Os 11 achados LB e qualquer migração, política ou concessão.
- Telas, notícias e eventos (as changes seguintes da R2), o painel (R3) e o formulário (R4).
- `SITE_PUBLICADO`, a `lancamento-r1` e o `conteudo-institucional.md`.
- Rodar `npm run banco:semear`, que apaga 11 coleções (LB-03).
- `.claude/settings*.json` e `.claude/ganchos/`.

## Capacidades

### Modificadas

- `camada-de-dados` (3 requisitos novos e 1 modificado): chaves revogáveis e antigas recusadas; dados
  iniciais sem nome de pessoa; contagem sem conteúdo e retirada que confere a quantidade; nome de pessoa
  tratado como dado pessoal, e não como conteúdo do site.
- `equipe-de-agentes` (1 requisito novo e 1 modificado): a credencial dos agentes não administra o
  repositório, e nenhuma outra de administrador fica guardada na máquina; a lista de dispensa não devolvida é dita como não lida.

## Impacto

- **Código:** dois scripts novos, a rotina `Banco acordado`, o mascaramento do `verificar-rls` e o
  `seed.sql`. Nenhuma dependência nova, nenhuma tela, nenhuma migração.
- **Documentos:** `SEGURANCA.md`, `DADOS-PESSOAIS.md`, `README.md`, `.env.example`, PLANO e `CLAUDE.md`.
- **Guardião:** checklist inteiro.
- **Tamanho:** 15 tarefas, no limite. Se passar disso, os textos (item 5) vão para a `-2` (gestor, Portão 1).
