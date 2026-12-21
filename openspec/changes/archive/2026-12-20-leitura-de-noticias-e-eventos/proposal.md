# Proposta · leitura-de-noticias-e-eventos (R2-2)

## Por quê

O PLANO §7, R2, pede a "leitura do Supabase com o esquema da F02, com dados inseridos por nós". As três changes seguintes
(`pagina-noticias`, `pagina-eventos` e `inicio-com-agenda-e-noticias`) mostram notícias e eventos. Antes delas, precisa
existir a camada que lê, com quatro garantias: só sai o que está publicado; só saem as colunas de quem visita; o evento
muda de "próximos" para "anteriores" no dia certo em Brasília; e o banco fora é dito, sem derrubar a página.

Hoje existe só a leitura das notícias, e ela não cumpre o briefing. Ela não tem limite e não desempata por `ordem`. Quando
o banco falha, devolve lista vazia, e a página não tem como saber se a lista está vazia ou se o banco está fora. Ninguém a
importa. Não há leitura de eventos.

Sem tela e sem migração.

## Regras desta change

- **Nenhuma escrita em produção, nenhuma conta e nenhum dado pessoal.** Se algo pedir, a change para e vai ao gestor.
- **Nenhuma página nem rota passa a ler o banco.** `git diff --exit-code main -- src/app public` sai com 0.
- Sem migração (continuam 16) e `src/lib/supabase/tipos.ts` igual à `main`.
- O `banco:semear` roda só com `--projeto teste`. A suíte de banco cria e apaga as próprias linhas no projeto de teste e no
  banco local, como já faz.
- Tudo o que se planta para ver um teste falhar fica só na máquina e nunca entra num commit.

## O que muda

1. **O registro** da entrega final da `papeis-da-diretoria-no-banco-3` e da conferência do gestor. As duas heranças dela
   também vêm aqui: as duas ressalvas de texto no `SEGURANCA.md` (Q8 (a) da -3) e o `.env.example` com o passo do Gabriel
   (Q7 (b) da -3, Q5 e Q6 abaixo).
2. **A leitura das notícias:** só as publicadas e não arquivadas, das mais novas para as mais antigas (`data_noticia`,
   depois `ordem`), com limite, e só as colunas do cartão. Não saem `corpo`, `autor_id` nem nenhuma coluna interna. A
   leitura das arquivadas sai do código: era leitura do painel, nunca trazia nada sem sessão e escondia o erro (design,
   D2).
3. **A leitura dos eventos:** os próximos, do mais perto ao mais longe, e os anteriores, do mais recente ao mais antigo,
   com limite. O "passado" é calculado na hora da leitura, a partir de `data_evento`, por uma função pura, pelo dia em
   Brasília (Q2).
4. **O banco indisponível:** as duas leituras devolvem um resultado que diz "indisponível", diferente de "nenhum item". A
   leitura nunca lança erro e não leva a mensagem do banco. Se o banco não responder dentro de um tempo limite, o resultado
   também é "indisponível". O aviso na tela é da `banco-sempre-acordado`.
5. **Só a chave publicável**, pelos clientes de servidor que já existem. A forma de leitura (cache) é a Q1.
6. **Os dados de exemplo** ganham "exemplo" no nome do arquivo (Q3). As datas dos eventos de exemplo passam a ser relativas
   ao dia da carga, para o evento "futuro" não envelhecer. Um teste prova que produção nunca lê dado de exemplo, e ele é
   visto falhando com um exemplo plantado (Q4).
7. **Textos:** o `src/lib/supabase/README.md`, que ainda diz "Ainda vazio"; a §3 do `SEGURANCA.md`, na R2; os READMEs, no
   nome do arquivo de exemplo; e o PLANO.

Cada leitura é vista falhando antes de existir e passando depois, no banco local e no projeto de teste (RP-12).

## Critérios de aceite

1. Vistos vermelhos antes da camada nova e verdes depois, com o contador, no banco local e no projeto de teste: o
   rascunho e a arquivada não saem; o evento de ontem sai em anteriores e o de amanhã em próximos, antes e depois da
   meia-noite de Brasília; o banco fora devolve "indisponível".
2. O teste de que produção nunca lê dado de exemplo, visto vermelho com um exemplo plantado no caminho de produção e verde
   sem ele, com o número de arquivos que conferiu.
3. `npm run verificar`, `npm test`, `npx playwright test`, `npm run test:banco`, `npm run test:banco:local`,
   `npm run banco:rls` e `npx --no-install openspec validate --all --strict`, todos com código 0.
4. `git diff --exit-code main -- src/app public src/lib/supabase/tipos.ts` com código 0, e 16 arquivos em
   `supabase/migrations/`.

## O que pede o Gabriel

Só o `git add .env.example` da Q7 (b) da -3, que a barreira recusa ao líder técnico. Ele vai no momento da Q5, com o
comando pronto. Nada de painel, de conta nem de produção.

## Questões para o Portão 1

