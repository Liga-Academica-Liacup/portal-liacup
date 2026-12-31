# Tarefas · painel-de-noticias

15 tarefas, mais o aval do Gabriel (7.1), com as opções recomendadas das Qn. Comandos em sintaxe de bash. Depois de **cada** passagem de subagente, o líder técnico faz as leituras do
`CLAUDE.md`, as do lado do GitHub e a conferência do ambiente.

**Em todas as tarefas:** nada muda para quem visita; nenhuma escrita, conta ou dado pessoal em produção, nem painel externo, por agente; nenhum
valor de chave, sal, sessão, link de troca ou senha, nem a credencial do protótipo, em arquivo, print, saída ou conversa; nada plantado entra em commit.
Todo teste novo é visto falhando antes (RP-12) e diz quanto mediu. O que pode mudar em teste existente está no design, D9. No máximo 2 rodadas por
agente; a 3ª vai ao gestor antes de rodar. **Se faltar uma permissão no banco, para e vai ao gestor:** esta change não tem migração.

## 1. Primeiro

- [x] 1.1 **`dev-dados`:** as portas do banco de teste em 24320, 24321, 24322 e 24324, nos arquivos que as citam, e a barreira (D1). **RP-12:** a
      barreira vista vermelha com cada uma das portas antigas. Verificar: `npm test`, `npm run test:banco:local` e `npm run test:painel:local` com
      código 0; a barreira diz quantas portas leu; `git grep -n -E "5432[0-9]" -- supabase tests scripts README.md .github` só com os casos plantados.
- [x] 1.2 **Líder técnico:** os registros.
      - No `relatorio.md` desta change: a aprovação do Portão 1 e a decisão de cada Qn, literais e com a data.
      - No `relatorio.md` arquivado da `enderecos-do-painel`: a tarefa 7.2, com o merge, o CI da `main` e a causa do vermelho, as medidas do sha final e
        o fechamento do segundo grupo; e, no `tasks.md` dela, as caixas da 7.1 e da 7.2, com o que ficou "não feito, à espera do domínio".
      - No PLANO: as três changes do grupo e a que o fecha; na `aceite-da-r3`, o CNAME `painel` no Registro.br antes de ligar o painel e a
        conferência por fora depois dele; e as portas, a Q2 (a), como cumpridas nesta change.

      Verificar: `npm run formatar:check` e a conferência do ambiente com código 0; nenhum sha, contador ou literal sem a origem dita.

## 2. Servidor

- [x] 2.1 **`qa-acessibilidade`:** a base dos números, com a 1.1 feita: `npm test`, `npx playwright test`, `npm run test:painel:local`,
      `npm run test:banco:local` e `npx --no-install openspec validate --all --strict`. Referência do segundo grupo: 4536; 968 e 28 pulados; 114; 684.
      Verificar: uma linha por comando, com o código e os contadores, e cada diferença da referência explicada; a lista de nomes dos casos guardada
      fora do repositório.
- [x] 2.2 **`dev-dados`:** criar pelo contrato, todos os campos recusados de uma vez, a regra do formulário e o dia de Brasília (D3); as duas ações, com a
      guarda na primeira linha. **RP-12:** vistos vermelhos: `publicado`, `arquivado`, autoria e identificador aceitos do pedido; campo obrigatório
      faltando; cada limite, um a mais; `http`; 30 de fevereiro; a data em UTC às 22h00 de Brasília; a mensagem do banco na resposta ou no registro;
      duas edições com a mesma versão. Verificar: `npm test` e `npm run test:banco:local` com código 0; no banco local, a diretoria cria e altera, a
      conta sem papel e a sem sessão são recusadas; `git grep -n -i "validacao/exemplo" -- src` sem saída.
- [x] 2.3 **`dev-dados`:** a leitura do painel, a lista e uma notícia (D4). **RP-12:** vistos vermelhos: o rascunho passando pela resposta guardada; a
      leitura com a chave secreta; a falha dita como lista vazia; a contagem igual ao que aparece, com 101 no banco; o identificador malformado indo ao
      banco. Verificar: `npm test` e `npm run test:banco:local` com código 0; as três situações lidas com a conta da diretoria, e nenhum rascunho
      com a conta sem papel nem sem sessão.
