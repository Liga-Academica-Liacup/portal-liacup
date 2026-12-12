# Design · homologacao-r1

## Contexto

Motivação e escopo em `proposal.md`. O estado que molda o desenho:

- `main` = `fff6b9d`. `release/1.0.0` no remoto = `132e5c5`, um commit vazio sobre `fff6b9d`
  (`git diff --stat fff6b9d..132e5c5` vazio, medido pelo líder técnico).
- O e2e roda em 7 projetos do Playwright, um por largura (`LARGURAS` no `playwright.config.ts`), só
  no Chromium, contra dois servidores: 3000 publicado e 3001 não publicado. O CI instala só o
  Chromium (`npx playwright install --with-deps chromium`), e `scripts/verificar-navegador.mjs`
  confere só ele.
- Tempos da execução 48686598946 (PR da `respostas-da-liga`, 11/12/2026, 01:01 UTC (10/12 em
  Brasília)): `Verificacoes` 11,1 min;
  e2e 4,7; instalar o Chromium 0,4; Lighthouse 4,2; instalar dependências 1,0.
- `tests/e2e/pagina-inicial.spec.ts` tem 1.802 linhas; `leitura-da-inicial.ts`, 338; `apoio.ts`, 62
  (medidos pelo líder técnico com `wc -l`; soma 2.202). O
  teste da ordem (título "a ordem dos blocos, um h1 e dois h2 sem salto, e a ordem de foco...")
  percorre as 7 larguras dentro de cada um dos 7 projetos: 49 aberturas e até 80 Tabs por abertura.
- As 9 verificações só declaradas estão no relatório arquivado da `inicio-completo`, seção "Líder
  técnico — registros pedidos pela passagem 3 do `revisor`". As linhas são do commit `6a6032b` e já
  andaram (o teste da ordem estava em `:1620` e hoje está em `:1635`): localizar por conteúdo.

## Metas / Fora do desenho

**Metas:** as garantias do spec da inicial intactas com menos linhas e menos aberturas; cada
verificação nova ou declarada vista vermelha; medidas novas com contador; nenhum byte de tela
alterado.

**Fora do desenho:** qualquer arquivo de `src/` que não seja teste; `src/proxy.ts`,
`next.config.ts`, `lighthouserc.json`, `package.json` e `package-lock.json`; prints versionados.

## Decisões

### D1. Escopo dos agentes

| Agente | Escreve | Exceção aprovada no Portão 1, 10/12/2026 |
| --- | --- | --- |
| `qa-acessibilidade` | `tests/e2e/` | os 4 arquivos de teste de `src/` das verificações 1 a 4, só se uma precisar ser reescrita; alterações temporárias em `src/` para as demonstrações; `openspec/changes/homologacao-r1/roteiro-manual.md` e `garantias-da-inicial.md` |
| `dev-frontend` | — | `playwright.config.ts`, `.github/workflows/ci.yml`, `scripts/verificar-navegador.mjs`; nada em `src/` |
| `guardiao-visual` | nada no repositório | prints no scratchpad da sessão |
| Líder técnico | `docs/PLANO-DE-DESENVOLVIMENTO.md`, `docs/SEGURANCA.md`, `README.md`, o `relatorio.md` | — |

Motivo: o `qa-acessibilidade` é quem escreve teste, e quatro das nove verificações moram em `src/`;
mudar dono de cada arquivo custaria uma passagem a mais de agente por arquivo. As demonstrações do
RP-12 mexem em `src/` por minutos, com a mesma salvaguarda da `inicio-completo` (D3). A
configuração e o CI ficam com o `dev-frontend`, como na `interruptor-em-construcao` e na
`ajustar-ci-ao-novo-fluxo`.

### D2. O enxugamento do spec da inicial

1. **Antes de mexer**, o `qa-acessibilidade` escreve `garantias-da-inicial.md`: uma linha por
   garantia do spec, isto é, por `expect` e por condição que empurra para a lista `falhas`, com o
   teste, o que garante e o requisito de `openspec/specs/pagina-inicial/spec.md` que ela cobre. As
   linhas de registro que não reprovam (o `console.log` e o `anelNoPixel`) vão numa lista à parte,
   como registro, e não como garantia.
