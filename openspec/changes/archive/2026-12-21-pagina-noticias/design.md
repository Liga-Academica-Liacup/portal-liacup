# Design · pagina-noticias

## Contexto

O motivo e as questões estão na [proposta](proposal.md). O texto abaixo supõe a opção recomendada em cada Qn; onde outra
opção muda o trabalho, a decisão diz o que muda.

**Lido no repositório em 21/12/2026, na `main` `18fd344`:**

- **A camada** (`src/features/noticias/dados.ts`): `listarNoticiasPublicadas({ limite })` devolve
  `ResultadoDeLeitura<NoticiaPublica>`, pede `id, titulo, resumo, imagem_url, link_externo, data_noticia`, filtra
  publicado e não arquivado, ordena por data, `ordem` e `id`, teto 50, tempo limite 5 s, endereço não `https` sai vazio.
  `noticias` não tem coluna de categoria nem de fonte.
- **O interruptor** (`src/proxy.ts`): publicado, tudo passa, e `/em-construcao` é reescrito para um caminho sem página
  (404); não publicado, todo endereço que não é a raiz, `/em-construcao`, `/robots.txt` ou `/sitemap.xml` recebe 307
  para `/`. O modo é lido na hora do pedido.
- **A lista única** (`src/lib/utils/paginas-publicas.json`): seis entradas, com `noMenu`, `colunaDoRodape` e `destaque`.
  O menu, o rodapé, os metadados, o mapa do site e os testes leem dela (specs `navegacao-publica` e `seo`).
- **A política de conteúdo** (`src/lib/utils/politica-de-conteudo.ts`): `img-src 'self' data:` e `connect-src 'self'`. A
  leitura do banco é do servidor, então `connect-src` não muda. Não há armazenamento de arquivos no banco (nenhuma
  migração o cria), nem `images.remotePatterns` no `next.config.ts`.
- **O protótipo** (`prototipo/Portal-LIACUP.html` e os prints de Notícias): o filtro são botões com `aria-pressed` que
  filtram na tela; o cartão tem a área da imagem com legenda, a etiqueta da categoria, o título com o ícone de link só
  quando há link, o resumo e "data · fonte". No menu, Notícias vem logo depois de Sobre; no rodapé, na coluna "Portal",
  depois de Sobre. Não há texto de lista vazia.
- **O CI** (`.github/workflows/ci.yml`): o job `Verificacoes` sobe o banco local (`test:banco:local`) antes do e2e e do
  Lighthouse, no mesmo job. O job `Tipos do banco`, só no push da `main`, compara os tipos com a produção.
- **Item 8:** `src/lib/supabase/servidor.ts:35` e `navegador.ts:29` mandam copiar para `.env.local`.

**Não lido nem medido, e fica dito:** que banco cada ambiente da Vercel lê (item 2, pedido ao Gabriel); se a Vercel
aplica a variável de um ramo nomeado por cima da variável geral da prévia (a conferir no painel pelo Gabriel); o cache na
Vercel (relatório, item 3); se o mecanismo de tipos do repositório gera do banco local (D3).

## Decisões

### D1. O interruptor da R2 (Q1 (a))

- Uma variável nova, lida na hora do pedido, que liga a R2 só com o texto exato `true`; ausente ou qualquer outro valor,
  desligada. O nome sai na implementação, no padrão do `SITE_PUBLICADO` (por exemplo `R2_PUBLICADA`), e é o mesmo no
  README, nos testes e nos passos do Gabriel.
- A entrada de `/noticias` na lista única ganha a marca da release (`"release": "R2"`). Uma função só devolve as páginas
  no ar: as sem marca sempre, as da R2 só com o interruptor ligado. Menu, rodapé, botões, metadados, mapa do site e os
  testes que percorrem a lista passam a ler essa função, e não o arquivo cru.
- **No interruptor de endereços**, com o site publicado e a R2 desligada, `/noticias`, `/noticias/...` e
  `/noticias.<extensão>` (como `.rsc` e `.html`) são reescritos para o caminho sem página, como o `/em-construcao`:
  respondem o 404 normal, e a página não roda, então não lê o banco. Com o site não publicado, o 307 de hoje já cobre.
- Em (c), o interruptor também desliga a R2 quando a variável da hospedagem com o nome do ramo disser `release/1.0.0`. Em
  (b), a variável vira uma lista, e a função lê a release de cada entrada.

### D2. O que "idêntico" quer dizer (regra A)

Com a R2 desligada, em cada modo do `SITE_PUBLICADO`, comparado com a `main` de antes da change:

- o status e o destino da primeira resposta das seis rotas, de `/noticias` e de `/endereco-que-nao-existe`, com
  `/noticias` igual ao endereço inexistente;
- os links do menu, do rodapé, do destaque e do hero, o mapa do site e o arquivo de robôs;
- a árvore de acessibilidade (o retrato do que o leitor de tela recebe) de cada uma das seis páginas, gravada da `main`
  antes da primeira linha de código e comparada em todo envio. Um retrato de texto, e não de pixels, para não variar entre
  a máquina e o CI. O lado a lado de pixels das seis páginas fica com o `guardiao-visual`, na 3.6.

