# Tarefas · publicar-noticias

15 tarefas, mais o aval do Gabriel (7.1), com as opções recomendadas das Qn. Comandos em sintaxe de bash. Depois de **cada** passagem de subagente, o
líder técnico faz as leituras do `CLAUDE.md`, as do lado do GitHub e a conferência do ambiente.

**Em todas as tarefas:** nada muda para quem visita; nenhuma escrita, conta ou dado pessoal em produção, nem painel externo, por agente; nenhum valor
de chave, sal, sessão, link de troca ou senha em arquivo, print, saída ou conversa; nada plantado entra em commit. Todo teste novo é visto falhando
antes (RP-12) e diz quanto mediu. O que pode mudar em teste existente está no design, D11. No máximo 2 rodadas por agente; a 3ª vai ao gestor antes de
rodar. **Se faltar uma permissão no banco, para e vai ao gestor.** `npm run test:painel` e `npm run test:banco`, que trocam senhas no projeto de teste,
**não rodam** nesta change: usam-se os dois com `:local`.

## 1. Primeiro

- [x] 1.1 **Líder técnico:** os registros e a §3.
      - No `relatorio.md` arquivado da `painel-de-noticias`: a aprovação do Portão 2 local, literal, e a resposta do Gabriel à Q9, quando vier.
      - No `relatorio.md` desta: a aprovação do Portão 1 e a decisão de cada Qn, literais e com a data.
      - **Na §3 do `SEGURANCA.md`:** "Sair" sem `Origin` na prévia; as quatro ações sem essa conferência, pelo nome; e a trava dos e-mails, que cobre
        só o pedido do link (D10).

      **RP-12:** não se aplica, porque é texto. Verificar: `npm run formatar:check` e a conferência do ambiente com código 0;
      `git grep -n "continua sendo só" -- docs/SEGURANCA.md` sem saída.
- [x] 1.2 **`dev-dados`:** o link sem domínio recusado ao gravar e na leitura pública, com o erro certo no campo (D10). **RP-12:** vistos vermelhos,
      nos dois lugares: `https://`, `https:///caminho`, `https://?a=b`, `https://semponto` e `https:// exemplo.org`; e a frase do tamanho no lugar da
      do endereço. Verificar: `npm test` com código 0; endereços comuns, com caminho, porta e acento, continuam aceitos.
- [x] 1.3 **`qa-acessibilidade`:** a base dos números e a herança dos testes (D10). Referência: `npm test`, 4802; `npx playwright test`, 969 e 28
      pulados; `npm run test:painel:local`, 161; `npm run test:banco:local`, 700; OpenSpec, 21 de 21. **RP-12:** vistos vermelhos: a edição terminada
      como imagem sem o 404 no endereço do painel; e o pedido do link agindo ali. Verificar: uma linha por comando, com o código e os contadores, e
      cada diferença da referência explicada; a lista de nomes dos casos guardada fora do repositório; o cabeçalho do `apoio.ts` corrigido.

## 2. Servidor

- [x] 2.1 **`dev-dados`:** mudar a situação no banco (D1). **A primeira prova é publicar com a conta da diretoria, no banco local:** sem permissão, para.
      **RP-12:** vistos vermelhos: cada ação sem a condição da situação de partida, e sem a versão; restaurar uma linha antiga, arquivada e publicada,
      voltando ao site; o par antigo aceitando `noticias`; salvar uma arquivada. Verificar: `npm test` e `npm run test:banco:local` com código 0; as 12
      combinações de ação e situação, com 5 que valem e 7 que dão `conflito`; conta sem papel e sem sessão não mudam nada.
- [x] 2.2 **`dev-dados`:** as quatro ações, os endereços da confirmação, os avisos da lista, o destino de "Revisar e publicar" e as falhas sem
      confirmação (D2, D4, D6). **RP-12:** vistos vermelhos, em cada ação: sem a guarda na primeira instrução; sem a conferência da origem; destino ou
      aviso vindo do pedido; `publicado` lido do pedido; a mensagem do banco na resposta ou no registro; e, ao editar, o tempo esgotado dito como "não
      foi possível". Verificar: `npm test` com código 0; a barreira da AS-11 verde, com 7 exceções.