**Q1. Que forma de leitura as páginas vão usar (item 8).** Hoje toda página já é montada a cada pedido, porque o layout pede
o pedido por causa do nonce da política de conteúdo (Q1 (a) da `preparar-lancamento`). Por isso a barreira 3 não alcança
página nenhuma em (a), (b) e (c), e a leitura devolve só conteúdo público, lido com a chave publicável.

- (a) A cada pedido, com o cache de dados de 5 minutos que o cliente de leitura pública já tem. A data de hoje é calculada
  a cada pedido, fora do cache · custo: barreira 3 igual a hoje. Banco dormindo: segundo a documentação do Next que está
  no projeto, só resposta 200 entra no cache, então banco pausado nunca vira "vazio" guardado. Com o cache quente, a
  página serve a última resposta boa por até 5 minutos. Logo depois de uma implantação o cache está frio, e com o banco
  fora o resultado é "indisponível". **Não medido:** se uma resposta vencida continua servindo com o banco fora, e se o
  cabeçalho da chave impede o cache; quem mede é a primeira página. Com o `SITE_PUBLICADO` desligado: o interruptor
  responde antes de qualquer página, então produção não lê o banco.
- (b) Cache da função inteira (`'use cache'` ou `unstable_cache`) · custo: barreira 3 igual. O `'use cache'` só funciona
  com o modo "cache components" ligado no site inteiro, o que muda como toda página é montada e mexe no nonce: é outra
  change. O `unstable_cache` é do modelo anterior e tem "instável" no nome. As duas guardam o resultado da função, então é
  preciso cuidado para não guardar o "indisponível" nem congelar a data de hoje. Banco dormindo e `SITE_PUBLICADO`: como
  em (a).
- (c) A cada pedido, sem cache · custo: barreira 3 igual. Banco dormindo: toda visita consulta o banco, e com ele fora
  o resultado é "indisponível" na hora, sempre. É o mais previsível e o mais fácil de testar, mas cada página fica mais
  lenta e o banco recebe mais pedidos. `SITE_PUBLICADO`: como em (a).
- (d) No build, estático · custo: a barreira 3 passa a alcançar a página, mas só desfazendo o nonce por pedido (Q1 (a) da
  `preparar-lancamento`, a política de conteúdo do LB-07). Banco dormindo: o build com o banco fora falha ou sai vazio, e
  notícia nova só aparece com nova implantação. `SITE_PUBLICADO` desligado: o build de produção lê o banco de produção
  mesmo com o site escondido.
- Recomendo (a). Não exige código novo e faz menos pedidos ao banco. A data é calculada fora do cache, e o "indisponível"
  nunca fica guardado. O que não foi medido vai como tarefa na primeira página.

**Q2. O evento de hoje.** O briefing fixa ontem em anteriores e amanhã em próximos. Nenhum documento decide o evento do
próprio dia.

- (a) Fica em próximos o dia inteiro, até a meia-noite de Brasília · custo: às 20h, um evento que foi às 9h ainda aparece
  em próximos.
- (b) Passa para anteriores no horário marcado · custo: evento gravado só com a data, sem horário, fica com meia-noite.
  Data sem fuso, no banco, vira meia-noite UTC, que são 21h do dia anterior em Brasília. Esse evento sairia de próximos
  na véspera.
- (c) Passa para anteriores algumas horas depois do horário · custo: uma duração inventada, que nenhum documento dá.
- Recomendo (a), porque a diretoria vai gravar muito evento sem horário, e em (b) ele some antes de acontecer.

**Q3. O nome do arquivo de exemplo.** O `supabase/seed.sql` traz as notícias e os eventos marcados [EXEMPLO], mas não tem
"exemplo" no nome (acordo §5). Ele também traz texto aprovado: as quatro frentes e as perguntas frequentes.

- (a) Renomear o arquivo inteiro para `supabase/dados-de-exemplo.sql` e trocar as referências (dois scripts, dois testes,
  o `config.toml` e os READMEs) · custo: uns oito arquivos, e o texto aprovado passa a morar num arquivo chamado
  "exemplo". O próprio arquivo já se apresenta como "Dados de exemplo".
- (b) Tirar só as notícias e os eventos de exemplo para um arquivo novo, carregado depois do `seed.sql` · custo: dois
  arquivos para carregar, e materiais, galeria e as outras coleções continuam com [EXEMPLO] num arquivo sem "exemplo" no
  nome.
- (c) Tirar todo [EXEMPLO] para um arquivo novo, e o `seed.sql` fica só com o texto aprovado · custo: dois arquivos para
  carregar, e a conferência dos identificadores fixos se divide entre os dois.
- Recomendo (a), porque é a troca óbvia e cumpre o acordo para todas as coleções de uma vez.

**Q4. O molde `src/features/exemplo/` (e o `src/lib/validacao/exemplo.ts`).** O molde da F00 tem dados em memória, mora em
`src/` e ninguém o importa. O README diz que ele existe de propósito.

