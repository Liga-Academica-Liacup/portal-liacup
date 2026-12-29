# Tarefas · atualizar-dependencias

15 tarefas, com a opção recomendada da Q1 à Q5. Comandos em sintaxe de bash. Depois de **cada** passagem de subagente, o líder técnico faz as
leituras do `CLAUDE.md`, as do lado do GitHub e a conferência do ambiente.

**Em todas as tarefas:** nada muda para o visitante; nenhuma escrita, conta ou dado pessoal em produção, nem painel externo, por agente; nenhum
valor de chave, sal ou token em arquivo, print, saída ou conversa; prints, cópias e comparador fora do repositório. **Se a versão nova exigir
mudar `src/`, `tests/`, `scripts/`, limiar ou verificação do CI, a change para e vai ao gestor.** No máximo 2 rodadas por agente; a 3ª vai ao
gestor antes de rodar.

## 1. Registro e base, antes de tocar em versão

- [x] 1.1 **Líder técnico:** o registro e os textos que não dependem de versão.
      - No `relatorio.md` desta change: a aprovação do Portão 1 e as decisões da Q1 à Q5, literais e com a data; e a resposta do Gabriel sobre
        o aceite da LB-27 (Q4), quando vier.
      - No `relatorio.md` arquivado da `recuperar-a-senha`: o merge do PR 45 e as saídas de produção da entrega final de 26/12/2026 22:02, só
        números, com os desvios dela e a leitura do gestor das 22:56.
      - `node.exe` no lugar de `node` nas linhas 33 e 166 do `roteiro-do-gabriel.md` arquivado e na 1246 do README, com o motivo em uma linha e
        `echo "tamanho: ${#SAL_DO_RESUMO_DE_ORIGEM}"`, esperado 43. No README, o sorteio passa a guardar o valor na variável, como no
        roteiro, e diz que fora do Windows o comando é `node`.

      Verificar: `git grep -n -F '$(node ' -- '*.md' ':!openspec/changes/atualizar-dependencias'` sem saída; o comando do sorteio rodado no Git Bash
      com um valor descartado, mostrando só `tamanho: 43`; nenhum valor de segredo no diff; `npm run formatar:check` com código 0.
- [x] 1.2 **`qa-acessibilidade`:** a base dos números, no `49378ac`: os contadores de cada comando da lista da 6.1 e as notas do Lighthouse com o
      `@lhci/cli` 0.15.1, com `R2_PUBLICADA=true`, que mede os três modos; e, numa cópia fora do repositório, só com ele trocado, as notas com o 0.18.0 (D4). Verificar: cada comando com o código
      e o contador; a mediana de desempenho, acessibilidade e SEO por página, nas duas versões; `git diff 49378ac --stat -- package.json
      package-lock.json` sem saída.
- [x] 1.3 **`guardiao-visual`:** a base dos prints (P0), tirada duas vezes, com a R2 desligada e ligada e a página em construção (D3).
      **RP-12:** o comparador visto acusando uma diferença plantada. Verificar: 30 prints em cada leva; 0 pixels diferentes entre as duas; a
      contagem da diferença plantada maior que 0.

## 2. Críticos, site e testes, com o navegador de hoje

- [x] 2.1 **`dev-frontend`:** a etapa 1 da proposta, os três críticos, com a exceção da `skills` (D2, D5). Só começa com a
      primeira geração dos tipos do banco, da 2.3, já guardada. Verificar: `npm audit` com 0 críticos e a contagem inteira no relatório; `npm ls vite cross-spawn skills @fission-ai/openspec` nas
      versões da proposta; `npm ci` sem opção, `npm test` e `npm run verificar:specs` com código 0; as três variáveis que desligam a
      rede do OpenSpec achadas no código da 2.4.2.
- [x] 2.2 **`dev-frontend`:** a etapa 2, o site e os testes, sem o Playwright. Verificar: `npm audit --omit=dev` com 0 avisos; `npm ci` sem opção,
      `npm run build`, `npm run verificar` e `npm test` com código 0; no lockfile, 0 endereços fora de `registry.npmjs.org`, 0 scripts de
      instalação novos e os pacotes de Linux presentes; nenhum `.npmrc`.
- [x] 2.3 **`dev-dados`:** a ferramenta nova do Supabase contra o banco (D6, D7). Os tipos do projeto de teste, só leitura, gerados com a 2.115.0
      antes da 2.1 e com a 2.122.1 depois da 2.2. Verificar: 0 linhas diferentes entre as duas gerações; `npm run test:banco:local`,
      `npm run test:banco` e `npm run banco:rls` com código 0, com o número de células e de fatos igual ao da base; `banco:tipos:check` com um token
      falso ainda dizendo que a causa é o acesso.
- [x] 2.4 **`guardiao-visual`:** os prints de novo (P1), contra P0, com o mesmo navegador. Verificar: 30 comparados, **0 pixels diferentes**. Se
      houver diferença, para, e o antes e o depois vão ao gestor.

## 3. O navegador novo

- [x] 3.1 **`dev-frontend`:** a etapa 3, o Playwright e o axe, e os navegadores novos com `npx playwright install chromium webkit`. Verificar:
      `npm ls @playwright/test @axe-core/playwright` nas versões da proposta; `node scripts/verificar-navegador.mjs` com código 0 e 2 navegadores;
      a versão, a revisão e o endereço de origem de cada um no relatório; `npm ci` sem opção com código 0.
