# Tarefas · inicio-com-agenda-e-noticias

16 tarefas. Supõem a opção recomendada da Q1 à Q3. Comandos em sintaxe de bash. Depois de **cada** passagem de subagente, o
líder técnico faz as leituras do `CLAUDE.md`, as do lado do GitHub e a conferência do ambiente.

**Em todas as tarefas:** a R1 idêntica com a R2 desligada; nenhuma escrita em produção, nenhuma conta, nenhum dado pessoal,
nenhum evento ou notícia real; nada plantado entra em commit; nenhum valor de chave ou token em arquivo versionado. No máximo
2 rodadas por agente; a 3ª vai ao gestor antes de rodar.

## 1. Registro e o "antes"

- [x] 1.1 **Líder técnico:** no `relatorio.md`, as decisões deste Portão 1, literais (o registro da `pagina-eventos` e a
      medição da espera já estão lá); e, antes da primeira linha de código, a captura da raiz com a R2 desligada, em 390 e
      1280 px, nos dois modos do `SITE_PUBLICADO`, com movimento reduzido, fora do repositório. Verificar: `grep -c -F` de
      `3911f55`, `efe0db6` e `50968165412` no relatório dá pelo menos 1 cada; `git diff main --stat -- src` sem saída na
      hora da captura; o sha256 dos 4 arquivos no relatório; `npm run formatar:check` com código 0.

## 2. Código

- [x] 2.1 **`dev-dados`:** a leitura pública sem novas tentativas e com a espera máxima opcional (D2), repassada pelas duas
      funções de listar; o comentário de `eventos/dados.ts:6-7`. **RP-12:** vistos vermelhos contra o código de hoje: uma
      tentativa só no 503 e na falha de rede; "indisponível" em 1,5 s sem cancelar o pedido; o cancelamento aos 5 s; o fim em
      segundo plano sem erro solto. Verificar: `npm test` e `npm run verificar` com código 0; sem espera pedida, o tempo
      limite continua em 5 s, por teste.
- [x] 2.2 **`dev-frontend`:** o bloco da agenda (D3) e os estados dele (D5): a linha do evento, a variante nova do botão e os
      tokens. **RP-12:** os testes vistos vermelhos com os componentes ausentes, inclusive 00h00, sem local, outro ano, com e
      sem inscrição. Verificar: `npm test` e `npm run verificar` com código 0; nenhum componente com mais de 150 linhas
      (`wc -l`); `git diff main -- src/estilos/tokens.css` sem valor existente mudado; os contrastes no relatório.
- [x] 2.3 **`dev-frontend`:** o bloco das notícias (D4) e os estados dele, o nível do título no cartão, e a retirada do D6.
      **RP-12:** o teste do nível 3 visto vermelho. Verificar: `npm test` e `npm run verificar` com código 0;
      `git grep -n -E 'CarregandoNoticias|CartaoFantasmaDaNoticia' -- src tests` sem saída; os testes que já existiam do
      cartão de notícia passam sem mudança.
- [x] 2.4 **`dev-frontend`:** a inicial compõe os dois blocos (D1): a pergunta à lista antes da leitura, as duas leituras em
      paralelo, limite 3 e a espera de 1,5 s. **RP-12:** vistos vermelhos: com a R2 desligada, a leitura não é chamada; com
      uma leitura fora, o outro bloco aparece. Verificar: `npm test` e `npm run verificar` com código 0;
      `git grep -n -E '<Suspense|loading.tsx' -- src/app src/features` só com comentário.
- [x] 2.5 **`dev-frontend`:** em `/eventos`, as abas dividindo a largura até 480 px e o ícone no cartão com inscrição (D7).
      **RP-12:** o teste do ícone visto vermelho. Verificar: `npm test` e `npm run verificar` com código 0; o nome acessível
      do link não muda, por teste.

## 3. Testes de ponta a ponta e prints

- [x] 3.1 **`qa-acessibilidade`:** os modos novos do banco falso e a contagem de pedidos terminados e cancelados (D8), sem
      mudar o modo `normal`; as contagens das specs que já existem conferidas. Verificar: `npx playwright test` com código 0;
      nenhuma conferência existente afrouxada (`git diff main -- tests/e2e`, lido pelo `revisor`).
- [x] 3.2 **`qa-acessibilidade`:** a inicial com a R2 ligada nas 7 larguras: ordem dos blocos, títulos, textos comparados com
      o §2.0, links, linha com e sem inscrição no mouse, no foco e no toque, axe, rolagem, alvos e pedidos externos; e, em
      `/eventos`, as abas e o ícone. **RP-12:** visto vermelho com os blocos ausentes e, nas abas, sem a regra dos 480 px, só
      na máquina. Verificar: `npx playwright test` com código 0, com axe 0, 0 larguras com rolagem e 0 alvos abaixo de 44 px;
      até 480 px, a diferença de largura entre as abas é de no máximo 1 px.
