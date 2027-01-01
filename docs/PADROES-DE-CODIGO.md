# Padrões de código — Portal LIACUP

**Versão 2 · 1º de setembro de 2026 · §1 atualizada em 31/12/2026, e §4, em 01/01/2027**
Este documento existe porque "bem componentizado" e "boas práticas" são frases que não se verificam. Aqui elas viram regra checável. O `design.md` de toda change segue este arquivo, e o checklist de validação cobra o cumprimento.

O princípio por trás de tudo: **um estudante de saúde, daqui a dois anos, sem nos conhecer, precisa conseguir abrir este código e entender.** Quando uma regra abaixo parecer excessiva, é essa a pergunta que a justifica.

---

## 1. Estrutura de pastas

```
src/
  app/                      Rotas do Next.js. Só composição e carregamento de dados.
    (site)/                 Site público
    (painel)/               Painel administrativo
    (interno)/              Ferramentas internas, nao publicas (ex.: vitrine do design system)
    api/                    Rotas de servidor
  componentes/
    ui/                     Blocos base, sem nenhuma regra de negócio
                            Botao, Campo, Cartao, Tag, Dialogo, Aviso, Abas
    layout/                 Cabecalho, Rodape, MenuMobile, ShellPainel
    padroes/                Composições reutilizáveis
                            ListaDeCartoes, TabelaResponsiva, EstadoVazio, Paginacao; e as peças comuns das seções do
                            painel: ListaComBusca, FormularioDoPainel, CartaoDeSalvar, LeituraDoArquivado, AvisoDoEnvio,
                            AcoesDaSituacao, FormularioDaSituacao e QuadroDaConfirmacao
  features/                 Uma pasta por domínio do produto
    noticias/
      componentes/          Componentes que só fazem sentido em notícias
      dados.ts              Toda leitura e escrita no banco
      acoes.ts              As ações de servidor, quando a tela grava: a guarda, a origem, a conferência e o banco
      conteudo.ts           Os textos da tela, num lugar só
      tipos.ts              Tipos do domínio
      regras.ts             Regra de negócio pura, testável sem banco
    eventos/  equipe/  materiais/  galeria/  mensagens/  ...
  lib/
    supabase/               Clientes de servidor e de navegador
    email/                  Envio de e-mail, isolado atrás de uma única interface
    utils/                  Funções puras genéricas; o contexto que diz às telas do painel o lado do pedido; e as que leem os
                            cabeçalhos dele, só no servidor: lado-do-pedido.ts e origem-do-pedido.ts
  estilos/
    tokens.css              Única fonte de cor, espaçamento, raio, sombra e tipografia
    global.css
```

Estas pastas completam a árvore, acrescentadas conforme foram sendo necessárias e registradas
aqui em vez de aparecerem sem aviso:

```
tests/e2e/                  Testes de ponta a ponta. Nao pertencem a nenhuma camada de src/
scripts/                    Verificacoes proprias do projeto
public/                     Arquivo estatico. Convencao obrigatoria do Next
supabase/                   Esquema, politicas e dados de exemplo, versionados (F02)
  migrations/               Arquivos numerados, rodam em ordem
tests/politicas/            Testes de politica de acesso: permissao E recusa (F02)
tests/barreiras/            Testes da barreira do Git e da conferencia do ambiente local
.claude/ganchos/            Ganchos do Claude Code; so o Gabriel os altera (SEGURANCA.md §5)
```

**Regra de dependência entre camadas** — vale mais que a estrutura em si:

| Camada | Pode importar de | Nunca importa de |
|---|---|---|
| `componentes/ui` | `estilos`, `lib/utils` | `features`, `lib/supabase`, `app` |
| `componentes/padroes` | `ui`, `lib/utils` | `features`, `lib/supabase` |
| `componentes/layout` | `ui`, `padroes`, `lib/utils` | `features`, `lib/supabase`, `app` |
| `features/X` | `ui`, `padroes`, `lib` | **outra `features/Y`** |
| `lib` | `lib/utils` | `features`, `componentes`, `app` |
| `app` | tudo | — |

