# Tarefas · homologacao-r1

14 tarefas, uma de folga. Comandos em sintaxe de bash (Git Bash). Escopos no `design.md`, D1. As
tarefas seguem as recomendações das Q1 a Q7; o que a decisão do Gabriel mudar, muda aqui antes do
apply: com a Q1 (b), a 3.1 sai e a 3.2 vira a execução na máquina do D4 (13 tarefas); com a Q2 (b),
a parte do P23 da 5.5 sai; com a Q5, a Q6 ou a Q7 em (b), a linha correspondente da 1.1 sai.

**Linha de base, medida pelo líder técnico com `wc -l`:** `pagina-inicial.spec.ts` 1802,
`leitura-da-inicial.ts` 338 e `apoio.ts` 62, soma 2202. As metas da 2.2 saem desses números, com −150
em cada uma.

## 1. Documentos

- [ ] 1.1 **Líder técnico, depois do Portão 1:** o `docs/PLANO-DE-DESENVOLVIMENTO.md` (§6, linha 10
      da R1 pela Q5 (a), §10 item 2 pela Q6 (a)) e o `README.md` (Q7 (a)), com o texto do D9.
      Verificar:
      - `grep -c -F 'link compartilhável' docs/PLANO-DE-DESENVOLVIMENTO.md` dá pelo menos 2 (§6 e
        linha 10), e `grep -c -F 'pelo link de prévia' docs/PLANO-DE-DESENVOLVIMENTO.md` dá 0 (a
        frase da §6; o "link de prévia" da R0 e do §8 fica);
      - `grep -c -F 'num endereço próprio' docs/PLANO-DE-DESENVOLVIMENTO.md` dá 0;
      - `git diff --numstat main -- docs/PLANO-DE-DESENVOLVIMENTO.md` e `git diff --word-diff main --
        docs/PLANO-DE-DESENVOLVIMENTO.md` mostrando mudança só na §6, na linha 10 e no §10 item 2;
      - `grep -c -F 'release/1.0.0' README.md` dá pelo menos 1, e `git diff --numstat main --
        README.md` com 0 linhas removidas fora da seção de publicação.
- [ ] 1.2 **Líder técnico, depois do Portão 1 (Q2 (a)):** o `docs/SEGURANCA.md`, §5 (a regra do
      `<host>` e as formas com e sem segredo valendo para a prévia da `release/1.0.0`) e §3 da R1
      (a linha "Desde a `homologacao-r1`"), com o cabeçalho de versão. Verificar:
      - `grep -c -F 'portal-liacup-git-release-100-liacup1.vercel.app' docs/SEGURANCA.md` dá pelo
        menos 1, e `grep -c -F 'homologacao-r1' docs/SEGURANCA.md` dá pelo menos 2 (o cabeçalho de
        versão e a linha da §3);
      - `git diff --word-diff main -- docs/SEGURANCA.md` mostrando mudança só no cabeçalho, na §3 e
        na §5, e nenhuma na §7;
      - nenhuma forma da lista fechada perdeu condição: as linhas removidas do `git diff` são só as
        trocadas pela emenda, conferidas uma a uma no relatório.

## 2. Os testes da inicial

- [ ] 2.1 **qa-acessibilidade:** a lista de garantias "antes" em
      `openspec/changes/homologacao-r1/garantias-da-inicial.md` (D2, item 1) e o tempo de `npx
      playwright test tests/e2e/pagina-inicial.spec.ts` antes de qualquer mudança. Verificar: o
      arquivo com uma linha por garantia e o total impresso no fim; a lista de registros à parte, com
      o `anelNoPixel`; o tempo e o número de testes no relatório; `git status --porcelain -- tests
      src` vazio.