- [x] 3.2 **`guardiao-visual`:** os prints com o navegador novo (P2), contra P1. Verificar: 30 comparados, com a contagem por print; cada
      diferença com uma linha dizendo onde e o quê; a visível para a change e vai ao gestor com antes e depois.
- [x] 3.3 **`qa-acessibilidade`:** a suíte com tudo novo, menos o `@lhci/cli`. Verificar: `npx playwright test`, `npm run test:painel:local`,
      `npm run test:painel` e `R2_PUBLICADA=true npm run test:desempenho` com código 0; casos passados e pulados iguais aos da base; axe 0; as medianas do
      Lighthouse ao lado das da base 0.15.1, sem queda (D4).

## 4. O Lighthouse novo

- [x] 4.1 **`dev-frontend`:** a etapa 4, o `@lhci/cli` 0.18.0. Verificar: `npm audit` e `npm audit --omit=dev` com **0 avisos**; `npm ci` sem opção e
      `npm run verificar` com código 0; 24 dependências diretas, todas com versão exata; o resumo do lockfile contra o `49378ac`: quantos pacotes
      entram, saem e mudam.
- [x] 4.2 **`qa-acessibilidade`:** as notas com o 0.18.0. Verificar: `R2_PUBLICADA=true npm run test:desempenho` com código 0 e as páginas medidas em
      cada modo; as medianas ao lado das da base 0.18.0, sem queda; `git diff 49378ac --stat -- lighthouserc.json scripts tests src` sem saída.

## 5. Documentos

- [x] 5.1 **Líder técnico:** os textos que dependem do resultado, e a instalação global.
      - **`SEGURANCA.md`:** a LB-27 com a contagem nova. Se zerar, a linha diz que está resolvida na branch e que o aceite dura até o merge do
        grupo (Q4 (a)); sem a extensão do Gabriel, vale a Q4 (b). A LB-16, conforme o guardião disser. Na §7, os navegadores novos.
      - **README:** o OpenSpec 2.4.2 nas duas instalações, com a saída de `openspec --version` de antes e de depois no relatório; a exceção
        da `skills`, com o motivo e quando sai; e o que ela não alcança (D5).
      - **`ci.yml`:** só a versão no comentário das linhas 564 a 568, depois de conferir no lockfile que a frase continua verdadeira.
      - **PLANO:** o ESLint 10 (Q3), a saída da exceção (Q2) e as obrigações do fim do segundo grupo, abaixo.
      - **As skills do OpenSpec** (Q5): geradas numa cópia fora do repositório, com a 2.1.0 e com a 2.4.2, e comparadas com as versionadas.

      Verificar: `openspec --version` e `npx --no-install openspec --version` com 2.4.2; `git diff 49378ac -- .github` só com linhas de comentário;
      `git diff 49378ac --stat -- .claude` sem saída; o número de arquivos comparados e de diferenças das skills;
      `npm run formatar:check` com código 0.

## 6. Conferência

- [x] 6.1 **Líder técnico:** a conferência final, a partir de um `npm ci` limpo e um comando de cada vez. Verificar, com código 0 e o contador ao
      lado do da base: `npm audit`, `npm run verificar`, `npm test`, `npm run build`, `npx playwright test`, `npm run test:painel:local`,
      `npm run test:painel`, `npm run test:banco:local`, `npm run test:banco`, `npm run banco:rls`,
      `R2_PUBLICADA=true npm run test:desempenho` e `npx --no-install openspec validate --all --strict`; e o critério 6 da proposta, pelo `git diff 49378ac --stat`.
- [x] 6.2 **`revisor`, depois `guardiao-appsec`**, com o checklist inteiro; depois de correção, os dois de novo. Verificar: o veredito de cada um, com a
      contagem por severidade; nenhum BLOQUEADO aberto; a LB-27 e a LB-16 ditas resolvidas ou não.
- [x] 6.3 **Líder técnico:** a correção da Q8 (a), depois da 1ª auditoria: a opção no `next.config.ts` e os textos do guardião e do revisor. Verificar: numa
      cópia, o `next dev` não cria o `AGENTS.md`, visto criando antes; `npm run build`, `npm run verificar`, `npm test` e `npx playwright test` com
      código 0 e os números da 6.1; e o `revisor` (3ª rodada) e o `guardiao-appsec` (2ª), no diff desde o `5ff1450`, sem BLOQUEADO.

**Depois da 6.3, líder técnico:** o archive; as três conferências de antes do commit; o commit e o push, **sem PR**; e o **Portão 2 local** na ponte,
onde ele para. A `painel-em-subdominio` parte do sha aprovado.

## Workflow follow-up

**Obrigações do fim do segundo grupo**, copiadas para o PLANO na 5.1. A change que fecha o grupo as copia para o próprio `tasks.md`:

1. **No PR, gestor:** a execução da agenda da Vercel, que só se vê no painel dela. O líder técnico registra o que ele viu.
2. **No PR, líder técnico:** a versão do Node no log do CI, 22.22.2 ou mais nova (o que o `jsdom` pede), e as notas do Lighthouse 13 de lá; e, no
   mesmo log, a origem, a versão e a revisão dos navegadores novos do Playwright.
3. **No PR, líder técnico:** a LB-16 e a LB-27 passadas às resolvidas no `SEGURANCA.md`, com a contagem lida de novo no dia. O aceite acaba no merge.
4. **Depois do merge, líder técnico:** o job "Tipos do banco" verde na `main`, com a ferramenta nova.
5. **No passo do Gabriel do grupo:** o DNS e o domínio da Vercel do subdomínio, se a `painel-em-subdominio` confirmar que podem esperar o merge.
