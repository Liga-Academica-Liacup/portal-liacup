# Tarefas · publicar-eventos

15 tarefas, com as opções recomendadas das Qn. Comandos em sintaxe de bash. Depois de **cada** passagem de subagente, o líder técnico faz as leituras do
`CLAUDE.md`, as do lado do GitHub e a conferência do ambiente.

**Em todas as tarefas:** nenhuma escrita, conta ou dado pessoal em produção, nem painel externo, por agente; contas e exemplos fictícios, só no projeto de teste e no
banco local; `npm run banco:semear` só com `--projeto teste`; nenhum valor de chave, sal, sessão ou senha em arquivo, print, saída ou conversa; nenhuma cópia de `src/`
ou de `tests/` dentro do projeto. Todo teste novo é visto falhando antes (RP-12) e diz quanto mediu. O que pode mudar em teste existente está no design, D10; fora dele,
para e vai ao gestor. No máximo 2 rodadas por agente; a 3ª vai ao gestor antes de rodar. **Ritmo:** cada tarefa roda só os testes do que tocou; a suíte inteira roda uma
vez, na 6.1.

## 1. Primeiro

- [x] 1.1 **Líder técnico:** os registros, só texto. No `relatorio.md`, a aprovação do Portão 1 e cada Qn, literais e com a data; no PLANO, a linha da change com a
      resposta sobre o link junto do tipo e da observação, e a ordem `0024`, `0025` do D6 nas obrigações do fim do grupo. **RP-12:** não se aplica, porque é texto.
      Verificar: `npm run formatar:check` e a conferência do ambiente com código 0; `git diff --stat` só com `.md`.
- [x] 1.2 **`qa-acessibilidade`:** a base dos números e das imagens, no `de029fa`, antes de qualquer código. **RP-12:** vista vermelha a comparação de imagens, com uma
      diferença plantada de um pixel. Verificar: uma linha por comando, com o código e os contadores, iguais aos da entrega da `painel-de-eventos` ou com a diferença
      explicada; a lista de nomes dos casos; e, guardados fora do repositório, os prints de cada tela e estado das notícias e dos eventos no painel, de `/eventos` nas
      duas abas e da inicial, em 390, 1024 e 1280.

## 2. Banco e servidor

- [x] 2.1 **`dev-dados`:** a `0025`, a lista nominal, os tipos, a barreira que aprende a coluna que sai e o `voltar-a-0025.sql` (D6), só no banco local. **RP-12:**
      vistos vermelhos: a migração sem a recusa, com um valor plantado; a barreira com uma concessão a uma coluna que saiu; a lista nominal com a coluna antiga; a volta
      sem a restrição de `https`. Verificar:
      - `npm run test:banco:local` com código 0; o verificador sem sobra nem falta; os tipos iguais aos gerados;
      - com um valor plantado, a recusa, e a coluna, o valor e a lista de migrações como estavam;
      - a volta ensaiada, com o esquema igual ao de antes, fora a posição da coluna, e a `0025` aplicada de novo;
      - as leituras públicas do `b6c9734`, de uma cópia fora do projeto, funcionando sem a coluna.
- [x] 2.2 **`dev-dados`:** a mudança de situação vale também para eventos (D2), e as regras e os nomes comuns saem das notícias para `src/lib` (D7). **RP-12:** vistos
      vermelhos, no banco local: cada condição da tabela do D2 retirada; restaurar sem apagar a marca de publicado; o `arquivar` antigo aceitando `eventos`. Verificar:
      `npm run verificar`, `npm test` e `npm run test:banco:local` com código 0; nas duas coleções, 12 combinações, 5 que valem e 7 com "conflito"; a conta sem papel não
      muda nada; nenhum valor das notícias mudado.
- [x] 2.3 **`dev-dados`:** as leituras (D1, D4, D5): a pública, com tipo, fim e observação e o nome novo da lista guardada; a lista do painel, com a versão; um evento, com o
      cartão do site. **RP-12:** vistos vermelhos: o fim em outro dia que aparece; o fim sem início que aparece; o texto só com espaços que passa; o nome antigo da lista
      guardada; a versão que sai na leitura pública. Verificar: `npm test` com código 0; a regra do fim em três fusos do servidor e numa data de horário de verão.
- [x] 2.4 **`dev-dados`:** as quatro ações, "Revisar e publicar" em `criarEvento` e `salvarEvento`, e o site avisado depois de gravar (D3, D5). **RP-12:** vistos
      vermelhos, em cada ação: sem a guarda na primeira instrução; sem a origem; um campo a mais que é usado; a versão antiga aceita; o destino de fora aceito; a ação de
      situação com `semConta`; a gravação sem confirmação que derruba a lista guardada. Verificar: `npm test` com código 0; a barreira da guarda com as mesmas 4 ações
      nomeadas e 8 exceções; salvar com o serviço de contas fora, com o destino novo, sem gravar e com a sessão de pé.

## 3. Telas

