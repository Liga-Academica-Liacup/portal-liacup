# Relatório — encurtar-os-testes

## especificador

- **Artefatos:** `proposal.md`, `design.md`, `tasks.md` e `specs/fundacao-e-ci/spec.md` · 1 requisito novo, 0 mudados, 5 cenários · 13 tarefas
- **Questões em aberto:** Q1 (o banco falso por teste), Q2 (onde tirar a espera de 10 s) e Q3 (a parte em série do painel). Recomendação: (a) nas três.
- **Difere do briefing do gestor:** o ponto 2 punha dentro o banco falso por teste e os dados direto no banco. A Q1 (a) deixa o primeiro fora, e a Q3 diz por que o segundo tem pouco a dar.
- **O que o código mostrou:**
  1. Adiantar o relógio não basta para os casos do edital: vencida a validade, o site ainda entrega a resposta velha uma vez. O apoio precisa visitar até ela sair (D5).
  2. A última linha do comando local é a do script do banco, e não a da suíte: as duas precisam mudar (D3).
  3. O Playwright procura o nome do arquivo no meio do caminho: `noticias.painel.ts` pegaria outros três. O nome vai preso nas duas pontas (D3).
  4. A barreira já reprova `--arquivo` no CI, como "comando que não sei ler". Falta só o caso que o prova.
  5. Entre as rodadas do modo novo, os servidores do site recomeçam, com as respostas guardadas em disco. É um limite declarado (D3).
  6. A §5 do `SEGURANCA.md` cita linhas do `scripts/testar-painel.mjs` pelo número, e a change as desloca.
- **Escolha do especificador, a confirmar no Portão 1:** pedir a própria conferência do fim com `--arquivo` é recusado com código 2, porque ela já roda sempre.
- **Incompleto:** nada foi rodado: nem a validação da spec, nem a formatação, nem teste. O ganho no CI é conta. O tempo por etapa do painel não está medido, e por isso o ganho da 4.2 não tem número.

## A condição do Portão 2 local da `edital-como-arquivo`

O gestor, na ponte, 31/12/2026 20:58, literal: "**Aprovo o sha `0b920a7e71f1988d926c1191192f7179c513d92d`, com uma condição: mais uma passagem do `revisor` e do `guardiao-appsec` nele.**" E: "**Só texto ou nota:** a condição também está cumprida. O conserto entra na primeira tarefa da `encurtar-os-testes` e é revisto com ela."

As duas passagens rodaram no commit, cada uma numa invocação nova, sem o relatório anterior. **Só pediram texto: condição cumprida.**

**`revisor`: aprovado com ressalvas.** Um achado, leve, só de texto:

1. `docs/SEGURANCA.md:523-524` diz que a versão e a situação de partida vão no comando que grava. Só a versão vai (`src/features/edital/dados-do-painel.ts:70-77`). A situação é conferida antes, na leitura dessa mesma versão (`dados-da-mudanca.ts:86-89`). O comportamento é seguro.

Nota, sem pedido de conserto: em `src/features/edital/acoes.ts:86-87`, o pedido sem origem ou com versão malformada volta com a versão vazia, e reenviar continua recusado até recarregar. Pela tela, ele não achou caminho até ali.

**`guardiao-appsec`: APROVADO COM RESSALVAS** · bloqueante 0 · alta 0 · média 0 · baixa 1 · informativa 1 · conferência completa. Os dois achados pedem só texto na §6:

1. A1 · AS-14 · baixa · confirmado por leitura · `docs/SEGURANCA.md:1708-1711`, contra `:591-593` e `src/lib/utils/conferir-pdf.ts:315-328`. A §6 omite duas formas que a §3 declara: o objeto com programa dentro do conteúdo de uma parte comum e apontado pelo índice, e as ações fora da lista. Cenário: alguém monta esse PDF e convence a diretoria a publicá-lo. Critério: antes de o Gabriel responder, a §6 traz as duas, a causa vale para elas, e a §3 e a §6 dizem o mesmo.
2. A2 · AS-16 · informativa · confirmado por leitura · `docs/SEGURANCA.md:1703`, contra `src/features/edital/dados-da-mudanca.ts:66-69`. O caso 3 vale para toda recusa da gravação, e falta a interrupção do servidor. Cenário de ataque: nenhum. Critério: a §6 diz as duas coisas.

