# Design · banco-sempre-acordado

## Contexto

O motivo e as questões estão na [proposta](proposal.md); os números, no [relatório](relatorio.md) e em `medidas/`. O texto supõe a
opção recomendada em cada Qn. O rascunho medido da D1 está em `medidas/prova-da-leitura.ts.txt`: é prova, não o código da change.

**Lido no repositório em 22/12/2026, na `main` `b4f1719`:**

- **A camada** (`src/lib/supabase/leitura.ts`) espera até 5 s e cancela o pedido. O cache é o do `fetch`, posto no cliente
  (`servidor.ts:94`), e o Next descarta o cancelamento quando atualiza por trás (`patch-fetch.js:659-661`).
- **O `unstable_cache`** (`next/dist/server/web/spec-extension/unstable-cache.js`) guarda tudo o que a função devolve, sem olhar o
  status do banco, e não guarda quando ela lança. A chave leva o texto compilado da função, além do nome da lista. Na falha por
  trás, o Next escreve no registro `revalidating cache with key: <chave>` e o erro. Fora do Next, ele lança.
- **Os eventos** são duas consultas, com a meia-noite de Brasília no endereço, e a inicial as faz em série.

## Decisões

### D1. As três regras da camada comum (Q3 (a))

Tudo por **lista**, com nome fixo: eventos; notícias; notícias de cada categoria. São 4 listas.

- **Um pedido de cada vez.** O pedido em curso fica na memória do servidor, e quem chega junto espera o mesmo. A `esperaMaxima`
  continua sendo de quem chama: quem se junta a um pedido espera até 1,5 s contado da própria chegada.
- **No máximo 5 s.** O tempo limite e o cancelamento ficam dentro do pedido compartilhado, e por isso valem também na atualização
  por trás.
- **30 s de pausa depois de uma falha.** Nesse intervalo ninguém pergunta: com resposta guardada, ela aparece; sem, `indisponivel`
  na hora. Vale para toda falha, também a de configuração.
- **O relógio da pausa só anda para a frente** (`performance.now()`), e não a data, que o servidor pode acertar para trás.
- O `after` continua, entregue como função, para o servidor esperar também a gravação da resposta.
- As regras valem por servidor. Entre dois servidores da Vercel, só a resposta guardada é comum.

### D2. O que se guarda

- **Só a resposta 200 do banco**, por 5 minutos, como o Next faz hoje. O `unstable_cache` não confere isso, então quem confere é a
  camada. O banco falso do e2e responde 203 de propósito: essa resposta serve à página e não é guardada.
- **Como a 203 chega à página sem ser guardada:** a função do cache lança um erro neutro, e as linhas vão por fora dele. Elas nunca
  viajam no erro, porque o Next escreve o erro no registro.
- **Falha nunca é guardada e nunca substitui a resposta boa**, que continua valendo depois dos 5 minutos enquanto a atualização
  falhar.
- O cliente de leitura pública deixa de pedir cache ao `fetch`, para a resposta ter um guardador só. `retry: false` fica.
- Guardam-se as linhas do banco, só com as colunas públicas. O resultado é montado a cada visita, como hoje.

### D3. O registro (AS-06)

- A linha fixa da camada continua, com o domínio, a categoria e o código. Ela sai **uma vez por pedido que falha**, e não por visita;
  a pausa não escreve linha da camada.
- **A linha do próprio Next**, na falha por trás, traz a chave do cache e o erro. Por isso a função do cache é pequena e não tem
  valor de variável no texto, e o erro leva só a categoria e o código. O teste lê a saída do site compilado e confere que não há
  mensagem do banco, conteúdo, endereço nem chave.
- Essa linha sai a cada visita com a resposta vencida, também durante a pausa. É volume de registro, não pedido ao banco.

### D4. Os eventos numa leitura só (Q2 (a))

- Publicados e não arquivados, por data do futuro para o passado, depois pela ordem da diretoria e pelo identificador, no máximo 100.
  O 100 é uma constante com nome, e o comentário diz o limite: com mais de 100 futuros publicados, os mais próximos somem.
- A divisão usa `inicioDoDiaEmBrasilia`, como hoje, na hora da visita e fora do cache.
- **Os próximos precisam da ordem inversa.** Inverter a lista trocaria a ordem da diretoria em eventos de mesma data. A forma é
  ordenar por data, com ordenação estável, que mantém o empate como o banco mandou. Assim a coluna `ordem` não entra no pedido, e a
  spec que limita as colunas continua valendo.
- O teto de 50 por lista e o limite pedido por quem chama continuam, aplicados depois da divisão.
- `listarEventosDaInicial` faz uma leitura. Some o caso "não há próximo, e não se sabe dos anteriores": a leitura responde por
  inteiro ou é `indisponivel`. O tipo não muda, só o comentário de `tipos.ts:34`, e nenhum componente muda.

### D5. As notícias

Uma leitura de 50 por lista, e o limite pedido corta depois. A inicial (3) e `/noticias` sem filtro (50) usam a mesma lista guardada.

### D6. A agenda da Vercel (Q1 (b))

- `vercel.json` novo, só com a agenda: `/` às 11h, `/noticias` às 17h e `/eventos` às 23h, horário universal (8h, 14h e 20h em
  Brasília). No plano gratuito, a execução cai dentro da hora marcada.
- Com a R2 ligada e as respostas vencidas, são 4 pedidos por dia ao banco: 2 da inicial e 1 de cada página.
- Nenhuma rota, segredo ou variável. As páginas são públicas, e a visita só lê.
- Antes do lançamento da R2, a visita não lê o banco: com o site não publicado, `/` é a página em construção e as outras dão 307;
  publicado e com a R2 desligada, dão 404.