- [x] 2.3 **`dev-dados`:** a etiqueta, a expiração e a segunda expiração (D5). **RP-12:** vistos vermelhos: sem a etiqueta; sem a segunda expiração, com
      uma leitura lenta começada antes da gravação; com a segunda antes dos 5 segundos; e a tentativa sem confirmação apagando a resposta guardada com
      o banco fora. Verificar: `npm test` com código 0; num site compilado, com o banco local, a primeira visita depois de publicar e de tirar do ar vê
      a mudança, com o número de repetições; o perfil `max` com o banco fora medido, e a guardada continua. Se não continuar, para e vai ao gestor.
- [x] 2.4 **`dev-dados`:** a busca e o filtro na leitura da lista, com a versão de cada linha (D7). **RP-12:** vistos vermelhos: o texto sem escape; a
      busca só entre as 100; a falha dita como nada encontrado; a situação fora da lista fechada chegando ao banco. Verificar: `npm test` e
      `npm run test:banco:local` com código 0. No banco local: com 101 notícias mais novas, a busca acha a de fora; "noticia" acha "Notícia" e
      "NOTÍCIA", e o contrário; `.*`, `(`, `[`, `\`, `%`, `,` e aspas só acham quem os tem no título; 60 vogais não dão erro; e o texto com a letra e o acento
      separados acha o título gravado das duas formas.

## 3. Telas

- [x] 3.1 **`dev-frontend`:** a lista (D7, D8). **Antes de tudo**, o teste das frases soltas lendo a pasta e os padrões do `EstadoDaLista`. Depois: os
      ícones por situação, a dica embaixo, restaurar na linha, os avisos, a busca, o filtro e os estados. **RP-12:** vistos vermelhos: uma frase solta
      num componente novo; ícone sem nome ou com o mesmo nome em duas notícias; ação que não vale para a situação; dica sobre outro ícone; "Nenhuma
      notícia ainda." numa busca sem resultado; e a busca parada sem JavaScript. Verificar: `npm test`, `npm run verificar` e `npm run build` com
      código 0; nenhum componente acima de 150 linhas.
- [x] 3.2 **`dev-frontend`:** a confirmação, nas três ações (D3). **RP-12:** vistos vermelhos: a tela sem o título da notícia; com um cartão diferente do
      que o site mostra; com o botão fora da situação de partida; com nome desconhecido no endereço; e lida antes da guarda. Verificar: `npm test`,
      `npm run verificar` e `npm run build` com código 0.
- [x] 3.3 **`dev-frontend`:** o formulário: "Revisar e publicar", as frases da Q5, o link em outra aba, a frase da publicada e o título da aba (D4, D6,
      D9, D10). **RP-12:** vistos vermelhos: o segundo botão na publicada; o botão usado que se perde com JavaScript; o Enter indo à publicação; o
      digitado que some sem confirmação; a aba dizendo "Editar Notícias" na arquivada. Verificar: `npm test`, `npm run verificar` e `npm run build` com
      código 0; os textos iguais aos do D9.

## 4. Provas

- [x] 4.1 **`qa-acessibilidade`:** o caminho inteiro, no Chromium e no WebKit (D11).
      - Escrever, revisar, publicar, ver no site com a R2 ligada, tirar do ar, arquivar e restaurar, com e sem JavaScript, no endereço do painel e na
        prévia. Depois de cada passo, o site na visita seguinte, na inicial e em `/noticias`.
      - Duas pessoas na mesma notícia, em cada ação e ao salvar.
      - O banco que grava e não responde, e a segunda tentativa, ao editar e nas quatro ações. O banco fora, também.
      - Pedidos diretos: sem sessão, sem papel, sem `Origin`, de outra origem, com a versão antiga, malformado e fora da situação de partida.
      - Cada ação nova enviada a uma tela que não a conhece: no endereço do painel e na prévia.

      **RP-12:** vistos vermelhos: com a expiração retirada; com a condição da situação retirada; com a conferência de `Origin` retirada; e com a frase
      antiga na segunda tentativa. Verificar: `npm run test:painel:local` e `npx playwright test` com código 0 e nenhum caso a menos que na 1.3; a
      tabela de cada valor esperado mudado (teste, de, para, spec); `git diff 7626cee --stat -- tests/e2e/retrato-da-r1` sem saída.
- [x] 4.2 **`qa-acessibilidade`, depois `guardiao-visual`:** as medidas e a fidelidade. **RP-12:** vista vermelha a conferência nova da dica, com ela
      sobre o vizinho. Verificar:
      - axe 0, rolagem 0, alvos e focos em cada tela e estado da spec, nas nove janelas, com o contador; a dica sem cobrir nada; o contraste de cada
        ícone com as duas cores e a superfície;
      - os prints lado a lado com os do protótipo da `painel-de-noticias`, em 390 e 1280: a lista com a busca e a confirmação; e, sem par no protótipo,
        nada encontrado, o formulário com os dois botões e os ícones de perto;
      - as páginas públicas e as telas da entrada com 0 pixels diferentes.

## 5. Documentos e revisão

- [x] 5.1 **Líder técnico:** os documentos.
      - **`SEGURANCA.md`** §3: as quatro ações, a condição da situação, a expiração e os limites do design; sai o da arquivada; e a versão nova.
      - **`DADOS-PESSOAIS.md`** §1.2 e o README: como tirar um nome do ar e conferir, sem prometer prazo; o texto da busca no registro; e, em
        uma frase simples, que o site mostra só as 50 notícias mais novas.
      - **`PADROES-DE-CODIGO.md`** §§1 e 4 (D10); **`REFERENCIA-VISUAL.md`** §7: as telas e as diferenças, "à espera do Gabriel"; e os README das pastas.
      - **PLANO:** nas obrigações do terceiro grupo, o aval 7.1 e a demora do site medida na prévia, com mais de um servidor; na `painel-de-eventos`, a
        armadilha do restaurar; na `aceite-da-r3`, publicar e tirar do ar em produção, e a R2 ligada antes do painel, ou
        junto, para o "Confira no site" ser verdade (ajuste 1 do gestor).

      **RP-12:** não se aplica, porque é texto. Verificar: `npm run formatar:check` e `npm test` com código 0;
      `git grep -n "espere 5 minutos" -- README.md docs` sem saída.
- [x] 5.2 **`revisor`, depois `guardiao-appsec`**, com o checklist inteiro; depois de correção, os dois de novo. **RP-12:** o `revisor` confere que cada
      tarefa registrou os vermelhos. Verificar: o veredito de cada um, com a contagem por severidade; nenhum BLOQUEADO aberto; AS-02, AS-03, AS-05,
      AS-06, AS-10, AS-11 e AS-16 ditos um a um.

## 6. Fechamento da change

- [x] 6.1 **Líder técnico:** a conferência final e o Portão 2 local.
      - **Antes:** ler no código se `banco:rls`, `test:desempenho` e `prints:site` criam conta ou trocam senha no projeto de teste. O que trocar entra na regra
        do "não rodado". Se o Gabriel já tiver lido o aviso, e ele estiver desligado, os dois comandos suspensos voltam à conferência.
      - De um `npm ci` limpo, um comando de cada vez, com código 0 e o contador ao lado do da base: `npm audit`, `npm run verificar`, `npm test`,
        `npm run build`, `npx playwright test`, `npm run test:painel:local`, `npm run test:banco:local`, `npm run banco:rls`,
        `R2_PUBLICADA=true npm run test:desempenho`, `npm run prints:site` com e sem a R2 e `npx --no-install openspec validate --all --strict`.
      - **`npm run test:painel` e `npm run test:banco`: "não rodado"**, com o motivo: o Gabriel ainda não leu, no projeto de teste, se o aviso de senha
        trocada está desligado.
      - O archive, com esta caixa marcada e o Purpose da `painel-de-noticias` com a publicação e a busca; as três conferências de antes do commit; o
        commit e o push, **sem PR**; e a entrega na ponte, onde ele para.

      **RP-12:** não se aplica: nenhum teste nasce aqui. Verificar:
      `git diff 7626cee --stat -- .github package.json package-lock.json supabase/migrations` sem saída; `git status --porcelain` vazio; `HEAD` igual ao
      `git ls-remote origin` da branch.

## Workflow follow-up

**Na `imagem-das-noticias`, que fecha o grupo com o PR único:** as obrigações do terceiro grupo no PLANO, com o aval 7.1 e a demora do site na prévia.

## 7. Com o Gabriel, no fim do grupo

- [ ] 7.1 **Gabriel, pelo gestor:** o aval dos textos novos, dos quatro ícones e das telas, com os prints lado a lado, inclusive a confirmação. Só se
      marca com a resposta literal dele no `relatorio.md` e no `REFERENCIA-VISUAL.md` §7. O archive se faz com ela aberta, e nada vai à `main` sem ela.
