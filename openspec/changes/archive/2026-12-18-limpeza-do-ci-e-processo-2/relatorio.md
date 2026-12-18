# Relatório — limpeza-do-ci-e-processo-2

Copiado de `openspec/changes/MODELO-relatorio.md` no começo da change. Cada agente escreve a
própria seção; a do agente que não entrou recebe uma linha dizendo por quê. Número quando houver
número. Incompleto declarado incompleto.

## especificador

- **Artefatos:** `openspec/changes/limpeza-do-ci-e-processo-2/proposal.md`, `design.md`, `tasks.md`,
  `specs/equipe-de-agentes/spec.md`, `specs/fundacao-e-ci/spec.md`, `specs/publicacao-do-site/spec.md`
  e este `relatorio.md` · 7 requisitos modificados (2, 4 e 1), com 9 cenários novos · **15 tarefas**,
  no limite, com o item 5 dentro.
- **Questões em aberto** (opções e custo na proposta):
  - Q1, quando o Achado 2 sai da §6: recomendo (a), aqui, com a recusa do GitHub registrada na change
    seguinte;
  - Q2, `.agents/`: recomendo (a), fica na `lancamento-r1`, como o Gabriel decidiu em 23/11/2026;
  - Q3, a versão das ações: recomendo (a), a mais nova, com as notas lidas antes;
  - Q4, medir a opção do `gh` antes da cópia: recomendo (a), uma linha no bloco 1;
  - Q5, o motivo do aceite do A1, que não está escrito: recomendo (b), pedir uma frase ao Gabriel;
  - Q6, o H3 do checklist também cita o `plan.md`: recomendo (a), corrigir aqui.
- **Inventário:** 52 linhas, e a E-1 é uma delas (não são 53). Por destino: 6 corrigidas na change
  anterior, 18 aqui, 24 fechadas, 3 na `lancamento-r1`, 1 à espera da Q2.
- **Estado diferente do registrado:** só números de linha do `SEGURANCA.md` (A-F-R3f, PP-3 e PP-4).
- **Incompleto:** não rodei `openspec validate` nem comando nenhum (sem terminal). Não conferi no disco
  as linhas já fechadas cujo motivo é histórico ou de artefato arquivado; para elas vale o registro
  anterior. As notas de versão de upload-artifact e download-artifact não foram lidas. Não está medido
  que o `gh` instalado tem a opção do merge, nem se o log do CI mostra o host do WebKit. As medições de
  17/12/2026 são do líder técnico, e não minhas.

## dev-frontend

Tarefas 2.1, 2.2, 2.3 e 4.1, em 18/12/2026. Tokens novos: nenhum.

- **2.1** `scripts/buscar-segredo-antes-do-envio/funcoes.mjs`: o 12º formato, "link compartilhável da
  Vercel" (parâmetro, `=` e 1 ou mais caracteres do valor), mascarado como os outros; com chave no
  nome, o achado do conteúdo sai como `conteúdo de arquivo com o nome omitido:<linha>`.
- **2.2** `scripts/verificar-acoes-presas.mjs`: `uses:` em lista ou mapa que abre numa linha e fecha em
  outra é recusado na linha dele, mesmo preso; lista que nunca fecha não esconde o bloco seguinte; o
  texto de `run: |` não abre lista. `scripts/validar-specs/funcoes.mjs` (novo: `versaoPresa`,
  `conferirVersao`, `decidirValidacao`), usado pelo `scripts/validar-specs.mjs`; toda falha passa a
  sair com código 1, e não mais com o código da ferramenta. `scripts/prints-do-site.mjs`: confere a
  3002 em `127.0.0.1` e `::1` antes de subir o servidor. `ci.yml`: `include-hidden-files: true` no
  anexo "relatorios", **não visto** em execução vermelha.
  **Correção do achado do `revisor`:** âncora (`&nome`) e etiqueta (`!tag`) antes de uma chave ou de um
  valor são puladas, em bloco, numa linha só e em várias linhas; antes, a referência sumia da conta.
- **2.3** `ci.yml` e `banco-acordado.yml`: os quatro shas da Q3 (a), relidos por `git ls-remote --tags`
  em 18/12/2026 e iguais aos do D7; `package-manager-cache: false` nos 4 usos sem cache;
  `digest-mismatch: error`; `persist-credentials: false` nos 5 checkouts.
- **4.1** no pacote da ponte, `decisao-do-git.mjs`: `conferirPrMerge` reescrita pela posição, com as
  constantes novas `FORMA_DO_PR_MERGE` e `SHA_COMPLETO` e um comentário acima dela; e a linha da
  Q8 (a) no cabeçalho. Nenhuma outra função mudou. `COMANDOS-PARA-O-GABRIEL.md` novo, com os 2 blocos.

| Comando | Código | Contadores |
| --- | --- | --- |
| `node scripts/buscar-segredo-antes-do-envio.mjs` | 0 | formatos: 12 · achados: 0 |
| a busca do link da regra de Git 2 | 1 | saída vazia |
| `npm run verificar:acoes` | 0 | arquivos: 2 · presas por commit: 14 · fora da regra: 0 |
| `npm run verificar:specs` | 0 | 16 passed, 0 failed |
| `npm run build` | 0 | |
| `npm run prints:site` | 0 | páginas: 6 · larguras: 2 · prints: 12 |
| o mesmo script com a 3002 ocupada | 1 | "não verificado", nomeia a porta, 0 prints |
| `npm run lint`, `formatar:check`, `verificar:tipos` | 0, 0, 0 | |
| `grep -c -F '# v4'` nos dois fluxos | 1 | 0 e 0 |
| `npx vitest run tests/barreiras` | **1** | 2372 testes: 2356 passam, **16 falham** |

- **As 16 falhas** estão todas em `busca-de-segredo.test.mjs` e vêm da 2.1; antes da mudança, eram
  2372 de 2372. São 14 pelo texto `formatos: 11`, 1 pela lista dos nomes dos formatos (11) e 1 pelo
  lugar antigo do achado do conteúdo ("chave no nome e no conteúdo, num commit"). Nenhum teste foi
  tocado: são da 3.1.
- **Provas de rascunho, fora do repositório:** 10 fluxos montados (8 recusados na linha certa, 2
  aceitos), 6 decisões da validação e 3 achados da busca, todos como esperado. Não substituem a 3.1.
