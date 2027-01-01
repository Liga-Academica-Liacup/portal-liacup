# Design · aviso-semanal-de-dependencias

## Contexto

Já existe um fluxo agendado, o `Banco acordado`, com três resultados e um teste que lê o arquivo do fluxo. Este segue o mesmo desenho, com duas diferenças: não recebe nada de fora,
e roda uma vez por semana.

**Medido pelo líder técnico em 01/01/2027,** com npm 10.9.7 e Node 22:

| Caso | Código do npm | O relatório |
| --- | --- | --- |
| Só `package.json` e `package-lock.json`, sem `node_modules` | 0 | `auditReportVersion: 2`, 834 pacotes, 0 avisos. Nada se instala |
| Pacotes velhos, com aviso | 1 | Cada pacote com `severity`, `via`, `nodes` e `fixAvailable` |
| Serviço do npm fora | **também 1** | `message` e `error`, sem `auditReportVersion` |

O código do npm não separa os dois vermelhos. Quem decide é o relatório.

## D1. O fluxo

`.github/workflows/aviso-de-dependencias.yml`, com o nome "Aviso de dependencias".

- **Gatilhos:** a agenda `37 10 * * 1` e o botão manual, sem campo. Nada mais.
- **Um job:** `if: github.ref == 'refs/heads/main'`, `timeout-minutes: 5`, e `permissions: contents: read` no topo. Sem `environment`, sem `env` e sem segredo.
- **Três passos:** baixar o código com `persist-credentials: false`; preparar o Node do `.nvmrc` com `package-manager-cache: false`; e
  `node scripts/avisar-dependencias.mjs`. As duas ações são as do CI, com o mesmo commit. Nenhum `npm ci`.

**O teste que lê o fluxo** segue o do `banco-acordado.test.mjs` (linha 1038): a única linha `run:`, os dois gatilhos, a agenda semanal com
minuto diferente de 0, a condição da `main`, a permissão, as ações iguais às do `ci.yml`, e nenhum `secrets.`, `vars.`, `env:` ou `environment:`.

## D2. O comando

`scripts/avisar-dependencias.mjs` fala com o mundo; `scripts/avisar-dependencias/funcoes.mjs` só decide, e é o que o teste usa. Só módulos nativos do Node.

- **O que roda:** `npm audit --json --package-lock-only`, com o endereço do registro oficial fixo no comando.
- **Ambiente por lista:** o processo filho recebe só os nomes de sistema de que precisa, como em `scripts/cli-do-supabase/funcoes.mjs`. Sem `shell`.
  Como achar o npm no Windows sem shell se resolve na tarefa 2, e não muda o comportamento.
- **Tempo:** no máximo 60 s por tentativa. **Uma repetição só,** e só quando não deu para conferir. As duas cabem nos 5 minutos do job.
- **Com e sem `--package-lock-only`,** o relatório medido em 01/01/2027 é igual, byte a byte.

## D3. Os três resultados

- **`COM AVISO`:** pelo menos um pacote com gravidade `high` ou `critical`. É a régua do checklist (`--audit-level=high`).
- **`SEM AVISO`:** nenhum desses. Os de gravidade menor saem contados, e não mudam a cor.
- **`NAO CONFERIDO`,** em qualquer um destes casos:
  - o npm não responde, não começa ou estoura o tempo, nas duas tentativas;
  - o JSON não se lê, ou `auditReportVersion` não é 2;
  - zero pacotes contados;
  - uma gravidade que o comando não conhece;
  - o `package-lock.json` falta ou não se lê;
  - falta a prova de que a consulta principal respondeu (Q2 (a), gestor, 01/01/2027);
  - um erro não previsto.

O código do npm não entra na decisão. Na dúvida, `NAO CONFERIDO`.

**O que a implementação acrescentou** (`dev-dados`, 01/01/2027):

- o npm roda numa pasta temporária, só com cópia do `package.json` e do `package-lock.json`, e os arquivos de configuração da pessoa e da máquina são trocados por dois que não existem. Um `offline=true` num `.npmrc`
  faria o npm não perguntar nada e terminar sem aviso. O arquivo embutido na instalação do npm continua valendo (G-1 do guardião, informativa), e é limite escrito na §3 do `SEGURANCA.md`. E `--prefix` é a pasta temporária: sem ele, o npm sobe pelas pastas acima e, com um projeto de `workspaces` lá, conferiria o projeto de lá;