O grupo `(interno)` foi acrescentado em 21/08/2026, na F01. Ele existe porque a vitrine do design system não é página pública nem tela de painel: colocá-la em `(site)` misturaria ferramenta de desenvolvimento com o site que a liga mostra ao público, e a primeira pessoa a listar as páginas do site encontraria uma que não é do site. O que mora em `(interno)` é publicado, mas **não recebe link de nenhuma página pública e não é indexado por buscador**.

Duas features que precisam conversar conversam pela rota que as compõe, não uma dentro da outra. Isso é o que impede o projeto de virar um novelo em seis meses.

A linha do `componentes/layout` foi acrescentada em 21/08/2026. Ela estava faltando: as zonas verificadas cobriam `ui`, `padroes` e `lib`, e `layout` ficava sem restrição nenhuma — um cabeçalho podia importar de `features` e nada barrava. Um cabeçalho não conhece notícia: quem compõe é a rota, que passa por props.

A linha do `lib` foi acrescentada em 20/08/2026: camada de apoio que conhece quem apoia deixa de ser apoio. Estava implícita na tabela e passou a ser explícita depois de aparecer como leitura inferida no contrato de camadas da F00 — regra tem que morar no documento de origem, não só no contrato que a aplica.

Essa regra é **verificada pelo ESLint** (`import/no-restricted-paths`), não pela boa vontade de quem escreve. Violação quebra o CI.

---

## 2. Componentes

### 2.1 Server Component é o padrão

Todo componente nasce como Server Component. `'use client'` só entra quando há estado, evento de usuário ou API do navegador — e sempre **no menor componente possível**.

Errado: marcar a página inteira como cliente porque um botão precisa de `onClick`.
Certo: a página continua no servidor e só o botão é cliente.

### 2.2 Um componente, uma responsabilidade

- Se o nome precisa de "e" para descrever o que ele faz, são dois componentes.
- **Limite de 150 linhas.** Passou disso, quebrar. Não é número mágico, é gatilho de conversa.
- Componente que busca dado **e** desenha tela são dois componentes: um busca, outro recebe por props.

### 2.3 Props

- Sempre tipadas de forma explícita. `any` é proibido, inclusive implícito.
- **Variante em vez de booleanas.** `variante="primario" | "secundario" | "fantasma"`, nunca `ehPrimario` + `ehSecundario` — que permitem estados impossíveis.
- Mais de 7 props é sinal de que falta composição. Prefira `children` e slots.
- Nada de passar prop por mais de dois níveis só para chegar embaixo. Se acontecer, ou compõe diferente, ou usa contexto.
- Toda prop opcional tem valor padrão declarado.

### 2.4 Composição antes de configuração

Um `<Cartao>` que aceita `children` vence um `<Cartao>` com 12 props para cobrir todos os formatos. O segundo cresce para sempre; o primeiro não.

### 2.5 Os componentes de `ui/` são burros de propósito

Eles não sabem o que é uma notícia. Não chamam banco. Não conhecem rota. Recebem props e desenham. É isso que os torna reaproveitáveis e testáveis — e é a diferença entre um design system e uma pasta com arquivos dentro.

### 2.6 Todo componente que mostra dado trata três estados

**Carregando**, **erro** e **vazio**. Os três, sempre, com texto em português que ajude quem está do outro lado. "Nenhuma notícia publicada ainda" é resposta; tela em branco não é.

---

## 3. Estilo

- **Nenhuma cor, espaçamento, raio, sombra ou tamanho de fonte escrito à mão fora de `tokens.css`.** Nada de `#8A5A9E` ou `padding: 13px` dentro de componente — sempre `var(--color-accent)`, `var(--space-3)`.
- Os tokens vêm do `liacup.css` já aprovado. Token novo se cria; token existente não se altera sem passar pelo design.
- Ponto de corte de responsividade só nos valores definidos: 480, 768, 1024 px. Valor solto no meio do caminho é dívida.
- Nada de `!important`, exceto para vencer estilo de terceiro — e com comentário explicando qual.
- Verificação: script no CI procura cor em hexadecimal e medida em pixels fora dos arquivos de token. Achou, falhou.

**Limitação conhecida do verificador, para ninguém perder uma hora achando que quebrou alguma coisa:**
ele varre arquivos `.tsx` inteiros e não distingue valor de estilo de **texto de tela**. Escrever
`16px` dentro de uma frase — numa legenda, num aviso, num rótulo de exemplo — faz o verificador
acusar, mesmo não sendo estilo nenhum.

