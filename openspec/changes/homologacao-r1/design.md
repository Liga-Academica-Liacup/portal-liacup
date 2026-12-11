# Design · homologacao-r1

## Contexto

Motivação e escopo em `proposal.md`. O estado que molda o desenho:

- `main` = `fff6b9d`. `release/1.0.0` no remoto = `132e5c5`, um commit vazio sobre `fff6b9d`
  (`git diff --stat fff6b9d..132e5c5` vazio, medido pelo líder técnico).
- O e2e roda em 7 projetos do Playwright, um por largura (`LARGURAS` no `playwright.config.ts`), só
  no Chromium, contra dois servidores: 3000 publicado e 3001 não publicado. O CI instala só o
  Chromium (`npx playwright install --with-deps chromium`), e `scripts/verificar-navegador.mjs`
  confere só ele.
- Tempos da execução 48686598946 (PR da `respostas-da-liga`, 11/12/2026): `Verificacoes` 11,1 min;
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

| Agente | Escreve | Exceção a aprovar no Portão 1 |
| --- | --- | --- |
| `qa-acessibilidade` | `tests/e2e/` | os 4 arquivos de teste de `src/` das verificações 1 a 4, só se uma precisar ser reescrita; alterações temporárias em `src/` para as demonstrações; `openspec/changes/homologacao-r1/roteiro-manual.md` e `garantias-da-inicial.md` |
| `dev-frontend` (Q1 (a) ou (c)) | — | `playwright.config.ts`, `.github/workflows/ci.yml`, `scripts/verificar-navegador.mjs`; nada em `src/` |
| `guardiao-visual` | nada no repositório | prints no scratchpad da sessão |
| Líder técnico | `docs/PLANO-DE-DESENVOLVIMENTO.md`, `docs/SEGURANCA.md`, `README.md`, o `relatorio.md` | — |

Motivo: o `qa-acessibilidade` é quem escreve teste, e quatro das nove verificações moram em `src/`;
mudar dono de cada arquivo custaria uma passagem a mais de agente por arquivo. As demonstrações do
RP-12 mexem em `src/` por minutos, com a mesma salvaguarda da `inicio-completo` (D3). A
configuração e o CI ficam com o `dev-frontend`, como na `interruptor-em-construcao` e na
`ajustar-ci-ao-novo-fluxo`. Com a Q1 (b), o `dev-frontend` não entra.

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

Com a Q4 (b), o item 3 não se aplica e a meta cai para o que o item 4 render, declarado em número no
relatório.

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
- **Download na máquina:** `npx playwright install webkit` é download; o agente pede ao Gabriel, que
  autoriza ou roda.
- **RP-12:** o spec novo é visto vermelho com uma violação real e de volta ao verde, rodando só os
  dois projetos do WebKit; e o `verificar-navegador.mjs` é visto com código 1, nomeando o WebKit,
  com `PLAYWRIGHT_BROWSERS_PATH` apontando para uma pasta vazia no scratchpad, e com código 0 sem
  ela.

**Com a Q1 (a):** um terceiro e um quarto projeto, `firefox-390` e `firefox-1280`, no mesmo spec;
o CI instala `chromium firefox webkit`. **Com a Q1 (b):** nada disso entra no repositório. O
`qa-acessibilidade` roda o primeiro teste do `paginas-publicas.spec.ts` no WebKit e no Firefox, em
390 e 1280 px, por uma configuração temporária no scratchpad, e o resultado vai ao relatório; a
tarefa 3.1 sai, a 3.2 vira essa execução, e a spec delta de `fundacao-e-ci` perde o parágrafo e os
dois cenários do motor do iPhone.

### D5. 320 px e zoom de 200%

- **Um spec próprio**, `tests/e2e/reflow.spec.ts`, que fixa a janela em cada teste: 320 × 900 (WCAG
  1.4.10) e 640 × 450, que é 1280 × 900 com o zoom em 200% (WCAG 1.4.4). Roda num só projeto do
  Chromium (o de 360 px), pulado nos outros com o motivo, para não medir 7 vezes a mesma coisa.
  Nenhuma largura entra no `playwright.config.ts`, e o RP-05 não muda.
- **Páginas:** as seis da lista única, com o site publicado, e a raiz não publicada, que é o que a
  produção mostra hoje. **Estados:** menu fechado e, onde o botão do menu existe, menu aberto; com o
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
- **O que fica de fora da medida**, contado e impresso, nunca em silêncio: texto só para leitor de
  tela (caixa de até 1 × 1 px ou recortado), texto dentro de `aria-hidden` e elemento com
  `display: none` ou `visibility: hidden`.
- **Exceção nominal (Q3 (a)):** uma lista no próprio spec, cada item com a página, a largura, o
  seletor do elemento e o destino (`lancamento-r1`). Só aquele defeito deixa de reprovar, e a saída
  o imprime. Com a Q3 (b) ou (c), a lista não existe e o cenário "Um defeito conhecido tem destino"
  sai da spec delta.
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
caixa de resultado ("ok" ou "problema: ..."). O Gabriel usa o link compartilhável da homologação,
porque é o que a liga vê. Cobre:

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
relatório **antes do Portão 2**. Defeito achado segue a Q3.

