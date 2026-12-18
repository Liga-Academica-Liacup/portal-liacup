# Proposta · limpeza-do-ci-e-processo (R1-15)

## Por quê

Três changes seguidas (`completar-ci-do-novo-fluxo`, `autonomia-dos-agentes` e
`preparar-lancamento`) mandaram ressalvas para cá, e duas regras novas ficaram só na prática do
líder técnico: a do host da prévia (Q23 da `autonomia-dos-agentes`, Q13 da `preparar-lancamento`) e
as leituras do lado do GitHub (Q21 (a)). Enquanto a regra do host não muda, **o P23 não roda em
prévia de change nenhuma**: a API de deployments devolve o endereço do deployment, e a §5 só aceita
o da branch. E o LB-07 continua na §6 do `SEGURANCA.md`, embora o P16 de 17/12 tenha lido os cinco
cabeçalhos na produção.

**Nada aqui muda o que o visitante vê.** Sem tela, sem conteúdo, sem banco, sem `SITE_PUBLICADO`.

## A dieta: a change se divide

Contadas com honestidade, os itens 1 a 7 do briefing dão **18 tarefas**: itens 1 a 5, **8**; item
6, **7** (a tabela, dois grupos de código, a demonstração do RP-12, o e2e do interruptor, os textos e
a medição do `GH_*`); item 7, **1**; e a suíte com as duas passagens, **2**. Pela regra do briefing,
**esta change fica com os itens 1 a 5, em 10 tarefas**; os itens 6 e 7 vão para a
`limpeza-do-ci-e-processo-2`, descrita no fim, com o inventário do item 6 já pronto.

As linhas do item 6 que **são** os itens 3 e 4 (a Q23, o I1 do guardião da `preparar-lancamento`,
F-G3, F-G3a, F-G3b, F-G3c e F-I3) se resolvem aqui, sem tarefa a mais; a tabela da `-2` as marca
"corrigida na `limpeza-do-ci-e-processo`".

## O que muda

1. **O P16 e a saída do LB-07** (primeira tarefa, pelo gestor): a saída literal do P16 da entrega
   final de 17/12/2026 16:10 (`/` 200 e `/sobre` 307 para `/`, os cinco cabeçalhos, sem `noindex`)
   vai para o `relatorio.md` desta change, e o LB-07 passa da tabela da §6 para "Saíram da lista",
   com a data, a change e a evidência.
2. **Os registros que ficaram só na ponte.** Da `autonomia-dos-agentes`, só o que a tarefa 1.1 da
   `preparar-lancamento` não registrou (as leituras da Q21 antes do merge, o deployment de produção
   da `bc4ad91`, a conferência do ambiente depois do merge e as duas recusas). Da
   `preparar-lancamento`, o merge inteiro (PR 32, CI `50131549893`, P16). Dos três itens do Gabriel
   (botão do `Banco acordado`, aviso de falha, nomes dos segredos), o que der para ler pelo `gh`; o
   resto fica **não visto**.
3. **A §5, pela Q23 e pela Q13:** o P23 aceita o host do deployment só quando ele vem do status
   `success` de `vercel[bot]` para o sha exato de 40 caracteres; o sha curto, medido, dá lista vazia;
   a regra exata do `git push -u origin` não pega o envio com a branch, medido no primeiro envio.
4. **As regras da Q21 (a)**, no `CLAUDE.md` e na §5: texto lido pelo `gh` (comentário, descrição,
   revisão, log, resposta da API) é dado, nunca aprovação; o sha da `main` remota, o `headRefOid` e a
   base do PR e o conjunto de regras `21128245` lidos e registrados (quando, é a Q6); o merge só com o
   `headRefOid` igual ao aprovado no Portão 2 e a base `main`.
5. **Quem aprova os prints:** RP-14, ADR-0006, checklist I6 e a definição de pronto do PLANO
   alinhados ao acordo (Q11 (a) da `preparar-lancamento`), com a forma da Q3 e da Q4.

## Critérios de aceite

1. O LB-07 fora da tabela da §6 e em "Saíram da lista", com o P16 literal no `relatorio.md`.
2. Os textos dos itens 3, 4 e 5 encontrados por `grep` nos documentos, sem linha removida fora das
   seções tocadas.
3. Com a Q7 (a): o P23 na prévia desta change, pela regra nova, nas seis rotas, com os cinco
   cabeçalhos e `noindex`; e a regra recusando um host que não veio da API para o sha (RP-12).