- [x] 2.4 **`dev-dados`:** a recusa sem `Origin` nas ações que gravam (D5). **RP-12:** vista vermelha com a conferência retirada de cada ação, e com ela
      depois da escrita. Verificar: `npm test` com código 0; a barreira da AS-11 verde, com 7 exceções; entrar, sair e a recuperação sem mudança no
      `git diff`.

## 3. Telas

- [x] 3.1 **`dev-dados`:** os endereços das notícias no lugar único, para os dois lados (D6). **RP-12:** vistos vermelhos: `/painel` no endereço do
      painel; sem ele na prévia; o identificador de fora entrando no endereço sem conferência. Verificar: `npm test` com código 0;
      `git diff 7626cee --stat -- src/proxy.ts` sem saída. **Depois, a Q12 (a) (gestor, 29/12/2026) autorizou uma mudança ali:** `/painel` e o que está
      abaixo passam sempre pelo interruptor, também com extensão de imagem ou de fonte.
- [x] 3.2 **`dev-frontend`:** a moldura, o menu e o início dentro dela (D2). **RP-12:** vistos vermelhos: a conta mostrada antes da guarda; o item
      atual sem marca; o menu sem abrir sem JavaScript; dois `<main>`; item de tela que não existe. Verificar: `npm test`, `npm run verificar` e
      `npm run build` com código 0; nenhum token existente mudado no `git diff` do `tokens.css`; nenhum componente com mais de 150 linhas.
- [x] 3.3 **`dev-frontend`:** a lista, com os estados cheia, vazia, mais de 100 e indisponível, e o aviso de depois de salvar (D6, D7). **RP-12:**
      vistos vermelhos: o ícone sem nome, sem dica ou com o mesmo nome em duas notícias; situação só por cor; a falha com o texto do vazio; o aviso que volta ao recarregar; texto vindo do endereço.
      Verificar: `npm test`, `npm run verificar` e `npm run build` com código 0.
- [x] 3.4 **`dev-frontend`:** o formulário novo e a edição, com erro, conflito, banco fora, publicada e arquivada (D7, D8). **RP-12:** vistos vermelhos:
      o digitado que some no erro e no conflito; o foco fora do primeiro campo errado; a fonte sem o aviso ligado ao campo; "Salvar" na arquivada.
      Verificar: `npm test`, `npm run verificar` e `npm run build` com código 0; todos os textos num arquivo só, iguais aos do D8.

## 4. Provas

- [x] 4.1 **`qa-acessibilidade`:** o caminho inteiro, no Chromium e no WebKit (D6, D7, D9).
      - Entrar, criar, ver na lista, editar e sair, com e sem JavaScript, no endereço do painel e na prévia. Depois de salvar, a página é a lista do
        painel, **num servidor com a R2 ligada**. A lista também com ela desligada.
      - Duas pessoas na mesma notícia. O rascunho ausente de `/noticias` e de `/` do site.
      - Pedidos diretos: sem sessão, sem `Origin`, de outra origem, pelo endereço do site, com `publicado`, acima de cada limite e acima de 1 MB.
      - "Sair" em cada tela, e enviado a uma que não o conhece. O serviço de contas e o banco fora ao salvar.

      **RP-12:** vistos vermelhos: com a marca do pedido interno retirada; com a conferência de `Origin` retirada; com a versão ignorada; e com
      `/noticias` do site respondendo no endereço do painel. Verificar: `npm run test:painel:local` e `npx playwright test` com código 0 e nenhum caso a
      menos que na 2.1; a tabela de cada valor esperado mudado (teste, de, para, spec); `git diff 7626cee --stat -- tests/e2e/retrato-da-r1` sem saída.
