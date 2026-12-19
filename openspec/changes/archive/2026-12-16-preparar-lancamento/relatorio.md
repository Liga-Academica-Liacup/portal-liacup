# Relatório — preparar-lancamento

Cada agente escreve a própria seção; a do agente que não entrou recebe uma linha dizendo por quê.
Número quando houver número. Incompleto declarado incompleto.

## Origem da change

Briefing R1-14 do gestor, na ponte (`para-o-dev.md`, "Change: preparar-lancamento · Etapa: briefing
(Portão 1 pendente) · Data: 2026-12-16 19:20"), cópia em
`liacup-ponte/historico/2026-12-16-1920-preparar-lancamento-briefing.md`.

## Questões do Portão 1, entregues ao gestor na ponte em 16/12/2026 19:45

As Q1 a Q6 estão literais em `proposal.md`, "Questões para o gestor (Portão 1)". A Q7 é da entrega,
literal:

> Q7. (Minha, desta entrega.) A tabela da R1 no PLANO §7 não tem linha para R1-14 nem R1-15. (a)
> esta change acrescenta as duas linhas (e a da `-2`) numa tarefa a mais, 15 no total · (b) fica
> para a R1-15. Recomendo (a): o plano volta a dizer o que está em obra, dentro do limite.

## Portão 1 aprovado pelo gestor, 16/12/2026 19:55 — literal (`para-o-dev.md`)

````
Change: preparar-lancamento · Etapa: Portão 1 aprovado · Data: 2026-12-16 19:55

# Para o líder técnico

**Portão 1 aprovado pelo gestor**, 16/12/2026, com a divisão: itens 1 a 4 nesta change, 5 a 8 na `preparar-lancamento-2`. Conferido: branch `feat/preparar-lancamento` em `7fc32a1` no remoto, os três prints da Q4. Registre literal no `relatorio.md`.

## Decisões do gestor

- **Q1 (a):** nonce por pedido. Se o Lighthouse de desempenho cair abaixo de 90 em alguma página da lista, pare e traga como Qn, com o número medido.
- **Q2 (a):** "Página não encontrada" e o link "Voltar para a página inicial".
- **Q3 (a):** `Disallow: /` e sitemap 404 com o site não publicado, pelas duas exceções de endereço exato no interruptor.
- **Q4 (a):** logo centrada no creme com as duas borboletas lilás. Na imagem final, confira que a logo continua legível com recorte quadrado central (600 × 600) e mostre esse recorte no Portão 2.
- **Q5 (a):** o código fica com `https://liacup.com.br`. A inversão do redirecionamento no painel da Vercel entra no meu pedido consolidado ao Gabriel antes da `lancamento-r1`. Registre isso como pendência com destino.
- **Q6 (a).**
- **Q7 (a):** as linhas da R1-14, da `-2` e da R1-15 no PLANO §7, numa tarefa a mais (15 no total).

Os conflitos que você apontou para a `preparar-lancamento-2` (44 px contra a constitution, a retirada do token, a nota de privacidade) ficam para o briefing dela: eu levo ao Gabriel o que for dele antes de escrever. Não faça nada deles aqui.

Próximo passo: `/opsx:apply` nesta branch, a partir da tarefa 1.1, até o Portão 2 na ponte (PR aberto, CI verde, P23 na prévia pelas formas da §5). Pare no Portão 2.
````

**Pendência com destino (Q5 (a)):** a inversão do redirecionamento de domínio (hoje
`liacup.com.br` responde 308 para `www`), no painel da Vercel, é passo do Gabriel; o gestor a leva
no pedido consolidado antes da `lancamento-r1`. Até lá, canônico, mapa e JSON-LD apontam para
`https://liacup.com.br`.

## Líder técnico — tarefa 1.1, registros de depois do merge da `autonomia-dos-agentes`

Fonte: `liacup-ponte/historico/2026-12-16-1903-autonomia-dos-agentes-entrega-final.md`, conferida
pelo gestor no GitHub (`para-o-dev.md` de 16/12/2026 19:20).

- PR 31 MERGED em 2026-12-16T21:50:50Z, commit de merge
  `bc4ad912e9139be21721d95630a17bd1bba490ab`.
- CI do push na `main`: `49913704887`, os 4 jobs verdes (Tipos do banco, Build para a barreira da
  chave, Verificacoes, Chave fora do pacote).
- Branch `chore/autonomia-dos-agentes` apagada no remoto e na máquina.
- Conjunto de regras `21128245` igual antes e depois do merge: `active 0 never
  deletion,non_fast_forward,pull_request,required_status_checks`.
- Prévia do segundo commit: deployment `8613187322`, `success`, `vercel[bot]`, sha
  `39bacc271a1e40f650e5e790f1167c1cc45fcb39` (40 caracteres).
- Os três itens do Gabriel da tarefa 1.2 daquela change (o botão do `Banco acordado`, o aviso de
  falha e os nomes dos segredos): **não vistos**, até ele responder.

## especificador

- **Artefatos:** `openspec/changes/preparar-lancamento/proposal.md`, `design.md`, `tasks.md`,
  `specs/cabecalhos-de-seguranca/spec.md` (nova, 4 requisitos), `specs/seo/spec.md` (6 acrescentados),
  `specs/navegacao-publica/spec.md` (1 acrescentado) e `.openspec.yaml` · **11 requisitos** · **14
  tarefas**. Dieta: itens 1 a 4 = 14 tarefas; itens 1 a 8 = 22; os itens 5 a 8 foram para a seção
  "Para a preparar-lancamento-2" da proposta (estimativa 10 tarefas), sem spec delta.
- **Questões em aberto:** Q1 política de script (recomendo (a) nonce); Q2 texto da 404 (recomendo
  (a) "Página não encontrada" / "Voltar para a página inicial"); Q3 robots e sitemap não publicados
  (recomendo (a) `Disallow: /` e 404); Q4 composição da imagem de compartilhamento (recomendo (a)
  logo sobre creme); Q5 host do canônico e do mapa, que hoje redireciona 308 (recomendo (a) manter e
  levar a inversão do redirecionamento à `lancamento-r1`); Q6 o que o cenário da prévia cobre
  (recomendo (a) cabeçalho da hospedagem pelo P23). Conflitos: Purpose da spec `seo`; tabela da R1 do
  PLANO sem linha para R1-14 e R1-15; para a `-2`, token contra RP-03 e nota de privacidade contra o
  princípio 5 e a spec da lista única.
- **Incompleto:** não rodei `openspec instructions` nem `openspec validate` (esta passagem não tem
  terminal); segui o `schema.yaml` e os modelos de `node_modules/@fission-ai/openspec/schemas/spec-driven/`.
  Códigos de saída do `validate --strict` e do `validate --all --strict`: **não medidos**, para o
  líder técnico rodar. Não conferidos: se o cabeçalho do config chega à resposta 307; se o estilo
  embutido do framework exige `'unsafe-inline'`; as medidas de `assets/logo-liacup.png`; quais
  respostas trazem `Access-Control-Allow-Origin: *`. O `.openspec.yaml` foi criado por mim (não
  existia).

## dev-frontend

Tarefas 2.1, 3.2, 4.1 e 4.2, em 16/12/2026.

- **Arquivos:** M `next.config.ts` (4 cabeçalhos fixos, exceção aprovada) · M `src/proxy.ts` (política com
  nonce nos três caminhos; exceções exatas `/robots.txt` e `/sitemap.xml`) · M `src/app/layout.tsx`
  (`await connection()`) · A `src/app/not-found.tsx` e `.module.css` · A `src/app/robots.ts`,
  `src/app/sitemap.ts` (`force-dynamic`) · A `src/app/imagem-de-compartilhamento/route.tsx` e
  `ComposicaoDaImagem.tsx` (`force-static`) · A `src/app/(site)/(publicas)/_inicio/dados-da-organizacao.ts`,
  `.test.ts` e `DadosEstruturadosDaLiga.tsx` · M `src/app/(site)/(publicas)/page.tsx` · M
  `src/lib/utils/metadados.ts` e `.test.ts` · A `src/lib/utils/politica-de-conteudo.ts`, `valor-do-token.ts` e os
  dois testes · A `src/componentes/ui/desenho-da-borboleta.ts`, M `BorboletaDaLiga.tsx` (mesmo desenho,
  agora compartilhado) · M `src/componentes/layout/RodapePublico.tsx` (só comentário) · **tokens novos:**
  nenhum; a imagem lê `--color-bg`, `--color-accent-100` a `-400`, as duas opacidades e a espessura da
  antena do `tokens.css` na compilação.
- **Comandos:** `npm run verificar` código 0 (181 arquivos varridos, 0 valor à mão) · `npm test` código 0,
  30 arquivos, 2558 testes, 0 falhas · `npm run build` código 0 · `npx playwright test` **código 1: 572
  passaram, 7 falharam, 18 pulados**. As 7 são o mesmo teste antigo, `tests/e2e/interruptor.spec.ts:203`, nas 7
  larguras: `/robots.txt recebeu 200, Location ausente (esperado 307 para /)`, o comportamento de antes da Q3
  (a). Atualizá-lo é do `qa-acessibilidade` (tarefa 2.2/4.3).
- **Curl local** (3000 publicado, 3001 não): os cinco cabeçalhos na 200, na **307 de `/sobre`** e na 404;
  nonce diferente a cada resposta. `/endereco-que-nao-existe` 404 / 307; `/em-construcao` publicado 404.
  `/robots.txt`: publicado 200 `Allow: /` + `Sitemap: https://liacup.com.br/sitemap.xml`; não publicado 200
  `Disallow: /`. `/sitemap.xml`: publicado 200 com 6 `<loc>`; não publicado 404, corpo vazio. Nenhum
  `Location` nos quatro. `/arquivo.txt`, `/outro.xml` e `/ROBOTS.TXT` no não publicado: 307.
  `/imagem-de-compartilhamento`: 200 `image/png` 1200 × 630 (não publicado: 307). `og:image` absoluto, 1200,
  630, alt "Logo da LIACUP" nas páginas da lista; 0 na raiz não publicada. JSON-LD: 1 bloco na inicial
  publicada, 0 na raiz não publicada. 404: `<title>Página não encontrada · LIACUP</title>`, `noindex`, um
  `h1`, nenhum `aria-current`; menu lateral abre e fecha nela e na inicial, em 390 px.
- **RP-12 do JSON-LD:** com a sigla trocada, vermelho: `campo "alternateName": no JSON-LD "LIACUPX", no
  documento "LIACUP"` (1 falha, 5 passaram); de volta, `Campos do JSON-LD conferidos contra o documento: 8`.
- **Risco do D4, JavaScript da raiz não publicada** (Chromium, 390 e 1280 px iguais): antes 7 scripts,
  472.909 bytes (141.272 transferidos); depois 8 scripts, 500.884 bytes (151.491 transferidos), +10.219
  transferidos, o código cliente do menu que a 404 raiz leva a toda rota.
- **Imagem contra o esboço `composicao-a.png`:** 756.000 pixels, 3.844 com diferença acima de 8 de 255, a maior
  de 41 (reamostragem da logo e das bordas). Recorte central 600 × 600: a logo fica inteira (x 380 a 820, y 95 a
  535) e legível. O recorte ficou fora do repositório, com o líder técnico.
- **PARADA, a decidir (Q1):** a política barra estilo embutido do framework. O `next/image` escreve
  `style="color:transparent"` em toda imagem (`node_modules/next/dist/shared/lib/get-img-props.js:409`), e o
  navegador registra `style-src-attr`: 1 violação na raiz não publicada, 2 na 404, em `/sobre`,
  `/processo-seletivo`, `/projetos` e `/equipe`, 4 na inicial e em `/contato`, 0 na vitrine. Nenhuma violação de
  script. A tela não muda (o estilo só esconde o texto alternativo enquanto a imagem carrega). Não afrouxei.
  Opções para o gestor: (a) `'unsafe-hashes' 'sha256-zlqnbDt84zf1iSefLU/ImC54isoprH/MRiVZGskwexk='` em
  `style-src`, que libera só esse valor exato; (b) anular o estilo nas 5 imagens (`style` próprio no
  `<Image>`), sem tocar na política, mudando a página em construção (**não medido**: se a tela fica igual
  pixel a pixel); (c) aceitar e declarar as violações, o que contradiz a spec ("nenhuma violação").
- **Melhorias de UI ou UX propostas:** nenhuma.
- **Incompleto:** as violações acima, à espera da decisão. Não medidos: Lighthouse (4.4), `npm run dev` com a
  política (o `style-src` só com nonce pode quebrar o estilo em desenvolvimento; a documentação do Next usa ali
  `'unsafe-inline'`, que eu não pus), a imagem nas redes de verdade e o comportamento na Vercel.

### Rodada Q8 e Q9, 16/12/2026

- **Arquivos:** M `src/lib/utils/politica-de-conteudo.ts` (`HASH_DO_ESTILO_DA_IMAGEM` com o comentário de
  origem, alcance e recálculo; recebe o `NODE_ENV` em vez de booleano) · M `.test.ts` (13 testes) · M
  `src/proxy.ts` (passa `process.env.NODE_ENV`). `style-src` fora do desenvolvimento: `'self' 'nonce-…'
  'unsafe-hashes' 'sha256-zlqnbDt84zf1iSefLU/ImC54isoprH/MRiVZGskwexk='`; em desenvolvimento: `'self'
  'unsafe-inline'`.
- **Desvio:** o hash e o nonce **não** vão ao `style-src` de desenvolvimento. Com os três juntos, o navegador
  ignora o `'unsafe-inline'` (regra da CSP; medido no `npm run dev`, Chromium: 33 violações `style-src-elem`
  em `/`, `/sobre` e `/contato`). Só com `'self' 'unsafe-inline'`, como na documentação do Next: 0, 0, 0.
- **RP-12:** `'unsafe-inline'` plantado no `style-src` de produção: código 1, `Tests 5 failed | 8 passed
  (13)`, `AssertionError: 'unsafe-inline' nas diretivas: style-src: expected [ 'style-src' ] to deeply equal
  []`. Desfeito: código 0, `Tests 13 passed (13)`.
- **Comandos:** `npm run verificar` 0 (181 arquivos de tokens, 0 valor à mão) · `npm test` 0, 30 arquivos,
  2565 testes, 0 falhas · `npm run build` 0 · `npx playwright test` 1: 572 passaram, 7 falharam, 18 pulados,
  as mesmas 7 de `interruptor.spec.ts:203` (`/robots.txt`, do `qa-acessibilidade`).
- **Violações (`next start`, 3000 publicado e 3001 não):** raiz não publicada, inicial publicada, `/sobre` e
  `/contato`: **0 em todas**, no Chromium 1280, WebKit iPhone 14 e WebKit 1280. Imagens carregadas no WebKit:
  1/1, 4/4, 2/2, 4/4, com `color` calculado `rgba(0, 0, 0, 0)` (o estilo vale). Controle nos dois motores:
  `style="color:red"` injetado gera 1 `style-src-attr` e fica barrado; `color:transparent` passa.
- **Incompleto:** nenhum teste de ponta a ponta novo (é do `qa-acessibilidade`); o script de medição ficou
  fora do repositório.

### Rodada do defeito 10, 16/12/2026

- **Arquivos:** M `src/app/not-found.tsx` (envoltório `div` em coluna; `<main>` cresce) · M
  `not-found.module.css` (`.pagina` com `min-height: var(--altura-da-janela)` e, sob
  `@supports (min-height: 1dvh)`, `var(--altura-da-janela-dinamica)`; `.principal` com `flex: 1 0 auto`) · M
  `src/estilos/tokens.css` (2 tokens novos, `100vh` e `100dvh`, com origem; nenhum existente alterado). Layout
  raiz e das páginas públicas intactos. Escolha: `dvh`, com recuo em `vh` para navegador sem `dvh`.
- **Medida (`next start` publicado, `/endereco-que-nao-existe`), folga abaixo do rodapé antes → depois:**
  360 × 640: 0 → 0 · 390 × 844: 0 → 0 · 768 × 1024: 0 → 0 · 1280 × 900: 160 → 0 (rodapé 740 → 900) ·
  1920 × 1080: 340 → 0 (740 → 1080). Depois: rolagem horizontal 0 e altura do documento igual ao fim do
  rodapé nas cinco.
- **Comandos:** `npm run verificar` 0 · `npm test` 0, 30 arquivos, 2565 testes, 0 falhas ·
  `npx playwright test tests/e2e/pagina-nao-encontrada.spec.ts` 0, 21 passaram.

### Rodada de correção do revisor e do guardião, 16/12/2026

- **Arquivos:** M `src/app/not-found.tsx` (lê `sitePublicado` na hora do pedido, com `connection()`;
  publicada, a moldura; não publicada, a 404 do próprio framework, importada de
  `next/dist/client/components/builtin/not-found`; comentário corrigido) · M `next.config.ts` e M
  `src/lib/utils/politica-de-conteudo.ts` (`montarPoliticaSemNonce`, só nos endereços que o matcher
  exclui) · M `politica-de-conteudo.test.ts` (+3) · M `src/lib/utils/metadados.ts` (`ICONES_DA_ABA`;
  a 404 com ícone e `description: null`) e `.test.ts` · M `(publicas)/layout.tsx` (usa
  `ICONES_DA_ABA`) · M `dados-da-organizacao.ts` (A4) · M `src/proxy.ts` (só comentário).
- **A3, o caminho:** `headers()` do config com o espelho do matcher
  (`/:caminho(_next/(?:static|image).*|.*\\.(?:png|…|woff2))`) e a política "Without Nonces" da
  documentação do Next, sem `upgrade-insecure-requests`. Sem proxy não há nonce, e pôr imagem e fonte
  no proxy o faria rodar a cada arquivo. O config não diferencia maiúsculas: em `/LOGO.PNG` sai uma
  política só, a do proxy (medido).
- **Curl** (`next start`, 3012 publicado, 3013 não): `/qualquer.png` e `/x.woff2`: publicado 404,
  1 política sem nonce com `frame-ancestors 'none'`, moldura ("Processo seletivo" 6); não publicado
  404, a mesma política, "Processo seletivo" 0, `/sobre` 0, `/equipe` 0, h1 e h2 iguais aos da
  produção. `/logo-liacup-256.png` 200 `image/png` nos dois. Raiz não publicada, corpo bruto:
  "Processo seletivo" 0, `/sobre` 0, `/equipe` 0 (antes, no build anterior: 4, 9, 9). 404 publicada:
  4 ícones, 0 `description`.
- **Navegador** (Chromium 390 px): 0 violações em `/qualquer.png` nos dois modos e em
  `/endereco-que-nao-existe`; menu abre na 404 publicada. JavaScript da raiz não publicada: 7
  scripts, 147.618 bytes transferidos (antes da change 141.272; depois 151.491). Raiz não publicada
  contra a produção, pixel a pixel: `390 px: {"diferentes":0,"total":351000}`,
  `1280 px: {"diferentes":0,"total":1152000}`.
- **Comandos:** `npm run verificar` 0 (181 arquivos de tokens, 0 valor à mão; 547 arquivos da chave)
  · `npm test` 0, 30 arquivos, 2568 testes, 0 falhas · `npm run build` 0 · `npx playwright test` 0,
  662 passaram, 18 pulados.
- **Incompleto:** nenhum e2e novo para A2 e A3 (é do `qa-acessibilidade`), nenhum visto vermelho.
  Diferença medida: na 404 não publicada de `/qualquer.png` o primeiro `<title>` é "Portal LIACUP" e
  o segundo "404: This page could not be found."; na produção, a ordem é a inversa (o layout raiz
  agora é dinâmico); não corrigi. O caminho `next/dist/...` é interno do Next.

### Segunda rodada de correção, 16/12/2026 (A1 do revisor e do guardião; A5 e A6 do revisor)

- **Arquivos:** M `src/lib/utils/politica-de-conteudo.ts` (`montarPoliticaSemNonce` fora do
  desenvolvimento: `script-src 'self'`, `style-src 'self' 'unsafe-hashes' <hash da imagem>`; em
  desenvolvimento, `'unsafe-inline'` e `'unsafe-eval'`; comentário com a consequência aceita) · M
  `politica-de-conteudo.test.ts` (as duas políticas × 4 ambientes, sem `'unsafe-inline'`) · M
  `dados-da-organizacao.ts` (A5: `<` vira o texto `<`) · M `metadados.ts` (A6: `ICONES_DA_ABA`).
  `next.config.ts` sem mudança.
- **RP-12:** planto `'unsafe-inline'` no script sem nonce: `Tests  5 failed | 20 passed (25)`, com
  `política sem nonce (NODE_ENV production) leva 'unsafe-inline' em: script-src`; desfaço:
  `Tests  25 passed (25)`.
- **Navegador** (Chromium 390 px, `next start`, 3012 publicado, 3013 não), `/qualquer.png`:
  publicado 404, título "Página não encontrada · LIACUP", h1 "Página não encontrada", 5 links para
  `/`, cabeçalho e rodapé, 3 violações de `script-src`, 0 de estilo; o menu não abre. Não publicado
  404, título "Portal LIACUP", h1 "404", h2 "This page could not be found.", 0 links para `/`, sem
  moldura, 3 violações de `script-src` e **5 de `style-src`**: a 404 do framework perde a
  centralização (estilo embutido). `/` nos dois modos e `/endereco-que-nao-existe`: 0 violações.
  `/logo-liacup-256.png`, um `.js`, um `.css` e um `.woff2` de `_next/static` e `_next/image`: 200
  nos dois modos.
- **Comandos:** `npm run verificar` 0 (181 arquivos de tokens; 547 arquivos da chave, 0
  ocorrências) · `npm test` 0, 30 arquivos, 2577 testes, 0 falhas · `npm run build` 0 ·
  `npx playwright test` 0, 683 passaram, 18 pulados. Nenhum e2e quebrou.
- **Incompleto:** as 5 violações de estilo da 404 não publicada de `/qualquer.png` não estavam na
  consequência declarada pelo gestor; não as corrigi (liberar exigiria hash novo, decisão do
  gestor). Nenhum e2e mede essa página nesse modo (é do `qa-acessibilidade`).

### Terceira rodada (Q10), 16/12/2026

- **Arquivos:** A `src/lib/utils/hashes-da-404-do-next.ts` (os hashes, com origem, o que liberam e
  o que fazer se o Next mudar o texto) · M `politica-de-conteudo.ts` (`montarPoliticaSemNonce` fora
  do desenvolvimento leva os 5 hashes depois do da imagem; a política com nonce não muda) · M
  `politica-de-conteudo.test.ts` (a sem nonce lista os 6 hashes por extenso, nos 4 ambientes; a com
  nonce, só o da imagem; desenvolvimento, nenhum) · M `specs/cabecalhos-de-seguranca/spec.md`
  (requisito novo da exceção, 3 cenários).
- **São 5 textos, não 1** (Next 16.4.6, `http-access-fallback/error-fallback.js` e
  `styles/access-error-styles.js`, conferidos no HTML servido): 1 elemento `<style>` (o hash vale
  sozinho em `style-src`, uso normal de hash de elemento) e 4 atributos `style` (valem por causa do
  `'unsafe-hashes'` que a diretiva já leva). O teste lista 6 hashes na sem nonce, e não "os dois"
  da decisão literal.
- **RP-12:** planto um hash a mais: `Tests  4 failed | 26 passed (30)`; desfaço:
  `Tests  30 passed (30)`.
- **Navegador** (`next start`, 3012 publicado, 3013 não), `/qualquer.png`: Chromium 390, Chromium
  1280 e WebKit 390, nos dois modos, `script-src` 3, `style-src` 0. Não publicado: h1 "404" em
  x 51 / y 426 (390) e x 496 / y 426 (1280), bloco `flex`, a mesma posição medida em
  `https://www.liacup.com.br/qualquer.png` nas três combinações; centralizada.
- **Comandos:** `openspec validate preparar-lancamento --strict` 0 · `npm run verificar` 0 (182
  arquivos de tokens, 0 valor à mão; 547 arquivos da chave, 0 ocorrências) · `npm test` 0, 30
  arquivos, 2582 testes, 0 falhas · `npm run build` 0 · `npx playwright test` 0, 683 passaram, 18
  pulados.
- **Incompleto:** nenhum e2e mede as violações nem a centralização dessa página (é do
  `qa-acessibilidade`); não medi pixel a pixel contra a produção, só a posição do h1.

### Emenda 1 (404 publicada), 16/12/2026

- **Arquivos:** M `src/app/not-found.tsx` (99 linhas; h1 único "Página não encontrada" com a
  borboleta, "404" em `<p>`, o parágrafo literal da emenda, o link primário com seta) · M
  `not-found.module.css` · A `src/app/ArteDaPaginaNaoEncontrada.tsx` e `.module.css` (grade 3 × 3,
  logo num círculo pelo `next/image`, borboleta, bloco tracejado, bloco inclinado; `aria-hidden`,
  sem animação) · M `src/componentes/ui/Icone.tsx` (variante `seta`) e `Icone.test.tsx` (1 caso) ·
  M `src/estilos/tokens.css` (12 tokens novos, nenhum existente alterado). A não publicada não muda.
- **Contraste sobre `--color-bg` #f5ead8:** "4" `--color-accent-800` 9,05:1; "0" `--color-accent`
  #9b6aaf 3,48:1 (texto grande, ADR-0003, mínimo de 104 px); h1 `--color-accent-700` 6,91:1;
  parágrafo `--color-neutral-800` 8,38:1; botão `--color-bg` sobre `--color-accent-600` 4,84:1.
- **Desvio:** o h1 não usa as maiúsculas do sobretítulo do site. Com `text-transform`, o `innerText`
  vira "PÁGINA NÃO ENCONTRADA" e 16 e2e quebraram (as 7 larguras × 2 endereços e o WebKit 390 e 1280);
  sem as maiúsculas, como na referência, passam.
- **Comandos:** `npm run verificar` 1: só `verificar:specs`, em `openspec/specs/navegacao-publica/spec.md`
  (requisito com mais de 500 caracteres), arquivo que não é meu e que já estava alterado no
  working tree; os passos seguintes, rodados um a um, deram 0 (tipos, lint, formatação, tokens com
  0 valor à mão, chave) · `npm test` 0, 30 arquivos, 2583 testes, 0 falhas · `npm run build` 0 ·
  `npx playwright test` 0, 699 passaram, 18 pulados. Nenhum e2e quebrou depois do desvio.
- **Rolagem horizontal:** nenhuma em 360, 390, 430, 480, 768, 1024 e 1280 (scrollWidth = clientWidth).
- **Prints:** `prints/404-emenda-390.png` e `404-emenda-1280.png`. Método: `next start -p 3107` com
  `SITE_PUBLICADO=true` depois do `npm run build`, Chromium do Playwright, viewport com 900 de altura,
  `deviceScaleFactor: 2`, `fullPage`, `/endereco-que-nao-existe`; o servidor foi parado depois.
- **Proposta:** nenhuma.
- **Incompleto:** os e2e não fixam ainda o "404", o parágrafo, a seta nem a arte (RP-12, é do
  `qa-acessibilidade`); a REFERENCIA-VISUAL §7 não foi tocada (é de `docs/`).

### Emenda 2 (404 publicada sem a arte em uma coluna), 17/12/2026

- **Arquivos (só CSS):** M `src/app/ArteDaPaginaNaoEncontrada.module.css` (`.arte` com
  `display: none` em `max-width: 1024px`; saíram o tamanho e o espaço da arte no celular) · M
  `src/app/not-found.module.css` (saiu o `gap` da coluna única, sem uso com uma só filha visível) ·
  M `src/estilos/tokens.css` (saiu `--largura-arte-da-404-celular`, da Emenda 1, sem outro uso;
  nenhum token existente alterado). O `.tsx` não mudou. A não publicada não muda.
- **Comandos:** `npm run verificar` 0 · `npm test` 0, 30 arquivos, 2583 testes, 0 falhas ·
  `npm run build` 0 · e2e da 404 (`pagina-nao-encontrada`, `navegadores`, `nao-publicado-sem-moldura`,
  `reflow`): 47 passaram, 7 falharam, 12 pulados. As 7 são as esperadas, para o qa ajustar: o teste
  "Emenda 1" do `pagina-nao-encontrada.spec.ts` em 360, 390, 430, 480, 768 e 1024 e o do WebKit 390
  do `navegadores.spec.ts` ("arte não visível" e a composição de uma coluna, em `tests/e2e/nao-encontrada.ts`).
- **Prints:** `prints/404-emenda-2-390.png` (sem a arte) e `404-emenda-2-1280.png` (com a arte). Método:
  `next start -p 3307` com `SITE_PUBLICADO=true` sobre o build, Chromium do Playwright, 900 de altura,
  `deviceScaleFactor: 2`, `fullPage`, `/endereco-que-nao-existe`; o servidor foi parado depois.
- **Proposta:** nenhuma. **Incompleto:** a suíte e2e inteira não foi rodada (só os quatro specs acima).

## Questões Q8 e Q9, entregues ao gestor na ponte em 16/12/2026 21:05

Literais em `liacup-ponte/historico/2026-12-16-2105-preparar-lancamento-parada-q8-q9.md`, seção 1.
Q8: o `style="color:transparent"` do `next/image` barrado pela política de estilo; (a)
`'unsafe-hashes'` com o hash exato, (b) `<img>` simples nas 5 imagens, (c) `'unsafe-inline'` em
`style-src-attr`; recomendado (a). Q9: 72 violações de estilo embutido no `npm run dev`; (a)
`'unsafe-inline'` em `style-src` só em desenvolvimento, (b) deixar e documentar; recomendado (a).

## Decisões do gestor sobre Q8 e Q9, 16/12/2026 21:15 — literal (`para-o-dev.md`)

````
Change: preparar-lancamento · Etapa: decisões Q8 e Q9 · Data: 2026-12-16 21:15

# Para o líder técnico

Parada conferida: branch `feat/preparar-lancamento` em `7a00711`, igual ao remoto, status limpo. Decisões do gestor, 16/12/2026. Registre literal no `relatorio.md`.

- **Q8 (a):** `'unsafe-hashes'` com o hash exato de `color:transparent` em `style-src`. Condições: o e2e no WebKit confere que a imagem aparece e que não há violação de estilo (se o Safari não aceitar `'unsafe-hashes'`, pare e traga como Qn com o que o WebKit mostrou); o teste de unidade da política confere que o único hash de estilo é esse; um comentário no código explica de onde ele vem e o que fazer se o Next mudar o texto.
- **Q9 (a):** `'unsafe-inline'` em `style-src` só com `NODE_ENV === 'development'`. O teste de unidade prova que o build e a política de produção não levam `'unsafe-inline'` em lugar nenhum (RP-12: planta e vê falhar).

Próximo passo: o que a entrega já previa, até o Portão 2 na ponte. Pare no Portão 2.
````

## Questões Q10 a Q12, entregues ao gestor na ponte em 16/12/2026 22:10

Literais em `liacup-ponte/historico/2026-12-16-2210-preparar-lancamento-parada-q10-q12.md`, seção
1: Q10, a política dos endereços que escapam do interruptor ((a) estrita, (b) estrita mais o hash
do estilo da 404 do Next, (c) o proxy também nas imagens e fontes; recomendado (b)); Q11, quem
aprova os 12 prints da 404 ((a) o gestor no Portão 2, (b) o Gabriel; recomendado (b)); Q12, o
`<title>` da 404 não publicada ((a) aceitar e fixar no e2e, (b) investigar; recomendado (a)).

## Decisões do gestor sobre Q10 a Q12, 16/12/2026 22:30 — literal (`para-o-dev.md`)

````
Change: preparar-lancamento · Etapa: decisões Q10 a Q12 · Data: 2026-12-16 22:30

# Para o líder técnico

Parada conferida: branch `feat/preparar-lancamento` em `6558dc6`, igual ao remoto, status limpo. Decisões do gestor, 16/12/2026. Registre literal no `relatorio.md`.

- **Q10 (b):** estrita, mais o hash do estilo embutido da 404 do Next em `style-src` com `'unsafe-hashes'`, como na Q8. A exceção dos endereços com extensão (as 3 recusas de script) fica nomeada na spec. O teste de unidade lista os dois hashes de estilo e nenhum outro.
- **Q11 (a):** os prints da 404 são aprovados pelo gestor no Portão 2, e a linha da §7 diz "aprovado pelo gestor no Portão 2 (acordo de autonomia, 16/12/2026)". Motivo: a 404 é página nova, sem gabarito do protótipo nem texto da liga; a validação humana de verdade acontece quando a liga e o Gabriel olham a homologação inteira antes do lançamento. O alinhamento do RP-14 e do ADR-0006 ao acordo vai para a R1-15, na tabela de ressalvas.
- **Q12 (a):** aceitar e declarar, com o e2e que fixa o corpo atual.

Rodada: esta é a terceira. Revisor e guardião passam **só sobre o diff desta correção**. O que vier sem ser bloqueante vai para a R1-15; só BLOQUEADO confirmado volta, e aí me traz antes de corrigir.

Próximo passo: a correção da Q10, a suíte, o revisor e o guardião sobre o diff da rodada, o archive, o PR, o CI e o P23 na prévia pelas formas da §5, até o Portão 2. Pare no Portão 2.
````

## Emenda 1 do gestor, 16/12/2026 22:45, a página 404 por decisão do Gabriel — literal (`para-o-dev.md`)

Lida pelo líder técnico depois de entregar o Portão 2 (23:50); entra na mesma terceira rodada.

````
## Emenda 1 · 16/12/2026 22:45 · a página 404, por decisão do Gabriel

Decisão do Gabriel, 16/12/2026, literal: "eu achei meio pobrinha a pagina do 404. queria que mostrasse que deu 404, pagina nao encontrada, uma imagem, a logo da liga talvez. mais ou menos nesse estilo mas puxado pro design e estilo do conjunto do site da liacup."

A referência dele está em `C:\Projetos\liacup-ponte\preparar-lancamento-404\referencia-404-gabriel.png`. Dela vale a **composição**, não as cores nem a fonte: texto à esquerda, arte à direita. Tudo com os tokens, as fontes e as borboletas do site.

Só a 404 **publicada** muda. A 404 com o site não publicado continua a do Next (Q10 e Q12 valem como estão).

O que a 404 publicada passa a ter, dentro da moldura do site (cabeçalho e rodapé):
1. **Coluna do texto:**
   - um sobretítulo com uma borboleta pequena e "Página não encontrada";
   - "404" bem grande, na fonte de títulos, com o "0" na cor de destaque que o ADR-0003 permite para texto grande;
   - o parágrafo "Não encontramos o que você procurava. O link pode estar errado ou desatualizado, ou a página foi removida.";
   - o botão primário do site, "Voltar para a página inicial" (Q2), com seta.

   Registre os três textos como rótulos de interface na REFERENCIA-VISUAL §7, decisão do Gabriel de 16/12/2026. O `<h1>` continua sendo um só.
2. **Arte da direita, decorativa** (`aria-hidden`, sem texto): uma grade de blocos com um canto arredondado, como na referência, nas cores da marca (roxo escuro, lilás, lilás claro, creme e o verde de apoio, só pelos tokens):
   - um dos blocos é a logo da liga, num círculo;
   - outro tem uma borboleta;
   - um fica vazio e tracejado, a "página que falta";
   - um fica inclinado, por cima da grade.

   Sem animação, ou com animação que respeite `prefers-reduced-motion`.
3. **No celular:** o texto primeiro e a arte menor embaixo, sem rolagem horizontal em nenhuma das 7 larguras. Acima de 1024 px, as duas colunas lado a lado.
4. **O que continua valendo:** alvo de 44 px, contraste do ADR-0003, axe 0, a política com nonce (a logo pelo `next/image`, já coberta pela Q8), o status 404 e o `noindex`.

Prints da 404 publicada em 390 e 1280 px no Portão 2: **esses vão também para o Gabriel ver**, porque o pedido é dele. Os testes que fixam a 404 publicada mudam junto, com RP-12 no que for novo.

Rodada: o diff desta emenda entra na mesma terceira rodada da Q10. Revisor e guardião passam sobre o diff da rodada (Q10 e emenda), uma vez.
````

## Portão 2 aprovado pelo gestor, com a Emenda 2 e a Q13 (a), 17/12/2026 00:55 — literal (`para-o-dev.md`)

````
Change: preparar-lancamento · Etapa: Portão 2 aprovado com emenda · Data: 2026-12-17 00:55

# Para o líder técnico

Portão 2 conferido: PR 32 aberto, head `66e6987` igual ao local, `mergeable_state: clean`, 6 commits, 75 arquivos; os prints da 404 nova vistos pelo gestor e pelo Gabriel. **Aprovado, com a Emenda 2 abaixo.** Registre literal no `relatorio.md`.

## Emenda 2 · decisão do Gabriel, 17/12/2026

Literal: "em celular tira a imagem, fica melhor, deixa só as mensagens com o botao."

A arte da direita aparece **só com as duas colunas** (a partir de 1024 px). Abaixo disso, a 404 publicada mostra só o sobretítulo, o "404", o parágrafo e o botão. O e2e confere a arte oculta nas larguras de uma coluna e visível nas de duas (RP-12: inverte e vê falhar). Prints novos em 390 e 1280 px na ponte.

Só CSS e teste. **Sem nova passagem de revisor e guardião:** eu confiro o diff e os prints depois do merge.

## Q13 (a)

Merge sem o P23 na prévia, registrado como não verificado. Logo depois do merge, o P16 na produção (`/` e `/sobre`, sem segredo) mede os cabeçalhos; faltou um, correção imediata. Os cabeçalhos com o site publicado ficam medidos no P23 da `release/1.0.0`, quando eu pedir a atualização da homologação (o host dela é o da regra).

## Próximo passo

A Emenda 2, commit e push na branch, CI do PR verde, `headRefOid` conferido, e então o merge (`gh pr merge --merge --delete-branch`), o CI do push na `main` nos 4 jobs e o P16. Entrega final na ponte, com os prints novos, o diff da Emenda 2 e o resultado do P16. Se o CI do PR ficar vermelho, pare e traga.
````

## dev-dados

- **Migrações:** `<números>` · **tabelas:** `<nomes>`
- **Acesso por linha:** `banco:rls` <código> · políticas: <n permissões, n recusas>
- **Tipos:** `banco:tipos:check` <código>
- **Incompleto:** <o que, ou "nada">

## guardiao-visual

Tarefa 3.4, 16/12/2026. A 404 (`/endereco-que-nao-existe`, status 404, `npm run build` e `next start`
com `SITE_PUBLICADO=true`) contra o cabeçalho e o rodapé do protótipo (RP-14) e contra o título e o
botão já aprovados. Não há tela de 404 no protótipo; o gabarito foi `contato` e `processo-seletivo`.

- **Comparado:** 1 página × 390 e 1280 px · lado a lado em
  `openspec/changes/preparar-lancamento/prints/` (`404-lado-a-lado-contato-{390,1280}.png` e
  `404-lado-a-lado-processo-seletivo-{390,1280}.png`). Cabeçalho e rodapé medidos iguais aos de
  `/contato` do site (62/125 px e 843/345 px de altura); título igual ao de Contato (29 e 52 px,
  `#4e3260`).
- **Diferenças:** 10 — 8 adaptação aprovada · 1 correção obrigatória · 0 melhoria a aprovar · 1
  defeito
- **Cada diferença, uma linha:**
  1. Cabeçalho 1280 · sem o botão "Painel" · adaptação aprovada (§4, painel só na R3)
  2. Cabeçalho 1280 · 5 destinos em vez de 10, altura 125 px contra 114,4 · adaptação aprovada,
     herdada: idêntico ao de `/contato` já aprovado; não está na tabela da §3, não é nova aqui
  3. Cabeçalho · nenhum destino sublinhado como atual · adaptação aprovada (a 404 não é destino)
  4. Rodapé · colunas "Portal" e "Conteúdo" só com as páginas da R1 · adaptação aprovada, herdada
     de `/contato`, mesma ressalva do item 2
  5. Rodapé, contato · `liacup.unb@gmail.com`, "FCTS · Campus UnB Ceilândia", ícones e
     `liacup.unb` sem @ · correção obrigatória (§6 e §7)
  6. Rodapé, última linha · centralizada, sem "Protótipo do Portal LIACUP…" · adaptação aprovada (§7)
  7. Rodapé 390 · sem o botão "Painel da diretoria" · adaptação aprovada (§4, R3)
  8. Rodapé 1280 · passo de 44 px nas colunas · adaptação aprovada (§7)
  9. Botão "Voltar para a página inicial" · fundo `#82558f` em vez de `#9B6AAF`, 44 px de altura ·
     adaptação aprovada (§3, ADR-0003 e alvo de toque)
  10. Página inteira, 1280 × 900 · a página é mais curta que a janela: o rodapé termina em 740 px e
      fica uma faixa creme de 160 px abaixo dele · **defeito** (divergência sem explicação; em 390
      não ocorre, a página tem 1151 px)
- **Não comparado:** a 404 contra uma tela de 404 do protótipo, que não existe; as larguras 360,
  768 e 1024 (o defeito 10 pode aparecer em toda janela mais alta que a página, não medido); o
  menu lateral aberto na 404.

### Segunda passagem, 16/12/2026 (depois da rodada do defeito 10)

Mesmo método (`npm run build`, `next start` com `SITE_PUBLICADO=true`, `/endereco-que-nao-existe` status
404, gabarito `contato` e `processo-seletivo`). Janelas: 360 × 640, 390 × 844, 768 × 1024, 1024 × 768,
1280 × 800 e 1280 × 900. Em 390 e 1280 o protótipo é o print oficial; em 360, 768, 1024 e 1280 × 900 é
print gerado por mim do `prototipo/Portal-LIACUP.html` aprovado, no scratchpad, e marcado assim no lado a
lado. Lado a lado: `prints/404-lado-a-lado-{contato,processo-seletivo}-{360,390,768,1024,1280,1280x900}.png`
(12, substituindo os 4 da primeira passagem).

- **Defeito 10: sumiu.** Fim do rodapé = altura da janela = altura do documento em 1280 × 800 (800) e
  1280 × 900 (900, antes 740 com 160 px creme); 1024 × 768: 802 (página maior que a janela); 360, 390 e
  768: 1181, 1151 e 1154. Rolagem horizontal 0 nas seis.
- **Diferença nova: nenhuma.** Cabeçalho e rodapé da 404 com o mesmo texto e a mesma altura dos de
  `/contato` do site nas seis janelas (62/843 até 768, 62/478 em 1024, 125/345 em 1280). O main agora cresce
  e empurra o rodapé para o fim da janela: é o fim do defeito, não diferença nova.
- **As 9 diferenças restantes da primeira passagem continuam iguais** (itens 1 a 9: 8 adaptação aprovada,
  1 correção obrigatória), também em 360, 768 e 1024: rodapé sem "Painel da diretoria" e sem a linha
  "Protótipo do Portal LIACUP…", colunas só com as páginas da R1, contato corrigido. Em 360 o título quebra
  em duas linhas, sem rolagem horizontal: é o texto, não diferença de estilo.
- **Diferenças: 9** — 8 adaptação aprovada · 1 correção obrigatória · 0 melhoria · 0 defeito.
- **Não comparado:** a 404 contra uma 404 do protótipo, que não existe; o menu lateral aberto na 404; 430
  e 480 px; prints oficiais do protótipo em 360, 768 e 1024 (não existem; usei os gerados do HTML).

### Emenda 1 (404 publicada), 16/12/2026

Método: o `.next` do build do `dev-frontend` (BUILD_ID de 23:30, mais novo que todo arquivo da emenda),
`next start -p 3207` com `SITE_PUBLICADO=true`, Chromium do Playwright, `fullPage`, `/endereco-que-nao-existe`
(status 404) e `/contato` em 360 × 640, 390 × 844, 768 × 1024, 1024 × 768, 1280 × 800 e 1280 × 900; servidor
parado. Lado a lado: `prints/404-emenda-lado-a-lado-contato-{360x640,390x844,768x1024,1024x768,1280x800,1280x900}.png`.

- **Veredito: confere com a emenda. Defeitos: 0.**
- **Item 1, texto:** sobretítulo com borboleta e "Página não encontrada", único `<h1>` · "404" em Caprasimo
  (104 px no celular, 179 px em 1280), "0" em `#9b6aaf`, "4" em `#4e3260` · o parágrafo literal da emenda ·
  botão primário "Voltar para a página inicial", 287 × 48, com seta. Nas seis janelas.
- **Item 2, arte:** grade 3 × 3, todo bloco com um canto arredondado (o inferior esquerdo, 32 px), como na
  referência; logo num círculo (bloco central), borboleta (topo, meio), bloco vazio tracejado, bloco verde
  inclinado (cerca de 13°) por cima do canto inferior direito; cores só da marca (roxo escuro, lilás, lilás
  claro, creme, verde de apoio); nenhuma animação.
- **Item 3, disposição:** 360, 390, 768 e 1024: o texto primeiro e a arte embaixo, 280 px (contra 440 px em
  1280); 1280: duas colunas, texto à esquerda e arte à direita, a composição da referência. Rolagem
  horizontal 0 nas seis.
- **Rodapé no fim da janela:** sim nas seis; a página é sempre mais alta que a janela (1046 px em 1280, 1693
  em 390), então o rodapé termina no fim do documento, sem faixa creme.
- **Moldura:** cabeçalho e rodapé com o mesmo texto dos de `/contato` (390 e 1280) e a mesma altura nas seis
  janelas (62/843 até 768, 62/478 em 1024, 125/345 em 1280). As 9 diferenças da moldura contra o protótipo
  são as já listadas (8 adaptação aprovada, 1 correção obrigatória); nenhuma nova.
- **Diferenças contra a referência do Gabriel, todas de cor ou fonte, que a emenda manda não seguir:**
  paleta e fontes do site, botão em pílula, sobretítulo com borboleta no lugar do quadrado.
- **Observação, não defeito:** em 768 e 1024 a arte fica alinhada à esquerda com 280 px, e sobra o lado
  direito vazio; a emenda pede as duas colunas só acima de 1024.
- **Não comparado:** a 404 contra uma 404 do protótipo, que não existe; 430 e 480 px; o WebKit; o menu
  lateral aberto; o rodapé numa janela mais alta que a página, que não ocorre nessas larguras.

## qa-acessibilidade

Tarefas 2.2, 3.3 e 4.3, em 16/12/2026. Arquivos: A `tests/e2e/cabecalhos-de-seguranca.spec.ts`,
`pagina-nao-encontrada.spec.ts`, `seo.spec.ts`, `politica.ts` e `nao-encontrada.ts` (apoio) · M
`interruptor.spec.ts` (Q3 (a)) e `navegadores.spec.ts` (WebKit). `playwright.config.ts` intocado.

- **Cobertura:** 7 larguras do Chromium (360 a 1280) + WebKit 390 (iPhone 14) e 1280. Cabeçalhos: 16
  rotas nos dois modos (6 da lista, 404, `/em-construcao`, robots, sitemap, imagem; raiz, `/sobre`
  307, inexistente 307, robots e sitemap não publicados). Detector: 9 páginas (6 da lista, 404 por dois
  endereços, raiz não publicada) por largura; no WebKit, 8.
- **Medições (`npx playwright test` inteiro, código 0: 662 passaram, 0 falharam, 18 pulados):**
  cabeçalhos `80 de 80` por largura · nonce diferente nas duas respostas `6 de 6`, 132 scripts com o
  nonce da própria resposta · `violações da política: 0` nas 7 larguras e no WebKit 390/1280 ·
  imagens `21 de 21` (WebKit `19 de 19`), `color:transparent` aplicado em todas (Q8 (a) vale no
  WebKit) · script injetado sem nonce: não roda, 1 violação registrada; controle no WebKit: script e
  `style="color:red"` barrados, 2 violações. **404:** axe 0 nas 7 larguras e no WebKit (25 regras
  aplicadas, 23 em 1280) · rolagem 0 · alvos 279 medidos / 0 abaixo de 44 px (link 226×44) · foco
  7 / 0 sem foco visível (contorno 2 px só no foco) · 0 pedido externo · nenhum `aria-current`.
  **SEO:** `endereços conferidos: 6 de 6` · robots nos dois modos e sitemap 404 sem `Location` `3 de 3`
  · JSON-LD só na inicial publicada, `9 de 9` campos · imagem `6 de 6` (200 `image/png` 1200×630), 0
  na raiz não publicada · `/arquivo.txt`, `/outro.xml`, `/ROBOTS.TXT` não publicados: 307.
  `git grep -c --untracked bypassCSP -- tests playwright.config.ts`: código 1. O axe roda sob a
  política (pelo `page.evaluate`, por fora da página); não precisou de outra injeção.
- **RP-12**, cada uma com `git status --porcelain` igual antes e depois (diff vazio, anotado):
  (1) sem `X-Content-Type-Options` no `next.config.ts`: código 1, `rotas conferidas: 0 de 16 ·
  cabeçalhos conferidos: 64 de 80`, `publicado /: X-Content-Type-Options ausente` (as 16 rotas
  nomeadas); de volta: 0, `16 de 16 · 80 de 80`. (2) sem o nonce no `script-src`: código 1,
  `violações da política: 200`, `390 px, /: script-src-elem barrou
  http://localhost:3000/_next/static/chunks/1pcw6gskne7pf.js`; de volta: 0, `violações da política:
  0`; sha256 do arquivo do dev igual antes e depois. (3) `/contato` fora da lista: `endereços no mapa: 5
  · endereços conferidos: 5 de 5`; de volta, `6 de 6`. (4) link tirado da 404: código 1, 6 falhas,
  `360 px: link "Voltar para a página inicial" para /: 0 na página, e não 1` (e 1280 px); de volta: 6
  passaram. (5, a mais) `/vitrine` acrescentado ao `sitemap.ts`: código 1, `fora da lista: 1`, `/vitrine
  aparece no mapa`; de volta, verde.
- **Desvios das plantas:** na (3) o build recusa a entrada tirada com a página no lugar (`O endereço
  "/contato" não está na lista`), então a pasta `contato/` saiu junto, e o `.next/dev` (tipos velhos do
  `npm run dev`, ignorado pelo Git) foi afastado e devolvido. Na (4) o link virou `{false && …}`,
  porque import sem uso para o build.
- **Defeitos:** nenhum. **Para o líder técnico:** o mapa escreve a inicial `https://liacup.com.br/` e o
  canônico `https://liacup.com.br` (mesmo endereço; o teste compara normalizado e imprime os dois); o
  `PADROES-DE-CODIGO.md` §11.2 diz que o vínculo com a UnB só entra no JSON-LD depois de a liga
  confirmar o uso do nome, e a spec e o Portão 1 o puseram.
- **Sem cobertura:** o detector nas páginas abertas pelos outros specs (rodei uma passada própria
  sobre as mesmas páginas); a 404 no WebKit por `/em-construcao`; robots, JSON-LD e imagem não vistos
  vermelhos por este agente (o JSON-LD foi pelo `dev-frontend`); a prévia e a produção (tarefa 2.3).

### Rodada dos achados, 16/12/2026 (A2 e A3 do guardião, A2 do revisor)

Arquivos: A `tests/e2e/nao-publicado-sem-moldura.spec.ts` (A2 do guardião, 2 testes) · M
`cabecalhos-de-seguranca.spec.ts` (+1 teste, A3). Fora de `tests/`, só as plantas, desfeitas.

- **A2 do guardião:** não publicado, corpo lido como texto, 14 marcadores da lista única (5 endereços,
  6 rótulos, 2 colunas, `rodape-coluna-`): `raiz / (HTML): 200 · 14897 bytes · marcadores da
  moldura: 0` (com 1 bloco `self.__next_f.push`) · `/qualquer.png: 404 · 9078 bytes · 0`. Publicado:
  `/qualquer.png: 404 · marcadores presentes: 14 de 14`, `<header>`, `<footer>` e o h1. A raiz pedida
  com `RSC: 1` responde **307 sem corpo** (o proxy não a vê como `/`): 0 bytes, 0 marcadores, nada
  vaza; fica registrado para o líder técnico.
- **A3 do guardião:** `respostas fora do interruptor conferidas: 6 de 6`: `.png` e `.woff2`
  inexistentes 404 com 1 cabeçalho e 1 política, `frame-ancestors 'none'`, nos dois modos;
  `/logo-liacup-256.png` 200 `image/png` nos dois.
- **RP-12.** Build 1, sete plantas juntas, cada uma em arquivo e teste diferentes (a falha nomeia a
  própria): código 1, 7 falharam, 13 passaram (largura-390):
  - nonce fixo no proxy: `páginas com nonce diferente nas duas respostas: 0 de 6`, `/: o mesmo nonce
    nas duas respostas`;
  - exceções alargadas a todo `.txt`/`.xml` (a mais): `/arquivo.txt`, `/outro.xml` e `/ROBOTS.TXT`
    `recebeu 404, Location ausente (esperado 307 para /)`;
  - robots publicado com `Sitemap` em `/mapa.xml`: `sem a linha "Sitemap:
    https://liacup.com.br/sitemap.xml"`, `2 de 3`;
  - `UNIVERSIDADE = 'UnB'`: `campo "parentOrganization.name" com "UnB"`, `8 de 9`;
  - `altura: 600`: `/: og:image:height ["600"]`, `0 de 6`;
  - 404 com a moldura sempre: `raiz / (HTML): marcadores da moldura: 90 (endereço "/sobre" 9, …)`,
    `/qualquer.png: 128`. A primeira versão via só `rodape-coluna-` 8 na raiz: o RSC embutido escreve
    `\"`, e o padrão exigia `"`. Corrigido no teste e visto vermelho de novo (90);
  - política tirada do `next.config.ts`: `respostas fora do interruptor conferidas: 0 de 6`, `0
    cabeçalho(s) Content-Security-Policy`.
  Build 2, só `/sitemap.xml` tirado das exceções: código 1, `/sitemap.xml recebeu 307, Location /
  (esperado 404 sem Location)`. Verde de volta: a execução inteira abaixo, com tudo desfeito.
- **Plantas desfeitas** por cópia do original guardado antes; sha256 antes = depois: `proxy.ts
  c4b0a1dd…0f89` · `next.config.ts 942f28b1…4b45` · `not-found.tsx 48467235…c1b9` · `robots.ts
  c30895e1…275a` · `dados-da-organizacao.ts 5196b64b…9e06` · `metadados.ts fded5ea8…c343`.
  `git status --porcelain` igual ao de antes, fora `?? tests/e2e/nao-publicado-sem-moldura.spec.ts`.
- **`npx playwright test` inteiro (Chromium 7 larguras, WebKit 390 e 1280): código 0, 683 passaram,
  0 falharam, 18 pulados** (antes 662; +21 = 3 testes × 7). Novos: `6 de 6` em 7 larguras,
  `marcadores da moldura: 0` em 21 corpos, `14 de 14` em 7. Servidores parados; 3000 e 3001 livres.
- **Defeitos:** nenhum. **Sem cobertura:** prévia e produção; os testes novos no WebKit (são pedidos
  sem navegador, só no Chromium); extensões do matcher além de `.png` e `.woff2`.

### Terceira rodada (Q10 e Q12), 16/12/2026

Arquivos: A `tests/e2e/fora-do-interruptor.spec.ts` (2 testes, Chromium 7 larguras) e
`fora-do-interruptor.ts` (apoio) · M `navegadores.spec.ts` (+1 teste, WebKit 390 e 1280). Fora de
`tests/`, só as plantas, desfeitas. `playwright.config.ts` intocado.

- **Critério de script (Q10):** não a contagem fixa 3, e sim "cada recusa de script é de script
  embutido, e há uma por script embutido do documento" (mais 0 de estilo, 0 de outra diretiva). Não
  quebra se o Next mudar o número de blocos; acusa recusa a mais, a menos ou de arquivo. Medido: 3
  recusas para 3 scripts embutidos, 0 de estilo, 0 de outra, nos dois modos, em 9 combinações (7
  larguras + WebKit 390 e 1280).
- **Centralização (Q10):** os 5 estilos conferidos um a um pela propriedade calculada (`5 de 5` em 9
  combinações); bloco de fora `flex` em coluna com a altura da janela; centro do conjunto h1 + texto a
  0,0 px do centro da janela nos dois eixos (folga 2 px); h1 em x 36 (360) a x 496 (1280), y 426
  (Chromium) e y 308 (iPhone 14, janela 664). Rolagem horizontal 0.
- **Corpo (Q12 (a)):** h1 "404", h2 "This page could not be found.", 0 header, footer, nav, dialog e
  link, primeiro `<title>` "Portal LIACUP" no HTML e na aba (comentário da aceitação do gestor).
- **RP-12** (largura-390, largura-1280, webkit-390, webkit-1280): (a) hash 2 tirado de
  `hashes-da-404-do-next.ts`: código 1, 6 falharam, `style-src-attr barrou inline`, bloco de fora
  `display:block`, `4 de 5`, desvio -496,4 px; (b1) `generateMetadata` sempre com o título da 404:
  código 1, 4 falharam, `primeiro <title> do HTML "Página não encontrada · LIACUP"`; (b2) moldura
  sempre: código 1, 4 falharam, `moldura na 404 não publicada: header 1, footer 1, nav 4, dialog 1,
  links 21`, h1 `["Página não encontrada"]`. Desfeitas por cópia; sha256 antes = depois:
  `hashes-da-404-do-next.ts d7a76b3b…1c1e` · `not-found.tsx 48467235…c1b9`.
- **`npx playwright test` inteiro: código 0, 699 passaram, 0 falharam, 18 pulados** (antes 683; +16
  = 2 × 7 + 2). Servidores parados; 3000 e 3001 livres.
- **Defeitos:** nenhum. **Sem cobertura:** cada um dos outros 4 hashes não foi visto vermelho
  sozinho (a margem 0 do `<style>` coincide com o reset do site; a linha de 1 px do h1 é a prova
  dele); axe e alvos nessa página do framework (fora do pedido); prévia e produção.

### Emenda 1 (404 publicada), 16/12/2026

Arquivos: M `tests/e2e/nao-encontrada.ts` (`medirEmendaDaNaoEncontrada`) · M
`pagina-nao-encontrada.spec.ts` (+1 teste, 7 larguras) · M `navegadores.spec.ts` (o teste da 404
no WebKit chama a mesma medição). Fora de `tests/`, só as plantas, desfeitas.

- **O que mede**, em `/endereco-que-nao-existe` publicado: "404" visível no `<main>` (1); o
  parágrafo literal (1 `<p>`); a árvore de acessibilidade do `<main>` (`ariaSnapshot`) com 5 nós e
  só eles (região, h1 único, "404", parágrafo, link); a arte achada pela estrutura (a outra filha
  da grade do h1), com `aria-hidden="true"`, 0 caractere, 0 nome, 0 focável, 1 logo com `alt=""`;
  a composição por caixa. Axe, alvo, rolagem, pedidos e política: os testes que já existiam, sem
  duplicar.
- **Medido (`npx playwright test` inteiro, código 0: 706 passaram, 0 falharam, 18 pulados**; antes
  699, +7): `composição da 404 medida em 7 de 7 larguras · uma coluna em 6 · lado a lado em 1 ·
  com falha em 0`; até 1024, a arte começa 35 px abaixo do fim do texto (y 490 contra 455 em 390);
  em 1280, texto x 90-612, arte x 668-1108, alturas sobrepostas. WebKit 390 e 1280: iguais. Na
  404, axe 0 nas 7 larguras e no WebKit, rolagem 0, alvos 18 (15 em 1280) / 0 abaixo de 44 px,
  link 286,92 × 48,38, 0 externo, `violações da política: 0` em 9 combinações.
- **RP-12** (build com as três plantas juntas, 9 projetos): código 1, 9 falharam. (a) arte sem
  `aria-hidden`: `arte sem aria-hidden="true" (aria-hidden null)` em 9 de 9; a árvore continuou com
  5 nós (a arte não tem nada anunciável), então quem pega é a conferência do atributo. (b) "errado"
  → "quebrado": `parágrafo literal ausente` e `não anunciado no conteúdo principal` em 9 de 9. (c)
  `max-width: 1023px`: só em 1024, `texto e arte não estão numa coluna: a arte (y 164) começa antes
  do fim da coluna do texto (y 490), lado a lado`. A primeira execução mostrou a (b) escondendo a
  (c) (a caixa do parágrafo era achada pelo texto literal); corrigi o teste e vi a (c) vermelha de
  novo. (d, a mais) `max-width: 1280px`: 2 falharam (1280 e WebKit 1280), `a arte (x 90) não fica à
  direita do texto`. Desfeitas por cópia; sha256 antes = depois: `ArteDaPaginaNaoEncontrada.tsx
  51d96f56…f7` · `not-found.tsx 22346c89…99943` · `not-found.module.css e0fc4e0f…cf9cd`.
- **Defeitos:** nenhum. Servidores parados pelo Playwright; 3000 e 3001 livres.
- **Sem cobertura:** a seta do link, a borboleta do h1 e os blocos da arte um a um (cor, tracejado,
  inclinado); `/em-construcao` publicado na Emenda 1 (só o teste antigo); a arte com
  `prefers-reduced-motion` (não há animação); prévia e produção.

### Emenda 2 (404 sem a arte em uma coluna), 17/12/2026

Arquivos: M `tests/e2e/nao-encontrada.ts` (`medirEmendaDaNaoEncontrada`: a composição de uma coluna
virou "arte no DOM, oculta, 0 × 0, e h1, parágrafo e link com caixa"; acima de 1024, a arte visível,
com caixa, à direita e lado a lado) · M `pagina-nao-encontrada.spec.ts` e `navegadores.spec.ts`
(títulos e saída). O resto da Emenda 1 (aria-hidden, alt vazio, parágrafo literal, árvore) ficou.

- **Medido (`npx playwright test` inteiro, código 0: 706 passaram, 0 falharam, 18 pulados):**
  `composição da 404 medida em 7 de 7 larguras · uma coluna em 6 · lado a lado em 1 · arte oculta
  em 6 (360, 390, 430, 480, 768, 1024) · arte visível em 1 (1280) · com falha em 0`; WebKit 390
  oculta (0x0), WebKit 1280 visível (texto x 90-612, arte x 668-1108). Árvore do `<main>`: 5 nós em
  9 de 9. 404 no WebKit: axe 0, rolagem 0, alvos 18 (390) e 15 (1280) / 0 abaixo de 44 px.
- **RP-12:** `@media (max-width: 1024px)` → `(min-width: 1025px)` no
  `ArteDaPaginaNaoEncontrada.module.css`: código 1, 9 falharam, ex.: `390 px: a arte está visível,
  e devia estar oculta` / `a arte ocupa 355x355 px`; `1280 px: a arte não está visível` / `não
  ocupa espaço (0x0)` / `não fica à direita do texto`; idem no WebKit 390 e 1280. Desfeita por
  cópia; sha256 antes = depois = `ebb738d4…4cef5e`. Depois, o verde acima.
- **Defeitos:** nenhum. Servidores parados pelo Playwright; 3000 e 3001 livres.
- **Sem cobertura:** a arte entre 1025 e 1279 px (nenhuma largura medida ali); prévia e produção.

## revisor

### Primeira rodada, 16/12/2026 · reprovado

- **Veredito:** reprovado, por um achado de nível 1 lido no código (A1), que o líder técnico
  confirmou em execução (abaixo).
- **Conferiu:** 41 arquivos (7 da change, 22 de `src/`, 7 de `tests/e2e/`, o `next.config.ts` e as
  partes tocadas de `README.md`, PLANO §7, REFERENCIA-VISUAL §7 e SEGURANCA §3) · 6 critérios de
  aceite · 11 requisitos · as decisões Q1 a Q9 · 15 regras (RP-02, 03, 04, 05, 07, 12, 13 e 14;
  padrões §1, §2.2, §2.6 e §3; princípios 5, 8 e 10). Interruptor fiel ao design fora as duas
  exceções; nonce nos três caminhos; fora do desenvolvimento nenhum `'unsafe-inline'` e um único
  hash; nenhum valor à mão em CSS; `tokens.css` só com o bloco novo; JSON-LD fiel ao §1; os 5
  desenhos da borboleta iguais ao protótipo.
- **Achados:**
  - A1 · alta · `src/proxy.ts:123-127` com `src/app/not-found.tsx`: endereço inexistente com
    extensão de imagem ou fonte escapa do interruptor e cai na 404 com cabeçalho e rodapé, inclusive
    com o site não publicado, e sem `Content-Security-Policy` · princípio 8, critério 5 da proposta,
    requisito "Toda resposta do site traz os cabeçalhos de segurança".
  - A2 · RP-12 · verificações novas não vistas falhando: robots, JSON-LD e imagem no `seo.spec.ts`
    (declarados pelo `qa-acessibilidade`), o nonce diferente a cada resposta em
    `cabecalhos-de-seguranca.spec.ts:156-196` e os casos novos de `interruptor.spec.ts:215-219`
    (não declarados, princípio 10).
  - A3 · baixa · `relatorio.md`, tabela da 4.4: `verificar` e `build` sem contador · RP-12.
  - A4 · baixa · `dados-da-organizacao.ts:6`: o comentário diz "nenhum valor escrito aqui", e as
    linhas 21 e 24 escrevem `SIGLA` e `UNIVERSIDADE` · princípio 10.
  - A5 · baixa · `not-found.tsx`: sem o ícone da aba e com a `description` do layout raiz.
  - A6 · baixa · `PLANO-DE-DESENVOLVIMENTO.md:122`: a linha 12 ainda lista o que veio na 14 ·
    princípio 10.
  - Observação: as medidas do esboço em `ComposicaoDaImagem.tsx:20-22` como constantes comentadas,
    não token; a interpretação do RP-02 para a imagem gerada fica com o gestor.
- **Não conseguiu conferir:** nenhum comando (sem terminal); a comparação linha a linha com a
  `main`; os 12 prints; o `README.md` inteiro; `package.json` sem mudança; a prévia (tarefa 2.3).

**A1 em execução, pelo líder técnico** (build desta árvore, `node scripts/iniciar-servidor.mjs
nao-publicado 3007`, subido e parado por mim):

```
curl -sS -i http://localhost:3007/qualquer.png  (cabeçalhos filtrados)
HTTP/1.1 404 Not Found
X-Content-Type-Options: nosniff
Content-Type: text/html; charset=utf-8
corpo: "Processo seletivo" 6 vezes · "Página não encontrada" 5 · "Voltar para a página inicial" 3
curl -sS -i https://www.liacup.com.br/qualquer.png
HTTP/1.1 404 Not Found
<title>404: This page could not be found.
```

Confirmado: sem `Content-Security-Policy` e com a moldura, no modo não publicado; a produção de
hoje mostra o 404 cru do framework.

### Segunda rodada, 16/12/2026 · reprovado

- **Veredito:** reprovado, por A1 (contradiz a Q9 (a) literal e não foi levado como Qn).
- **Conferiu:** 43 arquivos (7 da change sem os PNG; 23 de `src/`, 20 inteiros; 8 de `tests/e2e/`,
  6 inteiros); 6 critérios, 11 requisitos, Q1 a Q9; 16 regras. Fiel: interruptor com as duas
  exceções; nonce nos três caminhos; a 404 não publicada sem moldura, no HTML da raiz e em
  `/qualquer.png`, com teste sobre o corpo; nenhum componente acima de 150 linhas (o maior, 120).
- **Achados:**
  - A1 · alta · `politica-de-conteudo.ts:106-124` e `next.config.ts:58-66`: a política dos
    endereços que escapam do interruptor leva `'unsafe-inline'` em `script-src` e `style-src` em
    produção · Q9 (a) e Q1 (a), spec `cabecalhos-de-seguranca`, princípio 10.
  - A2 · média · `SEGURANCA.md:978`: os 12 prints como "Ativo aprovado" com a aprovação só pedida;
    RP-14, ADR-0006 e checklist I6 pedem aprovação nominal humana · princípio 10, RP-14.
  - A3 · baixa · `not-found.tsx:2` e `:57`: importa a 404 interna do Next
    (`next/dist/client/components/builtin/not-found`), fora da API pública; o primeiro `<title>` da
    404 não publicada é "Portal LIACUP", e na produção de hoje é "404: This page could not be
    found."; nenhum teste fixa isso · princípios 8 e 10.
  - A4 · baixa · tabela da 4.4: Lighthouse e comparação pixel a pixel anteriores à rodada de
    correção · RP-12, princípio 10.
  - A5 · baixa · `dados-da-organizacao.ts:54`: o comentário não diz pelo que `<` é trocado.
  - A6 · baixa · `metadados.ts:14-15`: o comentário diz que os ícones vêm do layout.
  - A7 · baixa · a conferência de escopo do líder técnico com o texto do modelo.
  - Observação: as medidas da imagem como constantes comentadas (RP-02), decisão do gestor.
- **Não conseguiu conferir:** nenhum comando; os 12 prints; três arquivos de teste não abertos; o
  `package.json`; se a 404 interna do Next é igual à da produção; a prévia.

### Terceira rodada (Q10 a Q12), só o diff da rodada, 16/12/2026 · aprovado com ressalva

- **Veredito:** aprovado com ressalva; nada bloqueante. Pela decisão do gestor, os achados vão para
  a R1-15, fora a ressalva 1, que entra como desvio na entrega do Portão 2.
- **Conferiu:** 9 arquivos da rodada e 5 de apoio (os dois arquivos do Next, o detector, o
  `playwright.config.ts`, a versão do `next`); Q10 (b), Q11 (a), Q12 (a); RP-12, RP-05, §1, §2.2,
  princípios 5 e 10. Os 5 textos do Next casam 5 de 5 com os hashes, sem sobra; `next` fixo em
  `16.4.6`; nenhum `'unsafe-inline'` em produção nas duas políticas; 699 = 683 + 2 × 7 + 2.
- **Achados:**
  - 1 · média · `hashes-da-404-do-next.ts:37-48`, `politica-de-conteudo.test.ts:117-129`: a Q10 (b)
    fala em "os dois hashes"; a rodada liberou 5 da 404 do Next (6 com o da imagem). A explicação
    se sustenta e está declarada; vai como desvio na entrega · princípio 10.
  - 2 · baixa · `SEGURANCA.md:978`: "Aprovado pelo gestor no Portão 2" escrito antes do Portão 2;
    se o gestor reprovar os prints, a linha muda no mesmo diff · princípio 10.
  - 3 · baixa · `tests/e2e/fora-do-interruptor.ts`: 297 linhas; `medirNaoPublicada` com cerca de
    135 linhas e quatro responsabilidades · §2.2 · R1-15.
  - 4 · baixa · `politica-de-conteudo.ts:111`: o comentário fixa "as 3 recusas de script", e o
    e2e evita a contagem fixa de propósito · R1-15.
  - 5 · baixa · `fora-do-interruptor.ts:133-141`: toda linha de console que cita "script" é aceita;
    só os eventos garantem uma recusa por script embutido · RP-12 · R1-15.
- **Não conseguiu conferir:** o sha256 de cada hash (sem terminal); o HTML servido; os hashes 1, 3, 4
  e 5 vistos vermelhos um a um (lacuna declarada pelo `qa-acessibilidade`); nenhum comando; o diff
  contra `6558dc6`.

### Terceira rodada, Emenda 1 (404 publicada), 16/12/2026 · aprovado com ressalva

- **Veredito:** aprovado com ressalva; nada bloqueante; os não bloqueantes vão para a R1-15.
- **Conferiu:** 16 arquivos (14 de texto e 2 dos 8 prints); os 9 critérios da emenda cumpridos no
  código; 12 regras (RP-02, RP-03, RP-09 e ADR-0003, RP-12, §1, §2.2, §2.6, a política de conteúdo,
  a arte fora do leitor de tela, princípios 5, 8 e 10).
- **Achados:**
  - A1 · média · `relatorio.md:277-281`: o último `npm run verificar` registrado deu 1 (spec acima
    de 500 caracteres) · RP-12, princípio 10 · pede `npm run verificar` inteiro antes do commit.
    Rodado pelo líder técnico depois do encurtamento: código 0 (abaixo).
  - A2 · baixa · `not-found.module.css:59-69`: o h1 é "aparência de sobretítulo" só pela cor (sem
    maiúsculas, sem o tamanho e o espaçamento do sobretítulo do site); o desvio declarado cita só as
    maiúsculas; vai nomeado na entrega do Portão 2, com os prints do Gabriel.
  - A3 · baixa · `Icone.test.tsx:21-25`: o teste da seta compara `innerHTML` que já difere pelo
    `data-icone`; não mede o desenho · RP-12 · R1-15.
  - A4 · baixa · `src/app/ArteDaPaginaNaoEncontrada.tsx`: componente de apresentação solto na raiz
    de `src/app/` · §1, convenção · R1-15.
- **Não conseguiu conferir:** o diff contra `3882958`; 6 dos 8 prints; nenhum comando.

## guardiao-appsec

O guardião não escreve: o líder técnico registra o relatório em uma tela por passagem, com a lista
de achados inteira; a saída de comando e o aceite do Gabriel vão literais.

### Primeira passagem, modo diff, checklist inteiro (passo 1), 16/12/2026 · BLOQUEADO

- **Veredito:** BLOQUEADO · bloqueante 0 · alta 1 · média 1 · baixa 1 · informativa 0 ·
  conferência completa. 55 arquivos no diff: 28 lidos inteiros, 14 em parte ou por busca, 13 não
  abertos (o `relatorio.md`, por regra, e os 12 PNG). AS-03 a AS-09 e AS-17 sem achado; AS-10 a
  AS-14 e AS-16 não se aplicam. Política correta nas respostas que passam pelo proxy (nonce de
  `randomUUID` por pedido, `'strict-dynamic'`, `object-src 'none'`, `base-uri 'self'`,
  `frame-ancestors 'none'`; Q8 (a) libera um único valor; Q9 (a) só com `NODE_ENV=development`).
  LB-07 não sai da §6 ainda: sai pela P12, depois do merge. `Access-Control-Allow-Origin: *` não
  importa na R1 (sem resposta que dependa de cookie ou sessão; LB-34 aberto até a R3).
- **Achados:**
  - A1 · AS-01 · alta · confirmado · `openspec/changes/preparar-lancamento/prints/` (12 PNG) sem
    linha na §7 do `SEGURANCA.md` (`:956-983`, total 127) · binário sem origem declarada entra no
    repositório público · critério: linha na §7 com caminho, 12 arquivos, origem, quem aprovou e
    quando, total 139, e o caminho movido no archive.
  - A2 · AS-02 · média · confirmado pela documentação e pelo código · `src/app/not-found.tsx:39`,
    `:52`; `not-found.md:138` ("sends each not-found.js file with every route"); comentário de
    `not-found.tsx:20-23` errado · (a) com o site não publicado, o corpo bruto da raiz (dados do
    RSC) leva o cabeçalho e o rodapé da moldura, rótulos e endereços das páginas não lançadas; (b)
    `/qualquer.png` mostra a 404 com a moldura em produção · critério: nenhum dos dois corpos contém
    menu nem colunas do rodapé com o site não publicado, um e2e lê o corpo como texto e foi visto
    vermelho antes da correção, e o comentário fica fiel.
  - A3 · AS-15 · baixa · provável · `src/proxy.ts:125` e `next.config.ts:20-28` · a 404 HTML em
    `/inexistente.png` sai sem `frame-ancestors`; um site pode embutir a moldura verdadeira da liga
    num iframe · critério: toda resposta HTML, inclusive essa, traz `frame-ancestors 'none'` nos
    dois modos (ou a spec nomeia a exceção); o e2e de cabeçalhos pede `/arquivo-que-nao-existe.png`
    nos dois modos e foi visto vermelho antes.
- **Pedidos de comando:**

| Pedido | AS | Comando | Saída | Código |
| --- | --- | --- | --- | --- |
| P1 | AS-01 | `git grep -c -a --untracked -e 'eyJhbGciOi' -- 'openspec/changes/preparar-lancamento/relatorio.md'` | vazia | 1 |
| P2 | AS-01 | o mesmo com `'sbp_[0-9a-z]'` | vazia | 1 |
| P3 | AS-01 | o mesmo com `'gh[pousr]_[A-Za-z0-9]'` | vazia | 1 |
| P4 | AS-01 | o mesmo com `'github_pat_[A-Za-z0-9]'` | vazia | 1 |
| P5 | AS-01 | o mesmo com `'sb_secret_[A-Za-z0-9]'` | vazia | 1 |
| P6 | AS-01 | o mesmo com `'BEGIN [A-Z ]*PRIVATE KEY'` | vazia | 1 |
| P7 | AS-01 | o mesmo com `'_vercel_share=[A-Za-z0-9_-]'` | vazia | 1 |
| P8 | AS-01 | forma da linha no `.env`, por contagem com `grep -c`, sem ler o valor: 1 linha com o nome, 0 com aspas, `#`, valor vazio ou espaço depois do `=`, 0 com espaço ou tab no fim depois de tirar o `\r`; depois `sed -n 's/^VERCEL_AUTOMATION_BYPASS_SECRET=//p' .env \| tr -d '\r\n' \| git grep -c -a -F --untracked -f -` | vazia | 1 |
| P9 | AS-17 | `git diff main -- 'docs/SEGURANCA.md'` | 0 linha removida; um bloco, `@@ -132,6 +132,18 @@` (§3 da R1) | — |
| P10 | AS-17 | `git diff main -- 'docs/PLANO-DE-DESENVOLVIMENTO.md'` | 0 linha removida; um bloco, `@@ -116,6 +116,9 @@` (tabela da R1) | — |
| P11 | AS-15 | depois do push (tarefa 2.3) | pendente | — |
| P12 | AS-15 | depois do merge | pendente | — |

P9 e P10 foram rodados antes da correção do A1 do guardião e do A6 do revisor, que mexem na §7 e no
cabeçalho do `SEGURANCA.md` e na linha 12 do PLANO; a passagem seguinte os recebe de novo.

- **Riscos aceitos pelo Gabriel:** nenhum.

### Segunda passagem, modo diff, checklist inteiro, 16/12/2026 · APROVADO (provisório)

- **Veredito:** APROVADO, provisório até as saídas dos pedidos · bloqueante 0 · alta 0 · média 0 ·
  baixa 0 · informativa 1 · conferência completa (30 arquivos inteiros, 7 por busca, 6 de texto ou
  teste não abertos, os 12 PNG pela origem na §7, o `relatorio.md` não aberto por regra). AS-02 sem
  achado (exceções exatas; a 404 não publicada sem moldura, com teste sobre o corpo). LB-07: o
  código resolve; sai da §6 depois do merge, pela P16. `Access-Control-Allow-Origin: *` não importa
  na R1; LB-34 segue até a R3.
- **Achados:**
  - A1 · AS-15 · informativa · confirmado · `politica-de-conteudo.ts:106-124`,
    `next.config.ts:43-44,58-66`, `cabecalhos-de-seguranca.spec.ts:381-390`,
    `politica-de-conteudo.test.ts:106-108` · a política dos endereços que escapam do interruptor
    leva `'unsafe-inline'` em `script-src` e `style-src` em produção, sem decisão que a nomeie nem
    medida; sem cenário concreto hoje · critério: (a) decisão registrada do gestor e a §3 descrevendo
    essa política, ou (b) a política sem `'unsafe-inline'` fora do desenvolvimento; nos dois, o e2e
    de `FORA_DO_INTERRUPTOR` vermelho se a política diferir da decidida (RP-12).
- **Pedidos de comando:** P1 a P12 (AS-01: commits da branch, `git diff --stat main..HEAD`, as
  buscas de padrão no `relatorio.md`, as três buscas do segredo da Vercel), P13 a P15 (AS-15, a
  prévia depois do push) e P16 (AS-15, a produção depois do merge). Rodam no estado final, antes do
  Portão 2; as saídas entram na passagem seguinte.
- **Riscos aceitos pelo Gabriel:** nenhum.

### Terceira passagem, só o diff da rodada, 16/12/2026 · APROVADO

- **Veredito:** APROVADO · bloqueante 0 · alta 0 · média 0 · baixa 0 · informativa 0 · checklist
  inteiro (passo 1: `docs/SEGURANCA.md` no gatilho). AS-01: a §7 com 12 arquivos, igual ao disco,
  total 139. AS-02: `/qualquer.png` não publicado sem moldura. AS-15: a política com nonce mantém só
  o hash da imagem; a sem nonce tem `script-src 'self'` e o estilo só por `'self'`,
  `'unsafe-hashes'` e 6 hashes; `'unsafe-inline'` e `'unsafe-eval'` só no ramo de desenvolvimento;
  os textos dos hashes são constantes do Next, nada vem do pedido. O `relatorio.md` não foi aberto;
  uma busca do guardião mostrou de passagem 6 linhas dele (nomes de arquivo e prefixos de sha256),
  sem uso na decisão.
- **Achados:** nenhum.
- **Pedidos de comando** (P1 a P16 da passagem anterior continuam):
  - P17 · AS-15 · `git diff HEAD -- 'src/lib/utils/politica-de-conteudo.ts'` · código 0; as linhas
    alteradas são o import (linha 25), o comentário da constante da imagem (só o título), o
    comentário de `montarPoliticaSemNonce` e a linha do `estilo` de `montarPoliticaSemNonce`;
    nenhuma linha de `montarPoliticaDeConteudo` nem do valor de `HASH_DO_ESTILO_DA_IMAGEM`; nenhum
    `'unsafe-inline'` ou `'unsafe-eval'` novo · **passa**.
  - P18 · AS-01 · `git diff HEAD -- 'docs/SEGURANCA.md'` · código 0; 1 linha trocada, a da
    `preparar-lancamento` na §7 (linha 978); nenhuma linha das §4, §5 ou §6 · **passa**.
- **Riscos aceitos pelo Gabriel:** nenhum.

### Invocação de decisão, diff inteiro contra a `main` (`bc4ad91`), HEAD `89796ed`, 16/12/2026 · APROVADO

- **Veredito final:** APROVADO · bloqueante 0 · alta 0 · média 0 · baixa 0 · informativa 1 ·
  checklist inteiro (passo 1); 23 arquivos lidos (16 inteiros), os 12 PNG pela origem da §7 (total
  139 = 127 + 12), o `relatorio.md` não aberto. AS-01 a AS-09 e AS-17 sem achado; AS-10 a AS-14 e
  AS-16 não se aplicam; AS-15 sem achado no código, **não verificado na prévia**. O LB-07 continua
  na §6 até um `curl` medir os cabeçalhos.
- **Achado:** I1 · AS-15 · informativa · confirmado · `docs/SEGURANCA.md:485-495` contra a P14: a
  regra do `<host>` exige o endereço da branch, e a API de deployments devolve o da implantação
  (`portal-liacup-ei95tr4wu-liacup1.vercel.app`); a forma do `curl` não roda na prévia de change
  nenhuma (o caso da Q23 da `autonomia-dos-agentes`) · critério: uma forma da lista fechada mede a
  prévia num host que a API devolveu para o sha da branch, com status `success` de `vercel[bot]`,
  e o segredo só pela entrada padrão · vai para a R1-15 (decisão do gestor).
- **Riscos aceitos pelo Gabriel:** nenhum.

**Saídas dos pedidos, rodadas pelo líder técnico em 16/12/2026** (nenhum valor apareceu):

- P1 `git log --oneline -n 10 HEAD`, 0: `89796ed`, `6558dc6`, `7a00711`, `7fc32a1` acima de
  `bc4ad91`.
- P2 `git diff --stat main..HEAD`, 0: `63 files changed, 5096 insertions(+), 76 deletions(-)`;
  nenhum nome fora da lista recebida.
- P3 a P9, `git grep -c -a --untracked -e '<padrão>' --` neste `relatorio.md`: código 0 e
  `relatorio.md:1` para três padrões (o de JWT, o de chave secreta do Supabase e o de PAT do
  GitHub), as três linhas sendo a tabela dos pedidos da primeira passagem, que cita o próprio
  padrão; código 1 e saída vazia para os outros quatro.
- Forma da linha do `.env`, por contagem: 1 linha, 0 formas erradas, 0 espaço no fim.
  `git rev-parse main` igual a `git ls-remote origin refs/heads/main`: `bc4ad912…490ab`.
- P10 (árvore): 1, vazia. P11, um por commit de `git rev-list main..HEAD` (`7fc32a1`, `7a00711`,
  `6558dc6`, `89796ed`): 1, 1, 1, 1, todas vazias. P12 (índice): 1, vazia.
- P13, a lista de deployments filtrada pelo sha `89796ede0f7bbabfb3c4c4dcbb5e877da348b577`, 0:
  `8619378097	Preview	vercel[bot]`.
- P14, os status do deployment `8619378097`, 0:
  `success	vercel[bot]	https://portal-liacup-ei95tr4wu-liacup1.vercel.app`. O host não é,
  letra por letra, `portal-liacup-git-feat-preparar-lancamento-liacup1.vercel.app`: a forma do
  `curl` (P15, P23 da tarefa 2.3) **não rodou**, e vai ao gestor como Q13.
- P16: depois do merge.

### Emenda 1 (404 publicada), terceira rodada, uma passagem, 16/12/2026 · APROVADO

- **Veredito:** APROVADO · bloqueante 0 · alta 0 · média 0 · baixa 0 · informativa 0 · checklist
  inteiro (`docs/SEGURANCA.md` no diff). 13 arquivos de texto lidos; AS-01 (origem dos 8 PNG em
  `SEGURANCA.md:979`, total 147 = 127 + 12 + 8), AS-02 (a arte e o `next/image` só no ramo
  publicado), AS-04, AS-07 (a logo pelo próprio domínio), AS-08, AS-09 e AS-15 (nenhum `style=`,
  `<style>` ou `<script>` novo; a política não mudou) sem achado; o resto não se aplica. AS-15 na
  prévia e a busca dentro dos PNG ficam com as conferências do estado final.
- **Achados:** nenhum.
- **Pedidos de comando, rodados pelo líder técnico:**
  - P1 · `git diff HEAD -- 'docs/SEGURANCA.md'` · código 0; linhas tocadas: a de versão (os 20
    prints e o total 147), a nova linha da §7 dos 8 prints da emenda e o "Total: 147" · **passa**.
  - P2 · `git diff HEAD -- 'src/app/not-found.tsx'` · código 0; nenhuma linha `+`/`-` com
    `sitePublicado`, `generateMetadata` ou `connection` · **passa**.
- **Riscos aceitos pelo Gabriel:** nenhum.

**Líder técnico, depois da Emenda 1:** `npm run verificar` 0 (specs 15 passed, 0 failed; chave 547
arquivos); `npm test` 0 (30 arquivos, 2583 testes); `npm run build` 0; `npm run test:desempenho` 0
(publicado: 100/100/100 nas 6 páginas; não publicado, a raiz: 100/100, SEO 66); `npx playwright
test` (`qa-acessibilidade`) 0, 706 passaram, 18 pulados; a raiz não publicada contra
`https://www.liacup.com.br/`: `390 px: {"diferentes":0,"total":351000}` e
`1280 px: {"diferentes":0,"total":1152000}`. Linhas removidas contra `3882958`: `tokens.css` 0;
nos três e2e, só imports e o título e a mensagem do teste do WebKit, nenhuma asserção retirada. As
questões do `especificador` (768 e 1024 px em uma coluna; a cor do "0", a seta e a borboleta só na
referência visual) decididas (a) pelo líder técnico, pela leitura direta da emenda.

## Líder técnico — conferência de escopo

Depois de cada passagem: `git status --porcelain --untracked-files=all`, `git diff --cached
--name-only` (vazio em todas), `git rev-parse HEAD` e `git ls-remote origin <branch>` iguais aos de
antes, e `node scripts/conferir-ambiente-local.mjs --change preparar-lancamento` com código 0
(21 comparados, 1 aceito por decisão).

- **especificador:** só `openspec/changes/preparar-lancamento/`.
- **dev-frontend (cinco passagens):** `src/` e `next.config.ts` (exceção aprovada no D10), e a
  própria seção do relatório.
- **qa-acessibilidade (duas passagens):** `tests/e2e/` e a própria seção; as plantas do RP-12 em
  `src/`, `next.config.ts` e `src/app/` desfeitas, com o sha256 igual antes e depois (6 OK).
- **guardiao-visual (duas passagens):** `openspec/changes/preparar-lancamento/prints/` e a própria
  seção.
- **revisor e guardiao-appsec (duas passagens cada):** nenhum arquivo; `git status` igual antes e
  depois.
- **Arquivos fora do escopo, por agente:** nenhum em nenhuma passagem.

## Líder técnico — tarefas 4.4, 4.5 e 4.6, 16/12/2026

**4.4, a suíte inteira e a produção intacta** (depois da correção do defeito 10):

| Comando | Código de saída | Contadores |
| --- | --- | --- |
| `npm run verificar` | 0 | artefatos: 678 arquivos rastreados examinados · ações: 14 referências presas por commit, 0 fora da regra · specs: 15 passed, 0 failed · tokens: 181 arquivos varridos em `src/`, nenhuma cor ou medida à mão · chave: 547 arquivos varridos |
| `npm test` | 0 | `Test Files  30 passed (30)` · `Tests  2565 passed (2565)` |
| `npm run test:e2e` (7 projetos do Chromium e 2 do WebKit) | 0 | `662 passed` · `18 skipped` · `páginas verificadas: 6 de 6 na lista` em 360, 390, 430, 480, 768, 1024 e 1280 |
| `npm run build` | 0 | 12 rotas: 11 dinâmicas (`ƒ`) e `/imagem-de-compartilhamento` estática (`○`), mais o proxy |
| `npm run test:desempenho` | 0 | publicado, `páginas medidas: 6 de 6 pedidas`: desempenho 100, acessibilidade 100 e SEO 100 em `/`, `/sobre`, `/processo-seletivo`, `/projetos`, `/equipe` e `/contato`; não publicado, a raiz: desempenho 100, acessibilidade 100, SEO 66 (só impresso, sem mínimo) |
| `git diff --exit-code main -- docs/conteudo-institucional.md` | 0 | — |
| `git diff main -- src/estilos/tokens.css`, linhas removidas | — | 0 (só os dois tokens novos da 404, `--altura-da-janela` e `--altura-da-janela-dinamica`) |

- O nonce deixou as páginas dinâmicas, e o desempenho continua 100: a condição da Q1 (a) não disparou.
- O SEO 66 da raiz não publicada é o `robots.txt` com `Disallow: /` da Q3 (a): o Lighthouse marca a página como não rastreável. É o efeito pedido.
- A raiz não publicada contra a produção de hoje (`https://www.liacup.com.br/`, a página em construção da `main`), print da página inteira, pixel a pixel, com o servidor local desta branch no modo não publicado (porta 3007, subido e parado por mim): `390 px: {"diferentes":0,"total":351000}` e `1280 px: {"diferentes":0,"total":1152000}`. Não havia print arquivado da raiz; a produção serviu de gabarito.
- Desvio do "Verificar": a tarefa pedia `git diff --exit-code main -- src/estilos/tokens.css` com código 0, mas a correção do defeito 10 acrescentou dois tokens (RP-03 permite token novo); a conferência feita foi a de nenhuma linha removida.

**4.4 de novo, depois da terceira rodada de correção** (A4 do revisor, segunda rodada):

| Comando | Código de saída | Contadores |
| --- | --- | --- |
| `npm run verificar` | 1, depois 0 | a primeira acusou só o Prettier em `tests/e2e/fora-do-interruptor.spec.ts` e `fora-do-interruptor.ts`; formatei os dois com `prettier --write` (só espaço e quebra) e a segunda saiu com 0 |
| `npm test` | 0 | `Test Files  30 passed (30)` · `Tests  2582 passed (2582)` |
| `npm run build` | 0 | — |
| `npm run test:desempenho` | 0 | publicado, `páginas medidas: 6 de 6 pedidas`: desempenho, acessibilidade e SEO 100 nas 6; não publicado, a raiz: 100, 100, SEO 66 (só impresso) |
| `npx playwright test` (`qa-acessibilidade`, terceira rodada) | 0 | 699 passaram, 18 pulados |

- A raiz não publicada contra `https://www.liacup.com.br/`, pelo mesmo método (porta 3007, subida e
  parada por mim): `390 px: {"diferentes":0,"total":351000}` e
  `1280 px: {"diferentes":0,"total":1152000}`.

**4.5, os documentos:** `docs/SEGURANCA.md` §3 da R1 com o parágrafo "Desde a `preparar-lancamento`" (`grep -c -F 'preparar-lancamento' docs/SEGURANCA.md` dá 1); o `README.md`, na tabela do interruptor, com `/robots.txt` e `/sitemap.xml` nos dois modos e o parágrafo de que ligar o interruptor os libera sozinho. `git diff --numstat main -- docs README.md`: `README.md 11 5` (as 5 são as linhas da tabela realinhadas pelo Prettier), `PLANO-DE-DESENVOLVIMENTO.md 3 0`, `REFERENCIA-VISUAL.md 1 0`, `SEGURANCA.md 12 0`.

**4.6, o PLANO §7:** as linhas 14, 14-2 e 15 antes da linha 12 (`lancamento-r1`, que vem por último); `grep -c -F 'preparar-lancamento-2' docs/PLANO-DE-DESENVOLVIMENTO.md` dá 1.
