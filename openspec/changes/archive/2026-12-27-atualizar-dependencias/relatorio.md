# Relatório — atualizar-dependencias

Copie para `openspec/changes/<change>/relatorio.md` no começo da change. Cada agente escreve a
própria seção; a do agente que não entrou recebe uma linha dizendo por quê. Número quando houver
número. Incompleto declarado incompleto.

## Líder técnico — Portão 1

**Aprovado pelo gestor em 26/12/2026 23:24**, pela ponte, literal: "**Portão 1 aprovado pelo gestor.** Conferi no disco: branch
`claude/project-thread-tpvf0x` no `49378ac`, só a pasta da change fora do Git; li a proposta e as 15 tarefas. Vale a regra C como está escrita (versão nova que
peça mudança em `src/`, teste, limiar, verificação do CI ou nos tipos do banco: para e vem a mim)."

As perguntas da Q1 à Q5 estão literais na `proposal.md`. As decisões, literais:

- "**Q1 (a).** Sobe o `@lhci/cli` para 0.18.0, com a base medida nas duas versões (D4). A comparação de "sem queda" é sempre contra a base da mesma versão."
- "**Q2 (a).** A exceção no `package.json` leva a `skills` à 1.12.2. No PLANO e no README: o motivo, e que ela sai quando o OpenSpec adotar a versão corrigida.
  Confira a cada atualização do OpenSpec."
- "**Q3 (a).** Nenhuma versão maior agora. O ESLint 10 entra no PLANO, para quando os dois plugins o aceitarem."
- "**Q4.** Levei ao Gabriel, com a minha recomendação de (a). A resposta dele vem como acréscimo, literal. Ela só pesa na 5.1 e no fechamento do grupo: siga da
  1.1 à 4.2 enquanto isso. Se chegar à 5.1 sem a resposta, pare ali."
- "**Q5 (a).** Gere as skills numa cópia fora do repositório e compare. Se diferirem, o diff vem a mim e nada em `.claude/` muda: copiar o pacote de `.claude/`
  é decisão do Gabriel."
- "**Desvios aceitos:** a base dos prints no `49378ac` rodado nesta máquina, com a página em construção incluída; o `--legacy-peer-deps` só para gerar o
  lockfile, desde que o `npm ci` sem opção passe; as pendências de `.tsx` e do `dev-dados.md` fora desta change; a agenda da Vercel no PR do grupo."

## especificador

- **Artefatos:** `proposal.md`, `design.md`, `tasks.md` e `skip_specs: true` no `.openspec.yaml` · 0 requisitos (nenhum comportamento
  observável muda) · 15 tarefas, sem folga
- **Questões em aberto:** Q1 a Q4, medidas pelo líder técnico, e a Q5, acrescentada pelo especificador: as skills que o OpenSpec gera, cuja prova
  de "gerar de novo não muda nada" só vale contra a mesma versão (README, "A versão do OpenSpec importa"). Recomendação: (a) nas cinco
- **Acrescentado ao pedido, pela leitura do repositório:** a página em construção na comparação dos prints, que o `prints:site` não cobre; os tipos
  do banco gerados com as duas versões da ferramenta, porque a conferência só roda no CI da `main`; os quatro pontos presos ao texto da versão de
  hoje (design, D6); a LB-16; e os navegadores na §7 do `SEGURANCA.md`
- **Incompleto:** as medidas são do líder técnico, e o especificador não rodou comando nenhum, nem a validação do OpenSpec. As
  versões de hoje do `cross-spawn`, do `source-map-js` e do `undici` foram lidas no `package-lock.json`

## dev-frontend

### Etapas 1 e 2, tarefas 2.1 e 2.2

Em 27/12/2026, Node 22.22.2, npm 10.9.7. **Arquivos:** `package.json` e `package-lock.json` · **tokens novos:** nenhum · **melhorias de UI ou UX
propostas:** nenhuma. A regra C não disparou em nenhum comando rodado.

| Conferência | Base | Fim da etapa 1 | Fim da etapa 2 |
| --- | --- | --- | --- |
| `npm audit`, total | 41 | 33 | 32 |
| críticos / altos / moderados / baixos | 3 / 23 / 13 / 2 | 0 / 20 / 11 / 2 | 0 / 19 / 11 / 2 |
| `npm audit --omit=dev` | 1 | 0 | 0 |
| `npm ci`, sem opção | — | 0 | 0 |
| `npm test` | 4238 de 4238, na 2ª vez | 0 · 4238 de 4238 · 100 arquivos | 0 · 4238 de 4238 · 100 arquivos |
| `npm run verificar:specs` | 21 itens | 0 · 21 itens, 0 falhas | dentro do `verificar` |
| Build com o banco falso | 0 | não rodado | 0 · 300 arquivos lidos, 0 com projeto do Supabase, 8 com o banco falso |
| `npm run verificar` | 0 | não rodado | 0 · 1290 rastreados · 21 itens · 1027 arquivos do build |

- **Versões:** as da proposta, nas duas etapas, com o `npm ls` em código 0; a `skills` 1.12.2 aparece como `overridden`. `@playwright/test`
  1.62.1, `@axe-core/playwright` 4.13.0, `@lhci/cli` 0.15.1, `axe-core` 4.13.0 e `lighthouse` 12.6.1 não mudaram
- **Lockfile contra o `49378ac`:** 14 entram, 5 saem, 99 mudam · 0 endereços fora de `registry.npmjs.org` · 0 scripts de instalação novos (os
  mesmos 3) · caminhos de pacote de Linux, de 48 para 53. Dos 14, 12 são `@next/safe-image-optimization`, novo no Next 16.5.3, com os binários
  dele. Nenhum `.npmrc`
- **Rede do OpenSpec 2.4.2:** `OPENSPEC_TELEMETRY` e `DO_NOT_TRACK` lidas em `dist/telemetry/opt-out.js`, e `OPENSPEC_NO_UPDATE_CHECK` em
  `dist/core/version-check.js`, linha 66. A `skills` 1.12.2 também lê a `DO_NOT_TRACK`
- **Desvio 1, do D2:** o `npm install` normal **mudou** o lockfile nas duas etapas. O `--legacy-peer-deps` tira o `@testing-library/dom` e 6 pacotes
  dele, e o normal os devolve. Um segundo `npm install` e o `npm ci` não mudaram mais nada. O `@testing-library/dom` passou de 10.4.1 para
  10.4.2, fora da tabela da proposta
- **Desvio 2:** no lugar do `npm audit fix`, `npm update vite` e `npm update undici`, com `--legacy-peer-deps`, para não mexer em pacote das etapas
  seguintes. O `source-map-js` 1.3.0 veio já na etapa 1, com o `vite`: por isso a produção zerou antes da etapa 2
- **Desvio 3:** o build rodou por `scripts/construir-com-banco-falso.mjs`, que chama o mesmo `next build`, e não por `npm run build`
- **Incompleto:** os 32 avisos que sobram não são só do `@lhci/cli`: há correção sem versão maior para o `typescript-eslint` e pacotes dele, `js-yaml`,
  `brace-expansion`, `parse5`, `ws`, `semver` e outros, que não atualizei por não estarem na lista da etapa. A 4.1 precisa deles para chegar a 0.
  A suíte de ponta a ponta não rodou aqui (é da 3.3), então os 5 estilos da 404 do Next 16.5.3 e a frase de recusa do Playwright (D6) **não
  foram conferidos**. Uma conferência avulsa da 404 foi recusada pela barreira, por aspas que ela não analisou, e não insisti

### Etapa 3, tarefa 3.1

Em 27/12/2026, Node 22.22.2, npm 10.9.7. **Arquivos:** `package.json` e `package-lock.json` · **tokens novos:** nenhum · **melhorias de UI ou UX
propostas:** nenhuma. A regra C não disparou em nenhum comando rodado.

