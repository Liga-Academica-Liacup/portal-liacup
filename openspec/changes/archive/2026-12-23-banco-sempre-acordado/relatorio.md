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

Tarefas 3.1 a 3.4 e o teste da 4.1, em duas passagens (22 e 23/12/2026).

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
- **Estado final:** a suíte e2e inteira, o `test:banco:local`, o `npm test` e o `verificar` foram rodados pelo líder técnico (ver "5.1").
- **Passagem 2 (correções da revisão):** o site à parte não sobe com a 3005 ou a 3992 ocupada, e as respostas novas da virada do dia
  saem de um contador novo do banco falso (`comItens`) e são afirmadas: 0 e 0. `banco-com-falha` código 0, 8 de 8. Vistos vermelhos: um
  servidor alheio em cada porta, e o banco respondendo com itens na virada (6 e 2 respostas novas). A suíte inteira não foi repetida.
- **Passagem 3 (Q5 (a)):** a 3003 apaga `.next/cache/fetch-cache` antes de subir; a notícia guardada de outro banco aparecia sem a limpeza e não aparece com ela; `eventos-estados` código 0, 37 de 37.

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

### Implementação (22 e 23/12/2026)

**Interrupção.** O Gabriel pediu para desligar o computador em 23/12/2026 00:34. A passagem 1 do `qa-acessibilidade` parou com os testes
escritos, e o trabalho foi guardado no commit `2c71185`, com as três conferências em 0, 0 e 1. O que faltava rodar, rodei eu, abaixo.

**Ressalvas do item 8, fechadas** (`grep -n`): `src/lib/supabase/servidor.ts:35` e `navegador.ts:29` citam o `.env`; no `SEGURANCA.md`, a
`:224` e a `:231` do `escrever-no-banco.test.mjs` batem com o teste (o `spawnSync` e o `env:`).

**Leituras depois do `dev-dados` e do `qa-acessibilidade`, iguais às de antes:** índice vazio, `HEAD` `b4f1719`, 217 linhas em todas as
referências (a do `qa`, antes do commit), `main` remota no mesmo sha, conjunto `21128245` igual, `conferir-ambiente-local` com código 0.
Arquivos fora do escopo: nenhum.

**4.2, as medidas depois** (`medidas/depois.txt`; as de antes, em `hoje.txt`)

| O que | Antes | Depois | Critério |
| --- | --- | --- | --- |
| 20 visitas juntas à inicial, 6 casos | 40 pedidos | 2 | até 2, cumprido |
| Uma visita, maior tempo ocupado | mais de 13 s | 5,2 s | até 5,5 s, cumprido |
| **20 visitas juntas com o banco mudo**, até o último pedido fechar | mais de 13 s com a resposta vencida; 5,3 s sem nada guardado | **5,60 a 5,69 s**; 5,41 e 5,58 s | até 5,5 s, **não cumprido** |
| 2ª visita depois da falha | os mesmos pedidos da 1ª | 0 | 0, cumprido |
| Virada do dia com o banco fora | eventos somem | eventos ficam | cumprido |
| R2 desligada | 0 pedidos | 0 pedidos | 0, cumprido |

O número fora do critério foi medido 4 vezes, uma com outras medições em paralelo (5649 ms) e três sozinha (5602, 5687 e 5660 ms). O
relógio dessa linha começa quando as 20 visitas chegam. O pedido em si dura 5 s: no e2e, foi cancelado aos 5009 e 5017 ms. O resto é o
servidor começando a atender 20 visitas de uma vez, logo depois de subir: no mesmo roteiro, com o banco em 503, o último pedido
fecha aos 0,58 a 0,67 s. **O critério não mudou; a decisão é do gestor.**

**5.1, a conferência final**

- `npm test`: código 0, 3556 de 3556, em 75 arquivos. Antes, junto com mais duas suítes, 3 casos passaram do tempo limite.
- `npm run verificar`, `npm run banco:rls` (328 fatos) e `openspec validate --all --strict` (19 de 19): código 0.
- `npm run test:banco:local`: código 0, 405 de 405. `npm run test:banco`: código 0, 405 de 405, 433 células (rodado pelo `qa`).
- `npx playwright test --trace off --workers=4`: código 0, **894 passaram, 28 pulados**, axe 0, regra A `páginas verificadas: 6 de 6`.
  A primeira vez, com o paralelismo padrão, deu código 1: 12 casos passaram dos 30 s, 50 não rodaram. Nenhum dos 12 é
  de arquivo desta change, e o computador estava no modo silencioso, que reduz o processador. Nenhum limite nem teste mudou. Depois das correções
  da passagem 1 do `revisor`, a suíte inteira de novo: código 0, **894 passaram, 28 pulados**.