### D3. A categoria no banco (Q3 (b), Q5 (b))

- Migração `0017`: coluna `categoria`, obrigatória, com dois códigos fechados (`liga` e `paliativos`). Os rótulos
  ("Notícias da liga", "Paliativos no geral") ficam no código: trocar o rótulo não pede migração.
- As linhas que já existirem recebem `liga` e o padrão sai na mesma migração, para toda linha nova dizer a categoria.
  Produção tem 0 notícias (regra B), conferido pela contagem do Gabriel antes da migração.
- Coluna `fonte`, texto opcional, com limite de tamanho (Q5 (b)).
- Concessão de leitura ao público nas duas colunas, e nenhuma de escrita. A lista nominal do verificador ganha as duas.
- As células de política: o público lê as duas colunas das publicadas e não consegue gravar nelas (inserir, alterar).
- Os dados de exemplo: as notícias de exemplo ganham as duas categorias e uma fonte, marcadas [EXEMPLO], pelos mesmos
  identificadores e pela mesma limpeza.
- Os tipos gerados do banco local. Se o mecanismo do repositório só gera da produção, o `dev-dados` para e reporta, e os
  tipos são escritos para conferir com o banco local, com a conferência contra a produção no job `Tipos do banco` (Q7).

### D4. A leitura

- As colunas pedidas ganham `categoria` e `fonte`. `NoticiaPublica` ganha `categoria` (o código) e `fonte`.
- Parâmetro opcional `categoria`, do tipo fechado dos dois códigos. Com ele, o filtro vai na consulta ao banco, e o limite
  vale por categoria. Sem ele, todas.
- O mesmo cache de 5 minutos: cada filtro é uma consulta, e cada consulta tem a sua resposta guardada.

### D5. O filtro

- Três links, "Todas" (`/noticias`), "Notícias da liga" (`/noticias?categoria=liga`) e "Paliativos no geral"
  (`/noticias?categoria=paliativos`), com a aparência dos botões do protótipo. Funciona sem JavaScript e o endereço pode
  ser compartilhado.
- O escolhido é anunciado como página atual e marcado também por um traço, e não só pela cor (ADR-0006).
- Valor desconhecido na busca: "Todas", sem erro. O endereço canônico é sempre `/noticias`.
- Alternativa descartada: botões que filtram na tela, como no protótipo. Exigem um componente do navegador e uma lista
  inteira no cliente, e não deixam compartilhar o filtro.

### D6. O cartão

- Etiqueta da categoria, título (nível 2), resumo, data e, se houver, a fonte ("10 ago 2026 · <fonte>").
- A data é uma data de calendário, formatada sem conversão de fuso, para nunca virar o dia anterior.
- Com link externo, o título é o link: abre em outra aba, com `rel="noopener noreferrer"`, nome acessível com "(abre em
  nova aba)" e ícone decorativo. Alvo de toque de pelo menos 44 px. Sem link, o título é texto.
- Sem a área de imagem (Q6 (a)). `imagem_url` continua no banco e na leitura, sem uso na tela.

### D7. Os estados

- **Carregando:** o texto da Q4, enquanto a leitura não volta (no máximo os 5 s da camada).
- **Vazio:** o texto da Q4, sem o filtro quando não há nenhuma notícia; com filtro e categoria vazia, o texto da
  categoria vazia, com o filtro.
- **Indisponível:** a frase da Q4, sem o filtro, com status 200; nada do banco na tela. O registro do servidor é o da
  camada.

### D8. Quantas notícias

Até o teto da camada (50), sem paginação. Paginação fica fora de escopo; não há notícia real até a R3.

### D9. O lugar no menu e no rodapé

Com a R2 ligada, "Notícias" entra no menu logo depois de "Sobre" e na coluna "Portal" do rodapé, depois de "Sobre", como
no protótipo. Título da aba "Notícias · LIACUP".

### D10. Onde a variável é explicada

No README, ao lado do `SITE_PUBLICADO`: o que ela faz, o valor que liga, o valor em cada ambiente e como ligá-la na
máquina (acrescentar a linha ao `.env`). O `.env.example` não muda: a barreira recusa o `git add` dele ao líder técnico, e
mudar seria um passo a mais do Gabriel. Se o gestor preferir, entra na lista dele.

### D11. Os testes

| O que                                                                                                                                        | Onde                                     | Vermelho antes                            |
| -------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------- | ----------------------------------------- |
| a função das páginas no ar, a tabela do interruptor com a R2, a leitura com categoria, os componentes nos três estados                       | unidade                                  | contra o código de hoje                   |
| a coluna, a concessão, a recusa de escrita pela chave publicável, o filtro no banco                                                          | suíte de banco, local e teste            | antes da migração                         |
| regra A (D2), nos dois modos do `SITE_PUBLICADO`                                                                                             | e2e, R2 desligada                        | com a trava do D1 removida, só na máquina |
| `/noticias` nas 7 larguras: axe, rolagem, alvos, nenhum pedido externo, link com `rel` e outra aba, filtro por teclado, um título de nível 1 | e2e, R2 ligada, banco local com exemplos | página ausente                            |
| Lighthouse com `/noticias`                                                                                                                   | medição de desempenho, R2 ligada         | —                                         |