- [x] 3.1 **`dev-frontend`:** as peças da confirmação e dos ícones saem das notícias (D7), sem tela nova. **RP-12:** vista vermelha a regra que proíbe uma feature importar
      de outra, com um import plantado. Verificar: `npm run verificar`, `npm test` e `npm run build` com código 0; as telas de notícias com 0 pixels diferentes da 1.2;
      os mesmos casos das notícias, pelo nome; nenhum componente acima de 150 linhas.
- [x] 3.2 **`dev-frontend`:** o cartão de `/eventos` e a linha da inicial (D1), com o token novo da Q2. **RP-12:** vistos vermelhos: "Inscrição prévia" que some com a
      observação; a observação e o tipo que somem em "Anteriores"; a etiqueta vazia; a observação na inicial; o travessão lido no lugar de "às"; o intervalo partido em duas linhas, com o local comprido. Verificar: as 16
      combinações nos três lugares, sem linha vazia, com o contador; o cartão e a linha de um evento sem os três campos com 0 pixels diferentes da 1.2; `git diff` do
      `tokens.css` só com linha nova.
- [x] 3.3 **`dev-frontend`:** os ícones na lista e as três confirmações dos eventos (D4, D9). **RP-12:** vistos vermelhos: a página sem a guarda; a ação que não vale para a
      situação; a confirmação do evento de ontem sem "Anteriores"; o cartão dela com link; "Publicar" fora da situação de partida; dois ícones com o mesmo nome.
      Verificar: `npm run verificar`, `npm test` e `npm run build` com código 0; os textos iguais aos do D9; um passo desconhecido dá página não encontrada.
      - `lerEventoDoPainel` guarda a resposta por `id` e `agora` (gestor, 31/12/2026): nas telas, sem `agora`, ou com o mesmo objeto, e o teste conta um pedido só.
- [x] 3.4 **`dev-frontend`:** "Revisar e publicar" no formulário, a frase do evento que está no site, "os outros" na busca dos eventos, e o "!" no alto do erro (D3, D7, D9).
      **RP-12:** vistos vermelhos: o Enter que vai à confirmação; o segundo botão num publicado; o botão usado que não chega ao servidor; o "!" no meio de um erro de
      duas linhas. Verificar: `npm run verificar`, `npm test` e `npm run build` com código 0; "Salvar" inteiro em 1280 por 720; "pode demorar a aparecer" sem nenhuma
      ocorrência em `src/`; as telas de notícias com 0 pixels diferentes, fora o "!" do erro de duas linhas ou mais.
      - **Depois da 4.1, Q5 (a) (gestor, 31/12/2026):** a palavra comprida sem espaço quebra na coluna "Local" da lista, com 0 pixels diferentes na lista das notícias com os textos de hoje.

## 4. Provas

- [x] 4.1 **`qa-acessibilidade`:** o caminho inteiro, no Chromium e no WebKit, com e sem JavaScript, no endereço do painel e na prévia.
      - Revisar, cancelar, publicar, corrigir, tirar do ar, publicar de novo, arquivar e restaurar, com um evento de amanhã e um de ontem. A cada passo, uma visita aos
        lugares do D8, sempre com a testemunha à vista; e os últimos da inicial, no caso próprio.
      - Mudar a data de um publicado, de amanhã para ontem: sai de um lado e aparece no outro, em `/eventos` e na inicial.
      - A trava do evento fixo (D8): com um banco que não é o da máquina, o caso recusa sem tocar em nada, vista vermelha sem ela.
      - Restaurar um evento arquivado e ainda marcado como publicado: fora do site.
      - Duas pessoas; a versão antiga; fora da situação de partida; o banco fora; o banco que grava e não responde; o serviço de contas fora em "Revisar e publicar".
      - Pedidos diretos sem sessão, sem papel, sem `Origin`, de outra origem, malformados, com campo a mais, com destino inventado, e cada ação enviada a uma tela que não
        a conhece.
      - O comentário fora do lugar em `tests/painel/renovacao-que-falha.ts` e o dos eventos fixos em `tests/painel/apoio.ts`, que diz que nenhuma ação larga a lista.

      **RP-12:** vistos vermelhos: a expiração retirada; restaurar que mantém a marca de publicado; a conferência de `Origin` retirada; a ausência sem a testemunha.
      Verificar: os arquivos novos e os tocados, por `npm run test:painel:local`, com código 0; o tempo de cada parte ao lado da estimativa do D11, e **acima de 8 min no CI
      ou de 8,5 na máquina, para e vai ao gestor**; o que sobra para a `edital-como-arquivo`, em minutos; a tabela de cada valor esperado mudado (teste, de, para, spec).
      - **Antes da revisão do diff (gestor, 31/12/2026 09:58):** a Q7 (a), e um defeito plantado para cada caso não visto em vermelho: as quatro ações na renovação que falha; o malformado; contas fora
        sem JavaScript; a contagem de 16 com o painel desligado; o aviso que não existe; "Sair" na confirmação; a "tela errada" na prévia; e um dos quatro do WebKit.
