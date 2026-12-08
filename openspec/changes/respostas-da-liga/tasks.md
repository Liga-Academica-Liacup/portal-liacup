# Tarefas — respostas da liga, 07/12/2026

14 tarefas, uma de folga (13 se a Q8 for (a): a 1.3 sai). Comandos em sintaxe de bash (Git Bash).
Escopos nominais no `design.md`, D9. As tarefas seguem as recomendações das Q1 a Q8; o que a decisão
do Gabriel mudar, muda aqui antes do apply.

**Antes do apply, fora da conta:** o líder técnico roda
`npx openspec validate respostas-da-liga --strict` (o especificador não tem terminal).

## 1. Documentos

- [ ] 1.1 **Líder técnico, depois do Portão 1:** no `docs/conteudo-institucional.md`, as onze edições
      do `design.md`, D1, com as decisões do Gabriel. Verificar:
      - `grep -c -F` dá 1 para cada um: `Os indicadores aprovados (`, `### 2.7 Faixa do topo`,
        `**Quem ocupa cada cargo**`, `Produto é a produção subjetiva e individual de um material que
        nós solicitamos durante a etapa de inscrição.`, `Descrição da página Equipe para
        buscadores`, `**Nome confirmado**` e `**Próximo processo seletivo**`; `Nome e marca da UnB`
        dá 2 (a linha do §1 e a do §8);
      - `grep -c -F 'Diretoria, docentes orientadoras e fundadores' docs/conteudo-institucional.md`
        dá 0;
      - o placar do §8 recontado pelas linhas da tabela, com o número no relatório;
      - `npx playwright test tests/e2e/projetos.spec.ts tests/e2e/contato.spec.ts` com código 0 (a
        nota do §3 não muda o que Projetos lê).
- [ ] 1.2 **Líder técnico, depois do Portão 1 (Q1 (a) e Q8):** na `docs/REFERENCIA-VISUAL.md`, a §1
      e as linhas "Sobre, faixa do topo", "Sobre e Equipe, títulos de seção", "Sobre e Equipe,
      círculo da foto" e "Inicial, números" da §7, com o texto do D1. Verificar:
      - `grep -c -F 'rótulos do protótipo: "frentes de trabalho", "eventos gratuitos", "ações
        realizadas" e "ano de fundação". São rótulos' docs/REFERENCIA-VISUAL.md` dá 1 (o texto numa
        linha só, no comando);
      - `grep -c -F 'frase sobre a metamorfose do protótipo não vão ao ar' docs/REFERENCIA-VISUAL.md`
        e `grep -c -F '"Fundadores discentes" (título' docs/REFERENCIA-VISUAL.md` dão 0;
      - `grep -c -F 'dd5655d2e1c8761340a8b18bff41a3a6' docs/REFERENCIA-VISUAL.md` dá 1;
      - `git diff --word-diff main -- docs/REFERENCIA-VISUAL.md` mostrando mudança só na §1 e nas
        quatro linhas da §7, e nenhuma outra linha.
- [ ] 1.3 **Líder técnico, depois do Portão 1, só com a Q8 (b):** no
      `docs/PLANO-DE-DESENVOLVIMENTO.md`, a linha da `homologacao-r1` e as linhas 191 a 193 da §11,
      com o texto do D1. Nada mais muda no plano. Verificar: `git diff --numstat main --
      docs/PLANO-DE-DESENVOLVIMENTO.md` dá `4	4`; `grep -c -F 'números atualizados, fotos dos
      ligantes' docs/PLANO-DE-DESENVOLVIMENTO.md` dá 0; `grep -c -F '07/12/2026'
      docs/PLANO-DE-DESENVOLVIMENTO.md` dá 4.

## 2. Protótipo e gabarito

- [ ] 2.1 **Líder técnico (Q1 (a)):** o protótipo novo e os prints (D2), e a linha 3 do
      `prototipo/README.md` (D1). Verificar:
      - `md5sum /c/Projetos/prototipo-2026-12-07.html prototipo/Portal-LIACUP.html`, depois da cópia,
        dá `dd5655d2e1c8761340a8b18bff41a3a6` nas duas linhas;
      - `npm run prints:prototipo` com código 0, imprimindo 23 de 23 e nenhuma imagem estranha;
      - `git status --porcelain -- prototipo/prints` lista só `inicio-390`, `inicio-1280`,
        `contato-390`, `contato-1280` e, se for o caso, `menu-aberto-390`; outro print, classificado
        no relatório, e, se for conteúdo, parar e trazer como Qn;
      - antes de qualquer mudança de tela, `npx playwright test tests/e2e/contato.spec.ts
        tests/e2e/pagina-inicial.spec.ts tests/e2e/equipe.spec.ts tests/e2e/sobre.spec.ts` com
        código 0; se quebrar pelo arquivo novo, parar e trazer como Qn.