A saída é escrever a medida em prosa **com espaço**: `16 px`. Isso não colide com o verificador,
porque CSS nunca aceita espaço antes da unidade, e de quebra é a forma tipograficamente correta em
português. Não é gambiarra: é a distinção real entre os dois usos.

Ensinar o verificador a ignorar literais de string em `.tsx` é possível e fica registrado como
melhoria futura — não foi feito na F01 porque a regra do espaço resolve o caso sem tornar o script
mais difícil de ler, e o script ser legível inteiro é o que o mantém confiável.

### 3.1 Fontes de verdade visual e estados interativos

O protótipo completo aprovado governa composição, hierarquia, distribuição visual e identidade das
áreas da página. O `liacup.css` e o ADR-0003 governam somente paleta, tokens e primitivas; o conteúdo
institucional vem de `docs/conteudo-institucional.md`; conflito entre essas fontes é resolvido por
decisão explícita do Gabriel (ADR-0006).

Todo controle interativo precisa declarar e apresentar seus estados aplicáveis: repouso, hover em
dispositivo que suporta hover, pressionado para mouse, caneta e toque, `focus-visible`, desabilitado
e página atual quando também navega. Controles equivalentes — por exemplo, botão e link com aparência
de botão — compartilham o mesmo contrato visual nos estados comuns. Foco permanece distinguível de
hover.

Feedback de hover, pressão ou foco é imediato e não espera rede, lógica assíncrona, navegação
concluída ou animação. A interface continua compreensível sem animação, respeita redução de
movimento e preserva identidade e geometria enquanto fonte, logo ou outro ativo demora a carregar.
Ativo crítico já disponível no projeto é local.

Automação mede estrutura, geometria, acessibilidade e propriedades. Aprovação visual humana mede
composição, hierarquia e acabamento; o CI não a automatiza nem a substitui.

---

## 4. Dados e regra de negócio

- **Acesso ao banco vive só em `features/X/dados.ts`,** ou num `dados-<assunto>.ts` ao lado, quando ele cresce (`dados-da-foto.ts`). Componente nenhum chama Supabase direto.
- Regra de negócio vive em `regras.ts`, como função pura, sem banco e sem React — porque assim ela é testável de verdade.
- **Toda entrada é conferida no servidor, e a tela mostra o erro que ele devolve.** São dois lugares, cada um com a sua parte. O contrato de escrita, `src/lib/supabase/contrato-de-escrita.ts`, diz os campos, os tipos e os tamanhos de cada coleção e é comparado com o banco por teste. O `regras.ts` da feature diz o que só aquela tela pede, como o campo obrigatório e a mensagem de cada campo. A conferência não tem cópia na tela: não há duas regras para divergir. Sem Zod nem outra biblioteca de validação (Q4 (a) da `painel-de-noticias`, gestor, 29/12/2026).
- **Seção nova do painel usa as peças comuns** (`painel-de-eventos`, 31/12/2026): as telas, de `componentes/padroes`; a busca, a contagem, a situação e a versão, de `lib/utils`; a leitura e a gravação com a sessão, de `lib/supabase/conteudo-do-painel.ts`; publicar, tirar do ar, arquivar e restaurar, de `lib/supabase/mudar-pelo-pedido.ts` (`publicar-eventos`); e a gravação de tabela com uma linha só, como o edital e as inscrições, de `lib/supabase/linha-unica.ts`. A feature traz os campos, as regras e os textos dela, e a peça os recebe prontos: nenhuma peça comum sabe de que seção é.
- Escrita passa por Server Action ou rota de API, nunca direto do navegador para o banco.
- Toda consulta traz só as colunas que usa. `select('*')` é preguiça que vira lentidão.
- **Foto enviada por alguém passa por `src/lib/utils/tratar-foto.ts` antes de ser guardada** (`imagem-das-noticias`, 30/12/2026): o formato conferido pelos bytes, a redução e a cópia nova, sem os dados do aparelho. O original nunca é guardado. O caminho de guardar, trocar e apagar é o `dados-da-foto.ts` da feature, e as duas portas que abrem a foto montam a resposta num lugar só, `resposta-da-foto.ts`.
- **PDF enviado por alguém passa por `src/lib/utils/conferir-pdf.ts` antes de ser guardado** (`edital-como-arquivo`, 31/12/2026): é conferido pelos bytes e guardado como veio, com os dados de autor e programa que trouxer, e a tela avisa disso. Ele só sai como anexo, com o nome escolhido pelo portal.
- **O cartão recebe a foto com o endereço pronto,** montado por `endereco-da-foto.ts`: nas páginas do site, com o lado `'site'` escrito; no painel, com o lado do pedido. Ali se usa `<img>`, porque o redimensionador do Next recusa de propósito a foto das notícias (`SEGURANCA.md` §3).