- [x] 4.2 **`qa-acessibilidade`, depois `guardiao-visual`:** as medidas, a fidelidade e os prints para o gestor. **RP-12:** vista vermelha a medida de rolagem, com o tipo de
      60 caracteres sem quebra. Verificar:
      - axe 0, rolagem 0, alvos e focos em cada tela e estado da spec, nas nove janelas, com o contador; o intervalo de horas inteiro numa linha, nas nove janelas; e o contraste das etiquetas e da observação;
      - os prints lado a lado com o protótipo, em 390 e 1280: `/eventos` nas duas abas, a inicial, a lista e uma confirmação; e, sem par nele, o cartão mais cheio, o
        evento que já passou e o passo que não vale;
      - o texto sem nenhum espaço no tamanho máximo (título, tipo, local e observação) no cartão de `/eventos`, na linha da inicial, na confirmação, no arquivado e na lista: rolagem 0 nas nove
        janelas (Q5); a etiqueta com o tipo de 60 caracteres, ampliada, em 1280 e 390; e as três confirmações, todas as folhas em `pt-BR` (gestor, 31/12/2026);
      - as telas de notícias e as outras páginas públicas com 0 pixels diferentes, fora os pontos do D10 e o "!";
      - os prints na ponte **antes** da 5.2, com cada diferença do protótipo escrita. Diferença fora do D1 e do D4 vira Qn.

## 5. Documentos e revisão

- [x] 5.1 **Líder técnico:** os documentos.
      - **`SEGURANCA.md`** §3: as quatro ações e "Revisar e publicar" dos eventos; o que o site mostra; os limites do design no lugar de "salvar não expira a resposta
        guardada" e de "publicar é da `publicar-eventos`"; os fatos da lista nominal; e a versão nova.
      - **`DADOS-PESSOAIS.md`** §1.7: para tirar um nome do site, corrigir o evento ou tirá-lo do ar, e conferir em `/eventos`, nas duas abas, e na inicial. Sai "o painel não
        tem o botão". Fica dito que o nome continua em "Anteriores" até alguém tirar.
      - **`REFERENCIA-VISUAL.md`** §7: o cartão com os três campos, a inicial, as confirmações e as frases novas, "à espera do Gabriel".
      - **README:** publicar, tirar do ar, arquivar e restaurar eventos; "depois de mudar a data, confira no site"; e "ou você mesma" sem supor gênero.

      **RP-12:** não se aplica, porque é texto. Verificar: `npm run formatar:check` e `npm test` com código 0; cada limite do design achado na §3;
      `git grep -n -e "pode demorar a aparecer" -e "ou você mesma" -- README.md docs/SEGURANCA.md docs/DADOS-PESSOAIS.md` sem saída.
- [x] 5.2 **`revisor`, depois `guardiao-appsec`**, com o checklist inteiro; depois de correção, os dois de novo. **RP-12:** o `revisor` confere que cada tarefa registrou os
      vermelhos. Verificar: o veredito de cada um, com a contagem por severidade; nenhum BLOQUEADO aberto; AS-02, AS-03, AS-04, AS-05, AS-06, AS-11 e AS-16 ditos um a
      um.

## 6. Fechamento da change

- [x] 6.1 **Líder técnico:** a conferência final e o Portão 2 local.
      - A `0025` no projeto de teste, por `npm run banco:migrar -- --projeto teste`, só depois da 5.2, com tudo verde no banco local e com a contagem de valores da coluna
        lida antes. Depois disso, ela não se edita: correção vira migração nova.
      - De um `npm ci` limpo, um comando de cada vez, com código 0 e o contador ao lado do da base: `npm audit`, `npm run verificar`, `npm test`, `npm run build`,
        `npx playwright test`, `npm run test:painel:local`, `npm run test:banco:local`, `npm run banco:rls`, `R2_PUBLICADA=true npm run test:desempenho`,
        `npm run prints:site` com e sem a R2 e `npx --no-install openspec validate --all --strict`.
      - O archive, com esta caixa marcada e o Purpose da `painel-de-eventos` sem "ainda não estão aqui"; as três conferências de antes do commit; o commit e o push,
        **sem PR**; e a entrega na ponte, onde ele para.

      **RP-12:** não se aplica: nenhum teste nasce aqui. Verificar: `git diff de029fa --stat -- .github package.json package-lock.json tests/e2e/retrato-da-r1` sem
      saída; em `supabase/migrations`, só a `0025`; `git status --porcelain` vazio; `HEAD` igual ao `git ls-remote origin` da branch.

## Workflow follow-up

**No fim do grupo, na `edital-como-arquivo`, que copia isto para o próprio `tasks.md`:** o aval do Gabriel às telas e aos textos do D9; a `0024` e a `0025` em produção,
por ele, na ordem do D6, antes do merge; e o tempo de cada parte dos testes do painel no CI, ao lado do D11. A 1.1 escreve o mesmo no PLANO.
