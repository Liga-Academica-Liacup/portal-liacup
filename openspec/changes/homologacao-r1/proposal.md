# Proposta · homologacao-r1

## Por quê

O site da R1 está completo na `main` (`fff6b9d`), e a liga vai revisá-lo pelo link compartilhável
da Vercel sobre a prévia da branch `release/1.0.0`, o ambiente de homologação. Antes do lançamento,
falta: o que a `inicio-completo` mandou para cá (o spec da inicial enxuto e as 9 verificações do
RP-12 só declaradas, Q17 (a) e Q18 (a) do Portão 2 dela); conferir o site onde o público chega e o
CI ainda não olha (o navegador do iPhone, 320 px, zoom de 200%, leitor de tela e teclado); registrar
que a homologação responde `noindex`; e corrigir o plano, que ainda diz que a liga vê o site "pelo
link de prévia".

## O que muda

1. **Testes da inicial.** O `tests/e2e/pagina-inicial.spec.ts` (1.802 linhas) fica **pelo menos 150
   linhas menor**, com as mesmas garantias, listadas antes e depois para o `revisor` conferir uma a
   uma. O teste da ordem passa de 49 aberturas da página para 7, uma por largura. As asserções
   `:131` e `:186` ficam como a Q16 (a) decidiu. As 9 verificações declaradas no relatório
   arquivado da `inicio-completo` são vistas vermelhas diante de violação real e de volta ao verde.
2. **O navegador do iPhone no CI (Q1 (c)).** As seis páginas da lista única e a raiz não publicada
   passam a ser medidas também no WebKit, em 390 e 1280 px, com axe e rolagem horizontal.
3. **320 px e zoom de 200% (WCAG 1.4.10 e 1.4.4).** Um teste novo mede, nas seis páginas e na raiz
   não publicada, rolagem horizontal, texto cortado e sobreposição de texto, cada medida com
   contador. O que a medida não alcança vai para o roteiro do item 4.
4. **Um roteiro de conferência manual, de uma tela**, para o Gabriel: leitor de tela no celular
   (VoiceOver ou TalkBack) e no computador (NVDA), pelo menu, pelas perguntas frequentes e pelos
   quadros de contato; teclado nas seis páginas; e o que sobrar do item 3. O resultado devolvido
   entra literal no relatório antes do Portão 2, com o link mascarado, se aparecer. O link é
   segredo: chega ao Gabriel fora do repositório e não se escreve no roteiro.
5. **O P23 na homologação**, nas seis rotas da prévia da `release/1.0.0`, com host e commit
   confirmados pelo Gabriel no painel: 200, sem `Location`, com `X-Robots-Tag: noindex`. Registrado e
   commitado antes do merge.
6. **Documentos.** O `PLANO-DE-DESENVOLVIMENTO.md` §6 troca o "link de prévia" pelo link
   compartilhável sobre a `release/1.0.0`, com o motivo (no plano Hobby, a Standard Protection protege
   tudo menos o domínio de produção, e um domínio de homologação também pediria login; fonte:
   documentação da Vercel, Deployment Protection,
   https://vercel.com/docs/security/deployment-protection, conferida pelo gestor em 10/12/2026: a
   Standard Protection protege todos os domínios, exceto os de produção) e o limite (um
   link por conta, conferido pelo gestor na tabela de preços da Deployment Protection da Vercel em
   10/12/2026; "criar outro revoga o anterior" veio do briefing, sem conferência). Pelas
   decisões do Portão 1: a linha 10 da R1 (Q5), o §10 (Q6), o `README.md` (Q7), o `SEGURANCA.md` §3
   e §5 (Q2) e, pelo download do WebKit autorizado, um parágrafo na §7 com a origem dele.

**Nenhuma tela muda:** os prints da inicial iguais aos arquivados da `respostas-da-liga`, e a raiz não
publicada idêntica ao print arquivado, pixel a pixel. Nenhuma linha de `src/` fora de arquivo de
teste fica alterada.

## Fora de escopo

- Aplicar o que a liga pedir na homologação, as fotos, os cabeçalhos de segurança, o `sitemap.xml`,
  a 404 e o JSON-LD: `lancamento-r1`.
- Qualquer tela nova ou mudança de tela, e qualquer texto do `conteudo-institucional.md`.
- Corrigir o anel de foco das duas faixas (Q12 (c) da `inicio-completo`): `lancamento-r1`.
- Corrigir defeito achado em 320 px, no zoom, no WebKit ou no roteiro (Q3 (a)): vira achado para a
  `lancamento-r1`, salvo o que impede ler ou usar uma página, que para e vai ao Gabriel como Qn.
- Enxugar outros specs. O `contato.spec.ts:776` repete o mesmo laço das 7 larguras em cada projeto:
  apontado, não mexido.
- Firefox (Q1 (c)).
- Mudar o RP-05, as 7 larguras ou qualquer verificação existente do CI. Nada se afrouxa.
- Atualizar a `release/1.0.0` depois do merge: esta change não muda o que nenhuma rota serve.