2. **O teste da ordem** passa a rodar o laço das 7 larguras **num só projeto** (o de 360 px, pulado
   nos outros seis com o motivo na saída). São 7 aberturas, uma por largura, e a comparação "a ordem
   de foco muda entre as larguras" continua possível, porque as 7 leituras ficam no mesmo teste.
   Rodar uma largura por projeto foi descartado: perderia essa comparação.
3. **`anelNoPixel` sai (Q4 (a))**, com a linha "no pixel" do registro. As asserções do anel (cor,
   estilo, largura, `:focus-visible`, anel diferente do anel do site) ficam.
4. **O resto**, pela estimativa do `revisor` da `inicio-completo`, que não foi medida: o laço do anel
   repetido no teste de contraste, o apoio comum dos estados, o link externo conferido duas vezes e
   as tabelas de trechos. Código movido para `leitura-da-inicial.ts` ou `apoio.ts` não conta como
   enxugado: por isso a meta tem duas partes.
5. **Meta, como número:** o spec com no máximo 1.652 linhas (−150) e a soma dos três arquivos com no
   máximo 2.052 (−150). Se a meta não fechar sem tirar garantia, o `qa-acessibilidade` para no
   número a que chegou e diz por quê; garantia não sai para bater número.
6. **Depois**, o mesmo arquivo ganha a coluna "onde está agora" em cada linha. Toda garantia da
   lista "antes" tem lugar na lista "depois", e o `revisor` confere uma por uma.
7. **As asserções `:131` e `:186`** ficam como a Q16 (a) decidiu, restritas ao hero, com o texto
   igual (conferido por `git diff`).

### D3. RP-12: as 9 verificações vistas falhando

Cada uma com uma violação **real** (no dado, no componente ou no CSS que ela protege, nunca no
próprio teste), o vermelho e o verde literais no relatório (as primeiras linhas do erro e a linha do
resultado). As do e2e rodam **depois** do enxugamento, para que a forma vista vermelha seja a que
fica.

| # | Verificação (por conteúdo) | Violação sugerida; o `qa-acessibilidade` escolhe |
| --- | --- | --- |
| 1 | `processo-seletivo/conteudo.test.ts`, "tem o rótulo do botão da faixa da inicial, sem estar vazio" | o rótulo vazio no arquivo de dados |
| 2 | `contato/conteudo.test.ts`, "o bloco tem o sobretítulo e o título..." | um termo proibido ou um rótulo vazio no bloco da inicial |
| 3 | `ListaDeContatos.test.tsx`, o `describe` "bloco de contato, apresentação cartão" | o cartão aplicado também à página Contato, ou tirado da inicial |
| 4 | `Botao.test.tsx`, as linhas `claro` do `it.each` e o `it.each` "o link da variante claro..." | a variante `claro` tirada do mapa de classes ou divergente entre botão e link |
| 5 | e2e, "os números: uma lista anunciada de 4 itens..." | a lista sem papel de lista, ou 3 colunas em 1024 px |
| 6 | e2e, "a faixa: o link do aviso leva ao Instagram em nova aba..." | o `rel` sem `noreferrer` |
| 7 | e2e, "a ordem dos blocos, um h1 e dois h2 sem salto..." | um `tabindex` positivo num controle da faixa |
| 8 | e2e, "com o site não publicado, a raiz é a página em construção..." | um bloco novo na página em construção |
| 9 | e2e, "o axe não acusa violação, não há rolagem horizontal..." | um alvo abaixo de 44 px num bloco novo |

**Salvaguarda**, como na `inicio-completo`: `sha256sum` dos arquivos tocados antes de cada
demonstração, uma marca `DEMO-RP12` em toda linha temporária, e depois `sha256sum -c` com OK,
`git status --porcelain` igual ao de antes e `git grep -c --untracked DEMO-RP12 -- src tests/e2e`
com código 1.