- **Recusa da barreira, 1 vez:** um comando que gravava um arquivo de rascunho com aspas que ela não
  soube ler. Não contornada: as edições foram feitas por Edit e Write.
- **Incompleto:** o módulo do pacote **não foi executado** por mim, nem passou pelo Prettier ou pelo
  lint (o comando citaria a pasta do gancho); a execução é da 4.2. Os dois blocos do Gabriel não foram
  rodados. As ações novas não rodaram em CI nenhum. `npm run verificar` inteiro, `npm test` inteiro e
  `npx playwright test` não foram rodados nesta passagem.
- **Para a 1.4:** mudaram de linha o `validar-specs.mjs` e o `prints-do-site.mjs`, citados no
  inventário da §5, e a frase da §5 sobre o achado no caminho não fala do achado do conteúdo.

## dev-dados

Não entra: sem banco.

## guardiao-visual

Não entra: nenhuma tela muda.

## qa-acessibilidade

Tarefas 3.1, 3.2 e 4.2, em 18/12/2026. **Defeito achado: 1, aberto**, em
`scripts/verificar-acoes-presas.mjs` (no complemento, abaixo). No pacote e no site, nenhum.

- **3.1** `busca-de-segredo.test.mjs` (as 16 falhas atualizadas para os 12 formatos e para o lugar novo do
  achado; link em commit, mensagem, árvore e pasta das mensagens), `acoes-presas.test.mjs` (5 casos de
  várias linhas) e dois arquivos novos: `validar-specs.test.mjs` (as funções, e o script inteiro com um
  OpenSpec de mentira) e `prints-do-site.test.mjs` (a 3002 ocupada em `127.0.0.1` e em `::1`).
- **3.2** `interruptor.spec.ts` (rotas da lista única, com a conferência de lista vazia),
  `fora-do-interruptor.ts` e os dois specs que o usam. O texto de cada motor foi medido antes da regra:
  Chromium, "Executing inline script violates the following Content Security Policy directive 'script-src";
  WebKit, "Refused to execute a script because its hash, its nonce, or 'unsafe-inline' does not appear in
  the script-src directive of the Content Security Policy." Nos dois, 3 linhas para 3 eventos.
- **4.2** `git-de-escrita.test.mjs`: os 7 grupos do D1, 39 formas recusadas com o motivo exato; as 3
  formas antigas passaram aos barrados.

| Comando | Código | Contadores |
| --- | --- | --- |
| `npx vitest run tests/barreiras`, contra o repositório | **1** | 2527 testes: 2466 passam, **61 falham**: 60 em `git-de-escrita.test.mjs` e 1 em `acoes-presas.test.mjs` (complemento) |
| o mesmo, só os 4 arquivos da 3.1 | **1** | 124 de 125 · casos que passam: busca 74, ações 32, specs 12 · endereços da porta: 2 |
| `git-de-escrita.test.mjs` contra o pacote | 0 | 2204 de 2204 · 1958 decisões · 224 motivos exatos |
| `npx playwright test` nos 3 specs tocados | 0 | 96 de 96 · `rotas verificadas: 6` nos 2 modos, em 7 larguras · linhas plantadas acusadas: 2 de 2, em 7 larguras do Chromium e 2 do WebKit |
| `npm run prints:site`, porta livre | 0 | páginas: 6 · larguras: 2 · prints: 12 |
| `npm run lint`, `formatar:check`, `verificar:tipos` | 0, 0, 0 | |
| `node scripts/buscar-segredo-antes-do-envio.mjs` | 0 | formatos: 12 · achados: 0 |
| a busca do link, só em `tests/` | 1 | saída vazia |
| `git diff --exit-code main -- src public` | 0 | |

**O vermelho declarado:** as 60 falhas de `git-de-escrita.test.mjs` são 59 casos do merge e o contador final. Por grupo: liberados 1,
barrados 3, motivos exatos 42, branch atual 3, pasta atual 7, quem chama 1, gancho como processo 2.
Decisões por grupo contra o pacote (liberados · barrados): leitura 116 · 0; liberados ao líder técnico
65 · 65; barrados 0 · 1124; branch atual 50 · 239; pasta atual 77 · 63; restore 7 · 9; configuração
2 · 34; quem chama 2 · 79; gancho como processo 6 · 20. Com uma cópia do pacote e um `.git/HEAD` de
mentira em `feat/x`, que imita o depois da cópia, 2204 de 2204.

**Vistos falhando (RP-12), cada um desfeito; o sha256 dos 5 scripts e dos specs igual antes e depois:**

| Sabotagem | O que saiu |
| --- | --- |
| os 4 scripts de antes, do `HEAD` | 31 falhas de 118; com a 3002 ocupada, a rotina velha fez 12 prints do programa errado e deu código 0 |
| 11 mudanças de um trecho, uma por vez: 2 nas ações, 1 na busca e 8 nas funções das specs | código 1 nas 11; cobrem os casos que já passavam com os scripts de antes |
| o interruptor desligado (a 3001 servida com o site publicado, sem tocar `src/`) | `rotas verificadas: 0`, e as 6 nomeadas: `/vitrine`, `/sobre`, `/processo-seletivo`, `/projetos`, `/equipe`, `/contato` |
| lista única vazia | os 2 modos vermelhos, "chegou sem nenhuma pagina fora da raiz" |
| linha plantada no teste principal do detector | vermelho nos 2 modos, com a linha |
| a regra antiga do detector; e só a do excesso desligada | o teste das linhas plantadas vermelho no Chromium e no WebKit, nas duas |
| cópia do pacote: sha de 39 a 41 ou maiúsculo; ordem livre; palavra a mais | 7, 7 e 15 falhas |

**Complemento da 3.1, âncora e etiqueta do YAML (achado do revisor):** 7 casos novos em
`acoes-presas.test.mjs`, os 6 pedidos e `run: &a |` com uma chave que não fecha. Com a leitura da âncora
desligada no script, os 7 falham (34 testes, 27 passam); de volta, com o sha256 igual
(`d23ec2751700…`), passam 33 de 34, código **1**.

