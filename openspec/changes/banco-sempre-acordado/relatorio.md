# Relatório — banco-sempre-acordado

## especificador

- **Artefatos:** `proposal.md`, `design.md`, `tasks.md` e `specs/` (`leitura-de-noticias-e-eventos`, `camada-de-dados`,
  `pagina-inicial`, `pagina-eventos`, `pagina-noticias`) · 12 requisitos (4 novos, 8 modificados) · 14 tarefas
- **Questões em aberto:** Q1 (a rotina), Q2 (os eventos na virada do dia), Q3 (o servidor com o banco lento) e Q4 (o aviso na
  tela); recomendo (b), (a), (a) e (a)
- **Apontado, e não preenchido:** hoje, com o site não publicado, `/noticias` e `/eventos` dão 307 em produção, e não 404; com uma
  leitura só de eventos, quatro casos do e2e perdem o objeto (design D7); a chave do `unstable_cache` leva o texto compilado da
  função, e uma implantação pode trocá-la (design, riscos)
- **Incompleto:** `openspec validate --strict` não foi rodado, porque este agente não roda comando

## dev-dados

Tarefas 2.1, 2.2 e 2.3, 22/12/2026. **Migrações:** nenhuma · **tabelas:** nenhuma · **tipos e políticas:** não tocados;
`banco:rls`, `banco:tipos:check` e a suíte de banco **não rodados**, 0 células de recusa verificadas nesta passagem.

- **Código:** `src/lib/supabase/pedido-ao-banco.ts` (novo: pedido único, 5 s, pausa, registro), `resposta-guardada.ts` (novo: o
  único com `unstable_cache`), `leitura.ts`, `servidor.ts`, `README.md`; `eventos/{dados,regras,tipos}.ts`, `noticias/dados.ts` e
  o comentário da rota da inicial. Listas: `eventos`, `noticias`, `noticias-liga`, `noticias-paliativos`.
- **Comandos:** `npm test` código 0, 3543 de 3543 em 74 arquivos · `npm run verificar` código 0 · nenhum componente mudado.
- **RP-12, contra o código da `main`** (cópia fora do repositório): 39 vermelhos de 118, entre eles 20 leituras juntas (20
  pedidos), o cancelamento por trás (o sinal nem chega ao pedido, com o `fetch` de verdade do Next), a pausa, a data para trás, a
  data no pedido, a virada do dia, o empate, o limite de 100 e as leituras de 3 e de 50.
- **RP-12, com a regra retirada**, para o que o código antigo já cumpria ou não tinha: 22 mutações na mesma cópia, 21 vistas
  vermelhas. Entre elas: guardar a 203, guardar a falha, linhas ou causa no erro, endereço na chave, pausa pela data, rejeição solta
  e inverter a lista. **Uma ficou verde:** a causa no erro de um pedido que rejeita, caminho que o cliente de verdade não usa (ele
  devolve a falha de rede como resposta). O teste lia mal a causa; corrigido, pegou a mesma falha na resposta com erro.
- **Site compilado**, com o roteiro de `medidas/` (parcial; não substitui a 4.2): 20 juntas, 2 pedidos nos 6 casos; último pedido
  fechado em no máximo 5,5 s (5496 ms, no limite do critério, com medições em paralelo); virada do dia com os eventos na tela; R2
  desligada, 0 pedidos; depois da falha em `/`, `/noticias` e `/eventos` fazem 0. No registro, 0 ocorrências do texto, do endereço e
  da chave do banco de mentira.
- **Achado na prova:** com falta de configuração, o rascunho deixaria o pedido preso em curso para sempre. O código não faz isso, e há
  teste.
- **Decisão minha:** uma categoria de registro a mais, `resposta guardada`, para defeito do cache ou da montagem não passar calado.
- **Para o `qa-acessibilidade`:** (1) fora do Next o `unstable_cache` lança, e `tests/banco/leitura-publica.test.ts` lê `indisponivel`
  em tudo até trocar `next/cache` por uma passagem direta; (2) ali, a pausa faz o segundo caso de eventos com o banco fora passar sem
  perguntar, e o estado atravessa os arquivos (`isolate: false`): reimportar o módulo por caso; (3) no e2e, não há mais `data_evento`
  no pedido, o limite é 100 e 50, e as contagens `1+n` e `porLado` perdem o sentido; (4) a pausa lê `performance.now()` a cada
  leitura, e a validade guardada usa a data.