Pedidos de comando do guardião:

- P1 · AS-08 · `npm audit --audit-level=high` · `found 0 vulnerabilities` · código 0.
- P2 · AS-01 · busca de `/Author` em `tests/banco/pdf-do-chromium.pdf`, no `0b920a7` · saída vazia · o código de saída não foi registrado.

Não verificado por ele: os cabeçalhos e a cópia de 60 s na Vercel, como cada leitor de PDF abre as formas do A1, e os testes, que ele não roda. Os dois riscos continuam à espera, e não aceitos.

## Medidas de antes da proposta, 31/12/2026

- O caso da foto em `/noticias`, sozinho, com rastro: código 0, 3,7 min. 18 leituras de 9,6 a 9,8 s, todas em `esperarAssentar`.
- "Mostrar mais", `/noticias` sem JavaScript e a `eventos-estados` inteira, com rastro: código 0, 43 casos, 8,9 min. Acima de 1,5 s, só as esperas que são a prova: o banco lento ou mudo, o sinal de espera e as 4 de 10 s do "Mostrar mais".
- Os rastros ficaram fora do repositório.
- Os 252 s da parte em série do painel são a soma dos casos; o comando inteiro leva mais, com o banco e a compilação.

## Portão 1, aprovado

O gestor, na ponte, 31/12/2026 21:23, literal: "**Q1 (a), Q2 (a) e Q3 (a).** Os dois desvios do ponto 2 do meu briefing estão certos: o banco falso por teste não rende nada com um trabalhador só, e eu não sabia disso."

"**O que você pediu para confirmar:** sim aos quatro. A conferência do fim recusada no `--arquivo`; o `dev-dados` em `scripts/` e nas barreiras; sem `guardiao-visual`, com 0 pixels diferentes como prova; e a 4.2 e a 5.1 com os arquivos em série do painel quase inteiros, porque são o assunto da change."

Os três ajustes:

1. "**A 4.1 tem teto.** Uma medição por caminho, numa rodada só. Se ela não mostrar pelo menos 20 segundos somados de espera ou preparação a tirar, a 4.2 fica em "nada a mudar", e a change segue. Não gaste mais tempo procurando do que o CI economizaria."
2. "**A 1.2 usa as medidas de 31/12 onde o código é o mesmo,** como a tarefa já permite. Rode de novo só o que não tiver medida."
3. "**Uma lista curta para o Gabriel, na entrega do Portão 2 local,** das três opções que mudam o CI: o banco falso por teste com mais de um trabalhador; a terceira parte do painel; e a instalação do navegador que parou 19 minutos. Para cada uma: quantos minutos tira do PR inteiro, e não só do job, o que custa e o risco. Diga o que é medida e o que é conta. Recomende uma."

"Pare se o vermelho da 3.3 não aparecer, se um agente pedir correção de código numa terceira rodada ou se o guardião trouxer achado médio ou maior. Depois de toda correção, mesmo de texto, os dois rodam de novo."

As Qn, literais, estão no `proposal.md`, "Questões para o Portão 1".

## Tarefas 1.1 e 1.2

**1.1.** Os três textos no `docs/SEGURANCA.md`, versão 3.35. `npm run formatar:check` com código 0. Os dois riscos continuam "À espera, e não aceito"; o do arquivo que fica passou de quatro para cinco casos.

**1.2. Os casos de antes,** guardados fora do repositório:

| Suíte | Casos | Por projeto |
| --- | --- | --- |
| Ponta a ponta | 1.019 em 30 arquivos | larguras 360, 390, 430, 480, 768 e 1024: 132 cada · 1280: 148 · `noticias-estados` 9 · `eventos-estados` 40 · `banco-com-falha` 8 · `webkit-390` 11 · `webkit-1280` 11 |
| Painel | 407 em 47 arquivos | `painel-chromium` 332 · `painel-webkit-390` 26 · `painel-sozinho` 49 |

**Os tempos de antes:**

