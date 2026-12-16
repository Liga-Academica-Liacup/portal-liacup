# Design · banco-acordado-e-tipos

Segue as decisões do Gabriel no Portão 1, 14/12/2026: Q1 (a), Q2 (a), Q3 (a), Q4 (a), Q5 (a) e Q6
(a). As opções não escolhidas ficam em cada Q da proposta, como registro. Os fatos de plataforma
são do líder técnico, conferidos na documentação oficial em 14/12/2026; o que não foi conferido
está marcado assim.

## Contexto

Motivação e escopo em `proposal.md`. O estado que molda o desenho:

- **A conferência dos tipos** (`scripts/verificar-tipos-do-banco.mjs`) tem três saídas (NAO
  VERIFICADO, DIVERGENTE, VERIFICADO). Quando a regeração falha, imprime até 4 linhas da ferramenta
  e sempre conclui "Falta autenticacao". Compara pela posição da linha. Não tem teste nenhum; os
  testes de script ficam em `tests/barreiras/` e rodam no `npm test`.
- **`npm run banco:tipos` regera do projeto ligado na máquina**, e a conferência lê o projeto da
  `NEXT_PUBLIC_SUPABASE_URL`. Lido em 14/12/2026: o projeto ligado (`supabase/.temp/project-ref`) é
  o de produção, `yrmingntgzsojwnqfhmn`, o mesmo da URL do CI.
- **A §5 do `SEGURANCA.md` cita esse script por linha:** `:56`, a leitura da variável por nome
  fixo, e `:88`, o processo filho com `shell: true`, o único com segredo no ambiente.
- **O CI:** `ci.yml` com 4 jobs, `permissions: contents: read`, checkout sem guardar credencial e
  ações presas por sha; `npm run verificar:acoes` lê todo arquivo de `.github/workflows/`. Dois
  ambientes, cada um com um segredo e a regra só `main`. A URL do projeto já é variável de
  repositório. O Node é o 22 (`.nvmrc`), que já traz `fetch`.
- **O banco:** 13 tabelas. As 11 de conteúdo têm `select` concedido ao anônimo, com a política
  "publicado e não arquivado". A `faq` tem pergunta, resposta e também `autor_id`, o identificador
  da conta que escreveu (LB-30): por isso a leitura pede só a coluna `id`. `mensagens`, `docentes`
  e `ligantes` têm dado pessoal ou nome de pessoa.
- **A chave pública** (`NEXT_PUBLIC_SUPABASE_ANON_KEY`, formato antigo em JWT) não pode ser escrita
  em arquivo do repositório: a busca de segredo antes do envio acusa esse formato.
- **O README**, em "Quando o site fica esquisito num domingo", diz que a rotina que evita a pausa
  "é da F25", do plano antigo.

## Metas / Fora do desenho

**Metas:** os tipos iguais ao que o banco gera hoje, com a prova de que só o gerador mudou; uma
conferência que diz a causa certa e mede a diferença certa, vista falhando; uma rotina que lê sem
trazer dado pessoal, nunca fica verde sem ter lido e não põe nenhum segredo novo ao alcance de
código de dependência.

**Fora do desenho:** qualquer arquivo de `src/` além dos tipos gerados; `package.json`,
`package-lock.json` e o `ci.yml`; rota, `vercel.json` e o interruptor; a CLI do Supabase.

## Decisões

### D1. Escopo dos agentes

| Quem | Escreve | Exceção aprovada no Portão 1, 14/12/2026 |
| --- | --- | --- |
| `dev-frontend` | — | `scripts/verificar-tipos-do-banco.mjs` e o módulo de funções ao lado; os dois arquivos da rotina em `scripts/`; o arquivo de fluxo novo em `.github/workflows/`; `src/lib/supabase/tipos.ts`, só pelo `npm run banco:tipos` |
| `qa-acessibilidade` | `tests/barreiras/` | a alteração temporária de `src/lib/supabase/tipos.ts` na demonstração da divergência, restaurada e conferida por `sha256sum -c` |
| Líder técnico | o `relatorio.md`, o `README.md`, o `docs/SEGURANCA.md` e o `docs/PLANO-DE-DESENVOLVIMENTO.md` | — |
| Gabriel | o ambiente e o segredo no GitHub, o texto da Q4 (a), o acionamento manual | — |

