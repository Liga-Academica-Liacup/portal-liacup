# Design · preparar-lancamento

## Contexto

O motivo está na proposta. O estado de hoje, lido na `main` (`bc4ad91`):

- `src/proxy.ts` é o interruptor. Roda em todo pedido, fora `_next/static`, `_next/image` e as 9
  extensões de imagem e fonte. Não publicado: `/` reescreve para `/em-construcao`; o resto leva 307
  para `/`, inclusive `/robots.txt` e `/sitemap.xml` (de propósito, comentário das linhas 72-77).
  Publicado: `/em-construcao` reescreve para `/_sem-pagina`, que dá o 404 do framework.
- `next.config.ts` só tem `reactStrictMode` e `agentRules: false` (AS-17). Nenhum cabeçalho.
- Não existe `not-found.tsx`, `robots.ts`, `sitemap.ts` nem imagem de Open Graph.
- `src/lib/utils/metadados.ts` monta título, descrição, canônico e Open Graph a partir de
  `paginas-publicas.json`, com `ENDERECO_DO_SITE = 'https://liacup.com.br'`.
- A moldura (cabeçalho e rodapé) está no layout de `src/app/(site)/(publicas)/`, e não no layout
  raiz, para a página em construção não mudar.
- Os e2e rodam contra `npm run build && npm run start`, nas portas do modo publicado e do não
  publicado (`playwright.config.ts`, `webServer`).

Documentação do Next 16.4.6 lida em `node_modules/next/dist/docs/`:
`01-app/02-guides/content-security-policy.md`, `01-app/03-api-reference/03-file-conventions/proxy.md`
(ordem de execução), `01-app/03-api-reference/05-config/01-next-config-js/headers.md`,
`01-app/03-api-reference/03-file-conventions/not-found.md`,
`01-app/03-api-reference/03-file-conventions/01-metadata/robots.md`, `.../sitemap.md`,
`.../opengraph-image.md` e `01-app/02-guides/json-ld.md`.

## Objetivos e não objetivos

- **Objetivo:** cabeçalhos em toda resposta, inclusive 307 e 404; a 404 com a moldura; `robots.txt`
  e `sitemap.xml` decididos pelo interruptor na hora do pedido; JSON-LD e imagem de compartilhamento
  só onde a spec manda.
- **Não objetivo:** mudar o comportamento do interruptor fora das duas exceções da Q3; mudar a página
  em construção; mexer no CI (R1-15).

## Decisões

### D1 — Onde os cabeçalhos moram

Os cabeçalhos fixos (`Strict-Transport-Security`, `X-Content-Type-Options`, `Referrer-Policy`,
`Permissions-Policy`) vão no `headers()` do `next.config.ts`, com `source: '/:path*'`. Pela ordem
de execução (`proxy.md`, "Execution order"), o `headers` do config vem **antes** do proxy, e o
`headers.md` diz que eles são conferidos antes do sistema de arquivos, inclusive `public/`. **Não
conferido na documentação:** se eles chegam também à resposta 307 que o proxy devolve. O teste da
tarefa 2.2 pede a 307 de propósito; se faltar, o dev os põe também na resposta do proxy.

A `Content-Security-Policy` depende da Q1:

- **Q1 (a), recomendada:** no proxy, porque o nonce é novo a cada pedido
  (`content-security-policy.md`, "Adding a nonce with Proxy"). O proxy põe a política no pedido
  (para o framework extrair o nonce e aplicá-lo aos scripts dele) e na resposta, nos três caminhos:
  `next()`, `rewrite()` e `redirect()`. A renderização passa a ser dinâmica com `connection()` no
  layout raiz ("Forcing dynamic rendering"). O que o proxy não cobre (`_next/static`, imagens,
  fontes) não precisa de política: não é documento.
- **Q1 (b) ou (c):** no `headers()` do config, junto dos outros, sem tocar no proxy.

Valores: `Strict-Transport-Security: max-age=63072000` (dois anos), **sem** `includeSubDomains` e
sem `preload`, porque não sabemos que subdomínios a liga usa e o `preload` é difícil de desfazer.
`Referrer-Policy: strict-origin-when-cross-origin`. `Permissions-Policy: camera=(), microphone=(),
geolocation=(), payment=(), usb=()`. Alternativa recusada: `X-Frame-Options`, que o briefing não
pede e o `frame-ancestors` cobre nos navegadores atuais.

### D2 — O conteúdo da política

Com a Q1 (a):

