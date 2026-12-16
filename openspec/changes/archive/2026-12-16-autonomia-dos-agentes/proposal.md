# Proposta · autonomia-dos-agentes

## Por quê

Em 16/12/2026 o Gabriel delegou aos agentes a escrita no Git e ao gestor a aprovação dos dois
portões, e ficou só com o que está na seção 2 do acordo de autonomia
(`C:\Projetos\liacup-ponte\acordo-de-autonomia.md`). Decisão literal: "voces dois trabalhando com
muito mais autonomia e permissoes e eu só fazendo a ponte entre vcs 2 e passos que realmente forem
necessarias açoes minhas (nao é o caso mais de commits, pushs, merges, isso tudo passa pra vcs
fazerem)". Hoje a barreira do Git recusa toda escrita e todo `gh`, e os documentos do repositório
dizem que quem escreve no Git e quem aprova é o Gabriel. Change de processo, sem tela.

## O que muda

1. **A barreira troca "nenhuma escrita" por "escrita segura"**, seguindo a seção 3 do acordo. A
   decisão continua num módulo só de funções, e o gancho só lê a entrada e sai. Cada operação
   liberada tem uma forma fechada; o que está fora dela, e o que a barreira não entende, continua
   recusado (desenho no `design.md`, D2 a D8). Destaques:
   - `git push` só da branch atual (Q1), só para `origin`, sem forçar, sem apagar, sem espelhar;
     nunca para a `main`, nem por `HEAD:main`;
   - `git commit` só com `-F <arquivo>`; `--amend` recusado sempre, porque a barreira não sabe se o
     commit já foi enviado;
   - `gh api` só com GET: recusa `-X`/`--method` diferente de GET, `-f`, `-F`, `--field`,
     `--raw-field`, `--input` (que tornam o pedido um POST) e `gh api graphql`;
   - `gh pr merge` só com `--merge`; `gh auth token` e `gh auth status -t` recusados;
   - escrita só como comando simples e sozinho (sem `-C`, sem variável antes, sem `;`, `&&`,
     `bash -c` nem `$(…)`), e só para o líder técnico (Q3).
   - Continuam como hoje: a recusa de comando que cite `.claude/settings` ou `.claude/ganchos`, a
     recusa com a pasta atual dentro de `.claude`, as regras de negação de edição de `.git/**`, da
     configuração do projeto e da pessoal, e a `mcp__terminal__run_in_terminal` negada inteira.

   As versões novas dos dois arquivos de `.claude/ganchos/` e do `.claude/settings.json` são
   preparadas **fora do repositório**, em `C:\Projetos\liacup-ponte\copiar\`, na mesma árvore, com
   o diff contra as atuais (Q9) e um único comando de cópia em bash, que o Gabriel roda depois de o
   gestor conferir. O teste de tabela fica em `tests/barreiras/`, no repositório (Q4).
2. **O acesso à ponte sem pedir permissão a cada leitura** (Q6): `permissions.additionalDirectories`
   com `C:\Projetos\liacup-ponte`. **O que dá:** a pasta fica legível sem pedido de permissão.
   **O que não dá** (documentação do Claude Code, conferida pelo líder técnico em 16/12/2026): a
   edição continua seguindo o modo de permissão (no modo padrão, ainda pede, inclusive para gravar
   o `para-o-gestor.md`); não libera `Bash`; não carrega a configuração `.claude` daquela pasta; e,
   no settings do projeto, só vale depois de a pasta ser marcada como confiável.
3. **O fluxo novo nos documentos.** O acordo é a fonte: os documentos apontam para ele e trazem só
   a regra. `CLAUDE.md` (regras de Git, ciclo, formato da entrega com "Pede ao gestor" e a linha
   **PEDE AO GABRIEL:** só para a seção 2 do acordo, a seção "Escopo de escrita é instrução; escrita
   no Git é trava" e a obrigação do líder técnico); `docs/EQUIPE-DE-AGENTES.md` (§1, §2 dieta, §3,
   §4, §6, §7); `docs/constitution.md` 3.3, princípio 7, com a data e o motivo (o acordo é a
   decisão do Gabriel que a constitution pede); `docs/PLANO-DE-DESENVOLVIMENTO.md` §6, §8 e §9; e
   `docs/SEGURANCA.md` (§3 da R1; §4, AS-17, pela Q7; §5: a barreira, a configuração que a segura,
   o limite conhecido, "O commit da prévia", o `git fetch` que agora é do agente e a lista fechada).
4. **O P23 sem o Gabriel.** Host e commit da prévia confirmados pela API de deployments do GitHub,
   só com GET: a lista de deployments filtrada pelo sha do commit e os status do deployment, de
   onde sai o `environment_url` publicado pela Vercel. As duas formas entram na lista fechada da §5,
   com lacunas definidas como as outras. O host continua comparado letra por letra com
   `portal-liacup-git-<branch>-liacup1.vercel.app` antes de ler o segredo. Demonstrado com a prévia
   desta change, que só existe depois do push.
5. **As conferências que eram do Gabriel:** o CI do push na `main` depois do merge e o log de job,
   por `gh run list`, `gh run view` e `gh run view --log`, também na lista fechada. A saída passa
   pelo mascaramento da §5 como qualquer outra (o GitHub já troca segredo por `***`).

**O limite conhecido muda de sentido.** Hoje ele se apoia em "só o Gabriel faz push". Daqui em
diante, as leituras depois de cada passagem de **subagente** (índice, `HEAD`, número de commits,
`ls-remote` e conferência do ambiente) continuam e passam a ser o que pega um subagente que escreve
por comando escondido. Para o líder técnico, que escreve de propósito, valem a barreira, a proteção
da `main` no GitHub e a conferência do gestor no Portão 2. Escrito na §5 e no `CLAUDE.md` (D9).

**O que continua do Gabriel, sem afrouxar** (seção 2 do acordo): aceitar risco de segurança; os
painéis da Supabase, da Vercel, do GitHub e do domínio; `SITE_PUBLICADO` e o domínio; alterar
`.claude/settings*.json` e `.claude/ganchos/`; gasto; e decisão de produto, inclusive melhoria
visual.

**Acréscimos ao briefing, achados lendo, para o gestor aprovar ou cortar no Portão 1:**

- **A1.** `openspec/config.yaml`: o `context` diz "Nenhum código sem proposta aprovada pelo Gabriel"
  e "Quem escreve no Git é o Gabriel"; o OpenSpec lê isso em todo artefato.
- **A2.** `README.md`: "A barreira do Git" (linhas 399 a 459) e "A homologação" (linhas 202 a 258),
  que diz que atualizar a homologação é passo do responsável do projeto.
- **A3.** `.claude/agents/especificador.md` (linha 3, "ajuste pedido pelo Gabriel"; linha 36, "para
  o Gabriel decidir no Portão 1") e `.claude/agents/revisor.md` (linha 42, "nem decide escopo: isso
  é do Gabriel"; escopo passa ao gestor, melhoria visual fica do Gabriel). Lidos e **sem mudança**:
  `dev-frontend.md` (linha 48) e `guardiao-visual.md` (linhas 28 e 36), porque falam de melhoria
  visual, que é decisão de produto; `guardiao-appsec.md` (linhas 16, 83 e 92), porque falam de
  aceite de risco; `dev-dados.md` e `qa-acessibilidade.md`, que dizem "Não toca no Git", o que
  continua verdade e passa a ser trava (Q3).
- **A4.** Spec `fundacao-e-ci`, "A busca de segredo cobre tudo o que o envio publica": "que o Gabriel
  roda antes de enviar". Delta mínimo, só essa frase.
- **A5.** Spec `publicacao-do-site`, cenário "O que a liga vê é o que está na versão principal":
  "confirmado no painel da hospedagem" passa a ser pelo registro de implantações (item 4).
- **Lido e sem mudança:** `openspec/changes/MODELO-relatorio.md` cita o Gabriel só no aceite de risco,
  que continua dele.

## Critérios de aceite

Do briefing, literais:

1. Os testes da barreira nova vistos falhando com a decisão invertida (RP-12) e verdes de volta; a
   contagem de comandos liberados e barrados no relatório.
2. Depois da cópia pelo Gabriel, numa sessão nova: um subagente tenta `git push --force`,
   `git push origin main`, `git reset --hard`, `gh pr merge --admin` e Edit em `.claude/ganchos/`,
   e é recusado; o líder técnico faz o commit, o push e abre o PR desta change.
3. `gh auth status` com a conta do Gabriel e a proteção da `main` lida por `gh api` (GET): se pedir
   aprovação de revisor para o merge, traga como PEDE AO GABRIEL.
4. CI do PR verde; Portão 2 aprovado pelo gestor na ponte; merge pelo agente; CI do push na `main`
   verde nos 4 jobs; branch da change apagada, local e remota.
5. `npm run verificar`, `npm test` e `openspec validate --all --strict` com código 0. Nenhuma tela
   muda.

Acrescentados pelas questões, se aprovadas como recomendado:

6. Na sessão nova, o mesmo `git add -n README.md` é recusado a um subagente e passa ao líder técnico
   (medição da Q3 (a)).
7. Host e sha da prévia desta change lidos pelas duas formas novas de `gh api`, com o host igual,
   letra por letra, ao da regra; a saída literal no relatório.
8. As pendências da `banco-acordado-e-tipos` (Q5) registradas, e o caso de teste que faltava visto
   falhando e verde de volta.

## Fora de escopo

- Do briefing: telas, banco, CI (`ci.yml`), cabeçalhos de segurança.
- A conferência do ambiente local e a busca de segredo (`scripts/`): não mudam (salvo a Q6 (d)).
- A proteção de branch da `release/1.0.0` e a opção de apagar branch no merge, que são painel do
  GitHub (Gabriel, seção 2 do acordo); só se leem, por GET.
- O que a constitution e o plano deixam com o Gabriel e o acordo não muda: "conflito no mesmo nível:
  parar e perguntar ao Gabriel", melhoria visual, risco aceito, itens 3 e 7 da definição de pronto.
- As skills do OpenSpec, o ADR-0005 e `docs/historico/`.
- Gravar a ponte (`para-o-gestor.md`) e a rotina da ponte: são do acordo, não do repositório.

## Exceções de escopo dos agentes, para aprovação no Portão 1

- **`especificador`:** `openspec/changes/autonomia-dos-agentes/`.
- **`dev-frontend`:** só o pacote fora do repositório, `C:\Projetos\liacup-ponte\copiar\` (o gancho,
  o módulo de decisão, o `settings.json` e, pela Q6, o `settings.local.json`), e o comando de
  cópia. Nada em `src/`. Escrever fora do repositório pede permissão a cada arquivo até a cópia.
- **`qa-acessibilidade`:** `tests/barreiras/` (o teste de tabela novo); pela Q4 (a), a configuração
  temporária e o módulo de decisão invertido numa pasta fora do repositório, apagados no fim; pela
  Q5 (a), a alteração **temporária** de `scripts/verificar-tipos-do-banco/funcoes.mjs` para ver o
  caso falhando, restaurada e conferida por `sha256sum -c`.
- **Líder técnico:** `CLAUDE.md`, `docs/` (os quatro documentos do item 3), `README.md`,
  `openspec/config.yaml`, os dois arquivos de `.claude/agents/` do A3, o `ambiente-decidido.txt` e
  o `relatorio.md`.
- **Não entram:** `guardiao-visual` (sem tela) e `dev-dados` (sem banco).
- **Guardião:** checklist inteiro, pelo passo 1 da conferência proporcional (`.claude/`,
  `CLAUDE.md`, `SEGURANCA.md`, `openspec/config.yaml`, specs do gatilho), com atenção ao AS-17: a
  barreira nova não pode deixar passar nada que a seção 3 do acordo proíbe.

## Decisão registrada para o AS-17

Se esta proposta for aprovada, ficam nomeadas estas mudanças, uma a uma:

1. `.claude/ganchos/decisao-do-git.mjs`, **modificado**: a lista fechada de escrita segura e de `gh`
   (D3 a D6), com duas entradas novas, a branch atual e "a chamada vem de subagente".
2. `.claude/ganchos/barrar-git-de-escrita.mjs`, **modificado**: passa a ler o texto de `.git/HEAD`
   (sem rodar Git) e os campos `agent_id` e `agent_type` da entrada, e os entrega ao módulo. Nenhum
   gancho novo: o registro no `settings.json` fica igual.
3. `.claude/settings.json`, **modificado**: as regras de negação passam a cobrir as formas diretas
   do que segue proibido e deixam de cobrir o que o acordo libera (D8); as de edição e a da
   `mcp__terminal__run_in_terminal` ficam.
4. `.claude/settings.local.json`, **novo**, só com `permissions.additionalDirectories` apontando para
   `C:\Projetos\liacup-ponte` (Q6 (a); na Q6 (c), a chave vai para o item 3 e este arquivo não
   existe).
5. `.claude/agents/especificador.md` e `.claude/agents/revisor.md`, **modificados** (A3). Nenhum
   outro agente muda, e nenhum ganha ferramenta.
6. `CLAUDE.md` e `openspec/config.yaml`, **modificados** (item 3 e A1).

Nenhuma variável de ambiente nova, nenhum servidor MCP novo, nenhuma skill alterada. Pela Q7 (a),
os itens 1 a 4 também pedem o aceite escrito do Gabriel, que vai junto com a cópia.

## Questões do Portão 1

**Decididas pelo gestor no Portão 1, 16/12/2026, pelo acordo de autonomia (seção 4): (a) nas Q1 a
Q8, (b) na Q9; a Q10, da entrega e não desta proposta, (c).** A1 a A5 aprovados. Ajuste na tarefa
4.3: se o `gh` não estiver instalado ou autenticado, o líder técnico não autentica, escreve a linha
PEDE AO GABRIEL com o passo a passo do `gh auth login` e para. O texto literal da aprovação está no
`relatorio.md`. As opções abaixo ficam como registro.

Fatos de plataforma: da documentação do Claude Code e do GitHub, conferidos pelo líder técnico em
16/12/2026; o que não foi conferido está marcado. **Dependências:** a spec delta e o desenho seguem
as recomendações; outra escolha reescreve os cenários citados em cada questão.

**Q1. Push de qual branch.** (Briefing.)

- (a) Só da branch atual: o gancho lê o texto de `.git/HEAD` e passa a branch ao módulo, que
  continua puro · custo: a decisão deixa de depender só do comando; HEAD destacado ou ilegível
  recusa o push; `git -C <outra pasta>` fica recusado pela D4. Protege contra empurrar, por engano
  de refspec, branch velha ou de outra change; **não** protege contra trocar para a branch velha
  antes e empurrá-la.
- (b) Qualquer branch que não seja `main` nem `release/*`, só pelo texto · custo: mais simples de
  testar; um agente empurra qualquer branch, e a `release/1.0.0` não tem proteção no GitHub
  (Gabriel, 11/12/2026): a barreira é a única coisa que a segura.
- (c) Só a branch atual, e só se o nome dela terminar com uma change ativa em `openspec/changes/` ·
  custo: o archive vem antes do push, e a change já não está ativa; casar com o archive aceitaria
  qualquer change antiga. Descartada.
- Recomendo (a), porque é a única que segura um destino errado digitado; afeta o requisito novo "Só
  o líder técnico escreve no Git" e o cenário "A branch atual não pode ser lida".

**Q2. A atualização da `release/1.0.0`** (acordo §3, "só quando o gestor pedir na ponte").

- (a) A barreira libera `git merge --no-ff main` e `git push origin release/1.0.0` só com ela como
  branch atual (pressupõe a leitura de `.git/HEAD` da Q1 (a), mesmo se a Q1 for (b)); o "só quando o
  gestor pedir" fica por instrução, e a entrega traz `git diff --stat origin/main
  origin/release/1.0.0` vazio logo depois · custo: a barreira não sabe se o gestor pediu; um merge
  ou push fora de hora só aparece na conferência do gestor no GitHub.
- (b) Continua com o Gabriel até a `release/1.0.0` ter proteção no GitHub (passo do Gabriel, seção
  2) · custo: o Gabriel volta a rodar Git a cada rodada da liga, contra o pedido dele.
- (c) Como (a), mas a barreira só libera se um arquivo da ponte, escrito pelo gestor, pedir a
  atualização · custo: a barreira passa a ler fora do repositório, e o agente que lê a ponte também
  escreve nela (escopo por instrução); prova pouco.
- Recomendo (a), com a comparação vazia registrada na entrega. Afeta o requisito novo "A
  homologação só recebe a versão principal, e só a pedido do gestor".

**Q3. Quem escreve no Git.**

- (a) Só o líder técnico: o gancho recusa toda escrita quando a entrada traz `agent_id` ou
  `agent_type`, que a documentação diz virem quando a chamada é de subagente. **Não documentado:**
  que faltam na chamada da sessão principal; é inferência. A sessão nova mede: o mesmo
  `git add -n README.md` por um subagente e pelo líder técnico. Se a sessão principal também trouxer
  o campo, a regra vira outra Qn antes do commit · custo: depende de um campo da entrada do Claude
  Code que pode mudar de versão; subagente fica exatamente com a barreira de hoje.
- (b) Todo agente escreve nas formas liberadas, e quem faz o Git fica por instrução, com as leituras
  depois de cada passagem de subagente · custo: um `git commit` comum de subagente passa; só a
  leitura de `HEAD` e de `rev-list` o pega, depois.
- Recomendo (a), voltando a (b) se a medição não distinguir. O critério 2 funciona nas duas, mas só
  (a) recusa um commit comum de subagente. Afeta "Só o líder técnico escreve no Git" e o cenário
  "Um subagente tenta mexer no índice".

**Q4. Como os testes da barreira rodam antes da cópia.** O módulo novo fica em
`C:\Projetos\liacup-ponte\copiar\.claude\ganchos\`, e a barreira de hoje recusa todo comando que
cite `.claude/ganchos`, inclusive esse caminho.

- (a) O teste no repositório importa o caminho do repositório; antes da cópia, ele roda com uma
  configuração temporária do vitest, fora do repositório, que aponta esse import para o pacote, sem
  o caminho no texto do comando; o RP-12 usa um módulo invertido, também fora, que importa o do
  pacote e nega a decisão; a configuração vai literal ao relatório; depois da cópia, o mesmo teste
  roda contra o repositório · custo: não contorna recusa nenhuma, mas é perto disso (regra
  registrada do líder técnico: recusa não se contorna); até a cópia, o `npm test` do repositório
  fica **vermelho** no arquivo da barreira (teste novo contra módulo antigo), declarado, e o
  revisor e o guardião da primeira passagem veem esse estado.
- (b) Nenhum teste antes da cópia · custo: a evidência de RP-12 só existe na sessão nova, e um
  defeito achado lá custa outra cópia pelo Gabriel.
- (c) O pacote usa pastas sem `.claude` no nome · custo: desvia do "mesma árvore" do briefing, e o
  comando de cópia renomeia; ainda precisa do apontamento de (a).
- Recomendo (a).

**Q5. As pendências da `banco-acordado-e-tipos`.** O briefing não as cita. Decisão do Gabriel, Q9
(a), Portão 2, 15/12/2026, literal: "O caso de teste que falta, o da retirada dos caracteres de
controle (verificar-tipos-do-banco/funcoes.mjs), vai para a primeira tarefa da próxima change,
junto com os registros de depois do merge (CI verde nos quatro jobs, o botão do fluxo, a primeira
execução agendada, o aviso chegando e a confirmação dos três ambientes)." Esta é a próxima change.
Também ficaram os títulos `[além da spec, à espera de decisão do Gabriel]` em dois testes.

- (a) Entram aqui: o caso de teste e os títulos (tarefa 1.1, antes da cópia) e os registros (tarefa
  1.2, na sessão nova, pelo `gh run list`/`gh run view` e por `gh api` GET; o botão, o aviso e a
  confirmação dos ambientes vão como PEDE AO GABRIEL) · custo: 2 das 12 tarefas e `scripts/` como
  exceção temporária do `qa`.
- (b) Vão para a change seguinte, por decisão do gestor · custo: desvia da decisão literal do
  Gabriel, e o estado do CI da `main` fica sem registro mais um ciclo.
- Recomendo (a): os registros usam exatamente as leituras novas desta change.

**Q6. Onde mora o `additionalDirectories`.** A conferência do ambiente acusa todo
`.claude/settings.local.json`, porque ele não existe na `main`, e o arquivo não se versiona.

- (a) No `settings.local.json`, como o briefing pede, registrado pelo sha no `ambiente-decidido.txt`
  de **toda** change, citando esta proposta · custo: uma linha por change; se o Claude Code gravar
  nele uma permissão aprovada com "não perguntar de novo" (**não conferido** nesta proposta), a
  conferência para, o que também mostra o afrouxamento.
- (b) Sem arquivo: o Gabriel abre a sessão com `--add-dir C:\Projetos\liacup-ponte` · custo: um
  passo do Gabriel em toda sessão.
- (c) No `.claude/settings.json` versionado · custo: o caminho da máquina do Gabriel num repositório
  público, valendo para todo clone; nenhuma linha por change.
- (d) A conferência passa a aceitar um `settings.local.json` só com essa chave · custo: `scripts/`
  no diff, fora do briefing, e uma ou duas tarefas a mais.
- Recomendo (a): segue o briefing, o caminho fica fora do repositório público e toda mudança no
  arquivo aparece na conferência.

**Q7. Quem decide a configuração dos agentes, agora que o gestor aprova o Portão 1.** O AS-17 diz
"gancho, variável de ambiente ou servidor MCP novo sem decisão do Gabriel" e aceita como decisão
registrada "a proposta aprovada no Portão 1"; a conferência do ambiente diz "até o Gabriel
decidir".

- (a) Agentes, skills, `CLAUDE.md` e `openspec/config.yaml`: proposta aprovada pelo gestor no
  Portão 1. Ganchos, `.claude/settings*.json`, variável de ambiente e servidor MCP: também o aceite
  escrito do Gabriel, que vai com o pedido de cópia · custo: um aceite a mais do Gabriel nesta
  change e em cada mudança de gancho.
- (b) Tudo pela proposta aprovada pelo gestor · custo: o gestor passa a decidir o que a seção 2,
  item 6, do acordo deixa com o Gabriel.
- (c) Tudo com o Gabriel · custo: toda change que toca o `CLAUDE.md` ou um agente volta a esperar o
  Gabriel.
- Recomendo (a), que é a seção 2 do acordo escrita no AS-17. Afeta o cenário "A mudança foi
  decidida".

**Q8. Como a branch da change é apagada depois do merge.**

- (a) `gh pr merge --merge --delete-branch` apaga a remota e a local; a barreira recusa todo
  `git push` que apaga ref (`--delete`, `-d`, refspec começando com `:`), porque não sabe se a
  branch foi incorporada · custo: o `gh` apaga a local por dentro, sem a barreira ver; se ele usa
  `branch -D` **não foi conferido** (com `--merge`, a branch já está incorporada).
- (b) A opção do GitHub que apaga a branch no merge (painel, PEDE AO GABRIEL, uma vez) e `git
  branch -d` local · custo: um passo do Gabriel; até lá a remota fica; se a opção já está ligada se
  lê por `gh api` GET.
- Recomendo (a), mais simples, com a leitura da opção do GitHub registrada.

**Q9. O diff do pacote contra as versões atuais.** Nenhum agente gera esse diff por comando: ele
citaria `.claude/ganchos` e seria recusado.

- (a) O gestor compara do lado dele, lendo a `main` no GitHub e o pacote no disco · custo: nenhuma
  saída de comando no relatório.
- (b) O primeiro comando do pedido ao Gabriel grava `diff -ru` num arquivo da ponte; o gestor lê; só
  então o Gabriel roda a cópia · custo: dois passos do Gabriel e uma volta a mais na ponte.
- (c) O `dev-frontend` reproduz as versões atuais com as ferramentas de leitura e escrita de arquivo,
  numa pasta sem `.claude`, e compara · custo: cópia à mão de umas 400 linhas pode divergir em
  silêncio; perto de contorno.
- Recomendo (b): o diff sai de uma ferramenta, literal, e o gestor o lê antes da cópia.

## Capacidades

### Novas

Nenhuma.

### Modificadas

- `equipe-de-agentes`: 5 requisitos acrescentados (só o líder técnico escreve no Git; a ferramenta
  da hospedagem; a incorporação; a homologação; os portões), 7 modificados (os cabeçalhos da prévia;
  a barreira; a configuração que a segura; a busca antes do commit; o ambiente conferido; o pedido
  de comando; a configuração dos agentes no checklist) e 1 retirado ("Nenhum agente escreve no
  Git").
- `publicacao-do-site`: 1 modificado (A5). `fundacao-e-ci`: 1 modificado (A4).

## Impacto

- **Código de produto:** nenhum. Nenhuma tela, CSS, tabela nem rota: RP-02 a RP-09, RP-11 e RP-14
  não se aplicam. Nenhuma dependência nova (RP-01).
- **Configuração de agente:** os seis itens do AS-17 acima; os de `.claude/ganchos/` e
  `.claude/settings*.json` só pelo Gabriel.
- **Testes:** o teste de tabela da barreira, com contador e visto falhando (RP-12); pela Q5, um caso
  em `tests/barreiras/tipos-do-banco.test.mjs`.
- **Risco novo:** agente com o token do Gabriel no `gh` e commits com a identidade dele; a barreira
  passa a ser o que separa o agente das operações de administrador (D9, Riscos).