- **Para o `guardiao-appsec`:** a chave é o nome da lista e o texto da função. À parte dela, o Next monta um rótulo de depuração com o
  caminho e a busca do endereço da visita, que entrega ao guardador da hospedagem; a camada não tem como tirá-lo, e o efeito na
  Vercel não foi medido. A linha do Next por trás traz também a pilha, com caminhos do servidor.
- **Incompleto:** o comentário de `LeituraDosEventos.tsx` ("uma consulta por visita, a da aba escolhida") ficou falso; não o mudei
  porque nenhum componente muda. Nada medido na Vercel.

## qa-acessibilidade

**PARCIAL**, interrompida em 23/12/2026 a pedido do líder técnico. Tarefas 3.1 a 3.4 e o teste da 4.1: escritas; **falta a suíte
e2e inteira**.

- **Novo:** `tests/barreiras/agenda-da-vercel.test.mjs`, `tests/e2e/banco-com-falha.spec.ts` (3.2 e 3.3), `tests/e2e/site-a-parte.ts`,
  `tests/e2e/banco-falso/relogio-de-teste.mjs`. **Mudado:** o banco falso, `r2-ligada.ts`, os specs de estados, `inicial-da-r2.ts`,
  `tests/banco/leitura-publica.test.ts` e o `playwright.config.ts` (projeto `banco-com-falha`, o último; os do WebKit viram
  dependência dos projetos em série).
- **Saíram 4 casos da inicial:** os anteriores em 503, em 3 s e mudos, e os dois lados em 1 s. **Entraram 3:** nenhum futuro, com
  os eventos em 503, em 3 s e mudos (indisponível, 1 consulta de eventos). O modo `anteriores-fora`, usado também nos testes sem
  JavaScript e dos painéis alargados, virou `sem-proximos-fora`, com as mesmas contagens. Saiu a contagem por lado.
- **Rodado, com o código da change** (e2e numa cópia fora do repositório, só os projetos citados): `banco-com-falha` código 0, 8 de
  8 · `noticias-estados` e `eventos-estados` 42 de 42 · teste da agenda 13 de 13, `endereços da agenda: 3 de 3` · `test:banco`
  código 0, 405 de 405, 433 células, na terceira execução (as duas primeiras, vermelhas, no achado 1).
- **Medido:** 20 visitas juntas, 1 pedido por lista, maior resposta 1639 ms (3 s), 168 ms (503) e 1593 ms (mudo) · pausa, 0 pedidos
  em 3 visitas por página, nas 3 páginas · virada do dia com o banco fora, evento do dia em "Próximos" às 23h59 e em "Anteriores"
  às 00h01, 0 respostas novas · por trás com o banco mudo, 20 de 20 com a lista, em até 188 ms, pedidos cancelados aos 5003 e 5007
  ms · registro, 283 linhas, 0 ocorrências do texto do banco, do conteúdo, do endereço e da chave · cópia do build apagada.
- **RP-12, mutações só na cópia, nunca no `src/` do repositório, todas vistas vermelhas:** sem o pedido único (20 e 20 pedidos); o dia
  na chave dos eventos (0 eventos às 00h01); sem a pausa (3 pedidos por lista); sem o cancelamento (2 pedidos abertos há mais de 8
  s); a causa no erro (texto do banco 20 vezes no registro); a falha dita como "nenhum evento" (os 3 casos novos); a inicial sem a
  pergunta à lista (regra A e 0 consultas). Suíte de banco: sem adiantar a pausa, 1 vermelho; sem trocar o `next/cache`, 14. Agenda:
  por conteúdo passado à função; a falta do arquivo, por pasta vazia, porque o `vercel.json` já existia.
- **Achado 1:** `vi.resetModules` na suíte de banco zera o contador de células; troquei por adiantar o relógio. E, depois de um
  vermelho no `zz-relatorio`, o Vitest passa a rodá-lo primeiro, e ele falha sempre: apaguei o cache de ordem em
  `node_modules/.vite/vitest`. **Achado 2:** a validade guardada conta por `performance.now()` contra a data da gravação, e não só pela
  data, como diz a seção `dev-dados`. Nenhum defeito achado em `src/`.