---

## 5. Acessibilidade dentro do componente

Não é etapa de revisão, é parte de escrever o componente:

- Elemento semântico correto. Se clica e navega, é `<a>`; se clica e age, é `<button>`.
- Todo campo tem `<label>` associado por `htmlFor`.
- Ícone sozinho tem `aria-label`; ícone decorativo tem `aria-hidden`.
- Componente interativo funciona por teclado, com foco visível.
- Diálogo prende o foco, fecha no Esc e devolve o foco para quem o abriu.
- Mensagem de erro ou sucesso aparece em região com `aria-live`.

---

## 6. Nomenclatura

- Arquivos de componente em `PascalCase.tsx`; os demais em `kebab-case.ts`.
- Componentes, variáveis, funções e comentários **em português**. Termos técnicos consagrados ficam em inglês (`props`, `hook`, `build`, `deploy`).
- Nome descreve o quê, não o como: `ListaDeNoticias`, não `MapeadorDeArrayDeNoticias`.
- Booleano começa com verbo: `estaCarregando`, `temErro`, `podeEditar`.
- Nada de abreviação inventada. `mensagem`, não `msg`.

---

## 7. Testes

| O quê | Como |
|---|---|
| Componentes de `ui/` | Teste de unidade: renderiza, responde a evento, respeita variantes |
| `regras.ts` de cada feature | Teste de unidade, incluindo os casos de borda |
| Caminho principal de cada feature | Teste de integração |
| Login, publicar, excluir, enviar mensagem | Teste de ponta a ponta (Playwright) |
| Acessibilidade | axe-core rodando dentro do teste de ponta a ponta |
| Responsividade | Playwright em 360, 768 e 1280 px, checando ausência de rolagem horizontal |

Teste não é sobre porcentagem de cobertura. É sobre: **se alguém quebrar isso daqui a um ano, o CI avisa?**

---

## 8. Git

O modelo de branches é **GitHub Flow**, decidido e justificado no
[`ADR-0005`](ADR-0005-modelo-de-branches.md) — que também registra por que o GitFlow foi recusado,
para a pergunta não voltar do zero daqui a seis meses.

- Um grupo de changes, uma branch, **sempre saindo da `main`**, com um nome que diga o conteúdo:
  `feat/r3-noticias-no-painel`. Nunca o nome que a ferramenta sugere, como `claude/project-thread-xxxx`
  (Gabriel, 30/12/2026; o terceiro grupo termina com o nome que tinha).
- Prefixos: `feat/` para feature, `fix/` para defeito, `docs/` para documentação, `chore/` para
  manutenção.
- Commits no padrão `tipo: descrição em português`, no imperativo. O corpo explica **por quê**; o
  diff já diz o quê.
- Pull request descreve o que muda, o que foi testado e como verificar.
- Nada entra na `main` com CI vermelho, e a proteção está **configurada**, não combinada.
- `main` está sempre publicável: é o que a Vercel põe em produção. **Incorporou, está no ar.**
- A branch é **apagada depois de incorporada**.

**Correção urgente**: branch `fix/` a partir da `main`, a menor correção possível, alteração
proposta com `URGENTE` no título, CI verde continua obrigatório, incorporar assim que passar. Nunca
push direto, nunca desligar a proteção, nunca `--no-verify` — se o CI impede a correção de uma
emergência, isso é informação sobre o CI e vira tarefa, não exceção. Procedimento completo no
ADR-0005, seção 2.4. O `revisor` e o `guardiao-appsec` passam pela correção antes do merge, como em
toda change; o ADR-0005 é anterior ao guardião e não se edita.