- `tests/e2e/retrato-da-r1`: sem diferença da `main`.
- `R2_PUBLICADA=true npm run test:desempenho`: código 0. 100, 100 e 100 nas 6 páginas da R1, e em `/noticias` e `/eventos`, 3 vezes cada. Na
  inicial com a R2 ligada, desempenho 100, 100 e **99**, com acessibilidade e SEO em 100; na `main`, 100 nas três. **Uma
  medida abaixo da `main`: critério não cumprido ao pé da letra.** Medida de novo, sozinha, 9 vezes: 100 nas 9. As doze estão aqui, e o
  gestor decide.
- Todos os eventos já passados, com o banco em 3 s: a 1ª visita sem os blocos, a 2ª com os últimos eventos (`medidas/depois.txt`).

**`revisor`, passagem 1 (23/12/2026): APROVADO COM RESSALVAS**, sem correção exigida antes do PR; 8 ressalvas. Corrigi 7: a medida com
todos os eventos passados, quatro frases do `SEGURANCA.md` e do README, a porta ocupada no site à parte e o número fixo no log da virada do
dia (as duas últimas, pelo `qa-acessibilidade`, passagem 2). Fica registrada a 8ª: o pedido é um só, mas cada visita que se junta a ele grava
a mesma resposta; inofensivo aqui, não medido na Vercel.

**`revisor`, passagem 2 (23/12/2026, contexto limpo): APROVADO COM RESSALVAS**, sem correção de código exigida antes do PR.

- R1: o desempenho 99 numa das três medidas da inicial com a R2 ligada é critério não cumprido ao pé da letra, e tem de ser dito assim.
- R2: `resposta-guardada.ts:47-55`: quem mudar coluna, filtro, ordem ou limite de uma consulta sem mudar o nome da lista recebe linhas
  antigas, porque a resposta guardada atravessa implantações. Hoje nada quebra. Falta o aviso no comentário e no README da pasta.
- R3: a mesma causa no e2e: uma resposta guardada de outro banco em `.next/cache` pode aparecer na 3003. Não reproduzido; o CI parte de pasta limpa.
- R4: `AgendaDaInicial.tsx:63` trata um estado que não acontece mais; inofensivo, e a tarefa 2.2 proíbe tocar no componente.
- R5: duas constantes exportadas sem uso fora do arquivo; o README da pasta não cita a pilha que o Next escreve no registro.

**`guardiao-appsec`, passagem 1 (23/12/2026, checklist inteiro): APROVADO COM RESSALVAS.** Bloqueante 0 · alta 0 · média 0 · baixa 2 ·
informativa 4. O achado da §3 da R2 (banco lento ocupando o servidor): **resolvido para a visita repetida e para as simultâneas**; o que
fica está dito na §3. A chave não leva nada de quem visita nem valor de segredo, conferido também no texto compilado.

- Achado 1 · AS-02 · baixa: a chave não distingue o banco (`resposta-guardada.ts:47-56`). Se o guardador da hospedagem não separasse os
  ambientes, a produção poderia mostrar os exemplos lidos pela prévia. Critério: provar que um banco nunca serve a resposta de outro; até lá,
  não ligar a `R2_PUBLICADA` em produção sem evidência de que o guardado de produção é separado do da prévia.
- Achado 2 · AS-03 · baixa, hipótese: o rótulo que o Next monta com o caminho e a busca da visita vai ao guardador; se um rótulo enorme fosse
  recusado, cada visita dessas perguntaria ao banco, ainda sob o pedido único e a pausa.
- Achado 3 · AS-06, AS-02 · informativa: esse rótulo não está dito na §3 do `SEGURANCA.md`; e, quando a R3 abrir a escrita, limitar no servidor
  o tamanho de `descricao` e `local` dos eventos.
- Achado 4 · AS-06 · informativa: com a resposta vencida e o banco fora, o Next escreve no registro a cada visita. Já dito na §3.
- Achado 5 · AS-09 · informativa, fora do diff: faltam no inventário da §5 `regra-a-r1-identica.spec.ts:227` e `banco-falso/subir.mjs:23`.
- Achado 6 · AS-02 · informativa: o teste interrompido no meio pode deixar na máquina o site à parte e a cópia do build.
- Pedidos P1 a P7 (padrões de chave, token, link da Vercel e chave privada neste relatório): código 1 e saída vazia nos sete.

