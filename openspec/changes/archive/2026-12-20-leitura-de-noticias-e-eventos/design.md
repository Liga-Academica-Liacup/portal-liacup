# Design · leitura-de-noticias-e-eventos

## Contexto

O motivo e as questões estão na [proposta](proposal.md). O texto abaixo supõe a opção recomendada em cada Qn. Onde outra
opção muda o trabalho, a decisão diz o que muda.

**Lido no código em 20/12/2026, na `main` `8aacc50`:**

- **`src/features/noticias/dados.ts`.** `listarNoticiasPublicadas` usa o cliente de leitura pública (chave publicável, com
  `revalidate: 300` no `fetch`). Filtra publicado e não arquivado e ordena só por `data_noticia`. Não tem limite. No erro,
  registra a mensagem do banco no log e devolve `[]`. `listarNoticiasArquivadas` usa o cliente de servidor, também com a
  chave publicável e sem sessão, e por isso, segundo o próprio comentário, devolve sempre vazio. As duas descartam endereço
  que não é `https://` (`regras.ts`, `enderecoSeguro`). Nada em `src/app` importa `features/noticias`.
- **Não existe `src/features/eventos/`.**
- **Toda página é montada a cada pedido.** O layout raiz chama `connection()` por causa do nonce. O interruptor
  (`src/proxy.ts`) responde antes de qualquer página: com o `SITE_PUBLICADO` desligado, nenhuma página roda em produção.
- **Os clientes** (`src/lib/supabase/servidor.ts`) lançam erro se faltar o endereço ou a chave pública.
- **Banco.** O público lê, por coluna (0016), em `noticias`: `id, titulo, resumo, corpo, imagem_url, link_externo,
  data_noticia, publicado, arquivado, criado_em, alterado_em, ordem`; em `eventos`: `id, titulo, descricao, data_evento,
  local, inscricao_url, publicado, arquivado, criado_em, alterado_em, ordem`. O `autor_id` não é concedido. A política
  (0009) mostra ao público só `publicado and not arquivado`. A 0015 aceita só `https://` nos endereços. `data_noticia` é
  `date`; `data_evento` é `timestamptz`, e o comentário da 0002 manda calcular o "passado" na leitura, em `regras.ts`, por
  função pura.
- **Dados de exemplo.** O `supabase/seed.sql` traz as notícias 301 a 303 e os eventos 401 e 402 marcados [EXEMPLO], com
  datas fixas: o evento "futuro" é `2027-03-20`, e envelhece. A data sem fuso num `timestamptz` vira meia-noite no fuso da
  sessão do banco (UTC), que são 21h do dia anterior em Brasília. O arquivo é citado por `supabase/config.toml` (comentário;
  `[db.seed]` está desligado), `scripts/banco-local.mjs`, `scripts/escrever-no-banco.mjs` e `/funcoes.mjs`,
  `tests/barreiras/dados-iniciais.test.mjs` e `escrever-no-banco.test.mjs`, o `ci.yml` (comentário), o `README.md` e o
  `supabase/README.md`.
- **Molde.** `src/features/exemplo/` (dados em memória) e `src/lib/validacao/exemplo.ts` não são importados por ninguém.
- **Suíte de banco.** `vitest.banco.config.mts` já inclui `tests/banco/**/*.test.ts`, pasta que ainda não existe. Os
  clientes de teste (`tests/politicas/clientes.ts`) só leem o projeto de teste ou o banco local, por uma lista fechada de
  três variáveis.
- **Documentação do Next 16.4.6** (`node_modules/next/dist/docs/`): o `'use cache'` exige ligar o `cacheComponents` no
  `next.config.ts`. O `unstable_cache` está no guia "Caching (Previous Model)". No `fetch`, "Only responses with a `200`
  HTTP status code are stored".

**Não medido, e fica dito:**

- Com a Q1 (a): se o Next serve a resposta vencida quando a nova consulta falha, e se o pedido com o cabeçalho da chave
  entra no cache de dados numa página montada a cada pedido. Quem mede é a primeira página que ler o banco, porque esta
  change não cria página.
- Que projeto do banco as prévias da Vercel usam (painel do Gabriel).

## Objetivos e não objetivos

- **Objetivo:** uma camada que as três páginas da R2 importam sem precisar saber de banco, de fuso nem de erro de rede.
- **Não objetivo:** tela, cache novo, paginação, categoria, leitura do painel.

## Decisões

### D1. O resultado da leitura

Um tipo comum, em `src/lib/supabase/`, ao lado do `ResultadoDeEscrita` que já existe:

```ts
type ResultadoDeLeitura<T> = { situacao: 'disponivel'; itens: T[] } | { situacao: 'indisponivel' }
```