---

## 8.1 Requisitos permanentes

Regras que valem para **toda** feature, numeradas para que cada spec as **cite** em vez de
redescobri-las. Elas existiam antes desta seção — espalhadas entre a constitution, estes padrões, os
ADRs e o quickstart de quem lembrou. Foi assim que a contagem de dependências, que era FR na F00,
virou evidência de quickstart na F01 e simplesmente não apareceu na F02.

**Como usar**: a spec de cada feature lista os RP que se aplicam. Para os que **não** se aplicam, ela
diz por quê — "nenhuma tela nesta feature" é resposta suficiente para os de interface.

**O que NÃO entra aqui**: regra que valeu para uma feature só. Esta seção perde o sentido se virar
depósito.

| # | Requisito permanente | Origem | Como se verifica |
|---|---|---|---|
| **RP-01** | A contagem de **dependências diretas** é declarada, e cada nova é justificada por escrito na proposta da change **antes** de entrar | F00 FR-025 | Contagem de `dependencies` + `devDependencies`, comparada com a proposta da change |
| **RP-02** | **Zero** valores de cor, espaçamento, raio, sombra ou tipografia escritos à mão fora de `tokens.css` | Seção 3 · F00 FR-010 | `npm run verificar:tokens` |
| **RP-03** | **Nenhum token existente é alterado** sem ADR. Token novo tem **origem nomeada** | ADR-0003 · F01 FR-010 | Diferença do `tokens.css` mostra só linhas acrescentadas |
| **RP-04** | Alvo de toque de **44 px** em todas as larguras | Princípio II · ADR-0004 2.1 | Medição no teste de ponta a ponta, **com o número de elementos medidos** |
| **RP-05** | **Zero** rolagem horizontal em 360, 390, 430, 480, 768, 1024 e 1280 px | Princípio III · checklist C1 | `scrollWidth <= clientWidth` nas sete larguras |
| **RP-06** | Lighthouse **desempenho ≥ 90** e **acessibilidade ≥ 95** | Seção 9 · F00 FR-029 | `npm run test:desempenho`, contra a versão compilada |
| **RP-07** | **Zero** violações do axe-core em toda página entregue | Princípio II · F00 FR-014 | axe dentro do teste de ponta a ponta |
| **RP-08** | Toda diferença em relação ao design aprovado tem **veredito e motivo escrito** | ADR-0004 2.4 | `FIDELIDADE.md` da feature: zero linhas não idênticas sem motivo |
| **RP-09** | Todo valor de contraste **nomeia as duas cores e a superfície** medida | ADR-0003 §4.0 | Leitura: número solto não vale como registro |
| **RP-10** | **Nenhum segredo** no repositório nem no histórico | Princípio IV · F00 FR-023 | Varredura do estado atual e do histórico |
| **RP-11** | Toda tabela nasce com **controle de acesso por linha ativo**, e a política é testada provando que **bloqueia** — não só que permite | Princípio IV · F02 | Suíte de políticas, com o número de células de recusa verificadas |
| **RP-12** | **Verificação que ninguém viu falhar não conta.** Toda verificação nova é demonstrada **falhando** diante de violação real e voltando ao verde. E toda verificação **diz quanto mediu** — arquivos varridos, elementos medidos, células checadas | F00 (V1–V5) · F01 · F02 | Duas execuções registradas com resultados opostos, **e o contador na saída** |
| **RP-13** | **Artefato gerado não entra no controle de versão.** O que sai de um comando — build, cache, relatório, estado local de ferramenta — é reconstruível, difere em cada máquina e conflita em todo merge. Exceção é registrada por nome, e o motivo dela **nomeia o comando que demonstra o que quebra se o arquivo sair** — comando que é **executado quando a exceção entra**. A única exceção sem comando é o gabarito visual (`prototipo/prints/`), aprovado pela liga e versionado por decisão do Gabriel em 18/11/2026: ele só se regera quando o arquivo do protótipo muda | F02 · F03 | `npm run verificar:artefatos` — pergunta ao git o que está **rastreado agora**, não o que o `.gitignore` lista |
| **RP-14** | Toda feature com interface só fecha após portão de fidelidade visual humana: resultado renderizado comparado à referência aprovada, larguras e estados aplicáveis enumerados, diferenças encontradas registradas, diferenças deliberadas justificadas com motivo, **zero diferenças não explicadas** e aprovação nominal: do Gabriel, para página com gabarito do protótipo, com texto da liga ou pedida por ele, e do gestor no Portão 2, para as outras (acordo de autonomia; Q11 (a) da `preparar-lancamento` e Q3 (a) da `limpeza-do-ci-e-processo`, 17/12/2026). Melhoria de interface é sempre do Gabriel (constitution, princípio 4) | ADR-0006 e a emenda de 17/12/2026 | Checklist de validação preenchido, registro de fidelidade com os três contadores e a aprovação de quem esta linha diz registrada antes do fechamento |

