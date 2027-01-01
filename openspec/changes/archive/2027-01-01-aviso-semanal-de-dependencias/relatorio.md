# Relatório — aviso-semanal-de-dependencias

## especificador

- **Artefatos:** `proposal.md`, `design.md`, `tasks.md` e `specs/fundacao-e-ci/spec.md` · 3 requisitos (2 novos, 1 mudado) · 8 tarefas
- **Questões em aberto:** Q1, sobre as skills do OpenSpec. Recomendada a (b), ficar com as de hoje
- **Conferido:** nenhum requisito em vigor fala do teste das frases do painel, e por isso ele não pede delta
- **Incompleto:** a validação estrita do OpenSpec não rodou, porque este agente não tem terminal. As medidas do npm e das skills são do
  líder técnico, e não foram refeitas

## Portão 1 e registros do líder técnico · tarefa 1

**A questão, literal:**

**Q1. Trocar agora as skills do OpenSpec, da 2.1.0 para as da 2.4.2?** O pacote está pronto e comparado, fora do repositório (design, D7).

- (a) Atualizar agora: o `guardiao-appsec` audita o pacote, e o Gabriel o copia para `.claude/skills/`, sem segurar o PR · custo: a auditoria, um passo do Gabriel, e uma skill nova
  que ensina a mudar o `openspec/config.yaml`, onde estão os dez princípios, sem passar pelo portão.
- (b) Ficar com as de hoje, e rever na próxima troca de versão do OpenSpec · custo: a demonstração de que ninguém editou as skills à mão continua a pedir a 2.1.0, numa
  cópia fora do repositório.
- Recomendo (b), porque as de hoje funcionam com a 2.4.2, e o que entra traz mais atrito com os portões do que ganho.

**A aprovação do gestor (ponte, 01/01/2027, 13:00), literal:**

> **Portão 1: aprovado**
>
> Li a proposta, o design, as tarefas e a spec. Pode ir da 1 à 8, sem voltar aqui, e parar no Portão 2 local.
>
> **Q1 (b): ficamos com as skills de hoje.** Elas funcionam, e uma skill que ensina a mudar o `openspec/config.yaml` fora do portão é o que não queremos. Revê-se na próxima troca de versão do OpenSpec. Como o PLANO dizia que a decisão iria ao Gabriel, eu conto a ele numa linha que não atualizamos e por quê; se ele quiser o contrário, vira change própria. Deixe o pacote onde está, com uma linha num arquivo ao lado: "não copiar; decidido em 01/01/2027".
>
> **Um ajuste**
>
> **O pacote marcado `devOptional`** não deve sair como "só de desenvolvimento", porque a própria marca diz que ele pode ser também opcional do site. A saída diz "de desenvolvimento, ou opcional no site". Assim o limite do D4 deixa de existir, em vez de ficar declarado. Ajuste o design, a spec e o vermelho da tarefa 2.
>
> **Três cuidados, sem mudar o desenho**
>
> 1. **README, para quem recebe o e-mail:** a primeira frase diz que o site continua no ar e que nada precisa ser feito no mesmo dia. Depois, como abrir a execução e ler a primeira linha. Só então, o que fazer em cada caso.
> 2. **Enquanto a correção não sai,** o fluxo fica vermelho toda segunda-feira. O README diz que isso é esperado, para ninguém desligá-lo por causa disso.
> 3. **A pasta do Gabriel é o que mais importa nesta change para ele.** O texto do `.md` é para quem não viu nenhuma proposta: cada tela com o nome que aparece no painel, sem número de Qn, de D ou de tarefa, e sem travessão. As imagens saem do código final, depois da última correção.
>
> Valem as regras de revisão já combinadas: correção só de texto, o `revisor` passa de novo só sobre ela; sugestão se anota e não se aplica; defeito em código ou teste na terceira rodada, ou achado médio ou maior do guardião, para.
>
> **O PR continua sem abrir** até eu trazer as respostas do Gabriel.

**O Portão 2 local da `estado-das-inscricoes` (ponte, 01/01/2027, 12:52), literal:**

