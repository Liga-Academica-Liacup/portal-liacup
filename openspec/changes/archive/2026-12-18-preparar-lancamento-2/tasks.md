# Tarefas · preparar-lancamento-2

13 tarefas. Seguem as recomendações de Q1 a Q10. Se passar de 15, saem as da Equipe (2.3 e 3.2) para uma
change própria. Comandos em sintaxe de bash. Depois de **cada** passagem de subagente, o líder técnico
faz as leituras do `CLAUDE.md`, as do lado do GitHub e a conferência do ambiente.

**Ordem:** 1.1, 1.2 e 1.4; 3.1 e 3.2 escritas e vistas falhando contra o código de hoje; 2.1, 2.2 e 2.3;
3.1 e 3.2 verdes; 1.3; 4.1; 1.5; 4.2 e 4.3.

## 1. Registro e documentos

- [x] 1.1 **Líder técnico:** no `relatorio.md`, literal e com a fonte, a entrega final da
      `limpeza-do-ci-e-processo-2` (ponte, 18/12, 15:15), a saída dos dois blocos do Gabriel, com a
      contagem 1 do `gh`, e a primeira execução agendada do `Banco acordado` com as ações novas (19/12,
      09:23 UTC), por `gh run list`; se não tiver rodado até o Portão 2, **"não visto"**, e vai para a
      change seguinte. Verificar: `grep -c -F` no relatório dá pelo menos 1 para `Head branch was
      modified`, `50355148251` e `a contagem da opção do gh`; `git diff --exit-code main --
      openspec/changes/archive` com código 0.
- [x] 1.2 **Líder técnico:** na §6 do `SEGURANCA.md`, a linha do Achado 2 cita a recusa registrada; os
      três desvios de texto (`SEGURANCA.md:7` e `:767-769`, `README.md:438`). Verificar: `grep -c -F 'o
      achado volta à tabela' docs/SEGURANCA.md` dá 0; a linha cita o relatório desta change; os três
      trechos relidos, sem mudança de sentido; `npm run formatar:check` com código 0.
- [x] 1.3 **Líder técnico:** o `DADOS-PESSOAIS.md` pelo D5 e o passo "Trocar a diretoria" no README.
      Verificar: `grep -c -F 'Só duas coisas' docs/DADOS-PESSOAIS.md` dá 0; a entrada tem finalidade,
      base legal, autorização, prazo e quem retira; `grep -c -F 'LIG-05' docs/DADOS-PESSOAIS.md` dá
      pelo menos 1, sem mês inventado; o histórico público do Git e as docentes estão declarados; `git
      diff --exit-code main -- docs/conteudo-institucional.md` com código 0.
- [x] 1.4 **Líder técnico, antes dos testes:** as duas linhas da §7 da `REFERENCIA-VISUAL.md` e as
      linhas 14-2 e 12 do PLANO, pelo D6. Verificar: `grep -c -F 'O anel de foco do botão e do link é'
      docs/REFERENCIA-VISUAL.md` dá 1; `grep -c -F 'cruza as letras' docs/REFERENCIA-VISUAL.md` dá 0;
      `grep -c -F 'vem na 14-2' docs/PLANO-DE-DESENVOLVIMENTO.md` dá 0; o diff do PLANO só nas duas
      linhas.
- [x] 1.5 **Líder técnico, depois da 4.1 e da aprovação dos prints pelo Gabriel (Q10 (a)):** a versão
      3.13 do `SEGURANCA.md` e as linhas dos prints na §7, com quem aprovou e quando. Verificar: a soma
      da coluna "Arquivos" igual ao total escrito e a 149 mais os prints novos; a aprovação literal no
      relatório.

## 2. Código

- [x] 2.1 **`dev-frontend`:** o anel das duas faixas pelo D1, com os comentários de contraste do CSS
      atualizados. Verificar: o teste da 3.1 verde; `npm run verificar:tokens` com código 0; o diff dos
      dois CSS não toca `min-height`, `padding-block`, `margin-block` nem o botão da inicial.