- [ ] 2.2 **qa-acessibilidade:** o enxugamento (D2, itens 2 a 7), com a Q4 (a). Verificar:
      - `wc -l tests/e2e/pagina-inicial.spec.ts` com no máximo 1652, e a soma com
        `tests/e2e/leitura-da-inicial.ts` e `tests/e2e/apoio.ts` com no máximo 2052;
      - `grep -c 'anelNoPixel' tests/e2e/pagina-inicial.spec.ts` dá 0;
      - `npx playwright test tests/e2e/pagina-inicial.spec.ts` com código 0 nos 7 projetos, o teste
        da ordem imprimindo `7 larguras medidas` uma vez só e pulado nos outros seis com o motivo, e
        o tempo ao lado do da 2.1;
      - o `garantias-da-inicial.md` com a coluna "onde está agora" preenchida em toda linha, e o
        mesmo total de garantias de antes;
      - as asserções `:131` e `:186` com o texto igual, pelo `git diff main --
        tests/e2e/pagina-inicial.spec.ts` (Q16 (a)).
- [ ] 2.3 **qa-acessibilidade:** RP-12, as 9 verificações do D3, depois da 2.2. Verificar: as 9 com a
      violação, o vermelho e o verde literais no relatório; o item 4 vermelho pela violação no mapa
      de classes, ou o líder técnico para e traz Qn na hora; `sha256sum -c` com OK nos arquivos
      tocados; `git status --porcelain` igual ao de antes; `git grep -c --untracked DEMO-RP12 -- src
      tests/e2e` com código 1; se um arquivo de teste de `src/` foi reescrito, `npm test` com código
      0 e o arquivo nomeado no relatório.

## 3. O navegador do iPhone (Q1 (c))

- [ ] 3.1 **dev-frontend:** os dois projetos do WebKit no `playwright.config.ts`, o passo de instalar
      do `ci.yml` e o `scripts/verificar-navegador.mjs` (D4). O download do WebKit na máquina, pedido
      ao Gabriel. Verificar:
      - `npx playwright test --list` mostrando os 7 projetos do Chromium sem o spec novo e os dois do
        WebKit só com ele;
      - `grep -c 'install --with-deps chromium webkit' .github/workflows/ci.yml` dá 1;
        `npm run verificar:acoes` com código 0; `git diff --stat main -- .github` só com o
        `ci.yml`, numa linha;
      - RP-12: `node scripts/verificar-navegador.mjs` com código 1, nomeando o WebKit, com
        `PLAYWRIGHT_BROWSERS_PATH` numa pasta vazia do scratchpad, e com código 0 sem ela;
      - `npm run lint` e `npm run formatar:check` com código 0.
- [ ] 3.2 **qa-acessibilidade:** `tests/e2e/navegadores.spec.ts` (D4). Verificar: `npx playwright test
      --project=webkit-390 --project=webkit-1280` com código 0, imprimindo `páginas medidas: 7 de 7`
      em cada projeto, `Violacoes de acessibilidade: 0`, a rolagem de cada página e o axe do menu
      aberto em 390 px; RP-12: uma violação real deixa os dois projetos vermelhos, nomeando a página,
      a largura e o motor, e desfeita volta ao verde, com a salvaguarda do D3; o tempo local dos dois
      projetos no relatório.

## 4. 320 px, zoom de 200% e o roteiro

- [ ] 4.1 **qa-acessibilidade:** `tests/e2e/reflow.spec.ts` (D5), com a Q3 (a). Verificar: `npx
      playwright test tests/e2e/reflow.spec.ts` com código 0, imprimindo, para 320 × 900 e 640 × 450,
      as páginas medidas (7), os estados do menu, os textos e os pares medidos, os deixados de fora
      por motivo, os defeitos (0) e as exceções com o destino (ou "nenhuma"); RP-12: as três
      demonstrações do D5, cada uma vermelha nomeando a página, a largura e o elemento, e de volta ao
      verde, com a salvaguarda do D3; `grep -c -F 'LARGURAS = [360, 390, 430, 480, 768, 1024, 1280]'
      playwright.config.ts` dá 1 (nenhuma largura nova; o arquivo só muda pelos projetos da 3.1).
- [ ] 4.2 **qa-acessibilidade:** `openspec/changes/homologacao-r1/roteiro-manual.md` (D6), com o que a
      4.1 não alcançou. Verificar: o arquivo com no máximo 60 linhas, passos numerados, uma caixa de
      resultado em cada passo; os cinco pontos do D6 cobertos; o líder técnico o entrega ao Gabriel
      numa entrega intermediária, com o link da homologação.