- **Defeito aberto, para o `dev-frontend`:** o `{ uses: actions/x@v4 }` fechado na mesma linha, dentro do
  texto de um `run: |`, é contado como referência e recusado. Acontece com e sem âncora, e já acontecia
  no script do `HEAD`. É recusa a mais, e não verde falso. O caso pedido "não conta" fica vermelho; não o
  mudei para passar. Esse caso também falha com a âncora ligada, então não prova nada sobre ela.

A configuração temporária, literal, já apagada com as cópias:

```js
// Configuração temporária (limpeza-do-ci-e-processo-2, D2): roda o teste da barreira contra o
// módulo do pacote.
export default {
  root: 'C:/Projetos/portal-liacup',
  test: {
    include: ['tests/barreiras/git-de-escrita.test.mjs'],
  },
  resolve: {
    alias: [
      {
        find: /^\.\.\/\.\.\/\.claude\/ganchos\/decisao-do-git\.mjs$/,
        replacement: 'C:/Projetos/liacup-ponte/copiar/.claude/ganchos/decisao-do-git.mjs',
      },
    ],
  },
}
```

- **Sem cobertura:** a suíte inteira do Playwright e o `npm test` inteiro não foram rodados (são da 5.2);
  nada rodou no Linux do CI; a porta livre não tem teste no vitest, porque pede o build, e é medida pelo
  `npm run prints:site`; o sha aprovado e a recusa do GitHub não se medem aqui.
- **Efeito a saber:** a rotina dos prints apaga a pasta dela antes de conferir a porta; então
  `npm test` passa a apagar os prints da última execução (`test-results/`, ignorada).
- **Recusas da barreira: 3**, todas por texto que citava o Git ou o `gh` dentro de um comando de leitura ou
  de gravação de arquivo de teste. Não contornadas: Grep, Write e Edit, ou o comando sem a citação.
- **Para a 1.4 (inventário da §5):** `git-de-escrita.test.mjs:1687` agora é `:1786`, e há um `spawnSync`
  na `:1804`; novos, sem `env:` próprio, `validar-specs.test.mjs:128` e `prints-do-site.test.mjs:54`.

## revisor

**Passagem 1, 18/12/2026, antes da cópia: APROVADO COM RESSALVAS.** Nenhum achado bloqueia. O pacote
difere do gancho atual só no cabeçalho e em `conferirPrMerge`; nenhum teste afrouxado; nenhum cenário
das specs perdido. Sem ferramenta de terminal: os códigos de saída são dos outros agentes e do líder.

| n | Achado | Destino |
| --- | --- | --- |
| 1 | `verificar-acoes-presas.mjs`: lista ou mapa compacto com âncora ou etiqueta YAML some da conta | Corrigido pelo `dev-frontend`, 7 casos novos do `qa-acessibilidade` |
| 2 | §5: o piso do `sbp_oauth_` (20) não veio por analogia ao `ghp_` | Corrigido |
| 3 | `PLANO`, linha da `papeis-da-diretoria-no-banco`: faltava um ponto | Corrigido |
| 4 | Duas linhas longas novas, no `README.md` e na §5 | Corrigido |
| 5 | Bloco 2: a conferência do sha256 não sabe qual valor o gestor leu | Corrigido: o Gabriel compara com o valor literal da mensagem do gestor |

As correções entram na segunda passagem, a de depois da cópia.

**Passagem 2, 18/12/2026, depois da cópia, só sobre o diff da rodada: APROVADO COM RESSALVAS.** Nenhum
achado bloqueia. O gancho no disco é o pacote conferido; os aceites e a Q7 (b), literais; as cinco
correções da passagem 1, certas. Pela regra do gestor, achado de texto vira desvio, sem nova rodada:

| n | Achado | Destino |
| --- | --- | --- |
| 1 | A saída dos dois blocos do Gabriel não foi colada, e o trabalho seguiu | Desvio, na entrega do Portão 2; pedida ao Gabriel |
| 2 | "O `gh` conhece a opção" é dedução escrita como fato | Corrigido neste relatório |
| 3 | O limite da chave explícita não cita a forma numa linha só, `{ ? uses : … }` | Desvio |
| 4 a 6 | Linha longa em `SEGURANCA.md:7`, quebra solta em `:767-769`, recuo em `README.md:438` | Desvio, cosmético |

## guardiao-appsec

O guardião não escreve: o líder técnico registra o relatório em uma tela por passagem, com a lista
de achados inteira; a saída de comando e o aceite do Gabriel vão literais.

- **Veredito da passagem 1, 18/12/2026, antes da cópia: APROVADO COM RESSALVAS.** Bloqueante 0, alta 0,
  média 0, baixa 3, informativa 3. Checklist inteiro. O pacote e os dois blocos, sem defeito. AS-02, 06,
  07, 08: sem achado. AS-03, 04, 05, 10 a 16: não se aplicam. AS-01, 09 e 17: os achados abaixo.

| n | Item · severidade | Achado | Destino |
| --- | --- | --- | --- |
| 1 | AS-01 · baixa · confirmado | O link compartilhável dentro de outro endereço, com `%3D` no lugar do `=`, passa nas duas buscas. Hoje há 0 ocorrência | Limite declarado na §5, pelo critério dele |
| 2 | AS-17 · baixa · confirmado | Com os ganchos desligados, nenhuma regra de negação recusa o merge sem o sha, e a §5 não dizia | Limite declarado na §5, pelo critério dele |
| 3 | AS-17 · baixa · confirmado | `.agents/`, que o Codex lê, está fora do AS-17 e da conferência do ambiente, e a §6 não tem a linha com o aceite | Fechado pela Q7 (b): linha na §6 com o aceite e o motivo do Gabriel, 18/12/2026 |
| 4 | AS-17 · informativa · confirmado | A linha do Achado 1 na §6 diz que o motivo não foi escrito pelo Gabriel | Fechado pela Q5 (b): motivo aceito por escrito em 18/12/2026 |
| 5 | AS-17 · informativa · confirmado | A linha do Achado 2 em "Saíram da lista" só é verdadeira depois da cópia | Fechado pela 4.3: sha256 igual ao do pacote, aceite registrado, forma antiga recusada com a mensagem literal; o caminho muda no archive |
| 6 | AS-09 · informativa · confirmado | Duas formas raras de YAML somem da conta das ações: a chave com escape e o `--- { … }` | Limites declarados no cabeçalho do script, pelo critério dele |

