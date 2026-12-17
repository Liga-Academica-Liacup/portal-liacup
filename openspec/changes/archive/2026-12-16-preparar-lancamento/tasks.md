# Tarefas · preparar-lancamento

15 tarefas, no limite da dieta. Comandos em sintaxe de bash (Git Bash). Escopos no `design.md`, D10.
O gestor aprovou o Portão 1 em 16/12/2026 com as recomendações, Q1 (a) a Q7 (a); a Q7 (a)
acrescentou a tarefa 4.6.

## 1. Registros

- [x] 1.1 **Líder técnico:** os registros de depois do merge da `autonomia-dos-agentes`, no
      `relatorio.md` desta change, tirados de
      `C:\Projetos\liacup-ponte\historico\2026-12-16-1903-autonomia-dos-agentes-entrega-final.md`:
      PR 31 MERGED em `bc4ad91`, CI `49913704887` com os 4 jobs verdes, branch apagada, conjunto de
      regras `21128245` igual antes e depois, prévia `8613187322` (`success`, `vercel[bot]`, sha
      `39bacc271a1e40f650e5e790f1167c1cc45fcb39`); e os três itens do Gabriel da tarefa 1.2 daquela
      change (botão do `Banco acordado`, aviso de falha, nomes dos segredos) como "não vistos".
      Verificar: `grep -c -F '39bacc271a1e40f650e5e790f1167c1cc45fcb39' openspec/changes/preparar-lancamento/relatorio.md`
      e `grep -c -F '49913704887' ...` dão pelo menos 1; `grep -c -F 'não vistos' ...` dá pelo menos 1.

## 2. Cabeçalhos de segurança

- [x] 2.1 **dev-frontend:** os cabeçalhos do D1 e a política do D2, com a Q1 decidida. Verificar:
      `npm run verificar` e `npm test` com código 0; `npm run build` com código 0; com `npm run start`
      local, `curl -sS -I http://localhost:3000/` mostrando os cinco cabeçalhos; `git diff --stat main
      -- package.json package-lock.json` vazio (nenhuma dependência).
- [x] 2.2 **qa-acessibilidade:** o spec de cabeçalhos e o detector de violação do D3. Verificar: `npx
      playwright test` do spec novo com código 0 nos dois modos, imprimindo rotas e cabeçalhos
      conferidos e `violações da política: 0`; a 307 de `/sobre` e a 404 com os cabeçalhos; nenhum
      `bypassCSP` (`git grep -c bypassCSP -- tests playwright.config.ts` com código 1); RP-12, as três
      demonstrações do D3 vermelhas nomeando cabeçalho e rota, e verdes de volta, literais no
      relatório, com `git status --porcelain` igual ao de antes.
- [ ] 2.3 **Líder técnico, depois do push e antes do Portão 2:** o P23 na prévia da branch (D9) e o
      `noindex` (D8). Verificar: o sha de `git rev-parse HEAD`, com 40 caracteres, igual ao de `git
      ls-remote origin <branch>`; as duas formas de `gh api` com o status `success` de `vercel[bot]` e
      o host comparado letra por letra; nas seis rotas, `200`, os cinco cabeçalhos e `X-Robots-Tag:
      noindex`, literais e mascarados no relatório, com o `Access-Control-Allow-Origin` anotado; a
      raiz da produção sem o segredo, sem `X-Robots-Tag: noindex`, e a mesma regra de aceite sobre ela
      vermelha (RP-12); as três buscas do segredo com código 1 e saída vazia.

## 3. Página 404

- [x] 3.1 **Líder técnico, depois do Portão 1:** o rótulo decidido na Q2 na `REFERENCIA-VISUAL.md`
      §7, como rótulo de interface, com a fonte "gestor, Portão 1, Q2". Verificar: `grep -c -F
      'Página não encontrada' docs/REFERENCIA-VISUAL.md` (ou o texto da opção decidida) dá 1; `git
      diff --numstat main -- docs/REFERENCIA-VISUAL.md` com 0 linhas removidas.
- [x] 3.2 **dev-frontend:** a 404 do D4. Verificar: `npm run build` com código 0; local, `curl -sS -o
      /dev/null -w '%{http_code}' http://localhost:3000/endereco-que-nao-existe` dá `404` no modo
      publicado e `307` no não publicado; o tamanho do JavaScript baixado pela raiz não publicada,
      antes e depois, no relatório (risco do D4).
- [x] 3.3 **qa-acessibilidade:** o e2e da 404 (cenários da `navegacao-publica`). Verificar: código 0
      nas 7 larguras e no WebKit em 390 e 1280 px, imprimindo larguras medidas, axe 0, rolagem 0 e o
      alvo do link medido; `/em-construcao` publicado com a mesma página; RP-12: o link para a inicial
      tirado deixa o teste vermelho, nomeando largura e link, e volta ao verde.