## 5. Conferência

- [ ] 5.1 **guardiao-visual:** nenhuma tela muda (D7). Verificar: a inicial em 390 e 1280 px contra o
      recorte do site dos `lado-a-lado-inicio-{390,1280}.png` arquivados da `respostas-da-liga`, e a
      raiz não publicada contra `raiz-nao-publicada-{390,1280}.png` da mesma pasta, cada uma com as
      dimensões e `0 de N` pixels diferentes no relatório; os prints no scratchpad; `git status
      --porcelain` igual antes e depois da passagem.
- [ ] 5.2 **Líder técnico:** a suíte inteira e as provas de que nada fora do escopo mudou. Verificar:
      - `npm run verificar` e `npm test` com código 0;
      - `npx playwright test` inteiro com código 0, nos 7 projetos do Chromium e nos 2 do WebKit, nos
        dois modos, com `páginas verificadas: 6 de 6`, `Violacoes de acessibilidade: 0` e nenhuma
        rolagem horizontal, e o tempo total ao lado do da `main`;
      - `npm run build && npm run test:desempenho` com código 0 (`páginas medidas: 6 de 6` e `1 de
        1`);
      - `git diff --exit-code main -- src ':(exclude)src/**/*.test.ts' ':(exclude)src/**/*.test.tsx'
        public next.config.ts src/proxy.ts lighthouserc.json package.json package-lock.json
        docs/conteudo-institucional.md docs/REFERENCIA-VISUAL.md docs/PADROES-DE-CODIGO.md
        docs/constitution.md openspec/specs` com código 0;
      - `git diff -G 'process\.env|NEXT_PUBLIC_' --name-only main` e, nos não rastreados, `git grep
        -c --untracked`, com a saída para o guardião.
- [ ] 5.3 **Líder técnico, antes do Portão 2:** o resultado do roteiro manual, devolvido pelo Gabriel,
      transcrito literal no relatório. Verificar: uma linha por passo do roteiro, com o resultado; cada
      problema com o destino da Q3 (a) (`lancamento-r1`); nenhum passo sem resultado, ou o passo
      declarado "não feito" com essas palavras.
- [ ] 5.4 `revisor` sobre o diff e `guardiao-appsec` pelo checklist inteiro (D10). O líder técnico
      manda ao guardião a lista do diff (`git diff --name-only main...HEAD` mais `git status
      --porcelain --untracked-files=all`), a busca da 5.2 e a classificação: **passo 1, checklist
      inteiro**. Verificar: o `revisor` conferiu a lista de garantias linha a linha e as 9
      demonstrações; o veredito de cada um no relatório; nenhum BLOQUEADO aberto; depois de toda
      correção, os dois de novo, cada um numa invocação nova; `git status` igual antes e depois de
      cada passagem dos dois.
- [ ] 5.5 **Líder técnico, depois do push e antes do merge:** o P23 na homologação e o custo real da
      Q1 (D8). Verificar:
      - a confirmação do Gabriel do host, letra por letra, e do commit no painel, registrada antes do
        `curl`; o commit igual ao `ls-remote origin refs/heads/release/1.0.0`, e `git diff --stat
        main..<esse commit>` vazio;
      - nas seis rotas, `200`, sem `Location`, `X-Matched-Path` da própria rota e `X-Robots-Tag:
        noindex`, literal e mascarado no relatório; a raiz sem o segredo com a resposta de
        autenticação, e não a página; a produção com `200` em `/em-construcao` e uma rota com `307`
        para `/`;
      - as formas 2 a 4 com código 1 e saída vazia, e a busca do nome da variável com código 1;
      - os tempos do job `Verificacoes`, do passo de instalar o navegador e do e2e na execução do PR,
        ao lado dos da execução 48686598946;
      - o registro commitado antes do merge.

## Workflow follow-up

- `npx openspec validate homologacao-r1 --strict` com código 0.
- `npx openspec archive homologacao-r1` antes do PR, e `npx openspec validate --all --strict`.
- Entrega ao Gabriel no modelo do `CLAUDE.md`.
- Depois do merge, em produção: a raiz continua mostrando a página em construção.