- `noticias-estados.spec.ts`: 344 s no CI do PR 47, medidos pela hora de cada linha; o caso da foto, 3,7 min na máquina, com rastro.
- Parte em série do painel, na máquina, 31/12/2026 17:50, 49 casos, 4,4 min: `a-foto-no-webkit` 47 s · `a-publicacao-dos-eventos-no-webkit` 36 · `tempos-e-contagem` 34 · `a-publicacao-no-webkit` 31 · `foto` 28 · `publicacao-dos-eventos` 23 · `a-publicacao-do-edital-no-webkit` 20 · `publicacao` 18 · `busca-das-noticias` 11 · `busca-dos-eventos` 4 · `ultima-conferencia` 0. A rodada é de antes do commit do edital.

## dev-frontend · 2.1

`ListaDasNoticias.tsx`: a classe `esperando`/`pronta` só entra com mais de 12 cartões. 5 casos novos de unidade. O CSS não mudou.

- **Vermelhos:** com o código de antes, 1, 11 e 12 (`not to match /esperando|pronta/`); com a condição em 13, o de 13. Desfeito: 21 passaram.
- **Imagens de `/noticias`, página inteira, em 390 e 1280:** com 2, 12 e 30 cartões, 0 pixels diferentes. A animação passou de 1 para 0 nas de 2 e de 12.
- `verificar` 0, `npm test` 0 (6.858 em 166 arquivos) e `build` 0, com os outros arquivos da change já na pasta.
- **Não medido:** imagens no WebKit.

## dev-dados · 3.1

O `--arquivo` em `scripts/testar-painel.mjs`, `partes.mjs` e `funcoes.mjs`, com as barreiras. `lerOpcoes`, `rodadasDaParte`, `scripts/partes-do-ci/` e `scripts/banco-local/` não mudaram.

- **17 vermelhos,** um a um e desfeitos: cada recusa retirada, o motivo não impresso, o nome solto (`eventos.painel.ts` pegava 5 arquivos), sem `--no-deps`, a conferência do fim esquecida, os números do CI gravados, as três linhas finais iguais às da suíte inteira, e o `ci.yml` com `--arquivo`, em memória. Neste último, o estragado foi o que o teste espera, porque a barreira não se toca.
- **10 recusas pelo comando de verdade:** código 2 e o motivo, em 0,9 a 1,5 s, sem compilar e sem contêiner.
- **Desvio do D3:** a linha final começa por `PASSOU — SÓ UMA PARTE`, porque quem põe o `PASSOU —` é o script do banco local. O exemplo do D3 foi acertado.
- **Limite:** um arquivo que não crie conta nenhuma ficaria vermelho sozinho, na conferência do fim.
- **Cuidado de uso:** o `verificar` não roda junto com o `test:painel:local`: o `tsconfig.json` lê a cópia que a suíte apaga.

Depois de cada um dos dois: índice vazio, `HEAD` `0b920a7`, 259 commits, `main` remota `b6c9734`, conjunto `21128245` ativo com 0 dispensas e 4 regras, conferência do ambiente com código 0.

## qa-acessibilidade · 3.2 e 3.3

Só em `tests/painel/`, no banco local, uma execução por vez. Nenhum nome de caso, limite ou medida mudou.

**3.2, com `--arquivo=caminho-das-noticias.painel.ts`**

| Execução | Código | O que saiu |
| --- | --- | --- |
| Verde | 0 | 4 + 5 casos; links 0; contas conferidas 4 de 4; a linha "não conferido"; a última linha com o nome do arquivo · 1 min 13 s |
| Vermelho: sem a variável | 1 | `a contagem não vê os pedidos`, esperado > 0, recebido 0 |
| Vermelho: uma notícia deixada no banco | 1 | `notícias da suíte que ficaram no banco: 1`; `FALHOU — SÓ UMA PARTE` |

"Sem a variável" foi provado apagando-a, por um momento, dentro do próprio arquivo da conferência. A suíte inteira não rodou.

**3.3, os dois arquivos do edital**

