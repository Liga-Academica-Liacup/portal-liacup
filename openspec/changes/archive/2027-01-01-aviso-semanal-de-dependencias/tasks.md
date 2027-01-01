# Tarefas · aviso-semanal-de-dependencias

8 tarefas, com a Q1 (b) e o ajuste do gestor no Portão 1. Comandos em sintaxe de bash. Depois de **cada** passagem de subagente, o líder técnico faz as
leituras do `CLAUDE.md`, as do lado do GitHub e a conferência do ambiente.

**Em todas as tarefas:** nada muda no site; `ci.yml`, `banco-acordado.yml`, `package.json` e `package-lock.json` não mudam; nenhum caso de
teste sai; nenhuma escrita em produção; nenhum valor de chave, sessão ou senha em arquivo, imagem, saída ou conversa. Todo teste novo é visto
falhando antes (RP-12). Cada tarefa roda só os testes do que tocou, pela tabela do `docs/EQUIPE-DE-AGENTES.md` §2. **`guardiao-visual` não
entra,** porque nenhuma tela muda.

## 1. Primeiro

- [x] 1. **Líder técnico:** os registros.
      - No `relatorio.md`, literais e com a data: a aprovação do Portão 2 local da `estado-das-inscricoes`, a do Portão 1 desta e a Q1.
      - No PLANO, na `aceite-da-r3`: salvar as inscrições perde o que foi digitado quando a gravação não acontece, ao lado do que já houver
        sobre isso em notícias e eventos.
      - No PLANO, nas obrigações do fim do quarto grupo: o botão "Run workflow" e a leitura do resultado, depois do merge.

      **RP-12:** não se aplica, porque é texto. Verificar: `npm run formatar:check` com código 0; `git diff --stat` só com `.md`;
      `git grep -n "Run workflow" -- docs/PLANO-DE-DESENVOLVIMENTO.md` acha a linha.

## 2. O aviso semanal

- [x] 2. **`dev-dados`:** o comando, as funções e os testes (D2, D3 e D4).
      **RP-12:** vistos vermelhos, um a um: o serviço fora lido como `COM AVISO`; cada caso de `NAO CONFERIDO` tratado como verde; o moderado
      que deixa vermelho; o alto que passa; o pacote com um caminho do site, e o de caminho desconhecido, ditos "só de desenvolvimento"; o `devOptional`
      dito "só de desenvolvimento"; o
      título com `::` impresso; o endereço fora do formato impresso; a repetição feita também com aviso; e o ambiente inteiro entregue ao npm.
      Verificar: `npm test` só do arquivo novo com código 0, com o contador de casos e nenhum pedido à rede;
      `node scripts/avisar-dependencias.mjs` na máquina, com o resultado, o código e o número de pacotes ao lado dos 834 medidos; e o mesmo
      resultado com e sem `--package-lock-only`.
- [x] 3. **`dev-dados`:** o fluxo e o teste que o lê (D1).
      **RP-12:** vistos vermelhos, com uma cópia do fluxo em memória: um gatilho de alteração proposta; a agenda diária; o minuto 0; a
      condição da `main` retirada; um `secrets.`; um `environment:`; um `npm ci`; a permissão ampliada; a credencial guardada; e uma ação com
      outro commit. Verificar: o arquivo de teste com código 0; `npm run verificar:acoes` com código 0, com um arquivo de fluxo e duas
      referências a mais; `git diff d63d079 --stat -- .github` e `git status --porcelain -- .github` mostram só o arquivo novo.

## 3. O teste dos textos

- [x] 4. **`dev-frontend`:** o teste das frases soltas e os três comentários (D5 e D6).
      **RP-12:** visto vermelho com cada forma que hoje escapa: "O edital…"; a que começa com minúscula; a cortada por `{…}`, por `<strong>` e
      por `<br />`; a com `;` e a com `=`; o `{'frase'}`; e cada um dos quatro atributos. Verificar: `npm test` só dos três arquivos com código
      0; a saída diz quantas telas leu, ao lado das 126 medidas; nenhum arquivo de tela no `git status`. Se ele achar frase solta, lista e leva
      ao gestor, sem consertar.