- Um teste de barreira confere que cada endereço da agenda está na lista única de páginas, que são três, uma vez por dia cada, em
  horas diferentes, e que o arquivo não traz mais nada.
- A rotina do GitHub não muda. Só o comentário do `banco-acordado.yml` passa a citar o que a documentação diz, sem mudar a linha do
  `cron` nem o número de linhas. Continua não medido que a leitura evita a pausa.

### D7. Os testes

| O que | Onde | Vermelho antes |
| --- | --- | --- |
| pedido único, 5 s por trás, pausa, só 200 guardada, registro | unidade | contra o código de hoje |
| uma leitura de eventos, a divisão, o empate de data, o limite de 100 | unidade | contra o código de hoje |
| 20 visitas juntas, a pausa e "Tentar de novo" dentro e fora dela | e2e, em série | sem a regra, só na máquina |
| virada do dia com o banco fora; atualização por trás com o banco mudo; registro | e2e, site à parte | contra a data no pedido e sem o limite |
| regra A | e2e, R2 desligada | sem a pergunta à lista |

- **O relógio de teste.** A pausa atrapalharia a troca de modos do banco falso. O `iniciar-site-com-r2.mjs` carrega, antes do site, um
  módulo de `tests/` que adianta a data e o relógio da D1 quando o teste pede. Nada disso existe em `src/`: nem variável, nem atalho.
  O teste adianta o relógio antes de cada visita que tem de perguntar de novo, e as contagens exatas de hoje continuam exatas.
- **O site à parte.** A virada precisa de resposta guardada, e portanto de um modo do banco falso que responda 200. No servidor da
  3003, ela ficaria guardada e contaminaria os outros testes. Esse caso roda por último, em série, num site com cópia do build e
  cache próprios, apagados no fim.
- **O banco falso** passa a entender a consulta de eventos sem data. A contagem por lado sai, porque não há mais lado na consulta.
- **Quatro casos da inicial saem**, com os modos deles: os anteriores em 503, em 3 s, mudos, e os dois lados em 1 s. A segunda leitura
  não existe mais. No lugar entram, sem evento futuro, o banco em 503, em 3 s e mudo: indisponível e 1 consulta de eventos. Nenhuma
  outra conferência é retirada, e o CI não é afrouxado.
- **Fora do Next o `unstable_cache` lança.** Os testes de unidade e o `tests/banco/leitura-publica.test.ts` trocam só esse módulo por
  uma passagem direta. Sem isso, a suíte de banco leria `indisponivel` em tudo.

### D8. Os documentos

- `README.md`: em "Quando o site fica esquisito num domingo", a pausa de 30 s e o aviso já entregue (`:704-706` e `:780`); o que a
  documentação diz hoje (`:720-724`); a agenda da Vercel, como ver e como desligar; os 60 dias, com a da Vercel seguindo; e a R5: os
  e-mails do Supabase e do GitHub têm de chegar a uma conta da liga.
- `SEGURANCA.md`: §3 da R2, o achado de `:277-279` resolvido, com o que fica (vale por servidor), e a superfície nova, a agenda da
  Vercel; versão nova. A §5 só se linhas do inventário se deslocarem.
- PLANO §7: o que foi entregue e a migração futura para "Schedules". `src/lib/supabase/README.md`: as três regras.

### D9. Quem entra

| Quem | Escreve |
| --- | --- |
| `dev-dados` | `src/lib/supabase/`, os `dados.ts` com os testes, e os comentários de `eventos/tipos.ts` e da rota da inicial |
| `qa-acessibilidade` | `tests/` e o `playwright.config.ts` |
| Líder técnico | documentos, `vercel.json`, o comentário do `banco-acordado.yml`, as medidas e o `relatorio.md` |
| `revisor`, `guardiao-appsec` | nada; o guardião com o checklist inteiro |

O `dev-frontend` não entra, porque nenhum componente muda. O `guardiao-visual` também não: nenhum visual nem texto de tela muda, e os
estados mostrados são os que o Gabriel já aprovou.

## Riscos e contrapartidas

- **Não medido:** nada disto na Vercel, nem com o Supabase pausado de verdade. As medidas são locais, contra um banco de mentira.
- [A agenda da Vercel falhar em silêncio] → a rotina do GitHub avisa enquanto ativa, e o Supabase escreve antes da pausa.
- [O `unstable_cache` sair numa versão futura do Next] → a versão está presa, e o uso fica num arquivo só.
- [Uma implantação mudar o texto compilado da função, e com ele a chave do cache] → a primeira visita pergunta de novo; só com o
  banco fora nessa hora as listas ficariam indisponíveis.
- [Uma falha passageira virar 30 s de aviso] → só sem resposta guardada, e só naquele servidor.
- [No e2e, uma visita se juntar ao pedido de outro teste em paralelo e não contar consulta] → o `qa-acessibilidade` confere as
  contagens dos projetos que correm em paralelo (`noticias.spec.ts:314`) e, se preciso, as leva para a série, sem afrouxar.

## Plano de implantação

Merge com a R2 desligada em produção: para o visitante nada muda. A agenda da Vercel entra com a implantação do merge e só passa a
ler o banco no lançamento da R2. A primeira execução dela é registrada na change seguinte; a primeira leitura do banco por ela,
depois do lançamento. Para voltar atrás, reverter o merge.