> **1. Portão 2 local da `estado-das-inscricoes`: aprovado**
>
> No sha `d63d079a579714cb4bb80f11fb38debc248a0eca`, com os dois commits dela. A change seguinte parte dele.
>
> O que conferi: HEAD e remoto iguais, árvore limpa, `main` em `b6c9734`, os dois commits sem rodapé, nada em `.github`, pacotes, `next.config.ts`, tokens, retrato da R1 e `.claude`, a busca do link da Vercel com código 1, o conjunto de regras sem mudança; a `0027` inteira, o teste do ano do rodapé, a gravação na linha única, o PLANO e a §3 do `SEGURANCA.md`. Os contadores e os vereditos são os da sua entrega: não rodei teste.
>
> - **Os limites da sua seção 5 ficam como estão,** menos um, que vai para a `aceite-da-r3`: salvar perde o que foi digitado quando a gravação não acontece. Escreva no PLANO, ao lado do que já houver lá sobre isso em notícias e eventos.
> - **Publicar um início futuro com as inscrições abertas as fecha:** a confirmação já diz "abrem sozinhas em…" e mostra a amostra fechada. Basta.

- **Ajuste feito:** design D4, a spec (um cenário novo) e o vermelho da tarefa 2. O pacote das skills ganhou, ao lado, o arquivo com a linha "não copiar".
- **PLANO:** a linha da `aceite-da-r3` e o passo de depois do merge.
- **Conferido:** `npm run formatar:check`, 0; no fim da tarefa, `git diff --stat` só com o PLANO, `1 file changed, 2 insertions(+), 1 deletion(-)`; `git grep` do "Run workflow" no PLANO, a linha 200.

## dev-frontend · tarefa 4

- **Arquivos:** `src/app/(painel)/textos-do-painel.test.ts` (a função `frasesSoltas`, um caso novo e o caso das telas), e só comentários em `src/features/processo-seletivo/conteudo-do-painel.test.ts`
  e `src/app/(site)/(publicas)/inscricoes-nas-paginas.test.tsx`.
- **RP-12, numa cópia fora do projeto, um caso por forma.** Com a regra antiga, 16 falharam e 9 passaram; com a nova, 25 de 25. As 16: a frase que começa com "O"; a que começa com minúscula; a cortada por
  `{…}`, por `<strong>` e por `<br />`; a com `;`; a com `=`; `{'frase'}`; dois modelos de texto com letra; `aria-label`, `title`, `alt` e `placeholder`; `title={'…'}`; e `title` com modelo de texto.
  Passam nas duas regras as 4 formas sem letra. Com "O edital sai" plantado em `EnvioDoEdital.tsx`, a regra antiga ficou verde, e a nova falhou: `src/features/edital/componentes/EnvioDoEdital.tsx: O edital sai`.
- **Telas lidas:** 126, com 0 frases soltas. O caso das telas leva de 151 a 234 ms.
- **Comandos:** `npx vitest run` nos três arquivos, 0, com 19 testes; `eslint`, 0; `prettier --check`, 0; `tsc --noEmit`, 0.
- **O que continua sem ver:** a frase numa condição, numa soma, numa variável do componente ou em outro atributo. Um `&nbsp;` solto seria acusado; nenhuma tela usa.
- **Conferência do líder técnico depois da passagem:** só os três arquivos dele mudaram; índice vazio; `HEAD` e a branch remota em `d63d079a579714cb4bb80f11fb38debc248a0eca`; `main` remota em `b6c97347ef5cb712d09a5daac65ea716f80ab517`;
  262 linhas em `rev-list --all`; o conjunto `21128245` ativo, 0 dispensas, 4 regras; conferência do ambiente, 0, com 3 diferenças aceitas.

## dev-dados · tarefas 2 e 3

- **Arquivos, todos novos:** `scripts/avisar-dependencias.mjs`, `scripts/avisar-dependencias/funcoes.mjs`, `.github/workflows/aviso-de-dependencias.yml` e `tests/barreiras/aviso-de-dependencias.test.mjs`. Sem migração nem tabela.
- **A mais que o design:** os três pontos agora no fim do D3.
- **RP-12, um defeito por vez, numa cópia fora do projeto** que dá 66 de 66 sem defeito, antes e depois. O número é a linha da falha no teste, como ele estava nessa tarefa; o arquivo cresceu depois.