```
default-src 'self'; script-src 'self' 'nonce-<valor>' 'strict-dynamic'; style-src 'self' 'nonce-<valor>';
img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self';
form-action 'self'; frame-ancestors 'none'
```

Em desenvolvimento, `'unsafe-eval'` entra só com `NODE_ENV === 'development'` (a documentação diz
que o React o usa só ali). Fica **fora** `upgrade-insecure-requests`: os e2e servem por `http` em
`localhost`, e a regra poderia trocar os pedidos de subrecurso para `https` e quebrar a página no
teste; o HSTS já faz esse papel em produção. **Não medido:** se algum estilo embutido do framework
(fontes) exige `'unsafe-inline'` em `style-src`; o detector de violação da tarefa 2.2 responde. Se
exigir, o dev para e volta como Qn (o briefing só fala de script).

Por que sem nonce não dá: a documentação mostra a política "Without Nonces" com `'unsafe-inline'` em
`script-src`, e diz que o nonce exige renderização dinâmica porque a página estática não tem pedido
na hora da compilação ("How nonces work"). O caminho de hash é o SRI experimental, que gera
`integrity` dos **arquivos** de script; a documentação não diz que ele cobre o script embutido.

### D3 — Como os cabeçalhos são testados

Um spec novo de e2e lê os cabeçalhos com o cliente de pedido do Playwright (sem navegador), para
cada entrada de `paginas-publicas.json` nos dois modos, mais `/sobre` sem seguir redirecionamento
(307), `/endereco-que-nao-existe` (404), `/robots.txt` e `/sitemap.xml`. Imprime rotas e cabeçalhos
conferidos. O detector de violação escuta o evento `securitypolicyviolation` e o console em cada
página aberta pelos e2e da lista, da 404 e da raiz não publicada, nas 7 larguras. **Proibido** o
`bypassCSP` no contexto do Playwright: ele esconderia exatamente o que se mede. O "script injetado"
do cenário é feito interceptando a resposta HTML no teste e acrescentando um `<script>` sem nonce.
**A conferir na implementação:** se o axe, injetado pelo Playwright, é barrado pela política; se
for, o teste o injeta pela forma que não passa pela página, e não afrouxa a política.

RP-12, cada uma com a violação, o vermelho e o verde literais no relatório: tirar um cabeçalho do
config; tirar o nonce da regra de script (a página quebra e o detector acusa); tirar uma entrada da
lista (o contador do mapa cai).

### D4 — A 404

`src/app/not-found.tsx`, na raiz de `app/`, porque só a raiz trata endereço sem rota
(`not-found.md`, "Good to know"). Ela renderiza dentro do layout raiz, que não tem a moldura; então
compõe o `Cabecalho` e o `RodapePublico` ela mesma, com `<main>`, um `h1` e um link com aparência de
botão para `/`. O título da aba sai da mesma função de metadados, por uma entrada própria **fora**
da lista (só título, sem canônico nem Open Graph), para a regra "nenhuma página escreve metadata à
mão" (§11.1) continuar sem exceção. O `noindex` o framework injeta sozinho em toda resposta 404
(`not-found.md`, "Metadata").

**Risco medido na tarefa 3.2:** a documentação diz que o `not-found` raiz é enviado com **toda**
rota, e carrega os componentes de cliente que importa. O cabeçalho importa o menu lateral (cliente),
então a raiz não publicada pode passar a baixar esse código. A tela não muda; o desempenho da raiz
não publicada é medido antes e depois. Alternativa recusada: `global-not-found.js`, experimental e
fora do layout raiz (refaria fontes e estilos).

### D5 — `robots.txt` e `sitemap.xml`

`src/app/robots.ts` e `src/app/sitemap.ts`, os dois lendo o interruptor (`sitePublicado`) na hora do
pedido. A documentação diz que os dois são guardados em cache por padrão, salvo se usarem API de
pedido ou configuração dinâmica (`robots.md`, `sitemap.md`); como a spec `publicacao-do-site` exige
o modo decidido quando o servidor responde, os dois se declaram dinâmicos. Com a Q3 (a): publicado,
`Allow: /` e o `Sitemap:` absoluto; não publicado, `Disallow: /`, e o `sitemap.ts` chama `notFound()`.
O interruptor ganha duas exceções por **endereço exato** (`/robots.txt` e `/sitemap.xml`), antes do
307, com o motivo no comentário. Nenhuma outra extensão `.txt` ou `.xml` escapa.