| Execução | Código | O que saiu |
| --- | --- | --- |
| Vermelho, antes de mexer no apoio | 1 | os 2 casos do iPhone: "antes de tudo: botões do edital no site", esperado 0, recebido 1; `a-edital` 17 de 17 |
| Verde, os dois arquivos | 0 | 17 + 7 casos · 3 min 11 s |
| Verde, só o do iPhone | 0 | 7 casos · 1 min 29 s |
| Vermelho a mais: sem adiantar o relógio | 1 | os 2 casos: "o site ainda mostra um edital que já saiu do banco", com os 10 s esgotados |

Visitas 9, arquivos baixados 8 e portas fechadas 9, nos 2 casos e nas duas execuções verdes. O arquivo do iPhone leva de 22 a 23 s; antes, 20.

Leituras depois dele: iguais às de antes; ambiente com código 0; 0 contêineres.

## qa-acessibilidade · 2.2, 4.1 e 4.2

**2.2. Verde, sem mudar teste:** `noticias.spec.ts` na largura 1280 e a `noticias-estados.spec.ts` inteira, um caso de cada vez, código 0, 13 casos, 3,3 min.

| Caso | Antes | Depois |
| --- | --- | --- |
| Foto nas 9 janelas | 3,7 min, com rastro | **35,3 s**, sem rastro |
| Banco lento | – | 23,5 s |
| Três estados | – | 6,5 · 6,4 · 6,3 s |
| "Mostrar mais", Chromium e WebKit | – | 35,5 · 48,8 s |

- Foto: 18 estados, 300 alvos com o menor lado de 44 px, 300 focos, 2.730 elementos comparados e 0 que mudaram.
- "Mostrar mais": à vista 12, 24 e 30 nos dois motores. As esperas de 10 s, que são a prova, continuam: 10,0 e 10,0; 10,1 e 10,1.
- **Não comparado:** os números do "Mostrar mais" com uma saída de antes, porque não há nenhuma guardada.
- `noticias.spec.ts` nas sete larguras: rodado depois pelo líder técnico, código 0, 28 casos, 41 s. Ele não roda nos projetos do WebKit.

**4.1. Uma rodada, código 0, 36 casos, 207 s de casos.** A tabela soma só o tempo da própria etapa:

| Etapa | Vezes | Segundos | Classe | Dá para tirar, no máximo |
| --- | --- | --- | --- | --- |
| Visitas ao site | 746 | 48,1 | prova | 0 |
| Corpo dos casos, sem divisão | 33 | 40,9 | prova, com alguma preparação | não medido |
| Passos na tela | – | 32,1 | prova | 0 |
| Conferir a tela | 286 | 27,1 | prova | intervalo não medido |
| Esperar a lista | 173 | 13,4 | espera | 8,1 |
| Entrada pela tela | 39 | 13,4 | prova em 18, preparação em 21 | 7,9 |
| Esperar a foto | 120 | 9,8 | prova e espera | 0,7 |
| Portas da foto, prazo e baixar no site | 116 | 7,5 | prova | 0 |
| `esperarOJavaScript` | 158 | 4,1 | espera | 1,1 |
| Criar conta, agir sem a tela, ler o banco, limpeza e o resto | – | cerca de 10 | preparação necessária e prova | 0 |
| **Soma** | | **207** | | **17,8** |

Os 17,8 s são um teto, e não o ganho esperado. **Ressalva:** a folga até os 20 s do gestor é de 2,2 s, e duas partes ficaram sem medida: o intervalo dentro de "conferir a tela" e o corpo dos casos. Não se mediu de novo, porque o gestor pediu uma rodada só.
O candidato do D4, `esperarOJavaScript`, rende no máximo 1,1 s: 150 das 158 esperas passaram na primeira tentativa.

O cronômetro saiu por inteiro: `diff -r` da pasta contra a cópia de antes, código 0. A saída dele não tinha e-mail, senha, código nem endereço com código.

**4.2. Nada a mudar,** pelo teto do gestor. A conta do CI para a parte em série continua a do edital: 5,5 a 6,0 min, e 7,9 na conta mais dura. O número real sai no PR do grupo.

## Líder técnico · 5.1 e 5.2

**5.1. Nada foi cortado.** As listas de antes e de depois, por projeto, arquivo e nome, sem o número da linha:

| Suíte | Antes | Depois | Linhas diferentes |
| --- | --- | --- | --- |
| Ponta a ponta | 1.019 | 1.019 | 0 |
| Painel | 407 | 407 | 0 |