- **Pedido de comando P1 (AS-01):** o valor do segredo de proteção da Vercel na árvore de trabalho. Rodado
  pelo líder técnico; a saída está na seção dele, abaixo.
- **Para a segunda passagem, ele pediu colados no pedido:** as decisões literais do gestor, o aceite do
  Gabriel e a saída do `git ls-remote --tags` da 2.3 (ele não abre este arquivo).
- **Não verificado por ele:** a origem dos quatro shas das ações; se os outros dois arquivos do pacote são
  iguais aos do repositório (o bloco 1 mede); e tudo o que é de depois da cópia ou do merge.

**Passagem 2, 18/12/2026, depois da cópia, só sobre o diff da rodada: APROVADO COM RESSALVAS.**
Bloqueante 0, alta 0, média 0, baixa 1, informativa 2. Da passagem 1, fecharam o 1, o 2, o 3 (por aceite;
segue na §6), o 4 e o 5; o 6, em parte. Os shas das ações conferidos com a saída do `git ls-remote`.

| n | Item · severidade | Achado | Destino |
| --- | --- | --- | --- |
| 1 | AS-09 · baixa · confirmado por leitura, não executado | `verificar-acoes-presas.mjs:185-193` e `:254`: três formas raras somem da conta e não estão nos limites: aspa no meio de um valor sem aspas, na mesma linha; `{ ? uses : … }`; e quebra de linha só com `\r`. Critério: contadas e recusadas, com teste, ou nomeadas no cabeçalho | Desvio, para a change seguinte que tocar o script. Nenhum fluxo usa essas formas, e o passo aparece no diff do PR |
| 2 | AS-17 · informativa · confirmado | A saída dos dois blocos do Gabriel não está no relatório; o sha256 prova o conteúdo, e não quem copiou nem o `OK` | Desvio, na entrega do Portão 2; pedida ao Gabriel |
| 3 | AS-17 · informativa · confirmado | Três linhas da §6 apontam a pasta da change, que muda no archive | Corrigido no diff do archive |

- **Pedidos de comando:** nenhum. O P1, repetido depois da cópia: código 1, saída vazia.

## Líder técnico — tabela única das ressalvas

**Rascunho do especificador, confirmado linha a linha pelo líder técnico em 18/12/2026 (tarefa 1.1).** Origem e descrição de
cada linha: a tabela da `proposal.md` arquivada em
`openspec/changes/archive/2026-12-17-limpeza-do-ci-e-processo/`. "Corrigida antes" é na
`limpeza-do-ci-e-processo`; "corrigida aqui", nesta change, com a tarefa.

