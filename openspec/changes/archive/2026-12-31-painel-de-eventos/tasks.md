# Tarefas · painel-de-eventos

15 tarefas, com as opções recomendadas das Qn. Comandos em sintaxe de bash. Depois de **cada** passagem de subagente, o líder técnico faz as leituras do
`CLAUDE.md`, as do lado do GitHub e a conferência do ambiente.

**Em todas as tarefas:** nada muda para quem visita; nenhuma escrita, conta ou dado pessoal em produção, nem painel externo, por agente; contas e exemplos
fictícios, só no projeto de teste e no banco local; `npm run banco:semear` só com `--projeto teste`; nenhum valor de chave, sal, sessão ou senha em arquivo, print,
saída ou conversa. Todo teste novo é visto falhando antes (RP-12) e diz quanto mediu. O que pode mudar em teste existente está no design, D10. No máximo 2 rodadas
por agente; a 3ª vai ao gestor antes de rodar. Se faltar uma permissão no banco fora do D1, para e vai ao gestor. **Ritmo:** cada tarefa roda só os testes do que
tocou; a suíte inteira roda uma vez, na 6.1.

## 1. Primeiro

- [x] 1.1 **Líder técnico:** os registros, só texto.
      - No `tasks.md` arquivado da `imagem-das-noticias`: a 7.5 e a 7.6 marcadas, com as saídas da `0023` que estão na entrega final de 30/12/2026.
      - No `relatorio.md` dela: a quarta passagem e o P23 do `5c6b1aa`.
      - As quatro notas de redação da entrega das 22:39: no `SEGURANCA.md`, "acima disso" vira acima de seis no mesmo servidor, com a suposição de uma fila só; no
        `README.md`, as leituras no Supabase ditas como deduzidas; na 7.3, os bytes de cada consulta como não medidos; e o parágrafo solto embaixo da Q32.
      - No PLANO: a `publicar-eventos`, com o que ela herda e a pergunta sobre o link de inscrição junto do tipo ou da observação; a contagem de changes da R3; as
        obrigações do fim do grupo, com a contagem de valores da `imagem_url` em produção; na lista do que pode voltar, o evento de mais de um dia (Q4); e o download do navegador, parado por 19 minutos no CI, que vira proposta se acontecer de novo.
      - No `relatorio.md` desta: a aprovação do Portão 1 e cada Qn, literais e com a data.

      **RP-12:** não se aplica, porque é texto. Verificar: `npm run formatar:check` e a conferência do ambiente com código 0; `git diff --stat` só com `.md`;
      `git grep -n "publicar-eventos" -- docs/PLANO-DE-DESENVOLVIMENTO.md` com saída.
- [x] 1.2 **`qa-acessibilidade`:** a base dos números e das imagens. Referência do CI do `b6c9734`: unidade, 5.570; banco, 836; painel, 251 + 32 = 283; site, 984 e
      28 pulados; lista nominal, 478. **RP-12:** vista vermelha a comparação de imagens, com uma diferença plantada de um pixel. Verificar: uma linha por comando,
      com o código e os contadores, e cada diferença da referência explicada; a lista de nomes dos casos e os prints de cada tela e estado das notícias, em 390,
      1024 e 1280, guardados fora do repositório.

## 2. Banco e servidor

- [x] 2.1 **`dev-dados`:** a migração `0024`, a lista nominal, os tipos e o `voltar-a-0024.sql` (D1), só no banco local. **RP-12:** vistos vermelhos: cada limite
      retirado; o texto só com espaços aceito; o fim igual ao início aceito; uma concessão a mais e uma a menos; a coluna fora da lista nominal. Verificar:
      `npm run test:banco:local` com código 0; o verificador sem sobra nem falta; os tipos iguais aos gerados; o público lê e não grava, e a conta sem papel não
      grava; o caminho de volta ensaiado, com o esquema igual ao de antes; as leituras públicas do `b6c9734` funcionando com a `0024` aplicada.
- [x] 2.2 **`dev-dados`:** as funções e os endereços que servem às duas seções saem das notícias (D2), sem mudar o que fazem. **RP-12:** vista vermelha a regra que
      proíbe uma feature importar de outra, com um import plantado. Verificar: `npm run verificar` e `npm test` com código 0; os mesmos casos da 1.2, pelo nome;
      `git diff` sem valor esperado mudado; nenhuma função repetida nas duas features.