- (a) O molde fica. O teste trata como caminho de produção todo arquivo de `src/` que não seja teste nem arquivo de
  exemplo, mais a configuração do build e o interruptor. Nenhum deles pode importar ou nomear um arquivo de exemplo ·
  custo: o molde continua a um import de distância, e só o teste impede esse import.
- (b) O molde sai de `src/`. O README passa a apontar as notícias como referência, e nenhum arquivo com "exemplo" no nome
  fica em `src/` fora de teste · custo: cinco arquivos apagados, o `validacao/exemplo.ts` renomeado e o README reescrito.
  O componente de três estados do molde deixa de existir como exemplo.
- Recomendo (a), porque o teste fecha o único caminho que importa, o import, e o molde continua servindo a quem mantém.

**Q5. Quando o Gabriel faz o `git add .env.example` (Q7 (b) da -3).** O texto já está no disco, em
`liacup-ponte/copiar/env-example-papeis-3.txt`.

- (a) Junto com este Portão 1. O gestor confere o texto agora. Com a aprovação, o Gabriel copia o arquivo e roda o `git add`
  na branch da change, antes de qualquer tarefa, e o líder técnico confere o índice · custo: o arquivo fica no índice
  durante a change inteira, e a conferência "índice igual antes e depois de cada passagem" parte dessa leitura.
- (b) Numa parada própria, antes do commit · custo: uma ida a mais ao Gabriel e uma parada a mais no ciclo.
- Recomendo (a), porque junta a parada com a que já existe, como o briefing pede.

**Q6. As linhas 114–115 do `.env.example`.** Elas dizem que os testes de política carregam o `.env` inteiro. A spec de base
"Os testes de política carregam só as variáveis que usam" diz o contrário, e o código também. O texto pronto da -3 repete
essas linhas.

- (a) Corrigir no mesmo passo. O líder técnico grava uma segunda versão em `copiar/`, só com essas linhas trocadas, antes de
  mandar este Portão 1, e o gestor confere as duas · custo: uma conferência de texto a mais, e nenhuma ida a mais ao
  Gabriel.
- (b) Não corrigir agora, e pôr uma linha no PLANO · custo: o arquivo que orienta quem mantém continua dizendo uma coisa
  falsa sobre onde vai um segredo.
- Recomendo (a), porque o passo do Gabriel já vai acontecer e corrigir não custa nada a mais a ele.

## O que fica dito sem solução

- **Categoria:** o PLANO pede "filtro por categoria" na `pagina-noticias`, mas `noticias` não tem essa coluna. Vai precisar
  de uma migração (com a concessão ao público, os tipos, a lista do verificador e o passo do Gabriel em produção), que é
  da `pagina-noticias` ou de uma change antes dela. Aqui, nada.
- **Que banco a homologação lê:** o README não diz qual projeto as prévias da Vercel usam. Se for o de teste, os dados de
  exemplo apareceriam para a liga assim que uma página ler o banco (acordo §5). Isso é do painel da Vercel, do Gabriel, e
  vai ao Portão 1 da `pagina-noticias`.
- **Data sem horário:** gravada sem fuso, ela vira 21h do dia anterior em Brasília. O painel (R3) precisa gravar o evento com
  o fuso de Brasília. Os dados de exemplo novos já gravam com o fuso.
- **LB-33** (a mensagem crua do banco volta ao chamador na escrita) continua na R3. A leitura nova não leva a mensagem.

## Fora de escopo

- As páginas, os três estados na tela (carregando, erro e vazio) e o aviso de indisponibilidade (`banco-sempre-acordado`).
- O painel, a leitura das arquivadas com sessão e qualquer escrita (R3).
- A coluna de categoria e qualquer migração. `SITE_PUBLICADO`. Qualquer passo em painel externo.
- `.claude/settings*.json` e `.claude/ganchos/`.

## Capacidades

### Novas

- `leitura-de-noticias-e-eventos` (5 requisitos): notícias publicadas com limite; só as colunas de quem visita; eventos
  próximos e anteriores pelo dia de Brasília; o banco indisponível dito; só a chave publicável.

### Modificadas

- `camada-de-dados` (1 requisito novo): os dados de exemplo têm "exemplo" no nome e nunca chegam à produção.

## Impacto

- **Código:** `src/features/noticias/` (reescrita), `src/features/eventos/` (nova), `src/lib/` (o endereço seguro passa a
  ser comum às duas features, e o tipo do resultado da leitura), `supabase/` (o arquivo de exemplo), os scripts e os testes
  que citam o arquivo, `tests/banco/` (nova, já prevista na configuração da suíte de banco) e `tests/barreiras/`. Nenhuma
  tela, nenhuma migração.
- **Dependência:** nenhuma nova. O fuso vem da base de fusos do próprio Node.
- **Documentos:** `SEGURANCA.md` (§3, §5 e §6), `src/lib/supabase/README.md`, `supabase/README.md`, `README.md`, o PLANO e,
  pelo passo do Gabriel, `.env.example`.
- **Guardião:** a lista que a "Conferência proporcional" da §5 der pelo diff, que mexe em `supabase/` e `scripts/`.
- **Tamanho:** 12 tarefas.