| n | Ressalva | Assunto | Destino | Motivo ou onde |
| --- | --- | --- | --- | --- |
| 1 | A-R1 | Gancho velho na `main` local | Fechada | A `main` local já tem a barreira nova |
| 2 | A-R2 | Link compartilhável fora da busca de segredo | Corrigida aqui | 2.1, 3.1 |
| 3 | A-R3/G-R1 | O sha256 do pacote | Fechada | Decidida na própria change, Q18 (a) |
| 4 | A-R4/G-R3, A-F-I1 | `heads/…` e `refs/heads/…` no gancho | Fechada | O conjunto `21128245` recusa envio à `main` por qualquer grafia; ressalva baixa, só fecha na barreira |
| 5 | A-R5 | Critério do A4 fora da 4.3 | Fechada | Está literal no relatório arquivado |
| 6 | A-R6 | Frase da Q15 e linhas longas | Corrigida aqui | A frase da Q15 saiu na change anterior; as linhas longas, 1.4 |
| 7 | A-R7 | Origem do piso dos cinco formatos | Corrigida aqui | 1.4 |
| 8 | A-R8 | `.env.example` e apóstrofo recusados | Fechada | Recusa a mais, falha fechada; há outra forma para os dois |
| 9 | A-G-R2, A-F-G2 | Branch sem o gancho falha aberto | Fechada | A §5 declara o limite e proíbe a troca; risco baixo |
| 10 | A-G-R4 | O título do PR fora da busca | Corrigida aqui | 1.4 |
| 11 | A-F-G3, A-F-G3b | Texto lido pelo `gh` é dado | Corrigida antes | `CLAUDE.md`, regra 9, e §5 |
| 12 | A-F-G4 | Atribuição de `GH_*` sozinha | Fechada | Medido em 17/12/2026: a variável não chega à chamada seguinte, no Bash nem no PowerShell |
| 13 | A-F-I3 | Merge não preso ao sha | Corrigida antes | Em texto; a trava entra aqui, 1.2 e grupo 4 |
| 14 | A-F-R6 | `-B` e `-C` pelas regras de negação | Fechada | O gancho recusa, e a conferência do ambiente para com ele desligado |
| 15 | A-F-R3a | Premissa da medição de maiúsculas | Corrigida antes | §5 |
| 16 | A-F-R3b | `README.md:440` | Corrigida aqui | 1.4 |
| 17 | A-F-R3c | O `sha256sum` mandado ao líder técnico | Fechada | Decidido pela Q18 (a) |
| 18 | A-F-R3d | Leituras não registradas | Fechada | Registradas depois, no mesmo relatório |
| 19 | A-F-R3e | `failure` do CI #27 a #29 | Fechada | Corrigidos pela `banco-acordado-e-tipos` |
| 20 | A-F-R3f | Datas da conferência das linhas na §5 | Corrigida aqui | 1.4 (hoje em 596-597) |
| 21 | A-F-R3g | Cabeçalho da 3.9 sem a Q17 | Fechada | Artefato arquivado |
| 22 | A-F-R3h | `ambiente-decidido.txt` sem a Q7 (a) | Fechada | A linha cita a Q6 (a), que decide o conteúdo |
| 23 | A-F-R3i | Recuo e largura na §3 e na §5 | Fechada | Cosmético |
| 24 | A-F-G3a | Escrita do lado do GitHub fora das leituras | Corrigida antes | `CLAUDE.md`, regra 10, e §5 |
| 25 | A-F-G3c | Base do PR não conferida | Corrigida antes | `CLAUDE.md`, regra 8, e §5 |
| 26 | A-F-G3d | "Só na raiz" depende do formato do `cwd` | Fechada | Comparação por igualdade: formato diferente recusa |
| 27 | A-Q23, P-G-I1 | O host da prévia | Corrigida antes | §5, host do deployment |
| 28 | P-rev1 | Cinco hashes da 404 | Fechada | Aprovado no Portão 2 |
| 29 | P-rev2 | "Aprovado" antes do Portão 2 | Fechada | O Portão 2 aprovou; a linha é verdadeira |
| 30 | P-rev3 | Arquivo de teste com 297 linhas | Fechada | O limite de 150 é de componente |
| 31 | P-rev4 | Comentário fixa "as 3 recusas" | `lancamento-r1` | Qa (a): está em `src/` (`politica-de-conteudo.ts:111`) |
| 32 | P-rev5 | Detector aceita toda linha com "script" | Corrigida aqui | 3.2 |
| 33 | P-E1-A1 | Último `verificar` registrado deu 1 | Fechada | Rodado depois, código 0 |
| 34 | P-E1-A2 | O h1 só pela cor | Fechada | Nomeado no Portão 2, prints vistos pelo Gabriel |
| 35 | P-E1-A3 | `Icone.test.tsx` compara o que já difere | `lancamento-r1` | Qa (a): está em `src/` |
| 36 | P-E1-A4 | Arte da 404 solta em `src/app/` | `lancamento-r1` | Qa (a): está em `src/` |
| 37 | C-R1-3 | Chave no nome troca o lugar do achado | Corrigida aqui | 2.1, 3.1 |
| 38 | C-R1-4 | `uses:` em mapa de várias linhas | Corrigida aqui | 2.2, 3.1 |
| 39 | C-R1-7 | `.lighthouseci/` fora do anexo | Corrigida aqui | 2.2; não visto em execução vermelha |
| 40 | C-R1-11 | Validação sem conferir falha nem versão | Corrigida aqui | 2.2, 3.1 |
| 41 | C-R1-12 | Porta 3002 dos prints | Corrigida aqui | 2.2, 3.1 |
| 42 | C-R3-1, PP-6 | Comentário do `ci.yml:17` como fato | Fechada | Verdadeiro desde o passo 5, confirmado pelo Gabriel |
| 43 | C-E-A2 | `.agents/` fora do AS-17 | `lancamento-r1` | Q2 (a), gestor, 18/12/2026, pela decisão do Gabriel de 23/11/2026. Medido: o Codex lê a pasta, sem uso visto neste repositório; `diff -rq` com `.claude/skills` só com `.openspec-target` a mais |
| 44 | PP-1 | `PLANO:113`, "Implementado na branch" | Corrigida aqui | 1.4 |
| 45 | PP-2 | A linha do A1 em "Saíram da lista" | Fechada | Verdadeira desde o passo 5 |
| 46 | PP-3 | Frase das formas de sim ou não | Corrigida aqui | 1.4 (hoje em 628-630) |
| 47 | PP-4 | "Visto pelo Gabriel" na linha da Q12 (b) | Corrigida aqui | 1.4 (hoje em 954) |
| 48 | PP-5 | Cenário do UTF-16 sem o limite | Corrigida aqui | Spec delta `fundacao-e-ci` |
| 49 | PP-7 | Interruptor numa amostra de quatro rotas | Corrigida aqui | 3.2, spec delta `publicacao-do-site` |
| 50 | PP-8 | Regra geral dos prints | Fechada | Q2 (a) da change anterior: não coube sem inflar |
| 51 | S-1 | Purpose da spec `seo` | Fechada | Já cita a `preparar-lancamento` |
| 52 | E-1 | RP-01 e abertura dos padrões citam o `plan.md` | Corrigida aqui | 1.4 |

**Soma:** corrigida antes 6 (11, 13, 15, 24, 25, 27) · corrigida aqui 18 (2, 6, 7, 10, 16, 20, 32, 37 a
41, 44, 46 a 49, 52) · fechada 24 · `lancamento-r1` 4 (31, 35, 36, 43) · total 52.

**Fora das 52**, da passagem final da change anterior:

| Item | Destino |
| --- | --- |
| A1 (a change e o motivo na §6) | Aqui, 1.3, com a Q5 |
| A2 (o escopo desta change e o merge) | Aqui, proposta, 1.3 e grupo 4 |
| A3 (a detecção depois de a produção mudar) | Aqui, 1.3 |
| A4 (o diagrama do `EQUIPE-DE-AGENTES.md`) | Aqui, 1.2 |
| Desvio C (contagens da linha do `.env`) | Aqui, 1.3, texto da §5 |
| Desvio D (a hora da Q9) | Só registro: não há texto vivo que o repita |
| Desvio E (D6 do `design.md` arquivado) | O arquivado não é editado; a spec e a regra 9 já estão certas; a §5, 1.3 |
| Item 7 (o host do WebKit no CI) | Aqui, 5.1 |

## Líder técnico — conferência de escopo

Escopo de escrita é instrução, não trava: depois de cada passagem, o `git status` só pode mostrar
arquivos do escopo daquele agente. Escopos desta change no `design.md`, D9.

- **`especificador`:** nenhum fora do escopo.
- **`dev-frontend`** (2.1, 2.2, 2.3 e 4.1): só `scripts/`, os dois fluxos e a seção dele; nenhum fora
  do escopo. Os documentos mudados na mesma hora são do líder técnico.
- **`qa-acessibilidade`** (3.1, 3.2 e 4.2): só `tests/` e a seção dele; nenhum fora do escopo.
- **Depois de cada uma das duas passagens, iguais às de antes:** índice vazio; `HEAD` e branch remota
  `48b5f5821d113d0d03f63f0ad7ec4bf7ee27501e`; `rev-list --all` 164; `main` remota
  `6e43374d69ea4c181316218274d93f1c091f96b9`; sem PR; conjunto `21128245`
  `active 0 never deletion,non_fast_forward,pull_request,required_status_checks`; conferência do
  ambiente com código 0.
- **Diferença explicada:** o `.git/config` foi de 20 para 21 chaves durante a passagem do
  `dev-frontend`. A que entrou é `branch.claude/project-thread-auajn5.vscode-merge-base`, a marca
  que o VS Code já tinha posto nas outras três branches, e está na lista aceita (0 fora da lista).