| Comando | Código | Contadores |
| --- | --- | --- |
| `npm install`, sem `--legacy-peer-deps` | 0 | 5 pacotes mudados; um segundo `npm install` não mudou nada |
| `npm ci`, sem opção | 0 | 802 pacotes; `package.json` e lockfile com o mesmo sha256 de antes |
| `npm ls @playwright/test @axe-core/playwright` | 0 | 1.66.1 e 4.14.1 |
| `node scripts/verificar-navegador.mjs` | 0 | 2 de 2 navegadores |
| `npm audit` | 1 | 32: 0 críticos, 19 altos, 11 moderados, 2 baixos, iguais aos do fim da etapa 2 |
| `npm audit --omit=dev` | 0 | 0 |
| `npm run verificar:tipos` e `npm run lint` | 0 e 0 | 0 erros |
| `npm test` | 0 | 4238 de 4238 · 100 arquivos |

- **Lockfile contra o fim da etapa 2:** 0 entram, 1 sai (`fsevents` 2.3.2, só de macOS, que o Playwright deixou de pedir), 5 mudam: os dois da
  tarefa, `playwright` e `playwright-core` 1.66.1 e `axe-core` 4.14.1. 0 endereços fora de `registry.npmjs.org` · scripts de instalação de 3 para
  2, nenhum novo · caminhos de pacote de Linux, 53 e 53. Nenhum `.npmrc`
- **Navegadores,** por `npx --no-install playwright install chromium webkit`, código 0, com `PLAYWRIGHT_SKIP_BROWSER_GC=1` só no processo. Todos vieram
  de `https://cdn.playwright.dev`, o endereço oficial, sem usar os endereços de reserva:

| Navegador | Versão | Revisão | Caminho em `cdn.playwright.dev` |
| --- | --- | --- | --- |
| Chrome for Testing | 161.0.8219.4 | 1260 | `/builds/cft/161.0.8219.4/win64/chrome-win64.zip` |
| Chrome Headless Shell | 161.0.8219.4 | 1260 | `/builds/cft/161.0.8219.4/win64/chrome-headless-shell-win64.zip` |
| WebKit | 27.2 | 2413 | `/dbazure/download/playwright/builds/webkit/2413/webkit-win64.zip` |
| FFmpeg, auxiliar | — | 1013 | `/dbazure/download/playwright/builds/ffmpeg/1013/ffmpeg-win64.zip` |

- **Navegadores antigos,** todos ainda na máquina: Chromium e Headless Shell 1234, WebKit 2336 e FFmpeg 1011. O `winldd` 1007 é o mesmo. O disco
  livre foi de 13 para 11 GB
- **Atenção para a 3.3:** o `lighthouse` 12.6.1 usa o mesmo `axe-core` da raiz, que foi de 4.13.0 para 4.14.1. A nota de acessibilidade com o
  `@lhci/cli` 0.15.1 já não sai da mesma régua da base
- **Incompleto:** a suíte de ponta a ponta não rodou (é da 3.3), então a frase de recusa de cada motor no Playwright 1.66.1 e os 5 estilos da 404
  (D6) continuam **não conferidos**. O `npm run verificar` inteiro não rodou nesta etapa, só os tipos e o lint

### Etapa 4, tarefa 4.1

Em 27/12/2026, Node 22.22.2, npm 10.9.7. **Arquivos:** `package.json` (só a linha do `@lhci/cli`) e `package-lock.json` · **tokens novos:**
nenhum · **melhorias de UI ou UX propostas:** nenhuma. A regra C não disparou em nenhum comando rodado.

| Passo | `npm audit` | Lockfile contra o passo anterior | Conferência |
| --- | --- | --- | --- |
| Fim da etapa 3 | 32: 19 altos, 11 moderados, 2 baixos | — | — |
| (a) `npm update` de 12 transitivas, pelo nome | 20: 16 altos, 2 moderados, 2 baixos | 1 entra, 0 saem, 26 mudam; `package.json` igual | `lint` 0 · tipos 0 · `npm test` 0, 4238 de 4238 |
| (b) `@lhci/cli` 0.18.0, com `npm install` | **0** | 38 entram, 107 saem, 83 mudam | abaixo |

| Comando, com tudo no lugar | Código | Contadores |
| --- | --- | --- |
| `npm install`, 2ª vez | 0 | lockfile não mudou |
| `npm ci`, sem opção | 0 | 734 pacotes; `package.json` e lockfile com o mesmo sha256 de antes |
| `npm audit` e `npm audit --omit=dev` | 0 e 0 | 0 e 0 avisos |
| `npm run verificar`, inteiro | 0 | 1022 arquivos do build, 0 ocorrências da chave |
| `npm test` | 0 | 4238 de 4238 · 100 arquivos |

- **Diretas:** 24, os mesmos nomes do `49378ac`, todas com versão exata
- **Lockfile contra o `49378ac`:** de 894 para 834 pacotes: 53 entram, 113 saem, 210 mudam · 0 endereços fora de `registry.npmjs.org` · scripts de
  instalação de 3 para 2, nenhum novo · caminhos de pacote de Linux, de 48 para 53. Nenhum `.npmrc`
- **Não mudaram nesta etapa:** `next` 16.5.3, `react` e `react-dom` 19.3.1, `@playwright/test` 1.66.1, `axe-core` 4.14.1 e `supabase` 2.122.1.
  Nenhum pacote de produção mudou entre o fim da etapa 3 e agora
- **Produção contra o `49378ac`, tudo das etapas 1 e 2:** `next` e `@next/env` 16.4.6→16.5.3 · `react` e `react-dom` 19.2.8→19.3.1 ·
  `scheduler` 0.27.0→0.28.0 · `@swc/helpers` 0.5.23→0.5.24 · `nanoid` 3.3.18→3.3.20 · `source-map-js` 1.2.1→1.3.0 · opcionais: `sharp`
  0.35.5→0.35.6 com os 16 `@img/sharp-*`, os 10 `@img/sharp-libvips-*` 1.3.4→1.3.5 e os 8 `@next/swc-*` 16.4.6→16.5.3 · entram os 12
  `@next/safe-image-optimization*` 0.0.5
- **Lighthouse:** `lhci --version` responde 0.18.0; o `lighthouse` foi de 12.6.1 para 13.9.0
- **Transitivas que pularam versão maior,** dentro da faixa que o pacote de cima pede: no (a), `minimatch` 10→11, que trouxe o
  `@isaacs/nonrecursive-glob-match` 1.1.13 (do mesmo autor, publicado pela primeira vez em 26/10/2026), e `entities` 8→9; no (b), várias do
  `@lhci/cli`
- **Desvio 1:** no (a), `npm update` pelo nome, e não `npm audit fix`, que também subiria `ws`, `qs`, `body-parser` e `compression`, do `@lhci/cli`. No (b),
  o `audit fix` não foi preciso, nem o `--legacy-peer-deps`
- **Desvio 2:** a última `npm test` começou com o `npm run verificar` ainda rodando, em segundo plano. Os dois deram 0
- **Incompleto:** o `verificar` leu o `.next` que já estava no disco, e não um build novo. Lighthouse não medido (é da 4.2). As suítes de ponta a ponta,
  do painel e do banco não rodaram com o lockfile final (são da 6.1). O `npm ci` avisa que o `eslint` 9.39.5 não tem mais suporte (Q3)

## dev-dados