Nos três precedentes de CI lidos (`ajustar-ci-ao-novo-fluxo`, `completar-ci-do-novo-fluxo` e
`homologacao-r1`), o README e os `docs/` foram do líder técnico, e aqui também são: as tarefas 2.3 e
3.3 são dele. A primeira versão deste quadro os dava ao `dev-frontend`, por uma instrução errada do
líder técnico ao especificador; o líder técnico corrigiu o dono antes do Portão 1, sem mudar o
conteúdo das tarefas.

### D2. Os tipos regerados

- **Antes de regerar:** o conteúdo de `supabase/.temp/project-ref` é igual ao identificador da
  `NEXT_PUBLIC_SUPABASE_URL`. Se não for, o `dev-frontend` para: o comando regeraria de outro
  projeto.
- **O comando:** `npm run banco:tipos`. Nenhuma edição à mão, nem para acertar fim de linha.
- **A prova,** com as três leituras no relatório:
  - `git diff --numstat main -- src/lib/supabase/tipos.ts`: `14` acrescentadas e `1` retirada;
  - as 15 linhas do `git diff -U0`, agrupadas pelo conteúdo: 13 `ComputedFields: never`, 1
    `PostgrestVersion` nova e 1 `PostgrestVersion: "14.15"` retirada;
  - `npm run banco:tipos:check` com VERIFICADO e `npm run verificar:tipos` com código 0.
- **A versão do dia.** Em 14/12 a `PostgrestVersion` nova era `14.18`. Se no dia do apply for
  outra, a hipótese continua valendo: é a mesma linha, e o relatório diz o número.
- **Regra de parada.** Qualquer outra linha, ou outra contagem, faz parar antes da tarefa 2.1. O
  arquivo regerado fica na árvore de trabalho, sem entrar em entrega, e o líder técnico traz as
  linhas literais ao Gabriel como Qn.

### D3. A conferência dos tipos: a causa

- **Funções puras num módulo ao lado do script,** como `scripts/conferir-ambiente-local/funcoes.mjs`:
  mascarar, classificar a causa e comparar por conteúdo. O teste as exercita com respostas
  simuladas, sem rede e sem a CLI.
- **A causa se reconhece pela mensagem da ferramenta,** nesta ordem:

  | Causa | Reconhecida por | O que a saída manda fazer |
  | --- | --- | --- |
  | projeto pausado | o texto da Q4 (a); pelo briefing, traz "Project must be active and healthy" | retomar o projeto no painel (README, "Quando o site fica esquisito num domingo") |
  | acesso recusado ou ausente | a mensagem real da ferramenta com token recusado, capturada na tarefa 2.1 | `npx supabase login` na máquina; o segredo do ambiente `segredos-da-main`, no CI |
  | falha de rede | a mensagem real, capturada na tarefa 2.1 | conferir a conexão e rodar de novo |
  | não reconhecida | nenhuma das anteriores | ler a mensagem da ferramenta, logo acima |

- **A mensagem da ferramenta vai sempre,** mascarada, sem as linhas do `npm`, em até 12 linhas
  (hoje 4, o que pode ter cortado a causa). A frase de autenticação só aparece na causa de acesso.
- **O que não muda:** as três saídas, `linhas comparadas: 0` no não verificado, os códigos de saída
  (0 no verificado, 1 nos outros dois), a leitura da URL e a chamada da CLI.
- **De onde vêm os textos.** O do projeto pausado, da Q4 (a). Os outros dois, o `dev-frontend`
  captura na máquina, na tarefa 2.1, antes de escrever o reconhecimento, e registra mascarados no
  relatório; o `qa-acessibilidade` os usa nos casos simulados e repete a falha de verdade na 2.2,
  já com o script novo.
- **RP-12, por resposta simulada:** um caso por causa, mais o mascaramento. **De verdade, na
  máquina, sem tocar na produção:**
  - acesso recusado: a conferência com um token falso no ambiente, só naquele comando. O valor é
    montado na linha de comando, por concatenação, e não entra em arquivo. Não conferido: se a
    variável de ambiente vence o login local da CLI;
  - falha de rede: sugestão, não conferida, de apontar o proxy do comando para uma porta fechada.

  O que não puder ser visto de verdade fica declarado "só com resposta simulada", com essas
  palavras.

### D4. A conferência dos tipos: a comparação por conteúdo

