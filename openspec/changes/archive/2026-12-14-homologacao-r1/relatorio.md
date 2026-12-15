# Relatório — homologacao-r1

Copie para `openspec/changes/<change>/relatorio.md` no começo da change. Cada agente escreve a
própria seção; a do agente que não entrou recebe uma linha dizendo por quê. Número quando houver
número. Incompleto declarado incompleto.

## Decisões do Gabriel no Portão 1, 10/12/2026 (literal)

> Portão 1 da homologacao-r1: aceito. Commit da proposta enviado. Pode começar o
> /opsx:apply.
>
> Q1 (c): só WebKit no CI, em 390 e 1280 px. O download do WebKit na máquina está
> autorizado; registre a origem no §7 do SEGURANCA.md, como os outros binários.
> Q2 (a). Q4 (a). Q5 (a). Q6 (a). Q7 (a).
> Q3 (a), com uma exceção: defeito que impeça ler ou usar uma página (texto cortado,
> conteúdo que não se alcança pelo teclado ou pelo leitor de tela) faz parar e trazer como
> Qn. O resto vira achado para a lancamento-r1, com a exceção nominal no teste.
>
> As três conferências acrescentadas pelo especificador ficam (o curl sem o segredo na
> raiz da homologação, a raiz não publicada no WebKit e em 320 px, o axe com o menu
> aberto no WebKit). As exceções de escopo do qa-acessibilidade e do dev-frontend estão
> aprovadas. O "um link por conta" foi conferido pelo gestor na tabela de preços da
> Deployment Protection da Vercel (Hobby: Shareable Links, um por conta); registre como
> conferido.
>
> O CI vermelho da main (Tipos do banco) fica fora desta change; o Gabriel está vendo.
> Não mexa nele.

## Decisões do Gabriel na entrega intermediária, 11/12/2026 (literal)