- **Não feito:** a suíte e2e inteira; a regra A com o código final (`páginas verificadas: 6 de 6`), vista só sob mutação; `npm test` e
  `npm run verificar` depois dos testes novos (rodei `eslint`, `prettier` e `tsc`, limpos, nos arquivos mudados).
  **`test:banco:local` não executado:** código 2, o Docker está parado.
- **Próximo passo:** com as portas 3000 a 3005 e 3990 a 3992 livres, `npx playwright test --trace off`; `npm test`; `npm run
  verificar`; com o Docker ligado, `npm run test:banco:local`; `git diff main --stat -- tests/e2e/retrato-da-r1` sem saída; e fechar
  esta seção. O sha256 de `git diff main -- src` tem de seguir `3a01d7af…40fe8`.

## Líder técnico

### Registro da inicio-com-agenda-e-noticias (item 1 do briefing)

Fonte: `historico/2026-12-22-2235-inicio-com-agenda-e-noticias-entrega-final.md`, na ponte (22/12/2026 22:35).

- PR 43 incorporado em 22/12/2026 21:17, com `headRefOid` `4adcd5d33451e1ac200f7913d5b4f6feafae3727`, igual ao sha aprovado;
  commit de merge `b4f17199176759dc17d2dc407af4af024d5aaa74`, pais `3911f55` e `4adcd5d`; base `main`.
- CI do push na `main`, execução `51206476276`, verde nos quatro jobs: `Verificacoes` 26m4s (887 passaram, 28 pulados) ·
  `Tipos do banco` 1m10s · `Build para a barreira da chave` 1m14s · `Chave fora do pacote` 10s.
- Aprovação do gestor, literal (`historico/2026-12-22-2120-inicio-com-agenda-e-noticias-portao-2-aprovado.md`): "**Portão 2
  aprovado pelo gestor no sha `4adcd5d33451e1ac200f7913d5b4f6feafae3727`** (PR 43)."
- Aval do Gabriel aos 26 prints finais da inicial, 22/12/2026 18:59, literal
  (`historico/2026-12-22-1900-inicio-com-agenda-e-noticias-aval-aos-prints.md`): "aprovo".

### A rotina de hoje e o que a documentação garante (item 2), lido em 22/12/2026

**As execuções do `Banco acordado`** (`gh run list --workflow banco-acordado.yml --limit 15`): 11, todas `success`, de 16/12 a
22/12; 7 pela agenda e 4 pelo botão. As da agenda começaram entre 15:04 e 19:31 UTC, para 09:23 UTC marcadas: de 5h41 a 10h08
depois.

**Supabase**, `https://supabase.com/docs/guides/platform/free-project-pausing`, sem data na página:

- Pausa: "if it does not receive sufficient user database activity over the past week".
- Quanto basta: "Typically a few user requests to the database each day over the previous week is enough." Vale também gerar
  atividade com chamadas à API do projeto, e visitar o projeto no painel.
- Aviso: um e-mail ao dono do projeto cerca de uma semana antes da pausa, e outro quando ela acontece.
- Volta: até 1 ano depois, pelo painel, com os dados e as configurações.
- Plano pago não pausa: Pro, "from $25/month" (`https://supabase.com/pricing`).
- Projeto pausado responde 540 (`.../troubleshooting/http-status-codes`, de 03/11/2026).

**O que isso garante:** nada com número fechado; "typically" é o termo da página. **O que indica:** as 3 leituras diárias da
rotina pela API são o caso descrito como suficiente. A página fala em pedidos ao banco, e não em linhas devolvidas: a leitura
com zero linhas também é um pedido. **Sobre o que ela não fala:** tarefa agendada dentro do próprio banco (o termo é
atividade "de usuário"). **Não provado:** que só a rotina segura o banco, porque houve migrações e painel aberto em 20 e 21/12.

**GitHub** (páginas "Disable and enable workflows", "Notifications for workflow runs" e "Events that trigger workflows", sem
data): em repositório público, a agenda é desligada depois de 60 dias sem atividade no repositório. As páginas não definem
"atividade" nem falam em aviso quando isso acontece. A agenda pode atrasar, e com carga alta a execução pode ser descartada. A
notificação vai a quem criou o fluxo, a quem mudou o `cron` por último ou a quem o reativou.