| Tarefa 2, o defeito | Linha | O que veio |
| --- | --- | --- |
| Serviço fora lido como aviso | 205 | `[1, 'COM AVISO', 2]` |
| Cada um dos 8 motivos de `NAO CONFERIDO` como verde | 109 | 0 no lugar de 2 |
| Moderado deixa vermelho | 152 | `COM AVISO` |
| Alto passa; crítico passa | 161 | `SEM AVISO` |
| Caminho do site, caminho desconhecido e `devOptional` ditos "só de desenvolvimento" | 259 | os três, um a um |
| Título com `::` impresso; nome fora do formato impresso | 113 | a linha impressa |
| Endereço fora do formato impresso | 307 | o endereço |
| Repetição também com aviso | 162 | 2 chamadas no lugar de 1 |
| Sem repetição | 205 | 1 chamada no lugar de 2 |
| Ambiente inteiro entregue ao npm | 381 | `NOME_QUALQUER` |
| Código do npm decidindo | 461 | 2 no lugar de 0 |
| Registro fora do comando; configuração da pessoa valendo; npm na pasta do projeto; `.npmrc` copiado; lugar do npm no Linux retirado | 373, 378, 392, 456, 350 | |

- **Tarefa 3, todos na linha 570, com o motivo devolvido:** `pull_request`; agenda diária; minuto 0; sem a condição da `main`; `secrets.`; `environment:`; `env:`; `npm ci`; permissão ampliada; credencial guardada; ação com outro commit.
- **Comandos:** `npx vitest run` do teste novo, 0, 66 testes; `acoes-presas`, 0, 34; `partes-do-ci`, 0, 24; `banco-acordado`, 0, 115; `verificar:acoes`, 0, 3 arquivos, 33 referências; `eslint` e `prettier --check`, 0;
  `npm audit --json` com e sem `--package-lock-only`, 0 e 0, iguais byte a byte.
- **A saída de verdade, código 0:**

  ```
  === SEM AVISO — pacotes do projeto ===
    Nenhum pacote com aviso de gravidade alta ou crítica.
    Gravidade menor, que não muda a cor: moderada: 0 · baixa: 0 · informativa: 0
  SEM AVISO · pacotes conferidos: 834 · com aviso alto ou crítico: 0
  ```

- **Provas fora do projeto:** no Ubuntu do WSL, com o Node 22.24.0 oficial, a mesma saída; com um projeto velho, `COM AVISO`, código 1; com o registro numa porta fechada, `NAO CONFERIDO`, código 2, em 2,8 s.
- **Não medido:** o fluxo no GitHub, que só existe depois do merge; o tempo esgotado e o limite de 16 MB com o npm de verdade. Um `.mjs` que não carregue sai com 1, vermelho, sem a linha do resultado.
- **Conferência do líder técnico depois da passagem:** só os quatro arquivos dele; índice, `HEAD`, 262 linhas, remoto, conjunto `21128245` e ambiente (0, 3 aceitas) iguais aos de antes.

## Líder técnico · tarefa 5, os documentos

As 19 linhas da tabela do D8, uma a uma:

| Linha do D8 | Estado |
| --- | --- |
| `fundacao-e-ci` `:182` e `:196` | No delta, à espera do archive |
| README, os fluxos fora do CI; a alteração proposta; as skills; a tabela dos avisos; a R5 | Mudadas, as 5 |
| `SEGURANCA.md`, a versão; a §3; o `npm audit`; as skills; os processos filhos; o registro | Mudadas, as 6 |
| PLANO, o que era futuro; a `aceite-da-r3`; o passo de depois do merge; a R5 | Mudadas, as 4 |
| `textos-do-painel.test.ts` e `conteudo-do-painel.test.ts` | Mudadas, as 2, na tarefa 4 |

- **As sugestões do D6:** as quatro entraram: `PADROES-DE-CODIGO.md` §4, `SEGURANCA.md` §3, `DADOS-PESSOAIS.md` §5 e o comentário de `inscricoes-nas-paginas.test.tsx`.
- **A busca repetida,** por "segundo fluxo", "dois fluxos", "segundo grupo", "skills" com "2.1.0", "npm audit" e `banco-acordado.yml`, em `docs/`, `README.md`, `openspec/specs/` e `.github/`: 0 frases falsas fora da tabela.
- **Os limites da proposta:** achados no README, em "O que ele não vê" e "Dois limites do GitHub", e na §3 do `SEGURANCA.md`.
- `npm run formatar:check`, 0.

