# Tarefas · estado-das-inscricoes

14 tarefas, com as respostas do Portão 1: Q1 (b) e Q2 a Q6 (a). Comandos em sintaxe de bash. Depois de **cada** passagem de subagente, o líder técnico faz as leituras do `CLAUDE.md`, as
do lado do GitHub e a conferência do ambiente.

**Em todas as tarefas:** nenhuma escrita, conta ou dado pessoal em produção, nem painel externo, por agente; contas e exemplos fictícios, só no projeto de teste e no
banco local; nenhum valor de chave, sal, sessão ou senha em arquivo, print, saída ou conversa; nenhuma cópia de `src/` ou de `tests/` dentro do projeto. Todo teste novo é
visto falhando antes (RP-12) e diz quanto mediu. O que pode mudar em teste existente está no design, D10; fora dele, para e vai ao gestor. No máximo 2 rodadas por agente; a
3ª vai ao gestor antes de rodar. Cada tarefa roda só os testes do que tocou; a suíte inteira roda no CI do PR do grupo.

## 1. Primeiro

- [x] 1.1 **Líder técnico:** os registros e os textos que sobraram, só texto (D8).
      - No `relatorio.md`, a aprovação do Portão 1 e cada Qn, literais e com a data.
      - README: no modo `--arquivo`, 0 links pedidos é aceito, até em arquivo que pede links, como o `recuperar.painel.ts`. `EQUIPE-DE-AGENTES.md`, linha 42: "com um `--arquivo` por arquivo".
      - `SEGURANCA.md` §5, inventário: `tests/painel/apoio-do-edital.ts:144` e `tests/painel/evento-fixo.ts:36`.
      - PLANO: a `0027` e os avais desta change nas obrigações do grupo, e as perguntas frequentes pelo nome, na R5, dentro da edição das demais seções.

      **RP-12:** não se aplica, porque é texto. Verificar: `npm run formatar:check` com código 0; `git diff --stat` só com `.md`; `git grep -n "SUITE_DO_PAINEL_PASTA" -- docs` acha a linha nova.
- [x] 1.2 **`dev-dados`, com o caso de navegador pelo `qa-acessibilidade`:** o segundo aviso em notícias e eventos (D8), e o cabeçalho de `scripts/testar-painel/partes.mjs`.
      **RP-12:** visto vermelho, antes do conserto, o caso que restaura pela lista duas vezes seguidas sem dar certo e espera o segundo aviso. Verificar: `npm test` e esse
      arquivo do painel com código 0; em `partes.mjs`, só comentário no diff.
- [x] 1.3 **`qa-acessibilidade`:** a base dos números e das imagens, no `decd8e7`. **RP-12:** vista vermelha a comparação de imagens, com um pixel plantado. Verificar: cada
      comando da 6.1 com o código e o contador; e, fora do repositório, os prints de `/`, `/processo-seletivo`, com o painel ligado e desligado, e da tela do painel, em 390, 1024 e 1280.

## 2. Banco e servidor

- [x] 2.1 **`dev-dados`:** a `0027`, a lista nominal, a contagem, os tipos, as barreiras do D10 e o `voltar-a-0027.sql` (D1), só no banco local. **RP-12:** vistos vermelhos:
      cada restrição retirada; quem visita lendo um campo do rascunho; a conta sem papel gravando; a ordem trocada em cada par de datas. Verificar:
      `npm run test:banco:local` com código 0; o verificador sem sobra nem falta, com o número de fatos; os tipos iguais aos gerados; a volta ensaiada, e a `0027` aplicada de novo.
- [x] 2.2 **`dev-dados`:** as regras puras: a hora de Brasília, o estado, a data de cada etapa, a conferência dos campos e a do link (D2, D5, D6). **RP-12:** vistos vermelhos: o fim que não vale o
      minuto inteiro; o dia contado em UTC; a meia-noite como 24; a virada do ano sem o ano; o período de um dia escrito duas vezes; cada forma de link retirada da recusa. Verificar: `npm test` com código 0, com o contador de casos: 23h59,
      00h00, 21h00 de Brasília, 31/12, 29/02 em ano bissexto e fora dele, 31/04, início igual ao fim; e os links aceitos e recusados, com o de editar à parte.
- [x] 2.3 **`dev-dados`:** a leitura pública (D3). **RP-12:** vistos vermelhos: a pergunta ao banco com o painel desligado; o estado guardado no lugar da linha; o link fora
      do estado aberto; o banco fora mostrado como fechado. Verificar: `npm test` com código 0; com **a mesma** resposta guardada, aberto um minuto antes do fim e encerrado
      um minuto depois, também com ela vencida e com o banco fora.
- [x] 2.4 **`dev-dados`:** as três ações (D4). **RP-12:** vistos vermelhos, em cada ação: sem a guarda; sem a origem; a versão antiga aceita; o passo que não vale; o aviso ao
      site esquecido; e o resultado passado publicado. Verificar: `npm test` e `npm run test:banco:local` com código 0; cada linha da tabela do D4 conferida na linha do
      banco; a regra do link do código igual à do banco, com o número de endereços comparados.

## 3. Telas

- [x] 3.1 **`dev-frontend`:** a inicial e `/processo-seletivo` (D6, D9). **RP-12:** vistos vermelhos: "para consulta" com as inscrições abertas; o aviso de fechadas ao lado do
      botão; o estado sem tratamento em cada faixa; a hora diferente de 23h59 que não aparece; "Etapas" com datas à vista, e "Cronograma" sem elas; a inicial com selo e com o banco fora. Verificar: `npm run verificar`, `npm test` e `npm run build` com código 0; com o
      painel desligado e com nada publicado, 0 pixels diferentes da 1.3; o retrato da R1 sem mudança.