**Vercel:** agenda no plano gratuito, uma vez por dia cada, até 100, dentro da hora marcada, só na implantação de produção, sem
nova tentativa em falha, e as páginas não falam em aviso (`/docs/cron-jobs/usage-and-pricing`, 05/11/2026, e
`/manage-cron-jobs`, 11/12/2026, que a chamam de recurso legado, a migrar para "Schedules"). Uma função pode ocupar o servidor
por até 300 s (`/docs/functions/configuring-functions/duration`, 16/12/2026), e o trabalho depois da resposta conta nesse
limite. A resposta guardada sobrevive a uma implantação e pode ser descartada por falta de uso (`/docs/data-cache`,
14/12/2026). Limite de pedidos no firewall: uma regra no plano gratuito, por IP (`.../vercel-waf/rate-limiting`, 20/11/2026).

### As medidas (item 3), 22/12/2026

**Como.** O site compilado da `main` (`b4f1719`), com `next start`, numa cópia do build por medição, contra um banco de mentira
em `127.0.0.1` que responde 200, para o Next guardar. `ocupado` vai do começo da visita até o último pedido ao banco fechar.
"Vencido" é a resposta boa guardada há 10 minutos (a validade é de 5). Oito ou nove medições correram ao mesmo tempo, então os
milissegundos pequenos têm folga; os segundos e as contagens, não. Nada tocou produção nem o projeto de teste. Roteiro e saída
literal, inteira, em `medidas/` (`medir.mjs.txt`, `hoje.txt`, `prova.txt`).

**Hoje, por visita: resposta / servidor ocupado / pedidos ao banco**

| Banco | Inicial, nada guardado | `/noticias` e `/eventos`, nada guardado | Inicial, resposta vencida |
| --- | --- | --- | --- |
| 1 s | 1,2 s / 1,2 s / 2 | 1,1 s / 1,1 s / 1 | 0,1 s / 1,1 s / 2 |
| 3 s | 1,6 s / 3,1 s / 2 | 3,1 s / 3,1 s / 1 | 0,1 s / 3,1 s / 2 |
| 10 s | 1,6 s / 5,1 s / 2, a cada visita | 5,1 s / 5,1 s / 1, a cada visita | 0,1 s / **10,1 s** / 2 |
| 503 | 0,1 s / 0,1 s / 2, a cada visita | 0,1 s / 0,1 s / 1, a cada visita | 0,1 s / 0,1 s / 2, a cada visita |
| nunca responde | 1,6 s / 5,1 s / 2, a cada visita | 5,1 s / 5,1 s / 1, a cada visita | 0,1 s / **mais de 13 s** / 2, a cada visita |
| fora (porta fechada) | 0,1 s / 0,1 s / 0 chegam | 0,1 s / 0,1 s / 0 chegam | 0,1 s / 0,1 s / 0 chegam |

- **20 visitas juntas à inicial: 40 pedidos ao banco**, com nada guardado ou com a resposta vencida, no banco de 3 s, em 503 e mudo.
- **Sem evento futuro e com o banco em 3 s**, as duas leituras de eventos correm em série: a 2ª visita ainda sai sem eventos.
- **Achado novo, pior que o do briefing.** Com a resposta guardada e vencida, o Next atualiza por trás e **não leva o cancelamento
  de 5 s** (`next/dist/server/lib/patch-fetch.js:659-661` e `:679`, "don't pass through signal when revalidating"). O visitante
  recebe a página na hora, mas o pedido fica aberto enquanto o banco não responder: 10,1 s com o banco em 10 s, e ainda aberto
  aos 13 s com o banco mudo, um par a cada visita. Na Vercel, o teto seria o da função, 300 s (pela documentação, não medido).
- **As novas tentativas da biblioteca estão desligadas em toda a leitura pública:** no 503, 1 pedido por leitura nas três
  páginas, com resposta em 0,1 s.
- **A virada do dia, medida:** guardado hoje, relógio do servidor um dia à frente e banco fora. Eventos indisponíveis na inicial e
  em `/eventos`; notícias com a última resposta boa.