## 4. Documentos e a pasta do Gabriel

- [x] 5. **Líder técnico:** os documentos, linha a linha, pela tabela do D8, e três das sugestões do D6.
      - **README:** o que fazer em cada vermelho, a quem pedir ajuda, que o site não sai do ar por isso, como ler a primeira e a última linha,
        e os dois limites.
      - **`SEGURANCA.md`:** a versão nova; a linha da R3 com os limites; o inventário dos processos filhos; e a decisão sobre as skills.
      - **PLANO:** o que foi feito, a decisão da Q1, e a R5 com os dois limites.

      **RP-12:** não se aplica, porque é texto. Verificar: `npm run formatar:check` com código 0; cada linha da tabela do D8 marcada no
      `relatorio.md` como mudada; a busca do D8 repetida, com 0 frases falsas que não estejam na tabela; cada limite da proposta achado no
      README ou no `SEGURANCA.md`.
- [x] 6. **Líder técnico, com as imagens pelo `qa-acessibilidade`:** a pasta `C:\Projetos\liacup-ponte\para-o-gabriel\` (D9).
      **RP-12:** não se aplica: nenhum teste nasce aqui. Verificar: no máximo 12 imagens, abertas uma a uma, com o nome igual ao que mostram,
      só dado inventado e data em português; o `.md` dos textos conferido com o D9 dos quatro designs; o roteiro com as quatro migrações na
      ordem e, em cada passo, o resultado esperado e o que fazer se vier outro; nenhum arquivo novo no `git status`; 0 achados ao procurar
      formato de chave nos dois `.md`.

## 5. Revisão e fechamento

- [x] 7. **`revisor`, depois `guardiao-appsec`**, com o checklist inteiro. Antes de chamá-los, o líder técnico confere o registro contra o que
      cada tarefa pede.
      - Correção só de texto: o `revisor` passa de novo só sobre ela. Sugestão não se aplica, e se anota. Defeito em código ou teste na
        terceira rodada para e vai ao gestor.
      - **Só se a resposta da Q1 for (a):** o guardião audita também o pacote das skills, como configuração de agente (AS-17).

      **RP-12:** o `revisor` confere que cada tarefa registrou os vermelhos. Verificar: o veredito de cada um, com a contagem por severidade;
      nenhum BLOQUEADO aberto; cada item do checklist dito um a um.
- [x] 8. **Líder técnico:** a conferência final e o Portão 2 local.
      - Um comando de cada vez, com código 0: `npm audit`, `npm run verificar`, `npm test`, `npm run build` e
        `npx --no-install openspec validate --all --strict`. Nenhum teste de navegador, porque nenhum foi tocado.
      - O archive, com esta caixa marcada; as três conferências de antes do commit; o commit e o push, **sem PR**.
      - A entrega na ponte, com a lista, por change, do que ficou sem medir até o CI e a prévia. Ali ele para.

      **RP-12:** não se aplica: nenhum teste nasce aqui. Verificar: sem saída, `git diff d63d079 --stat -- package.json package-lock.json
      supabase next.config.ts .github/workflows/ci.yml .github/workflows/banco-acordado.yml`; `git status --porcelain` vazio; `HEAD` igual ao
      `git ls-remote origin` da branch; a lista com uma entrada para cada uma das seis changes.

## Workflow follow-up

**O PR do grupo não se abre nesta change antes das respostas do Gabriel.** O que segue foi copiado do `docs/PLANO-DE-DESENVOLVIMENTO.md`,
"Obrigações do fim do quarto grupo", com o que esta change acrescenta. Não são tarefas daqui, e por isso não têm caixa.

**Agora, no Portão 2 local · líder técnico:** a lista, por change, do que ficou sem medir até o CI e a prévia (tarefa 8). O Portão 2 do grupo
a confere.

**1. Antes do PR · Gabriel, pelo gestor,** com a pasta do D9:

- o aval das telas e dos textos provisórios da `painel-de-eventos`, da `publicar-eventos`, da `edital-como-arquivo` e da
  `estado-das-inscricoes` (D9 dos quatro designs);
- a linha "Divulgação do edital", do `conteudo-institucional.md` §5.6, que não aparece na página nem no painel (Q1 (b) da
  `estado-das-inscricoes`);
- o edital antigo apagado do portal, e não guardado (Q1 da `edital-como-arquivo`); e o cronograma e o link tirados do ar, ou trocados, também
  apagados, e não guardados (Q11 (a) da `estado-das-inscricoes`);
- a cor do botão que apaga o edital, roxo ou vermelho (Q6 da `edital-como-arquivo`; até a resposta, roxo);
- o aceite, por escrito, do que estiver em "À espera, e não aceito" no `SEGURANCA.md` §6, ou o pedido de conserto;
- o PDF verdadeiro do Edital 02/2026, para o líder técnico conferir, sem que o arquivo entre no repositório. Se for recusado, para e vai ao
  gestor;
- a finalidade, a base legal e o prazo do nome que o edital pode trazer, e os do nome de quem fala num evento, propostos na §2 do
  `DADOS-PESSOAIS.md`;
- se o aceite do texto da busca no endereço vale também para os eventos (Q9). Se não valer, a busca dos eventos sai antes do PR;
- **o sim, por escrito, à mudança do teste `regra-a-r1-identica`,** que compara o ano do rodapé com o ano corrente, porque muda uma
  verificação do CI. Sem ele, o grupo não vai à `main` (Q7 (a) da `estado-das-inscricoes`).

As folhas que ele recebe saem do código final, com os ícones de publicar e arquivar na lista, e o navegador da prova em `pt-BR`. Se a data e a
hora continuarem em inglês, uma linha na folha diz que é do navegador da prova.

**2. Logo depois de abrir o PR · líder técnico:**

- o tempo real de cada parte dos testes do painel no CI. Acima de 8 min, para e vai ao gestor. E o do "Ponta a ponta, em serie", ao lado dos
  713 s do PR 47;
- a entrega do grupo lista, por change, o que ficou sem medir até o CI e a prévia;
- da `edital-como-arquivo`: os cabeçalhos das duas portas e a cópia de 60 segundos da Vercel; "O edital mudou…" duas vezes seguidas no endereço
  do painel, onde a troca de tela é diferente da local; e a parte `juntos` com os testes do edital.

**3. Depois do Portão 2 do grupo e antes do merge · Gabriel,** num roteiro só:

- a `0024`, a `0025`, a `0026` e a `0027` em produção, nesta ordem e as quatro antes do merge, com a contagem do banco antes e depois. Só a
  `0025` não se faz: o portal novo pediria colunas que não existem;
- antes da `0025`, a contagem de valores de `noticias.imagem_url` em produção. Diferente de zero, para e vai ao gestor;
- antes das migrações, `node scripts/nomes-no-banco.mjs` sai com 2 e diz `NAO MEDIDO` no `edital` e nas `inscricoes`: é o esperado. Depois, sai
  com 0, com as duas tabelas com 1 linha cada uma, vazia, e um armazenamento a mais.

Esta change não traz migração.

**4. Depois do merge · líder técnico:** o CI da `main` em todos os jobs, com o "Tipos do banco" já com as migrações.

**5. Depois do merge · Gabriel, e em seguida o líder técnico** (acrescentado por esta change):

- **Gabriel:** na aba _Actions_, em "Aviso de dependencias", aperta _Run workflow_ uma vez, com a _Branch_ em `main`;
- **líder técnico:** lê o resultado e registra o número da execução, a cor, a primeira e a última linha e o número de pacotes. Esperado:
  `SEM AVISO`, verde. `COM AVISO` vira change de correção; `NAO CONFERIDO` se repete uma vez e, se continuar, vai ao gestor.

**Na R5 · passagem de bastão:** uma conta da liga altera o fluxo, para o e-mail passar a ir a ela; e quem assume sabe do limite dos 60 dias.