- **Migrações:** nenhuma · **tabelas:** nenhuma · nada mudou em `src/` nem em `supabase/`
- **Acesso por linha:** `banco:rls` 0 · políticas: 958 células, 280 de permissão e 678 de recusa
- **Tipos:** `banco:tipos:check` 1, o esperado com o token falso; os tipos de produção não foram conferidos
- **Tarefa 2.3, primeira parte (26/12/2026):** tipos do projeto de teste gerados com a CLI 2.115.0, só leitura, código 0, 753 linhas,
  sha256 `2a481cc4f2746937dc0fb035cc4c76404b190286262a7375ec4bf8187a288743`, guardados fora do repositório. Contra o `tipos.ts` versionado:
  1 linha diferente, a `PostgrestVersion` (teste `17.1`, versionado `14.18`)
- **Tarefa 2.3, segunda parte (27/12/2026), CLI 2.122.1:** tipos do projeto de teste, código 0, 753 linhas, o mesmo sha256 da primeira geração:
  **0 linhas diferentes**, com a `PostgrestVersion` igual. A regra C não disparou

| Comando | Código | Duração | Contadores | Contra a base |
| --- | --- | --- | --- | --- |
| `npm run test:banco:local` | 0 | 129 s | 684 passados, 0 pulados · 958 células (280 e 678) · 469 fatos | iguais |
| `npm run test:banco` | 0 | 216 s | 683 passados, 1 pulado · 958 células (280 e 678) | iguais |
| `npm run banco:rls` | 0 | 5 s | 469 fatos, 0 sobram, 0 faltam | iguais |
| `npm run banco:tipos:check`, token falso | 1 | — | 0 linhas comparadas · `causa: acesso recusado ou ausente` | sem base |

- **Token falso:** `sbp_` e 40 zeros, só no processo do comando. A CLI devolveu `GenTypesUnexpectedStatusError`, com "Invalid access token"
- **Imagens novas do Docker, 4** (em disco / conteúdo): `postgres` 17.11.0.006 (1,7 GB / 368 MB), `gotrue` v2.197.0 (94,4 / 30,5 MB), `postgrest` v16.5
  (41,1 / 20,6 MB) e `mailpit` v1.31.3 (50,7 / 14,3 MB): cerca de 1,9 GB. O disco livre foi de 23,5 para 21,9 GiB, com outro agente rodando. As 4
  antigas (17.6.1.159, v2.195.0, v16.1 e v1.30.2) continuam lá; nenhuma foi apagada
- **Incompleto:** os tipos de produção com a 2.122.1, que só o CI da `main` confere

## guardiao-visual

- **Comparado:** 30 prints por leva, em 390 e 1280 px, três momentos: antes, com o site novo e com o navegador novo. As imagens ficaram fora do repositório
- **Diferenças:** 0 pixels nas duas comparações
- **Não comparado:** o WebKit e as outras larguras

### Base, tarefa 1.3

Em 26/12/2026, no `49378ac` (Next 16.4.6, Playwright 1.62.1, Chromium 151.0.7922.34), com o build do banco falso.

- **Contagem:** 30 prints em P0a e 30 em P0b (12 com a R2 desligada, 16 com ela ligada, 2 da página em construção), cada leva com o próprio build
- **P0a contra P0b:** 30 comparados, **0 pixels diferentes**, sem tolerância
- **RP-12:** numa cópia, 1 pixel mudado em 1 nível de um canal, um bloco de 10 × 10 e uma linha a mais no fim. Acusados os 3 prints, com 1, 100 e
  390 pixels, código 1. Pasta vazia: NÃO VERIFICADO, código 2
- **Desvio 1, defeito do `prints:site`, já na base:** com a R2 ligada ele sai com código 1 e 15 prints, sem a inicial em 390 px. Ele espera toda imagem
  carregar sem rolar a página, e o logo do rodapé, a 3.992 px do topo e com carregamento sob demanda, nunca é pedido. O CI não vê, porque lá o
  comando roda com a R2 desligada. O print que falta é tirado pela ferramenta de fora, rolando até o fim e voltando. A cada leva, a inicial em
  1280 px tirada do mesmo jeito tem de sair idêntica à do comando, e saiu
- **Desvio 2, a data fixa:** os eventos [EXEMPLO] têm data relativa a hoje. As levas rodam com a data em 26/12/2026, por um arquivo de fora do
  repositório. Com a data de verdade, no mesmo dia: 0 pixels diferentes. Com o dia 27: 4 prints diferentes, 3.745 pixels, em `/` e `/eventos`
- **Incompleto:** o build roda com a data de verdade. Nada foi corrigido em `scripts/`

### P1, tarefa 2.4

Em 27/12/2026, com o Next 16.5.3 e o React 19.3.1. Playwright 1.62.1 e Chromium 151.0.7922.34, os mesmos da base.

- **P0a contra P1:** prints comparados: 30 · com diferença: 0 · pixels diferentes: 0. Código 0, sem tolerância
- **Contexto:** fora o nome da leva e o identificador do build, só Next e React mudaram. Os hashes das 4 fontes do build são iguais aos da base
- **Defeito já conhecido da base, repetido:** o prints:site com a R2 ligada saiu com 1 e 15 prints. A inicial em 390 px foi tirada pela ferramenta
  de fora, e a conferência em 1280 px saiu idêntica à do comando
- **Não verificado:** se os 5 hashes da 404 do Next ainda valem no 16.5.3. A barreira recusou o comando, e a conferência parou ali

### P2, tarefa 3.2

Em 27/12/2026, com o Playwright 1.66.1 e o Chromium 161.0.8219.4. Next 16.5.3 e React 19.3.1, os mesmos da P1.

- **P1 contra P2:** prints comparados: 30 · com diferença: 0 · pixels diferentes: 0. Código 0, sem tolerância. Cada um dos 30 deu 0, com o mesmo
  tamanho, e os 30 arquivos são idênticos também byte a byte. Nenhuma diferença do navegador, visível ou não
- **Contexto:** fora o nome da leva e o identificador do build, só Playwright e Chromium mudaram. Os hashes das 4 fontes são iguais aos da P1
- **RP-12, repetido no Chromium novo:** as 3 diferenças plantadas na base foram acusadas, com 1, 100 e 390 pixels, código 1. Pasta vazia: NÃO
  VERIFICADO, código 2. Nenhuma ferramenta foi ajustada
- **Leva P2b:** não tirada; ela só serviria para separar ruído de diferença, e não houve diferença
- **Defeito já conhecido da base, repetido:** o `prints:site` com a R2 ligada saiu com 1 e 15 prints. A inicial em 390 px foi tirada pela ferramenta
  de fora, e a conferência em 1280 px saiu idêntica à do comando
- **Não coberto:** o WebKit novo e as larguras fora de 390 e 1280

## qa-acessibilidade

- **Medições:** axe 0 violações · rolagem horizontal 0 em 142 medições · 0 alvos abaixo de 44 px nas 72 contagens impressas (tarefa 3.3). O foco é da suíte e
  não foi contado à parte
- **Verificação nova demonstrada falhando:** nenhuma verificação nova
- **Defeitos:** nenhum · **sem cobertura:** o Lighthouse do painel e o Node do CI

### Base, tarefa 1.2

Em 26 e 27/12/2026 (23:40 a 00:24), no `49378ac`, Node 22.22.2, um comando de cada vez, sem trace.