- **R2 desligada:** 0 pedido ao banco; `/noticias` e `/eventos` em 404.

**A prova da forma recomendada**, uma cópia do `src/` fora do repositório, compilada e medida com o mesmo roteiro (o trecho
central está em `medidas/prova-da-leitura.ts.txt`; é rascunho, não o código da change):

- **20 visitas juntas: 2 pedidos**, nos seis casos.
- **Servidor ocupado: no máximo 5,1 s, e só na primeira visita**; a seguinte, dentro de 30 s, 0 pedido e menos de 50 ms, nos casos
  em que o banco falha ou passa de 5 s.
- **Virada do dia com o banco fora:** os eventos continuam, na inicial e em `/eventos`.
- **Primeira visita da inicial:** 1,6 s, igual a hoje.
- **Custo visto:** com o banco sempre em 10 s, a resposta guardada não se renova mais, porque o pedido para em 5 s; o visitante
  segue com a última boa. Hoje ela se renovaria.
- **Limite da prova:** nas linhas `semfuturo`, o "eventos -" é do banco de mentira, que só devolve o evento passado quando a
  consulta pede os anteriores; não é defeito da forma.

**Não medido:** na Vercel; com o projeto do Supabase pausado de verdade.

### Ressalvas do item 8, conferidas no código

- `servidor.ts:35` e `navegador.ts:29` **já mandam para o `.env`**, e `mensagens-de-configuracao.test.ts` confere isso.
- O inventário da §5 do `SEGURANCA.md` **já diz** `:224` e `:231`, e as linhas batem com o teste.
- `AgendaDaInicial.module.css:15` e o `FraseComInstagram` só entram se a change tocar nos arquivos.

### Passagem 1 do `especificador` (Portão 1, 22/12/2026)

- **Leituras, antes e depois iguais:** índice vazio · `HEAD` `b4f17199176759dc17d2dc407af4af024d5aaa74` · `git rev-list --all`
  com 217 linhas · branch `claude/project-thread-hlm7pj` ausente no remoto · `main` remota
  `b4f17199176759dc17d2dc407af4af024d5aaa74` · conjunto `21128245` `active · 0 · never ·
  deletion,non_fast_forward,pull_request,required_status_checks`, `updated_at` igual · `conferir-ambiente-local` código 0.
- **`git status --porcelain`:** só `openspec/changes/banco-sempre-acordado/`. Arquivos fora do escopo: nenhum.
- **O que o agente deixou sem rodar, rodado por mim:** `openspec validate --all --strict` código 0, 19 de 19 ·
  `npm run formatar:check` código 0.

### Portão 1 aprovado pelo gestor (22/12/2026 23:40), literal

Fonte: `historico/2026-12-22-2340-banco-sempre-acordado-portao-1-aprovado.md`, na ponte. As questões Q1 a Q4, literais, estão no
`proposal.md`. **Decisão do gestor sobre a inicial:** o painel de indisponível no lugar do de nenhum evento, no caso descrito abaixo.