**O RP-12 é o que sustenta os outros doze**, e tem duas metades que se completam:

- **vista falhando** — sem isso, uma verificação quebrada e uma satisfeita produzem a mesma saída
  verde. Foi o que a F00 aprendeu com o CI que não checava nada;
- **com contador** — sem isso, **"nada falhou" e "nada foi medido" produzem a mesma saída verde**.
  Foi o que pegou os 20 alvos de toque da F01: o número estava honesto, mas media uma página que não
  mostrava tudo. Um verificador que varre zero arquivos e um que aprova tudo são indistinguíveis sem
  o contador.

**O RP-13 nasceu de uma leitura errada que é a leitura natural.** O `.gitignore` e o rastreamento do
git parecem a mesma coisa e não são: o arquivo diz ao git o que **não acrescentar**, e não tem efeito
nenhum sobre o que **já está** rastreado. Um arquivo que entrou antes da linha continua sendo
versionado a cada commit, com o `.gitignore` parecendo cobri-lo.

Foi assim que `tsconfig.tsbuildinfo` e `supabase/.temp/cli-latest` seguiram versionados depois de as
linhas correspondentes serem escritas. Por isso a verificação não lê o `.gitignore`: ela pergunta ao
git **o que está rastreado agora**, que é a única pergunta cuja resposta não engana.

**A exceção é nominal, e o motivo dela nomeia um comando, salvo o gabarito visual** (emenda de 18/11/2026, change `prototipo-no-repositorio`, decisão do Gabriel na Q2). Hoje são **três**:
`src/lib/supabase/tipos.ts`, porque é o contrato tipado que as features consomem sem acesso ao
banco — e que não fica à deriva, já que **`npm run banco:tipos:check`** regera a partir do esquema e
falha se o versionado divergir. E `prototipo/prints/*.png`, os 23 prints do protótipo aprovado,
saída de `npm run prints:prototipo`. O motivo é o único desta lista que **não é mecânico**: o
gabarito precisa ser visto no GitHub por quem confere o Portão 2 sem rodar comando — o gestor e a
liga. Não fica à deriva porque o design não muda; regerar é decisão, e o diff dos 23 arquivos
aparece inteiro no PR que a tomar. A terceira é `tests/banco/pdf-do-chromium.pdf` (`edital-como-arquivo`,
31/12/2026), saída de `node tests/banco/gerar-pdf-do-chromium.mjs`: sem ele,
**`npx vitest run src/lib/utils/conferir-pdf.test.ts`** falha, visto em 31/12/2026, porque os testes de unidade rodam
sem navegador. O gabarito só se regera quando o arquivo do protótipo muda,
porque regerar em outra máquina altera pixels sem que nada tenha mudado.

### Por que "motivo escrito" não bastava — o requisito pegou a própria exceção

Esta regra tem uma emenda com data, e ela vale mais que o requisito original.

A primeira versão do RP-13 exigia que toda exceção tivesse **motivo escrito**, e trazia **duas**:
a de cima e o `next-env.d.ts`, cujo motivo dizia que tirá-lo quebraria a verificação de tipos num
clone novo, porque o CI roda `verificar:tipos` **antes** do `build`.

Isso tem forma de motivo e não é um. É **previsão**, não medição. Quando alguém finalmente mediu —
escondendo o `.next` **e** o `next-env.d.ts` e rodando `tsc --noEmit` — o resultado foi **código 0**.
O motivo era falso, e a exceção caiu.