- [x] 2.3 **`dev-dados`:** o salvar das notícias com o serviço de contas fora, e a barreira (D7). **A primeira prova é a do D7,** com o site compilado: se a página
      for montada de novo com JavaScript, para e vai ao gestor. **RP-12:** vistos vermelhos: a ação que segue sem conta; o cookie apagado; o destino novo numa
      quinta ação, numa página e numa rota; a devolução que não é a segunda instrução; a foto aberta antes da conferência. Verificar: `npm test` com código 0; sem
      sessão, sem papel e pelo endereço do site, tudo como antes; a barreira com 8 exceções e as 2 ações das
      notícias nomeadas; as 2 dos eventos entram na 2.4, quando nascem.
- [x] 2.4 **`dev-dados`:** os eventos no servidor: o contrato, a data com início e fim, a leitura da lista com a busca, e as ações de criar e salvar (D3, D4, D5).
      **RP-12:** vistos vermelhos, em cada ação: sem a guarda na primeira instrução; sem a conferência da origem; `publicado` e `arquivado` lidos do pedido; o
      arquivado que se altera; na data, cada linha do quadro do D4; e o fim
      em outro dia, e o sem início, que somem ou mudam calados ao salvar. Verificar: `npm test` e `npm run test:banco:local` com código 0; a barreira com 4 ações nomeadas; dia e horas lidos de volta
      iguais aos digitados, com o servidor em três fusos e numa data de horário de verão; os limites do servidor iguais aos do banco; com 101 eventos, a busca acha
      o de fora da lista.

## 3. Telas

- [x] 3.1 **`dev-frontend`:** a moldura e as peças comuns saem das notícias (D2). O menu ainda não muda. **RP-12:** visto vermelho: um texto da moldura escrito de
      volta dentro de uma feature. Verificar: `npm run verificar`, `npm test` e `npm run build` com código 0; as telas de notícias com 0 pixels diferentes da 1.2;
      nenhum componente acima de 150 linhas.
- [x] 3.2 **`dev-frontend`:** nas notícias, "Não usar esta foto", a ordem da arquivada e o aviso do serviço de contas (D8, D9). **RP-12:** vistos vermelhos: o
      controle que tira a foto guardada; o foco que se perde; o arquivo que ainda vai no envio; o erro da foto que fica; "Tirar a foto" sem foto guardada. Verificar:
      `npm run verificar`, `npm test` e `npm run build` com código 0.
- [x] 3.3 **`dev-frontend`:** a lista de eventos, a busca, os estados e o item "Eventos" no menu (D5, D9). **RP-12:** vistos vermelhos: a página sem a guarda; o
      evento de hoje em "Anteriores"; "Nenhum evento ainda." numa busca sem resultado; dois ícones com o mesmo nome; o arquivado com "Editar". Verificar:
      `npm run verificar`, `npm test` e `npm run build` com código 0; a lista abre com a R2 desligada.
- [x] 3.4 **`dev-frontend`:** o formulário novo, a edição e o arquivado (D4, D6, D9). **RP-12:** vistos vermelhos: o erro no campo errado; o digitado que some; 00h00
      no campo de um evento sem hora; o fim gravado em outro dia sem o erro ao abrir; o aviso de dado pessoal fora da leitura do campo; "Salvar" na tela do arquivado. Verificar: `npm run verificar`, `npm test` e
      `npm run build` com código 0; os textos iguais aos do D9.

## 4. Provas

- [x] 4.1 **`qa-acessibilidade`:** o caminho inteiro, no Chromium e no WebKit.
      - Criar, ver na lista, buscar, filtrar, editar e abrir o arquivado, com e sem JavaScript, no endereço do painel e na prévia. O rascunho fora do site, com a R2
        ligada e a prova de que a lista do site carregou.
      - O evento com o fim em outro dia, e o com fim sem início: recusado, corrigido e apagado, com e sem JavaScript.
      - Duas pessoas no mesmo evento; o banco fora; o banco que grava e não responde.
      - O serviço de contas fora ao salvar, nas quatro ações: com JavaScript, o texto, a sessão e a segunda tentativa que grava; sem ele, o limite da Q8.
      - Os endereços dos dois lados, com `/eventos` e abaixo dele; pedidos diretos sem sessão, sem papel, sem `Origin`, de outra origem, malformados, com campo a mais
        e a um arquivado; e cada ação nova enviada a uma tela que não a conhece.

      **RP-12:** vistos vermelhos: a página pública de Eventos respondendo no endereço do painel; a conferência de `Origin` retirada; a condição de arquivado
      retirada; o cookie apagado ao salvar. Verificar: os arquivos novos e os tocados, por `npm run test:painel:local`, com código 0; o tempo de cada parte ao lado
      da estimativa do D11, e **acima de 8 min no CI ou de 8,5 na máquina, para e vai ao gestor**; a tabela de cada valor esperado mudado (teste, de, para, spec).