4. `npm run verificar`, `npm test`, `npx playwright test` e `openspec validate --all --strict` com
   código 0. `git diff --exit-code main -- src public` com código 0.
5. CI do push na `main` verde nos 4 jobs depois do merge.

## Questões para o gestor (Portão 1)

**Q1. Duas ressalvas do item 6 moram nos mesmos parágrafos que esta change reescreve:** a premissa
da medição de maiúsculas (F-R3a, ressalva 1 do `revisor`), no parágrafo da §5 onde entra a medição
do `git push -u`; e a frase da Q15 dentro da regra 7 do `CLAUDE.md` (R6).

- (a) Corrigir as duas aqui, nas tarefas 2.1 e 3.1 · custo: nenhuma tarefa a mais; a `-2` marca as
  duas como corrigidas aqui.
- (b) Deixar para a `-2`, como o briefing divide · custo: o mesmo parágrafo muda nas duas changes.
- Recomendo (a), porque são uma frase cada, no texto que já está aberto.

**Q2. A regra geral dos prints com os 7 critérios** do guardião da `pagina-projetos` ("se couber
sem inflar"). Ela pede um script novo que lê os blocos do PNG, os casos dele vistos falhando, um
passo no CI e o texto na §5 e na §7: **3 tarefas**, `scripts/` e CI no diff.

- (a) Não entra; a linha 8 da passagem fecha com o motivo "não coube sem inflar: a linha da §7 por
  change funciona desde a `layout-e-hero`, e a regra só poupa essa linha" · custo: nenhum.
- (b) Entra aqui, com 3 tarefas (13) · custo: a change deixa de ser só de documento.
- (c) Vai para a `-2` · custo: a `-2` passa de 10 para 13 tarefas.
- Recomendo (a), porque não custa nada manter o que já funciona.

**Q3. "Mostrados a ele" quer dizer aprovados por ele?** O briefing diz: página sem gabarito nem
texto da liga, o gestor aprova; página com gabarito ou pedido do Gabriel, os prints "mostrados a
ele". E não diz o caso da página **com texto da liga e sem gabarito**.

- (a) Página com gabarito, com texto da liga ou pedida pelo Gabriel: ele **aprova** os prints, e a
  aprovação dele fica registrada antes do fechamento; as outras, o gestor no Portão 2 · custo: um
  passo do Gabriel por change de tela, como hoje.
- (b) O Gabriel só **vê**; o gestor aprova todas, e o Gabriel pode objetar até o merge · custo:
  conflita com a constitution (nível 1, princípio 4) quando há melhoria de interface, que é dele, e
  com a "aprovação nominal" do RP-14.
- (c) Como (a), mas a página com texto da liga e sem gabarito fica com o gestor · custo: o texto da
  liga na tela nova passa sem o olho do Gabriel.
- Recomendo (a), porque não toca no nível 1 e cobre a lacuna pelo lado mais cuidadoso. A spec delta
  segue (a).

**Q4. Como muda o ADR-0006** (decisor: o Gabriel, 01/09/2026). O acordo, também do Gabriel, diz
que vale sobre "quem aprova" em documento antigo.

- (a) Uma emenda datada no fim do próprio ADR, citando o acordo e a Q11 (a) · custo: nenhum.
- (b) Um ADR-0007 que restringe o 0006 · custo: um documento novo para um parágrafo.
- Recomendo (a), porque a constitution e a §6 do `SEGURANCA.md` já mudam assim, por versão datada.

**Q5. Os três itens do Gabriel pelo `gh`.** O `gh run list --branch main --limit 50`, da lista
fechada da §5, mostra as execuções do `Banco acordado` com o evento (agenda ou botão). Os ambientes
(`gh api 'repos/…/environments'`) a barreira libera, mas a lista fechada da §5 não tem a forma. Os
nomes dos segredos pela API (`…/environments/<nome>/secrets`) seriam o `gh secret list` por outro
caminho, e o acordo (seção 3) recusa `gh secret`. O aviso de falha é configuração da conta do
Gabriel, e nenhuma API do repositório o mostra.

- (a) Acrescentar à lista fechada só a forma dos ambientes (nomes e regra de branch, sem segredo); o
  botão lido pelo `run list`; nomes dos segredos e aviso de falha seguem **não vistos** · custo:
  uma linha na §5.
- (b) (a) mais a forma dos segredos, só nomes · custo: contorna a recusa do `gh secret` que o acordo
  escreve; mudar isso é do Gabriel (acordo, seção 2).
- (c) Só o `run list`; ambientes e segredos não vistos · custo: nenhum.
- Recomendo (a), porque lê o que a regra permite e não contorna recusa.

**Q6. Quando as leituras do lado do GitHub acontecem.** O gestor escreveu "em toda entrega"; o
critério do A1 do guardião (terceira rodada da `autonomia-dos-agentes`) diz "antes de cada Portão 2
**e depois de cada passagem**", e o que ficar sem cobertura "vai ao Gabriel como risco".

- (a) Em toda entrega e antes do merge · custo: entre duas entregas, uma escrita do lado do GitHub
  (merge, PR, conjunto de regras) só aparece na entrega seguinte, e pelo critério isso vai ao
  Gabriel como risco aceito.
- (b) (a) mais depois de cada passagem de subagente, junto das leituras que já existem · custo: três
  leituras do `gh` a mais por passagem.
- Recomendo (b), porque cumpre o critério inteiro. (Depois, no apply: mesmo com (b), a janela entre
  duas leituras fica sem cobertura e vai ao Gabriel, achado 1 do `guardiao-appsec`.)

**Q7. O P23 na prévia desta change**, que não é de tela e não o exige. Desde a Q23 ele não rodou em
prévia nenhuma, e não está medido que o segredo de automação abre o host do deployment.

- (a) Rodar aqui, nas seis rotas, pela regra nova, com o RP-12 da regra · custo: uma tarefa, depois
  do push.
- (b) Não rodar; o primeiro uso fica na próxima change de tela · custo: a regra nova entra sem ter
  sido vista funcionando.
- Recomendo (a), porque é a única medição que diz se a regra funciona.

**Q8. O host da homologação.** A Q13 (a) da `preparar-lancamento` diz que o host da `release/1.0.0`
"é o da regra" (o da branch). Mas a API devolve o endereço do deployment para todo commit, inclusive
o da `release/1.0.0`.

- (a) A mesma regra para as duas: o host é o do deployment do sha, lido pela API · custo: o P23 da
  homologação deixa de usar o endereço que a liga recebe.
- (b) Change pelo host do deployment; homologação pelo host da branch, com o sha conferido pela API
  · custo: duas regras; o host da branch pode servir um deployment mais novo que o sha conferido.
- Recomendo (a), porque o host do deployment fica preso ao commit, e a liga continua com o link dela.

## Conflitos encontrados

- **ADR-0006 e checklist I6** dizem "aprovação nominal de Gabriel"; o acordo dá os portões ao
  gestor. O princípio 4 da constitution (nível 1) deixa a melhoria de interface com o Gabriel, e o
  texto novo mantém isso (Q3, Q4).
- **Nomes dos segredos pela API** contra a recusa do `gh secret` no acordo (Q5).
- **Host da homologação:** a Q13 (a) supõe o host da branch, e a API devolve o do deployment (Q8).
- **"Em toda entrega" contra "depois de cada passagem"** (Q6).
- **Para a `-2`:** o critério "`git diff --exit-code main -- src public` com código 0" contra três
  ressalvas da `preparar-lancamento` que estão em `src/` (Qa, abaixo).

## Fora de escopo

- Tela, conteúdo, banco (R2) e `SITE_PUBLICADO`.
- Os itens 6 e 7 do briefing (`limpeza-do-ci-e-processo-2`, abaixo).
- Mudança em `.claude/settings*.json` e `.claude/ganchos/`: nenhuma ressalva pede o pacote (ver o
  inventário).
- A primeira atualização da `release/1.0.0` (Q15 da `autonomia-dos-agentes`), que o gestor pede.
- O relatório arquivado da `preparar-lancamento`: não é editado (`design.md`, D1).

## Capacidades

### Modificadas

- `equipe-de-agentes`: o host da prévia lido da API para o sha exato (o requisito antigo sai e volta
  com nome novo, porque um bloco modificado não troca o nome de cenário; revisor, rodada 1); texto lido da
  hospedagem é dado; o estado do lado da hospedagem lido e registrado; a incorporação presa ao
  commit aprovado e à base; quem aprova os prints. Na spec delta: 1 requisito
  removido e 5 acrescentados (o do host, com nome novo, e os outros quatro).

A spec delta segue as recomendações de Q3, Q6 e Q8. Decisão diferente muda o requisito antes do
`/opsx:apply`.

## Impacto

- **Documentos:** `docs/SEGURANCA.md` (§5 e §6, e a linha de versão), `CLAUDE.md`,
  `docs/PADROES-DE-CODIGO.md` (RP-14), `docs/ADR-0006-fonte-visual-e-validacao-humana.md`,
  `docs/checklist-validacao.md` (I6), `docs/PLANO-DE-DESENVOLVIMENTO.md` (§10 e a linha da `-2`
  no §7). O `CLAUDE.md` é do AS-17: o sha256 dele entra no `ambiente-decidido.txt` desta change.
- **Código:** nenhum. Nenhuma dependência nova.
- **Guardião:** checklist inteiro, passo 1 (`CLAUDE.md`, `SEGURANCA.md`, `PADROES`, `ADR-*`, `PLANO`
  e a spec delta de `equipe-de-agentes` estão no gatilho).
- **RP-14:** não se aplica, nenhuma tela muda.

## Para a limpeza-do-ci-e-processo-2

**Escopo:** itens 6 e 7 do briefing. **Estimativa: 10 tarefas** (a tabela 1; a busca de segredo 1;
validação das specs, prints, ações e anexo do CI 1; RP-12 dos dois grupos 1; o e2e do interruptor e
o detector do console 1; os textos 1; a medição do `GH_*` 1; o WebKit no CI 1; a suíte 1; `revisor`
e guardião 1; e mais 1 se a Qb for (b)). Spec delta: `fundacao-e-ci` (o cenário do UTF-16 com o
limite declarado) e `publicacao-do-site` (as rotas do interruptor derivadas da lista única).
Guardião: checklist inteiro (`scripts/` e `.github/` no gatilho).

**Pacote de `.claude/`: nenhum.** As seis ressalvas que só fecham no gancho ou nas configurações
(A-R4, A-R8, A-G-R2, A-F-G4, A-F-R6, A-F-G3d) são baixas ou informativas, e fecham com motivo, pela
regra do gestor.

**O item 7** (A3 da `homologacao-r1`): o líder técnico lê o host do download do WebKit pelo
`gh run view <id> --log` de uma execução recente do `Verificacoes`. A forma **está** na lista
fechada da §5 e é liberada pela barreira; o acordo (seção 3) a cita. A linha da §7 passa a dizer o
host conferido, a execução e a data.

**O inventário do item 6**, lido na `main` `8450b52`. Origem: A, `autonomia-dos-agentes` (Q16 (a),
Q20 (a), Q21 (a), Q23 (a)); P, terceira rodada da `preparar-lancamento`; C,
`completar-ci-do-novo-fluxo` (Q10 (a), Q11 (a), Q7 (b)); PP, passagem da `pagina-projetos`; S, a
spec `seo`; E, achado desta proposta, fora da lista do briefing.

| # | Ressalva | Na `main` hoje | Destino |
| --- | --- | --- | --- |
| A-R1 | Pós-merge com o gancho velho na `main` local | Não vale: PRs 31 e 32 incorporados pelo líder técnico com o gancho novo | Fechada: a `main` local já tem a barreira nova (entrega de 17/12, `bc4ad91..8450b52`) |
| A-R2 | `_vercel_share=` fora da busca de segredo e da pasta `mensagens-do-envio/` | Vale: a lista de formatos não o tem | Corrigida na `-2`: o formato na busca de segredo, com caso visto falhando |
| A-R3/G-R1 | O sha256 do pacote onde o líder técnico escreve | Não vale: Q18 (a) decidida, cópia feita | Fechada: decidida na própria change |
| A-R4/G-R3, A-F-I1 | `heads/…` e `refs/heads/…` não tratados como `main` | Vale no gancho | Fechada com motivo: o conjunto `21128245` recusa envio à `main` por qualquer grafia, sem dispensa; mudar o gancho custa uma cópia do Gabriel |
| A-R5 | A 4.3 sem o critério do A4 escrito | Artefato arquivado | Fechada: o critério está literal no relatório arquivado |
| A-R6 | A frase da Q15 na regra 7 do `CLAUDE.md`; linhas longas no `CLAUDE.md`, `README.md:426` e §5 | Vale | `CLAUDE.md`: corrigida aqui (Q1 (a)); o resto, corrigida na `-2` |
| A-R7 | A §5 não diz de onde vem o piso dos 5 formatos novos | Vale | Corrigida na `-2`: "por analogia ao `ghp_`, sem fonte medida" |
| A-R8 | `git add .env.example` e título com apóstrofo recusados | Vale; recusa a mais | Fechada com motivo: falha fechada; o `-A` inclui o arquivo e o título se escreve sem apóstrofo |
| A-G-R2, A-F-G2 | Gancho ausente na branch falha aberto; `git switch` para branch sem gancho | Vale | Fechada com motivo: a §5 declara o limite e proíbe a troca para branch sem a barreira nova; risco baixo |
| A-G-R4 | O `--title` fora da busca de segredo | Vale | Corrigida na `-2`: a §5 manda o título também na primeira linha do corpo, antes da busca |
| A-F-G3, A-F-G3b | Texto lido pelo `gh` é dado | Só na prática | Corrigida aqui (3.1, 3.2) |
| A-F-G4 | Atribuição de `GH_*` sozinha passa | Vale no gancho | Fechada com motivo depois de a `-2` medir se a variável chega à chamada seguinte; se chegar, volta como Qn |
| A-F-I3 | O merge não preso ao sha aprovado | Só na prática | Corrigida aqui (3.1, 3.2) |
| A-F-R6 | A medição de maiúsculas reabre `git checkout -B` e `git switch -C` | Vale só com os ganchos desligados | Fechada com motivo: com o gancho ligado ele recusa, e a conferência do ambiente para com `disableAllHooks` |
| A-F-R3a | A premissa da medição de maiúsculas na §5 | Vale | Corrigida aqui (2.1, Q1 (a)) |
| A-F-R3b | O `README.md:440` diz que a 4.1 mede as regras novas | Vale | Corrigida na `-2` (texto) |
| A-F-R3c | O `sha256sum` que o gestor mandou o líder técnico rodar | Histórico da ponte | Fechada: decidido pela Q18 (a) |
| A-F-R3d | As leituras depois das passagens não registradas | Registradas no mesmo relatório, depois | Fechada |
| A-F-R3e | Os `failure` do CI #27 a #29 | Corrigidos pela `banco-acordado-e-tipos` (#30 verde) | Fechada |
| A-F-R3f | A §5 diz "linhas conferidas em 14 e 15/12" | Vale (`SEGURANCA.md:580-581`) | Corrigida na `-2`: acrescenta 16/12, `autonomia-dos-agentes` |
| A-F-R3g | O cabeçalho da 3.9 sem a Q17 | Artefato arquivado | Fechada |
| A-F-R3h | O `ambiente-decidido.txt` sem a Q7 (a) | A linha cita a Q6 (a), que decide o conteúdo | Fechada com motivo: a Q7 (a) é o caminho da cópia, escrito na §5 |
| A-F-R3i | Recuo e largura na §3 e na §5 | Cosmético; `docs/` no `.prettierignore` | Fechada |
| A-F-G3a | As leituras não veem escrita do lado do GitHub | Só na prática | Corrigida aqui (3.1, 3.2, Q6) |
| A-F-G3c | O merge não confere a base do PR | Só na prática | Corrigida aqui (3.1, 3.2) |
| A-F-G3d | A trava "só na raiz" depende do formato do `cwd` | Vale | Fechada com motivo: a comparação é por igualdade, então formato diferente dá recusa, e não liberação; o formato em uso passou nas duas últimas changes |
| A-Q23, P-G-I1 | O host da prévia é o do deployment, e a regra pede o da branch | Vale | Corrigida aqui (2.1, 2.2) |
| P-rev1 | Cinco hashes da 404, e não dois | Desvio declarado | Fechada: aprovado no Portão 2 |
| P-rev2 | "Aprovado pelo gestor" na §7 antes do Portão 2 | O Portão 2 aprovou | Fechada: a linha é verdadeira |
| P-rev3 | `tests/e2e/fora-do-interruptor.ts` com 297 linhas | Vale | Fechada com motivo: o limite de 150 linhas da §2.2 é de componente; é arquivo auxiliar de teste |
| P-rev4 | O comentário de `politica-de-conteudo.ts:111` fixa "as 3 recusas" | Vale, em `src/` | Qa |
| P-rev5 | Linha de console que cita "script" é aceita no detector | Vale, em `tests/e2e/` | Corrigida na `-2` (`qa-acessibilidade`, RP-12) |
| P-E1-A1 | O último `verificar` registrado deu 1 | Rodado depois, código 0 | Fechada |
| P-E1-A2 | O h1 com aparência de sobretítulo só pela cor | Nomeado no Portão 2, prints vistos pelo Gabriel | Fechada |
| P-E1-A3 | `Icone.test.tsx` compara `innerHTML` que já difere | Vale, em `src/` | Qa |
| P-E1-A4 | `ArteDaPaginaNaoEncontrada.tsx` solto em `src/app/` | Vale, em `src/` | Qa |
| C-R1-3 | Com chave no nome, o achado do conteúdo aponta a linha errada | Vale | Corrigida na `-2` |
| C-R1-4 | `uses:` em mapa de várias linhas não é contado nem recusado | Vale | Corrigida na `-2`: recusa, ou limite declarado na saída |
| C-R1-7 | `.lighthouseci/` fora do anexo de falha | Vale (`ci.yml:163-171`) | Corrigida na `-2`: `include-hidden-files: true` |
| C-R1-11 | A validação das specs não confere `failed = 0` nem a versão 2.1.0 | Vale | Corrigida na `-2` |
| C-R1-12 | A porta fixa 3002 dos prints | Vale | Corrigida na `-2`: porta ocupada para a rotina, com a mensagem |
| C-R3-1, PP-6 | O comentário do `ci.yml:17` e dos ambientes descreve a separação como fato | Já não é falso: o Gabriel confirmou o passo 5 ("Todos os passos foram feitos até o 8", tarefa 1.1 da `pagina-projetos`) | Fechada com motivo |
| C-E-A2 | `.agents/` fora do AS-17 e da conferência do ambiente | Vale: a pasta está no disco, ignorada | Qb |
| PP-1 | `PLANO:113` diz "Implementado na branch" | Texto velho | Corrigida na `-2` (texto) |
| PP-2 | A linha do A1 em "Saíram da lista" | Verdadeira desde o passo 5 | Fechada com motivo, como C-R3-1 |
| PP-3 | A frase das formas de sim ou não logo depois da sublista da Q8 | Vale (`SEGURANCA.md:611-614`) | Corrigida na `-2` (texto) |
| PP-4 | "Visto pelo Gabriel" na linha da Q12 (b) | Vale (`SEGURANCA.md:908`) | Corrigida na `-2`: aponta o briefing que o Gabriel colou |
| PP-5 | O cenário do UTF-16 sem o limite declarado | Vale | Corrigida na `-2`, spec delta `fundacao-e-ci` |
| PP-7 | O e2e do interruptor numa amostra fixa de quatro rotas | Vale | Corrigida na `-2`: rotas da lista única, spec delta `publicacao-do-site` |
| PP-8 | A regra geral dos prints, 7 critérios | — | Q2 desta change |
| S-1 | O Purpose da spec `seo` cita a `lancamento-r1` | Não vale: já cita a `preparar-lancamento` | Fechada |
| E-1 | O RP-01 e a abertura dos padrões citam o `plan.md` (Q12 (a) da `completar-ci`, "change futura") | Vale | Corrigida na `-2` (texto), se o gestor quiser; fora da lista do briefing |

**Contagem:** 52 linhas · corrigidas aqui 7 (a A-R6 só na parte do `CLAUDE.md`) · corrigidas na
`-2` 17 · fechadas 23 (a A-F-G4 depois de medir) · à espera de Qn 5 (Qa três vezes, Qb e a Q2).
Nenhuma fica "aberta" sem destino.

**As Qn que a `-2` vai levar:**

- **Qa. As três ressalvas em `src/`** (P-rev4, P-E1-A3, P-E1-A4) contra o critério "nenhuma tela
  muda (`git diff --exit-code main -- src public`)". (a) Vão para a `lancamento-r1`, que muda `src/`
  de qualquer jeito · custo: a tabela da `-2` fica com três linhas de destino, e não de fechamento;
  (b) exceção nominal ao critério para comentário, teste e mudança de pasta, com o e2e e os prints
  iguais como prova · custo: o critério simples vira um com exceção; (c) fechadas com motivo
  (cosméticas) · custo: o comentário falso fica. Recomendo (a).
- **Qb. A pasta `.agents/`.** (a) Fechar com motivo: ignorada, nunca vai ao repositório, e nenhuma
  ferramenta do projeto a lê; volta se o projeto adotar uma que leia · custo: nenhum; (b) a
  conferência do ambiente passa a compará-la com `.claude/skills/` · custo: `scripts/`, o sha256 no
  `ambiente-decidido.txt` e uma tarefa; (c) apagá-la do disco · custo: o `openspec update` a
  recria. Recomendo (a).
- **Qc. O `GH_*`** (A-F-G4): medir em duas chamadas seguidas, sem mudar a barreira, antes de fechar.
  Se a variável sobreviver, a escolha é entre o pacote de `.claude/` e o aceite do Gabriel.