**Sobre o achado 1, a documentação da Vercel** (`/docs/data-cache`, 14/12/2026, e `/docs/runtime-cache`, 15/12/2026, lidas em 23/12/2026): "Each
deployment environment (`production` or `preview`) uses its own cache". Ela não fala em separação por branch, diz que o guardado
atravessa implantações e que, no plano gratuito, os projetos da mesma equipe dividem o guardado. Isso responde à produção contra a prévia
pela documentação, e não por medida.

**Para a revisão e o gestor**

- O comentário de `LeituraDosEventos.tsx` ("uma consulta por visita, a da aba escolhida") ficou falso, e a tarefa 2.2 pede que nenhum
  componente mude. Não mudei.
- Com a resposta vencida e o banco fora, o próprio Next escreve no registro a cada visita, mesmo na pausa (48 linhas no teste, sem nada
  do banco). A camada escreve uma por pedido.

### Decisões do gestor antes da 3ª rodada do `revisor` (23/12/2026 11:35), literal

As questões, literais, estão na entrega `historico/2026-12-23-1120-banco-sempre-acordado-antes-da-3a-rodada.md`, na ponte: Q5, corrigir agora
quatro ressalvas, com a 3ª rodada do `revisor`; Q6, a medida de 5,60 a 5,69 s para o limite de 5,5 s; Q7, o desempenho 99 em 1 de 12.

> ## Decisões
>
> - **Q5 (a).** Corrija as quatro ressalvas. Estão autorizadas a 3ª rodada do `revisor` e a 2ª do `guardiao-appsec`, cada uma numa invocação nova e só sobre o diff desta rodada. A trava nova da §3 (o líder técnico registra a evidência da separação entre o guardado de produção e o de prévia antes de ligar a `R2_PUBLICADA` em produção) entra também na nota do lançamento da R2 que eu mantenho. Achado de texto que não bloqueia, nessas passagens, vira desvio no relatório, sem 4ª rodada.
> - **Q6 (a).** Aceito o 5,60 a 5,69 s das 20 visitas juntas com o banco mudo, registrado no relatório como critério não cumprido nesse caso, com a explicação: o pedido foi cancelado aos 5,01 s, e o resto é o servidor começando a atender as 20 visitas. O tempo limite continua em 5 s.
> - **Q7 (a).** Aceito o 99 em 1 de 12 como variação da medida, com o 100 em 9 de 9 da repetição no relatório.
> - **As pendências da sua seção 5** ficam anotadas por mim: o comentário de `LeituraDosEventos.tsx` e o estado sem uso de `AgendaDaInicial.tsx:63` para a próxima change que tocar os componentes; o limite de tamanho de `descricao` e `local` no servidor para a `seguranca-do-painel`. O primeiro e2e com 12 casos acima de 30 s, com a suíte inteira verde duas vezes depois, está aceito como desvio; o CI do PR confirma.
>
> ## O que fazer
>
> 1. Registre estas decisões no relatório, literais e com a data.
> 2. As correções da Q5, o `revisor` e o `guardiao-appsec` no diff delas, o archive, o PR, a prévia com o P23 em `/`, `/noticias` e `/eventos` (primeira e segunda visita) e a rotina do GitHub, como na 5.3.
> 3. O Portão 2 na ponte só com o CI do sha final já verde. Para.

**As correções da Q5:** o aviso do nome da lista, no comentário de `pedido-ao-banco.ts` e no README da pasta; o rótulo do Next, a separação dos
guardados e a trava, na §3 do `SEGURANCA.md`; as duas leituras de ambiente, na §5 (textos e comentário escritos pelo líder técnico); e a
limpeza da resposta guardada antes da 3003, pelo `qa-acessibilidade`, passagem 3. Nenhum comportamento do site muda.

**`revisor`, passagem 3 (23/12/2026, só o diff das correções): APROVADO COM RESSALVAS**, três, só de texto. As quatro correções conferem com o
código, a limpeza apaga só `.next/cache/fetch-cache` e nenhum teste ficou mais frouxo.

**`guardiao-appsec`, passagem 2 (23/12/2026, só o diff das correções): APROVADO COM RESSALVAS.** Bloqueante 0 · alta 0 · média 0 · baixa 1 ·
informativa 1. O que está escrito é verdade contra o código, e as correções não abrem risco. Pedidos P1 a P8 (padrões de chave,
token, link da Vercel e endereço de banco com senha neste relatório): código 1 e saída vazia nos oito.

**Desvios registrados sem 4ª rodada, como o gestor decidiu** (só de texto ou informativos, nenhum bloqueia):

- Guardião, achado 1 · AS-02 · baixa: a trava da §3 (evidência da separação dos guardados antes de ligar a `R2_PUBLICADA` em produção, e
  limpar o guardado ao trocar o projeto do banco) não está no roteiro "Lançar a R2" do `README.md:1099-1101`. **A corrigir antes do
  lançamento da R2.**