**Se uma não ficar vermelha diante de violação real:** é reescrita até ficar. Se a garantia já mora
noutro teste visto falhando, ela pode sair com o nome desse teste, e isso vai como pergunta ao
Gabriel no Portão 2, nunca em silêncio. **Exceção, o item 4:** o requisito "O botão da faixa segue o
contrato único do botão do site" da spec `pagina-inicial` exige que as verificações de unidade do
botão cubram a aparência nova. Ele não pode sair sem mudar a spec; se não ficar vermelho, o líder
técnico para e traz como Qn na hora, e não no Portão 2. A Q13 (a) da `inicio-completo` mostrou que
apagar a classe do CSS não basta no Vitest; a violação que o item 4 enxerga é no mapa de classes.

### D4. O navegador do iPhone (Q1 (c))

- **Configuração:** dois projetos novos, `webkit-390` (o dispositivo de iPhone do Playwright de 390
  px, com toque e o viewport de celular) e `webkit-1280` (Safari de computador, 1280 × 900). Os dois
  rodam **só** o spec novo `tests/e2e/navegadores.spec.ts`, e os 7 projetos do Chromium o ignoram.
  O `LARGURAS` não muda, e nenhum outro spec roda no WebKit: os que medem "em quantas larguras" (o
  `menu-por-teclado.spec.ts`) continuam contando 7.
- **O spec novo** percorre a lista única com o site publicado e a raiz não publicada: status 200,
  axe com as `TAGS_DO_AXE`, rolagem horizontal; em 390 px, abre o menu lateral e passa o axe dentro
  dele, porque o `<dialog>` é o ponto em que o Safari mais difere. Imprime `[webkit-390] páginas
  medidas: 7 de 7` e as violações e rolagens, como o `paginas-publicas.spec.ts`.
- **CI:** o passo "Instalar o navegador do Playwright" passa a `--with-deps chromium webkit`. Nenhum
  passo novo, nenhuma ação nova, nenhum segredo.
- **`scripts/verificar-navegador.mjs`** confere também o WebKit e, se faltar, imprime o comando de
  instalar os dois. Quem clona e roda `npm run test:e2e` recebe a instrução em vez do erro cru.
- **Download na máquina:** `npx playwright install webkit`, feito pelo líder técnico antes da
  passagem do `dev-frontend`, autorizado pelo Gabriel no Portão 1 (10/12/2026). O navegador fica
  fora do repositório, na pasta de navegadores do Playwright, na máquina e no CI. O líder técnico
  anota a versão do `@playwright/test` do `package-lock.json` e a revisão do WebKit que o download
  imprime (ou que `npx playwright install --dry-run webkit` mostra), para o parágrafo da §7 do D9.
- **Destino do defeito, pela mesma regra do D5** (a Q3 decidida já citava o WebKit): defeito que
  impede ler ou usar uma página (conteúdo que não se alcança pelo teclado ou pelo leitor de tela, por
  exemplo) para a tarefa e vai ao Gabriel como Qn na hora; na dúvida, também. O resto vira achado
  com destino `lancamento-r1`, no relatório e numa lista de **exceção nominal** no próprio spec,
  cada item com a página, a largura, o motor, o seletor do elemento (e, no axe, a regra) e o
  destino. Só aquele defeito deixa de reprovar, e a saída o imprime com o destino; nunca a página
  inteira, nunca o motor inteiro.
- **RP-12:** o spec novo é visto vermelho com uma violação real e de volta ao verde, rodando só os
  dois projetos do WebKit; e o `verificar-navegador.mjs` é visto com código 1, nomeando o WebKit,
  com `PLAYWRIGHT_BROWSERS_PATH` apontando para uma pasta vazia no scratchpad, e com código 0 sem
  ela.

### D5. 320 px e zoom de 200%

- **Um spec próprio**, `tests/e2e/reflow.spec.ts`, que fixa a janela em cada teste: 320 × 900 (WCAG
  1.4.10) e 640 × 450, que é 1280 × 900 com o zoom em 200% (WCAG 1.4.4). Roda num só projeto do
  Chromium (o de 360 px), pulado nos outros com o motivo, para não medir 7 vezes a mesma coisa.
  Nenhuma largura entra no `playwright.config.ts`, e o RP-05 não muda.