- [x] 3.2 **`dev-frontend`:** a seção do painel, as duas confirmações e a frase da confirmação do edital (D7, D9). **RP-12:** vistos vermelhos: a página sem a guarda; a
      confirmação com o efeito errado em cada estado; a que não avisa da falta de edital; o formulário que não diz se mostra o rascunho, o que está no site ou nada; o passo que não vale com o botão. Verificar: `npm run verificar`, `npm test` e
      `npm run build` com código 0; os textos iguais aos do D9; nenhum componente acima de 150 linhas; nenhuma feature importando de outra.

## 4. Provas

- [x] 4.1 **`qa-acessibilidade`:** o caminho inteiro, no arquivo do D11.
      - Salvar, revisar, testar o link sem sair para a rede, cancelar, publicar marcado, abrir, prorrogar, encerrar antes e tirar do ar, com uma visita à inicial e à página a cada passo.
      - A página que fecha sozinha: a mesma resposta guardada, e a data do servidor de teste passada do prazo.
      - Duas pessoas; banco fora; gravação sem resposta; pedidos diretos sem sessão, sem papel, sem `Origin`, de outra origem, malformados e a uma tela que não conhece a ação.

      **RP-12:** vistos vermelhos: o aviso ao site retirado; o estado calculado uma vez só; a ação aceita na tela errada. Verificar: os arquivos novos e tocados com código 0;
      o tempo deles e a conta nova das duas partes, ao lado da conta da proposta, para a entrega; **a `juntos` acima de 8 min no CI calculado para e vai ao gestor, e a `em-serie` não para** (Q6); a tabela de cada valor esperado mudado.
- [x] 4.2 **`qa-acessibilidade`, depois `guardiao-visual`:** as medidas, a fidelidade e os prints, só nas telas e nos estados novos. **RP-12:** vista vermelha a medida de
      rolagem, com um defeito plantado. Verificar: axe 0, rolagem 0, alvos e focos nas nove janelas, com o contador; o contraste do selo, dos botões e das etapas com data, com as
      duas cores e a superfície; os prints em `pt-BR` ao lado do protótipo, em 390 e 1280; e as folhas na ponte **antes** da 5.2. Diferença fora do D6 e do D7 vira Qn.

## 5. Documentos e revisão

- [x] 5.1 **Líder técnico:** os documentos.
      - **`SEGURANCA.md`:** a §3 com o D12 e cada limite do design, e sem a linha que diz que a página continua fechada; os fatos da lista; a versão nova.
      - **`REFERENCIA-VISUAL.md`** §7: as diferenças do D6, "à espera do Gabriel"; e a linha de "Cronograma" virar "Etapas" passa a valer só sem datas à vista.
      - **README:** abrir, prorrogar, encerrar antes e tirar do ar; fechar também o formulário no Google; o que fazer se a tela não receber a confirmação; e sem o aviso de que "Inscrições fechadas" continua.

      **RP-12:** não se aplica, porque é texto. Verificar: `npm run formatar:check` e `npm test` com código 0; cada limite do design achado no `SEGURANCA.md`;
      `git grep -n "15 tabelas" -- scripts docs README.md` sem saída que fale de hoje.
- [x] 5.2 **`revisor`, depois `guardiao-appsec`**, com o checklist inteiro; depois de correção, os dois de novo. **RP-12:** o `revisor` confere que cada tarefa registrou os
      vermelhos. Verificar: o veredito de cada um, com a contagem por severidade; nenhum BLOQUEADO aberto; cada item do checklist dito um a um.

## 6. Fechamento da change

- [x] 6.1 **Líder técnico:** a conferência final e o Portão 2 local.
      - A `0027` no projeto de teste, por `npm run banco:migrar -- --projeto teste`, só depois da 5.2 e com tudo verde no banco local. Depois disso, ela não se edita.
      - Um comando de cada vez, com código 0 e o contador ao lado do da 1.3: `npm audit`, `npm run verificar`, `npm test`, `npm run build`, `npm run test:banco:local`,
        `npm run banco:rls` e `npx --no-install openspec validate --all --strict`; e os testes de navegador só dos arquivos novos ou tocados.
      - O archive, com esta caixa marcada; as três conferências de antes do commit; o commit e o push, **sem PR**; e a entrega na ponte, onde ele para.

      **RP-12:** não se aplica: nenhum teste nasce aqui. Verificar: `git diff decd8e7 --stat -- .github package.json package-lock.json next.config.ts tests/e2e/retrato-da-r1`
      sem saída; em `supabase/migrations`, só a `0027`; `git status --porcelain` vazio; `HEAD` igual ao `git ls-remote origin` da branch.

## Workflow follow-up

Esta change não fecha o grupo. As obrigações do fim do quarto grupo estão no `docs/PLANO-DE-DESENVOLVIMENTO.md`, e quem as copia é a `aviso-semanal-de-dependencias`, que
fecha. Esta acrescenta a `0027`, depois da `0026`, e o que vai ao Gabriel: os textos do D9, e a linha "Divulgação do edital" do §5.6, que não
aparece (Q1), o cronograma tirado do ar, que não fica guardado (Q11), e o sim à mudança do teste `regra-a-r1-identica` (Q7).
