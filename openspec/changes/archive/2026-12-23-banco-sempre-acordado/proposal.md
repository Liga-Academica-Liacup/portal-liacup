# Proposta · banco-sempre-acordado (R2-6)

14 tarefas, uma sessão. Se não couber, vale a divisão do briefing: os itens 5 e 6 (o site de pé com o banco ruim) primeiro; a
agenda da Vercel e a documentação dela (tarefa 4.1 e parte da 4.3) depois.

## Por quê

É a última change da R2 antes do lançamento dela. O banco do plano gratuito pausa com pouco uso, e a rotina que o mantém em uso
para sozinha se o repositório ficar 60 dias sem atividade. E as medidas de 22/12/2026 (`relatorio.md`) mostram o que falta para o
site aguentar o banco lento ou fora:

- **20 visitas juntas à inicial fazem 40 pedidos ao banco**, com nada guardado ou com a resposta vencida.
- **Achado novo:** com a resposta vencida, a atualização por trás não respeita os 5 s. Com o banco mudo, o servidor ainda estava
  ocupado aos 13 s, a cada visita.
- **Na virada do dia, com o banco fora, os eventos somem**, e as notícias continuam.

## Regras desta change

- **A. Com a R2 desligada, nada muda:** a inicial idêntica, 0 consultas ao banco, `/noticias` e `/eventos` em 404.
- **B. Nenhuma escrita em produção, nenhuma conta, nenhum dado pessoal.** Sem migração, sem segredo e sem variável nova.

## O que muda

1. **O banco em uso** (Q1): a rotina do GitHub fica como está, e uma agenda diária na Vercel abre três páginas do site.
2. **Os eventos na virada do dia** (Q2): uma leitura só, sem data no pedido; o site separa próximos e anteriores na hora da visita.
3. **O servidor protegido** (Q3): um pedido por vez para cada lista, no máximo 5 s, e 30 s de descanso depois de uma falha.
4. **O aviso na tela** (Q4): nada novo; os estados já aprovados cumprem o item.
5. **Os documentos:** README, `SEGURANCA.md` e PLANO.

## Critérios de aceite

1. As medidas do `relatorio.md` repetidas com o código da change, no banco lento (1, 3 e 10 s), em 503, mudo e fora:
   - 20 visitas juntas à inicial: no máximo 2 pedidos ao banco (hoje, 40);
   - servidor ocupado por no máximo 5,5 s, também na atualização por trás (hoje, mais de 13 s);
   - depois de uma falha, a visita seguinte, dentro de 30 s, faz 0 pedidos;
   - a inicial para de esperar em 1,5 s. A resposta inteira foi medida em 1,6 s, hoje e na prova.
2. Teste no site compilado: guardada a resposta, passada a meia-noite de Brasília e com o banco fora, os eventos continuam, e o de
   ontem sai de "Próximos".
3. A rotina do GitHub vista verde, e as três páginas da agenda respondendo. A primeira execução da agenda da Vercel só existe
   depois do merge: fica registrada na change seguinte.
4. Com a R2 desligada: a inicial igual ao retrato e 0 consultas.
5. E2e com axe 0 e Lighthouse sem perder nota; `npm run verificar`, `npm test`, `npx playwright test`, `npm run test:banco`,
   `npm run test:banco:local`, `npm run banco:rls` e `npx --no-install openspec validate --all --strict` com código 0.

## PEDE AO GABRIEL

Nenhum passo em painel nem em produção, e nenhum print: nada visual muda.

## Questões para o Portão 1

**Q1. A forma definitiva da rotina.** A documentação do Supabase, lida em 22/12/2026, diz que "a few user requests to the database
each day" costumam bastar, e não garante número. Ela conta pedidos, não linhas: ler algo "que exista sempre" não muda nada.

| Opção | Custo e risco | 60 dias de repositório parado | Quem sabe se falhar |
| --- | --- | --- | --- |
| (a) Só a rotina de hoje | nenhum custo; o risco é a coluna ao lado | para em silêncio | GitHub, a quem cuida da agenda; depois dos 60 dias, só o Supabase |
| (b) A de hoje, mais uma agenda diária na Vercel | um arquivo pequeno; recurso que a Vercel chama de legado, a migrar para "Schedules" | a da Vercel segue | GitHub, enquanto ativa, e o e-mail do Supabase; a da Vercel não avisa |
| (c) Tarefa dentro do banco | migração em produção; a documentação fala em atividade "de usuário" e não diz se esta conta | segue | ninguém além do Supabase |
| (d) Só as visitas, depois do lançamento | nada a manter; sem garantia num semestre parado | não depende do repositório | ninguém além do Supabase |
| (e) Plano Pro do Supabase | a partir de 25 dólares por mês; gasto é decisão do Gabriel | não pausa | não se aplica: é a única com garantia escrita |

- Na (b), a agenda abre `/`, `/noticias` e `/eventos`, uma vez por dia cada, em horas diferentes. Sem rota nova, sem segredo e sem
  escrita. Com a resposta guardada vencida, a visita faz o site perguntar ao banco, como a de qualquer pessoa. Entra em vigor com a
  implantação do merge.