- Guardião, achado 2 · AS-02 · informativa, hipótese: `medir-desempenho.mjs` e `prints-do-site.mjs` sobem o site com a R2 sem limpar a
  resposta guardada, e a limpeza não roda se o Playwright reaproveitar um servidor já de pé na 3003.
- `revisor`: no README da pasta, "limite de uma consulta" é o da consulta ao banco, e não o de quem chama; no inventário da §5 falta o
  `process.env.CI` do `playwright.config.ts`, anterior à change.

Leituras depois das três passagens: árvore só com os cinco arquivos das correções, índice vazio, HEAD `ddbbd4f` igual ao remoto, 219 linhas em
`rev-list --all`, `main` remota `b4f1719`, sem PR, conjunto `21128245` igual, `conferir-ambiente-local` 0. Depois das correções:
`npm test` 0 (3556 de 3556), `npm run verificar` 0 e a suíte de ponta a ponta inteira, código 0, 894 passaram e 28 pulados.

### 5.3, o archive, o PR e a prévia com a R2 ligada (23/12/2026)

- **Archive:** `openspec archive` com código 0 (4 requisitos acrescentados, 8 alterados, em cinco specs); `openspec validate --all --strict` 0,
  18 de 18 (a change saiu da lista). **Commit:** `dc6f301efef1403cf77ef906b028dea174cf956d`, no PR 44. Antes dele: `conferir-ambiente-local` 0 · busca de
  segredo 0, 0 achados · busca do link da Vercel código 1, vazia. Antes do PR: busca de segredo 0, com o corpo já gravado; o segredo de
  proteção da Vercel, código 1 e vazio nos três commits da branch, na árvore e no índice (`main` local e remota iguais, `b4f1719`).
- **A prévia do commit**, pela API de deployments (só GET): 1 deployment, `8799369571`, `Preview`; 1 status, `success`,
  `vercel[bot]`, `2026-12-23T18:05:51Z`, host `portal-liacup-n2wkggpb1-liacup1.vercel.app` (forma conferida).
- **P23 em `/`, `/noticias` e `/eventos`,** igual nas três: `HTTP/1.1 200 OK` · `X-Robots-Tag: noindex` · `Content-Security-Policy` com
  `img-src 'self' data:`, `connect-src 'self'` e `frame-ancestors 'none'` · `Permissions-Policy` · `Referrer-Policy:
  strict-origin-when-cross-origin` · `Strict-Transport-Security: max-age=63072000` · `X-Content-Type-Options: nosniff` ·
  `X-Matched-Path` da própria rota.
- **O conteúdo, pelo corpo sem os scripts:** a inicial com 1 evento e 2 notícias, `/noticias` com 2 notícias, `/eventos` com 1 evento;
  um título de nível 1 em cada; nenhum aviso de indisponível, na primeira visita e na terceira.
- **Tempo até o primeiro byte**, em segundos, com 2 s entre as visitas e nesta ordem de páginas:

  | Página      | 1ª visita | 2ª visita | 3ª visita |
  | ----------- | --------- | --------- | --------- |
  | `/`         | 2,44      | 0,56      | 0,58      |
  | `/noticias` | 0,58      | 0,61      | 0,42      |
  | `/eventos`  | 0,56      | 0,42      | 0,58      |

  A 1ª da inicial é a primeira do servidor inteiro. As de `/noticias` e `/eventos` vieram depois dela, com o servidor já de pé, e `/eventos` usa
  a mesma lista guardada que a inicial; por isso não mostram diferença.
- **Rotina do banco acordado:** as três últimas execuções agendadas em `success` (21, 22 e 23/12/2026; a mais recente às 16:45 UTC).
- **Só se vê depois do merge, e fica para a change seguinte:** a primeira execução da agenda da Vercel, que só roda em produção.
- **Não medido na Vercel:** o banco lento, mudo ou pausado, e a separação dos guardados entre produção e prévia.

### Recusas da barreira nesta etapa

No Portão 1, três, todas de leitura ou de cópia de medida, nenhuma escrita no Git: um `gh api` do repositório, com outra leitura na mesma
linha (a do conjunto de regras foi refeita sozinha, na forma da lista); um `grep` de documentação cujo padrão citava o comando
(refeito com a ferramenta de busca); e a cópia das medidas, porque a mesma linha calculava o sha256 da configuração local. A
cópia foi refeita sem esse trecho, e o sha256 veio do `conferir-ambiente-local`. Na implementação, três, por texto de documento que
citava o comando: uma do `dev-dados` e duas minhas, as três refeitas com Edit.