Os endereços do mapa saem de `ENDERECO_DO_SITE` mais o `endereco` de cada entrada, a mesma conta do
canônico (Q5 (a) mantém `https://liacup.com.br`).

### D6 — JSON-LD

Só na página inicial, só no modo publicado (a raiz não publicada é a página em construção, que não
muda). Um `<script type="application/ld+json">` com `JSON.stringify(...).replace(/</g, '\\u003c')`,
como manda o `json-ld.md`. Valores: `@type: Organization`, `name` e `alternateName` do §1 do
`conteudo-institucional.md`, `url: ENDERECO_DO_SITE`, `email`, `sameAs` com o Instagram, e
`parentOrganization: { '@type': 'CollegeOrUniversity', name: 'Universidade de Brasília' }`.
Alternativa: `memberOf`, ou nomear a FCTS (o §1 diz "Vínculo: FCTS da UnB"); escolhi a universidade
porque o briefing fala em "vínculo com a UnB" e o rodapé já diz "Universidade de Brasília". O gestor
pode trocar no Portão 1 sem mudar a spec. O teste de unidade confere cada valor contra o documento.
Bloco de dado não é executado, e a política de script não o barra; o detector confirma.

### D7 — A imagem de compartilhamento

Gerada na compilação pelo `ImageResponse` do framework (`opengraph-image.md`: estática por padrão),
com a composição da Q4, sem texto e, por isso, sem fonte. Lê a logo por `readFile` e desenha a
borboleta com o mesmo vetor do componente, nas cores dos tokens. É ligada às páginas da lista pela
função de metadados, e não por arquivo de convenção no `app/` raiz, que valeria também para a página
em construção (spec `seo`, "A página provisória não muda nos metadados"). Alternativa recusada: um
PNG estático em `public/`, que seria binário novo (origem na §7 do `SEGURANCA.md`) e artefato gerado
versionado (RP-13). **Não conferido:** as medidas de `assets/logo-liacup.png`.

### D8 — O `noindex` fora da produção (Q6 (a))

Nada no código. A tarefa 2.3 lê `X-Robots-Tag: noindex` em cada página da lista na prévia da
branch, pela forma do `curl` com o segredo, e a raiz da produção pela forma sem segredo
(`https://www.liacup.com.br/`). O RP-12 é a mesma leitura, com a mesma regra de aceite, sobre a raiz
da produção: fica vermelha.

### D9 — O P23 nesta change

As formas da §5 já existem: `gh api` dos deployments com `?sha=` de **40 caracteres** (o curto dá
lista vazia, registro da `autonomia-dos-agentes`), os status com o `environment_url` de
`vercel[bot]`, o host montado pela regra e comparado letra por letra, e o `curl` com o segredo nas
seis rotas. `<rota>` só aceita letras, números e `-`, então `/robots.txt`, `/sitemap.xml` e um
endereço inexistente **não** vão pelo P23: ficam medidos no e2e local. O P23 registra também se
`Access-Control-Allow-Origin` aparece em cada resposta.

### D10 — Escopos

`dev-frontend`: `src/` e, como exceção a aprovar no Portão 1, `next.config.ts`.
`qa-acessibilidade`: `tests/`. Líder técnico: `docs/SEGURANCA.md` §3, `docs/REFERENCIA-VISUAL.md`
§7, `README.md`, o `relatorio.md` e o Purpose da spec `seo` no archive. `guardiao-visual`: prints da
404 na pasta da change.

## Riscos e contrapartidas

- **Nonce deixa as páginas dinâmicas** → a tarefa 4.4 mede o desempenho; abaixo de 90, para e volta
  como Qn.
- **O axe barrado pela política** → injetar por fora da página; nunca `bypassCSP`.
- **A 404 raiz pesa em toda rota** → medido antes e depois na raiz não publicada.
- **`robots.ts` em cache** → declarado dinâmico; o cenário "Uma compilação, dois modos" pega.
- **O cabeçalho do config não chega à 307** → o teste pede a 307; se faltar, entra no proxy.
- **Mapa apontando para endereço que redireciona** (Q5) → registrado para a `lancamento-r1`.

## Plano de implantação

O merge sobe a produção com o interruptor desligado: a raiz continua em construção, com os
cabeçalhos novos, e `/robots.txt` passa a bloquear (Q3 (a)). Voltar atrás é reverter o PR. Nada muda
no painel da hospedagem.

## Questões em aberto

Nenhuma que mude spec ou tarefa além de Q1 a Q6 da proposta.