- [x] 2.2 **`dev-frontend`:** a retirada do token, depois da 2.3, e a Q4. Verificar: `git diff main --
      src/estilos/tokens.css` mostra só a linha 412 removida ou, com a frase do Gabriel da Q4 (b) no
      relatório, ela e o bloco do segundo token; `grep -rn` de cada nome retirado em `src` e `tests` dá
      código 1.
- [x] 2.3 **`dev-frontend`:** a Equipe pelo D3, com o teste de unidade do agrupamento (cinco pessoas,
      ordem do primeiro cargo, os dois cargos do Christian juntos, nenhum cargo perdido) e os
      comentários velhos corrigidos. **RP-12:** o teste visto falhando com o agrupamento trocado por um
      cartão por cargo. Verificar: `npx vitest run src/features/equipe` com código 0 e a contagem
      `cargos: 6`, `pessoas: 5`; em `conteudo.ts`, só comentário no diff; o componente com até 150
      linhas.

## 3. Testes de ponta a ponta

- [x] 3.1 **`qa-acessibilidade`:** o teste do anel pelo D2, nas duas faixas, e o teste do anel da
      inicial lendo o desenho novo no link. **RP-12:** visto falhando contra o CSS de hoje, com a
      contagem de pixels do anel sobre letra, e verde depois da 2.1. Verificar: as duas execuções no
      relatório; a saída imprime, por faixa e largura, os pixels do anel, os de letra, os em comum (0),
      o contraste com as cores nomeadas e o tamanho do alvo.
- [x] 3.2 **`qa-acessibilidade`:** o teste da Equipe pela spec: nome no título, cargo e descrição
      abaixo, cinco cartões, nenhum título repetido, cada nome uma vez na página, a ordem, a grade e o
      contraste do nome, do cargo e da descrição. O número de pessoas vem do §4.3, e não escrito no
      teste. **RP-12:** visto falhando contra a página de hoje. Verificar: as duas execuções no
      relatório; a saída imprime `cargos: 6`, `pessoas: 5` e `docentes: 2`; `npx playwright test` nos
      arquivos tocados com código 0.

## 4. Conferência

- [x] 4.1 **`guardiao-visual`:** o lado a lado em 390 e 1280 px de `/equipe` contra o gabarito e do foco
      nas duas faixas, antes e depois, e os prints da página em construção. O líder técnico copia tudo
      para `C:\Projetos\liacup-ponte\preparar-lancamento-2-prints\`. Verificar: cada diferença
      classificada no relatório, zero sem explicação; a lista dos arquivos igual nas duas pastas.
- [x] 4.2 **Líder técnico:** a suíte e o Lighthouse. Verificar: `npm run verificar`, `npm test`, `npx
      playwright test`, `npx --no-install openspec validate --all --strict` e `npm run
      test:desempenho` com código 0, com os contadores; desempenho ≥ 90, acessibilidade ≥ 95 e SEO ≥ 95
      nas três rotas; o 307 de `/processo-seletivo` e `/equipe` e a raiz em construção, na saída do
      modo não publicado; axe 0 e rolagem horizontal 0 nas sete larguras.
- [x] 4.3 **`revisor` e `guardiao-appsec`**, nessa ordem, com o checklist inteiro (passo 1 da
      conferência proporcional); depois de correção, só sobre o diff da rodada. Verificar: o veredito de
      cada um no relatório; nenhum BLOQUEADO aberto; as leituras iguais antes e depois de cada passagem.

## Workflow follow-up

- Entre a 4.1 e a 1.5, a parada da Q10 (a): a entrega dos prints na ponte, como PEDE AO GABRIEL. Só
  depois da aprovação eles entram no commit.
- `npx --no-install openspec archive preparar-lancamento-2` antes do PR, com os caminhos da §6 e da §7
  trocados no mesmo diff; `openspec validate --all --strict` com código 0.
- As três conferências antes do commit; push; a busca de segredo com o corpo do PR; `gh pr create`; CI do
  PR verde.
- O P23 em `/`, `/processo-seletivo` e `/equipe`, no host do deployment do sha exato, registrado e
  commitado **antes** do merge.
- Portão 2; para. Com a aprovação, o merge preso ao sha aprovado, a releitura do PR, o CI da `main` nos 4
  jobs e a entrega final na ponte.