- **Diferença de linhas própria,** pela maior subsequência comum. São cerca de 700 linhas, o que
  cabe numa tabela em memória. Sem dependência nova (RP-01, princípio 1).
- **A saída do divergente** diz `linhas comparadas` (o maior dos dois lados, como hoje), quantas
  linhas só o banco tem e quantas só o versionado tem, e mostra as 5 primeiras de cada lado, com o
  número da linha no seu lado, cortadas em 90 caracteres.
- **O texto final** deixa de afirmar que o esquema mudou: diz que o esquema mudou, ou que a
  plataforma mudou o que gera, ou que alguém editou à mão, e manda rodar `npm run banco:tipos`,
  conferir o diff e versionar.
- **Teto:** o `dev-frontend` fixa um número máximo de linhas por lado. Acima dele, a saída é não
  verificado, nunca verificado.
- **RP-12:** os casos simulados da tarefa 2.2 (uma linha no meio de 700; o caso medido em 14/12;
  uma linha de coluna; só o fim de linha; vazio) e, de verdade, uma linha plantada no arquivo de
  tipos, que dá divergente com 1 linha só no versionado e volta a verificado.

### D5. A rotina: o script

- **Um script sem dependência,** com o `fetch` do Node 22, e as funções puras num módulo ao lado.
  Roda com o `node` direto, na máquina e no CI, sem `npm run`.
- **De onde vêm o endereço e a chave:** do ambiente do processo, pelos dois nomes fixos; na
  máquina, na falta deles, da linha de cada um no `.env`, sem carregar o resto do arquivo. É a
  mesma leitura do script dos tipos, e herda o limite do LB-21; aqui um valor mal lido dá chave
  recusada, vermelho, e não verde falso.
- **O endereço é conferido antes de qualquer pedido:** só `https://<identificador>.supabase.co`.
  Fora disso, não executada. Os pedidos não seguem redirecionamento, para a chave não ir a outro
  endereço.
- **Cada leitura:** um `GET` na tabela `faq`, pedindo só a coluna `id`, com limite de 1 linha e
  tempo limite de 20 segundos. São 3 por execução, uma depois da outra.
- **Sucesso** é resposta 200 com uma lista de 0 ou 1 item. A execução só é verde com as 3 leituras
  em sucesso. Ficar verde com uma só foi descartado: esconderia a falha parcial.
- **A saída:** por leitura, o código da resposta e a contagem de linhas; no fim, `leituras: 3 · com
  sucesso: n`. Nunca o corpo da resposta, nem na falha, e nunca a chave; toda mensagem de erro
  passa pelo mascaramento.
- **Três resultados, três códigos de saída:** executada (0), falhou (1) e não executada (2).
- **As causas do falhou:** chave recusada (401 ou 403), falha de rede, tempo esgotado e resposta
  inesperada, com o código. **Não conferido:** o que o endereço do banco responde com o projeto
  pausado. Por isso a rotina não promete nomear essa causa: ela cai em resposta inesperada ou em
  falha de rede, vermelha, e a mensagem de toda falha lembra que o projeto pode estar pausado e
  aponta o README. Se o `dev-frontend` achar a resposta na documentação oficial, no apply, a causa
  ganha nome, com a fonte no relatório.
- **RP-12:** as funções recebem a função de leitura por parâmetro, e o teste passa uma falsa para
  cada falha. A chave falsa dos testes é montada por concatenação.

### D6. O fluxo agendado (Q1 (a), Q2 (a), Q3 (a))

- **Um arquivo de fluxo novo,** separado do `ci.yml`, que não muda. Gatilhos: a agenda, todo dia,
  num minuto fora do começo da hora, e a execução manual, sem campo de entrada. Nenhum gatilho de
  alteração proposta nem de push.
- **Permissões:** só ler o conteúdo, declarado no topo. Nenhum job amplia.
- **Um job,** com tempo limite curto, no ambiente novo, que guarda só a chave pública e tem a regra
  só `main`. Passos, na ordem: baixar o código sem guardar a credencial; preparar o Node pela
  versão fixada, sem cache; rodar o script, com a chave e a URL só nesse passo. Nenhuma instalação
  de dependência.
- **As duas ações** são as mesmas do `ci.yml`, com o mesmo sha e o mesmo comentário de versão.
  Nenhuma ação nova.
- **A condição de ramo** no job (`main`) evita que a execução manual a partir de outra branch
  chegue a pedir o ambiente. A proteção que vale é a regra do ambiente: uma branch pode tirar a
  condição do arquivo, e não a regra.