- [x] 4.2 **`qa-acessibilidade`, depois `guardiao-visual`:** as medidas, a fidelidade e os prints para o gestor. **RP-12:** vista vermelha a medida de "Salvar" à vista
      em 1280 por 720, com ele empurrado para baixo. Verificar:
      - axe 0, rolagem 0, alvos e focos em cada tela e estado da spec, nas nove janelas, com o contador;
      - os prints lado a lado com o protótipo, em 390 e 1280: a lista, o evento novo e a edição; e, sem par nele, os erros, o arquivado e "Não usar esta foto";
      - as telas de notícias e as páginas públicas com 0 pixels diferentes, fora os pontos do D10;
      - os prints na ponte **antes** da 5.2, com cada diferença do protótipo escrita. Diferença fora do D5 e do D6 vira Qn.

## 5. Documentos e revisão

- [x] 5.1 **Líder técnico:** os documentos.
      - **`SEGURANCA.md`** §3: as duas ações, o destino novo da guarda e os limites do design; na §6, a busca dos eventos, à espera da Q9; e a versão nova.
      - **`DADOS-PESSOAIS.md`** §1: os textos livres do evento; o nome de quem fala, dado que vai ao site, com a autorização da
        pessoa pedida pela liga, e como tirá-lo.
      - **`REFERENCIA-VISUAL.md`** §7: as telas; a agenda calculada, a data inteira e as duas horas, já decididas; a coluna Situação e o link de inscrição; "à espera
        do Gabriel".
      - **README** do repositório e das pastas, com o uso da seção; e o `PADROES-DE-CODIGO.md`, com o lugar das peças comuns.

      **RP-12:** não se aplica, porque é texto. Verificar: `npm run formatar:check` e `npm test` com código 0; cada limite do design achado na §3.
- [x] 5.2 **`revisor`, depois `guardiao-appsec`**, com o checklist inteiro; depois de correção, os dois de novo. **RP-12:** o `revisor` confere que cada tarefa
      registrou os vermelhos. Verificar: o veredito de cada um, com a contagem por severidade; nenhum BLOQUEADO aberto; AS-02, AS-03, AS-04, AS-05, AS-06, AS-11 e
      AS-16 ditos um a um.

## 6. Fechamento da change

- [x] 6.1 **Líder técnico:** a conferência final e o Portão 2 local.
      - A `0024` no projeto de teste, só depois da 5.2 e com tudo verde no banco local. Depois disso, ela não se edita: correção vira migração nova.
      - De um `npm ci` limpo, um comando de cada vez, com código 0 e o contador ao lado do da base: `npm audit`, `npm run verificar`, `npm test`, `npm run build`,
        `npx playwright test`, `npm run test:painel:local`, `npm run test:banco:local`, `npm run banco:rls`, `R2_PUBLICADA=true npm run test:desempenho`,
        `npm run prints:site` com e sem a R2 e `npx --no-install openspec validate --all --strict`.
      - O archive, com esta caixa marcada e o Purpose da `painel-de-eventos` escrito; as três conferências de antes do commit; o commit e o push, **sem PR**; e a
        entrega na ponte, onde ele para.

      **RP-12:** não se aplica: nenhum teste nasce aqui. Verificar: `git diff b6c9734 --stat -- .github package.json package-lock.json tests/e2e/retrato-da-r1` sem
      saída; em `supabase/migrations`, só a `0024`; `git status --porcelain` vazio; `HEAD` igual ao `git ls-remote origin` da branch.

## Workflow follow-up

**No fim do grupo, na `edital-como-arquivo`, que copia isto para o próprio `tasks.md`:** o aval do Gabriel às telas e aos textos do D9; a resposta dele à Q9; e a `0024`,
com a `0025`, em produção, por ele, antes do merge. A 1.1 escreve o mesmo no PLANO.
