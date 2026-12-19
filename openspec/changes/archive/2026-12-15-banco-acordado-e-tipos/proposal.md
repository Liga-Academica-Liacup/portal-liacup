# Proposta · banco-acordado-e-tipos

## Por quê

O CI da `main` está vermelho desde 08/12/2026, no job `Tipos do banco` (execuções `47963025309`,
`48688194584` e `49429317578`). O projeto Supabase de produção, no plano gratuito, foi pausado por
7 dias sem atividade, e o Gabriel o retomou em 10/12. Desde então a conferência acusa divergência:
692 linhas regeradas contra 679 versionadas. Medido pelo líder técnico em 14/12: mudaram só a linha
`PostgrestVersion` (14.15 para 14.18) e 13 linhas `ComputedFields: never`, uma por tabela. A CLI é
a mesma 2.115.0 do commit `e1888c8`: quem mudou foi o gerador, do lado do Supabase. A conferência
atribuiu a pausa à autenticação e, com uma linha inserida, conta centenas como diferentes. E nada
impede a próxima pausa. Change de infraestrutura, sem tela.

## O que muda

1. **Os tipos regerados** por `npm run banco:tipos`, nunca à mão. A prova é o `git diff` do arquivo
   de tipos: 14 linhas acrescentadas (13 `ComputedFields: never` e a `PostgrestVersion` nova) e 1
   retirada (`PostgrestVersion: "14.15"`). **Regra de parada:** qualquer outra linha diferente
   (coluna, tabela, função, política) faz parar e volta como Qn: pode ser mudança no banco de
   produção fora do repositório. A medição se repete no dia do apply.
2. **A conferência dos tipos** (`npm run banco:tipos:check`) passa a dizer a causa quando não
   consegue regerar (projeto pausado, acesso recusado ou ausente, falha de rede; o que não
   reconhece sai como "não reconhecida", nunca como "autenticação"), com a mensagem da ferramenta
   literal e mascarada. E passa a comparar por conteúdo, em linhas acrescentadas e retiradas: hoje
   uma linha inserida faz 654 "diferirem" pela posição. As três saídas e o contador ficam.
3. **Uma rotina mínima que mantém o banco de produção acordado até a R2**, pelas decisões das Q1
   a Q3: um fluxo agendado do GitHub Actions, separado do CI, todo dia, com 3 leituras pela chave
   pública. Cada leitura pede só o identificador de, no máximo, uma linha
   publicada das perguntas frequentes. Nada é escrito, e a saída não mostra conteúdo nem chave. Sem
   a chave, termina vermelha, como NÃO EXECUTADA. Quando falha, o GitHub avisa (Q5).
4. **O registro da pausa** no `relatorio.md`, já escrito pelo líder técnico: a pausa, a retomada e
   a confirmação literal do Gabriel de que cadastro público e login anônimo continuaram desligados.
5. **Documentos:** README (passo 5 da configuração inicial, o quadro do CI, "O banco de dados" e
   "Quando o site fica esquisito num domingo", que hoje diz que a rotina "é da F25");
   `SEGURANCA.md` (§3 da R1, dois trechos da §5 e o cabeçalho de versão); e o plano, §7 (Q6).