> Commit de fim de dia enviado.
>
> Q8 (a), com rodada limitada: o qa-acessibilidade acrescenta ao reflow a asserção de que
> o menu aberto foi medido nas 6 páginas e a vê falhar, sem mexer em src/; as outras
> ressalvas viram declarações no relatório e nos documentos. A fonte da frase "um domínio
> de homologação também pediria login" é a documentação da Vercel, Deployment Protection
> (https://vercel.com/docs/security/deployment-protection): a Standard Protection protege
> todos os domínios exceto os de produção; cite-a onde a frase aparece. Autorizo a quarta
> passagem do revisor e a decisão do guardiao-appsec, só sobre o diff desta rodada. Se
> algum dos dois pedir outra correção, pare e traga ao Gabriel.
>
> Q9 (a): o "na dúvida" fica.
>
> Proteção da release/1.0.0: <o Gabriel responde aqui: "não tem" ou a regra que criou>.
>
> O roteiro manual está com o Gabriel; o resultado volta antes da 5.3.

A linha da proteção da `release/1.0.0` veio com o espaço reservado sem preencher: **resposta
pendente**, não registrada como "não tem" nem como regra. Commit de fim de dia: `ede5c7a` ("test:
mede WebKit, 320 px e zoom e enxuga o spec da inicial"), igual ao `ls-remote origin
refs/heads/feat/homologacao-r1`; `rev-list --all` 135; árvore limpa; conferência do ambiente 0.
Linha de base da rodada limitada: `HEAD` `ede5c7a`.

## Decisões do Gabriel sobre a Q10, 11/12/2026 (literal)

> Q10: complete as duas frases (design.md D5 e relatório, com as duas condições da medida
> de corte) e o "onde o botão do menu existe". Sem quinta passagem do revisor nem nova do
> guardiao-appsec: é correção só de texto, e o gestor confere essas linhas no disco no
> Portão 2 (decisão do Gabriel, exceção à regra de rodar de novo depois de correção, só
> para texto de documento da change).
>
> A fonte da Vercel (https://vercel.com/docs/security/deployment-protection, a Standard
> Protection protege todos os domínios exceto os de produção) foi conferida pelo gestor em
> 10/12/2026; registre assim, não como "não aberta".
>
> Proteção da release/1.0.0: nao tem.
>
> O roteiro manual continua com o Gabriel; depois dele vêm a 5.3, a 5.5 e o archive.

Registrado: a `release/1.0.0` não tem regra de proteção; por isso a comparação com a `main` antes de
cada rodada de revisão da liga (README) continua obrigatória (critério do A2 do guardião). As
correções de texto da Q10 não têm nova passagem do `revisor` nem do `guardiao-appsec`, por essa
decisão; o gestor confere as linhas no Portão 2.

## Roteiro manual devolvido, 14/12/2026 (tarefa 5.3, literal)

> Roteiro manual devolvido pelo Gabriel em 14/12/2026: os 8 passos "ok", nenhum
> problema e nenhum que impeça ler ou usar. O arquivo roteiro-manual.md está preenchido
> no disco (o gestor conferiu: 8 de 8 marcados como ok, sem o link compartilhável). No
> passo 7, a caixa de "problema" perdeu um espaço ("[]"); pode normalizar para "[ ]".
> Registre literal no relatório e marque a 5.3.

Uma linha por passo, como está no `roteiro-manual.md` preenchido (o link compartilhável foi usado,
fora do repositório):

| Passo | Resultado |
| --- | --- |
| 1. VoiceOver no iPhone, menu da Início | ok |
| 2. VoiceOver, perguntas frequentes do Processo seletivo | ok |
| 3. VoiceOver, quadros de contato da Início e da Contato | ok |
| 4. NVDA no computador, os pontos 1 a 3 | ok |
| 5. Só o teclado, seis páginas, 1280 px e janela estreita | ok |
| 6. Zoom de 200% no computador, menu fechado e aberto | ok |
| 7. Texto em 200% no iPhone, de pé e deitado | ok |
| 8. Respostas abertas das perguntas frequentes e rolagem até o fim | ok |

Problemas: 0. Problemas que impedem ler ou usar: 0, portanto nenhuma Qn. Nenhum passo sem
resultado. A caixa "problema" do passo 7 veio como `[]` e foi normalizada para `[ ]` pelo líder
técnico, a pedido do Gabriel; a diferença do arquivo para `ede5c7a` são só as 8 marcas `[x] ok`. A
busca da 5.3, `git grep -c -a --untracked` com o padrão do link na árvore inteira (tarefa 5.3):
código 1, saída vazia.

Commit da proposta: `67da3bf` ("docs: propõe a homologacao-r1"), igual ao `ls-remote origin
refs/heads/feat/homologacao-r1`. Linha de base do apply: `HEAD` `67da3bf`, `rev-list --all` 134,
índice vazio, conferência do ambiente com código 0 (20 de 20 iguais).

## especificador

- **Artefatos:** `openspec/changes/homologacao-r1/proposal.md`, `design.md`, `tasks.md`,
  `specs/publicacao-do-site/spec.md`, `specs/fundacao-e-ci/spec.md` · 4 requisitos (3 novos, 1
  modificado), 12 cenários · 14 tarefas (13 com a Q1 (b))
- **Specs delta:** `publicacao-do-site`, 2 requisitos novos e 5 cenários (homologação fechada e
  `noindex`; guia para atualizá-la, pela Q7 (a)). `fundacao-e-ci`, 1 requisito modificado (3
  cenários: o motor do iPhone, pela Q1 (c)) e 1 novo (4 cenários: 320 px e zoom de 200%).
  `pagina-inicial` sem delta: enxugar teste não muda requisito.
- **Questões em aberto:** Q1 navegadores (recomendo (c)); Q2 P23 na homologação e emenda da §5 do
  `SEGURANCA.md` (a); Q3 defeito achado em 320 px, zoom, WebKit ou roteiro (a); Q4 `anelNoPixel` sai
  (a); Q5 linha 10 da R1 no plano (a); Q6, nova, o §10 do plano cita 5 larguras e não 7 (a); Q7,
  nova, o passo manual da homologação no README, pelo princípio 1 (a). Opções e custos na proposta.
- **Decisões de desenho que o briefing não pediu, mantidas pelo Gabriel no Portão 1:** o `curl` sem o segredo
  na raiz da homologação (prova da Standard Protection, D8); a raiz não publicada também no WebKit e
  no teste de 320 px (é o que a produção mostra); o axe com o menu aberto no WebKit em 390 px (D4).
- **Apontado, sem mudar:** a verificação 4 (`Botao.test.tsx`, variante `claro`) não pode sair como
  as outras, porque o requisito "O botão da faixa segue o contrato único do botão do site" da spec
  `pagina-inicial` exige cobertura de unidade da aparência nova; se não ficar vermelha, Qn na hora
  (D3). O `contato.spec.ts:776` repete o laço das 7 larguras em cada projeto, como o teste da ordem
  da inicial: fora de escopo.
- **Incompleto:** os custos de CI da Q1 são estimativa, não medida. "Um link por conta; criar outro revoga o anterior"
  e o código de resposta da Standard Protection vêm do briefing, não conferidos.
- **Correção depois da primeira passagem:** o `apoio.ts` tem 62 linhas, e não 63, pelo `wc -l` do
  líder técnico. A soma passou de 2.203 para 2.202, e a meta da soma de 2.053 para 2.052; a do spec
  continua 1.652. Corrigido no `proposal.md` (critério 2), no `design.md` (Contexto e D2, item 5) e
  no `tasks.md` (nota de abertura e 2.2). A nota de abertura do `tasks.md` não pede mais a medição
  nem o `openspec validate`, que o líder técnico já fez (`validar-specs.mjs` com código 0).
- **Ajuste do Portão 1 (10/12/2026), pela seção "Decisões do Gabriel no Portão 1":**
  - `proposal.md`: cada "Recomendo" virou "**Decidido: (x)**, Gabriel, 10/12/2026", com as opções
    mantidas; a Q3 com a exceção do defeito impeditivo, e a Q1 com o download autorizado e a origem
    na §7; tirados os condicionais de Q1 (itens 2 e 6, fora de escopo, critério 1, exceção do
    `dev-frontend`); exceções de escopo "aprovadas no Portão 1, 10/12/2026"; as três conferências
    acrescentadas registradas como mantidas; item 6 com "um link por conta" conferido pelo gestor e
    "criar outro revoga o anterior" como veio do briefing; um item de fora de escopo para o destino
    do defeito; Impacto com o parágrafo da §7 e o total de 127 inalterado.
  - `design.md`: D1 (exceção aprovada; sai o "com a Q1 (b)"); D2 (sai o parágrafo da Q4 (b)); D4
    (sai o parágrafo das Q1 (a) e (b); download feito pelo líder técnico, autorizado, com a versão
    do `@playwright/test` e a revisão do WebKit anotadas); D5 (destino do defeito: impeditivo para e
    vira Qn, na dúvida também; o resto em exceção nominal; texto cortado nunca entra na lista); D6
    (a mesma regra, e a terceira opção da caixa de resultado); D7 (a §7 muda só pelo parágrafo dos
    binários fora do repositório; nenhum rastreado novo); D8 (sai o parágrafo das Q2 (b) e (c)); D9
    (sem condicionais de Q1; fonte do "um link por conta"; o parágrafo da §7); D10 (sem condicional);
    riscos (WebKit e roteiro pela regra do D5; dois riscos novos da exceção); questões em aberto.
  - `tasks.md`: a nota de abertura sem as opções não escolhidas, com as decisões e a regra do defeito
    impeditivo; 1.2 com a §7 só no parágrafo novo e `Total: 127 arquivos.` dando 1; 3.1 com o
    download pelo líder técnico; 4.1, 4.2 e 5.3 com a exceção. 14 tarefas, sem mudança de número.
  - `specs/fundacao-e-ci/spec.md`: no cenário "Um texto passa a ser cortado", um AND: texto cortado
    nunca é defeito conhecido, reprova sempre. `specs/publicacao-do-site/spec.md`: sem mudança.
    Totais iguais: 4 requisitos (3 novos, 1 modificado), 12 cenários.
  - Não ajustado, apontado: a Q3 (a) prevê exceção nominal em toda medida automática, inclusive o
    WebKit, mas o D4 e o cenário "Um defeito só no motor do iPhone" não têm lista de exceção; um
    defeito não impeditivo só no WebKit deixaria o CI vermelho sem rota. O "na dúvida, é impeditivo"
    é leitura minha da exceção, para a dúvida não ficar com agente. O Contexto do `design.md` data a
    execução 48686598946 de 11/12/2026, provavelmente 10/12; não mexido.
- **Ajuste do Portão 1, segunda rodada (pedido do líder técnico):** D4 e o cenário "Um defeito só no motor do iPhone" ganharam a exceção nominal (página, largura, motor, seletor, destino `lancamento-r1`) e a regra do defeito impeditivo; a 3.2 confere a lista; o Contexto do `design.md` diz "11/12/2026, 01:01 UTC (10/12 em Brasília)". Totais iguais: 14 tarefas, 4 requisitos, 12 cenários.
- **Passagem 4, 11/12/2026, achado A1 do `guardiao-appsec` (itens 2 e 4) e o critério do A2 na 5.5:**
  - `tasks.md`: 4.2, o link é segredo, o Gabriel usa o dele, fora do repositório, nunca no roteiro,
    no relatório nem em commit (caixa continua `[x]`); 5.3, o resultado literal com o link mascarado
    (`[MASCARADO · <n> caracteres · arquivo:linha]`) e a busca por `_vercel_share` no `relatorio.md`
    com código 1 antes do Portão 2; 5.5, já tinha o `ls-remote` da `release/1.0.0` e o `diff --stat`
    vazio, faltava `git rev-parse main` igual ao `ls-remote` da `main`: acrescentado.
  - `proposal.md`: item 4 com o link mascarado e o link fora do repositório; item 6, "criar outro
    revoga o anterior" entre aspas, do briefing, sem conferência. "O link vale até ser trocado" não
    aparece na proposta.
  - `design.md`: D9, a mesma marca na primeira menção (a segunda já tinha); D6, o link fora do
    repositório e o mascaramento na transcrição (não pedido pelo líder técnico, para o D6 não
    contradizer a 5.3; nenhuma decisão mudou). D8 não tinha a afirmação.
  - `specs/publicacao-do-site/spec.md`: o requisito "Quem mantém sabe atualizar" com a revogação
    como não conferida e o link como segredo, com o que fazer se vazar; o cenário da diretoria sem
    exigir a revogação como fato; **um cenário novo**, "O link compartilhável é tratado como
    segredo". Totais: 14 tarefas, 4 requisitos, **13 cenários** (eram 12).
  - `roteiro-manual.md`: no topo, o link chega fora do repositório e não se escreve no arquivo nem
    nas respostas; 58 linhas (eram 56).
  - **Não validado:** sem terminal; o `node scripts/validar-specs.mjs` fica com o líder técnico.
- **Passagem 5, 11/12/2026 (validação com código 1 e a busca da 5.3):** o requisito "Quem mantém
  sabe atualizar a homologação" passava de 500 caracteres; virou dois, sem perder conteúdo: ele
  (atualizar, gerar o link, um por conta, a revogação não conferida), com o cenário da diretoria, e
  "O link compartilhável da homologação é tratado como segredo", com o cenário do segredo. Na 5.3,
  o texto buscado ganhou o sinal de igual, porque este relatório cita o nome do parâmetro como regra
  e a busca sem o igual nunca daria código 1. O parâmetro com o igual só aparece no comando da 5.3;
  proposta, design e spec não citam o parâmetro. Totais: 14 tarefas, **5 requisitos** (4 novos, 1
  modificado), 13 cenários. Não validado: o `validar-specs.mjs` fica com o líder técnico.
- **Passagem 6, 11/12/2026 (A1 da segunda passagem do guardião):** a busca da 5.3 passou do
  relatório para a árvore inteira, com o padrão que exige letra, número, `_` ou `-` depois do igual
  (não acha o próprio comando escrito nos documentos), código 1 e saída vazia, literal no relatório,
  e de novo na seção 6 da entrega, antes do `git add`. O D6 e o topo do roteiro dizem que o arquivo
  preenchido passa pela mesma busca; o roteiro continua com 58 linhas. Totais iguais: 14 tarefas, 5
  requisitos, 13 cenários.
- **Passagem 7, 11/12/2026 (Q8 (a) do Gabriel), sobre `ede5c7a` com a árvore de trabalho:**
  `proposal.md` item 6 e `design.md` D9, a fonte de "um domínio de homologação também pediria login"
  (documentação da Vercel, Deployment Protection, indicada pelo Gabriel em 11/12/2026), nos dois
  únicos lugares em que a frase aparece. `design.md` D5, a nota "Na implementação": a leitura do
  corte (o ancestral transborda e o texto passa da caixa dele) é declarada como desvio decidido
  pelo agente, com os 4 ancestrais de decoração `aria-hidden` contados e impressos; a decisão do D5
  não mudou. A nota diz que a leitura conta **menos** casos como corte do que o texto literal: o
  "mais estrito" do pedido vale para a condição, não para a medida. Totais iguais: 14 tarefas, 5
  requisitos, 13 cenários.
- **Passagem 8, 11/12/2026 (Q10 do Gabriel), sobre `ede5c7a`, só texto:** D5, a nota "Na
  implementação" passou a nomear **duas** condições a mais, conferidas em
  `tests/e2e/reflow.spec.ts:254-257`: (i) o texto passa da caixa do ancestral; (ii) o transbordo
  está no mesmo eixo em que o ancestral esconde. O efeito segue: menos casos contados como corte. A
  passagem 7 acima descreveu só a (i). D5, "Estados": menu fechado nas 7 e aberto nas 6 da lista,
  com a falta do botão numa das 6 reprovando, desde a Q8 (a). A fonte da Vercel, no `proposal.md`
  item 6 e no D9: "conferida pelo gestor em 10/12/2026", no lugar de "indicada pelo Gabriel em
  11/12/2026" (que a passagem 7 acima registrou). Totais iguais: 14 tarefas, 5 requisitos, 13
  cenários.

## dev-frontend

Tarefa 3.1 (D4), exceção de escopo do Portão 1. Nada em `src/`.

- **Arquivos:** `playwright.config.ts` (projetos `webkit-390`, `devices['iPhone 14']`, 390 × 664,
  toque, e `webkit-1280`, `Desktop Safari` 1280 × 900, os dois com `testMatch:
  '**/navegadores.spec.ts'`; os 7 do Chromium com `testIgnore` do mesmo padrão; `LARGURAS` igual) ·
  `.github/workflows/ci.yml` (o passo de instalar com `chromium webkit` e o comentário; nada mais) ·
  `scripts/verificar-navegador.mjs` (confere Chromium e WebKit, nomeia o que falta, imprime
  `npx playwright install chromium webkit` e quantos conferiu) · **tokens novos:** nenhum
- **Comandos** (código de saída):
  - `npx playwright test --list` 0: `Total: 581 tests in 11 files`, 83 em cada um dos 7 projetos
    `largura-*`, 0 linhas com `navegadores`. Com `--project=webkit-390 --project=webkit-1280`: 1,
    `Error: No tests found` / `Total: 0 tests in 0 files`, porque o spec da 3.2 ainda não existe
    (não criado).
  - Prova do filtro fora do repositório (configuração que importa a do projeto, com `testDir` no
    scratchpad e dois specs fictícios): `--list` 0, `outro.spec.ts` nos 7 `largura-*` e
    `navegadores.spec.ts` só em `[webkit-390]` e `[webkit-1280]`, `Total: 9 tests in 2 files`.
    Rodado nos dois WebKit, 0: `[webkit-390] webkit 26.5 390x664` e `[webkit-1280] webkit 26.5
    1280x900`, `2 passed`.
  - `grep -c 'install --with-deps chromium webkit' .github/workflows/ci.yml` 0, saída `1` ·
    `npm run verificar:acoes` 0 (`referências: 12 · presas por commit: 12 · fora da regra: 0`) ·
    `git diff --stat main -- .github` 0: `.github/workflows/ci.yml | 6 +++++-`, `1 file changed`.
  - RP-12, `PLAYWRIGHT_BROWSERS_PATH=<scratchpad>/navegadores-vazio` (0 itens) 1:
    `Navegadores conferidos: 2. Falta nesta maquina: Chromium e WebKit.` / `npx playwright install
    chromium webkit`. Com uma pasta só com a junção para o `chromium-1234` 1: `Falta nesta maquina:
    WebKit.` (junção removida depois). Sem a variável 0: `Navegadores conferidos: 2 de 2 (Chromium
    e WebKit).`
  - `npm run lint` 0 · `npm run formatar:check` 0 (`All matched files use Prettier code style!`) ·
    `npm run verificar:tipos` 0 · `npm run verificar` 0 (specs `15 passed, 0 failed`) · `npx vitest
    run` 0, `441 passed (441)`, 25 arquivos · `npx playwright test` inteiro: não rodado, por
    instrução (o spec do WebKit é da 3.2).
- **Melhorias de UI ou UX propostas:** nenhuma.
- **Incompleto:** o spec `tests/e2e/navegadores.spec.ts` (3.2, do `qa-acessibilidade`); até ele
  existir, os dois projetos do WebKit listam 0 testes. O tempo do passo de instalar no CI só se
  mede no PR (5.5).

## dev-dados

Não entrou: a change não lê nem grava no banco (R1, sem banco).

## guardiao-visual

Passagem 1, 11/12/2026, tarefa 5.1, sobre `67da3bf` com a árvore de trabalho. Colada pelo líder
técnico (o agente não tem Edit nem Write).

- **Método:** o da `respostas-da-liga`: Chromium do Playwright, escala 1, 390 × 844 e 1280 × 800,
  página inteira, movimento reduzido, print depois das fontes e imagens; `npm run build` código 0,
  `iniciar-servidor.mjs` publicado na 3000 e não publicado na 3001, derrubados pelo PID no fim;
  recorte e contagem com o `sharp` do projeto (pixel diferente = qualquer canal RGB diferente). A
  referência da inicial é o miolo da moldura `#888888` da direita dos `lado-a-lado-inicio-*`
  arquivados (390: x 452, y 60, 390 × 3049; 1280: x 1342, y 60, 1280 × 2057). Script e prints no
  scratchpad, fora do repositório: nenhum PNG novo na change.
- **Comparado:** 2 telas × 390 e 1280, contra `openspec/changes/archive/2026-12-10-respostas-da-liga/prints/`;
  as 4 capturas com 200 e rolagem horizontal 0.
  - Inicial, 390: 390 × 3049 nos dois · **0 de 1.189.110** pixels diferentes.
  - Inicial, 1280: 1280 × 2057 nos dois · **0 de 2.632.960**.
  - Raiz não publicada, 390: 390 × 844 nos dois · **0 de 329.160**, sha256 igual (`063180ace458cf9e…`).
  - Raiz não publicada, 1280: 1280 × 800 nos dois · **0 de 1.024.000**, sha256 igual
    (`8499a6773be33a5a…`).
- **Diferenças:** 0 (0 adaptação aprovada · 0 correção obrigatória · 0 melhoria a aprovar · 0
  defeito).
- **Não comparado:** nenhuma das 4; as outras páginas, hover, foco, menu aberto e WebKit estão fora
  do D7. `git status --porcelain` igual antes e depois (16 linhas, nenhuma do agente). Nenhuma
  recusa da barreira.

## qa-acessibilidade

Passagem 1, 10/12/2026, tarefas **2.1, 2.2 e 2.3**. O `tasks.md` não foi marcado.

- **Arquivos:** M `tests/e2e/pagina-inicial.spec.ts` · A
  `openspec/changes/homologacao-r1/garantias-da-inicial.md` · esta seção. `git diff --quiet main --
  src`: 0. Nenhum teste de `src/` reescrito.
- **Cobertura:** `/` publicada e não publicada × 7 larguras (só o spec da inicial).
- **Spec da inicial, `npx playwright test tests/e2e/pagina-inicial.spec.ts`:** antes, código 0,
  `119 passed (56.9s)`; depois, código 0, `6 skipped` · `113 passed (36.3s)`. `7 larguras medidas`
  uma vez (largura-360); nos outros seis, `ordem e títulos: pulado, porque as 7 larguras são medidas
  no projeto largura-360`. Aberturas do teste da ordem: 49 para 7.
- **`wc -l`:** spec 1802 para **1633** (meta 1652) · `leitura-da-inicial.ts` 338 e `apoio.ts` 62,
  sem mudança · soma 2202 para **2033** (meta 2052). Nada movido para os apoios.
  `grep -c anelNoPixel`: 0. Q16 (a): o `git diff main` não toca `:131` nem `:186`.
- **Garantias (`garantias-da-inicial.md`):** antes **122** (4 do apoio, 118 nos 17 testes); depois
  **122**, todas com "onde está agora". Duas mudaram de teste: os pares do anel contra cartão e
  círculo (parte da 72) e o Tab até o anel (80) foram do teste de contraste para o do anel. Por isso
  o contraste da faixa imprime 24 medidas por largura (eram 28). Registros à parte: 17
  `console.log` e o `anelNoPixel`, que saiu.
- **Medições (depois):** axe 0 violações em 7 de 7 · rolagem 0 nas 7 (`scrollWidth` = largura) ·
  alvos 4 medidos por largura, 0 abaixo de 44 px · cantos no link 16 de 16 · anel 2 de 2 · lema
  4,84:1 nas 7, igual a antes.
- **RP-12, as 9** (violação real em `src/`; vermelho, código 1; verde, o mesmo comando, código 0):
  1. `chamadaDaInicial.rotuloDoBotao: ''` em `processo-seletivo/conteudo.ts` · `npx vitest run
     src/features/processo-seletivo/conteudo.test.ts` · `AssertionError: rótulo do botão da faixa da
     inicial vazio: expected '' not to be ''`, `1 failed | 12 passed (13)` · verde `13 passed (13)`.
  2. título do bloco da inicial com "Mandar uma mensagem" em `contato/conteudo.ts` · `npx vitest run
     src/features/contato/conteudo.test.ts` · `AssertionError: termos proibidos no bloco da inicial:
     expected [ 'titulo: "Mandar uma mensagem"' ] to deeply equal []`, `1 failed | 1 passed (2)` ·
     verde `2 passed (2)`.
  3. padrão `'cartao'` em vez de `'solto'` em `QuadroDeContato.tsx` (o cartão também na página
     Contato) · `npx vitest run src/componentes/padroes/ListaDeContatos.test.tsx` · `× sem o
     argumento, nenhum quadro da página Contato ganha a classe do cartão`, `AssertionError: expected [
     <div …(1)>…(2)</div> ] to have a length of +0 but got 1`, `1 failed | 7 passed (8)` · verde `8
     passed (8)`.
  4. `claro` mapeado para `primario` no mapa de classes (`aparencia-de-botao.ts`) · `npx vitest run
     src/componentes/ui/Botao.test.tsx` · `AssertionError: expected '_botao_e58d14 _primario_e58d14'
     to contain 'claro'`, nas 2 linhas `claro` do `it.each` e nos 2 casos "o link da variante claro",
     `4 failed | 18 passed (22)` · verde `22 passed (22)`. **Vermelho pela violação no mapa: sem
     Qn.**
  5. `repeat(3, 1fr)` no corte de 1024 px de `NumerosDaLiga.module.css` · `npx playwright test
     tests/e2e/pagina-inicial.spec.ts -g "os números: uma lista anunciada"` · `Error: 360 px: 3
     colunas, e não 2` (e 390, 430, 480, 768, 1024), `6 failed`, `1 passed` · verde `7 passed`.
  6. `rel="noopener"` em `AvisoComLink.tsx` · `-g "a faixa: o link do aviso"` · `Error: o link do
     aviso tem rel "noopener", sem noreferrer`, `7 failed` · verde `7 passed`.
  7. `tabIndex={1}` no botão de `FaixaDaInicial.tsx` · `-g "a ordem dos blocos"` · `Error: 360 px:
     foco por Tab "Quero participar → Quero participar → Conheça a Liga → ...", e não a ordem de
     leitura "Quero participar → Conheça a Liga → ... → Quero participar → ..."` (as 7 larguras), `1
     failed`, `6 skipped` · verde `1 passed`, `6 skipped`.
  8. `<ContatoDaInicial>` dentro de `PaginaEmConstrucao.tsx` · `-g "com o site não publicado"` ·
     `Error: a página em construção mostra: Onde a Liga responde`, `7 failed` · verde `7 passed`.
  9. `min-height`, `padding-block` e `margin-block` 0 no `.link` de `FaixaDaInicial.module.css` ·
     `-g "o axe não acusa violação"` · `Error: alvos abaixo de 44 px`, `"altura": 25.6, "largura":
     88.8, "rotulo": "Instagram da LIACUP, @liacup.u"`, `7 failed` · verde `7 passed`.
- **Salvaguarda:** `sha256sum` antes de cada uma; `DEMO-RP12` em toda linha temporária; depois,
  `sha256sum -c` com 9 de 9 OK, `git status --porcelain` igual ao de antes (`diff` código 0), `git
  grep -c --untracked DEMO-RP12 -- src tests/e2e` código 1. Logs em
  `C:/Users/gabri/AppData/Local/Temp/claude/s/928692601352/scratchpad/demo-NN-{vermelho,verde}.log`,
  fora do repositório.
- **Defeitos:** nenhum.
- **Incompleto ou não medido:** a suíte inteira não foi rodada nesta passagem (só o spec da inicial
  e os quatro arquivos de unidade). As 5 do e2e foram vistas vermelhas em todas as larguras em que o
  teste roda; a 3 ficou vermelha por 1 dos 3 quadros da composição da página. Sem WebKit nem leitor
  de tela real.

### Passagem 2 (3.2, 4.1, 4.2), 11/12/2026

- **Arquivos:** A `tests/e2e/navegadores.spec.ts` · A `tests/e2e/reflow.spec.ts` · A
  `openspec/changes/homologacao-r1/roteiro-manual.md` · esta subseção. `apoio.ts` sem mudança;
  nada em `src/`, `playwright.config.ts`, `.github/`, `scripts/` ou `docs/`. Prettier, ESLint e
  `npm run verificar:tipos`: 0.
- **3.2, `npx playwright test --project=webkit-390 --project=webkit-1280`:** código 0, `2 passed
  (35.9s)`, 40 s com a compilação. Em cada projeto: `páginas medidas: 7 de 7` (6 da lista,
  publicadas, e a raiz não publicada) · `Violacoes de acessibilidade: 0` · rolagem nas 7
  (`scrollWidth` = `clientWidth`, 390 e 1280) · menu aberto e passado no axe em 6 páginas em 390
  px, violações dentro dele 0 (em 1280 px o botão não existe) · `exceções registradas: nenhuma`.
  Motor `webkit 26.5`; 390 × 664 com toque, 1280 × 900 sem.
- **4.1, `npx playwright test tests/e2e/reflow.spec.ts`:** código 0, `12 skipped` · `2 passed
  (26.3s)`, só no `largura-360` (nos outros seis: `pulado, porque as duas janelas do reflow são
  medidas no projeto largura-360`). Em 320 × 900 e em 640 × 450, iguais: páginas 7 de 7 · estados
  do menu 13 (fechado nas 7, aberto nas 6; a raiz não tem botão) · textos 267 · pares 4.318 ·
  deixados de fora: só para leitor de tela 8, `aria-hidden` 32, não exibidos 86 · defeitos 0
  (rolagem 0, corte 0, sobreposição 0) · exceções: nenhuma. Contados à parte, sem ser corte: 4
  ancestrais que escondem o excesso e transbordam sem o texto passar da caixa (hero e cartão da
  Início, faixas do Sobre e do Processo seletivo); a sondagem mostrou que o que transborda é só
  borboleta ou círculo `aria-hidden`, sem texto. `grep -c -F 'LARGURAS = [360, ...]'`: `1`.
- **Leitura do D5 que o `revisor` deve conferir:** o ancestral que esconde e transborda só conta
  como corte se o texto passa da caixa dele (sem isso, as 4 decorações acima reprovariam texto
  inteiro); reticências e limite de linhas contam pelo transbordo só. A rolagem nomeia o culpado no
  documento inteiro, e com o menu aberto mede também a rolagem dentro do `<dialog>`.
- **RP-12** (violação real; vermelho, código 1; verde, o mesmo comando, código 0):
  1. WebKit: `<button type="button" />` no `RodapePublico.tsx` · `Error: defeitos no motor do
     iPhone:` / `[webkit-390] webkit 390 px, /: axe, menu fechado: button-name em footer > button:
     Buttons must have discernible text` (e as outras 5 páginas; idem `[webkit-1280] webkit 1280
     px`), `com defeito: 6`, `Violacoes de acessibilidade: 6`, `2 failed` · verde `2 passed
     (36.0s)`. Com a violação no lugar, uma exceção temporária no spec para `/contato`, 390 px:
     `exceções aplicadas nesta execução: 1` / `... /contato: axe, menu fechado: button-name em
     footer > button · destino lancamento-r1`, `com defeito: 5` em 390 e 6 em 1280, `2 failed`.
  2. Rolagem: `<div style={{ width: '1000px', height: '1px' }} />` em `contato/page.tsx` ·
     `[largura-360] 320 × 900, /contato, menu fechado: rolagem horizontal, scrollWidth 1018 maior
     que clientWidth 320; passam da janela: main > section.U8vtmW_secao > div:nth-of-type(1)` (e
     menu aberto, e 640 × 450), `2 failed` · `12 skipped`.
  3. Corte: `white-space: nowrap` na `.frase` e `overflow: hidden` na `.conteudo` de
     `FaixaDoSobre.module.css` · `[largura-360] 320 × 900, /sobre, menu fechado: texto cortado:
     main > section.OBttKq_faixa:nth-of-type(1) > div.OBttKq_conteudo > p.OBttKq_frase:nth-of-type(2)
     "A metamorfose das borboletas é simbolica…": cortado por ... > div.OBttKq_conteudo (overflow-x
     hidden, 1124 > 285 px)` (640 × 450: `1124 > 605 px`), `2 failed`. A primeira rodada pegou pelo
     ramo `o texto sai da janela (de 18 a 1142 px, janela de 320 px)`; troquei a ordem para o
     ancestral vir antes e rodei de novo: os dois ramos vistos vermelhos.
  4. Sobreposição: `margin-top: -30px` no `.titulo` de `TopoDoContato.module.css` · `[largura-360]
     320 × 900, /contato, menu fechado: sobreposição: "Contato" e "Fale com a Liga" (... >
     p.fs1edq_sobretitulo + h1#titulo-da-pagina) se cruzam em 70.4 × 14 px` (e 640 × 450), `2
     failed`.
  5. Rolagem dentro do menu (ramo acrescentado na demonstração 2): `min-width: 1000px` na `.lista`
     de `MenuLateral.module.css` · `[largura-360] 320 × 900, /, menu aberto: rolagem horizontal
     dentro de dialog#menu-lateral, scrollWidth 1013 maior que clientWidth 275` (6 páginas; 640 ×
     450: `clientWidth 320`), `2 failed`.
  Verde do reflow: `12 skipped` · `2 passed (27.4s)`.
- **Salvaguarda:** `sha256sum` dos 5 arquivos de `src/` antes, cópia no scratchpad, `DEMO-RP12` em
  toda linha temporária (também na exceção temporária do spec); depois, `sha256sum -c` 5 de 5 `OK`,
  `git status --porcelain` igual ao de antes (`diff` código 0) e `git grep -c --untracked DEMO-RP12
  -- src tests/e2e` código 1. Logs em
  `C:/Users/gabri/AppData/Local/Temp/claude/s/928692601352/scratchpad/rp12-p2/`.
- **4.2:** `roteiro-manual.md`, 56 linhas, 8 passos numerados, 8 caixas com "problema que impede
  ler ou usar", a regra no topo, "o link compartilhável da homologação". Cobre os 5 pontos do D6
  (passos 1 a 3 VoiceOver, 4 NVDA, 5 teclado, 6 e 7 zoom e texto do Safari, 8 o que o D5 não
  alcança: as respostas abertas das perguntas frequentes, que a medida viu fechadas, e o
  julgamento de legibilidade).
- **Suíte inteira, `npx playwright test`, uma vez:** código 0 · `579 passed (2.0m)` · `18
  skipped` (6 do teste da ordem da inicial, 12 do reflow) · 0 falharam · 121 s com a compilação ·
  `páginas verificadas: 6 de 6` nos 7 projetos `largura-*` · `Violacoes de acessibilidade: 0` em
  todas as 23 linhas (3 por projeto do Chromium, 1 por projeto do WebKit) · `páginas medidas: 7 de
  7` nos 2 do WebKit · reflow com defeitos 0 nas 2 janelas. Portas 3000 e 3001 livres no fim.
- **Defeitos achados:** nenhum, em WebKit, 320 px ou 640 × 450. Nenhuma Qn.
- **Incompleto ou não medido:** o WebKit roda no Windows, não no iPhone nem no Linux do CI; o
  zoom de verdade, o texto do Safari, o leitor de tela real e as respostas abertas das perguntas
  frequentes em 320 px não foram medidos (estão no roteiro). O reflow mede com a página no topo,
  sem rolar, e não mede texto sobre imagem. O tempo do CI só se mede no PR (5.5).

### Passagem 3 (R2, R3, R4 do revisor), 11/12/2026

- **Arquivos:** M `garantias-da-inicial.md` (3 trechos) · esta subseção. Specs novos sem mudança
  (`sha256sum -c` OK antes e depois). Portas 3000 e 3001 livres antes e no fim.
- **R2, o que mudou depois das demonstrações:** só o `npx prettier --write` dos dois specs, rodado
  depois da última (para o `prettier --check` sair 0). Conferido assim: reconstruí, pela transcrição
  da passagem 2, o arquivo como estava nas demonstrações (o `Write` e os `Edit` em ordem; o último
  `Edit` no reflow foi antes da demonstração final do corte, no WebKit antes do verde); passado no
  Prettier, ele dá `cmp` igual ao atual, e sem espaço e quebra de linha os dois são iguais. Reflow
  +9 linhas, 4 quebras de linha longa (`:168`, o `for` de `:225`, `:247` antes do teste, que dão as
  7; `:397` depois); WebKit +2, uma quebra em `:140`. Nenhuma medida mudou.
- **R2, repetido na versão final** (vermelho, código 1; verde, o mesmo comando, código 0):
  1. WebKit, `<button type="button" />` no `RodapePublico.tsx` · `navegadores.spec.ts:186:5` ·
     `Error: defeitos no motor do iPhone:` / `[webkit-390] webkit 390 px, /: axe, menu fechado:
     button-name em footer > button: Buttons must have discernible text` (6 páginas; idem
     `[webkit-1280]`), `com defeito: 6`, `Violacoes de acessibilidade: 6`, `2 failed` · verde `com
     defeito: 0`, `2 passed (27.2s)`.
  2. Reflow, `margin-top: -30px` no `.titulo` de `TopoDoContato.module.css` · `reflow.spec.ts:345:7`
     · `[largura-360] 320 × 900, /contato, menu fechado: sobreposição: "Contato" e "Fale com a Liga"
     (... > p.fs1edq_sobretitulo + h1#titulo-da-pagina) se cruzam em 70.4 × 14 px` (e 640 × 450),
     `defeitos: 1 (... sobreposição 1)`, `2 failed` · `12 skipped` · verde `defeitos: 0`, `12
     skipped` · `2 passed (18.9s)`.
- **R3:** a garantia 5 (o texto do h1) perdeu o rótulo da Q16; o rótulo saiu da linha da garantia 12
  e foi para os cabeçalhos do T3 (`:174`, o `:131` da `inicio-completo`, garantias 12 a 21) e do T4
  (`:261`, o `:186`, garantias 22 a 33). **Correção da passagem 1:** "o `git diff main` não toca
  `:131` nem `:186`" olhou as linhas erradas. A conferência certa: `git diff -U0 main --
  tests/e2e/pagina-inicial.spec.ts` tem o primeiro trecho em `@@ -421 +421 @@`, depois do fim do T4
  (`:341`) e do T5 (`:349` a `:405`): as asserções dos dois testes da Q16 não mudaram. As quatro
  diferenças "Linha"/"onde está agora" antes da 421 (garantias 6, 16, 17 e 21) são outra linha do
  mesmo enunciado de várias linhas, não mudança.
- **R4, verificação 3, o caso `:121`:** `const classeDaApresentacao = apresentacao === 'cartao' ? ''
  : ''` em `QuadroDeContato.tsx` (a inicial sem a apresentação cartão) · `npx vitest run
  src/componentes/padroes/ListaDeContatos.test.tsx` · `× a composição da inicial em cartão tem
  Instagram e E-mail, cada um um link em cartão`, `AssertionError: expected +0 to be 2 // Object.is
  equality` em `:133:29`, `apresentação cartão: 0`, `1 failed | 7 passed (8)` · verde `apresentação
  cartão: 2`, `8 passed (8)`. As duas metades da verificação 3 já foram vistas vermelhas.
- **Salvaguarda:** `sha256sum` dos 3 arquivos de `src/` e dos 2 specs antes; `DEMO-RP12` em toda
  linha temporária; uma violação por vez; depois, `sha256sum -c` 5 de 5 `OK`, `git status
  --porcelain` igual (`diff` código 0, 16 linhas), `git grep -c --untracked DEMO-RP12 -- src
  tests/e2e` código 1, `git diff --quiet main -- src` 0. Logs em
  `C:/Users/gabri/AppData/Local/Temp/claude/s/928692601352/scratchpad/p3/`.
- **Defeitos:** nenhum.
- **Não medido:** o reflow não detecta corte pela borda esquerda ou de cima de um ancestral que fica
  dentro da janela, porque `scrollWidth` e `scrollHeight` não contam transbordo nessas direções (o
  D5 tem a mesma lacuna); destino `lancamento-r1`. As outras 4 demonstrações da passagem 2 (rolagem,
  os dois ramos do corte, menu) não foram repetidas na versão final; a mudança foi só de formatação.

### Passagem 4 (ressalva 3 do revisor), 11/12/2026

- **Arquivos:** esta subseção, mais nada. O `navegadores.spec.ts` não mudou (`sha256sum` `9419c799…`
  igual antes e depois). Portas 3000 e 3001 livres antes e no fim.
- **Comando das 4 rodadas:** `npx playwright test --project=webkit-390 --project=webkit-1280`.
- **1. Rolagem no WebKit:** `<div style={{ width: '1500px', height: '1px' }} />` no começo da
  `<section>` de `contato/page.tsx` (1500 px, e não 1000, para passar também de 1280) · código 1 ·
  `Error: defeitos no motor do iPhone:` / `[webkit-390] webkit 390 px, /contato: rolagem
  horizontal: scrollWidth 1518 / clientWidth 390; passam da janela: main > section.U8vtmW_secao >
  div:nth-of-type(1)` · `[webkit-1280] webkit 1280 px, /contato: rolagem horizontal: scrollWidth
  1526 / clientWidth 1280; passam da janela: (o mesmo)` · nos dois `com defeito: 1`, `Violacoes de
  acessibilidade: 0`, `2 failed` · verde, código 0: `com defeito: 0` nos dois, `2 passed (26.1s)`.
- **2. Axe com o menu aberto, 390 px:** `<button type="button" />` dentro do `<dialog>` de
  `MenuLateral.tsx`, entre o topo e o `<nav>` · código 1 · `Error: defeitos no motor do iPhone:` /
  `[webkit-390] webkit 390 px, /: axe, menu aberto: button-name em #menu-lateral > button: Buttons
  must have discernible text` / `[webkit-390] webkit 390 px, /: axe, menu aberto: target-size em
  #menu-lateral > button: All touch targets must be 24px large, or leave sufficient space` (as 6
  páginas da lista) · `com defeito: 6`, `Violacoes de acessibilidade: 12`, `menu lateral aberto e
  passado no axe em 6 páginas · violações dentro dele: 12` · linhas `axe, menu fechado`: 0 ·
  rolagem: 0 · `webkit-1280` verde no mesmo comando (`com defeito: 0`; o `<dialog>` fechado fica
  fora do axe) · `1 failed`, `1 passed (26.2s)` · verde, código 0: `violações dentro dele: 0`, `2
  passed (25.2s)`.
- **Salvaguarda:** `sha256sum` dos 2 arquivos de `src/` e do spec antes, cópia no scratchpad;
  `DEMO-RP12` em toda linha temporária; uma violação por vez; no fim, `sha256sum -c` 3 de 3 `OK`,
  `git grep -c --untracked DEMO-RP12 -- src tests/e2e` código 1, `git diff --quiet main -- src` 0.
  `git status --porcelain`: 16 linhas antes, 17 depois. A linha a mais, `M
  openspec/changes/homologacao-r1/specs/publicacao-do-site/spec.md`, não é minha: não abri esse
  arquivo e não escrevi nele (edição em paralelo, que o líder técnico confere). Fora essa linha, o
  status ficou igual. Logs em `C:/Users/gabri/AppData/Local/Temp/claude/s/928692601352/scratchpad/p4/`.
- **Defeitos:** nenhum. As duas medidas da ressalva já foram vistas vermelhas no WebKit, na versão
  atual do spec.
- **Não medido:** a rolagem dentro do `<dialog>` no WebKit (o spec mede a rolagem só do documento,
  com o menu fechado; o reflow mede a do menu, mas só no Chromium); o axe do menu em 1280 px, onde o
  botão não existe.

### Passagem 5 (Q8 (a), asserção do menu), 11/12/2026

- **Arquivos:** M `tests/e2e/reflow.spec.ts` (+14 linhas, nenhuma medida mudada) · esta subseção.
  Nada em `src/`. Portas 3000 e 3001 livres antes e no fim.
- **O que entrou:** a lista `comMenuAberto` (página em que o menu aberto foi medido), a linha
  impressa `menu aberto medido em N de 6 páginas da lista (a raiz não publicada não tem botão) ·
  faltaram: ...` e, depois de `paginasMedidas`, `expect(comMenuAberto.length, ...)`
  `.toBe(PAGINAS_PUBLICAS.length)`, com a mensagem que nomeia a janela, as páginas medidas e as que
  faltaram. Padrão do `navegadores.spec.ts:282-286`.
- **RP-12, sem mexer em `src/`:** `BOTAO_DE_MENU` trocado para `'Abrir o menu de navegação' //
  DEMO-RP12` no próprio spec · `npx playwright test tests/e2e/reflow.spec.ts` · código 1 · `2
  failed` · `12 skipped`. Linhas literais do vermelho:
  `Error: em 320 × 900, o menu aberto precisa ter sido medido nas 6 páginas da lista (a raiz não
  publicada não tem botão); medido em: nenhuma; faltaram: /, /sobre, /processo-seletivo,
  /projetos, /equipe, /contato` / `Expected: 6` / `Received: 0` / `at ...reflow.spec.ts:508:7`;
  idem `Error: em 640 × 450, ...`. Na mesma rodada, as medidas antigas saíram verdes: `estados do
  menu medidos: 7`, `defeitos: 0`, cada página `(fechado, aberto: sem botão de menu)`. Era esse o
  buraco da ressalva 6: sem a asserção, o teste passaria.
- **Verde, o mesmo comando:** código 0 · `12 skipped` · `2 passed (17.7s)`. `sha256sum -c` da versão
  com a asserção (`cd48bc06…`) `OK` antes do verde: o spec voltou exatamente a ela.
- **Versão final:** Prettier 0, ESLint 0, `npm run verificar:tipos` 0. `npx playwright test
  tests/e2e/reflow.spec.ts`: código 0, `12 skipped` · `2 passed (22.0s)`. Em 320 × 900 e 640 × 450,
  iguais: páginas 7 de 7 · estados do menu 13 · **menu aberto medido em 6 de 6, faltaram: nenhuma**
  · textos 267 · pares 4.318 · defeitos 0 (rolagem 0, corte 0, sobreposição 0) · exceções: nenhuma.
- **Salvaguarda:** `git diff --quiet HEAD -- src` 0; `git grep -c --untracked DEMO-RP12 -- src
  tests/e2e` código 1. `git status --porcelain`: 4 linhas antes (`README.md`, `PLANO`,
  `SEGURANCA.md`, este relatório), 7 no fim; minha só `tests/e2e/reflow.spec.ts`. As outras duas
  novas, `design.md` e `proposal.md` desta change, não são minhas: não escrevi nelas (edição em
  paralelo, que o líder técnico confere). Logs em
  `C:/Users/gabri/AppData/Local/Temp/claude/s/928692601352/scratchpad/p5/`.
- **Defeitos:** nenhum.
- **Não medido:** a asserção cobra o número de páginas com o menu aberto, não que a raiz não
  publicada continue sem botão (se ela ganhar, o total vira 7 e a asserção fica vermelha, com a raiz
  em "medido em" e "faltaram: nenhuma"; caso não demonstrado). A demonstração cobre o rótulo trocado; o botão que existe e não abre o
  `<dialog>` já reprova pelo `expect(...dialog[open]).toBeVisible()` que estava no spec, não
  demonstrado nesta passagem.

### Passagem 6 (Q10, comentário), 11/12/2026

- Só o comentário do topo de `tests/e2e/reflow.spec.ts` (linhas 18-21, −2 +4): "menu fechado nas 7 páginas e menu aberto nas 6 da lista (a raiz não publicada não tem botão); se faltar o botão numa das 6, o teste reprova"; nenhum outro comentário frouxo; `git diff ede5c7a` só com esse trecho de comentário e as 14 linhas da passagem 5; Prettier 0, ESLint 0; Playwright não rodado (só comentário).

## revisor

Passagem 1, 11/12/2026, invocação nova, sobre `67da3bf` e a árvore de trabalho. **Aprovado com
ressalva**, 0 bloqueante, 8 ressalvas e 1 observação; nenhuma asserção afrouxada. Conferiu 17
arquivos, 8 critérios de aceite, os princípios 1, 3, 5 e 10, RP-02, RP-05, RP-07, RP-12, o D1 e o
`CLAUDE.md`; as 122 garantias uma por uma no arquivo atual (122 de 122 achadas, mesmo limiar); as 14
demonstrações pelo relatório e 6 delas também nos logs. A leitura do D5 (corte só quando o texto
passa da caixa do ancestral) está correta e não afrouxa; listas de exceção do WebKit e do reflow
vazias. Critérios: 2, 5 e 8 cumpridos; 1 cumprido na máquina (falta o CI); 3 com R2 e R4; esperam
4 e 7 (5.5) e 6 (5.3). Não conferiu: o texto "antes" das garantias contra o `git diff` e o
`numstat` dos documentos (sem terminal), o WebKit no CI, o P23, o roteiro devolvido e os PNG.

- **R1** · `README.md` · o guia da homologação fazia o merge da `main` sem atualizá-la antes; com a
  `main` local atrás, a homologação receberia a versão antiga, e a conferência do D8 contra a mesma
  `main` sairia vazia por engano. **Corrigido pelo líder técnico:** `git switch main` e `git pull
  --ff-only` antes, com o motivo. Na 5.5, o líder técnico compara também `git rev-parse main` com
  `git ls-remote origin refs/heads/main` antes do `git diff --stat main..<commit>`.
- **R2** · RP-12 · a versão final de `reflow.spec.ts` e `navegadores.spec.ts` não é a vista
  vermelha (7 e 2 linhas entraram depois). **Com o `qa-acessibilidade`, passagem 3.**
- **R3** · `garantias-da-inicial.md:41` e `:54` · a Q16 atribuída às linhas erradas (o `:131` e o
  `:186` eram os testes "os botões do hero" e "o quadro da foto e as borboletas"). No conteúdo, a
  Q16 está intacta: `git diff -U0 main -- tests/e2e/pagina-inicial.spec.ts` começa em `@@ -421 +421
  @@`, depois da linha 405 (líder técnico). **Rótulos com o `qa-acessibilidade`, passagem 3.**
- **R4** · `ListaDeContatos.test.tsx`, o caso "a composição da inicial em cartão" nunca ficou
  vermelho. **Com o `qa-acessibilidade`, passagem 3.**
- **R5** · `docs/SEGURANCA.md` §5 citava `scripts/verificar-navegador.mjs:10`. **Corrigido:** `:22`,
  uma vez por navegador.
- **R6** · "criar outro revoga o anterior" como fato no README, no plano e na §3 do `SEGURANCA.md`.
  **Corrigido:** nos três, "veio do briefing e não foi conferido".
- **R7** · a §7 do `SEGURANCA.md` ganhou parágrafo e tabela, com a linha do Chromium, que a decisão
  não pedia. **Fica como está, declarado como desvio na seção 5 da entrega.**
- **R8** · `README.md`, a tabela dizia que o `test:e2e` roda "nas 7 larguras". **Corrigido:** "7
  larguras no Chromium, WebKit em 390 e 1280, janelas de 320 e 640".
- **Observação** · `reflow.spec.ts` não detecta corte pela borda esquerda ou de cima de um ancestral
  dentro da janela (o D5 tem a mesma lacuna). **Declarada como não medida, destino `lancamento-r1`,
  pelo `qa-acessibilidade`.**

Depois das correções: `npx prettier --check` nos três documentos, `All matched files use Prettier
code style!`; `git diff --numstat main` `39 3` no README, `3 3` no plano e `35 10` no
`SEGURANCA.md`. O `revisor` e o `guardiao-appsec` rodam de novo, cada um numa invocação nova.

Passagem 2, 11/12/2026, invocação nova. O agente leu o relatório numa leitura só e a seção da
passagem 1 veio junto; declara que não usou o conteúdo dela. **Aprovado com ressalva**, 0
bloqueante, 7 ressalvas; nenhuma asserção afrouxada, listas de exceção vazias. Conferiu 17 arquivos
(não o `.openspec.yaml`), 8 critérios e 9 regras; 122 de 122 garantias; os rótulos da Q16 corretos;
as 14 demonstrações pelo relatório e as 2 da versão final nos logs; as duas metades da
verificação 3; o reflow de acordo com o D5. Não conferiu: o "antes" das garantias contra o arquivo
de 1.802 linhas (em particular se a garantia 37, a cor do lema depois do `compor`, comparava igual
antes), `git diff`, `numstat`, o CI, o P23, o roteiro devolvido, os PNG.

1. `README.md` e `SEGURANCA.md` §3: "o link continua o mesmo" depois de atualizar e "o link vale
   até ser trocado" como fato. **Corrigido pelo líder técnico:** os dois marcados como não
   conferidos; o README manda conferir numa janela anônima na primeira atualização.
2. `README.md`: `git merge --no-ff main` sem `-m` abria o editor. **Corrigido:** `-m "chore:
   atualiza a homologacao com a main"`.
3. `navegadores.spec.ts`: no WebKit, a rolagem e o axe com o menu aberto nunca vistos vermelhos.
   **Com o `qa-acessibilidade`, passagem 4.**
4. `tasks.md` 5.2 marcada sem o tempo ao lado do da `main`. **Corrigido:** a comparação na seção
   do líder técnico, com o que não foi medido.
5. 1.1: 3 linhas removidas no README, duas fora da seção de publicação. **Declarado como desvio na
   seção 5 da entrega.**
6. `verificar-navegador.mjs` também roda antes dos dois `prints:*`, que só usam o Chromium, e agora
   pede o WebKit. **Declarado no README** (o `package.json` está fora do escopo da change).
7. Conferência de escopo sem a passagem 3 do `qa-acessibilidade` e a do `guardiao-visual`.
   **Corrigido** na seção do líder técnico.

Esta é a segunda rodada em que o `revisor` pede correção: se pedir de novo na terceira, o líder
técnico para e leva ao Gabriel.

Passagem 3, 11/12/2026, invocação nova, sem as seções `## revisor` e `## guardiao-appsec`.
**Aprovado com ressalva**, 0 bloqueante, 8 ressalvas. 17 de 18 arquivos (não o `.openspec.yaml`);
122 de 122 garantias, nenhum limiar baixado (4,5, 3, 44 px, `> 20`, `2 de 2`, `toHaveLength(2)`);
`anelNoPixel` 0; rótulos da Q16 nos cabeçalhos do T3 e do T4; 1633 + 338 + 62 = 2033; critérios 1,
2, 3, 5 e 8 cumpridos, 6 espera a 5.3, 4 e 7 esperam a 5.5. Não conferiu: o `git diff` linha a
linha, nenhuma execução, os pixels, o CI, o P23, o roteiro devolvido.

1. `pagina-inicial.spec.ts` (`:447-465`, `:649-704`, `:1077-1201`, `:1284-1290`): verificações
   reescritas no enxugamento (a cor do lema pelo `compor`, as tabelas de trechos, `estadosDe`, o
   anel contra cartão e círculo) nunca vistas vermelhas, e não declaradas.
2. `reflow.spec.ts` (reticências e limite de linhas; o caminho da exceção) e `navegadores.spec.ts`
   (status, endereço final e h1 da raiz; a contagem do menu): nunca vistos vermelhos, não
   declarados.
3. A busca da 5.3 só no relatório. **Já resolvida** pela passagem 6 do `especificador`, que o
   agente não viu (rodaram em paralelo): a 5.3 busca na árvore inteira.
4. A busca acharia o próprio comando transcrito. **Já resolvida:** o padrão exige letra, número, `_`
   ou `-` depois do igual; a busca na árvore inteira dá código 1 com o comando escrito na 5.3.
5. `reflow.spec.ts:211-266`: o corte só quando o texto passa da caixa do ancestral é decisão do
   agente, mais estrita que o D5 literal, e o D5 não foi atualizado: desvio da seção 5.
6. `reflow.spec.ts:449-460`: nenhuma asserção cobra o menu aberto nas 6 páginas; se o rótulo do
   botão mudar, as 12 medidas somem sem vermelho (o `navegadores.spec.ts` tem essa proteção).
7. `SEGURANCA.md` §7: tabela com a linha do Chromium, não pedida (desvio); a origem no CI vista só
   no Windows, sem a marca de não conferida.
8. README, plano e `SEGURANCA.md` §3: o alcance da Standard Protection ("um domínio de homologação
   também pediria login") como fato, sem fonte.

**Terceira rodada do `revisor` com pedido de correção: o líder técnico parou e levou ao Gabriel
(Q8), sem corrigir.**

Passagem 4, 11/12/2026, invocação nova, autorizada pelo Gabriel só sobre o diff contra `ede5c7a`.
**Aprovado com ressalva**, 0 bloqueante, 1 ressalva e 1 observação. Conferiu os 7 arquivos da
rodada e os 6 pontos do pedido: a asserção do menu (14 linhas novas, nenhuma antiga tirada; a
demonstração com violação real no spec, `Expected: 6 / Received: 0` nas duas janelas, verde com
`sha256sum -c` OK); as declarações das ressalvas 1, 2, 5, 7 e 8, contra o código; a fonte da Vercel
nos cinco lugares, atribuída ao Gabriel, sem dizer que o líder técnico a abriu; a nota do D5; a §7;
nada afrouxado. Não conferiu: o diff por terminal, o Prettier final, a página da Vercel, as
palavras exatas da passagem 3.

- **R1** · `design.md:159-160` e a declaração da ressalva 5 deste relatório · dizem "uma condição a
  mais", mas o código (`reflow.spec.ts:254-257`) estreita a medida por duas: o texto passa da caixa
  do ancestral, **e** o transbordo está no mesmo eixo que esconde (o D5 literal aceita esconder num
  eixo e transbordar em qualquer um); o sentido do efeito está certo, mas o desvio aparece menor do
  que é · princípio 10.
- **Observação** · `reflow.spec.ts:17-19` e `design.md:146` ainda dizem "onde o botão do menu
  existe", e desde a Q8 (a) a falta do botão numa das 6 páginas reprova.

**Pedido de correção na rodada limitada: pela ordem do Gabriel ("se algum dos dois pedir outra
correção, pare e traga"), o líder técnico não corrigiu e levou ao Gabriel (Q10).**

## guardiao-appsec

O guardião não escreve: o líder técnico registra o relatório em uma tela por passagem, com a lista
de achados inteira; a saída de comando e o aceite do Gabriel vão literais.

### Passagem 1, 11/12/2026 (levantamento)

- **Veredito:** APROVADO COM RESSALVAS, provisório até as saídas dos pedidos · bloqueante 0 · alta
  0 · média 1 · baixa 2 · informativa 1 · conferência **completa** (passo 1 da conferência
  proporcional; o diff toca `.github/`, `scripts/`, os dois documentos e as specs delta). Não abriu
  o `relatorio.md` (regra do agente); conferiu as decisões pela proposta e pela §7. 18 arquivos: 13
  lidos inteiros, 4 por busca e trecho, 1 não aberto. AS-03, AS-05, AS-06, AS-10 a AS-14, AS-16 e
  AS-17 não se aplicam; AS-04, AS-07 e AS-08 sem achado; AS-09 sem achado fora o A3 (`permissions:
  contents: read`, sem `pull_request_target`, `execFileSync` com constante).
- **Achados:**
  - **A1 · AS-01 (com AS-02) · média · confirmado** · `SEGURANCA.md` §3 e §5 ("Segredo nunca é
    transcrito", a busca antes do envio), `tasks.md` 4.2 e 5.3, `proposal.md`, `roteiro-manual.md`,
    `README.md` · o link compartilhável funciona como credencial e nenhuma regra o trata como
    segredo; o fluxo o leva perto do repositório (o roteiro entregue "com o link", o resultado
    transcrito literal) · cenário: o link vai literal ao `relatorio.md`, ao repositório público, e
    qualquer pessoa vê o site antes do lançamento, `/vitrine` inclusive · critério: (1) a §5 nomeia o
    link como segredo, mascarado; (2) tarefas 4.2 e 5.3 e o roteiro dizem que ele vai fora do
    repositório e o relatório registra só que foi usado; (3) busca por `_vercel_share` com código 1
    em cada arquivo da change antes de cada commit; (4) o meio de revogar conferido com data, ou
    declarado "não conferido" com o que fazer se vazar, e a spec `publicacao-do-site` e o README
    dizendo o mesmo.
  - **A2 · AS-15 · baixa · confirmado** · `SEGURANCA.md` §5, "O commit da prévia" · o critério do
    commit certo na homologação só existe no `design.md`, que vai para o archive · cenário: a
    `release/1.0.0` atrás da `main` e o P23 medindo um build antigo · critério: a §5 diz que o
    commit certo é o de `ls-remote origin refs/heads/release/1.0.0`, com `git diff --stat
    main..<commit>` vazio, conferido antes do `curl`.
  - **A3 · AS-09 · baixa · hipótese** · `ci.yml` (CI só em PR e push na `main`), `README.md` · a
    `release/1.0.0` recebe push sem PR nem CI · cenário: uma conta com escrita muda a branch e a liga
    vê pelo link em que confia · critério: regra de proteção registrada pelo Gabriel, ou comparação
    com a `main` escrita no README, a cada atualização e antes de mandar o link.
  - **I1 · AS-02 · informativa · confirmado** · `SEGURANCA.md` LB-18 · `/vitrine` alcançável para
    quem tem o link; já aceito com prazo na R1, resolvido pela `lancamento-r1`.
- **Pedidos de comando** (todos em forma da lista fechada; `MSYS_NO_PATHCONV=1` não foi preciso,
  nenhum texto começa com `/`). Registro prévio da linha do `.env`, por contagem, sem ler o valor
  (`grep -c` sobre a linha): linhas com o nome `1` · aspas, `#`, espaço ou tab logo depois do `=` ou
  valor vazio `0` · aspas em qualquer lugar `0` · espaço ou tab no fim depois de tirar o `\r` `0` ·
  `\r` no fim `1` (esperado).
  - P1 · AS-01 · `git diff main -- 'docs/SEGURANCA.md'` · código 0 · 94 linhas, entregues ao
    guardião por arquivo no scratchpad (`appsec/p1.txt`), sem segredo.
  - P2 a P8 · AS-01 · `git grep -c -a --untracked -e '<texto>' --
    'openspec/changes/homologacao-r1/relatorio.md'` com `_vercel_share`, `eyJ`, `sb_secret_`,
    `sbp_`, `github_pat_`, `ghp_` e `PRIVATE KEY` · código 1 e saída vazia nos 7.
  - P9 · AS-01 · `sed -n 's/^VERCEL_AUTOMATION_BYPASS_SECRET=//p' .env | tr -d '\r\n' | git grep -c
    -a -F --untracked -f -` · código 1 e saída vazia.
- **Correções do líder técnico:** A1 itens 1 e 4 no `SEGURANCA.md` (§3 e "Segredo nunca é
  transcrito", com `_vercel_share` na busca do relatório) e no README ("O link é como uma senha",
  com o que fazer se vazar, declarado não conferido); A2 na §5 ("O commit da prévia"); A3 no README
  (ninguém faz commit direto na `release/1.0.0`; `git fetch origin` e `git diff --stat origin/main
  origin/release/1.0.0` vazio antes de mandar o link). A1 itens 2 e 4 nos artefatos da change e no
  roteiro: com o `especificador`. A1 item 3: na seção 6 da entrega.
- **Riscos aceitos pelo Gabriel:** nenhum.

### Passagem 2, 11/12/2026 (levantamento, invocação nova)

- **Veredito:** APROVADO COM RESSALVAS, provisório · bloqueante 0 · alta 0 · média 1 · baixa 0 ·
  informativa 1 · conferência **completa** (passo 1 confirmado). 17 de 18 arquivos; o
  `relatorio.md` não aberto. Declarou que uma busca sua com glob de exclusão falho mostrou duas
  linhas do relatório, texto de regra, sem segredo, não usadas. AS-03, AS-05, AS-10 a AS-14, AS-16 e
  AS-17 não se aplicam; AS-02, AS-04, AS-06, AS-07, AS-08 e AS-09 sem achado no arquivo; AS-15 não
  verificado (5.5).
- **Achados:**
  - **A1 · AS-01 · média · confirmado** · `tasks.md` 5.3 e `SEGURANCA.md` §5 buscavam o link só no
    relatório, e o roteiro pode voltar preenchido como arquivo · cenário: o roteiro com o link real
    entra no commit, a busca antes do envio não conhece o formato, e o push o publica · critério: a
    busca na árvore inteira, escrita na 5.3 e na §5, com a saída literal. **Corrigido:** §5 (líder
    técnico, no fim de "Segredo nunca é transcrito"), 5.3, D6 e roteiro (`especificador` 6); a busca
    pelo padrão da 5.3 na árvore inteira dá código 1.
  - **A2 · AS-09 · informativa · hipótese** · a `release/1.0.0` recebe push sem CI · critério:
    registrar se ela tem regra de proteção; se não, a comparação com a `main` antes de cada rodada
    de revisão da liga. **README corrigido** ("antes de cada rodada de revisão da liga"); se há regra
    de proteção, só o Gabriel sabe: pedido na entrega.
- **Pedidos de comando** (`MSYS_NO_PATHCONV=1`). Registro da linha do `.env`, por contagem: nome `1`
  · aspas, `#`, espaço ou tab depois do `=` ou vazio `0` · aspas em qualquer lugar `0` · espaço ou
  tab no fim sem o `\r` `0`. `curl --version`: `curl 8.7.1`.
  - P1 a P7 · AS-01 · `git grep -c -a --untracked -e '<texto>' --
    'openspec/changes/homologacao-r1/relatorio.md'`, com os 7 textos do pedido do guardião (o
    parâmetro do link seguido do igual, o começo do cabeçalho do JWT, os prefixos da chave secreta
    e do token pessoal do Supabase e dos dois tokens do GitHub, cada um seguido de um caractere, e a
    linha de abertura da chave PEM; não transcritos aqui para a busca não achar o próprio registro)
    · código 1 e saída vazia nos 7.
  - P8 · AS-01 · precondição: `git rev-parse main` `fff6b9d332d6b43f3e6954e927c5de0184cd6277` igual
    ao `ls-remote origin refs/heads/main`; `git rev-list main..HEAD`: só `67da3bf…` · a segunda forma
    com o segredo, `<rev>` `67da3bfcdf455d0f5a535b7690674826ada7dee5` · código 1, saída vazia.
  - P9 · AS-01 · a terceira forma (árvore) · código 1, saída vazia.
  - P10 · AS-01 · a quarta forma (índice) · código 1, saída vazia.
  - P11 · AS-09 · `git diff main -- '.github/workflows/ci.yml'` · código 0 · 18 linhas: 4 de
    comentário novas e `run: npx playwright install --with-deps chromium` trocado por `... chromium
    webkit`; nada em `permissions`, `on:`, `environment`, `secrets.` ou `uses:`.
  - P12 · AS-09 · `git diff main -- 'docs/SEGURANCA.md'` · código 0 · 127 linhas, em arquivo no
    scratchpad (`appsec/p12.txt`), para a invocação de decisão.
  - P13 · AS-02 · `curl` sem segredo na raiz da homologação · **adiado para a 5.5**: o `<endereço>`
    da prévia exige o host que o painel da Vercel mostra para a branch, e só o Gabriel vê o painel.
  - Fora da lista, por obrigação da §5: `git grep -c --untracked -e
    'VERCEL_AUTOMATION_BYPASS_SECRET' -- . ':!docs' ':!openspec' ':!README.md' ':!.env.example'` ·
    código 1, saída vazia.
- **Invocação de decisão:** depois da Q8 do Gabriel e das correções que ela pedir, numa invocação
  nova, com estas saídas rodadas de novo.
- **Riscos aceitos pelo Gabriel:** nenhum.

### Decisão, 11/12/2026 (invocação nova, só o diff contra `ede5c7a`, autorizada pelo Gabriel)

- **Veredito:** **APROVADO** · bloqueante 0 · alta 0 · média 0 · baixa 0 · informativa 2 ·
  conferência **completa** (classificação confirmada). Nenhum ponto da rodada pede correção. O A1
  da passagem 2 está corrigido e conferido (§5, 5.3, D6; busca na árvore inteira com código 1).
  Leu 6 dos 7 arquivos da rodada (o relatório só por comando). AS-01, AS-02, AS-04, AS-07 sem
  achado; AS-03, AS-05, AS-06, AS-08, AS-10 a AS-14, AS-16 e AS-17 não se aplicam; AS-09 com o A3.
  Sobre as linhas 661 e 662: a explicação se sustenta, porque só os dois textos literais casaram, e
  os outros cinco são expressões regulares, que não casam consigo mesmas.
- **Achados abertos:**
  - **A2 · AS-09 · informativa · hipótese** · `README.md:234-244` · push direto na `release/1.0.0`
    sem PR, sem CI e sem guardião, visto pela liga pelo link · critério: a resposta do Gabriel sobre
    a regra de proteção registrada no relatório; sem regra, a comparação com a `main` continua
    obrigatória antes de cada rodada. **Resposta do Gabriel pendente.**
  - **A3 · AS-09 · informativa · confirmado** (confirmada a falta de conferência) ·
    `SEGURANCA.md:813`, `ci.yml:135` · origem do WebKit no CI não conferida; o job não tem segredo,
    então o dano seria resultado de teste falsificado · critério: na 5.5, o líder técnico registra o
    host do download que o passo "Instalar o navegador do Playwright" imprime na execução do PR, com
    o número dela, e a linha da §7 passa a "conferida" ou continua "não conferida".
- **Pedidos de comando:** nenhum novo.
- **Não verificado:** AS-15 (o P23 na 5.5); P13, o `curl` sem segredo na raiz da homologação (5.5):
  a resposta precisa ser a de autenticação da hospedagem; 200 com a página é achado alto e
  confirmado de AS-02, e o líder técnico para antes do merge; a frase da documentação da Vercel
  (sem rede; quem a prova é o P13).
- **Riscos aceitos pelo Gabriel:** nenhum. LB-07 no prazo, não tocado.

## Líder técnico — conferência de escopo

Escopo de escrita é instrução, não trava: depois de cada passagem, o `git status` só pode mostrar
arquivos do escopo daquele agente. Escopos esperados — `especificador` `openspec/` ·
`dev-frontend` `src/` · `dev-dados` `src/` e `supabase/` · `guardiao-visual` prints da change ·
`qa-acessibilidade` `tests/` · `revisor` nenhum · `guardiao-appsec` nenhum.

Escopos desta change, com as exceções aprovadas no Portão 1 (D1): `especificador` só
`openspec/changes/homologacao-r1/` · `qa-acessibilidade` `tests/e2e/`, os 4 testes de `src/` (não
usados), alterações temporárias em `src/` e `roteiro-manual.md` e `garantias-da-inicial.md` ·
`dev-frontend` `playwright.config.ts`, `.github/workflows/ci.yml` e
`scripts/verificar-navegador.mjs` · líder técnico `docs/PLANO-DE-DESENVOLVIMENTO.md`,
`docs/SEGURANCA.md`, `README.md` e este relatório.

- **Arquivos fora do escopo, por agente:** nenhum em nenhuma passagem.
- **Antes e depois de cada passagem** (índice vazio antes e depois de todas; conferência do ambiente
  com código 0 depois de todas: 20 comparados, 20 iguais, 0 diferentes):

  | Passagem | HEAD antes → depois | `rev-list --all` | `ls-remote` |
  | --- | --- | --- | --- |
  | `especificador` 1 e correção (proposta, sobre a `main`) | `fff6b9d` → `fff6b9d` | 133 → 133 | `main` `fff6b9d` → `fff6b9d` |
  | Commit da proposta, pelo Gabriel | `fff6b9d` → `67da3bf` | 133 → 134 | `feat/homologacao-r1` `67da3bf` |
  | `especificador` 2 e 3 (ajuste do Portão 1); `qa-acessibilidade` 1 e 2; `dev-frontend` 1 | `67da3bf` → `67da3bf` em cada uma | 134 → 134 em cada uma | `67da3bf` → `67da3bf` em cada uma |
  | `guardiao-visual` 1; `revisor` 1; `qa-acessibilidade` 3 (conferidos juntos depois da 3, sem passagem entre eles) | `67da3bf` → `67da3bf` | 134 → 134 | `67da3bf` → `67da3bf` |
  | `revisor` 2 e `guardiao-appsec` 1 (em paralelo, só leitura) | `67da3bf` → `67da3bf` | 134 → 134 | `67da3bf` → `67da3bf` |
  | `especificador` 4 e 5 e `qa-acessibilidade` 4 (em paralelo, arquivos diferentes) | `67da3bf` → `67da3bf` | 134 → 134 | `67da3bf` → `67da3bf` |

  Depois desta: `especificador` 4 e 5 mexeram em `tasks.md`, `proposal.md`, `design.md`,
  `specs/publicacao-do-site/spec.md`, `roteiro-manual.md` (58 linhas) e na seção dele;
  `qa-acessibilidade` 4 só na seção dele (`navegadores.spec.ts` com `sha256sum -c` OK); `git grep -c
  --untracked DEMO-RP12 -- src tests/e2e` código 1; `node scripts/validar-specs.mjs` código 0, `15
  passed, 0 failed`.

- **Arquivos por passagem, no `git status`:** `guardiao-visual` 1, `revisor` 1 e 2 e
  `guardiao-appsec` 1: nenhum (as 16 linhas iguais antes e depois) · `qa-acessibilidade` 3:
  `garantias-da-inicial.md` e a seção dele (os dois specs novos com `sha256sum -c` OK) ·
  `especificador` 2 e 3: `proposal.md`, `design.md`,
  `tasks.md`, `specs/fundacao-e-ci/spec.md` e a seção dele aqui · `qa-acessibilidade` 1:
  `tests/e2e/pagina-inicial.spec.ts`, `garantias-da-inicial.md` e a seção dele · `dev-frontend` 1:
  `playwright.config.ts`, `.github/workflows/ci.yml`, `scripts/verificar-navegador.mjs` e a seção
  dele · `qa-acessibilidade` 2: `tests/e2e/navegadores.spec.ts`, `tests/e2e/reflow.spec.ts`,
  `roteiro-manual.md` e a seção dele. `git diff --quiet main -- src`: 0 depois de cada uma.

## Líder técnico — tarefas 1.1 e 1.2, o WebKit e a 5.2

**Download do WebKit (autorizado pelo Gabriel no Portão 1):** `npx --no-install playwright install
webkit`, código 0: `Downloading WebKit 26.5 (playwright webkit v2336) from
https://cdn.playwright.dev/dbazure/download/playwright/builds/webkit/2336/webkit-win64.zip` · 59,6 MiB
· `downloaded to C:\Users\gabri\AppData\Local\ms-playwright\webkit-2336`. Playwright 1.62.1 no
`package-lock.json` (`@playwright/test` e `playwright-core`). A origem está no `SEGURANCA.md` §7,
"Binários fora do repositório", fora do total de 127 rastreados; a linha do Chromium entrou junto,
pela mesma razão, sem data de origem conhecida na máquina.

**1.1** (`PLANO-DE-DESENVOLVIMENTO.md` e `README.md`): `grep -c -F 'link compartilhável'` no plano dá
2 · `'pelo link de prévia'` 0 · `'num endereço próprio'` 0 · `git diff --numstat main --
docs/PLANO-DE-DESENVOLVIMENTO.md` `3 3` (a §6, a linha 10 da R1 e o §10 item 2) · `grep -c -F
'release/1.0.0' README.md` 3 · `git diff --numstat main -- README.md` `32 2`: as 2 linhas removidas
são a do navegador em "Como testar" e a primeira frase de "Como publicar" ("Nao ha passo manual"
passou a "Nao ha passo manual para a producao"); o resto é a subseção nova "A homologação". **Não
conferido:** o nome do botão de compartilhar no painel da Vercel; o README diz que pode mudar.

**1.2** (`SEGURANCA.md`): `grep -c -F 'portal-liacup-git-release-100-liacup1.vercel.app'` 1 ·
`'homologacao-r1'` 5 · `'Total: 127 arquivos'` 1 · `git diff --numstat main -- docs/SEGURANCA.md`
`32 8`, no cabeçalho (versão 3.7), na §3 da R1 (a linha "Desde a `homologacao-r1`"), na §5 (a regra
do `<host>`, o `<endereço>` com a homologação e "um dos cinco" no lugar de "um dos quatro") e na §7
(só o parágrafo e a tabela dos binários fora do repositório). As formas da lista fechada não perderam
condição: a única linha de forma alterada é a do `<host>`, que ganhou a homologação e a retirada dos
caracteres fora de `[a-z0-9-]`, mantendo os 63 caracteres, a recusa antes de qualquer outra
conferência e a comparação letra por letra com o painel. `npx prettier --check` nos três documentos:
`All matched files use Prettier code style!`

**5.2, a parte sem servidor:** `test -e .npmrc` código 1 · `npm run verificar` código 0 (última
linha: `529 arquivo(s) varridos, 118 deles entregues ao navegador: nenhuma ocorrencia do valor nem do
nome da chave de servico.`) · `npm test` código 0, `Test Files 25 passed (25)`, `Tests 441 passed
(441)` · `git diff --exit-code main -- src ':(exclude)src/**/*.test.ts' ':(exclude)src/**/*.test.tsx'
public next.config.ts src/proxy.ts lighthouserc.json package.json package-lock.json
docs/conteudo-institucional.md docs/REFERENCIA-VISUAL.md docs/PADROES-DE-CODIGO.md docs/constitution.md
openspec/specs` código 0 · `git diff -G 'process\.env|NEXT_PUBLIC_' --name-only main` só acha
`openspec/changes/homologacao-r1/tasks.md` (o texto da tarefa 5.2 cita o padrão); nos 4 não
rastreados, `git grep -c --untracked` código 1. A suíte e2e inteira foi rodada pelo
`qa-acessibilidade` (passagem 2): código 0, 579 passaram, 18 pulados, `2.0m`. **Ao lado do da
`main`:** a última suíte inteira registrada sobre o conteúdo da `main` é a da `respostas-da-liga`
(relatório arquivado, passagem final do `qa-acessibilidade`): `581 passed · 0 skipped` em 1,7 min.
A diferença, 0,3 min, vem do WebKit (`2 passed (35.9s)` sozinho) e do reflow (`2 passed (26.3s)`),
menos o teste da ordem, que caiu de 49 para 7 aberturas. **Não medido:** as duas suítes na mesma
máquina e na mesma hora; o agente não troca de branch, e a da `main` não foi rodada de novo.

**5.2, com servidor (depois do `guardiao-visual`, portas livres):** `npm run build` código 0 ·
`npm run test:desempenho` código 0: `[desempenho · site publicado] páginas medidas: 6 de 6 pedidas`,
as 6 rotas com `desempenho 100, acessibilidade 100, SEO 100` nas 3 rodadas;
`[desempenho · site não publicado] páginas medidas: 1 de 1 pedidas`, `/` com `desempenho 100,
acessibilidade 100, SEO 92 (SEO só impresso neste modo, sem mínimo)` nas 3.

## Líder técnico — declarações da Q8 (a), rodada limitada, 11/12/2026

Pela Q8 (a), as ressalvas 1, 2, 5, 7 e 8 da passagem 3 do `revisor` viram declarações; a 6 vira
código (a asserção do menu, pelo `qa-acessibilidade`, passagem 5); a 3 e a 4 já estavam resolvidas.

- **Não medido (ressalva 1):** no enxugamento do `tests/e2e/pagina-inicial.spec.ts`, as formas
  reescritas destas verificações não foram vistas vermelhas: a cor do lema comparada depois do
  `compor` (`:447-465`), as tabelas de trechos (`:649-704`), o `estadosDe` (`:1077-1201`) e os pares
  do anel contra cartão e círculo, que mudaram de teste (`:1284-1290`). As 9 demonstrações do D3
  cobrem outras verificações; o limiar de cada uma destas é o de antes (122 de 122, conferido pelo
  `revisor` três vezes), mas a forma nova não foi vista falhar.
- **Não medido (ressalva 2):** no `tests/e2e/reflow.spec.ts`, o ramo das reticências e do limite de
  linhas (`:235-237`) e o caminho da lista de exceção (`:396-431`, hoje vazia); no
  `tests/e2e/navegadores.spec.ts`, o status, o endereço final e o h1 da raiz não publicada
  (`:213-220`). Nenhum foi visto vermelho. (A contagem do menu do `navegadores.spec.ts`, `:282-286`,
  também citada, ficou vermelha na demonstração 2 da passagem 4, com `menu lateral aberto e passado
  no axe em 6 páginas · violações dentro dele: 12`; a contagem de páginas em si, não.)
- **Desvio (ressalva 5; completado pela Q10):** a leitura do corte no reflow foi decidida pelo
  agente e exige **duas** condições a mais que o D5 literal, no ancestral que esconde o excesso
  (`reflow.spec.ts:254-257`): (i) o próprio texto passa da caixa do ancestral, nesse mesmo eixo;
  (ii) o ancestral transborda no mesmo eixo em que esconde (esconde em x e transborda em x, ou o
  mesmo em y), quando
  o D5 literal aceitava esconder num eixo e transbordar em qualquer um. Por isso conta **menos**
  casos como corte (os 4 ancestrais só com decoração
  `aria-hidden` são contados e impressos à parte); declarada no D5 pelo `especificador` e na seção
  5 da entrega.
- **Desvio (ressalva 7):** a §7 do `SEGURANCA.md` entrou como tabela, com a linha do Chromium, em
  vez de só um parágrafo; a origem do WebKit no CI ficou marcada como não conferida (vista só no
  download da máquina, no Windows).
- **Fonte (ressalva 8):** a frase da Standard Protection agora cita a documentação da Vercel,
  _Deployment Protection_, no README, no plano e no `SEGURANCA.md` §3 (líder técnico) e na proposta
  e no design (`especificador`). Pela decisão do Gabriel sobre a Q10, registrada como **conferida
  pelo gestor em 10/12/2026**; o líder técnico não a abriu.

**Buscas para a decisão do guardião, sobre a árvore de `ede5c7a` mais esta rodada:** na primeira
execução, 2 dos 7 textos casaram 1 vez cada no `relatorio.md` (código 0). O líder técnico localizou
só o número da linha (`git grep -n` cortado em `arquivo:linha`, sem o conteúdo): linhas 661 e 662,
o registro que ele mesmo fez dos textos do pedido P1 a P7 da passagem 2 do guardião, sem segredo.
Reescreveu o registro sem os padrões literais e rodou de novo: código 1 e saída vazia nos 7. Na
mesma rodada: link na árvore inteira, código 1; segunda forma com o segredo em `ede5c7a` e em
`67da3bf` (precondição: `main` igual ao remoto, `fff6b9d`), terceira e quarta, código 1 e saída
vazia; o nome da variável fora dos quatro caminhos, código 1.

## Líder técnico — tarefa 5.5, P23 na homologação, 14/12/2026

**Confirmação do Gabriel no painel da Vercel (literal, da mensagem de 14/12/2026):**

> Para a 5.5, prévia da release/1.0.0 conferida pelo Gabriel no painel da Vercel:
>
> - domínio: portal-liacup-git-release-100-liacup1.vercel.app
> - commit: 132e5c5aef6a63796588ecf3e34a3c6875745f49

**Precondições, antes de ler o segredo** (`MSYS_NO_PATHCONV=1`): host montado pela regra da §5 a
partir de `release/1.0.0` (minúsculas, `/` por `-`, fora de `[a-z0-9-]` tirado):
`portal-liacup-git-release-100-liacup1.vercel.app`, igual letra por letra ao do painel; rótulo de 37
caracteres, 0 fora do padrão. Commit do painel igual ao `git ls-remote origin
refs/heads/release/1.0.0` (`132e5c5aef6a63796588ecf3e34a3c6875745f49`). `git rev-parse main`
`fff6b9d332d6b43f3e6954e927c5de0184cd6277`, igual ao `ls-remote origin refs/heads/main`; `git diff
--stat main..132e5c5aef6a63796588ecf3e34a3c6875745f49` vazio, código 0. `curl 8.7.1`. Linha do
`.env` por contagem: nome 1 · aspas, `#`, espaço ou tab depois do `=` ou vazio 0 · aspas em qualquer
lugar 0 · espaço ou tab no fim sem o `\r` 0. As 6 rotas existem como página estática em `src/app/`.

**Primeira forma, com o segredo, `curl -q -sS -I --max-time 20 --proto =https -H @-
'https://portal-liacup-git-release-100-liacup1.vercel.app<rota>'`** (linhas de status, `Location`,
`X-Matched-Path`, `X-Robots-Tag` e `Set-Cookie`, literais; nenhum `Set-Cookie` nem `Location`):

| Rota | Código | Resposta |
| --- | --- | --- |
| `/` | 0 | `HTTP/1.1 200 OK` · `X-Matched-Path: /` · `X-Robots-Tag: noindex` |
| `/processo-seletivo` | 0 | `HTTP/1.1 200 OK` · `X-Matched-Path: /processo-seletivo` · `X-Robots-Tag: noindex` |
| `/sobre` | 0 | `HTTP/1.1 200 OK` · `X-Matched-Path: /sobre` · `X-Robots-Tag: noindex` |
| `/projetos` | 0 | `HTTP/1.1 200 OK` · `X-Matched-Path: /projetos` · `X-Robots-Tag: noindex` |
| `/equipe` | 0 | `HTTP/1.1 200 OK` · `X-Matched-Path: /equipe` · `X-Robots-Tag: noindex` |
| `/contato` | 0 | `HTTP/1.1 200 OK` · `X-Matched-Path: /contato` · `X-Robots-Tag: noindex` |

O valor do segredo nas 6 respostas salvas (`grep -c -F -f -`, pela entrada padrão): 0 em cada,
código 1.

**Sem o segredo, `curl -q -sS -I --max-time 20 --proto =https '<endereço>'`** (o P13 do guardião e
a produção; parâmetros do `Location` e valor do cookie omitidos):

| Endereço | Código | Resposta |
| --- | --- | --- |
| `https://portal-liacup-git-release-100-liacup1.vercel.app/` | 0 | `HTTP/1.1 302 Found` · `Location: https://vercel.com/sso-api?[parâmetros omitidos]` · `Set-Cookie: _vercel_sso_nonce=[MASCARADO]; …` · `X-Robots-Tag: noindex` · sem `X-Matched-Path` |
| `https://www.liacup.com.br/em-construcao` | 0 | `HTTP/1.1 200 OK` · `X-Matched-Path: /em-construcao` |
| `https://www.liacup.com.br/sobre` | 0 | `HTTP/1.1 307 Temporary Redirect` · `Location: /` |
| `https://www.liacup.com.br/` | 0 | `HTTP/1.1 200 OK` · `X-Matched-Path: /em-construcao` |

A homologação sem o link pede login (a resposta é a da autenticação da Vercel, não a página): o P13
passa, e o AS-02 da homologação fica verificado. A produção segue com a página em construção.

**Formas 2 a 4** (precondição: `main` igual ao remoto, `fff6b9d`): segunda forma em `df6312c`,
`ede5c7a` e `67da3bf`, código 1 e saída vazia nos três; terceira (árvore) e quarta (índice), código
1 e saída vazia. O nome da variável fora dos quatro caminhos: código 1, saída vazia.

**Ainda não medido:** o tempo do job `Verificacoes`, do passo de instalar o navegador e do e2e, e o
host do download do WebKit no CI (A3 do guardião). A API pública do GitHub não tem execução na
branch (`total 0` para `feat/homologacao-r1`), porque o CI roda em PR e o PR ainda não existe. Ficam
para depois do PR, registrados na pasta arquivada e commitados antes do merge, como a
`respostas-da-liga` fez com o P23 dela (`23a1cb4`). Uma recusa da barreira nesta tarefa: a leitura
do endereço do remoto pelo Git (operação fora da lista de leitura); não contornada, e o nome do
repositório veio do README. Uma segunda recusa: o texto deste registro, gravado primeiro por
heredoc, citava essa leitura; foi gravado pelo Edit.

**5.4:** o `revisor` aprovou com ressalva (passagem 4) e o `guardiao-appsec` deu APROVADO na
decisão; as correções de texto da Q10 ficaram sem nova passagem, por decisão do Gabriel.

## Líder técnico — tarefa 5.5, o custo real da Q1 no CI, 15/12/2026

Execução do PR: **49424748418** (workflow CI, `pull_request`, commit `903aecc`, começou
2026-12-14T23:59:26Z, terminou 2026-12-15T00:09:53Z, `success`). Tempos lidos pela API pública do
GitHub (`actions/runs/<id>/jobs`, código 0), de `started_at` a `completed_at`, ao lado da execução
de referência 48686598946 (PR da `respostas-da-liga`):

| Medida | 48686598946 (antes) | 49424748418 (esta change) | Diferença |
| --- | --- | --- | --- |
| Job `Verificacoes` | 11,1 min | 10,4 min | −0,7 min |
| Passo "Instalar dependencias" | 1,0 min | 0,7 min | −0,3 min |
| Passo "Instalar o navegador do Playwright" | 0,4 min | 1,2 min | +0,8 min |
| Passo "Testes de ponta a ponta" | 4,6 min | 3,7 min | −0,9 min |

O WebKit custou 0,8 min no passo de instalar; o e2e ficou 0,9 min mais curto, mesmo com os dois
projetos do WebKit e o reflow, pelo enxugamento do spec da inicial (o teste da ordem de 49 para 7
aberturas). O job inteiro ficou 0,7 min mais curto. Os outros três jobs (`Build para a barreira da
chave`, `Chave fora do pacote`, `Tipos do banco`) foram pulados nas duas, como em todo PR. Uma
execução de cada lado: a variação entre execuções do mesmo código não foi medida.

**A3 do guardião (host do download do WebKit no CI): continua não conferido.** O log do job
(`actions/jobs/152134081785/logs`) pede direito de administrador na API pública: `403`, `"Must have
admin rights to Repository."`. Pelo critério do A3, a linha da §7 do `SEGURANCA.md` continua "não
conferida", como já está; nenhuma das duas formas tira o registro da §7. O Gabriel pode ler a linha
`Downloading WebKit ... from ...` do passo "Instalar o navegador do Playwright" na página da
execução 49424748418, se quiser fechá-lo numa change futura.

**5.5 marcada:** o P23 nas seis rotas, o `curl` sem o segredo, a produção, as formas 2 a 4 e os
tempos do CI estão registrados; o host do download fica declarado não conferido.