- **Páginas:** as seis da lista única, com o site publicado, e a raiz não publicada, que é o que a
  produção mostra hoje. **Estados:** menu fechado nas 7 e menu aberto nas 6 páginas da lista (a raiz
  não publicada não tem botão; se faltar o botão numa das 6, o teste reprova), desde a Q8 (a); com o
  menu aberto, mede-se só dentro do menu, que cobre a página por desenho.
- **As três medidas, cada uma com contador:**
  - **rolagem horizontal:** `scrollWidth` do documento maior que `clientWidth`;
  - **texto cortado:** para cada elemento de texto folha visível (com nó de texto próprio não
    vazio), algum ancestral com `overflow` que esconde (`hidden` ou `clip`), ou com reticências ou
    limite de linhas, e `scrollWidth > clientWidth + 1` ou `scrollHeight > clientHeight + 1`; e
    também texto cuja caixa sai da janela, à esquerda ou à direita, que a rolagem não pega quando o
    corpo esconde o excesso;
  - **sobreposição:** pares de textos folha visíveis, um sem conter o outro, cujas caixas de linha
    (as do texto, e não as do elemento) se cruzam mais de 1 px nos dois eixos.
- **Na implementação (declarado pela Q8 (a) do Gabriel, 11/12/2026; ressalva 5 do `revisor`):** o
  `qa-acessibilidade` conta o texto como cortado pelo ancestral que esconde o excesso só quando esse
  ancestral transborda. São duas condições a mais do que o texto literal da medida acima (Q10,
  11/12/2026): (i) o próprio texto passa da caixa do ancestral; (ii) o transbordo do ancestral está
  no mesmo eixo em que ele esconde o excesso (esconde em x e transborda em x, ou esconde em y e
  transborda em y), quando o texto literal aceitava esconder num eixo e transbordar em qualquer um.
  Por isso conta menos casos como corte: é desvio decidido pelo agente, não decisão nova, e a
  decisão do D5 não muda. Reticências e limite de linhas seguem
  contando pelo transbordo só. Os 4 ancestrais que transbordam só com decoração `aria-hidden` (o
  hero e o cartão da Início, as faixas do Sobre e do Processo seletivo) são contados e impressos à
  parte, e não excluídos em silêncio.
- **O que fica de fora da medida**, contado e impresso, nunca em silêncio: texto só para leitor de
  tela (caixa de até 1 × 1 px ou recortado), texto dentro de `aria-hidden` e elemento com
  `display: none` ou `visibility: hidden`.
- **Destino do defeito (Q3 (a), com a exceção do Gabriel, 10/12/2026):**
  - **Defeito que impede ler ou usar uma página** (texto cortado, conteúdo que não se alcança pelo
    teclado ou pelo leitor de tela) **para a tarefa**: o agente que achou para, e o líder técnico
    traz como Qn ao Gabriel na hora, sem esperar o Portão 2. Na dúvida se o defeito impede ler ou
    usar, ele é tratado como impeditivo e vai como Qn: a dúvida não se resolve por agente.
  - **O resto** vira achado com destino `lancamento-r1`, no relatório e numa lista de **exceção
    nominal** no próprio spec, cada item com a página, a largura, o estado do menu, o seletor do
    elemento e o destino. Só aquele defeito deixa de reprovar, e a saída o imprime; nunca a página
    inteira.
  - **Consequência para a medida de texto cortado:** achado de corte **nunca entra na lista de
    exceção nominal**. Ele reprova sempre, e para a tarefa como acima. A lista só pode ter itens de
    rolagem horizontal e de sobreposição que não impeçam ler nem usar a página.
- **RP-12, três demonstrações:** um elemento temporário mais largo que a janela (rolagem), um texto
  com `white-space: nowrap` num pai com `overflow: hidden` (corte) e uma margem negativa que põe um
  texto sobre outro (sobreposição). Cada uma vermelha, nomeando página, largura e elemento, e de
  volta ao verde, com a salvaguarda do D3.