## 3. As telas

- [ ] 3.1 **dev-frontend:** a Equipe (D3), com a Q6 (a) e a Q7 (a), e a D7 no
      `src/features/equipe/conteudo.test.ts`. Verificar: `npm test` com código 0, imprimindo
      `Equipe · cargos: 6 · ocupantes: 6 (5 pessoas) · docentes: 2`; `npm run lint` e `npm run
      verificar:tokens` com código 0; `git status --porcelain -- src/features/equipe` mostra
      `FundadoresDiscentes.tsx` e `.module.css` apagados; `grep -r -c -F 'Fundadores discentes' src`
      sem nenhum arquivo acima de 0; `wc -l` de cada arquivo mudado com até 150 linhas; no
      relatório, o contraste do nome contra o cartão, com as duas cores (RP-09).
- [ ] 3.2 **dev-frontend:** o Sobre (D4), com a Q5 (a). Verificar: `npm test` com código 0; `grep -c
      -F 'A borboleta não é enfeite' src/features/sobre/conteudo.ts` dá 1; `npm run lint` e `npm run
      verificar:tokens` com código 0; `git diff --numstat main -- src/estilos/tokens.css` com 0
      linhas removidas; no relatório, o sobretítulo, o título e a frase medidos no pixel sobre
      `--color-accent-800` (6,76:1, 9,05:1 e 8,52:1 calculados) e a borboleta fora do texto nas 7
      larguras. Par abaixo do mínimo: para e reporta.
- [ ] 3.3 **dev-frontend:** os números e a descrição da Equipe (D6), a etapa 2 (D5) e a D7 no
      `src/lib/utils/paginas-publicas.test.ts`. Verificar: `npm test` com código 0, imprimindo
      `números: 4`; `git diff --numstat main -- src/features/processo-seletivo/conteudo.ts
      src/lib/utils/paginas-publicas.json` dá `1	1` em cada um; `git diff --exit-code main --
      src/features/processo-seletivo/componentes src/features/processo-seletivo/tipos.ts
      src/features/numeros-da-liga/tipos.ts src/features/numeros-da-liga/componentes` com código 0;
      no relatório, o cartão do "100%" medido em 360 px, sem passar da largura.

## 4. Verificações

- [ ] 4.1 **qa-acessibilidade:** os leitores e specs do e2e (D8, itens 1 a 5). Verificar: `npx
      playwright test` inteiro com código 0, nos dois modos e nas 7 larguras, imprimindo `cargos
      lidos: 6 · ocupantes: 6 (5 pessoas) · docentes: 2`, os trechos conferidos do Sobre com a §2.7,
      `números lidos do documento: 4`, os termos proibidos procurados e os achados (0), as medidas de
      contraste da faixa do Sobre e do nome na Equipe com as cores nomeadas, `páginas verificadas: 6
      de 6` e `Violacoes de acessibilidade: 0`; `git diff --exit-code main --
      tests/e2e/interruptor.spec.ts tests/e2e/contato.spec.ts tests/e2e/projetos.spec.ts
      playwright.config.ts` com código 0.
- [ ] 4.2 **qa-acessibilidade:** RP-12, as nove demonstrações do D8, cada uma com a saída vermelha e
      a verde no relatório. Verificar: depois delas, `git status --porcelain` igual ao de antes,
      `sha256sum -c` com OK nos arquivos tocados e `git grep -c --untracked DEMO-RP12 -- src
      tests/e2e` com código 1.

## 5. Conferência

- [ ] 5.1 **Guardião visual:** lado a lado de `/`, `/equipe`, `/sobre` e `/processo-seletivo` em 390
      e 1280 px contra os prints novos do gabarito, com cada diferença classificada; a inicial contra
      o recorte do site nos prints arquivados da `inicio-completo`, por bloco (D2); a raiz não
      publicada contra
      `openspec/changes/archive/2026-11-23-inicio-completo/prints/raiz-nao-publicada-{390,1280}.png`.
      Verificar: os PNG em `openspec/changes/respostas-da-liga/prints/`; cada diferença no relatório
      com veredito; na inicial, nenhuma diferença fora dos dois cartões, com o deslocamento em 390 px
      medido, se houver; na raiz não publicada, as mesmas dimensões e **0 pixel diferente**, com a
      contagem (`0 de N`).