## Critérios de aceite

1. `npx playwright test` verde nas 7 larguras, nos dois modos do interruptor e nos dois projetos do
   WebKit; axe 0; nenhuma rolagem horizontal.
2. O spec da inicial com no máximo 1.652 linhas, e a soma dele com `leitura-da-inicial.ts` e
   `apoio.ts` com no máximo 2.052 (hoje 1.802 + 338 + 62 = 2.202); a lista de garantias antes e
   depois, conferida uma a uma pelo `revisor`.
3. As 9 verificações vistas falhando e de volta ao verde (RP-12), com as saídas literais.
4. O resultado da Q1 medido e no relatório: o tempo real do CI contra a execução 48686598946.
5. 320 px e zoom de 200% conferidos nas seis páginas e na raiz não publicada, com contadores.
6. O roteiro manual entregue, e o resultado do Gabriel registrado antes do Portão 2.
7. O P23 registrado e commitado antes do merge.
8. Nenhuma tela muda (acima), com a contagem de pixels diferentes no relatório.

## Exceções de escopo dos agentes, aprovadas no Portão 1, 10/12/2026

- **`qa-acessibilidade`**, além de `tests/`: os quatro arquivos de teste de `src/` das verificações
  1 a 4 (só se uma precisar ser reescrita para ficar vermelha); alterações **temporárias** em `src/`
  para as demonstrações, restauradas e conferidas por `sha256sum -c`; e dois arquivos desta change,
  `roteiro-manual.md` e `garantias-da-inicial.md`.
- **`dev-frontend`:** `playwright.config.ts`, `.github/workflows/ci.yml` e
  `scripts/verificar-navegador.mjs`. Nenhum arquivo de `src/`.
- **Líder técnico:** `docs/PLANO-DE-DESENVOLVIMENTO.md`, `docs/SEGURANCA.md` e `README.md`.
- **`guardiao-visual`:** nenhum arquivo no repositório; os prints novos ficam fora dele.

## Questões do Portão 1 (registro)

Decididas pelo Gabriel no Portão 1, 10/12/2026; as opções ficam como registro. O texto literal da
decisão está no `relatorio.md`.

**Q1. Navegadores fora do Chromium (item 2).** Os minutos são estimativas por execução do CI. Medido
hoje (execução 48686598946): job `Verificacoes` 11,1 min, e2e 4,7, instalar o Chromium 0,4. O
repositório é público e, pela documentação do GitHub, não paga minuto (não conferido aqui): o custo
real é a espera do PR.

- (a) Firefox e WebKit no CI · custo: +2,5 a 4 min (WebKit 1 a 2 para instalar, Firefox 0,5 a 1,
  testes cerca de 1); dois motores a mais para manter; `playwright.config.ts`, `ci.yml`,
  `scripts/verificar-navegador.mjs` e README no diff. Protege os três motores.
- (b) Só na máquina, antes do lançamento · custo: 0 min no CI; uma execução com download autorizado
  pelo Gabriel; **nenhuma proteção contra regressão** depois desta change. Configuração e CI não
  mudam, e a spec delta do navegador sai.
- (c) Só WebKit no CI · custo: +1,5 a 2,5 min; os mesmos arquivos de (a); o Firefox fica sem
  proteção.
- **Decidido: (c)**, Gabriel, 10/12/2026, em 390 e 1280 px. O download do WebKit na máquina está
  autorizado, com a origem registrada na §7 do `SEGURANCA.md`.

**Q2. O P23 na homologação (item 5).** A §5 do `SEGURANCA.md` autoriza a forma do `curl` com o
segredo só na "prévia da branch da change", e a regra do `<host>` daria `release-1.0.0`, que ela
mesma recusa (tem `.`). A Vercel tira os pontos: `portal-liacup-git-release-100-liacup1.vercel.app`.

- (a) Emendar a §5: as formas com e sem segredo valem também para a prévia da `release/1.0.0`, com o
  host montado pela transformação da Vercel (minúsculas, `/` por `-`, o que não for `[a-z0-9-]` sai)
  e comparado letra por letra com o painel antes de ler o segredo; a §3 da R1 ganha a linha "desde a
  `homologacao-r1`" (quem tem o link vê o site publicado; a produção segue em construção) · custo: o
  `SEGURANCA.md` no diff, que já vai pelo checklist inteiro.
- (b) P23 só na prévia da branch da change, sem emenda · custo: não cumpre o item 5 nem o critério
  7.
- (c) O Gabriel roda o `curl` no terminal dele e devolve a saída · custo: um passo manual a mais, e o
  mascaramento fica com ele.
- **Decidido: (a)**, Gabriel, 10/12/2026.

**Q3. Defeito achado em 320 px, no zoom, no WebKit ou no roteiro manual.**

- (a) Vira achado com destino `lancamento-r1`, no relatório e, se a medida for automática, no teste
  como exceção nominal (o elemento, a página e a largura, nunca a página inteira) · custo: a liga
  revisa com o defeito conhecido.