- O e2e passa a subir o portal nas combinações de `SITE_PUBLICADO` e R2 que os critérios pedem. Se o banco local do job
  `Verificacoes` não estiver de pé no passo do e2e, o dev ajusta o `ci.yml`, e o tempo do job é medido e registrado.
- Com a R2 desligada, os contadores das specs de base continuam 6; ligada, 7.

### D12. Item 8

As duas mensagens passam a dizer `.env`, com o caminho do README. Um teste de unidade confere o texto da mensagem.

### D13. Os documentos

- `SEGURANCA.md` §6, linha da chave secreta de produção: a decisão do Gabriel, literal e com a fonte (tarefa 1.1).
- `SEGURANCA.md` §3, R2: a primeira página que lê o banco; o interruptor da R2; a política de imagens igual (Q6 (a)); o
  LB-19 cumprido no cartão.
- PLANO §7: a linha da `pagina-noticias` com o que entrou e as pendências da liga (Q3, Q4).

### D14. Quem entra

| Quem                         | Escreve                                                                                                    |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `dev-dados`                  | `supabase/`, `src/lib/supabase/tipos.ts`, `tests/banco/`, `tests/politicas/` e o verificador em `scripts/` |
| `dev-frontend`               | `src/` e a configuração do e2e; o `ci.yml` só se o D11 pedir                                               |
| `qa-acessibilidade`          | `tests/`                                                                                                   |
| `guardiao-visual`            | `openspec/changes/pagina-noticias/prints/`                                                                 |
| Líder técnico                | documentos, `relatorio.md`, a ponte e o projeto de **teste**                                               |
| Gabriel                      | painéis e **toda escrita em produção**                                                                     |
| `revisor`, `guardiao-appsec` | nada; o guardião com o checklist inteiro                                                                   |

## Passos do Gabriel

Nenhum valor de chave ou token vai para o chat, a ponte ou o repositório. Os comandos exatos, em bash, vêm na parada. Se
um "conferir" não der o esperado, pare e avise.

**Antes do código**

1. **Dizer que banco cada ambiente da Vercel lê.** _Settings › Environment Variables_: para `NEXT_PUBLIC_SUPABASE_URL` e
   `NEXT_PUBLIC_SUPABASE_ANON_KEY`, em que ambiente cada uma existe (Production, Preview geral, Preview da
   `release/1.0.0`) e os quatro primeiros caracteres do ref de cada endereço.
   - Muda: nada. · Conferir: a resposta por escrito, com a data. · Voltar atrás: não se aplica.

**Antes do PR**

2. **As variáveis da Q1 e da Q2.** A da R2: Preview geral com `true`; Preview só da `release/1.0.0` com `false`;
   Production sem. Se a Q2 for (a) e o passo 1 mostrar a prévia geral lendo a produção: as duas do banco, na prévia
   geral, com o projeto de teste.
   - Muda: as prévias de branch mostram `/noticias`; a homologação e a produção, não.
   - Conferir: o líder técnico pede `/noticias` na prévia da branch (200) e, na próxima atualização da homologação, nela
     (404).
   - Voltar atrás: apagar as entradas e implantar de novo.

**No dia do merge, depois do Portão 2 e antes do merge (Q7 (a)), num terminal só, sem agente trabalhando**

3. **Criar o token de PRODUÇÃO**, como na `-2`: só o projeto de produção, a menor validade, só numa variável do terminal.
4. **Migrar produção.** Nesta ordem: a contagem (notícias 0), a migração com `--projeto producao`, o verificador de
   acesso em produção (que passa a ler o `graphql_public`) e a contagem de novo.
   - Muda: produção ganha as duas colunas. · Conferir: código 0 nos quatro, notícias 0 nas duas contagens.
   - Voltar atrás: só com uma migração nova. Se parar no meio, não rode de novo: avise.
5. **Apagar o token de PRODUÇÃO** no painel e fechar o terminal. · Conferir: o token não aparece na lista.

## Riscos e contrapartidas

- [A exceção da `release/1.0.0` faltar ou a Vercel não a aplicar por cima da geral] → a homologação mostra `/noticias`
  até a conferência do líder técnico na atualização seguinte. A Q1 (c) fecha isso no código.
- [O e2e com mais combinações deixar o job `Verificacoes` mais lento] → medido na 4.2 e registrado; não estimado aqui.
- [O retrato de acessibilidade mudar por motivo alheio à R2] → ele é regravado só numa change que mude a R1, com o motivo.
- [Os rótulos e textos provisórios irem ao ar] → só com a R2 ligada em produção, que espera a liga (Q3, Q4).
- [O cache não se comportar na Vercel como na máquina] → a camada devolve `indisponivel` e a página fica de pé; a 4.3
  mede o que der na prévia.

## Plano de implantação

Merge com a R2 desligada em produção e na homologação: para o visitante nada muda. A migração vai antes do merge, no
mesmo dia (Q7 (a)). Para voltar atrás: reverter o merge; a coluna sai só com migração nova.