É a distinção **configuração contra resultado**, a mesma do RP-12, aplicada à lista de exceções do
próprio requisito que a criou: *"tem motivo escrito"* é configuração e a lista conseguia exigir;
*"o motivo confere"* é resultado, e ela passava verde com ele errado.

Daí a redação atual: **o motivo nomeia o comando que demonstra o que quebra, e esse comando é
executado quando a exceção entra.** Motivo que só descreve uma consequência plausível não é motivo —
é o que sobra quando ninguém mediu.

### O que a remoção do `next-env.d.ts` custou, medido antes de decidir

Tirá-lo do controle de versão cria uma falha de forma cara, e ela foi demonstrada antes de o arquivo
sair. O `next-env.d.ts` traz o `declare module '*.png'` (via `next/image-types/global`). No dia em
que alguém escrever `import logo from './algo.png'`:

| Onde | O que acontece |
| --- | --- |
| Máquina de quem escreveu | **Passa** — um `next dev` ou `next build` já regenerou o arquivo |
| CI, sem defesa | **Vermelho** com `TS2307` apontando o `import` do png, **sem citar** o arquivo que falta |

Verde local, vermelho remoto, mensagem apontando para o lugar errado. Medido: **código 2** sem o
arquivo, **código 0** com ele.

A defesa é `next typegen`, encadeado dentro de `verificar:tipos`. Ele regenera o `next-env.d.ts`
**idêntico**, sem rodar um build inteiro, e por estar no script — e não só num passo do CI — vale
também para quem clona e roda `npm run verificar` na própria máquina. Mover o `verificar:tipos` para
depois do `build` resolveria o CI e deixaria o clone local quebrado; seria a mesma assimetria,
invertida.

### E a garantia tem quem a exercite: `scripts/garantia-de-tipos-do-next.ts`

Essa defesa é um `next typegen &&` — **uma linha**. Apague-a e, na varredura de hoje, **nada fica
vermelho**: não existe no repositório uma única importação estática de imagem, e foi por isso que o
`tsc` passou sem o `next-env.d.ts` nas duas medições que autorizaram removê-lo.

A demonstração de falha (E38) foi feita com um arquivo temporário, que foi apagado. Ela provou que o
modo de falha **existe** e não deixou nada provando que o conserto **continua valendo**.

É a mesma lição que a F02 escreveu, na mesma forma: **teste de recusa não distingue "corretamente
bloqueado" de "quebrado fechado"** — só o de permissão separa os dois. A recusa foi demonstrada e
descartada junto com o temporário; a permissão é este arquivo, e ele é permanente.

Ele faz uma **importação só de tipo** de um `.png`, que depende do `declare module '*.png'` que só o
`next-env.d.ts` traz. `import type` é apagada na compilação: não vira `require`, não entra em pacote,
e nenhum executor de teste precisa saber carregar imagem — o que evitaria o desfecho previsível de o
guarda passar a falhar por um segundo motivo e alguém desligá-lo.

**Limite conhecido, escrito em vez de omitido**: numa máquina onde já se rodou `next dev`, o
`next-env.d.ts` existe em disco mesmo sem o `typegen`, então a regressão pode continuar verde
**localmente** e ficar vermelha **no CI**, que roda em clone limpo. O CI é o portão, e é lá que a
garantia morde.

---

## 9. Ferramentas que fazem cumprir

Regra que depende de disciplina humana degrada. Estas são automáticas:

| Ferramenta | O que garante |
|---|---|
| TypeScript em modo estrito | Sem `any`, sem tipo implícito |
| ESLint + `import/no-restricted-paths` | Regra de dependência entre camadas |
| ESLint acessibilidade (`jsx-a11y`) | Erros básicos de semântica e rótulo |
| Prettier | Formatação, sem discussão |
| Script de tokens no CI | Cor e medida escritas à mão |
| Script de artefatos no CI | Arquivo gerado versionado sem decisão registrada (RP-13) |
| Vitest | Unidade e integração |
| Playwright + axe | Ponta a ponta, acessibilidade, responsividade |
| Lighthouse CI | Desempenho, acessibilidade e SEO por página |

Todas rodam no CI a cada pull request. Falhou, não entra.

---