- **a prova da consulta (Q2 (a)):** no npm 10, a consulta principal que falha vira uma segunda, antiga, só com os pacotes diretos, e o relatório não conta. Por isso o comando pede `--loglevel=http` e exige, na saída de erro do npm, a linha inteira com `POST`, o código 200 e o endereço da consulta principal no registro oficial. Todo pedido de consulta tem de ser esse: com a principal ilegível, o npm 10 escreve a linha dela e faz a antiga em seguida. Essa saída é lida e nunca impressa;
- se as contas do relatório não batem com os avisos listados, o resultado é `NAO CONFERIDO`;
- a gravidade `info` do npm sai contada entre as menores, como "informativa".

## D4. A saída

**A primeira e a última linha dizem o resultado,** porque o e-mail do GitHub é igual para os dois vermelhos. Entre elas, uma linha por pacote:

| O que | De onde | Cuidado |
| --- | --- | --- |
| Nome | `name` | Só se couber no formato de nome de pacote. Senão, "nome fora do formato" |
| Gravidade | `severity` | Em português: baixa, moderada, alta, crítica |
| Onde chega | `dev` ou `devOptional` de cada caminho de `nodes`, no `package-lock.json` | Um caminho sem marca já conta como "chega ao site". Com `devOptional`: "de desenvolvimento, ou opcional no site". Todos com `dev`: "só de desenvolvimento". Caminho que não está lá: "não deu para saber" |
| Correção | `fixAvailable` | Só "há versão corrigida, diz o npm" ou "ainda não há" |
| Endereço | `via[].url` | Só `https://github.com/advisories/GHSA-…`. Qualquer outro não sai |

**Título e mensagem do npm nunca saem.** Uma linha com `::` seria lida pelo GitHub como comando.

**"Chega ao site"** quer dizer que o pacote faz parte do que o site usa, e não que o navegador de quem visita o recebe. O README diz assim.

**Quando os caminhos divergem,** vale o que mais alcança: "chega ao site", depois "não deu para saber", depois "de desenvolvimento, ou opcional no site", e por último
"só de desenvolvimento" (ajuste do gestor no Portão 1, 01/01/2027, para o `devOptional`).

## D5. O teste dos textos do painel

**Hoje,** a expressão da linha 188 de `src/app/(painel)/textos-do-painel.test.ts` só pega frase que começa por maiúscula seguida de minúscula e vai até um `</`. Escapam:

- "O edital…", com uma letra e espaço, e a frase que começa com minúscula;
- a frase cortada por `{…}`, `<strong>` ou `<br />`, e a que tem `;` ou `=`;
- os atributos `aria-label`, `title`, `alt` e `placeholder`.

**Depois:** o teste lê cada tela com o `typescript`, que já é dependência, e cobra que nenhum texto do JSX, nenhum `{'frase'}` e nenhum desses quatro
atributos traga letra. As pastas lidas são as mesmas.

**Nenhum caso sai.** O de `src/features/processo-seletivo/conteudo-do-painel.test.ts` (linha 96), que cobria "A", "O" e "É", continua. Só o comentário dele muda, porque fica falso.

**O que ele continua sem ver:** a frase dentro de uma condição, de uma soma ou de uma variável do próprio componente, e a de outro atributo.

## D6. As sugestões de uma linha

| Onde | O que entra |
| --- | --- |
| `docs/PADROES-DE-CODIGO.md` | A citação do `src/lib/supabase/linha-unica.ts`, para tabela de uma linha só |
| `docs/SEGURANCA.md`, §3, linha 633 | Com o serviço de contas fora, a guarda também encerra a sessão |
| `docs/DADOS-PESSOAIS.md`, §5, linha 247 | Uma cópia que a liga exporte do formulário do Google também guarda dado pessoal, e é dela |
| `src/app/(site)/(publicas)/inscricoes-nas-paginas.test.tsx`, linha 46 | "carrega de novo os módulos do projeto", no lugar de "carrega tudo de novo" |