- **Vermelho visto:** com uma linha retirada de uma cópia de cada lista, a comparação sai com código 1 e mostra o caso que falta.
- **Desvio:** a 5.1 era do `qa-acessibilidade`. Rodei eu: é comparar listas e rodar o comando já pronto, e nada se escreveu em `tests/`.

**O painel em série inteiro, com `--arquivo`:** os 10 arquivos e a conferência do fim, 49 casos, código 0, 73 contas conferidas de 73 criadas. É a primeira vez que o conserto do edital roda ao lado dos outros.

| Arquivo | Antes (s) | Depois (s) |
| --- | --- | --- |
| `a-foto-no-webkit` | 47 | 46,8 |
| `a-publicacao-dos-eventos-no-webkit` | 36 | 36,9 |
| `tempos-e-contagem` | 34 | 34,3 |
| `a-publicacao-no-webkit` | 31 | 29,2 |
| `foto` | 28 | 27,9 |
| `publicacao-dos-eventos` | 23 | 23,2 |
| `a-publicacao-do-edital-no-webkit` | 20 | 20,3 |
| `publicacao` | 18 | 18,5 |
| `busca-das-noticias` | 11 | 10,7 |
| `busca-dos-eventos` | 4 | 4,1 |
| **Total dos casos** | 252 | 252 |

O painel em série não ficou mais rápido. O ganho desta change no CI está todo no caso da foto.

**5.2. Documentos:** README, `EQUIPE-DE-AGENTES.md` §2, `SEGURANCA.md` (as linhas do `testar-painel.mjs` e a variável nova) e PLANO.

`npm run verificar` com código 0 e `npm test` com código 0, 6.858 em 166 arquivos. Leituras depois do agente: iguais às de antes; ambiente com código 0; 0 contêineres.

## revisor · 1ª passagem

**Aprovado com ressalvas.** Grave 0 · médio 0 · leve 5. Nenhum afrouxamento achado.

| Achado | O que era | O que se fez |
| --- | --- | --- |
| L1 | A §5 do `SEGURANCA.md` não citava o processo filho novo, `tests/barreiras/partes-do-painel.test.mjs:181` | Citado |
| L2 | `scripts/testar-painel.mjs:268`: no erro não previsto, a saída dizia "suíte do painel" também com `--arquivo` | `dev-dados` corrige, abaixo |
| L3 | README: dava a entender que o `npm run test:painel` é sempre recusado | Dito que é o `--arquivo` nele |
| L4 | README: "Cada uma sobe um banco" perdeu o referente | Dito qual comando |
| L5 | 2.2 marcada com a conferência incompleta | `noticias.spec.ts` rodado nas sete larguras, com código 0 e 28 casos; a tarefa diz o que continua sem comparar |

**Nota dele:** os 3,7 min e os 35,3 s do caso da foto não são a mesma medida, porque só o primeiro tem rastro. A base mais firme são as 18 esperas, perto de 175 s.

**Não conferiu:** execução, tempos, pixels e listas, que leu do relatório; o tempo no CI; os leitores de PDF.

## guardiao-appsec · 1ª passagem

**APROVADO.** Bloqueante 0 · alta 0 · média 0 · baixa 0 · informativa 2. Conferência completa.

- **G-1** · AS-16 · informativa · confirmado · `docs/SEGURANCA.md:601-602`, contra `:1702-1704`: a §3 dizia quatro casos, e a §6, cinco. Cenário: quem lê só a §3 não sabe da interrupção do servidor. Critério: as duas dizem os mesmos casos, ou a §3 só remete à §6. **Feito:** a §3 só remete.
- **G-2** · AS-01 com AS-09 · informativa · confirmado · `tests/barreiras/partes-do-painel.test.mjs:181`, com `env:` na `:184`: fora do inventário da §5. Cenário de vazamento: nenhum hoje. Critério: a §5 o cita, com arquivo e linha. **Feito.**

**Limite que ele registra:** quem chamar o Playwright à mão, com as variáveis da suíte, pode pôr a `ARQUIVOS_DO_PAINEL`. Não passa pelo comando nem pelo CI.