> **Portão 1 aprovado pelo gestor**, com a proposta de 14 tarefas na branch `claude/project-thread-hlm7pj`, sobre a `main` em `b4f1719`. Conferi a pasta da change no disco (proposta, design, tarefas, specs, `medidas/` e o `ambiente-decidido.txt`, que repete só a linha já decidida do `.claude/settings.local.json`) e o lado do GitHub (`main` remota em `b4f1719`, sem PR).
>
> ## Decisões
>
> - **Q1 (b).** A rotina do GitHub fica como está, e entra a agenda diária da Vercel abrindo `/`, `/noticias` e `/eventos`, uma vez por dia cada, sem rota nova, sem segredo e sem escrita. Use a chave `crons` do `vercel.json`, que a Vercel diz que continua valendo; o "Schedules" está em beta e fica fora. O README diz três coisas: que a Vercel chama os crons de legado e que a troca para `schedules` é só de configuração, quando ela pedir; que a agenda só lê o banco com a R2 ligada em produção; e que, na R5, os avisos do GitHub e o e-mail do Supabase têm de chegar a uma conta da liga. Esse último ponto vai também para a linha da R5 no PLANO.
> - **Q2 (a).** Uma leitura só dos eventos, sem data no pedido, com o limite de 100 e o teto de 50 por lista escritos na spec e no código. A troca dos 4 casos do e2e pelos 3 novos está aceita, com a lista dos que saíram e dos que entraram no relatório, como a 3.1 já diz.
> - **Q3 (a).** As três regras por lista, com o `unstable_cache` no lugar do cache do `fetch`, sem ligar o `use cache` no projeto. A chave do que se guarda não leva nada de quem visita nem valor de segredo; o `guardiao-appsec` confere isso na 5.2. Os limites ditos (vale por servidor, até 30 s de aviso a mais quando o banco volta, "Tentar de novo" repetindo o aviso nesse intervalo) estão aceitos.
> - **Q4 (a).** O item 7 está cumprido pelos estados já aprovados. Sem visual novo e sem prints.
> - **O caso que muda na inicial** (sem evento futuro e com a leitura falhando, aparece o painel de indisponível no lugar do de nenhum evento) está aceito por mim: os dois painéis já foram aprovados pelo Gabriel, e o novo comportamento diz a verdade sobre a falha. Registre no relatório como decisão do gestor; não precisa de print nem de aval dele.
> - **As ressalvas do item 8** que você achou resolvidas fecham sem tarefa, com a linha de cada uma conferida por `grep -n` no relatório.
>
> ## O que fazer
>
> 1. A 1.1 com estas decisões, literais e com a data, antes da primeira linha de código. Depois, as tarefas na ordem do `tasks.md`.
> 2. Na 4.2, número fora do critério vem a mim; não se ajusta o critério.
> 3. No máximo 2 rodadas por agente; a 3ª vem a mim antes de rodar.
> 4. No fim, o Portão 2 na ponte, só com o CI do sha final já verde. Para.

### Estado em 23/12/2026 00:40, com o trabalho parado a pedido do Gabriel (computador desligado)

- **Pronto:** 1.1; 2.1 a 2.3 (`dev-dados`, 1ª passagem; `npm test` 3543 de 3543 e `npm run verificar` com código 0, rodados por ele);
  `vercel.json`; README, PLANO, comentário do `banco-acordado.yml` e a §3 do `SEGURANCA.md` (4.3).
- **Leituras depois do `dev-dados`, iguais às de antes:** índice vazio, `HEAD` `b4f17199176759dc17d2dc407af4af024d5aaa74`, 217 linhas em
  `git rev-list --all`, `main` remota no mesmo sha, conjunto `21128245` igual, `conferir-ambiente-local` com código 0; só arquivos de `src/` e
  a pasta da change.
- **4.2, primeira medição** (`medidas/depois.txt`): 20 visitas juntas, 2 pedidos nos 6 casos; 2ª visita depois da falha, 0 pedidos; eventos na
  virada do dia; R2 desligada, 0 pedidos. **Um número fora do critério de 5,5 s:** com a resposta vencida, o banco mudo e 20 visitas juntas, o
  último pedido fechou em 5649 ms, contados da chegada das visitas, com outras medições em paralelo. As demais, até 5412 ms. Falta
  medir de novo sozinha; as duas vão ao gestor, e o critério não muda.
- **Falta:** terminar a passagem 1 do `qa-acessibilidade` (3.1 a 3.4 e a prova da 4.1); a §5 do `SEGURANCA.md` (linhas do inventário que o
  `qa` deslocar); 5.1 a 5.3.
- **Ressalva para a revisão e o gestor:** o comentário de `LeituraDosEventos.tsx` ("uma consulta por visita, a da aba escolhida") ficou
  falso, e a tarefa 2.2 pede que nenhum componente mude.

### Recusas da barreira nesta etapa

Três, todas de leitura ou de cópia de medida, nenhuma escrita no Git: um `gh api` do repositório, com outra leitura na mesma
linha (a do conjunto de regras foi refeita sozinha, na forma da lista); um `grep` de documentação cujo padrão citava o comando
(refeito com a ferramenta de busca); e a cópia das medidas, porque a mesma linha calculava o sha256 da configuração local. A
cópia foi refeita sem esse trecho, e o sha256 veio do `conferir-ambiente-local`.