### D7. Nenhuma tela muda

- **Prova pelo código:** `git diff --exit-code main -- src ':(exclude)src/**/*.test.ts'
  ':(exclude)src/**/*.test.tsx' public next.config.ts src/proxy.ts` com código 0 no fim do apply.
- **Prova pela tela:** o `guardiao-visual` tira a inicial em 390 e 1280 px com o site publicado e a
  raiz não publicada nas mesmas larguras, e compara por pixel: a inicial com o recorte do site nos
  `lado-a-lado-inicio-{390,1280}.png` de `openspec/changes/archive/2026-12-10-respostas-da-liga/prints/`,
  pelo mesmo procedimento do D2 da `respostas-da-liga`; a raiz não publicada com
  `raiz-nao-publicada-{390,1280}.png` da mesma pasta, inteira. Registra as dimensões e a contagem de
  pixels diferentes (`0 de N`).
- **Os prints novos ficam fora do repositório**, no scratchpad da sessão: nenhum binário novo, e a
  §7 do `SEGURANCA.md` não muda. Se a contagem não der 0, o `guardiao-visual` diz onde e quanto, e o
  líder técnico leva ao Gabriel; ninguém ajusta tela nesta change.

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

Com a Q2 (c), o Gabriel roda os `curl` e o líder técnico só transcreve; com a Q2 (b), este item sai
e o critério 7 fica não cumprido, com essas palavras.

### D9. Os documentos

Feitos pelo líder técnico, depois do Portão 1, antes do `revisor`:

- **`PLANO-DE-DESENVOLVIMENTO.md` §6**, o segundo item da lista passa a dizer, em substância: nas
  prévias da Vercel o interruptor fica ligado; a liga vê o site pelo link compartilhável da Vercel
  sobre a prévia da branch `release/1.0.0`, o ambiente de homologação, que o Gabriel atualiza a
  partir da `main` com `merge --no-ff`; porque, no plano Hobby, a Standard Protection protege tudo
  menos o domínio de produção, e um domínio de homologação também pediria login; com o limite de um
  link por conta, em que criar outro revoga o anterior.
- **Linha 10 da R1 (Q5 (a)):** o que esta change entrega (os itens 1 a 6 da proposta, em uma frase),
  e que a liga revisa pelo link compartilhável e manda as respostas e o conteúdo que falta, que
  entram na `lancamento-r1`. Sai "num endereço próprio". Fica "não é indexado por buscadores".
- **§10, item 2 (Q6 (a)):** as 7 larguras do RP-05 e, com a Q1 (c), "e no WebKit em 390 e 1280 px".
- **`README.md` (Q7 (a)):** um parágrafo na seção de publicação, com a atualização da homologação, o
  link compartilhável e o limite; e, com a Q1 (c), o comando de instalar o WebKit ao lado do que já
  instala o Chromium.
- **`SEGURANCA.md` (Q2 (a)):** na §5, a regra do `<host>` passa a tirar o que não for `[a-z0-9-]`, e
  as formas com e sem segredo passam a valer também para a prévia da `release/1.0.0`; na §3 da R1, a
  linha "Desde a `homologacao-r1`" (quem tem o link compartilhável vê a prévia com o site publicado;
  a produção segue em construção; o P23 nas seis rotas; e, com a Q1 (c), o WebKit instalado no CI).
  O cabeçalho de versão ganha a linha da change.

Nenhuma outra linha desses documentos muda; cada tarefa confere isso por `git diff`.

### D10. A revisão e o guardião

- **Guardião, checklist inteiro**, pelo passo 1 da conferência proporcional: o
  `PLANO-DE-DESENVOLVIMENTO.md` e o `SEGURANCA.md` estão na lista do gatilho, e também, com a Q1 (c),
  `.github/` e `scripts/`, e as duas specs delta (`publicacao-do-site`, `fundacao-e-ci`).
- **O `revisor`** confere a lista de garantias antes e depois, uma por uma (D2), e as 9
  demonstrações (D3).
- Depois de **toda** correção feita depois da revisão do diff, o `revisor` e o `guardiao-appsec`
  rodam de novo, nessa ordem, cada um numa invocação nova, sem o relatório anterior.

## Riscos / Compensações

- [O WebKit no Linux do CI se comporta diferente do Safari do iPhone] → o projeto de 390 px usa o
  dispositivo de iPhone do Playwright; o que a emulação não alcança fica no roteiro (D6), com o
  iPhone de verdade.
- [Falha intermitente no WebKit] → o CI já repete uma vez (`retries: 1`); falha que se repete é
  defeito e segue a Q3, e nenhum projeto se desliga para passar.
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
- [O roteiro volta com defeito perto do Portão 2] → segue a Q3 (a): achado com destino, sem tela
  nesta change.

## Plano de implantação

Nada vai à produção. Depois do merge, a produção continua com a página em construção, e a
`release/1.0.0` não precisa de atualização, porque o que ela serve não muda. Voltar atrás é reverter
o merge.

## Questões em aberto

Nenhuma que possa esperar: as sete decisões estão na proposta, Q1 a Q7, para o Portão 1.