**As specs de base e o job agendado.** Três requisitos da `fundacao-e-ci` já cobrem o fluxo novo
como estão, e não ganham delta: "O segredo só chega a código já revisado" (leio "depois da
incorporação" como "sobre código já incorporado": o agendado roda o último commit da `main`),
"Nenhum código de dependência roda antes do segredo" e "Cada segredo fica sozinho no seu job e no
seu ambiente". Dois textos pedem emenda mínima, na spec delta: "O CI roda com as permissões
mínimas" diz "o fluxo do CI", no singular, e passa a "todo fluxo"; e o cenário "As conferências com
segredo numa alteração proposta" diz que os jobs que recebem segredo aparecem como pulados, o que
fica falso para o job da rotina, que não roda em alteração proposta.

**Decisão registrada para o AS-17,** se esta proposta for aprovada: nada muda em `.claude/`, no
`CLAUDE.md` nem no `openspec/config.yaml`.

## Critérios de aceite

1. `git diff --numstat main` do arquivo de tipos dá `14 1`, e as 15 linhas, agrupadas no relatório,
   são 13 `ComputedFields: never` e a troca da `PostgrestVersion`. Nada mais.
2. A conferência dos tipos vista falhando por cada causa, com resposta simulada e contador (RP-12);
   acesso recusado e falha de rede também de verdade, na máquina. Com uma linha inserida, ela acusa
   1 linha, e não centenas.
3. **A rotina vista rodando uma vez, em duas metades.** Antes do Portão 2, na máquina: o mesmo
   script, com a chave do `.env` local, sem imprimi-la, e o resultado literal no relatório. Depois
   do merge, no GitHub: o Gabriel aciona o fluxo pelo botão de execução manual e confirma o verde
   pela aba Actions.
4. Cada falha da rotina vista com resposta simulada, e nenhuma saída com a chave nem com o conteúdo
   lido. Lido no arquivo do fluxo: só a permissão de ler o conteúdo, ações presas pelo mesmo sha do
   `ci.yml`, nenhuma instalação de dependência e um segredo só, num ambiente só dele.
5. **O CI da `main` verde depois do merge**, inclusive o `Tipos do banco`, confirmado pelo Gabriel
   na aba Actions. Este registro e a segunda metade do critério 3 entram na primeira tarefa da
   change que vier logo depois desta, seja qual for (a próxima provável é a
   `ajustes-da-homologacao`), como na Q9 (a) da `completar-ci-do-novo-fluxo` (ajuste 1 do Portão
   1, 14/12/2026).
6. `npm run verificar`, `npm test`, `npx playwright test` e `openspec validate --all --strict` com
   código 0. **Nenhuma tela muda:** `git diff --exit-code main` com código 0 em `src/` (fora o
   arquivo de tipos), `public/`, `tests/e2e/`, `package.json`, `package-lock.json` e `ci.yml`.

## Fora de escopo

- A migração para as chaves novas do Supabase e o resto da `papeis-da-diretoria-no-banco` (R2). A
  rotina usa a chave `anon`, que a documentação diz que será descontinuada no início de 2027.
- O aviso de indisponibilidade na tela (R2, `banco-sempre-acordado`) e qualquer tela.
- Trocar a versão da CLI do Supabase (ela avisa que existe a 3.6.0).
- Conferir os tipos por agenda. Observação para o gestor: o CI só descobre a deriva do gerador no
  push seguinte para a `main`. Não foi pedido; é o que a Q1 (c) faria.
- O projeto Supabase de teste: a rotina mantém só o de produção. Não conferido se ele está pausado.
- As frases da purga que também citam a F25 (README e `DADOS-PESSOAIS.md`): apontadas, não mexidas.
- `package.json`, `package-lock.json`, o `ci.yml`, `.claude/`, a §6 do `SEGURANCA.md` e o ADR-0001.

## Exceções de escopo dos agentes, aprovadas com a proposta no Portão 1, 14/12/2026

- **`dev-frontend`**, fora de `src/`: `scripts/` (a conferência dos tipos, a rotina e os módulos de
  funções ao lado) e `.github/workflows/` (só o arquivo de fluxo novo). Em `src/`, só o arquivo de
  tipos, e só pelo `npm run banco:tipos`.
- **`qa-acessibilidade`:** `tests/barreiras/`, que já é do escopo dele, e a alteração **temporária**
  do arquivo de tipos para ver a divergência, restaurada e conferida por `sha256sum -c`.
- **Líder técnico:** o `relatorio.md`, o `README.md`, o `docs/SEGURANCA.md` e o
  `docs/PLANO-DE-DESENVOLVIMENTO.md`, como nas changes de CI anteriores. **Gabriel:** o ambiente e
  o segredo no GitHub (Q3 (a)), o texto da Q4 (a) e o acionamento manual depois do merge.
- **Não entram:** o `guardiao-visual`, porque não há tela; e o `dev-dados`, que entra a partir da
  R2: não há migração, consulta nem política, e os tipos mudam só pelo comando.

## Questões do Portão 1 (registro)

Decididas pelo Gabriel no Portão 1, 14/12/2026: (a) nas seis. As opções ficam como registro, e o
texto literal da decisão está no `relatorio.md`. Fatos de plataforma: conferidos na documentação
oficial, 14/12/2026, pelo líder técnico; o que não foi está marcado.

**Q1. A forma da rotina (item 3).**

- (a) Fluxo agendado do GitHub Actions, num arquivo novo, separado do CI, sem instalar dependência:
  baixa o código, prepara o Node e roda um script que lê com o `fetch` do Node 22 · segredo: só a
  chave pública (Q3) · custo: um arquivo de fluxo, um script e os testes. **Limites:** em
  repositório público, o fluxo agendado é desativado depois de 60 dias sem atividade no repositório
  (a documentação não define atividade); o horário pode atrasar; só se vê rodando no GitHub depois
  do merge; e que o job agendado passa na regra "só `main`" do ambiente é inferência, não
  conferida, que se confirma na primeira execução.
- (b) Cron Job da Vercel chamando uma rota do site · segredos: `CRON_SECRET`, novo, e a chave
  pública na Vercel · custo: a primeira rota de servidor do projeto, `vercel.json`, exceção no
  interruptor e superfície pública nova em produção antes do lançamento (AS-02). No Hobby: uma vez
  por dia, ±59 min, falha só nos logs e sem aviso, o que não cumpre "avisa quando falhar"; a
  documentação marca Cron Jobs como legado. Não cabe em 10 tarefas.
- (c) Agendar o job `Tipos do banco` que já existe · segredo: nenhum novo · custo: o token do
  Supabase passa a rodar todo dia; não é a leitura pela chave pública do briefing; a documentação
  não diz se a API de gestão conta como atividade. Ganho: avisa cedo quando o gerador muda.
- Descartadas: plano Pro (custo em dinheiro; preço não conferido) e monitor de terceiros (entrega a
  chave a terceiro).
- **Decidido: (a)**, Gabriel, 14/12/2026: fluxo agendado do GitHub Actions, separado do CI, sem
  instalar dependência.

**Q2. A cadência.** O briefing diz a cada 3 dias, com uma leitura. A documentação do Supabase diz
que, tipicamente, algumas requisições por dia ao longo da semana bastam, sem número exato.

- (a) Todo dia, 3 leituras por execução · custo: **é desvio do briefing**; cerca de 365 execuções
  curtas por ano (tempo de cada uma não medido).
- (b) A cada 3 dias, uma leitura, como no briefing · custo: abaixo do que a documentação cita como
  típico, e uma pausa só aparece em até 3 dias.
- **Decidido: (a)**, Gabriel, 14/12/2026: todo dia, 3 leituras. O desvio do briefing ("a cada 3
  dias") fica aceito e registrado; o ADR-0001 não muda nesta change.

**Q3. Onde mora a chave pública no GitHub (só com a Q1 (a)).**

- (a) Segredo num ambiente novo, só dela, com a regra só `main` · custo: o Gabriel cria o ambiente
  e cola a chave (passo manual, no README). Segue "um ambiente por segredo"; mascarada no log.
- (b) Variável de repositório, como a URL · custo: nenhum passo de ambiente. A documentação diz que
  a `anon` não é segredo, mas pede RLS e concessões de menor privilégio, e o LB-04 está aberto até
  a R4; a chave hoje não está publicada em lugar nenhum (pelos imports; não conferido no pacote
  compilado); variável não é mascarada no log.
- **Decidido: (a)**, Gabriel, 14/12/2026: a chave pública num ambiente novo,
  `chave-publica-da-main`, só ela, com a regra só `main`. O Gabriel cria o ambiente no passo 3 do
  Plano de implantação, antes do merge.

**Q4. A resposta simulada do "projeto pausado" (item 2, RP-12).** Não se pausa a produção para ver.

- (a) O Gabriel cola as linhas literais do passo "Tipos do banco conferem com o esquema" da execução
  `47963025309` (agente não lê o log: o `gh` é recusado), e a simulação usa esse texto · custo: um
  copiar e colar antes do apply.
- (b) Só a frase do briefing, "Project must be active and healthy" · custo: o reconhecimento pode
  não casar com a mensagem inteira.
- **Decidido: (a)**, Gabriel, 14/12/2026. O líder técnico registra as linhas, mascaradas, no
  `relatorio.md`, antes da tarefa 2.1.

**Q5. Por onde a rotina avisa, e a quem.** Lacuna: o briefing pede o aviso, sem dizer o canal.

- (a) O aviso de falha do próprio GitHub, à conta de quem alterou o agendamento por último (o
  Gabriel, que faz o commit), conforme as preferências de notificação dela · custo: nenhuma
  permissão a mais; depende de uma conta pessoal, e na troca de diretoria quem assume desativa e
  reativa o fluxo na aba Actions, ou faz um commit que muda a linha `cron`, para passar a receber
  (README; confirmado contra a documentação do GitHub na Q8 (a), 15/12/2026); o aviso chegando não
  é visto nesta change (variante no D7).
- (b) Além disso, o fluxo abre uma issue quando falha · custo: permissão de escrever issues, contra
  "O CI roda com as permissões mínimas" (outra emenda, AS-09).
- **Decidido: (a)**, Gabriel, 14/12/2026: o aviso de falha do próprio GitHub, sem issue.
  Descartado: e-mail por serviço externo (segredo novo e um terceiro).

**Q6. O plano (§7) não cita esta change.** A R1 não a lista, e a linha `banco-sempre-acordado` da
R2 promete a rotina inteira.

- (a) A R1 ganha a linha desta change, antes da `lancamento-r1`, e a linha da R2 passa a dizer o
  que sobra · custo: o plano no diff, que já vai pelo checklist inteiro.
- (b) Só o README e o `SEGURANCA.md` · custo: o plano contradiz o que existe.
- **Decidido: (a)**, Gabriel, 14/12/2026: a linha da change na R1 do plano, §7, e a
  `banco-sempre-acordado` da R2 dizendo o que sobra.

## Capacidades

### Novas

Nenhuma. A lista do gatilho da §5 do `SEGURANCA.md` nomeia `camada-de-dados` e `fundacao-e-ci`; uma
spec de outro nome escaparia da conferência inteira em changes futuras.

### Modificadas

- `camada-de-dados`, 5 requisitos acrescentados: a causa de a conferência dos tipos não conferir; a
  divergência medida pelo conteúdo; e três da rotina (o agendamento, a leitura sem dado pessoal e
  sem escrita, e os três resultados com o aviso). A rotina fica aqui porque existe por causa do
  banco e muda com a `banco-sempre-acordado` da R2; o que nela é de CI já está na `fundacao-e-ci`.
- `fundacao-e-ci`, 2 requisitos modificados, com as duas emendas descritas em "O que muda".

## Impacto

- **Código de produto:** só o arquivo de tipos gerado (+14, −1). Nenhuma tela, CSS nem tabela:
  RP-02 a RP-09, RP-11 e RP-14 não se aplicam.
- **Scripts, CI e testes:** a conferência dos tipos e a rotina, cada uma com um módulo de funções e
  um arquivo de teste em `tests/barreiras/`, e um arquivo de fluxo novo. Nenhuma dependência nem
  ação nova (RP-01: seguem 23 diretas); cada verificação nova vista falhando, com contador (RP-12).
- **Segredo e documentos:** a chave pública só chega pelo ambiente novo, criado pelo Gabriel; em
  arquivo, a busca de segredo a acusaria (RP-10). Mudam o README, o `SEGURANCA.md` e o plano.
- **Guardião:** checklist inteiro, pelo passo 1 da conferência proporcional (`.github/`, `scripts/`,
  `src/lib/supabase/`, o `SEGURANCA.md`, o plano, as duas specs delta e `NEXT_PUBLIC_` no diff).