- [x] 3.3 **`qa-acessibilidade`:** em série, a inicial com 0, 1, 2 e mais de 3 eventos, com 0, 1 e 3 notícias (2 são as do modo
      `normal`), com os dois blocos vazios, indisponível, banco em 1 s,
      em 3 s e mudo, com e sem JavaScript. **RP-12:** visto vermelho com o limite 3 trocado, com a espera de volta aos 5 s e
      com o texto do banco plantado, só na máquina. Verificar: `npx playwright test` com código 0, com
      `larguras verificadas: 7 de 7` em cada estado; a saída imprime o tempo de cada caso, menor que 2,5 s com o banco em 503, em 3 s ou mudo; em
      3 s, os dois pedidos chegam ao fim, com 0 cancelados.
- [x] 3.4 **`qa-acessibilidade`:** a regra A na inicial, nos dois modos do `SITE_PUBLICADO`: o retrato sem regravação, a
      comparação de pixel com a captura da 1.1 e as consultas. **RP-12:** visto vermelho sem a pergunta à lista, só na
      máquina, nomeando `/`. Verificar: `npx playwright test` com código 0, com `páginas verificadas: 6 de 6` e 0 consultas;
      `git diff main --stat -- tests/e2e/retrato-da-r1` sem saída; 0 pixels diferentes nos 4 pares, com o total comparado no
      relatório.
- [x] 3.5 **`guardiao-visual`:** a inicial com a R2 ligada ao lado do print do protótipo, em 390 e 1280 px; os prints dos
      blocos com 0, 1, 2, 3 e mais de 3 eventos, com 0, 1, 2 e 3 notícias, com os dois vazios e indisponível; as abas em 390 px e o cartão com o ícone.
      Verificar: os arquivos em `openspec/changes/inicio-com-agenda-e-noticias/prints/`; cada diferença classificada no
      relatório, incluindo a etiqueta, a imagem das notícias, o botão e o conteúdo educativo.

- [x] 3.6 **`dev-frontend`, `qa-acessibilidade` e `guardiao-visual`:** sem evento futuro, os últimos eventos (decisão do Gabriel
      de 22/12/2026 12:08; D3b). **RP-12:** visto vermelho contra o código anterior. Verificar: unidade e e2e com 0, 1, 2 e
      mais de 3 anteriores, com um futuro (0 consultas de anteriores) e com o banco lento na segunda leitura, resposta em
      menos de 2,5 s; prints com 1, 2 e 3 anteriores, sem nenhum evento e com os dois blocos vazios; regra A igual.

- [x] 3.7 **`dev-frontend`, `qa-acessibilidade` e `guardiao-visual`:** os pedidos do Gabriel de 22/12/2026 12:57 (D5b): a frase
      na largura dos cartões, a etiqueta na largura do texto, os estados em painel e nenhum link para página vazia. **RP-12:**
      visto vermelho antes. Verificar: unidade e e2e dos estados nas 7 larguras; contraste de cada par novo; prints de antes e
      depois em 390 e 1280 px; regra A igual.

## 4. Documentos, conferência e prévia

- [x] 4.1 **Líder técnico:** `SEGURANCA.md`, com versão nova, README, PLANO e os comentários do D10; o Lighthouse medindo `/`
      com a R2 ligada (D9). Verificar: `git diff main -- .github/workflows/ci.yml` só com linha de comentário;
      `grep -c -F 'sobe dois servidores' README.md` dá 0; a resposta de `/noticias.html` com a R2 ligada, pedida por
      `curl -sI`, literal no relatório e igual à do README; as linhas do inventário da §5 conferidas com `grep -n`; o total da
      §7 igual ao anterior mais os prints da change; `npm run formatar:check` com código 0.
- [x] 4.2 **Líder técnico, depois `revisor` e `guardiao-appsec`**, nessa ordem; o guardião com o checklist inteiro; depois de
      correção, os dois de novo, só sobre o diff da rodada. Verificar: `npm run verificar`, `npm test`,
      `npx playwright test`, `npm run test:banco`, `npm run test:banco:local`, `npm run banco:rls` e
      `npx --no-install openspec validate --all --strict` com código 0 e os contadores;
      `R2_PUBLICADA=true npm run test:desempenho` com `/` ≥ 90 em desempenho e 100 em acessibilidade e em SEO com a R2
      ligada, e, desligada, comparada com a nota da `main`; a medição da espera repetida com o `leitura.ts` da change, com a
      2ª visita disponível depois de um banco em 3 s; o veredito de cada agente; nenhum BLOQUEADO aberto.
- [ ] 4.3 **Líder técnico:** o PR aberto antes do archive; na prévia da branch, com a R2 ligada, o P23 em `/`, `/eventos` e
      `/noticias`, o cabeçalho de não indexar, a inicial sem JavaScript e o tempo da primeira e da segunda visita. Verificar:
      o CI do PR verde, com o tempo do job `Verificacoes` comparado com o da `main`; o P23 registrado e commitado; o que a
      prévia não prova (D2) dito no relatório.

## Workflow follow-up

- `npx --no-install openspec archive inicio-com-agenda-e-noticias` na branch do PR; `openspec validate --all --strict` com
  código 0; as três conferências de antes do commit; commit; push; CI do PR verde no topo novo.
- Portão 2; para. Com a aprovação e o aval do Gabriel aos prints, o merge preso ao sha aprovado, a releitura do PR e o CI da
  `main` nos 4 jobs. Sem contagem do banco: a change não cria conta nem grava dado pessoal em produção.
- Na próxima atualização da homologação pedida pelo gestor: a inicial dela continua sem os dois blocos.