## D7. As skills do OpenSpec, em uma tela (Q1)

O pacote está em `C:\Projetos\liacup-ponte\copiar\skills-openspec-2.4.2\`, gerado pelo líder técnico com `openspec update --force` da 2.4.2, numa cópia isolada.

| | O que é |
| --- | --- |
| **Entra** | Uma skill nova, `openspec`, de uso geral, com 3 arquivos de referência; e 2 de referência na `openspec-explore`, que encolhe |
| **Muda nas outras cinco** | As "ações de ciclo", que só valem se alguém as puser no `openspec/config.yaml`, e o nosso não tem; o destino do archive conferido antes de gravar as specs; e seguir sozinho o conserto que o comando sugere, quando ele marca o erro assim |
| **Sai** | Nada que se use. A ferramenta liberada continua a mesma, `Bash(openspec:*)`, nas sete |
| **Bate com os portões** | A skill `openspec` ensina a editar o `openspec/config.yaml`, onde estão os dez princípios, e a rodar `openspec config profile` e `openspec update`, que regravam skills. Aqui os dois passam pelo portão. Ela também pode ser chamada sozinha numa conversa que fale em OpenSpec |
| **Bate com a barreira do Git** | Nada. Nenhuma skill manda escrever no Git |
| **Fora do pacote** | A pasta `.agents/skills`, que o `update` também cria. Aqui o Git a ignora, e o risco está aceito (`SEGURANCA.md` §6) |

**As de hoje servem:** são da 2.1.0, e as cinco changes deste grupo foram propostas, validadas e arquivadas com elas na 2.4.2.
O npm já tem a 2.5.0: atualizar agora não deixaria o projeto na versão mais nova.

## D8. As frases em vigor que a change torna falsas ou incompletas

Busca em `openspec/specs/`, `docs/`, `README.md` e comentários de `scripts/`, `src/` e `tests/`, em 01/01/2027. Os números de linha são do `d63d079`.

| Onde | O que diz hoje | O que acontece | Tarefa |
| --- | --- | --- | --- |
| `openspec/specs/fundacao-e-ci/spec.md:182` | "Todo fluxo do CI, o das verificações e o agendado" | Passam a ser dois agendados. Delta MODIFIED | 8, no archive |
| `openspec/specs/fundacao-e-ci/spec.md:196` a `:200` | O cenário do "fluxo agendado", um só | Vale para cada um. No mesmo delta | 8, no archive |
| `README.md:369` | "Há um segundo fluxo, fora do CI" | Passam a ser dois fora do CI | 5 |
| `README.md:403` e `:404` | Só o `Banco acordado` não roda em alteração proposta | Faltaria o novo | 5 |
| `README.md:497` a `:499` | A troca das skills "vem numa change própria, depois do segundo grupo" | A change é esta. Com a (b), entram a data, a decisão e quando se revê | 5 |
| `README.md:912` a `:918` | A tabela "Quem recebe cada aviso" | Faltariam o vermelho e a parada dos 60 dias do fluxo novo. "A rotina do GitHub" passa a dizer qual | 5 |
| `README.md:920` | Na R5, os avisos que têm de chegar à liga | Falta o novo | 5 |
| `docs/SEGURANCA.md:3` | A versão 3.36 | Versão nova | 5 |
| `docs/SEGURANCA.md`, §3, R3 | A `:177` conta a entrada do "segundo fluxo", na R1, e continua verdade | Entra a linha do terceiro, na R3, com os limites | 5 |
| `docs/SEGURANCA.md:1006` | O `npm audit` da lista fechada | Continua verdade. Ganha que também roda por semana, sem dispensar o da change | 5 |
| `docs/SEGURANCA.md:1008` | As skills são da 2.1.0 | Continua verdade na (b). Ganha a data da decisão | 5 |
| `docs/SEGURANCA.md:1237` em diante | O inventário dos processos filhos | Faltariam o comando novo e o teste dele | 5 |
| `docs/SEGURANCA.md:1671` | O `npm audit` manda a árvore de pacotes ao registro | Continua verdade. Ganha que o fluxo também manda, com o registro fixo | 5 |
| `docs/PLANO-DE-DESENVOLVIMENTO.md:159`, `:209` e `:211` | A change, a troca das skills e o fluxo, como futuro | Passam a dizer o que foi feito e decidido | 5 |
| `docs/PLANO-DE-DESENVOLVIMENTO.md:160` | A lista da `aceite-da-r3` | Ganha o formulário das inscrições que perde o que foi digitado | 1 |
| `docs/PLANO-DE-DESENVOLVIMENTO.md:199` | O passo de depois do merge | Ganha o botão manual e a leitura | 1 |
| `docs/PLANO-DE-DESENVOLVIMENTO.md:225` | A passagem de bastão da R5 | Ganha o aviso novo e os dois limites | 5 |
| `src/app/(painel)/textos-do-painel.test.ts:7` a `:9` e `:187` | O que o teste não vê: atributo, expressão e frase fora de duas marcas | Fica falso. Passa a dizer o D5 | 4 |
| `src/features/processo-seletivo/conteudo-do-painel.test.ts:95` | A regra do painel "só vê a frase que começa por palavra de duas letras ou mais" | Fica falso | 4 |

**Lidas, e continuam verdade:** `fundacao-e-ci` `:56` (fala só da rotina do banco); `camada-de-dados` `:224` a `:317`, `:723` e `:735` (idem);
`SEGURANCA.md:1555`, os três ambientes, porque o fluxo novo não usa nenhum; `scripts/manter-banco-acordado.mjs:10` e `:16` e
`tests/barreiras/banco-acordado.test.mjs:78` e `:1038`, que falam do fluxo agendado do próprio banco; e o cabeçalho do `banco-acordado.yml`, que não pode mudar.
A tarefa 5 repete a busca antes de chamar o `revisor`.

## D9. A pasta do Gabriel

`C:\Projetos\liacup-ponte\para-o-gabriel\`, fora do repositório. Três partes:

1. **No máximo 12 imagens,** do código final, com nome em português que diga a tela, e com o celular e o computador lado a lado:
   eventos, publicar e tirar do ar, edital, inscrições no painel, e as duas páginas do site com as inscrições abertas, ao lado do protótipo.
   Só dado inventado, e o navegador em `pt-BR`.
2. **Um `.md` com os textos provisórios** do D9 das quatro changes de tela (`painel-de-eventos`, `publicar-eventos`, `edital-como-arquivo` e
   `estado-das-inscricoes`), por tela, sem repetir os iguais.
3. **O roteiro das quatro migrações,** da `0024` à `0027`, em bash: cada passo com o resultado esperado e o que fazer se vier outro. Sem nenhum valor de chave.

O Gabriel abre uma pasta só. As outras imagens ficam nas pastas de cada change.

## D10. Quem escreve o quê

- **`dev-dados`, por exceção declarada:** `scripts/avisar-dependencias.mjs`, `scripts/avisar-dependencias/`, o fluxo em `.github/workflows/` e o teste em `tests/barreiras/`.
- **`dev-frontend`:** os três arquivos de teste de `src/` do D5 e do D6.
- **`qa-acessibilidade`:** as imagens do D9, sem mudar arquivo do repositório.
- **Líder técnico:** `docs/`, README, `relatorio.md` e o resto da pasta do Gabriel.
- **`guardiao-visual` não entra:** nenhuma tela muda.

## Riscos e limites declarados

- **Falha ainda não publicada não aparece,** nem a de pacote fora do `package-lock.json`. As ações do GitHub, o Node e a instalação global do OpenSpec ficam de fora.
- **60 dias sem atividade desligam a agenda,** e nada fica vermelho. O README manda conferir depois de um semestre parado.
- **O e-mail vai a quem mexeu no fluxo por último,** até uma conta da liga alterá-lo.
- **Dois vermelhos com o mesmo e-mail.** A pessoa precisa abrir a execução e ler a primeira ou a última linha.
- **Serviço do npm fora numa segunda-feira** deixa um vermelho que não é falha de segurança. O README manda rodar de novo pelo botão.
- **O fluxo de verdade só se vê depois do merge:** a agenda e o botão só existem na `main`.
