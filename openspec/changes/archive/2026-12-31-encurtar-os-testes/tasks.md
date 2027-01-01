# Tarefas · encurtar-os-testes

13 tarefas, com as opções recomendadas das Qn. Comandos em sintaxe de bash. Depois de **cada** passagem de subagente, o líder técnico faz as leituras do
`CLAUDE.md`, as do lado do GitHub e a conferência do ambiente.

**Em todas as tarefas:** nenhum caso sai nem muda de nome; nenhum limite sobe; `.github/`, `package.json` e a régua não mudam; nenhuma escrita em produção; nenhum
valor de chave, sessão ou senha em arquivo, saída ou conversa. Todo teste novo é visto falhando antes (RP-12). No máximo 2 rodadas por agente; a 3ª vai ao gestor antes de
rodar. Cada tarefa roda só os testes do que tocou.

## 1. Primeiro

- [x] 1.1 **Líder técnico:** os três textos do D6, só no `docs/SEGURANCA.md`, com a versão nova; e os registros no `relatorio.md`: a aprovação do Portão 1 e cada Qn, literais, e os dois
      vereditos da última passagem do `revisor` e do `guardiao-appsec` no `0b920a7`, como o gestor pediu. **RP-12:** não se aplica, porque é texto. Verificar: `npm run formatar:check` com código 0;
      cada linha da tabela do D6 achada no `SEGURANCA.md`; "À espera, e não aceito" continua nos dois riscos; `git diff --stat` só com `.md`.
- [x] 1.2 **Líder técnico:** a base, antes de qualquer código (D7). Verificar: as duas listas de casos guardadas fora do repositório, com o número de casos por projeto no `relatorio.md`; e o tempo por
      arquivo de antes, do `noticias-estados.spec.ts` e de cada arquivo em série do painel. Vale a medida de 31/12/2026, se for do mesmo código.

## 2. A espera de 10 segundos

- [x] 2.1 **`dev-frontend`:** a animação só com mais de 12 cartões (D1). **RP-12:** vistos vermelhos: 1, 11 e 12 cartões com o código de hoje; 13 cartões com a condição errada. Verificar: `npm run verificar`,
      `npm test` e `npm run build` com código 0; o CSS sem mudança; `/noticias` com 12 cartões ou menos, em 390 e 1280, com 0 pixels diferentes da base.
- [x] 2.2 **`qa-acessibilidade`:** a prova no navegador, sem mudar teste. Verificar: `noticias-estados.spec.ts` e `noticias.spec.ts` com código 0 e os mesmos casos da base; os do "Mostrar mais", nos dois motores,
      com os mesmos números na saída e as esperas de 10 s ainda lá; o tempo do caso das 9 janelas ao lado do de antes; nenhum arquivo de `tests/e2e/` no `git status`.
      **Incompleto:** os números do "Mostrar mais" não foram comparados com os de antes, porque não há saída guardada. O teste não mudou, e passou.

## 3. Só alguns arquivos do painel

- [x] 3.1 **`dev-dados`:** o `--arquivo` no comando, com as recusas, as rodadas e as duas linhas finais (D3). **RP-12:** vistos vermelhos, um a um: cada recusa retirada; o nome que pega outro arquivo; a rodada sem
      `--no-deps`; a conferência do fim esquecida; os números do CI gravados; a linha final igual à da suíte inteira; e o `ci.yml` com `--arquivo`, em memória. Verificar: `npm run verificar` e `npm test`
      com código 0; cada recusa com código 2, sem banco nem compilação; `rodadasDaParte` igual para a suíte inteira e para as duas partes; nenhuma instrução mudada em `scripts/partes-do-ci/`.
- [x] 3.2 **`qa-acessibilidade`:** a conferência do fim no modo parcial (D3). **RP-12:** vista vermelha, com um arquivo que não pede link, a exigência ainda ligada; e, com a variável ausente, a
      exigência continua a valer. Verificar: `npm run test:painel:local -- --arquivo=caminho-das-noticias.painel.ts` com código 0, a linha "não conferido" e a última linha com o nome do arquivo; e uma falha plantada com código 1.