## 10. Checklist de revisão de componente

Uso na validação de cada feature:

- [ ] É Server Component, ou o `'use client'` está no menor escopo possível
- [ ] Tem uma responsabilidade só, e cabe em 150 linhas
- [ ] Não conhece banco de dados nem rota, se for de `ui/`
- [ ] Props tipadas, sem `any`, com variantes em vez de booleanas soltas
- [ ] Nenhum valor de estilo escrito à mão
- [ ] Trata carregando, erro e vazio
- [ ] Semântica, rótulos, teclado e foco corretos
- [ ] Estados interativos aplicáveis — repouso, hover, pressionado, `focus-visible`, desabilitado e página atual — estão definidos e perceptíveis
- [ ] Feedback visual independe de rede, navegação concluída e animação; redução de movimento permanece compreensível
- [ ] Controles visualmente equivalentes compartilham o contrato de estados comuns
- [ ] Validação visual humana contra a referência aprovada foi registrada, quando o componente afeta interface
- [ ] Nomes em português e descritivos
- [ ] Tem teste
- [ ] Não importa de outra feature
- [ ] Se for página pública: título e descrição na lista única, metadados só pelo `montarMetadados`,
      um `h1`, títulos sem pular nível e links que dizem o destino (§11)

---

## 11. SEO

O site precisa ser encontrado por quem procura a liga no Google. Na R1 tudo é estático, então quase
todo o SEO é regra de escrever a página, cobrada pelo revisor e pelo CI em cada change. O que é do
site inteiro (sitemap, robots, dados estruturados) entra uma vez só, no lançamento.

### 11.1 Toda página pública

- Título e descrição próprios, declarados na entrada da página na lista única de páginas e
  transformados em metadados por uma função só, `montarMetadados`. Nenhuma página escreve
  `metadata` à mão.
- Título no formato `<Nome da página> · LIACUP`. A Início usa o nome da liga por extenso.
- Descrição entre 70 e 160 caracteres, tirada do `conteudo-institucional.md`. Se nenhum trecho
  servir, vira Qn para o Gabriel. Texto não se inventa.
- Canonical absoluto, montado a partir de `metadataBase` com `https://liacup.com.br`.
- Open Graph com o mesmo título e a mesma descrição, herdados da mesma função.
- Um `h1` por página. Os títulos não pulam nível: `h2` vem depois de `h1`, `h3` depois de `h2`.
- Imagem de conteúdo com `alt` que descreve o que ela mostra. Imagem decorativa (as borboletas, por
  exemplo) com `alt=""`.
- Link com texto que diz o destino. "Clique aqui" ou "saiba mais" sozinhos não passam.
- Endereço em português, minúsculo, com hífen e sem acento: `/processo-seletivo`, nunca
  `/ProcessoSeletivo` ou `/processo_seletivo`.
- `<html lang="pt-BR">` no layout raiz.

Aprovada pelo Gabriel em 21/11/2026 e acrescentada na change `pagina-processo-seletivo`.

### 11.2 Só em produção, no lançamento

- Só `liacup.com.br` com o site publicado é indexável. Homologação, prévias e qualquer
  outro endereço respondem `noindex`.
- `sitemap.xml` e `robots.txt` saem da mesma lista única de páginas. Página nova entra
  neles sozinha.
- Dados estruturados em JSON-LD do tipo `Organization`: nome, endereço do site, e-mail e
  Instagram. O vínculo com a UnB só entra depois de a liga confirmar o uso do nome e da
  marca.

### 11.3 Como se verifica

| O quê | Como |
|---|---|
| Nota de SEO | Lighthouse CI com a categoria SEO, nota mínima 95 por página |
| Título e descrição | Teste que percorre a lista única: cada página tem título e descrição não vazios, a descrição no tamanho da 11.1, e nenhum dos dois se repete entre páginas |
| Hierarquia de títulos | Teste e2e: exatamente um `h1` por página |
| `alt` e nome de link | axe e `jsx-a11y`, que já rodam. O texto genérico de link fica com o revisor, por este checklist |

Se o Lighthouse rodar num endereço com `noindex`, a auditoria `is-crawlable` falha por
definição. Nesse endereço só ela é desligada; o resto da categoria continua valendo.