**Pedidos de comando:** P1 a P7, sete buscas de formato de segredo neste relatório: saída vazia nas sete. P8, `npm audit --audit-level=high`: `found 0 vulnerabilities`.

**Não verificado:** a execução dos testes e o diff do grupo contra a `main`; a base foi o `0b920a7`.

## dev-dados · correção do L2

`scripts/testar-painel.mjs:268`: uma linha, com `nomeDaSuite(arquivos)`. Um caso novo em `partes-do-painel.test.mjs`, que provoca o erro de verdade, com um endereço local malformado e chaves inventadas: nada sobe, compila nem pede.

- **Vermelho antes:** esperado `NAO EXECUTADA — SÓ UMA PARTE do painel (arquivos: noticias.painel.ts)`, recebido `NAO EXECUTADA — suíte do painel`. Verde depois: 40 em 40.
- O processo filho desse caso, `:197`, com `env:` na `:200`, entrou na §5 do `SEGURANCA.md`.
- `npm run verificar` 0 e `npm test` 0, 6.859 em 166 arquivos.

## revisor · 2ª passagem

**APROVADO COM RESSALVAS.** Grave 0 · média 0 · leve 3, todos de texto ou registro. Nenhum afrouxamento achado.

- **L1** · `README.md:94` e `scripts/testar-painel.mjs:16-17`: diziam que a conferência do fim "roda sempre". Não roda quando um dos que rodam juntos falha; o comando sai com 1. **Feito**, nos dois lugares e no D3.
- **L2** · as sete larguras de `noticias.spec.ts` não estavam no registro da 2.2. **Feito.**
- **L3** · `tests/barreiras/partes-do-painel.test.mjs:241-246`: o caso da variável posta por fora não tinha vermelho registrado. **Feito**, abaixo.

Nota, sem pedido de conserto: um passo do CI que chamasse o script direto, sem o nome `test:painel`, não seria nomeado pela barreira. O limite já existia, e as duas partes continuam obrigatórias.

## guardiao-appsec · 2ª passagem

**APROVADO.** Bloqueante 0 · alta 0 · média 0 · baixa 0 · informativa 1. Conferência completa. Nenhum pedido de comando.

- **G-1** · AS-16 · informativa · confirmado · o mesmo texto do L1 do revisor. Cenário: alguém lê um vermelho como se os restos tivessem sido conferidos; não há vazamento. Critério: o README e o cabeçalho do script dizem quando a conferência não roda, igual ao D3. **Feito.**

**Não verificado:** os sha256 do `ambiente-decidido.txt`, porque não recebeu a saída da conferência, que saiu com código 0; o CI; e a execução dos testes.

## dev-dados · correções da 2ª passagem

- O comentário do `testar-painel.mjs`, a frase da recusa em `partes.mjs:120` e o nome do caso em `partes-do-painel.test.mjs:228`. As linhas citadas na §5 não mudaram.
- **Vermelho do caso da variável posta por fora,** com ela posta por um momento na lista do `montarAmbiente`: `expected { …(17) } to not have property "ARQUIVOS_DO_PAINEL"`. Desfeito, e o arquivo ficou sem diferença.
- `npm run verificar` 0 e `npm test` 0, 6.859 em 166 arquivos.

## As três opções que mudam o CI, para o Gabriel

**De onde se parte.** Medido: no PR 47, o CI levou 12 min 37 s. **Conta:** com o que o grupo já acrescentou e com esta change, perto de 11,3 min, porque os dois jobs mais longos ficam quase empatados:

| Job | PR 47, medido | Agora, conta |
| --- | --- | --- |
| Ponta a ponta, em serie | 11,9 min | 10,7 |
| Banco e painel | 8,8 | 9,9 a 10,3 |
| Ponta a ponta, larguras A | 7,3 | 7,3 ou um pouco mais |
| Painel, em serie | 6,1 | 6,5 a 7,1 |

O PR só termina quando o mais longo termina, e mais meio minuto do Verificacoes. Por isso, encurtar um dos dois primeiros, sozinho, quase não aparece.