## guardiao-visual

Não entra: nenhuma tela muda nesta change.

## qa-acessibilidade · tarefa 6, as imagens

- **Entregue:** 12 imagens em `C:\Projetos\liacup-ponte\para-o-gabriel\`, do código das telas em `d63d079`, que é o final. Banco local, dado inventado, `pt-BR`. Nenhum teste nem arquivo novo no repositório.
- **Comandos:** os prints, 0, `7 passed`, duas vezes; a montagem, 0. No fim, 0 contêineres.
- **Notado, sem corrigir:** a confirmação do cronograma usa aspas retas, e o formulário de eventos, curvas; em 1280, o cartão de evento com link tem mais espaço que o sem link; o círculo da conta mostra "S".
- **Líder técnico, a parte dele na tarefa 6:** as 12 imagens abertas, com o nome igual ao que mostram. `textos-para-aprovar.md` escrito a partir dos quatro D9 e do código final; um script comparou as 175 frases entre aspas com `src/`:
  2 não achadas, uma que é o exemplo de resposta ao Gabriel e uma que o código monta em duas partes. O nome falado do ícone, que faltava, entrou depois da revisão. `roteiro-das-quatro-migracoes.md` com as quatro na ordem e, em cada passo, o esperado e o que fazer.
  Procura de formato de chave nos dois `.md`: 0 achados.

## revisor

**Primeira passagem: aprovado com ressalva.** Nenhum defeito em código, teste ou fluxo; 5 defeitos só de texto. Conferiu 13 arquivos, 7 critérios de aceite, as 19 linhas do D8 e os três cuidados do gestor.

| Achado | O que se fez |
| --- | --- |
| 1. Faltava no relatório o registro das tarefas 1, 5 e 6 | Registrado |
| 2. README e roteiro: no GitHub, a primeira e a última linha do passo não são as do comando | Mandam achar a linha que começa por `===` |
| 3. Comentário de `conteudo-do-painel.test.ts:95` dizia "todas as telas" | Acertado |
| 4. Data da §4 no cabeçalho do `PADROES-DE-CODIGO.md` | Acertada |
| 5. Faltava na lista do Gabriel o nome falado do ícone | Entrou |

- **Sugestões:** o título "Rascunho" na lista do Gabriel e a frase "Pode ter parado no meio" no roteiro entraram, porque são textos fora do repositório. O roteiro dizia que cada migração entra inteira ou não entra, sem prova para três delas: saiu.
- **Não conferiu:** a tela do fluxo no GitHub, que só existe depois do merge; as outras 10 imagens; nenhum comando, porque não tem terminal.

**Passagem só sobre as correções de texto: aprovado,** 0 defeitos. Uma sugestão anotada: na lista do Gabriel, dizer que o leitor de tela só fala a hora quando há. Ela lembrou que a regra é anotar sugestão, e não aplicar:
as duas da primeira passagem entraram por serem texto fora do repositório, e isso vai na entrega.

**Passagem só sobre o texto do limite novo: aprovado com ressalva,** 2 defeitos de texto: a mesma frase do G-2 abaixo, e a tabela final sem contador em três linhas. Os dois corrigidos.

**Passagem sobre o comando com o `--prefix`: aprovado com ressalva.** Nenhum defeito no comando, nas funções nem no fluxo. Dois defeitos: o caso do `--prefix` com o limite padrão de 5 s (Q3; o `npm test` inteiro confirmou, 6,6 s), e os números de linha
desta tabela do RP-12, velhos, agora ditos como da época. Sugestões anotadas, sem aplicar: um controle para a linha do `offline`, e `maxRetries` na limpeza do teste.

**Última passagem, sobre a prova da consulta e o prazo: aprovado,** 0 defeitos. Conferiu os cinco pontos da Q2 e a Q3, e leu no npm que ele não repete `POST`, e por isso a linha da prova não ganha sufixo. Duas sugestões anotadas: o `.nvmrc` diz só `22`, e o GitHub pode trazer
outro 22.x, com outro npm; e o comentário do topo de `funcoes.mjs` poderia citar a prova.

## guardiao-appsec

**Primeira passagem, checklist inteiro: APROVADO, provisório até as saídas pedidas** · bloqueante 0 · alta 0 · média 0 · baixa 0 · informativa 1.

- **G-1 · AS-08 · informativa · confirmado pela leitura, não executado** · nas linhas de antes da correção, `scripts/avisar-dependencias.mjs:16-18`, `funcoes.mjs:81-86`, `docs/SEGURANCA.md:1275`: o npm lê também a configuração embutida na própria instalação. Os textos diziam que
  nenhum `.npmrc` valia. Com `offline=true` ou `omit=dev` ali, posto por quem administra a máquina, sairia `SEM AVISO` sem a conferência inteira. **Corrigido pelo critério (b):** os dois comentários, a §5, um limite na §3 e o D3 do design.
- **Pedidos de comando**, com a precondição do npm conferida (sem `.npmrc` na raiz, registro `https://registry.npmjs.org/`):

