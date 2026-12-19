# Design · limpeza-do-ci-e-processo-2

## Contexto

O motivo está na proposta. O estado lido no disco, na `main` `6e43374`:

- `.claude/ganchos/decisao-do-git.mjs:1013-1026`, `conferirPrMerge`: aceita `--merge`, com
  `--delete-branch` opcional, em qualquer ordem, sem repetição. A mesma forma está no `CLAUDE.md` (123 e
  178), no `SEGURANCA.md` (718), no `EQUIPE-DE-AGENTES.md` (98) e no `README.md` (429).
- O gancho é um processo novo a cada comando e lê o módulo do disco; o `settings.json` não muda.
- `C:\Projetos\liacup-ponte\copiar\` ainda tem o pacote da `autonomia-dos-agentes`: quatro arquivos de
  `.claude/` e o `COMANDOS-PARA-O-GABRIEL.md`.
- As medições de 17/12/2026 do líder técnico (`GH_*`, `.agents/`, shas das ações, lado do GitHub) são
  usadas como fato, com essa fonte.

## Objetivos e não objetivos

- **Objetivo:** nenhum merge fora do sha aprovado; nenhuma linha do inventário sem destino; o CI sem o
  aviso do Node.js 20.
- **Não objetivo:** mexer em `src/`, `public/`, `package.json` ou `.claude/settings*.json`; fechar
  ressalva baixa que só fecha na barreira.

## Decisões

### D1. A forma do merge

`gh pr merge --merge --delete-branch --match-head-commit <sha>`: **quatro palavras depois de `gh pr
merge`, nesta ordem, todas obrigatórias**, com `<sha>` em `^[0-9a-f]{40}$`. É a comparação por posição
que o módulo já usa no `git merge` (`FORMA_DO_MERGE`).

- **Por que ordem fixa:** o briefing dá uma forma fechada; uma ordem só dispensa as regras de repetição
  e de opção ausente. Alternativa: qualquer ordem, como hoje · descartada, mais casos sem ganho.
- **Por que `--delete-branch` obrigatório:** a spec já manda apagar a branch da change. A
  `release/1.0.0` não entra por PR.
- **Continua valendo:** comando simples e sozinho, na raiz, só o líder técnico, branch atual que não é
  `main` nem `release/…`, e nenhuma palavra entre aspas.
- **O que a barreira não sabe:** se o sha é o aprovado. Quem confere é o GitHub, contra o topo do PR; e
  que o sha escrito é o do Portão 2, o líder técnico confere antes, pelo `gh pr view`.

Casos do teste de tabela:

| Grupo | Casos |
| --- | --- |
| Liberado ao líder técnico | a forma com 40 hexadecimais minúsculos |
| Forma antiga, recusada | `--merge`; `--merge --delete-branch`; `--delete-branch --merge` |
| Sha errado na forma | sem valor; 7, 39 e 41 caracteres; maiúscula; letra fora de `a-f`; `HEAD`; nome de branch |
| Grafia | `--match-head-commit=<sha>`; o sha entre aspas simples e duplas; a opção entre aspas |
| Falta, repetição, ordem | sem `--merge`; sem `--delete-branch`; cada opção duas vezes; fora da ordem |
| A mais | número do PR; `-R`; `--admin`; `--auto`; `--squash`; `--rebase`; `&& git status` depois |
| Quem e onde | subagente; branch `main`, `release/1.0.0`, destacada e ilegível; outra pasta |

As recusas pela forma conferem também o **motivo exato**: um caso recusado por outro motivo também
ficaria verde. Os casos da forma antiga que hoje estão entre os liberados mudam de lado, sem apagar
nenhum. A mensagem passa a dizer a forma nova.

### D2. O pacote e a sequência da cópia

1. **Onde:** o mesmo `C:\Projetos\liacup-ponte\copiar\.claude\`. O `dev-frontend` edita **só**
   `ganchos\decisao-do-git.mjs`. Os outros três arquivos ficam como estão, porque o teste precisa do
   gancho ao lado do módulo; o bloco 1 prova que os três são iguais aos do repositório.
2. **O pacote anterior:** já foi copiado e está na `main`, então editá-lo não perde nada. O
   `COMANDOS-PARA-O-GABRIEL.md` velho **não pode ficar**, porque copiaria quatro arquivos: o líder
   técnico guarda uma cópia dele em `historico\`, com data no nome, e o substitui. O
   `diff-do-pacote.txt` e o `sha256-do-pacote.txt` da ponte são regravados pelo bloco 1. Nada é
   apagado.
3. **Teste contra o pacote, antes da cópia:** como na `autonomia-dos-agentes` (D12 dela), uma
   configuração do vitest no rascunho, fora do repositório, aponta o import do módulo para o do pacote.
   O comando cita só a configuração. Ela vai literal ao relatório e é apagada no fim.
   **RP-12:** a tabela nova contra o módulo do repositório, o antigo, falha nos casos da forma; contra
   o do pacote, passa.
4. **Vermelho declarado:** entre a mudança do teste e a cópia, o `npm test` falha só em
   `git-de-escrita.test.mjs`. O PR só se abre depois da cópia, então nenhum CI vê isso.
5. **Revisão antes da cópia:** `revisor` e guardião leem o pacote e o diff (5.3), porque um defeito na
   barreira custaria outra cópia.
6. **Bloco 1 (Gabriel):** o `diff` e o `sha256sum`, gravados na ponte, e, pela Q4 (a), a medição da
   opção do `gh`. É dele porque a barreira recusa ao líder técnico todo comando que cite
   `.claude/ganchos`, e a recusa não se contorna. Esperado: diferença (código 1) só em
   `decisao-do-git.mjs`; código 0 nos outros três; `match-head-commit` contado pelo menos uma vez.
7. **O gestor confere** o diff e o sha256 e manda o bloco 2, com o pedido do aceite escrito.
8. **Bloco 2 (Gabriel):** `sha256sum -c`, o `cp` de **um** arquivo e o `sha256sum` dos dois lados,
   ligados por `&&`. É a única cópia.
9. **Registro:** o líder técnico põe o sha256 no `ambiente-decidido.txt`, citando o aceite, e o compara
   com o que a conferência do ambiente lê do disco.

**A sessão não precisa ser reaberta.** Na `autonomia-dos-agentes` precisou por causa do
`additionalDirectories` do `settings.local.json`. Aqui muda só o módulo, lido a cada comando. Durante a
cópia, nenhum comando de agente roda. A prova é a demonstração da 4.3; se a forma antiga não for
recusada pela barreira, para e vai ao gestor.

**A demonstração roda antes de existir PR**, de propósito: se a cópia não tiver valido, a forma antiga
chega ao `gh`, que não tem o que incorporar. Depois dela, a forma nova com o sha do `HEAD` passa na
barreira, e a resposta do `gh` diz se ele conhece a opção: "sem PR" é sim; "opção desconhecida" é não.

### D3. O merge desta change (RP-12)

Depois da cópia, do CI verde e do Portão 2 aprovado para o sha `S`:

1. `gh pr view`: `headRefOid` igual a `S`, base `main`, e as leituras do lado do GitHub.
2. A forma nova com o sha do commit anterior a `S`. **Esperado: código diferente de 0, com a recusa do
   GitHub por o topo ser outro.**
3. Ler de novo: PR aberto, `headRefOid` `S`, `main` remota igual e a branch remota ainda lá. Não está
   conferido que, na falha, o `--delete-branch` não apaga nada; esta leitura confere.
4. A forma nova com `S`, e a releitura do PR, como hoje.

Saídas fora do esperado, todas com parada e volta ao gestor, sem a forma antiga:

- **"Opção desconhecida":** o `gh` instalado não a tem. A barreira nova recusa a forma antiga, e o
  `gh api` de escrita também, então não há merge por agente. Saída proposta: o Gabriel atualiza o `gh`
  na máquina dele, e o passo 2 se repete. Com a Q4 (a), isso aparece antes da cópia.
- **Recusa por outro motivo** (rede, conta, proteção): não prova nada, e não conta como o RP-12.
- **O passo 2 incorpora:** entra `S`, o aprovado, mas a opção não segurou. O achado volta à §6.

### D4. A §6 e a §5

- **Achado 2 (Q1 (a)):** sai da tabela e entra em "Saíram da lista", com esta change (A2) e com a frase
  do A3: até aqui, a leitura só mostrava o commit novo depois de a produção mudar. A evidência aponta o
  relatório desta change, com o caminho do archive no mesmo diff, e diz que a recusa do GitHub se
  registra na primeira tarefa da change seguinte. Com a Q1 (b), a linha fica na tabela com as duas
  correções.
- **Achado 1 (A1):** "A definir na R2" vira `papeis-da-diretoria-no-banco`, e a linha ganha o motivo
  pela Q5 e a resposta literal, "sim aceito". A linha dessa change no PLANO passa a citar a troca da
  conta ou do token do `gh` por um sem poder de administrador, passo do Gabriel.
- **§5, "Fica sem cobertura":** sai a parte do merge; fica a escrita do lado do GitHub entre duas
  leituras. A releitura depois do merge continua.
- **Desvio E:** a spec e a regra 9 do `CLAUDE.md` já separam a aprovação do gestor da do Gabriel. O
  texto vivo que falta é o da §5 (896-898), que cita o aceite de risco e não os prints.
- **Desvio C:** a §5 ("Antes de cada uso das quatro formas") passa a dizer que todas as contagens vão
  escritas no relatório, e que com uma faltando o pedido não roda.

### D5. Os textos do inventário

| Linha | Onde | O que passa a dizer |
| --- | --- | --- |
| A-R6 | `README.md:426`, §5 | só a quebra das linhas longas |
| A-R7 | §5, busca de segredo | o piso dos cinco formatos novos veio por analogia ao `ghp_`, sem fonte medida |
| A-G-R4 | §5 | o título do PR vai também na primeira linha do corpo, antes da busca |
| A-F-R3b | `README.md:440` | a 4.1 da `autonomia-dos-agentes` mediu só a distinção de maiúsculas |
| A-F-R3f | §5 (596-597) | as datas da conferência das linhas, com 16/12 e a desta change |
| PP-1 | `PLANO:113` | "Implementado na branch" vira incorporada na `main`, com o commit lido do histórico |
| PP-3 | §5 (628-630) | a frase das formas de sim ou não sai do fim da sublista e vira parágrafo próprio |
| PP-4 | §6 (954) | "visto pelo Gabriel" vira o briefing que ele colou, com a data |
| E-1 | `PADROES` (4 e 248) | "`plan.md`" vira a proposta da change (dependências; constitution, princípio 1) e o `design.md` da change (abertura) |

Os ADR que citam o `plan.md` não se editam. O inventário de leitura de ambiente da §5 cita linhas de
scripts que esta change altera: ele é relido no fim, depois dos grupos 2 e 3.

### D6. Os scripts e o anexo do CI

- **A-R2:** um formato a mais na busca, o parâmetro do link compartilhável seguido de pelo menos **um**
  caractere do valor, igual à busca que já existe. O ganho é cobrir os commits e a pasta
  `mensagens-do-envio/`, que é ignorada. A busca separada continua na lista.
- **C-R1-3:** com chave no nome, o achado do **conteúdo** sai hoje como `nome do arquivo:<linha>`.
  Passa a dizer que é do conteúdo de um arquivo de nome omitido, com a linha dele.
- **C-R1-4:** `uses:` dentro de lista ou mapa que abre numa linha e fecha noutra é **recusado**, com
  arquivo e linha. Alternativa: só declarar o limite na saída · descartada, porque o verde falso fica.
- **C-R1-11:** a decisão sai do `validar-specs.mjs` para um módulo de funções testável. Código 0 só com
  a ferramenta em 0, zero falhas na linha de totais e a versão instalada igual à do `package.json`.
- **C-R1-12:** antes de subir o servidor, a rotina dos prints confere a porta 3002; ocupada, termina
  como não verificada, nomeando a porta. Hoje ela fotografaria o que estivesse respondendo ali.
- **C-R1-7:** `include-hidden-files: true` no anexo "relatorios". Só roda quando algo falha: **fica não
  visto**, porque um CI vermelho de propósito custaria uma execução inteira.

### D7. As ações do CI (item 5, Q3)

Shas lidos pelo líder técnico em 17/12/2026, por `git ls-remote --tags` no repositório oficial:

| Ação | Q3 (a) | Q3 (b) |
| --- | --- | --- |
| checkout | v7.0.1 `3d3c42e5aac5ba805825da76410c181273ba90b1` | v6.1.0 `d23441a48e516b6c34aea4fa41551a30e30af803` |
| setup-node | v7.2.0 `8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce` | v6.5.0 `249970729cb0ef3589644e2896645e5dc5ba9c38` |
| upload-artifact | v7.0.2 `cf430e030ddbb5b0abf93d22962f4752f3646cd9` | v6.0.0 `b7c566a772e6b6bfb58ed0dc250532a479d7789f` |
| download-artifact | v8.0.2 `9000827ccba6bdab643e8b6fd33ac0654aef8333` | v7.0.0 `37930b1c2abaa49bbe596cd826c3c89aef350131` |

- **Cache:** desde a v5, o setup-node pode ligar o cache sozinho pelo campo `packageManager` do
  `package.json` (hoje ausente). A spec exige Node sem cache antes do segredo. Os quatro usos sem cache
  (`build-para-a-chave`, `tipos-do-banco`, `chave-fora-do-pacote` e o `banco-acordado.yml`) recebem
  `package-manager-cache: false`, para isso não depender de um campo ausente.
- **Checkout:** `persist-credentials: false` continua nos cinco usos.
- **download-artifact v8:** tem a entrada `digest-mismatch`. O valor padrão se lê nas notas; o que se
  quer é falhar quando o resumo do anexo não bate.
- **Não lido:** as notas de versão de upload-artifact e download-artifact. A tarefa 2.3 as lê **antes**
  de editar.
- **O que o PR não mostra:** só o `Verificacoes` roda nele. Os outros três jobs aparecem no push à
  `main`, e vermelho ali é correção imediata. O `banco-acordado.yml` só roda por agenda ou botão: a
  primeira execução agendada vai à primeira tarefa da change seguinte.

### D8. Os testes de ponta a ponta

- **PP-7:** as rotas do interruptor passam a ser as páginas da lista única, menos a raiz, mais
  `/vitrine`: hoje 6. O esperado do contador vem da lista, com a conferência de que ela não veio vazia.
- **P-rev5:** no detector, a linha de console sobre script só é aceita se falar do script embutido
  recusado pela diretiva de script, e nunca em número maior que o de eventos. O texto de cada motor
  (Chromium e WebKit) se mede antes de fixar a regra.

### D9. Escopos

| Quem | Escreve |
| --- | --- |
| Líder técnico | os documentos do "Impacto", `relatorio.md`, `ambiente-decidido.txt`, os arquivos da ponte |
| `dev-frontend` | `scripts/`, `.github/workflows/` e o módulo do pacote; nada em `src/` |
| `qa-acessibilidade` | `tests/barreiras/`, `tests/e2e/` e a configuração temporária no rascunho |
| `revisor`, `guardiao-appsec` | nada |
| Gabriel | os blocos 1 e 2 e o aceite escrito |

## Riscos e contrapartidas

- **15 tarefas, no limite** → o item 5 (tarefa 2.3) sai primeiro.
- **O `gh` sem a opção** → Q4 (a), a demonstração da 4.3 e o D3.
- **A cópia errada, ou a barreira travando tudo** → `sha256sum -c` antes do `cp`; a volta é o Gabriel
  restaurar o arquivo da `main` no terminal dele.
- **Ação nova que quebra um job só do push** → notas lidas antes; volta pelos shas antigos, numa change
  de correção imediata.
- **Commit novo depois do Portão 2** → o merge é recusado, e o Portão 2 se repete. É o efeito que se
  quer.

## Plano de implantação

1. Apply, com a barreira atual: grupos 1 a 3, 4.1, 4.2, 5.1 e 5.3 (primeira passagem).
2. Entrega "pronta para a cópia", com o bloco 1; para. O gestor confere e manda o bloco 2.
3. Na mesma sessão, depois da cópia: 4.3, 5.2 e a segunda passagem da 5.3, só sobre o diff da rodada.
4. Archive, commit, push, PR, CI, Portão 2; para.
5. O merge pelo D3, o CI da `main` nos 4 jobs e a entrega final na ponte.

## Questões em aberto

Q1 a Q6 da proposta. As tarefas e as specs seguem as recomendações.