- [ ] 5.2 **Líder técnico, antes do revisor e do guardião:** no `docs/SEGURANCA.md`, o parágrafo da
      §5 sobre o `prototipo/Portal-LIACUP.html` (linha do manifesto, caracteres, entradas e tipos,
      relidos no arquivo novo, com a data) e, na §7, a linha de origem dos PNG do `guardiao-visual`
      (no caminho do archive), o total novo e a versão com o nome da change. Verificar: os comandos
      da releitura e a saída deles no relatório; `grep -c -F '1.192.346' docs/SEGURANCA.md` dá 0;
      `git diff --numstat main -- docs/SEGURANCA.md` mostrando só o cabeçalho, a §5 e a §7; o total
      igual à soma da coluna "Arquivos"; `npm run verificar:artefatos` com código 0.
- [ ] 5.3 `npm run verificar` e `npm run build && npm run test:desempenho` com código 0, e o HTML por
      `curl -s`, com a 3000 publicada e a 3001 não publicada. Verificar:
      - `páginas medidas: 6` no publicado e `1` no não publicado; desempenho ≥ 90, acessibilidade ≥
        95 e SEO ≥ 95 em `/`, `/equipe`, `/sobre` e `/processo-seletivo`;
      - na 3000, `grep -c` de "Fundadores discentes", "membros ativos", "cursos representados" e
        "Começo do semestre" dá 0 nas quatro páginas, e de "A borboleta não é enfeite" dá 1 em
        `/sobre`;
      - na 3001, `/equipe`, `/sobre` e `/processo-seletivo` respondem 307 com `Location: /`, e `/`
        traz "Portal em construção";
      - `git diff --exit-code main -- package.json package-lock.json src/proxy.ts lighthouserc.json
        playwright.config.ts .github/ scripts/ docs/PADROES-DE-CODIGO.md docs/constitution.md
        openspec/specs src/componentes` com código 0.
- [ ] 5.4 `revisor` sobre o diff e `guardiao-appsec` pela conferência proporcional (D9). O líder
      técnico manda ao guardião a lista do diff (`git diff --name-only main...HEAD` mais `git status
      --porcelain --untracked-files=all`), a busca `git diff -G 'process\.env|NEXT_PUBLIC_'
      --name-only main...HEAD` (e `git grep -c --untracked` nos não rastreados) e a classificação:
      **passo 1, checklist inteiro**, pelo `docs/SEGURANCA.md` (e, com a Q8 (b), pelo
      `docs/PLANO-DE-DESENVOLVIMENTO.md`), com o `prototipo/` fora da lista de tela. Verificar: a
      busca vazia; o veredito de cada um no relatório; nenhum BLOQUEADO aberto; `git status` igual
      antes e depois das duas passagens.
- [ ] 5.5 **Depois do push, antes do merge:** o P23 (D10) em `/`, `/equipe`, `/sobre` e
      `/processo-seletivo`, pelas formas da `SEGURANCA.md` §5. Verificar: a confirmação do Gabriel do
      host, letra por letra, e do commit no painel, registrada antes do `curl`; em cada rota, `200`,
      sem `Location`, com o `X-Matched-Path` da própria rota, literal e mascarado no relatório; as
      buscas do segredo com código 1 e saída vazia; o registro commitado antes do merge.

## Workflow follow-up

- `npx openspec validate respostas-da-liga --strict` com código 0.
- `npx openspec archive respostas-da-liga` antes do PR. Depois, o `## Purpose` de
  `openspec/specs/pagina-equipe/spec.md` (cita os fundadores e "quando a liga responder") e o de
  `openspec/specs/pagina-sobre/spec.md` atualizados, e `npx openspec validate --all --strict`. Se o
  archive cair em outra data, o caminho da linha da §7 do `SEGURANCA.md` muda no mesmo diff.
- Entrega ao Gabriel no modelo do `CLAUDE.md`.
- Depois do merge, em produção: a raiz continua mostrando a página em construção.