- `disponivel` com `itens: []` é "nenhum item". `indisponivel` é "o banco não respondeu como devia". A página decide o
  que mostrar em cada caso. A tela do aviso é da `banco-sempre-acordado`.
- **Viram `indisponivel`:** o banco responde com erro (qualquer código, inclusive chave recusada e projeto pausado); o
  pedido não chega (rede); o banco não responde em **5 segundos**; falta o endereço ou a chave pública (o cliente lança, e
  a camada pega).
- **A leitura nunca lança.** Todo caminho é pego dentro da função.
- **O resultado não leva texto do banco.** O log do servidor leva uma linha fixa, com o domínio, a categoria (`resposta do
  banco`, `rede`, `tempo esgotado` ou `configuração ausente`) e, se houver, o código da resposta. Não leva a mensagem nem
  o conteúdo, e nenhum valor de variável.
- O tempo limite de 5 segundos é desta change. Se a `banco-sempre-acordado` precisar de outro, ela muda.

### D2. As notícias

- `listarNoticiasPublicadas({ limite })` devolve `ResultadoDeLeitura<NoticiaPublica>`.
- **Colunas pedidas:** `id, titulo, resumo, imagem_url, link_externo, data_noticia`, as do cartão (PLANO: "lista, filtro
  por categoria e cartão com link externo"). Não vai `corpo`: não há página de notícia aberta. Se a `pagina-noticias` precisar,
  ela acrescenta.
- **O que sai:** o tipo `NoticiaPublica` de hoje, montado campo a campo, então coluna a mais que o banco mande não sai.
  Endereço que não é `https://` sai como vazio.
- **Filtro:** `publicado = true` e `arquivado = false`, mesmo com a política filtrando também (o filtro documenta a
  intenção; a política protege).
- **Ordem:** `data_noticia` decrescente, depois `ordem` crescente (1 primeiro, como no painel e nos dados de exemplo),
  depois `id`. O `id` não está no briefing: entra só para a ordem ser sempre a mesma em empate total, o que os testes
  precisam.
- **Limite:** parâmetro obrigatório, inteiro, de 1 a um teto de 50. Acima do teto vale o teto. Menor que 1 ou não inteiro
  é erro de programação e lança antes de qualquer pedido; a página passa uma constante, e o teste dela pega. Quantas
  notícias cada página mostra é decisão das changes das páginas.
- **`listarNoticiasArquivadas` sai.** É leitura do painel (F16, R3). Sem sessão, devolve sempre vazio, e no erro também
  devolvia vazio. A R3 escreve a dela, com o cliente da sessão. Os casos dela em `dados.test.ts` saem junto.

### D3. A forma de leitura (Q1 (a))

- As duas features usam `criarClienteDeLeituraPublica`, com o cache de dados de 300 segundos que ele já tem. Nenhuma
  configuração de rota muda.
- O que fica no cache é só a resposta do banco. A data de hoje, a fronteira dos eventos e a montagem do resultado rodam a
  cada chamada, fora do cache. Por isso um evento passa para anteriores no dia certo, mesmo com a resposta guardada.
- Em (c), o cliente passa a ser `criarClienteDeServidor`, sem cache. Em (b), entra uma decisão nova de cache e a regra de
  nunca guardar o `indisponivel`. Em (d), a change para: desfazer o nonce é outra change.

### D4. Os eventos

- Duas funções, uma consulta cada: `listarProximosEventos({ limite, agora? })` e `listarEventosAnteriores({ limite,
  agora? })`, cada uma devolvendo `ResultadoDeLeitura<EventoPublico>`. A home só precisa dos próximos; a página de eventos
  chama as duas. Se uma falhar e a outra não, a página decide.
- **Colunas:** `id, titulo, descricao, data_evento, local, inscricao_url`. `EventoPublico` = `{ id, titulo, descricao,
  dataEvento, local, inscricaoUrl }`. `inscricao_url` que não é `https://` sai vazio.
- **Fronteira (Q2 (a)):** `regras.ts` tem a função pura `inicioDoDiaEmBrasilia(agora)`. Ela devolve o instante da
  meia-noite de hoje no fuso `America/Sao_Paulo`, pela base de fusos do Node, sem −3 fixo, para valer mesmo se o horário
  de verão voltar. Próximos: `data_evento >= fronteira`, crescente, depois `ordem`, depois `id`. Anteriores:
  `data_evento < fronteira`, decrescente, depois `ordem`, depois `id`. Com a Q2 (b), a fronteira é o próprio `agora`, e a
  função pura passa a ser só a comparação.
- `agora` é parâmetro opcional (padrão: o relógio). Os testes passam um instante fixo. Isso é o que deixa a virada do dia
  testável contra o banco real.
- Mesmo limite e mesmo teto das notícias. O briefing pede limite só nas notícias; nos eventos ele entra porque os anteriores
  só crescem.
- Filtro publicado e não arquivado, como nas notícias.

### D5. Uma feature não importa a outra

- `enderecoSeguro` passa de `features/noticias/regras.ts` para `src/lib/utils/`, porque eventos precisa dela, e uma
  feature nunca importa de outra. O comportamento não muda, e os casos de hoje vão junto.
- `ResultadoDeLeitura` e o tempo limite ficam em `src/lib/supabase/`, porque valem para as duas.

### D6. Os testes da camada

| O que | Onde | Como o banco aparece | Vermelho antes |
| --- | --- | --- | --- |
| filtro, colunas, ordem, limite, `https`, as quatro formas de `indisponivel`, nunca lança, sem texto do banco, sem o cliente de serviço | `src/features/*/dados.test.ts` | cliente falso, pela troca do módulo dos clientes; o cliente de serviço falso falha o teste se for chamado; o "não responde" é um `fetch` que nunca termina, com relógio falso | contra a leitura de hoje (notícias) e contra o módulo ausente (eventos) |
| a fronteira do dia | `src/features/eventos/regras.test.ts` | nenhum | módulo ausente; e uma versão errada que usa o dia UTC, vermelha no caso das 22h de Brasília |
| rascunho e arquivada fora, ordem, limite, colunas, ontem e amanhã nos dois lados da virada, banco fora | `tests/banco/` | o banco local (`test:banco:local`) e o projeto de teste (`test:banco`), lidos com a chave publicável de teste; o "banco fora" é um cliente com endereço da própria máquina numa porta fechada | as leituras ainda não existem, ou fazem o que faziam (sem limite, sem ordem, `[]` no erro) |

- **Na suíte de banco**, a camada recebe o cliente anônimo de teste pela troca do módulo dos clientes, no próprio teste.
  Assim a lista fechada de variáveis dos testes de política não muda, e a assinatura pública da camada não aceita cliente
  de fora. Quem chama a camada não consegue passar o cliente de serviço.
- As linhas da suíte de banco são criadas e apagadas por ela, com o cliente de serviço de teste, só na preparação e na
  limpeza. Elas ficam num ano distante (por exemplo, 2031), com o `agora` no mesmo ano, para as linhas de exemplo e as da
  diretoria nunca entrarem entre elas.
- **Os casos da virada, nas duas suítes:**
  - `agora` = dia D às 23h59 em Brasília: o evento de D−1 às 22h00 sai em anteriores, e o de D+1 às 00h30 sai em
    próximos;
  - `agora` = D+1 às 00h01: o evento de D às 22h00 sai em anteriores. Ele já é D+1 em UTC, e é esse caso que pega a conta
    feita em UTC. O de D+2 sai em próximos;
  - o evento de hoje, mais cedo e mais tarde que o `agora`, conforme a Q2.

### D7. O arquivo de exemplo (Q3 (a))

- `supabase/seed.sql` passa a `supabase/dados-de-exemplo.sql`, com o mesmo conteúdo, os mesmos 27 identificadores e a mesma
  limpeza só por eles. Muda uma coisa: os eventos de exemplo ganham datas relativas ao momento da carga (um daqui a 30
  dias, outro de 30 dias atrás), com o fuso de Brasília escrito.
- Os dois scripts, os dois testes, o comentário do `config.toml` e do `ci.yml` e os READMEs passam a citar o nome novo. Os
  documentos históricos e as linhas da §6 que citam `seed.sql` como evidência de uma change antiga ficam como estão.
- O `git mv` é recusado ao líder técnico. O arquivo novo é criado, o antigo sai do disco, e o líder técnico registra os
  dois com `git add` de cada caminho.
- Em (b) ou (c), o script do banco local e o `banco:semear` carregam dois arquivos, em ordem, e o teste dos identificadores
  passa a ler os dois.

### D8. Produção nunca lê dado de exemplo (Q4 (a))

Um teste em `tests/barreiras/`, sem banco e sem rede.

- **Arquivo de exemplo:** todo arquivo com "exemplo" no caminho, sem diferenciar maiúsculas.
- **Caminho de produção:** todo arquivo de `src/` que não seja teste nem arquivo de exemplo, mais `next.config.ts` e
  `src/proxy.ts`. Nenhum deles pode importar um arquivo de exemplo (import estático, `export ... from` ou `import()` com
  texto fixo, resolvendo o `@/`), nem citar o nome de um arquivo de exemplo num texto que nomeia arquivo.
- **Banco:** nenhuma migração traz a marca `[EXEMPLO]` nem cita o arquivo de exemplo. O arquivo de exemplo só é citado por
  uma lista fechada de arquivos: o script do banco local, o comando que carrega dados (que já recusa produção, coberto por
  teste), os testes e os documentos.
- **Saída (RP-12):** quantos arquivos do caminho de produção leu, quantas migrações e quantas citações do arquivo de
  exemplo achou, e cada violação com o arquivo e o import ou o texto.
- **Vermelho:** (1) no próprio teste, uma árvore falsa numa pasta temporária, com um arquivo de produção que importa
  `noticias-exemplo.ts`, outro que lê `dados-de-exemplo.sql` e uma migração com `[EXEMPLO]`: três violações; (2) só na
  máquina, um import de `@/features/exemplo/dados` plantado em `src/features/noticias/dados.ts`: vermelho nomeando os dois
  arquivos, e verde sem ele. Nada plantado entra em commit.
- Em (b), o teste também exige nenhum arquivo com "exemplo" no nome em `src/` fora de teste. Ele fica vermelho contra a
  árvore de hoje e verde com o molde fora.
- `src/lib/validacao/exemplo.ts` fica, porque ninguém o importa. A primeira feature que precisar dele renomeia o arquivo.

### D9. Os textos

- **`SEGURANCA.md` §5 (Q8 (a) da -3):** o `chave-no-pacote.test.mjs:64` sai da lista "processo filho sem `env:` explícito"
  e vai para a lista com `env:`, dizendo que passa uma cópia do ambiente com o valor de prova por cima, ou sem a chave.
- **§6, linha do LB-11 (Q8 (a) da -3):** o "Fica dito" passa a declarar o código montado em texto e executado (`eval`,
  `new Function`). A frase do `process.env[nome]` vem antes de "todo uso que não seja leitura de membro por nome", para a
  ordem não sugerir que a leitura computada é recusada.
- **§3, R2:** "Desde a `leitura-de-noticias-e-eventos`": a camada de leitura com a chave publicável, sem página; o
  `indisponivel` sem texto do banco (AS-06); o dado de exemplo fora de produção, com o teste. Em "pode dar errado": a
  prévia lendo o projeto de teste, que tem dados de exemplo (acordo §5).
- **`src/lib/supabase/README.md`:** os três clientes e quando usar cada um; quem fala com o banco é
  `features/<dominio>/dados.ts`; o `ResultadoDeLeitura`.
- **`README.md` e `supabase/README.md`:** o nome do arquivo de exemplo.
- **PLANO:** a linha da Q7 (b) da -3, com o passo do Gabriel feito (Q5), e a categoria como pendência da
  `pagina-noticias`.

### D10. Quem entra

- `dev-dados`: D7 e a suíte de banco (D6, `tests/banco/`). Escopo por esta proposta: `supabase/`, `scripts/banco-local.mjs`,
  `scripts/escrever-no-banco.mjs` e `/funcoes.mjs`, `tests/banco/` e os dois testes de `tests/barreiras/` que citam o
  arquivo.
- `dev-frontend`: D1 a D5 e D8. Escopo por esta proposta: `src/features/noticias/`, `src/features/eventos/`, `src/lib/` e
  o teste novo de `tests/barreiras/`.
- `qa-acessibilidade` e `guardiao-visual`: não entram, porque não há tela.
- `revisor` e `guardiao-appsec`: o guardião com a lista que a "Conferência proporcional" da §5 der pelo diff.

## Riscos e trade-offs

- [O cache de 5 minutos servir conteúdo de até 5 minutos atrás] → aceito desde a F02 (comentário do cliente). A Q1 (c)
  troca isso por uma consulta a cada visita.
- [A Q1 (a) não se comportar como a documentação sugere, com o banco fora] → a camada continua devolvendo `indisponivel`, e
  a página continua de pé. O que muda é só se a última resposta boa aparece. A primeira página mede.
- [O tempo limite de 5 segundos deixar a página lenta com o banco fora] → é o pior caso, uma vez por pedido, e o resultado
  é dito. A `banco-sempre-acordado` pode mudar.
- [A base de fusos do ambiente de produção estar incompleta] → o Node 22 vem com a base completa. O teste da fronteira roda
  no CI com o mesmo Node do `.nvmrc`.
- [O teste dos exemplos não ver um import montado em texto] → limite dito. Ele lê imports e nomes de arquivo escritos por
  inteiro.

## Plano de implantação

Sem migração e sem passo em produção. Nenhuma página importa a camada, então nada muda para o visitante. O CI do PR roda a
suíte de banco no banco local. O projeto de teste é lido e escrito só pela suíte, nas linhas dela. Para voltar atrás,
basta reverter o merge.