| Opção | Tira do PR inteiro (conta) | Custo | Risco |
| --- | --- | --- | --- |
| 1. Dividir o "Ponta a ponta, em serie": com um banco falso por teste, ou, mais simples, em dois jobs | Sozinha, de 0,4 a 0,8 min | Em dois jobs: um job a mais e a conta das partes mudada. Com banco por teste: também um site por teste | Baixo em dois jobs: cada caso roda como hoje. Médio com banco por teste: testes juntos podem passar a falhar às vezes |
| 2. Uma terceira parte do painel, tirada da "Banco e painel" | Sozinha, 0 | Um job a mais, com outro banco e outra compilação, perto de 3 min de máquina | Baixo: a soma dos casos continua conferida |
| 1 e 2 juntas | **Perto de 3 min:** de 11,3 para perto de 8 | Os dois jobs a mais, numa change só | Baixo |
| 3. A instalação do navegador, com um prazo e uma segunda tentativa | 0 num dia comum. Nas 5 execuções lidas, de 29 a 31/12, foram 28 instalações: 27 de 15 a 94 s, e 1 de 19 min | Uma linha em cinco jobs | Baixo; um prazo curto demais reprovaria num dia lento |

**Recomendação:** a 1 em dois jobs, junto com a 2, numa change só. É a única que se sente em todo PR. A 3 pode ir junto, pelo custo pequeno. O banco falso por teste não compensa.

## revisor · 3ª passagem

**APROVADO.** Nenhum achado impede a entrega. Quatro melhorias opcionais, de texto ou registro:

1. `scripts/testar-painel/partes.mjs:2-5`: o cabeçalho diz que no computador a suíte "roda inteira, como sempre". A frase é de antes desta change. **Fica para a primeira tarefa da `estado-das-inscricoes`.**
2. `docs/EQUIPE-DE-AGENTES.md:42`: "uma ou mais vezes" pode ser lido como rodar o comando várias vezes. Melhor: "com um `--arquivo` por arquivo". **Idem.**
3. O caso de 50 cartões da 2.1 não tem vermelho próprio: é controle do que já valia, e o de 13 prova a mesma condição.
4. Os dois casos "sem `--arquivo`" da 3.1 também são controles do comportamento de antes, e não têm vermelho próprio.

**Não conferiu:** execução, contagens, tempos e pixels; as listas e imagens fora do repositório; o CI; os leitores de PDF.

## guardiao-appsec · 3ª passagem

**APROVADO.** Bloqueante 0 · alta 0 · média 0 · baixa 0 · informativa 2. Conferência completa. Os três "À espera, e não aceito" da §6 continuam sem aceite.

- **G-1** · AS-01 · informativa · confirmado · `docs/SEGURANCA.md:1136-1139`, contra `tests/painel/apoio-do-edital.ts:144` e `tests/painel/evento-fixo.ts:36`: o inventário não cita essas duas leituras do ambiente, que são de antes desta change. Uma pasta e um endereço, e não segredo. Critério: todo arquivo de `tests/painel/` com `process.env` aparece na §5, com o que lê. **Primeira tarefa da `estado-das-inscricoes`.**
- **G-2** · AS-09 · informativa · confirmado · `tests/painel/ultima-conferencia.sozinho.painel.ts:43-44`: no modo parcial, 0 links pedidos é aceito também quando o arquivo pedido é um que pede links, como o `recuperar.painel.ts`. A saída escreve "não conferido", e na suíte inteira e no CI a exigência vale. Critério, se o gestor quiser tratar: nesse caso, 0 reprova; ou o limite fica escrito onde o `--arquivo` é explicado. **Proposta: escrever o limite no README, na mesma tarefa.**

**Pedidos de comando:** as sete buscas de segredo neste relatório, depois do último registro. Rodam depois do archive, e a saída vai na entrega.

**Não verificado:** a versão final deste relatório; as outras três changes do grupo contra a `main`; o comando rodando de verdade.

## Líder técnico · 6.2

`npm audit` 0 vulnerabilidades · `npm run verificar` 0 · `npm test` 0, 6.859 em 166 arquivos · `npm run build` 0 · `openspec validate --all --strict` 25 de 25. Os de navegador rodaram antes das últimas correções, que mudaram só a frase de um erro, textos e um teste de barreira.