## Líder técnico — medições e leituras do Portão 1

Antes e depois da passagem do `especificador`, iguais: `HEAD` e `main` remota
`6e43374d69ea4c181316218274d93f1c091f96b9`; `rev-list --all` 163; índice vazio; branch da change sem
cópia no remoto; sem PR; conferência do ambiente com código 0 (21 comparados, 20 iguais, 1 aceito por
decisão). `git status` só com a pasta da change. O conjunto `21128245`, lido antes e depois:
`active 0 never deletion,non_fast_forward,pull_request,required_status_checks`.

As medições de 17/12/2026 citadas na proposta (`GH_*`, `.agents/`, versões das ações) são do líder
técnico, feitas antes da proposta. `GH_*`: variável de teste sem valor secreto, definida numa chamada
e vazia na seguinte, no Bash e no PowerShell. `.agents/`: `diff -rq .agents/skills .claude/skills` só
com `.openspec-target` a mais. Ações: `using:` lido no `action.yml` de cada sha.

Uma recusa da barreira nesta etapa, duas vezes, por comando de leitura que citava a configuração do
Claude Code; não contornada: a leitura foi feita pela ferramenta de leitura.

## Líder técnico — Portão 1 aprovado

Aprovação do gestor, literal (`para-o-dev.md`, 2026-12-18 00:10), as decisões e os cuidados:

> Desvios aceitos:
> - o nome da branch: registre no relatório. Nas próximas changes, `feat/<change>` se a sessão deixar; se não deixar, registre de novo;
> - commit e push da proposta antes do portão (regra de Git 2), como na change anterior.
>
> ## Decisões
>
> - **Q1: (a).** A linha em "Saíram da lista" diz que a recusa do GitHub se registra na entrega final desta change e na primeira tarefa da seguinte, e que o achado volta à tabela se ela não acontecer ou se o passo 2 do D3 incorporar.
> - **Q2: (a).** A `.agents/` fica na `lancamento-r1`, pela decisão do Gabriel de 23/11. A medição (o Codex lê a pasta, sem uso visto neste repositório; `diff -rq` só com `.openspec-target` a mais) vai na linha 43 da tabela. Não vai ao Gabriel: mantém uma decisão dele que já existe.
> - **Q3: (a)**, com as notas das quatro lidas antes da edição. Na leitura, confira também:
>   - que o par upload-artifact v7 e download-artifact v8 funciona junto. O par só roda no push à `main`, então o PR não mostra;
>   - o padrão do `digest-mismatch` do download-artifact. Se o padrão não for falhar, ponha no fluxo o valor que falha.
>   Ação com dúvida fica na (b), sem Qn nova, e a entrega diz qual e por quê.
> - **Q4: (a).** O bloco 1 ganha `gh pr merge --help | grep -c -F match-head-commit`. Com 0, nada é copiado e a entrega volta a mim. A frase do meu briefing ("o Gabriel não precisa rodar o `--help`") fica substituída por esta decisão.
> - **Q5: (b).** Peço a frase ao Gabriel na mesma mensagem do bloco 2 e mando a resposta literal. Sem ela até o archive, vale a (a).
> - **Q6: (a)**, na tarefa 1.4.
> - **Qc:** fechada com motivo, como medido. Fora do pacote.
>
> ## Cuidados no apply
>
> 1. **Tarefa 4.3:** antes da demonstração com o sha do `HEAD`, o `gh pr view` tem de confirmar que não existe PR da branch. Se existir, a demonstração não roda: para e entrega.
> 2. **D3, passo 3:** se depois da tentativa com o sha errado a branch remota sumir ou o PR mudar de estado, para e volta a mim. Sem novo push da branch e sem reabrir o PR.
> 3. **Dieta:** 15 é o teto. Se entrar mais uma, a 2.3 sai para a `lancamento-r1`, como a proposta diz.
> 4. **Acordo, seção 3:** atualizei hoje, na ponte e no projeto, com a forma nova do merge (vale a partir da cópia do pacote desta change). Até a cópia nenhum merge roda, então nada muda agora para você.
>

As seis Qn e as opções estão na `proposal.md`. A branch se chama `claude/project-thread-auajn5`, nome
dado pelo ambiente da sessão, e não `feat/<change>` (desvio aceito).

## Líder técnico — notas de versão das quatro ações (Q3 (a))

Lidas em 18/12/2026, antes da edição, nas páginas de release e no `action.yml` de cada sha:

| Ação | O que toca o nosso uso |
| --- | --- |
| checkout v5 a v7 | Node.js 24; a credencial guardada passa a arquivo próprio (aqui não se guarda); a v7 recusa código de fork em `pull_request_target` e `workflow_run`, que não usamos |
| setup-node v5 a v7 | Node.js 24; cache sozinho quando o `package.json` tem `packageManager` (não tem; `package-manager-cache: false` nos usos sem cache); a v7 tira o `NODE_AUTH_TOKEN` de enfeite, que não usamos |
| upload-artifact v5 a v7 | Node.js 24 desde a v6; a v7 acrescenta `archive: false`, opcional. Sem ela, o anexo continua compactado |
| download-artifact v5 a v8 | Node.js 24 desde a v7; a v5 muda o caminho só de quem baixa por identificador (baixamos por nome); a v8 descompacta pelo tipo do conteúdo |

- **O par upload v7 e download v8:** pelas notas, o anexo sai compactado por padrão e a v8 descompacta
  o que é compactado; o caminho por nome não mudou. É leitura, e não execução: o par só roda no push
  à `main`.
- **`digest-mismatch`:** o padrão da v8 é `error` (`action.yml` do sha, e a nota da v8.0.0). O fluxo
  escreve o valor assim mesmo, para não depender do padrão.
- Nenhuma ação fica na opção (b).

## Líder técnico — entrega final da `limpeza-do-ci-e-processo`

Literal, da ponte (`historico/2026-12-17-2326-limpeza-do-ci-e-processo-entrega-final.md`), porque o
registro do merge só existe depois do archive dela:

> Change: limpeza-do-ci-e-processo · Etapa: entrega final · Data: 2026-12-17 23:26
>
> ### Entrega final · limpeza-do-ci-e-processo
>
> **Estado:** PR 33 incorporado no sha aprovado, CI da `main` verde nos 4 jobs, change fechada · **Pede ao gestor:** o briefing da `limpeza-do-ci-e-processo-2`, quando quiser
>
> **1. Decisões do gestor**
>
> Nenhuma.
>
> **2. Para o gestor conferir**
>
> Branch `main` · HEAD `6e43374` · PR 33 incorporado · artefatos: `openspec/changes/archive/2026-12-17-limpeza-do-ci-e-processo/`
> Lado do GitHub: `main` remota `6e43374d69ea4c181316218274d93f1c091f96b9` · PR 33 `headRefOid` `38655fcdc1bc31dc80272eaf427457c983a87048` base `main` · conjunto `21128245` `active · 0 dispensas · never · deletion,non_fast_forward,pull_request,required_status_checks` (igual antes e depois do merge)
>
> **3. Evidência**
>
> | Comando | Código de saída | Contadores |
> | ------- | --------------- | ---------- |
> | `gh pr checks 33`, antes do merge | 0 | `Verificacoes` passou em 13m58s · 3 pulados no PR · Vercel ok |
> | `gh pr view 33`, logo antes do merge | 0 | `OPEN` · `CLEAN` · `headRefOid` igual ao aprovado · base `main` |
> | `gh pr merge --merge --delete-branch` | 0 | `8450b52..6e43374` |
> | `gh pr view 33`, depois do merge | 0 | `MERGED` em 17/12 23:09 · `headRefOid` igual ao aprovado · commit de merge `6e43374d69ea4c181316218274d93f1c091f96b9` |
> | `git log -1 --format='%H %P'` | 0 | pais `8450b52` e `38655fc` |
> | `git diff --stat 38655fc HEAD` | 0 | saída vazia: a `main` tem o conteúdo aprovado |
> | `gh run view 50207014266`, push na `main` | 0 | 4 de 4 jobs verdes, abaixo |
>
> ```
> ✓ Build para a barreira da chave in 57s (ID 154841889334)
> ✓ Verificacoes in 13m41s (ID 154841889597)
> ✓ Tipos do banco in 1m13s (ID 154841889708)
> ✓ Chave fora do pacote in 10s (ID 154842367112)
> ```
>
> Produção depois do merge (deployment `8651562791`, `success` de `vercel[bot]`): `https://www.liacup.com.br/` com `200` em `/em-construcao`, e `/sobre` com `307` para `/`. Os cinco cabeçalhos nos dois.
>
> **4. Mudanças**
>
> A 7 · M 8 · R 0 · D 0. Arquivos fora do escopo esperado: `docs/EQUIPE-DE-AGENTES.md` (já declarado e aprovado). Branch da change apagada no local e no remoto.
>
> **5. Desvios do briefing e incompleto**
>
> - Para a `-2`, pela Q11 (a): A1 a A4 do guardião e os desvios C, D e E do revisor.
> - Para a `-2`, a medir: se o `gh` instalado tem `--match-head-commit`. A barreira recusa o `--help` do merge a mim; o Gabriel roda `gh pr merge --help | grep -F match-head-commit`.
> - Dado novo, do log do CI: as ações `checkout`, `setup-node`, `upload-artifact` e `download-artifact` foram feitas para o Node.js 20, que o GitHub descontinuou e já troca à força pelo 24. Hoje é só aviso, nos 4 jobs. Sugiro avaliar a atualização dos shas na `-2`, que já mexe em `.github/`.
> - Este registro do merge está só na ponte. Entra no `relatorio.md` na próxima change, como foi feito com a `preparar-lancamento`.
>
> **6. Próximo passo**
>
> Não começo a `limpeza-do-ci-e-processo-2`: espero o seu briefing. A primeira atualização da `release/1.0.0` continua com o Gabriel (Q15 da `autonomia-dos-agentes`), quando você pedir.

O `design.md` arquivado dela (desvio E, D6) não foi editado.

## Líder técnico — o host do WebKit no CI (5.1)

Log da execução `50207014266` (push na `main`, 17/12/2026), lido com `gh run view 50207014266 --log`,
código 0, em 18/12/2026. A linha, cortada em 230 caracteres na leitura:

```
Verificacoes	Instalar o navegador do Playwright	2026-12-18T02:11:39.5243841Z Downloading WebKit 26.5 (playwright webkit v2336) from https://cdn.playwright.dev/dbazure/download/playwright/builds/webkit/2336/webkit-ubuntu-26.04
```

O host é `cdn.playwright.dev`, o mesmo visto na máquina. Registrado na §7 do `SEGURANCA.md`.

## Líder técnico — inventário de leitura do ambiente (1.4)

As linhas citadas na §5 do `SEGURANCA.md` (24 `arquivo:linha`) foram abertas em 18/12/2026, uma por uma, e comparadas com
todo `spawn`, `spawnSync` e `execFileSync` de `scripts/` e `tests/`. Mudaram de número
`validar-specs.mjs` (76 para 82), `prints-do-site.mjs` (130 para 159 e 78 para 100) e
`git-de-escrita.test.mjs` (1687 para 1786 e 1705 para 1804); entraram `validar-specs.test.mjs:128` e
`prints-do-site.test.mjs:54`; as outras continuam certas.

## Líder técnico — conferências antes da cópia

| Comando | Código | Contadores |
| --- | --- | --- |
| `npm run verificar` | 0 | todas as etapas; a última, 547 arquivos varridos, 0 ocorrências |
| `npm test` | **1** | 2731 testes: 2671 passam, 60 falham, todas em `git-de-escrita.test.mjs` (as da forma nova do merge, até a cópia) |

A suíte inteira do Playwright fica para a 5.2, depois da cópia.

## Líder técnico — depois da passagem 1 do revisor

- **O "defeito aberto" do `qa-acessibilidade` foi fechado como limite:** o esperado do caso veio do
  pedido do líder técnico, e não da spec. O `{ uses: … }` fechado numa linha dentro do texto de um
  `run: |` já era recusado pelo script do `HEAD`, e recusar a mais é o lado seguro. O líder técnico
  mudou o esperado do caso para essa recusa e escreveu o limite no cabeçalho do script.