- **Sem o ambiente ou sem o segredo,** a chave chega vazia e a rotina termina não executada,
  vermelha.
- **Não conferido:** que o job agendado passa na regra "só `main`" do ambiente. É inferência de
  duas páginas da documentação (a regra compara com a ref da execução; na agenda, a ref é a branch
  padrão). Confirma-se na primeira execução agendada.

### D7. O aviso (Q5 (a))

- O aviso é o do próprio GitHub: a execução vermelha na aba Actions e a notificação de falha à
  conta de quem criou o fluxo; se alguém mudou a agenda depois, de quem a mudou por último; e, se
  alguém desativou e reativou o fluxo, de quem o reativou (página oficial _Notifications for
  workflow runs_), conforme as preferências de notificação dessa conta.
- O README ganha o passo de conferir essa preferência e o da troca de diretoria: quem assume
  desativa e reativa o fluxo na aba Actions (caminho principal, sem commit) ou faz um commit que
  muda a linha `cron` do fluxo, para passar a receber. **Corrigido de novo, 15/12/2026 (Q8 (a) do
  Gabriel):** no apply, em 14/12, o líder técnico tinha tirado daqui o reativar, por uma leitura
  errada da documentação; a página oficial diz que, desativado e reativado, o aviso vai a quem
  reativou. A primeira versão estava certa.
- **Não visto nesta change:** o aviso chegando. **Variante, não adotada** (o Gabriel decidiu a Q5
  (a) sem pedi-la): depois do merge, acionar o fluxo uma vez **antes** de pôr o segredo no ambiente. Dá não
  executada, vermelha, na própria plataforma, mostra se o aviso chega para a execução manual, e a
  segunda execução, já com o segredo, volta ao verde. Custa uma execução vermelha da rotina na
  `main` e um passo a mais do Gabriel.

### D8. Os documentos

- **README:**
  - "O banco de dados": o que a conferência diz em cada causa, e o passo manual quando o `Tipos do
    banco` fica vermelho por mudança do gerador (rodar `npm run banco:tipos`, conferir que nenhuma
    linha é de coluna nem de tabela, abrir a alteração proposta);
  - passo 5 da "Configuração inicial": três ambientes, um segredo em cada; o quadro do CI e o item
    "Fork" passam a citar o fluxo agendado e o ambiente novo;
  - "Quando o site fica esquisito num domingo": sai a frase da F25 e entra o que existe: a rotina
    diária, onde vê-la, o que o vermelho quer dizer, como retomar o projeto, como acioná-la à mão,
    o limite dos 60 dias e como reativar o fluxo, e a preferência de notificação (D7). Diz também
    que a visita ao painel conta como atividade, pela documentação, e que não foi medido que a
    leitura evita a pausa.
- **`SEGURANCA.md`:** na §3 da R1, a linha "Desde a `banco-acordado-e-tipos`" (o fluxo agendado, o
  terceiro ambiente, a leitura pela chave pública a partir do CI, nenhuma superfície nova no site);
  na §5, o inventário de leitura de ambiente com as linhas novas do script dos tipos, a rotina
  entre as leituras por nome fixo e os testes novos que rodem processo, e o terceiro ambiente em
  "Um ambiente por segredo"; o cabeçalho de versão. A §4, a §6 e a §7 não mudam.
- **Plano, §7 (Q6 (a)):** a linha desta change na R1, antes da `lancamento-r1`, e a linha
  `banco-sempre-acordado` da R2 dizendo o que sobra: o aviso de indisponibilidade na tela e a forma
  definitiva da rotina. O texto exato é sugestão; o plano é do gestor.

### D9. O que só se vê depois do merge

Como na Q9 (a) da `completar-ci-do-novo-fluxo`, o registro entra na primeira tarefa da change que
vier logo depois desta, seja qual for (a próxima provável é a `ajustes-da-homologacao`, e não a
`lancamento-r1`; ajuste 1 do Portão 1, 14/12/2026): o CI da `main` verde nos quatro jobs, o fluxo
acionado pelo botão, a primeira execução agendada e a confirmação dos três ambientes. Vermelho em
qualquer um é correção imediata, antes de qualquer outra change.

### D10. A revisão e o guardião