| Pedido | Saída | Código |
| --- | --- | --- |
| P1 · `npm audit --audit-level=high` | `found 0 vulnerabilities` | 0 |
| P2 a P8 · os sete formatos de segredo no `relatorio.md` | vazia, em cada um | 1, em cada um |
| P9 · o controle | `relatorio.md:7`, isto é, 7 linhas | 0 |

**Segunda passagem, checklist inteiro: APROVADO COM RESSALVAS** · bloqueante 0 · alta 0 · média 0 · baixa 1 · informativa 2.

| Achado | O que se fez |
| --- | --- |
| G-1 · AS-08 · baixa · provável: o npm sobe pelas pastas acima da temporária, e um projeto com `workspaces` lá tomaria o lugar do portal. Só na execução à mão | **Consertado:** `--prefix` no comando, com teste |
| G-2 · informativa: "só quem administra a máquina muda" era estreito | Texto: quem pode escrever na pasta do Node |
| G-3 · informativa: no Windows, o sistema acrescenta nomes ao ambiente do processo filho | Texto |

**O conserto do G-1, `dev-dados`.** O líder técnico reproduziu antes, sem rede. RP-12: visto vermelho, código 1, 3 falhas e 64 passaram: o npm de verdade devolvia a pasta de cima, e faltava o argumento nas duas chamadas conferidas. Com o conserto, 67 de 67;
desfeito, as mesmas 3 falhas; refeito, 67. O comando de verdade: `SEM AVISO`, 834 pacotes. **Não visto vermelho:** a linha que confere `offline` igual a `false`, porque sem o conserto o caso para antes dela.

**Terceira passagem, checklist inteiro: APROVADO COM RESSALVAS** · bloqueante 0 · alta 0 · média 0 · baixa 1 · informativa 2.

| Achado | O que se fez |
| --- | --- |
| 1 · AS-08 · baixa · provável: no npm 10.9.7, a consulta principal caída vira a antiga, e pode sair `SEM AVISO` sem conferir | Parado e levado ao gestor (Q2). **Confirmado** pelo líder técnico com o npm de verdade e um servidor falso na máquina: 405 bytes no lugar de 6.427, 834 pacotes, código 0. Consertado |
| 2 · informativa: o npm das medidas não estava dito | As versões ficam registradas abaixo |
| 3 · informativa: no GitHub, a instalação do npm é a da `actions/setup-node` | Texto da §3 |

**Quarta passagem, a change inteira, checklist inteiro: APROVADO** · bloqueante 0 · alta 0 · média 0 · baixa 0 · informativa 0. AS-01 a AS-04, AS-06 a AS-09, AS-16 e AS-17, sem achado; AS-05 e AS-10 a AS-15 não se aplicam. Não verificado: o fluxo rodando no GitHub, que só existe depois do merge.
O texto escrito aqui depois das buscas fecha com a busca de segredo de antes do commit.

- **Riscos aceitos pelo Gabriel:** nenhum.

## Perguntas ao gestor na terceira rodada (2027-01-01 13:26)