- **O que a medida não alcança, e vai para o roteiro:** o zoom de verdade do navegador (que também
  aumenta o texto em relação às imagens), o tamanho de texto do Safari no iPhone, e o julgamento de
  que um texto legível está legível.

### D6. O roteiro manual

`openspec/changes/homologacao-r1/roteiro-manual.md`, de uma tela, escrito pelo
`qa-acessibilidade`. Passos numerados, cada um com o que fazer, o que se espera ouvir ou ver e uma
caixa de resultado ("ok", "problema: ..." ou "problema que impede ler ou usar: ..."). O Gabriel usa
o link compartilhável da homologação,
porque é o que a liga vê; o link é segredo e fica fora do repositório, nunca escrito no roteiro.
Cobre:

1. VoiceOver no iPhone (ou TalkBack no Android): o menu lateral (abrir, percorrer, fechar), as
   perguntas frequentes do Processo seletivo (abrir e fechar, ouvir o estado) e os quadros de contato
   da inicial e de Contato (nome do destino e "nova aba");
2. NVDA no computador: os mesmos três pontos;
3. teclado nas seis páginas: Tab e Shift+Tab, Enter, Esc no menu, foco sempre visível, nenhum lugar
   em que o foco fica preso ou some;
4. zoom do navegador em 200% em 1280 px, e o tamanho de texto do Safari em 200% no iPhone, nas seis
   páginas;
5. o que o D5 não automatizar.

O Gabriel devolve o arquivo preenchido, ou a resposta no chat, e o líder técnico transcreve literal no
relatório **antes do Portão 2**, com o link mascarado, se aparecer (achado A1 do guardião). O arquivo
preenchido entra no commit e passa pela mesma busca do link da tarefa 5.3, na árvore inteira. Defeito achado segue a regra do D5: o que impede ler ou usar uma
página (texto cortado, conteúdo que não se alcança pelo teclado ou pelo leitor de tela) para, e o
líder técnico traz
como Qn ao Gabriel na hora, na mesma entrega em que transcreve o resultado; o resto vira achado com
destino `lancamento-r1`. O roteiro diz isso no topo, para o Gabriel marcar o problema como "impede
ler ou usar" quando for o caso.

### D7. Nenhuma tela muda

- **Prova pelo código:** `git diff --exit-code main -- src ':(exclude)src/**/*.test.ts'
  ':(exclude)src/**/*.test.tsx' public next.config.ts src/proxy.ts` com código 0 no fim do apply.
- **Prova pela tela:** o `guardiao-visual` tira a inicial em 390 e 1280 px com o site publicado e a
  raiz não publicada nas mesmas larguras, e compara por pixel: a inicial com o recorte do site nos
  `lado-a-lado-inicio-{390,1280}.png` de `openspec/changes/archive/2026-12-10-respostas-da-liga/prints/`,
  pelo mesmo procedimento do D2 da `respostas-da-liga`; a raiz não publicada com
  `raiz-nao-publicada-{390,1280}.png` da mesma pasta, inteira. Registra as dimensões e a contagem de
  pixels diferentes (`0 de N`).
- **Os prints novos ficam fora do repositório**, no scratchpad da sessão: nenhum binário rastreado
  novo. A §7 do `SEGURANCA.md` muda só pelo parágrafo dos binários fora do repositório, com a origem
  do WebKit (D4 e D9); a tabela e o total de 127 ficam iguais. Se a contagem não der 0, o
  `guardiao-visual` diz onde e quanto, e o líder técnico leva ao Gabriel; ninguém ajusta tela nesta
  change.

### D8. O P23 na homologação e o custo real da Q1

Depois do push da branch da change e antes do merge, no modelo do "P23 (tarefa 5.5)" do relatório
arquivado da `respostas-da-liga`, com as formas da §5 do `SEGURANCA.md` emendada pela Q2 (a):