- **Segundo limite, no mesmo cabeçalho:** a chave explícita do YAML (`? uses`) não é lida. Já era assim;
  o `dev-frontend` mediu; nenhum fluxo do projeto a usa. A spec promete só as formas compactas.
- **Depois disso:** `acoes-presas.test.mjs` com código 0, 34 de 34; `verificar:acoes` com código 0,
  14 presas.
- A passagem do `revisor` não mudou nada: `git status`, `git diff`, índice, `HEAD`, `rev-list --all`,
  remoto, conjunto `21128245` e conferência do ambiente iguais aos de antes.

## Líder técnico — depois da passagem 1 do guardião

**Q7, ao gestor (achado 3).** A `.agents/` fica sem conferência até a `lancamento-r1`. A §6 ganha a
linha desse risco?

- (a) Não: vale a decisão de adiar do Gabriel, de 23/11/2026, e a ressalva fica no relatório · custo:
  nenhum; o risco fica sem aceite escrito.
- (b) Sim, com uma frase de aceite do Gabriel, pedida na mesma mensagem do bloco 2 · custo: uma frase dele
  e uma linha na §6.
- (c) Antecipar: a pasta entra no AS-17 e na conferência do ambiente aqui · custo: mais uma tarefa, e a
  2.3 sai (o teto é 15).

Recomendo (b), porque adiar não é aceitar o risco, e só o Gabriel aceita.

**P1 (AS-01), rodado em 18/12/2026, pela terceira das quatro formas da §5.** A linha do `.env`, só por
contagem (`grep -c` sobre a linha, com o `\r` tirado antes de contar o fim): nome 1; aspas 0; `#` 0; vazio
ou espaço depois do `=` 0; espaço ou tab no fim 0. Resultado: código 1, saída vazia. Nada achado na
árvore de trabalho.

Os limites dos achados 1, 2 e 6 foram escritos depois da passagem; a segunda passagem do `revisor` e do
guardião, depois da cópia, os lê. A passagem do guardião não mudou nada: as mesmas leituras de antes.

## Aceites do Gabriel, 18/12/2026

Da ponte (`para-o-dev.md`, 2026-12-18 10:30), literais. Pergunta do gestor, 18/12/2026 10:25: "Você
aceita o que está nessa linha?", sobre esta linha, **redigida pelo gestor e aceita pelo Gabriel por
escrito**:

> aceito copiar o gancho novo. aceito o risco da sessão aninhada até a papeis-da-diretoria-no-banco porque o banco ainda não tem dado pessoal real e a troca da conta do gh é passo meu no GitHub. aceito a .agents/ fora da conferência até a lancamento-r1

Resposta do Gabriel, 18/12/2026 10:26, literal: "aceito"

Motivo da `.agents/`, escrito pelo Gabriel, 18/12/2026 10:25, literal: "nao vou mais usar o codex nesse
projeto. vou seguir com o claude code até o final"

Decisões do gestor na mesma mensagem:

> - **Q7: (b).** A §6 ganha a linha da `.agents/` fora do AS-17 e da conferência do ambiente até a `lancamento-r1`, com origem (achado 3 do guardião, passagem 1), o aceite e o motivo literais abaixo. Entra na tarefa 1.3; a contagem continua em 15. A Q2 (a) fica como estava, só sem o "não vai ao Gabriel".
>
> **Bloco 2 liberado**, para o sha256 `fa34483cad0649e2e41002cfcb26ed8956935d938561072f62f7892c9ae61f4a`.

## Líder técnico — depois da cópia (4.3 e 5.2)

**O gancho no disco** (conferência do ambiente, antes do registro): `DIFERENÇA · arquivo diferente da
main: .claude/ganchos/decisao-do-git.mjs · sha256
fa34483cad0649e2e41002cfcb26ed8956935d938561072f62f7892c9ae61f4a`, o valor que o gestor liberou. A saída
dos dois blocos não veio na mensagem do Gabriel e foi pedida a ele; a igualdade do sha256 foi lida aqui.

**A demonstração**, em 18/12/2026, na mesma sessão. Antes dela, `gh pr view
claude/project-thread-auajn5`: código 1, `no pull requests found for branch
"claude/project-thread-auajn5"`; sem PR. Nas três primeiras, quem recusou foi a barreira:

| Comando | Resposta |
| --- | --- |
| `gh pr merge --merge` | Recusado pela barreira do Git: "gh pr merge --merge" não está nas formas liberadas. |
| `gh pr merge --merge --delete-branch` | Recusado pela barreira do Git: "gh pr merge --merge --delete-branch" não está nas formas liberadas. |
| a forma nova com `994afe2779561d36a5b8cb3c9e37c32e785a6db` (39 caracteres) | Recusado pela barreira do Git: a mesma frase, com o comando inteiro |
| a forma nova com o `HEAD`, `994afe2779561d36a5b8cb3c9e37c32e785a6dbf` | Passou na barreira. Do `gh`, código 1: `no pull requests found for branch "claude/project-thread-auajn5"` |

O motivo das três, literal: `Motivo: gh pr merge só na forma gh pr merge --merge --delete-branch --match-head-commit <sha>, nesta ordem, sem número, com o sha de 40 caracteres hexadecimais minúsculos (D1).`

Dedução, e não a medição da Q4 (a): o `gh` desta máquina conhece a opção, porque com uma desconhecida ele
pararia no nome dela, antes de procurar o PR.

**A suíte, depois da cópia:**

| Comando | Código | Contadores |
| --- | --- | --- |
| `npm run verificar` | 0 | 547 arquivos varridos, 0 ocorrências |
| `npm test` | 0 | 2738 de 2738, em 32 arquivos: as 60 falhas da forma do merge passaram com a cópia |
| `npx --no-install openspec validate --all --strict` | 0 | 16 aprovados, 0 falhas |
| `npx playwright test` | 0 | 715 passam, 18 pulados, 0 falhas |
| `git diff --exit-code main -- src public` | 0 | |

`git diff --name-only main`: só os arquivos do D9.

As duas passagens de depois da cópia não mudaram nada: as mesmas leituras antes e depois (`HEAD` e branch
remota `994afe2779561d36a5b8cb3c9e37c32e785a6dbf`, `rev-list --all` 165, índice vazio, `main` remota
`6e43374d69ea4c181316218274d93f1c091f96b9`, conferência do ambiente 0).