| Comando | Código | Duração | Contadores |
| --- | --- | --- | --- |
| `npm run verificar` | 0 | 82 s | 1290 arquivos rastreados · 29 ações presas de 29 · 21 itens de spec · 332 arquivos nos tokens · 1016 arquivos do build |
| `npm test`, 1ª vez | **1** | 98 s | 4237 passados, **1 falho**, 4238 no total · 100 arquivos |
| `npm test`, 2ª vez | 0 | 39 s | 4238 passados, 0 falhos · 100 arquivos |
| `npm run build` | 0 | 25 s | com o endereço do banco falso (desvio 1) |
| `npx playwright test` | 0 | 734 s | 961 passados, 28 pulados, 0 falhos, 989 no total |
| `npm run test:painel:local` | 0 | 150 s | 92 passados, 0 pulados · 82 contas criadas, 0 sobraram |
| `npm run test:painel` | 0 | 218 s | 89 passados, 3 pulados (só no banco local) · 59 contas criadas, 0 sobraram |
| `npm run test:banco:local` | 0 | 87 s | 684 passados, 0 pulados · 958 células (280 de permissão, 678 de recusa) · 469 fatos |
| `npm run test:banco` | 0 | 197 s | 683 passados, 1 pulado · 958 células (280 e 678) |
| `npm run banco:rls` | 0 | 5 s | 469 fatos |
| Lighthouse, `@lhci/cli` 0.15.1 | 0 | 416 s | 30 execuções · 6 de 6, 1 de 1 e 3 de 3 páginas |
| Lighthouse, `@lhci/cli` 0.18.0, na cópia | 0 | 278 s | 30 execuções · 6 de 6, 1 de 1 e 3 de 3 páginas |

Mediana de 3 execuções, desempenho / acessibilidade / SEO, na nota de 0 a 1 que o relatório grava. Chrome 159 nas duas.

| Modo | Página | 0.15.1 (Lighthouse 12.6.1) | 0.18.0 (Lighthouse 13.9.0) |
| --- | --- | --- | --- |
| Publicado, R2 desligada | `/` | 1 / 1 / 1 | 1 / 1 / 1 |
| Publicado, R2 desligada | `/sobre` | 1 / 1 / 1 | 1 / 1 / 1 |
| Publicado, R2 desligada | `/processo-seletivo` | 1 / 1 / 1 | 1 / 1 / 1 |
| Publicado, R2 desligada | `/projetos` | 1 / 1 / 1 | 1 / 1 / 1 |
| Publicado, R2 desligada | `/equipe` | 1 / 1 / 1 | 1 / 1 / 1 |
| Publicado, R2 desligada | `/contato` | 1 / 1 / 1 | 1 / 1 / 1 |
| Não publicado | `/` | 1 / 1 / 0,66 | 1 / 1 / 0,66 |
| Publicado, R2 ligada | `/` | 1 / 1 / 1 | 1 / 1 / 1 |
| Publicado, R2 ligada | `/noticias` | 1 / 1 / 1 | 1 / 1 / 1 |
| Publicado, R2 ligada | `/eventos` | 1 / 1 / 1 | 1 / 1 / 1 |

As 3 execuções de cada linha deram a mesma nota. O 0,66 é só impresso, sem mínimo. Como a base está no teto, qualquer nota abaixo de 1 na
mediana já conta como queda (D4).

- **Falha que sumiu:** `tests/barreiras/nomes-no-banco.test.mjs`, linha 586, "os três códigos de saída", tempo esgotado em 5000 ms. Passou na 2ª vez. Causa
  não apurada: nenhuma outra suíte rodava, e a 1ª vez levou 98 s contra 39 s da 2ª
- **Desvio 1:** o `npm run build` rodou com as variáveis do banco falso e o valor de prova do CI, porque o `.env` põe no build o endereço que o
  projeto usa para produção. A 6.1 precisa da mesma forma para comparar
- **Desvio 2:** no `verificar`, a conferência da chave leu o `.next` do banco falso que já estava no disco, e não um build novo
- **A cópia do 0.18.0:** `npm ci` e a troca com código 0, sem `--legacy-peer-deps`; `next` 16.4.6, `react` 19.2.8; no `package.json`, só a linha
  do `@lhci/cli` mudou. `node_modules` e `.next` dela apagados
- **Não medido:** o Lighthouse do painel, que o script não cobre, e a versão do Node no CI

### Etapa 3, tarefa 3.3

Em 27/12/2026 (00:52 a 01:18), com tudo novo, menos o `@lhci/cli` 0.15.1. Mesmas formas da base, uma suíte de cada vez, sem trace. A regra C não
disparou, nenhuma suíte precisou ser repetida e nenhum defeito foi encontrado.

| Comando | Código | Duração | Contadores | Base |
| --- | --- | --- | --- | --- |
| `npm run build`, com o banco falso | 0 | 10 s | — | código 0 |
| `npx playwright test` | 0 | 613 s | 961 passados, 28 pulados, 0 falhos | 961 e 28 |
| `npm run test:painel:local` | 0 | 155 s | 92 passados, 0 pulados · 82 contas criadas, 0 sobraram | 92 e 0 |
| `npm run test:painel` | 0 | 224 s | 89 passados, 3 pulados · 59 contas criadas, 0 sobraram | 89 e 3 |
| `R2_PUBLICADA=true npm run test:desempenho` | 0 | 522 s | 30 execuções · 6 de 6, 1 de 1 e 3 de 3 páginas | 30 execuções |

- **Os mesmos casos:** comparados um a um por projeto, arquivo, linha, título e resultado: 989, 92 e 92, com 0 diferenças. A coluna ficou de fora,
  porque o Playwright novo imprime outra (`:356:5` virou `:356:1`). O comparador, fora do repositório, acusou uma troca plantada (código 1)
- **Medidas impressas pela suíte de ponta a ponta,** iguais às da base: violações do axe, 0 · alvos abaixo de 44 px, 0 nas 72 contagens que
  imprimem esse número · rolagem horizontal, 0 em 142 medições
- **Lighthouse 12.6.1, com o `axe-core` 4.14.1:** as 10 medianas iguais às da base, sem queda. Desempenho, acessibilidade e SEO em 1 nas 10
  linhas, menos o SEO de `/` não publicado, 0,66. As 3 execuções de cada linha deram a mesma nota
- **D6, os 5 estilos da 404 do Next:** continuam valendo no 16.5.3. Quem mede: `fora-do-interruptor.spec.ts`, linha 72, nas 7 larguras do Chromium,
  e `navegadores.spec.ts`, linha 465, no WebKit em 390 e 1280. Deu **5 de 5 nas 9 medições**, com 0 recusa de estilo
- **D6, a frase de recusa de cada motor:** as duas continuam reconhecidas, no Chromium 161 e no WebKit 27.2. Quem mede: `fora-do-interruptor.spec.ts`,
  linha 31, e o mesmo caso da linha 465. Nos dois modos, 3 eventos e 3 linhas de console para 3 scripts embutidos, em 18 de 18 medições.
  O caso das linhas plantadas (P-rev5) acusou 2 de 2 em cada um dos 9 projetos
- **Mudou sem reprovar, no axe:** a raiz não publicada tem 19 regras aplicadas, e não 20, nas 7 larguras; o campo de senha, uma a menos por
  estado. Com as duas versões na mesma raiz, em 360 e 1280 px, a regra é a `avoid-inline-spacing`: passava e agora "não se aplica",
  porque a versão nova só a aplica a elemento com `style` que tenha texto visível. Violações 0 e
  itens a conferir 0 nas duas versões. As 70 regras das etiquetas da suíte são as mesmas. No campo de senha, a regra não foi identificada
- **Mudou sem reprovar, no site:** um pedido a menos por página (237, e não 245, na soma das 8 páginas da R2), e 7 scripts de arquivo, e não 8, em `/qualquer.png`. Causa não apurada
- **Incompleto:** o Lighthouse do painel, que o script não cobre, e o Node do CI. Os 28 e os 3 pulados são os mesmos da base

### Etapa 4, tarefa 4.2

Em 27/12/2026 (01:31 a 01:55), `@lhci/cli` 0.18.0, Lighthouse 13.9.0, Chrome 159, Node 22.22.2. **A nota de desempenho da inicial caiu, e a queda
continuou na repetição: pelo D4, vai ao gestor.** Nada foi alterado para passar, e não houve terceira medição.