- [x] 4.2 **`qa-acessibilidade`, depois `guardiao-visual`:** as medidas e a fidelidade. Verificar:
      - axe 0, rolagem 0, alvos e focos em cada tela e estado da spec, nas nove janelas, com o contador; o contraste do ícone de editar e do item atual
        com as duas cores e a superfície;
      - os prints lado a lado com `prints/prototipo/`, em 390 e 1280: lista, formulário, formulário com erro e menu; e o início, o conflito e a arquivada, que
        o protótipo não tem. Cada diferença é uma da Q7, uma adaptação aprovada ou uma melhoria a aprovar, e nenhuma fica sem explicação;
      - as páginas públicas e as três telas da entrada com 0 pixels diferentes.

## 5. Documentos e revisão

- [x] 5.1 **Líder técnico:** os documentos.
      - **`PADROES-DE-CODIGO.md`** §§1 e 4: a conferência sem o Zod (Q4), a pasta `validacao/` fora da árvore e a data.
      - **`DADOS-PESSOAIS.md`:** na §1.2, o aviso que o campo mostra e que a troca leva até 5 minutos no site, e não "na hora"; e a autoria (Q8).
      - **`SEGURANCA.md`** §3: as ações que gravam, a recusa sem `Origin`, "Sair" medido na 4.1 e os limites do design; e a versão nova.
      - **`REFERENCIA-VISUAL.md`** §7: as telas, as diferenças da Q7 e a aprovação literal.
      - Os README de `src/app/(painel)`, de `src/lib/supabase` e de `supabase/`, e o principal, onde citam a pasta, os endereços ou as portas.

      Verificar: `npm run formatar:check` e `npm test` com código 0; `git grep -n -i "zod" -- docs/PADROES-DE-CODIGO.md src` só onde se diz a decisão.
- [x] 5.2 **`revisor`, depois `guardiao-appsec`**, com o checklist inteiro; depois de correção, os dois de novo. Verificar: o veredito de cada um, com
      a contagem por severidade; nenhum BLOQUEADO aberto; AS-02, AS-03, AS-05, AS-06, AS-10, AS-11 e AS-16 ditos um a um.

## 6. Fechamento da change

- [x] 6.1 **Líder técnico:** a conferência final e o Portão 2 local.
      - De um `npm ci` limpo, um comando de cada vez, com código 0 e o contador ao lado do da base: `npm audit`, `npm run verificar`, `npm test`,
        `npm run build`, `npx playwright test`, `npm run test:painel:local`, `npm run test:painel`, `npm run test:banco:local`, `npm run test:banco`,
        `npm run banco:rls`, `R2_PUBLICADA=true npm run test:desempenho`, `npm run prints:site` com e sem a R2 e
        `npx --no-install openspec validate --all --strict`; as contas do projeto de teste iguais antes e depois.
      - O archive, com esta caixa marcada; as três conferências de antes do commit; o commit e o push, **sem PR**; e a entrega na ponte, onde ele para.

      Verificar: `git diff 7626cee --stat -- .github package.json package-lock.json supabase/migrations` sem saída; `git status --porcelain` vazio;
      `HEAD` igual ao `git ls-remote origin` da branch.

## Workflow follow-up

**Na `publicar-noticias`, a segunda do grupo:** publicar, tirar do ar, arquivar e restaurar com confirmação; busca e filtro por situação; e os 5 minutos
do site, resolvidos ou avisados.

**Na terceira, que fecha o grupo com o PR único:** a migração em produção, passo do Gabriel, antes do merge; e o CI verde com as portas novas.

**Na `aceite-da-r3`:** criar e editar em produção, com o painel ligado. É a primeira vez que a Vercel mostra `/noticias` no endereço do painel.

## 7. Com o Gabriel, no fim do grupo

- [ ] 7.1 **Gabriel, pelo gestor:** o aval das telas (Q9), pedido em 29/12/2026. Só se marca com a resposta literal dele no `relatorio.md`, no `SEGURANCA.md`
      §7 e no `REFERENCIA-VISUAL.md` §7. O archive se faz com ela aberta (gestor, 29/12/2026 23:22), ela está nas obrigações do grupo no PLANO, e nada vai à
      `main` sem ela.