- (b) Corrige aqui · custo: a change ganha tela (dev, lado a lado, conferência de tela) e o critério
  8 ganha exceção; pode não caber numa sessão.
- (c) Para e leva ao Gabriel a cada defeito · custo: uma parada por defeito.
- **Decidido: (a), com uma exceção**, Gabriel, 10/12/2026: defeito que impeça ler ou usar uma página
  (texto cortado, conteúdo que não se alcança pelo teclado ou pelo leitor de tela) faz parar e vai
  ao Gabriel como Qn na hora. O resto vira achado para a `lancamento-r1`, com a exceção nominal no
  teste. Texto cortado, por isso, nunca entra na lista de exceção nominal.

**Q4. O `anelNoPixel`** é registro (conta pixels do anel sobre letra, risco aceito na Q12 (c) da
`inicio-completo`), não asserção.

- (a) Sai no enxugamento (cerca de 90 linhas), e a contagem volta na `lancamento-r1`, que corrige o
  anel · custo: até lá, nenhuma contagem automática do anel sobre letra.
- (b) Fica · custo: a meta de 150 linhas passa a sair só do resto.
- **Decidido: (a)**, Gabriel, 10/12/2026.

**Q5. A linha 10 da tabela da R1** diz "num endereço próprio" e "dá o aceite e entrega o conteúdo que
falta", o que o briefing contradiz.

- (a) Atualizar a linha 10 junto com a §6 · custo: uma linha a mais no diff do plano.
- (b) Só a §6 · custo: o plano se contradiz.
- **Decidido: (a)**, Gabriel, 10/12/2026.

**Q6. O §10 do plano** (definição de pronto, item 2) cita 5 larguras (360, 390, 768, 1024 e 1280);
o RP-05 e o CI medem 7, e ele não fala de navegador.

- (a) Corrigir: as 7 larguras e, com a Q1 (a) ou (c), o motor novo · custo: uma linha.
- (b) Deixar · custo: a definição de pronto diz menos do que o CI cobra.
- **Decidido: (a)**, Gabriel, 10/12/2026.

**Q7. O passo manual da homologação no README.** O princípio 1 da constitution pede todo passo
manual no README; o briefing só pede o plano.

- (a) O README ganha um parágrafo: atualizar a `release/1.0.0` a partir da `main` com `merge
  --no-ff`, gerar o link compartilhável e o limite de um link; e, com a Q1 (a) ou (c), como baixar o
  navegador novo · custo: o README no diff e um requisito a mais em `publicacao-do-site`.
- (b) Só no plano · custo: contraria o princípio 1, nível 1 da hierarquia.
- **Decidido: (a)**, Gabriel, 10/12/2026.

**Conferências que o briefing não pediu, mantidas pelo Gabriel no Portão 1:** o `curl` sem o
segredo na raiz da homologação (D8), a raiz não publicada também no WebKit e em 320 px (D4 e D5) e o
axe com o menu aberto no WebKit em 390 px (D4).

## Capacidades

### Novas

Nenhuma.

### Modificadas

- `publicacao-do-site`: a homologação, fechada e fora dos buscadores, servindo a mesma versão da
  `main` enquanto a produção segue em construção; e o guia para atualizá-la (Q7 (a)).
- `fundacao-e-ci`: a medição de acessibilidade e rolagem também no motor do iPhone (Q1 (c)); e a
  conferência de 320 px e do zoom de 200%.

`pagina-inicial` não muda: enxugar teste e ver verificação falhar não muda comportamento.

## Impacto

- **Código de produto:** nenhum. `src/` só em arquivo de teste, se uma das verificações 1 a 4
  precisar ser reescrita.
- **Testes:** `tests/e2e/pagina-inicial.spec.ts` e, se preciso, `tests/e2e/leitura-da-inicial.ts`;
  dois specs novos em `tests/e2e/` (o do WebKit e o de 320 px e zoom).
- **CI e configuração (Q1 (c)):** `playwright.config.ts` (dois projetos), `ci.yml` (instalar também
  o WebKit) e `scripts/verificar-navegador.mjs`. Nenhuma dependência nova: o WebKit é um navegador
  que o Playwright já instalado baixa, e o `package.json` não muda. O download fica fora do
  repositório, na pasta de navegadores do Playwright, na máquina e no CI.
- **Documentos:** `PLANO-DE-DESENVOLVIMENTO.md`, `SEGURANCA.md` (§3, §5 e um parágrafo da §7 com a
  origem do WebKit, sem binário rastreado novo: o total da §7 continua 127), `README.md`.
- **Guardião:** checklist inteiro, pelo passo 1 da conferência proporcional (o plano, o
  `SEGURANCA.md`, `.github/`, `scripts/` e as duas specs delta estão na lista do gatilho).
- **RP-14:** não se aplica, porque nenhuma tela muda; a prova é a comparação por pixel do critério 8.