| Medição | Código | Duração | Contadores |
| --- | --- | --- | --- |
| Depois, 1ª (build novo, código 0) | **1** | 395 s | 30 execuções · 6 de 6, 1 de 1 e 3 de 3 páginas |
| Base, repetida na cópia (`npm ci` e build novo, código 0) | 0 | 403 s | 30 execuções · 6 de 6, 1 de 1 e 3 de 3 páginas |
| Depois, 2ª (build novo, código 0) | 0 | 412 s | 30 execuções · 6 de 6, 1 de 1 e 3 de 3 páginas |

O código 1 é do limiar de 0,9 de desempenho, em `/` com a R2 ligada. Desempenho, mediana e as 3 execuções em ordem de hora:

| Página | Base da 1.2 | Depois, 1ª | Base, repetida | Depois, 2ª |
| --- | --- | --- | --- | --- |
| `/`, publicado, R2 desligada | 1 | **0,95** (0,78 · 0,95 · 1) | 1 (1 · 1 · 1) | 1 (1 · 0,74 · 1) |
| `/`, publicado, R2 ligada | 1 | **0,77** (0,77 · 0,75 · 0,8) | 1 (1 · 1 · 1) | **0,97** (0,74 · 1 · 0,97) |
| As outras 8 linhas | 1 | 1 | 1 | 1 |

Acessibilidade em 1 nas 10 linhas e SEO em 1, menos o 0,66 de `/` não publicado: iguais à base nas três medições.

- **O que derruba a nota:** o bloqueio da linha principal (TBT), de 152 a 716 ms nas 8 execuções abaixo de 1 do depois; na base repetida, no máximo 74 ms em `/`.
  Em cada uma há uma tarefa longa, de 209 a 784 ms, que o Lighthouse não atribui a arquivo nenhum ("Unattributable"). O CLS é 0 em todas as de `/`
- **A máquina não estava igual:** havia um jogo aberto, iniciado às 01:19:40, durante a 1ª medição do depois, e outro desde as 01:43:26, no meio da base
  repetida e em toda a 2ª do depois. A base repetida também teve uma execução abaixo de 1 (0,94, em `/` não publicado). A velocidade da máquina que o Lighthouse grava (`benchmarkIndex`), em `/`, foi de 3083 a 3633 na base da 1.2 e de 1360 a 2733 hoje.
  Isso pode explicar a queda, mas **não está provado**: a base repetida mediu `/` com a R2 ligada já com o jogo aberto, e deu 1 nas 3
- **Causa não apurada:** se é a máquina ou o site novo. Para separar, falta repetir a base e o depois com a máquina livre, o que passa da repetição
  única do D4 e depende do gestor
- **Conferências:** `git diff 49378ac --stat -- lighthouserc.json scripts tests src` sem saída; `package.json` e `package-lock.json` com o mesmo sha256 antes e
  depois. O `npm ls` lista 2 pacotes "extraneous" (`@emnapi/runtime` e `@img/sharp-wasm32`), com código 0
- **Incompleto:** o Lighthouse do painel, que o script não cobre, e o Node do CI

## Líder técnico — parada na 4.2, levada ao gestor em 27/12/2026

Q6. A nota de desempenho da inicial caiu com as versões novas, e a queda continuou na repetição única do D4, com um jogo aberto na máquina. Mede-se de novo?

- (a) Uma medição a mais, com a máquina livre do começo ao fim e a ordem base, depois, base, depois. Vale a mesma regra do D4: a mediana do depois igual ou maior que a da base, por página, nas duas rodadas. Se cair de novo, não há outra repetição: a causa se investiga, voltando uma versão por vez. · custo: uns 30 minutos de máquina parada
- (b) Investigar já, voltando uma versão por vez, sem medir de novo antes. · custo: várias medições, e pode ser atrás de um defeito que não existe
- (c) Aceitar a queda e seguir. · custo: fica sem resposta se o site ficou mais lento na página mais visitada
- Recomendo (a), porque as duas medições do depois tiveram o jogo aberto, e a máquina rendeu bem menos que na base da 1.2.

**Decisões do gestor, 27/12/2026 02:04,** pela ponte, literais:

- "**Q6 (a).** Uma medição a mais, com a máquina livre do começo ao fim e a ordem base, depois, base, depois, pela regra do D4. O Gabriel fecha o jogo e avisa. Se cair de novo, a causa se investiga voltando uma versão por vez, e você me traz o resultado antes de mudar qualquer coisa."
- "**Desvios aceitos:** o `@testing-library/dom` 10.4.2 devolvido pelo `npm install`, já que o `npm ci` sem opção passa; as transitivas `minimatch` e `entities` com versão maior dentro da faixa pedida, que o revisor e o guardião olham na 6.2."
- "**O `prints:site` com a R2 ligada** (sai com 1 e 15 prints, porque o logo do rodapé da inicial em 390 px só carrega rolando): é de antes e fica fora desta change pela regra C. Entra na `painel-em-subdominio`, que vai mexer nos prints; registre no `relatorio.md`. Os 30 prints completados por ferramenta de fora ficam aceitos como prova desta change."
- "**Para o relatório, sem ação agora:** a regra a menos do axe na raiz não publicada e os 237 pedidos contra 245 nas 8 páginas da R2. O guardião diz na 6.2 se algum dos dois pede apuração."
- Sobre a 19ª chave do `.git/config`: "é `branch.claude/project-thread-tpvf0x.vscode-merge-base`, gravada pelo VS Code do Gabriel ao abrir a branch nova (arquivo mudado às 02:21 UTC de 27/12). Não é nossa nem perigosa: ponha na lista aceita da conferência do ambiente, com essa origem, ou descarte as chaves `vscode-merge-base` da contagem." **Nada a mudar:** a lista já aceita esse nome (`scripts/conferir-ambiente-local/funcoes.mjs:226`), e por isso a conferência deu 0 fora da lista.

### A resposta do Gabriel à Q4, 27/12/2026

Pergunta do gestor (26/12 23:24, repetida em 27/12), literal: "Você aceita que os 41 avisos de dependências continuem aceitos até o merge do segundo grupo, e não só até o fim desta change?" Antes dela, o gestor explicou: quase todos são de ferramentas que rodam na máquina dele e no CI; um só, alto, no que vai para produção, o `source-map-js`, sem caso conhecido de ataque; estender poupa um PR e uns 20 minutos de CI.

Resposta do Gabriel, literal: "sim"

Gestor: "**Q4 (a).** O segundo grupo fecha com as três changes (`atualizar-dependencias`, `painel-em-subdominio`, `painel-de-noticias`). Na 5.1, a LB-27 diz que está resolvida na branch e que o aceite dura até o merge do grupo, com a pergunta e a resposta literais acima. A 5.1 pode andar enquanto a máquina não fica livre."

### A medição da Q6 (a), 27/12/2026, das 02:30 às 02:49: a 4.2 passou

Rodada pelo líder técnico, depois de o Gabriel fechar o jogo ("ok, ta fechado"), com `@lhci/cli` 0.18.0 e Lighthouse 13.9.0. Cada medição teve 30 execuções e código 0:

| Ordem | Desempenho | Acessibilidade | SEO | Velocidade da máquina, em `/` |
| --- | --- | --- | --- | --- |
| Base | 1 nas 30 | 1 nas 30 | 1, e 0,66 no não publicado | 2883 a 3708 |
| Depois | 1 nas 30 | 1 nas 30 | igual | 3542 a 3797 |
| Base | 1 nas 30 | 1 nas 30 | igual | 3531 a 3783 |
| Depois | 1 nas 30 | 1 nas 30 | igual | 3502 a 3762 |