Checklist inteiro, pelo passo 1 da conferência proporcional: `.github/`, `scripts/`,
`src/lib/supabase/`, o `SEGURANCA.md`, o plano, as duas specs delta e `process.env` e
`NEXT_PUBLIC_` novos no diff. Depois de toda correção, o `revisor` e o `guardiao-appsec` rodam de
novo, cada um numa invocação nova. Nenhum arquivo do AS-17 nem da conferência do ambiente muda: a
change não tem `ambiente-decidido.txt`.

## Riscos / Compensações

- [Não foi medido que a leitura pela chave pública evita a pausa; a documentação não diz se ela
  conta] → só o tempo mostra. Se o projeto pausar mesmo assim, a rotina fica vermelha em até um dia
  e o README diz como retomar.
- [O projeto pausa de novo antes do merge: a retomada foi em 10/12 e o prazo é de 7 dias] → a
  documentação lista a visita ao painel como atividade; o Gabriel abre o painel do projeto até o
  merge (Plano de implantação, passo 2).
- [O gerador muda de novo entre o apply e o merge] → o `Tipos do banco` fica vermelho no push do
  merge, a comparação nova mostra as linhas, e regerar é correção imediata.
- [60 dias sem atividade no repositório desativam o fluxo agendado] → o README diz como reativar; a
  `banco-sempre-acordado` da R2 revê a forma.
- [O aviso não chega, por preferência da conta] → o vermelho fica na aba Actions; o README manda
  conferir a preferência (D7).
- [A inferência da regra do ambiente com a agenda é falsa] → a primeira execução agendada fica
  vermelha, e o líder técnico leva ao Gabriel, com a Q3 (b) como saída.
- [A mensagem de "projeto pausado" da ferramenta muda] → a causa cai em "não reconhecida", com a
  mensagem literal: rótulo pior, nunca rótulo errado.
- [Uma falha passageira de rede deixa a rotina vermelha sem pausa nenhuma] → aviso falso ocasional.
  Não entra repetição que esconda falha; se virar rotina, trata-se a causa.
- [A chave `anon` é descontinuada no início de 2027] → a rotina passa a dar chave recusada,
  vermelha e visível; a troca vem com a migração das chaves, na R2.
- [A chave pública aparece num log] → o script nunca a imprime nem imprime o corpo; como segredo de
  ambiente, o GitHub a mascara; o endereço é conferido antes do pedido.

## Plano de implantação

1. Na branch: as tarefas 1.1 a 4.2.
2. **Até o merge, o Gabriel** abre o painel do projeto de produção no Supabase de vez em quando,
   para ele não pausar de novo antes de a rotina existir.
3. **Antes do merge, o Gabriel** cria no GitHub o ambiente novo, com a regra só `main` e sem
   revisor obrigatório, e põe nele um segredo só, a chave pública do projeto de produção, lida no
   painel do Supabase.
4. No PR: `Verificacoes` verde e os três jobs do push pulados. O fluxo novo não aparece.
5. Merge. O push roda os quatro jobs do CI, com o `Tipos do banco` verde.
6. **Depois do merge, o Gabriel** aciona o fluxo novo pelo botão de execução manual, na `main`,
   confere o verde e a linha `leituras: 3 · com sucesso: 3`, e confere a preferência de
   notificação.
7. No dia seguinte, a primeira execução agendada, verde.
8. **Volta atrás:** desativar o fluxo na aba Actions. O ambiente pode ficar: sem uso, não faz nada.

Os passos 3, 6 e 8 vão para o README (D8) e para a entrega do Portão 2. O passo 2 vale desde já:
vai na entrega do Portão 1, e o README só registra que a visita ao painel conta como atividade.

## Questões em aberto

- Q1 a Q6: decididas pelo Gabriel no Portão 1, 14/12/2026, (a) nas seis. Nenhuma em aberto.
- Os nomes são sugestão, e o horário da agenda também: `scripts/manter-banco-acordado.mjs` e
  `scripts/manter-banco-acordado/funcoes.mjs`; `scripts/verificar-tipos-do-banco/funcoes.mjs`;
  `.github/workflows/banco-acordado.yml`; o ambiente `chave-publica-da-main`; e os testes
  `tests/barreiras/tipos-do-banco.test.mjs` e `tests/barreiras/banco-acordado.test.mjs`. Podem
  mudar no apply sem mudar spec; os comandos das tarefas acompanham o nome escolhido.