- **Host:** `portal-liacup-git-release-100-liacup1.vercel.app`, montado pela regra emendada (37
  caracteres antes de `.vercel.app`), comparado letra por letra com o que o Gabriel confirmar no
  painel, **antes** de ler o segredo. **Commit:** o Gabriel confirma no painel o commit que a prévia
  da `release/1.0.0` serve; o líder técnico confere que é o `ls-remote origin
  refs/heads/release/1.0.0` e que `git diff --stat main..<esse commit>` é vazio (o cenário "O que a
  liga vê é o que está na versão principal").
- **As seis rotas** (`/`, `/processo-seletivo`, `/sobre`, `/projetos`, `/equipe`, `/contato`): 200,
  sem `Location`, `X-Matched-Path` da própria rota, `X-Robots-Tag: noindex`.
- **Sem o segredo**, pela forma da tabela, a raiz da homologação: a resposta de autenticação da
  hospedagem, e não a página (cenário "Sem o link e sem login"). É uma linha a mais, e é a prova de
  que a Standard Protection, o motivo do item 6, está de pé.
- **A produção**, como antes: `https://www.liacup.com.br/` com 200 e `X-Matched-Path:
  /em-construcao`, e uma rota com 307 para `/`.
- **As formas 2 a 4**, nos commits de `git rev-list main..HEAD` da branch da change, na árvore e no
  índice, e a busca do nome da variável fora dos quatro caminhos.
- **Sem P23 na prévia da branch da change:** a change não muda o que nenhuma rota serve (D7, prova
  pelo código).
- **O custo real da Q1:** na mesma tarefa, o líder técnico lê, na execução do CI do PR desta change,
  o tempo do job `Verificacoes`, do passo de instalar o navegador e do e2e, e põe ao lado dos números
  da execução 48686598946.
- O registro é **commitado antes do merge**, num segundo commit, como na `respostas-da-liga`.

### D9. Os documentos

Feitos pelo líder técnico, depois do Portão 1, antes do `revisor`:

- **`PLANO-DE-DESENVOLVIMENTO.md` §6**, o segundo item da lista passa a dizer, em substância: nas
  prévias da Vercel o interruptor fica ligado; a liga vê o site pelo link compartilhável da Vercel
  sobre a prévia da branch `release/1.0.0`, o ambiente de homologação, que o Gabriel atualiza a
  partir da `main` com `merge --no-ff`; porque, no plano Hobby, a Standard Protection protege tudo
  menos o domínio de produção, e um domínio de homologação também pediria login (fonte: documentação
  da Vercel, Deployment Protection, https://vercel.com/docs/security/deployment-protection, conferida
  pelo gestor em 10/12/2026: a Standard Protection protege todos os domínios, exceto os de
  produção); com o limite de um
  link por conta, em que criar outro revoga o anterior (do briefing, sem conferência). Fonte do
  limite: "um link por conta" foi conferido pelo gestor na tabela de preços da Deployment Protection
  da Vercel (Hobby: Shareable Links, um por conta), 10/12/2026; "criar outro revoga o anterior"
  continua como veio do briefing, sem fonte conferida por esta change.
- **Linha 10 da R1 (Q5 (a)):** o que esta change entrega (os itens 1 a 6 da proposta, em uma frase),
  e que a liga revisa pelo link compartilhável e manda as respostas e o conteúdo que falta, que
  entram na `lancamento-r1`. Sai "num endereço próprio". Fica "não é indexado por buscadores".
- **§10, item 2 (Q6 (a)):** as 7 larguras do RP-05 e "e no WebKit em 390 e 1280 px".
- **`README.md` (Q7 (a)):** um parágrafo na seção de publicação, com a atualização da homologação, o
  link compartilhável e o limite; e o comando de instalar o WebKit ao lado do que já instala o
  Chromium.
- **`SEGURANCA.md` (Q2 (a) e o download autorizado):** na §5, a regra do `<host>` passa a tirar o
  que não for `[a-z0-9-]`, e as formas com e sem segredo passam a valer também para a prévia da
  `release/1.0.0`; na §3 da R1, a linha "Desde a `homologacao-r1`" (quem tem o link compartilhável
  vê a prévia com o site publicado; a produção segue em construção; o P23 nas seis rotas; e o WebKit
  instalado no CI); na §7, **só** um parágrafo abaixo da tabela, de binários fora do repositório,
  com a origem do WebKit (baixado pelo Playwright, na versão do `@playwright/test` do
  `package-lock.json`, com a revisão do WebKit anotada no D4; fica na pasta de navegadores do
  Playwright, na máquina e no CI, e não é rastreado). A tabela da §7 e o "Total: 127 arquivos" não
  mudam, porque nenhum binário rastreado entra. O cabeçalho de versão ganha a linha da change.

Nenhuma outra linha desses documentos muda; cada tarefa confere isso por `git diff`.

### D10. A revisão e o guardião

- **Guardião, checklist inteiro**, pelo passo 1 da conferência proporcional: o
  `PLANO-DE-DESENVOLVIMENTO.md` e o `SEGURANCA.md` estão na lista do gatilho, e também `.github/` e
  `scripts/`, e as duas specs delta (`publicacao-do-site`, `fundacao-e-ci`).
- **O `revisor`** confere a lista de garantias antes e depois, uma por uma (D2), e as 9
  demonstrações (D3).
- Depois de **toda** correção feita depois da revisão do diff, o `revisor` e o `guardiao-appsec`
  rodam de novo, nessa ordem, cada um numa invocação nova, sem o relatório anterior.

## Riscos / Compensações

- [O WebKit no Linux do CI se comporta diferente do Safari do iPhone] → o projeto de 390 px usa o
  dispositivo de iPhone do Playwright; o que a emulação não alcança fica no roteiro (D6), com o
  iPhone de verdade.
- [Falha intermitente no WebKit] → o CI já repete uma vez (`retries: 1`); falha que se repete é
  defeito e segue a regra do D5: se impede ler ou usar a página, para e vai ao Gabriel como Qn na
  hora; se não, vira achado para a `lancamento-r1`. Nenhum projeto se desliga para passar.
- [O tempo do CI cresce mais que o estimado] → medido no PR e registrado (D8); se passar de +2,5
  min, o líder técnico leva o número ao Gabriel no Portão 2.
- [A medida de sobreposição acusa o que não é defeito, como o foco ou o texto escondido] → as
  exclusões do D5 são contadas e impressas; um falso positivo novo vira exclusão nomeada no
  relatório, e não limiar mais frouxo.
- [O enxugamento tira uma garantia sem ninguém notar] → a lista antes e depois (D2), conferida pelo
  `revisor`; e as verificações 5 a 9 vistas vermelhas na forma final (D3).
- [A comparação por pixel dá diferença por renderização da máquina, e não por mudança] → a prova pelo
  código do D7 separa os dois casos; a diferença é registrada com a região e o número, e vai ao
  Gabriel.
- [O Gabriel atualiza a `release/1.0.0` entre a confirmação e o `curl`] → a confirmação do commit é
  pedida logo antes, e o `ls-remote` é lido na mesma hora.
- [O roteiro volta com defeito perto do Portão 2] → segue a regra do D5: o que impede ler ou usar
  uma página vira Qn ao Gabriel na mesma entrega, e a change não chega ao Portão 2 sem a decisão; o
  resto é achado com destino `lancamento-r1`, sem tela nesta change.
- [Um defeito de 320 px ou do zoom é registrado como exceção para não parar a tarefa] → texto
  cortado nunca entra na lista de exceção nominal (D5); na dúvida se um defeito impede ler ou usar,
  ele vai como Qn, e o `revisor` confere que cada item da lista é de rolagem ou de sobreposição.
- [Uma Qn de defeito impeditivo pede correção de tela] → a correção não cabe nesta change sem tela;
  o Gabriel decide na Qn se a change espera, se divide, ou se o defeito vai para a `lancamento-r1`.

## Plano de implantação

Nada vai à produção. Depois do merge, a produção continua com a página em construção, e a
`release/1.0.0` não precisa de atualização, porque o que ela serve não muda. Voltar atrás é reverter
o merge.

## Questões em aberto

Nenhuma: as sete, Q1 a Q7, foram decididas pelo Gabriel no Portão 1, 10/12/2026, e ficam como
registro na proposta. Defeito impeditivo achado no apply vira Qn nova, na hora (D5).