O bloqueio da linha principal foi 0 ms nas 36 execuções de `/`. **Sem queda, pela regra do D4.** A queda da 1ª tentativa não se repetiu com o jogo fechado. A máquina não estava parada por inteiro: Chrome, Discord, Blitz, Docker e o serviço de fundo do Riot Client continuaram abertos, nas quatro medições.

## Líder técnico — tarefa 5.1, 27/12/2026

- **Documentos:** `SEGURANCA.md` 3.25 (LB-27 e os navegadores na §7), README (OpenSpec 2.4.2 e a exceção da `skills`), PLANO (obrigações do segundo grupo, ESLint 10, saída da exceção e o `prints:site`) e o comentário do `ci.yml`. A LB-16 espera o guardião. `npm run formatar:check` com código 0
- **`ci.yml`:** só uma linha de comentário. No lockfile, o `supabase` e os 8 `@supabase/cli-*` 2.122.1 não têm script de instalação
- **`openspec --version`:** antes, 2.1.0; depois, 2.4.2 na global e na do projeto. A global instalada fica em `C:\nvm4w\nodejs`. Há uma segunda cópia global, a 2.1.0, em `AppData\Roaming\npm`, que vem depois no caminho e não responde. Não foi removida
- **Skills (Q5):** 6 arquivos comparados. A 2.1.0 gera os 6 iguais aos versionados. A 2.4.2 muda os 6 e cria 6 arquivos novos: a skill `openspec`, com 3 referências, e 2 referências na `openspec-explore`. Nada em `.claude/` mudou; o diff foi ao gestor na Q7

Q7. A 2.4.2 gera skills diferentes das versionadas. Troca-se agora?

- (a) Trocar numa change própria, com o pacote preparado para o Gabriel copiar. Até lá, as skills da 2.1.0 seguem com a ferramenta 2.4.2, como o README já diz. · custo: por um tempo, a demonstração do README pede a versão antiga
- (b) Trocar nesta change. · custo: um passo do Gabriel, e o guardião audita instruções novas de agente junto com as versões
- Recomendo (a), porque as skills atuais continuam funcionando, e instrução de agente merece revisão separada.

## Líder técnico — tarefa 6.1, 27/12/2026, das 02:50 às 03:16

A partir de um `npm ci` limpo, um comando de cada vez, com o jogo fechado. Todos com código 0 na primeira vez. `package.json` e lockfile com o mesmo sha256 antes e depois.

| Comando | Base, no `49378ac` | Agora |
| --- | --- | --- |
| `npm ci`, sem opção | — | código 0 |
| `npm audit` · `--omit=dev` | 41 · 1 | 0 · 0 |
| `npm run build`, com o banco falso | código 0 | código 0 |
| `npm run verificar` | código 0 | código 0 · 1290 rastreados · 0 ocorrências do valor da chave |
| `npm test` | 4237 de 4238 e, na 2ª vez, 4238 | 4238 de 4238 · 100 arquivos |
| `npx --no-install openspec validate --all --strict` | 21 | 21 passaram, 0 falharam |
| `npx playwright test` | 961 e 28 pulados | 961 e 28 pulados |
| `npm run test:painel:local` | 92 | 92 · 82 contas criadas, 0 sobraram |
| `npm run test:painel` | 89 e 3 pulados | 89 e 3 pulados · 59 contas criadas, 0 sobraram |
| `npm run test:banco:local` | 684 · 958 células (280 e 678) · 469 fatos | igual |
| `npm run test:banco` | 683 e 1 pulado · 958 células | igual |
| `npm run banco:rls` | 469 fatos | 469 fatos, 0 sobram, 0 faltam |
| `R2_PUBLICADA=true npm run test:desempenho`, 0.18.0 | tudo 1, e SEO 0,66 no não publicado | igual, 30 execuções |

`git diff 49378ac --stat`: 8 arquivos rastreados, mais a pasta da change. Nada em `src/`, `tests/`, `scripts/`, `supabase/`, `lighthouserc.json` nem `.claude/`. No `ci.yml`, uma linha de comentário.

## revisor

### Passagem 1, 27/12/2026

- **Veredito:** aprovado com ressalva. Nenhum achado impedia o Portão 2
- **Conferiu:** os 8 arquivos do diff e os 5 da pasta · 6 de 6 critérios de aceite, pelas saídas · 24 dependências diretas, todas exatas · 834 de 834 pacotes do
  registro oficial, com `integrity`
- **`minimatch` 11 e `entities` 9:** não preocupam. Só de desenvolvimento: a primeira no lint, a segunda pelo `parse5` do `jsdom`, nos testes. O
  `@isaacs/nonrecursive-glob-match` só compara texto e não tem dependência nem script de instalação
- **Achados, todos corrigidos pelo líder técnico:**
  - A1 · o mínimo do Node no PLANO, no `tasks.md` e no `design.md`: 22.22.2, pelo `jsdom`, e não 22.19
  - A2 · faltava no PLANO o motivo da exceção da `skills`, e o README punha o aviso na `skills`, e não no `tar`
  - A3 · o sal da Vercel faltava na linha da `aceite-da-r3` do PLANO, como o briefing pedia
  - A4 · o ESLint 10 depende também do `eslint-plugin-react`
  - A5 · faltava a lista dos comentários com a versão antiga (abaixo)
  - A6 · campos do modelo em branco nas seções do guardião visual e do QA
  - A7 · o aceite novo da LB-27 sem o caminho inteiro
  - A8 · de antes desta change: o README dizia 23 dependências diretas; são 24, desde a `entrar-no-painel`
- **Não conseguiu conferir:** o `git diff` e os sha256, sem terminal; as imagens dos prints; o `settings.local.json`, o lado do GitHub e o CI; a data de publicação
  do `@isaacs/nonrecursive-glob-match`; as skills da Q5; e os números intermediários das etapas 1 a 3

**Os comentários que continuam citando a versão em que a medida foi feita** (D6), sem mudança, porque mexer neles poria `src/`, `scripts/` e `tests/` no diff:
`src/lib/utils/hashes-da-404-do-next.ts:15`, `scripts/arquivo-de-variaveis/funcoes.mjs:10` e `:49`, `scripts/banco-local/funcoes.mjs:12`,
`scripts/verificar-rls.mjs:22`, `scripts/verificar-tipos-do-banco/funcoes.mjs:15`, `scripts/validar-specs.mjs:8`, `tests/barreiras/tipos-do-banco.test.mjs:13` e
`:172`, e `tests/e2e/fora-do-interruptor.ts:61`. Os testes que dependem deles passaram com as versões novas.

### Passagem 2, 27/12/2026

- **Veredito:** aprovado com ressalva. Nada impede o Portão 2 local
- **Conferiu:** 8 de 8 arquivos do diff e 5 de 6 da pasta · 6 de 6 critérios de aceite (o 2 e o 5, só pelo relatório) · os 8 achados da passagem 1, corrigidos no disco
- **Achados, abertos e levados ao gestor na Q8,** porque corrigi-los pede uma terceira rodada:
  - R1 · `docs/SEGURANCA.md:693` · diz que `openspec --version` dá a versão que gerou as skills. Hoje ele responde 2.4.2, e as skills são da 2.1.0
  - R2 · `docs/SEGURANCA.md:1510` · a leitura da origem dos navegadores novos no CI, no PR do grupo, não está nas obrigações do PLANO
  - R3 · `docs/SEGURANCA.md:1512` · a linha do WebKit antigo ainda chama o 1.62.1 de "a versão do `@playwright/test` no `package-lock.json`"
- **R4, feito pelo líder técnico:** `npm run formatar:check` e `npm run verificar:specs` de novo depois das correções de texto, código 0 nos dois
- **Observações, sem ação agora:** a troca das skills em `.claude/` é decisão do Gabriel, e o README diz "até o gestor decidir"; o README não cita a terceira cópia do
  OpenSpec, a 2.1.0 em `AppData\Roaming\npm`; o `clip` do roteiro do sal só existe no Windows; as perguntas Q1 a Q5 estão literais só na `proposal.md`; a Q7
  (a) pede linha no PLANO