- [x] 3.4 **guardiao-visual:** a 404 em 390 e 1280 px, ao lado do cabeçalho e do rodapé do protótipo
      (RP-14). Verificar: os prints em `openspec/changes/preparar-lancamento/prints/`, as diferenças
      contadas e classificadas no relatório, e `git status --porcelain` só com a pasta de prints a
      mais.

## 4. SEO

- [x] 4.1 **dev-frontend:** `robots.txt`, `sitemap.xml` e as duas exceções do interruptor (D5), com
      a Q3 decidida. Verificar: `npm run build` com código 0; local, nos dois modos, `curl -sS -i` nos
      dois endereços com o status e o corpo esperados pela spec, sem `Location`; `curl -sS -o /dev/null
      -w '%{http_code}' http://localhost:3001/arquivo.txt` dá `307` no não publicado (nenhuma outra
      extensão escapou); `npm test` com código 0, inclusive o teste do interruptor.
- [x] 4.2 **dev-frontend:** o JSON-LD da inicial (D6) e a imagem de compartilhamento (D7), com a Q4
      decidida, pela função de metadados. Verificar: teste de unidade conferindo cada valor do JSON-LD
      contra o `conteudo-institucional.md` §1, imprimindo os campos conferidos, e vermelho com um
      valor trocado (RP-12); local, a imagem responde `200`, `image/png`, 1200 × 630; `git diff --stat
      main -- public assets` vazio (nenhum binário novo).
- [x] 4.3 **qa-acessibilidade:** o e2e de SEO (cenários da `seo` desta change). Verificar: código 0
      nos dois modos; o mapa com `endereços conferidos: 6 de 6`; robots nos dois modos; JSON-LD só na
      inicial publicada; imagem de compartilhamento nas 6 páginas e ausente na raiz não publicada;
      RP-12: uma entrada tirada da lista some do mapa e o contador cai para `5 de 5`, e volta.
- [x] 4.4 **Líder técnico:** a suíte inteira e a produção intacta. Verificar: `npm run verificar`,
      `npm test` e `npx playwright test` com código 0, nos 7 projetos do Chromium e nos 2 do WebKit,
      com `páginas verificadas: 6 de 6`; `npm run build && npm run test:desempenho` com código 0, as
      notas de desempenho, acessibilidade e SEO de cada página no relatório (≥ 90, ≥ 95, ≥ 95); a raiz
      não publicada contra o print arquivado, `0 de N` pixels diferentes em 390 e 1280 px; `git diff
      --exit-code main -- src/estilos/tokens.css docs/conteudo-institucional.md` com código 0.
- [x] 4.5 **Líder técnico:** os documentos (D10). Verificar: `docs/SEGURANCA.md` §3 da R1 com a
      linha "Desde a `preparar-lancamento`" (cabeçalhos, política, 404, `robots.txt`, `sitemap.xml`,
      JSON-LD, imagem de compartilhamento e as exceções do interruptor; AS-02, AS-04, AS-15), por
      `grep -c -F 'preparar-lancamento' docs/SEGURANCA.md`; o `README.md` dizendo o que o
      `robots.txt` responde em cada modo e que ligar o interruptor o libera sozinho; `git diff
      --numstat main -- docs README.md` sem linha removida fora dessas seções.

- [x] 4.6 **Líder técnico:** as linhas da R1-14 (`preparar-lancamento`), da `preparar-lancamento-2`
      e da R1-15 (`limpeza-do-ci-e-processo`) na tabela da R1 do `PLANO-DE-DESENVOLVIMENTO.md` §7,
      pela Q7 (a) do gestor. Verificar: `grep -c -F 'preparar-lancamento-2'
      docs/PLANO-DE-DESENVOLVIMENTO.md` dá pelo menos 1; `git diff --numstat main --
      docs/PLANO-DE-DESENVOLVIMENTO.md` sem linha removida fora da tabela.

## 5. Revisão

- [x] 5.1 `revisor` sobre o diff e `guardiao-appsec` pelo **checklist inteiro**, passo 1 da
      conferência proporcional (`src/proxy.ts`, `next.config.ts`, os geradores de rota e o
      `SEGURANCA.md` estão no gatilho). Verificar: o veredito de cada um no relatório; nenhum
      BLOQUEADO aberto; depois de toda correção, os dois de novo, cada um numa invocação nova; `git
      status` igual antes e depois de cada passagem dos dois.

## Workflow follow-up

- `npx --no-install openspec validate preparar-lancamento --strict` com código 0.
- No archive, o líder técnico ajusta o Purpose de `openspec/specs/seo/spec.md`, que hoje manda
  sitemap, robots e dados estruturados para a `lancamento-r1`.
- `npx --no-install openspec archive preparar-lancamento` antes do PR, e `npx --no-install openspec
  validate --all --strict`.
- Entrega do Portão 2 na ponte, no modelo do `CLAUDE.md`.
- Depois do merge, em produção: a raiz em construção, `/sobre` com 307 e `/robots.txt` bloqueando
  (forma sem segredo da §5, se a lacuna `<endereço>` aceitar o caminho; se não, "não medido").