**Q2. O npm que o GitHub usa pode dar "sem aviso" sem ter conferido. Consertar agora?**
Achado de gravidade baixa do guardião, na terceira passagem dele, e **confirmado por mim** contra um servidor falso na própria máquina: no npm 10.9.7, se a consulta principal falha, ele faz sozinho uma segunda, antiga, só com os pacotes diretos (405 bytes em vez de 6.427), e não conta. Se ela responder vazio, sai `SEM AVISO`, 834 pacotes, verde. O npm 11 não faz isso: dá erro. Não sei o que o servidor de verdade responde à consulta antiga.

- (a) O comando passa a exigir a prova da consulta certa: o npm, com `--loglevel=http`, escreve `POST 200 …/security/advisories/bulk`, e sem essa linha o resultado é `NAO CONFERIDO`. Medi nas duas versões: a linha sai quando a consulta funciona, e não sai nem na queda nem com `offline=true`. Assim o limite do `offline` na configuração embutida também deixa de existir; o do `omit` continua. A linha é lida e nunca impressa. · custo: um conserto pequeno com teste, e mais uma passagem do revisor e do guardião; se o npm mudar esse texto um dia, a rotina fica vermelha até ser acertada, e nunca verde à toa.
- (b) Escrever o limite na §3 do `SEGURANCA.md` e na spec, sem conserto. · custo: só texto; numa semana de queda parcial, o aviso poderia ficar verde sem conferir, e o achado vai à §6, à espera do Gabriel.
- Recomendo (a), porque a rotina existe para não dar verde sem ter conferido, e o conserto é barato.

**Q3. O teste novo do `--prefix` passou do tempo na suíte inteira. Posso consertar?**
O revisor apontou o risco, e o `npm test` confirmou: o caso abre o npm de verdade três vezes, leva 1,9 s sozinho e levou 6,6 s na suíte inteira. O limite padrão é 5 s. O resto passou: 7.200 testes.

- (a) Dar a esse caso, e aos outros três do arquivo que abrem processos, o prazo de 30 s que os testes vizinhos do mesmo tipo já usam. Nenhum limite existente muda. · custo: duas linhas.
- (b) Tirar a terceira chamada, que prova pouco, e ficar nos 5 s. · custo: continua perto do limite numa máquina lenta.
- Recomendo (a), porque o caso é novo, e o prazo é o mesmo dos vizinhos.

**Resposta do gestor, 01/01/2027 13:28, literal (as partes que decidem):**

> **Q2 (a): exigir a prova da consulta certa.**
>
> 1. A prova é uma linha inteira que bate com um formato fixo: `POST`, o código 200 e o endereço da consulta principal no registro oficial. Uma linha parecida, com outro código ou outro endereço, não serve.
> 2. O que o npm escreve nessa saída é lido e nunca impresso, nem em erro. O limite de tamanho vale também para ela.
> 3. Sem a prova, `NAO CONFERIDO`, mesmo que o relatório traga avisos. A frase do motivo é própria, para quem for acertar saber que o texto do npm pode ter mudado.
> 4. Vistos vermelhos: a consulta principal caída com a antiga respondendo vazio; `offline=true`; o código diferente de 200; e o endereço de outro servidor.
> 5. Meça no npm que o `.nvmrc` traz, que é o do GitHub, contra o serviço de verdade, e registre o resultado. Uma linha no README: se o motivo for esse, e se repetir, quem acerta é uma change.
>
> **Q3 (a):** os 30 s dos vizinhos, só nos quatro casos do arquivo que abrem processos. Rode o `npm test` inteiro uma vez depois do conserto. Se algum outro caso novo do grupo passar de 3 s nessa execução, diga qual na entrega.
>
> - O `dev-dados` faz os dois consertos numa passada só, e você, os textos que faltam.
> - O `revisor` passa sobre o que mudou desde a última passagem dele, e o `guardiao-appsec`, sobre a change inteira.
> - **Correção só de texto ou de registro:** corrija, e os dois passam de novo só sobre ela, sem voltar aqui.
> - **Achado informativo:** anote, sem corrigir.
> - **Defeito em código ou teste, ou achado baixo ou maior do guardião:** pare e traga, com a sua recomendação. Achado baixo que ficar sem conserto vai à §6 em "À espera, e não aceito", para o Gabriel.
>
> **As duas sugestões aplicadas na pasta do Gabriel:** sem problema, porque ela não está no repositório.