- [x] 3.3 **`qa-acessibilidade`:** os dois casos do edital no motor do iPhone (D5). **RP-12:** `npm run test:painel:local -- --arquivo=a-edital.painel.ts --arquivo=a-publicacao-do-edital-no-webkit.sozinho.painel.ts`
      vermelho antes, com 0 botões esperados e 1 recebido, e verde depois. Se não ficar vermelho, para e vai ao gestor. Verificar: o mesmo comando com código 0; o arquivo do iPhone sozinho também com 0; na saída,
      visitas 9, arquivos baixados 8 e portas fechadas 9, como antes.

## 4. A parte em série do painel

- [x] 4.1 **`qa-acessibilidade`:** medir as etapas dos quatro caminhos (D4). **RP-12:** não se aplica: nenhum teste nasce aqui. Verificar: uma tabela no `relatorio.md`, com etapa, vezes e segundos, e a classe de cada uma
      (prova, espera ou preparação); a saída do cronômetro sem e-mail, senha, código nem endereço com código; `git diff` sem o cronômetro.
- [x] 4.2 **`qa-acessibilidade`:** mudar só o que a 4.1 mostrar que é espera ou preparação. **RP-12:** para cada espera mudada, um caso visto vermelho com a condição nunca cumprida, para provar que ela ainda espera. Verificar: os
      arquivos em série, com `--arquivo`, com código 0; o tempo de cada um antes e depois; e a conta do CI ao lado dos 8 min. Nada a mudar também é resultado, e se escreve. Continuando perto de 8, vai ao gestor.

## 5. Provas e documentos

- [x] 5.1 **`qa-acessibilidade`:** a prova de que nada foi cortado (D7). **RP-12:** a comparação das listas vista vermelha com um caso retirado de uma cópia da lista. Verificar: as duas listas iguais às da 1.2, com 0
      linhas diferentes e 0 casos novos; a tabela do tempo por arquivo, antes e depois, no `relatorio.md`.
- [x] 5.2 **Líder técnico:** os documentos.
      - **README:** o `--arquivo`, com um exemplo, o que se recusa e o aviso de que não vale pela suíte inteira.
      - **`EQUIPE-DE-AGENTES.md` §2:** o comando na tabela do que roda na máquina.
      - **`SEGURANCA.md`:** o `--arquivo` só no banco local, e os números de linha do D6 relidos.
      - **PLANO:** a linha da change; o tempo do CI a ler no PR do grupo; e, para o Gabriel, as opções do banco falso por teste, da terceira parte e da instalação do navegador. Os próximos candidatos, sem data.

      **RP-12:** não se aplica, porque é texto. Verificar: `npm run formatar:check` e `npm test` com código 0; `git grep -n -e "--arquivo" -- README.md docs` mostra os três primeiros.

## 6. Revisão e fechamento

- [x] 6.1 **`revisor`, depois `guardiao-appsec`**, com o checklist inteiro (passo 1 da §5, pela lista de arquivos); depois de correção, os dois de novo. **RP-12:** o `revisor` confere que cada tarefa registrou os
      vermelhos. Verificar: o veredito de cada um, com a contagem por severidade; nenhum BLOQUEADO aberto; as recusas de produção lidas no comando novo.
- [x] 6.2 **Líder técnico:** a conferência final e o Portão 2 local.
      - Um comando de cada vez, com código 0 e o contador ao lado do da base: `npm audit`, `npm run verificar`, `npm test`, `npm run build` e `npx --no-install openspec validate --all --strict`. Os de
        navegador, só dos arquivos novos ou tocados, com a última rodada já depois da 6.1 se ela mudou código.
      - O archive, com esta caixa marcada; as três conferências de antes do commit; o commit e o push, **sem PR**; e a entrega na ponte, onde ele para.

      **RP-12:** não se aplica: nenhum teste nasce aqui. Verificar: `git diff 0b920a7 --stat -- .github package.json package-lock.json supabase tests/e2e` sem saída; `git status --porcelain` vazio; `HEAD`
      igual ao `git ls-remote origin` da branch.

## Workflow follow-up

Esta change não fecha o grupo. As obrigações do fim do quarto grupo estão no `docs/PLANO-DE-DESENVOLVIMENTO.md`, e quem as copia é a `aviso-semanal-de-dependencias`, que fecha.