- **Não conseguiu conferir:** `git diff`, `git status` e sha256, sem terminal; os prints; as duas gerações dos tipos; as skills da Q5; as medições de antes da
  6.1; o lado do GitHub, o CI e o `settings.local.json`

### Passagem 3, 27/12/2026, só no diff desde o `5ff1450`

- **Veredito:** aprovado com ressalva. Nada impede o Portão 2 local. A opção funciona e faz o que o gestor decidiu
- **Conferiu:** 8 de 8 arquivos do diff · 9 pedidos do gestor, 8 cumpridos e 1 em parte (o achado 1, no comentário do `next.config.ts`) · o código do Next 16.5.3,
  comparado com o do 16.4.6: só três opções escrevem no `AGENTS.md`
- **Achados, nenhum corrigido:** corrigir o comentário pede uma quarta rodada
  - R5 · baixa · `next.config.ts:55` · "nova no Next 16.5" é falso: a opção existe desde a 16.4.0, e o novo na 16.5 é escrever no `AGENTS.md` a cada `next dev`
  - R6 · baixa · `next.config.ts:48-49` · "sempre que detecta um na sessão" deixou de valer: a 16.5.3 escreve sempre. O `.gitignore` já diz certo
  - R7 · baixa · `next.config.ts:51-55` · o comentário não dá o nome `experimental.agentFeedback`, e chama de "terceira" a opção que no `.gitignore` é a segunda
  - R8 · informativa · `tasks.md:3` e `proposal.md:3` · os dois ainda dizem 15 tarefas, que é o limite. Com a 6.3, são 16. **Desvio declarado:** a 6.3 nasceu da Q8 (a),
    depois do Portão 1
  - R9 · informativa · `next.config.ts:55-58` · nenhum texto diz que o `false` desliga também o lembrete de atualização de segurança do Next no `next dev` e no
    `next build`. O `npm audit` cobre o mesmo risco
- **Não conseguiu conferir:** a suíte de ponta a ponta, que ainda rodava; o código de saída do `npm test`; a hora do `formatar:check`; `git diff`, `git status` e
  sha256, sem terminal; o lado do GitHub, o CI e o `settings.local.json`. **O líder técnico completa:** o `npm test` saiu com 0 e rodou depois das mudanças em
  `next.config.ts`, `.gitignore`, `docs/` e README; a ponta a ponta está na tarefa 6.3

## guardiao-appsec

O guardião não escreve: o líder técnico registra o relatório em uma tela por passagem, com a lista
de achados inteira; a saída de comando e o aceite do Gabriel vão literais.

### Passagem 1, 27/12/2026

- **Veredito:** APROVADO COM RESSALVAS · bloqueante 0 · alta 0 · média 1 · baixa 1 · informativa 4 · conferência completa. Nenhum achado bloqueia
- **Achados:**
  1. AS-17 · média · confirmado · `next.config.ts:48-54` e `node_modules/next/dist/server/lib/start-server.js:464` · com o Next 16.5.3, todo `next dev` cria ou altera o
     `AGENTS.md`, mesmo com `agentRules: false`, por uma opção nova, `experimental.agentUpgrade`, ligada por padrão. O texto manda agentes seguirem os lembretes de
     atualização do Next. O `.gitignore` impede o arquivo de entrar no Git, e a conferência do ambiente para quando ele aparece · critério: numa cópia limpa, o
     `next dev` não cria o arquivo, visto falhando antes; a opção desligada no `next.config.ts`; o AS-17 e os comentários do `next.config.ts` e do `.gitignore`
     nomeando as três opções · quem decide é o gestor, pela regra C
  2. AS-01 · baixa · provável · `README.md:1266-1276` · numa troca futura do sal feita só pelo README, o valor pode ficar no histórico da área de transferência do
     Windows, ou ir a outro aparelho · critério: antes de copiar, conferir que o histórico e o compartilhamento estão desligados, como no item 0 do roteiro
  3. AS-08 · informativa · confirmado · o `npm ls` marca `@emnapi/runtime` 1.11.3 e `@img/sharp-wasm32` 0.35.6 como "extraneous" logo depois do `npm ci` · os dois
     estão no lockfile, com origem oficial · critério: apurar se aparecer um terceiro
  4. AS-08 · informativa · confirmado · o `eslint` 9.39.5 não tem mais suporte · critério: o PLANO dizer em que change ele sobe
  5. AS-17 · informativa · confirmado · `docs/SEGURANCA.md:693` · o mesmo que o R1 do revisor
  6. AS-17 · informativa · confirmado · `docs/SEGURANCA.md:1398` e `:1401` · a LB-16 não diz que está resolvida na branch, e a LB-27 aponta para a pasta do archive, que
     ainda não existe · critério: o caminho existir letra por letra no archive, e as duas saírem da lista juntas no merge do grupo
- **Os cinco pontos pedidos:** o `@next/safe-image-optimization` está em produção, mas inativo, por uma opção desligada por padrão; aceitar o `minimatch` 11, o
  `entities` 9 e a exceção da `skills`; nenhum afrouxamento achado no Next em interruptor, `proxy`, CSP, cookies, cabeçalhos, ações nem imagem; a LB-16 e a LB-27
  estão resolvidas na branch e saem da lista no merge; e nem a regra a menos do axe nem os 237 pedidos pedem apuração
- **Pedidos de comando:** P1 a P7 · AS-01 · `git grep -c -a --untracked -e '<formato>' -- 'openspec/changes/atualizar-dependencias/relatorio.md'`, com os formatos de
  `sb_secret`, `sbp`, JWT, token do GitHub (dois), `_vercel_share` e chave privada · os sete com saída vazia e código 1
- **Não verificado:** os cabeçalhos na prévia e os navegadores no CI, que são do PR do grupo; os binários; e o `relatorio.md`, que ele não abre, coberto pelos P1 a P7
- **Riscos aceitos pelo Gabriel:** a LB-27, até o merge do grupo ("A resposta do Gabriel à Q4", acima)

**O achado 1, provado pelo líder técnico** numa cópia fora do repositório, sem `.env`, com `next dev` 16.5.3. Como está hoje, a página respondeu 200 e o `AGENTS.md`
foi criado: "Generated upgrade instructions in AGENTS.md. Set `experimental.agentUpgrade: false` in next.config to disable." Com
`experimental: { agentUpgrade: false }`, a página respondeu 200 e nenhum arquivo foi criado. No repositório, nada mudou, e o `AGENTS.md` não existe.

Q8. O Next 16.5.3 escreve um `AGENTS.md` a cada `npm run dev`, por uma opção nova ligada por padrão. Corrige-se nesta change, junto com as frases de documento que ficaram abertas?

- (a) Sim: a opção desligada no `next.config.ts`, os textos do achado 1, o aviso do achado 2, a anotação da LB-16 e o R1 a R3 do revisor. Depois, o revisor, na terceira rodada, e o guardião, na segunda; e o build, os testes e a suíte de ponta a ponta de novo. · custo: uma linha fora do que a proposta previa, a terceira rodada do revisor e perto de uma hora
- (b) Deixar para a `painel-em-subdominio`. · custo: até lá, cada `npm run dev` cria o arquivo, com instrução a agentes, e a conferência do ambiente para
- Recomendo (a), porque o problema nasce nesta atualização, e a correção já foi provada na cópia.

**Decisões do gestor, 27/12/2026 03:40,** pela ponte, literais:

- "**Q8 (a).** Desligue o `experimental.agentUpgrade` no `next.config.ts`, com uma linha de comentário dizendo por quê (o `next dev` gravaria um `AGENTS.md` com instruções a agentes). Corrija junto os textos do achado 1, o aviso do achado 2 (histórico da área de transferência do Windows antes de copiar o sal, no README, como no roteiro), a anotação da LB-16 e o R1 a R3 do revisor. Autorizo a 3ª rodada do revisor e a 2ª do guardião, só no diff desde o `5ff1450`. Depois, build, testes e ponta a ponta de novo, e a prova de que o `next dev` não cria mais o arquivo. O resto da regra C continua valendo."
- "**Q7 (a).** As skills da 2.4.2 vão numa change própria, mais adiante, com o pacote preparado para o Gabriel copiar. Copiar o pacote de `.claude/` é decisão dele, e eu levo quando a change chegar. Até lá, as skills da 2.1.0 seguem com a ferramenta 2.4.2, como o README já diz. Registre no PLANO, depois do segundo grupo."
- "**Desvios aceitos:** a contagem de dependências diretas corrigida para 24; o commit e o push parciais antes do archive; o Node mínimo 22.22.2 pelo `jsdom`, já no PLANO; a troca do ESLint registrada sem change marcada (fica para quando os plugins aceitarem o 10, pela Q3 (a))."
- "**A segunda cópia global do OpenSpec 2.1.0** em `AppData\Roaming\npm`: fica onde está. Se o Gabriel tiver de rodar o OpenSpec, o README já diz para conferir `openspec --version`."

### A correção da Q8 (a), 27/12/2026

- **`next.config.ts`:** `experimental: { agentUpgrade: false }`, com o motivo no comentário. **`.gitignore`:** só o comentário, com as três opções
- **`SEGURANCA.md`:** o AS-17 com as três opções e o bloqueio da nova (achado 1); a LB-16 resolvida na branch (achado 6); o que o `openspec --version` mostra (R1 e
  achado 5); a leitura da origem dos navegadores no CI, agora também no PLANO (R2); e a linha do WebKit antigo (R3)
- **README:** o aviso do histórico antes de copiar o sal (achado 2) e a troca das skills em change própria (Q7). **PLANO:** a change das skills, depois do segundo grupo
- **Prova:** numa cópia sem `.env`, com o `next.config.ts` igual byte a byte ao do repositório, o `next dev` 16.5.3 subiu, a página respondeu 200, e o `AGENTS.md` não
  foi criado. Antes da linha, na mesma cópia, era criado (acima)
- **Achados 3 e 4:** só registro. Os dois "extraneous" são os citados, sem um terceiro; o ESLint fica como o gestor aceitou

**A conferência depois da correção,** 27/12/2026, das 03:39 às 03:50, pelo líder técnico, todos os comandos com código 0, com os números da 6.1:

| Comando | Resultado |
| --- | --- |
| `npm test` | 4238 passaram, em 100 arquivos |
| `npm run build` · `npm run verificar` | 1296 rastreados (os 1290 e os 6 da pasta da change), 0 ocorrências da chave, 21 specs |
| `npx playwright test` | 961 passaram e 28 pulados; os 989 casos, comparados um a um com a 6.1, iguais |
| `npm audit` · `npm audit --omit=dev` | 0 · 0 |

Não rodados de novo: painel, banco e Lighthouse. A opção só age no `next dev` e no lembrete do `next build`, e o gestor pediu build, testes e ponta a ponta.

### Passagem 2, 27/12/2026, só no diff desde o `5ff1450`

- **Veredito:** APROVADO COM RESSALVAS · bloqueante 0 · alta 0 · média 0 · baixa 1 · informativa 4 · conferência completa. Nenhum achado bloqueia, e nenhum foi corrigido
- **Achados:**
  1. AS-08 · baixa · provável · `next.config.ts:59` · o lembrete do Next era o único aviso de falha de segurança que chegaria sozinho a quem mantém o site. Não há
     `npm audit` nem Dependabot no CI, e nenhum documento diz quem confere os avisos quando não há change aberta. A falta de rotina já existia · critério: estar
     escrito quem confere, com que frequência e como, valendo depois da entrega final, com a primeira conferência registrada. Pode ser em outra change; religar a
     opção não é a saída
  2. AS-17 · informativa · confirmado · `docs/SEGURANCA.md:500-502` · a regra pede olhar cada versão nova do Next, mas o gatilho do modo diff não inclui a mudança só
     de versão · critério: dizer que mudar a versão do `next` aciona o AS-17, mesmo sem tocar o `next.config.*`
  3. AS-17 com AS-09 · informativa · provável · `next/dist/cli/next-upgrade.js:362` e `:553`, `next/dist/lib/upgrade/setup-ci.js` · o `npx next upgrade --ci` cria branch,
     fluxo e PR por dentro, e o `--agent` abre outra sessão de agente e religa a opção. Nada no projeto os chama · critério: a §5 ou o AS-17 dizer que agente não
     roda `next upgrade` sem decisão registrada
  4. AS-17 · informativa · confirmado · `next.config.ts:48-58` · as mesmas três imprecisões do comentário (R5 a R7 do revisor), sem consequência direta
  5. AS-01 · informativa · hipótese · as saídas do `next dev` trazem o endereço de rede da máquina, que não pode ir ao repositório nem à ponte · **conferido pelo líder
     técnico:** o endereço não está em nenhum dos dois
- **As quatro perguntas:** a opção fecha o caminho no `next dev`, e `build`, `start` e `typegen` não escrevem o arquivo; a perda do lembrete é pequena e é o achado 1; o
  bloqueio novo do AS-17 é mais rígido que o de antes; e o comentário não tem consequência direta de segurança
- **Pedidos de comando:** P1 · AS-01 · `git check-ignore -v -- 'openspec/changes/atualizar-dependencias/relatorio.md'` · saída vazia, código 1. Com ele, o arquivo no
  `git status` e a busca de segredo com código 0, o AS-01 do relatório fica sem achado, pela §5
- **Não verificado:** os cabeçalhos na prévia, que são do PR do grupo; os alertas do painel do GitHub; e o que ainda rodava, a ponta a ponta, que está na tarefa 6.3

Q9. A revisão e a auditoria da correção deixaram pontos pequenos de texto e uma rotina que falta. Quando se resolvem?

- (a) Na `painel-em-subdominio`, a próxima do grupo: o comentário do `next.config.ts`, o gatilho do AS-17 por versão do Next e o `next upgrade` fora do alcance de agente. A rotina de conferir os avisos de segurança fica no PLANO, para antes da entrega final. · custo: por uma change, o comentário fica impreciso na branch
- (b) Agora, com a quarta rodada do revisor e a terceira do guardião. · custo: mais uma rodada inteira e a ponta a ponta de novo, por texto que não muda o que o site faz
- Recomendo (a), porque nada disso chega à `main` antes do PR do grupo.

## Líder técnico — conferência de escopo

Escopo de escrita é instrução, não trava: depois de cada passagem, o `git status` só pode mostrar
arquivos do escopo daquele agente. Escopos esperados — `especificador` `openspec/` ·
`dev-frontend` `src/` · `dev-dados` `src/` e `supabase/` · `guardiao-visual` prints da change ·
`qa-acessibilidade` `tests/` · `revisor` nenhum · `guardiao-appsec` nenhum.

- **Arquivos fora do escopo, por agente:** nenhum, nas passagens da 1.2 à 6.2 (27/12/2026). Depois de cada uma: índice vazio, HEAD `49378ac`, 242
  commits, `main` remota igual, branch fora do remoto, conjunto `21128245` sem mudança e a conferência do ambiente com código 0. Nas duas da 6.3, também nenhum:
  tudo igual, com o HEAD e a branch remota em `5ff1450`, 243 commits, e 21 chaves no `.git/config`, 0 fora da lista (as 2 novas são do envio da branch)