### Os dois consertos, `dev-dados`

- **Q2:** `--loglevel=http` e `--color=false` no comando; a prova é a linha inteira `npm http fetch POST 200 https://registry.npmjs.org/-/npm/v1/security/advisories/bulk <n>ms`. **A mais que o pedido:** todo `POST` tem de ser esse, porque, com a principal respondendo 200 ilegível, o npm 10.9.7 escreve a linha e faz a
  antiga em seguida. Motivo novo: "Não há prova de que o npm consultou a lista certa de avisos. Se repetir, o texto dele pode ter mudado." Sem a prova, vale o motivo de serviço fora ou tempo esgotado, quando é o caso.
- **RP-12, antes do conserto:** código 1, 17 falharam e 66 passaram. 14 casos sem prova davam `[ 0, 'SEM AVISO', 1 ]`: a antiga respondendo vazio, a principal ilegível, offline, 503, 201, outro método, outro servidor, domínio que começa igual, ponto trocado, sem https, texto antes, texto depois, sem o tempo e linha partida.
  Com aviso alto e sem prova, dava `COM AVISO`. Mutações depois: imprimir a saída do npm, numa saída e na outra, 4 falhas cada; aceitar uma prova entre outras, 1; ponto sem escape, 1.
- **O npm de verdade contra um servidor falso na máquina, fora da suíte,** código antes e depois:

| Caso | npm 10.9.7 | npm 11.17.0 |
| --- | --- | --- |
| Tudo certo | 0, 0 | 0, 0 |
| Principal caída | **0, 2** | 2, 2 |
| Principal ilegível | **0, 2** | 2, 2 |
| Offline | **0, 2** | **0, 2** |
| Tudo fora | 2, 2 | 2, 2 |

- **Contra o serviço de verdade:** Node 22.22.2 com npm 10.9.7, que é o do `.nvmrc`, e Node 24.19.0 com npm 11.17.0: nos dois, código 0, `SEM AVISO`, 834 pacotes.
- **Q3:** 30 s nos casos que abrem processos. São nove, e não quatro: os quatro apontados pelo revisor, quatro antigos que abrem um processo do Node cada e um novo. Os demais ficam nos 5 s.
- **Estado:** 83 de 83; `eslint` e `prettier --check`, 0.

## Líder técnico · tarefa 8, a conferência final

Com o código final:

| Comando | Código | Contadores |
| --- | --- | --- |
| `npm audit` | 0 | 0 vulnerabilidades |
| `npm run verificar` | 0 | 1.881 arquivos varridos, 0 ocorrências da chave de serviço |
| `npm test` | 0 | 180 arquivos, 7.217 testes, 75,59 s |
| `npm run build` | 0 | 27 páginas |
| `openspec validate --all --strict` | 0 | 26 itens |

- **Casos acima de 3 s nessa execução, entre os novos do grupo:** o do `--prefix`, 6,5 s; e dois do `conferir-pdf.test.ts`, da `edital-como-arquivo`, 11,4 s e 19,7 s.
- **Uma imagem a mais na pasta do Gabriel,** pedida pelo gestor: `13-edital-tirar-do-ar.png`, do código final, feita no banco local e aberta pelo líder técnico. 0 contêineres depois.

## Líder técnico — conferência de escopo

Escopo de escrita é instrução, não trava: depois de cada passagem, o `git status` só pode mostrar
arquivos do escopo daquele agente. Escopos esperados — `especificador` `openspec/` ·
`dev-frontend` `src/` · `dev-dados` `src/` e `supabase/` · `guardiao-visual` prints da change ·
`qa-acessibilidade` `tests/` · `revisor` nenhum · `guardiao-appsec` nenhum.

- **Arquivos fora do escopo, por agente:** nenhum em nenhuma passagem. O `dev-dados` escreveu fora de `supabase/` pela exceção declarada no D10 do design.
- **Depois de cada passagem,** iguais aos de antes: índice vazio, `HEAD`, 262 linhas em `rev-list --all`, as duas referências remotas, o conjunto `21128245` e a conferência do ambiente (0, 3 diferenças aceitas).