- **Limite da (b):** ela só lê o banco com a R2 ligada em produção. Até lá, quem segura é a rotina do GitHub.
- O e-mail do Supabase sai cerca de uma semana antes da pausa, para o dono do projeto. Em qualquer opção, na R5 esse e-mail e o do
  GitHub têm de chegar a uma conta da liga, e o README passa a dizer isso.
- Recomendo (b), porque é a única sem gasto e sem passo em produção que continua com o repositório parado.

**Q2. Os eventos com o banco fora na virada do dia.**

- (a) Uma leitura só, sem data: os 100 eventos publicados de data mais recente, do futuro para o passado, divididos pelo site pela
  meia-noite de Brasília. A resposta guardada vale para as duas abas e para a inicial, que deixa de fazer duas leituras em série ·
  custo: com mais de 100 eventos futuros, os mais próximos sumiriam; com mais de 50 futuros, "Anteriores" mostra menos de 50. O
  limite fica escrito na spec e no código. Quatro casos do e2e, os dos anteriores fora, lentos ou mudos, perdem o objeto, porque
  não há mais segunda leitura (design D7).
- (b) Duas leituras, com a data arredondada ao mês · custo: a guardada ainda perde a validade no dia 1º.
- (c) Duas leituras com nome fixo no cache · custo: na virada, o evento de ontem some das duas listas até a resposta se renovar.
- Recomendo (a), porque acaba com o problema em qualquer dia, e não se espera que a liga tenha 100 eventos marcados à frente.

**Q3. O servidor com o banco lento.**

- (a) Três regras, por lista (eventos, notícias, notícias de cada categoria): um pedido de cada vez, e quem chega junto espera o
  mesmo; no máximo 5 s, também por trás; depois de uma falha, 30 s sem perguntar, com a última resposta boa ou, sem ela, o aviso na
  hora. A inicial e `/noticias` usam a mesma lista guardada · custo:
  - vale por servidor, e a Vercel pode ter mais de um;
  - quando o banco volta, até 30 s de aviso a mais, e "Tentar de novo" nesse intervalo repete o aviso;
  - com o banco sempre acima de 5 s, a resposta guardada não se renova, e o visitante segue com a última boa;
  - troca o cache do `fetch` pelo `unstable_cache` do Next, porque o do `fetch` descarta o cancelamento por trás. Na versão 16, a
    documentação indica o `use cache` para a maioria dos casos, mas ligá-lo muda o projeto inteiro.
- (b) Só reduzir o tempo limite, de 5 para 3 s · custo: não reduz os pedidos nem alcança a atualização por trás.
- (c) Limite por IP no firewall da Vercel · custo: passo do Gabriel no painel, com uma regra só no plano gratuito, que o formulário
  da R4 vai precisar; e não resolve muitas pessoas ao mesmo tempo.
- Recomendo (a), porque na prova os 40 pedidos viraram 2, e o servidor ficou ocupado por no máximo 5,1 s, só na primeira visita.

**Q4. O aviso de indisponibilidade na tela (item 7).**

- (a) Cumprido pelos estados já aprovados de `/noticias`, `/eventos` e da inicial; nenhum visual nem texto novo, logo sem prints ·
  custo: nenhum.
- (b) Avisar também quando o conteúdo mostrado é o guardado · custo: texto e visual novos, com aval do Gabriel, para um atraso que
  quem visita não percebe.
- Recomendo (a). O aviso do formulário é da R4, e o do painel, da R3.

## Para o gestor saber

- **Hoje, com o site não publicado, `/noticias` e `/eventos` respondem 307 em produção**, e não 404: o 404 vale com o site publicado
  e a R2 desligada. Nos dois casos, a agenda não lê o banco.
- **As ressalvas do item 8 já estão resolvidas** no código: `servidor.ts:35`, `navegador.ts:29` e o inventário da §5. Sem tarefa.
  `AgendaDaInicial.module.css` e `FraseComInstagram` não são tocados.

## Fora de escopo

O lançamento da R2 (variáveis em produção, `R2_PUBLICADA`, a chave secreta fora do `.env`, os textos da liga), o painel e qualquer
conta (R3), o formulário (R4), o plano pago, regra no firewall, qualquer conteúdo real, migração e `.claude/`.

## Capacidades

- **`leitura-de-noticias-e-eventos`:** 3 requisitos novos e 2 modificados.
- **`camada-de-dados`:** 1 novo (a agenda da hospedagem). Os da rotina do GitHub não mudam.
- **`pagina-inicial`:** 3 modificados (uma leitura de eventos no lugar de duas).
- **`pagina-eventos`:** 1 modificado; **`pagina-noticias`:** 2 ("Tentar de novo" dentro dos 30 s).

## Impacto

- **Código:** `src/lib/supabase/`, os `dados.ts` de eventos e notícias, dois comentários, `vercel.json` (novo) e `tests/`. Nenhuma
  dependência nova e nenhum componente mudado.
- **Documentos:** `README.md`, `SEGURANCA.md`, PLANO e um comentário do `banco-acordado.yml`.
- **Guardião:** checklist inteiro (`src/lib/supabase/`, `vercel.json`, `.github/` e `tests/banco/` estão na lista do gatilho).
