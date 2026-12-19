# Relatório — preparar-lancamento-2

Copie para `openspec/changes/<change>/relatorio.md` no começo da change. Cada agente escreve a
própria seção; a do agente que não entrou recebe uma linha dizendo por quê. Número quando houver
número. Incompleto declarado incompleto.

## especificador

- **Artefatos:** em `openspec/changes/preparar-lancamento-2/`: `proposal.md`, `design.md`, `tasks.md`,
  `specs/pagina-equipe/spec.md`, `specs/pagina-inicial/spec.md` e
  `specs/pagina-processo-seletivo/spec.md` · 5 requisitos (4 modificados, 1 novo), 22 cenários · 13
  tarefas. O item 5 do briefing (Equipe) cabe.
- **Questões em aberto:** Q1 a Q10, na proposta. Recomendações: Q1 (a), Q2 (a), Q3 (a), Q4 (b) com a
  frase do Gabriel antes do apply, senão (a), Q5 (a), Q6 (a), Q7 (a), Q8 (a), Q9 (a) e Q10 (a).
- **Contradições achadas:**
  - a autorização da liga de 07/12/2026 trouxe só os primeiros nomes; os completos são do Estatuto, por
    decisão do Gabriel (Q8);
  - o relatório da `respostas-da-liga` previu a entrada no `DADOS-PESSOAIS.md` também para as docentes, e
    o briefing pede só a diretoria (Q9);
  - aprovar os prints só no Portão 2 contraria a regra da §7 do `SEGURANCA.md`, que pede quem aprovou no
    mesmo diff (Q10);
  - "o círculo de foto fica como está" supõe um círculo que os cartões da diretoria não têm (Q3).
- **Purpose e títulos da `pagina-equipe`:** continuam verdadeiros; nenhum muda.
- **Incompleto:** `openspec validate --strict` não rodado (este agente não roda comando); o anel não
  medido fora de 390 e 1280 px; a base legal sem revisão jurídica.

## Decisões do Portão 1, literais

Fonte: ponte, `historico/2026-12-18-1755-preparar-lancamento-2-portao-1-aprovado.md`. A linha da
pergunta ao Gabriel foi **redigida pelo gestor e aceita pelo Gabriel** ("sim"), em 18/12/2026, 17:53.
Ela é o aceite da segunda exceção ao RP-03 (`--font-size-nome-do-ocupante`) e da base legal dos nomes
da diretoria.

`````text
Change: preparar-lancamento-2 · Etapa: Portão 1 aprovado · Data: 2026-12-18 17:55

# Para o líder técnico

Portão 1 da `preparar-lancamento-2` **aprovado**, com as 13 tarefas. Conferido pelo gestor no disco: branch `claude/project-thread-dawmtp`, HEAD `10a64d9554972471e194beb0c4591083697a8012` igual ao remoto; base `20ac1b4` (`main` local e remota); 9 arquivos novos, todos em `openspec/changes/preparar-lancamento-2/`; árvore limpa; o commit sem atribuição. As três maquetes vistas.

Desvios aceitos: o nome da branch dado pela sessão; commit e push da proposta antes do portão (regra de Git 2); o passo "Trocar a diretoria" no README.

## Decisões

- **Q1: (a).** A ordem do documento, pelo primeiro cargo: Eloah, Christian, Helena, Ágata, Carlos.
- **Q2: (a).** 4 colunas acima de 1024 px e 2 no celular, como no protótipo, alinhadas pelo topo.
- **Q3: (a).** Sem círculo.
- **Q4: (b).** Os dois tokens saem, com a frase do Gabriel abaixo. Registre as duas linhas removidas do `tokens.css` como exceções do RP-03, cada uma com a decisão literal.
- **Q5: (a).** `--color-neutral-700` na descrição do cargo, como nas maquetes.
- **Q6: (a), ajustada.** O LIG-05 da solicitação de insumos já pergunta à liga "Quem avisa a troca" (nome e cargo) e o fim do mandato. O `DADOS-PESSOAIS.md` diz: quem pede a troca é a pessoa que a liga indicar no LIG-05, e até a resposta, a presidência; quem mantém o repositório troca os nomes por uma change. O mês do fim do mandato, "a confirmar pela liga (LIG-05)".
- **Q7: (a)**, com o aceite do Gabriel abaixo. Legítimo interesse, com a autorização da liga de 07/12/2026 registrada, e a frase de que não houve revisão jurídica.
- **Q8: (a).** O documento diz que os primeiros nomes vieram da liga em 07/12 e os completos do §4.2, por decisão do Gabriel. A confirmação vem pela revisão da página Equipe, que já está no LIG-01 ("nomes" em "O que observar"). Nada novo vai ao Doc.
- **Q9: (a).** A entrada das docentes fica pendente, na `lancamento-r1`.
- **Q10: (a).** Parada curta antes do commit dos prints: grave os prints finais em `liacup-ponte/preparar-lancamento-2-prints/` com uma entrega "prints para aprovação" e pare. Eu levo ao Gabriel e devolvo a resposta literal. Na mesma parada, mande o diff do código e dos testes como estiver, para eu já conferir e o Portão 2 sair curto.

## Respostas do Gabriel, literais

Pergunta do gestor, 18/12/2026 17:50: "Você aceita as duas? Se sim, mande esta linha ou só "sim": "pode tirar também o token `--font-size-nome-do-ocupante`. a base legal dos nomes da diretoria fica legítimo interesse""

As duas eram: (1) tirar também o `--font-size-nome-do-ocupante`, que fica sem uso depois da Equipe; (2) a base legal dos nomes da diretoria no site, legítimo interesse, com a autorização da liga de 07/12 registrada, no lugar do consentimento de cada uma das cinco pessoas, sem parecer jurídico.

Resposta do Gabriel, 18/12/2026 17:53, literal: "sim"

Registre no `relatorio.md` a pergunta, as duas recomendações e a resposta, literais, dizendo que a linha foi redigida pelo gestor e aceita pelo Gabriel.

## O que fazer

1. `/opsx:apply` nesta branch, na ordem do `tasks.md`, até a parada dos prints (Q10 (a)). Para.
2. Lembretes: no máximo 2 rodadas por agente; na 3ª a decisão vem para mim; as passagens seguintes olham só o diff da rodada; achado de texto que não bloqueia vira desvio.
3. O `Banco acordado` com as ações novas roda em 19/12, 09:23 UTC: registre se já tiver rodado na hora da entrega; senão, "não visto".
`````

As decisões do Gabriel de 17/12/2026, citadas no briefing (ponte,
`historico/2026-12-18-1745-preparar-lancamento-2-briefing.md`), das quais a (2) é a exceção ao RP-03
do `--font-size-nome-do-fundador`:

`````text
Recomendações do gestor, 17/12/2026, para a `preparar-lancamento-2`: (1) manter os 44 px e corrigir só o desenho do anel; (2) tirar o token `--font-size-nome-do-fundador`; (3) a nota de privacidade como proposta curta para a liga, com a página só depois da aprovação dela. Pergunta: "Se concordar com as três, basta responder 'ok'."

Resposta do Gabriel, 17/12/2026, literal (o link do Google Doc foi omitido aqui, porque o repositório é público): "3- tudo o que precisarmos da liga entra na doc [link do Google Doc de solicitação de insumos]. entao coloque lá se precisar. De resto pode ser como recomenda"
`````

## A aprovação dos prints e a Q11, literais

Fonte: ponte, `historico/2026-12-18-1855-preparar-lancamento-2-prints-aprovados.md`, inteira.

`````text
Change: preparar-lancamento-2 · Etapa: prints aprovados, com um ajuste do Gabriel · Data: 2026-12-18 18:55

# Para o líder técnico

Conferido pelo gestor no disco: HEAD `10a64d9`, árvore com as 23 modificações e os 2 novos que a entrega lista, nada fora do escopo; no `tokens.css`, só as linhas dos dois tokens e o cabeçalho do bloco que ficou vazio, removidos; os prints da Equipe em 390 e do foco na inicial em 1280 vistos.

## A resposta do Gabriel, literal

Pergunta (a sua entrega, levada pelo gestor, 18/12/2026 18:47): se aprova os 8 prints de `liacup-ponte/preparar-lancamento-2-prints/`.

Resposta do Gabriel, 18/12/2026 18:47, literal: "da equipe, da parte do christian eu acabei de pensar numa solu~cao pra ficar um pouco melhor. é só colocar vice-presidente e diretor financeiro. e junta a descriçao. acho que fica um pouco menor e fica mais fit. de resto eu aprovo todos"

Leitura do gestor, para registrar junto:
- aprovados: os 4 de foco e os 2 da página em construção, como estão;
- os 2 da Equipe: aprovados com o ajuste do cartão do Christian, que é decisão de produto dele.

## O ajuste do cartão do Christian

- **Uma linha de cargo:** "Vice-presidente e diretor(a) financeiro(a)". São os dois nomes de cargo do §4.3, ligados por "e", com o segundo em minúscula. Mantenho o "(a)" porque os outros cartões usam os nomes do documento assim (Diretor(a) de ensino e extensão, Secretário(a)-Geral). Ele escreveu "diretor financeiro" na conversa; se ele pedir a forma sem "(a)", troca depois.
- **Uma descrição só:** as duas do §4.3 num parágrafo, na ordem dos cargos, ligadas por ". ": "Substitui e supervisiona junto à presidência; também coordena o processo seletivo. Tesouraria, balanços semestrais e captação de recursos". As palavras e as maiúsculas são as do documento; o que entra é só o ponto.
- Atualize a spec da `pagina-equipe`, o D3 e os testes (o texto continua conferido contra o §4.3, peça por peça). Refaça os dois prints da Equipe e o lado a lado.
- **A aprovação dos prints novos da Equipe:** vale a do Gabriel acima, condicionada ao ajuste. Eu confiro os prints novos contra o pedido no Portão 2. Na §7 do `SEGURANCA.md`, cada print com a origem: os seis "aprovados pelo Gabriel em 18/12/2026", e os dois da Equipe "aprovados pelo Gabriel em 18/12/2026 com o ajuste do cartão do Christian, conferido pelo gestor no Portão 2".

## Decisões

- **Q11: (a).** O traço 2 px por fora, em cima e embaixo, como está implementado e nos prints que o Gabriel aprovou. Corrija a frase do D1 e registre a Q11 no relatório.

## Desvios aceitos

- O teste do foco em `paginas-publicas.spec.ts` lendo também o anel do `::after`, visto falhando nas três formas.
- O teste do anel por duas capturas sem texto, no lugar das 1 e 3 do D2.
- O contraste corrigido para 9,05:1. O 9,11:1 do `RodapePublico.module.css:119` vai às minhas notas, para a próxima change que tocar o rodapé.
- O "Antes" dos prints de foco feito com o CSS da `main` injetado.
- O diff sem arquivo na ponte: eu leio do disco.
- **Não aceito daqui para frente:** o conjunto `21128245` lido só no fim. Leia depois de cada passagem de subagente, como manda a Q6 (b) da `limpeza-do-ci-e-processo`, a partir da próxima passagem.

## O que fazer

1. O ajuste do cartão do Christian, com a spec, o D3, os testes e os dois prints da Equipe refeitos.
2. Rode o teste do anel também no projeto WebKit do Playwright. Se não der nesta máquina, a entrega diz por quê.
3. Siga a entrega: a §7 com as origens acima, o `SEGURANCA.md` 3.13, o Lighthouse, o `revisor` e o `guardiao-appsec` (sobre o diff inteiro, que é a primeira passagem deles), o archive, o commit, o PR, o CI e o P23 nas três rotas, no host do deployment do sha exato. Entrega do Portão 2 na ponte com os prints novos da Equipe na pasta e a linha "Lado do GitHub". Para.
`````

## Tarefa 1.1 — o registro da `limpeza-do-ci-e-processo-2`

**A entrega final, literal.** Fonte: ponte,
`historico/2026-12-18-1515-limpeza-do-ci-e-processo-2-entrega-final.md`.

`````text
Change: limpeza-do-ci-e-processo-2 · Etapa: entrega final · Data: 2026-12-18 15:15

### Entrega final · limpeza-do-ci-e-processo-2

**Estado:** PR 34 incorporado no sha aprovado, sha errado recusado pelo GitHub, CI da `main` verde nos 4 jobs, change fechada · **Pede ao gestor:** o próximo briefing, quando quiser

**1. Decisões do gestor**

Nenhuma.

**2. Para o gestor conferir**

Branch `main` · HEAD `20ac1b4af7b2ddffadc3fc5f6aa57e7edb3ca4b7` · PR 34 incorporado · artefatos: `openspec/changes/archive/2026-12-18-limpeza-do-ci-e-processo-2/`
Lado do GitHub: `main` remota `20ac1b4af7b2ddffadc3fc5f6aa57e7edb3ca4b7` · PR 34 `MERGED`, `headRefOid` `6dcb5cb8324a485329ac4dec327d671482cd7f00` base `main` · conjunto `21128245` `active · 0 dispensas · never · deletion,non_fast_forward,pull_request,required_status_checks` (igual antes da tentativa, depois dela e depois do merge)

**3. Evidência**

| Passo do D3 | Código de saída | Resultado |
| ----------- | --------------- | --------- |
| 1. `gh pr view 34`, `gh pr checks 34` | 0 | `OPEN` · `CLEAN` · topo `6dcb5cb…`, o aprovado · base `main` · CI verde |
| 2. A forma nova com `994afe2779561d36a5b8cb3c9e37c32e785a6dbf` | **1** | recusada pelo GitHub, literal abaixo |
| 3. Releitura | 0 | `OPEN` · `CLEAN` · mesmo topo · `main` remota `6e43374…` igual · branch remota presente |
| 4. A forma nova com `6dcb5cb8324a485329ac4dec327d671482cd7f00` | 0 | `6e43374..20ac1b4` |
| 5. `gh pr view 34`, depois | 0 | `MERGED` em 18/12 14:57 (17:57:53 UTC) · `headRefOid` igual ao aprovado · merge `20ac1b4af7b2ddffadc3fc5f6aa57e7edb3ca4b7` |

A recusa do sha errado, literal:

```
GraphQL: Head branch was modified. Review and try the merge again. (mergePullRequest)
```

O commit de merge: pais `6e43374d69ea4c181316218274d93f1c091f96b9` e `6dcb5cb8324a485329ac4dec327d671482cd7f00`; `git diff --stat` entre o sha aprovado e a `main`, vazio. A mensagem, de `git log -1 --format=%B`, sem nenhuma das linhas de atribuição:

```
Merge pull request #34 from Liga-Academica-Liacup/claude/project-thread-auajn5

ci: merge preso ao sha e ressalvas do CI (R1-15-2)
```

CI do push na `main`, execução `50355148251`, sobre `20ac1b4…`, `success`, sem o aviso do Node.js 20 (a única anotação é o resumo do Playwright, 715 passam e 18 pulados):

```
✓ Build para a barreira da chave in 1m7s (ID 155342430714)
✓ Tipos do banco in 53s (ID 155342431326)
✓ Verificacoes in 10m54s (ID 155342431549)
✓ Chave fora do pacote in 8s (ID 155343318118)
```

O par upload v7 e download v8 funcionou no `Chave fora do pacote`: o anexo `build-para-a-chave` foi baixado com o resumo conferido (`05a73384f27c942f94f50dd4731b74e2e2998bf2ad49a94753cde7368b4b741c`, igual ao esperado), e a barreira terminou em `VERIFICADO`.

Produção, deployment `8670669601`, `success` de `vercel[bot]`: `https://www.liacup.com.br/` com `200` em `/em-construcao`; `/sobre` com `307` para `/`. Nos dois, a CSP, com `frame-ancestors 'none'` contra o embutimento, `Referrer-Policy`, `Permissions-Policy` e `X-Content-Type-Options: nosniff`; também `Strict-Transport-Security`.

**4. Mudanças**

A 12 · M 24 · R 0 · D 0. Arquivos fora do escopo esperado: nenhum. Branch da change apagada no local e no remoto, pelo próprio merge.

**5. Desvios do briefing e incompleto**

- A condição da Q1 (a) se cumpriu: o GitHub recusou o sha errado, então o Achado 2 fica em "Saíram da lista".
- Não visto ainda: a execução agendada do `Banco acordado` com as ações novas. A de hoje, verde, rodou antes do merge, sobre `6e43374`.
- Não visto: o anexo de falha do CI com `.lighthouseci/`, que só existe numa execução vermelha.
- Para a primeira tarefa da change seguinte: esta entrega, literal; a saída dos dois blocos do Gabriel, que está em `historico/2026-12-18-1422-limpeza-do-ci-e-processo-2-portao-2.md`; e o `Banco acordado`.
- Para a próxima change que tocar os arquivos, como você decidiu: as três formas raras de YAML e os três desvios de texto.

**6. Próximo passo**

Não começo outra change: espero o seu briefing. A primeira atualização da `release/1.0.0` continua com o Gabriel (Q15 da `autonomia-dos-agentes`), quando você pedir.
`````

**A saída dos dois blocos do Gabriel, literal.** Fonte: ponte,
`historico/2026-12-18-1422-limpeza-do-ci-e-processo-2-portao-2.md`, seção 3. O relatório arquivado diz
que ela não tinha vindo; ela veio em 18/12/2026, às 14:20, com a contagem 1 da opção do `gh`.

`````text
**A saída dos blocos do Gabriel**, colada nesta sessão em 18/12 às 14:20, literal (sem os comandos):

```
diff do decisao-do-git.mjs: 1 (esperado 1)
diff do barrar-git-de-escrita.mjs: 0 (esperado 0)
diff do settings.json: 0 (esperado 0)
diff do settings.local.json: 0 (esperado 0)
44 /c/Projetos/liacup-ponte/diff-do-pacote.txt
sha256 do pacote: 0 (esperado 0)
fa34483cad0649e2e41002cfcb26ed8956935d938561072f62f7892c9ae61f4a */c/Projetos/liacup-ponte/copiar/.claude/ganchos/decisao-do-git.mjs
1
a linha acima é a contagem da opção do gh (esperado 1 ou mais)

/c/Projetos/liacup-ponte/copiar/.claude/ganchos/decisao-do-git.mjs: OK
fa34483cad0649e2e41002cfcb26ed8956935d938561072f62f7892c9ae61f4a */c/Projetos/portal-liacup/.claude/ganchos/decisao-do-git.mjs
fa34483cad0649e2e41002cfcb26ed8956935d938561072f62f7892c9ae61f4a */c/Projetos/liacup-ponte/copiar/.claude/ganchos/decisao-do-git.mjs
código: 0 (esperado 0)
```
`````

**O `Banco acordado` com as ações novas:** não visto até 18/12/2026, 17:56. A última execução agendada,
`50331312286` (18/12, 15:51 UTC, verde), é de antes do merge (17:57 UTC). A próxima é em 19/12.

## dev-frontend

**18/12/2026, duas passagens: 2.1, 2.2 e 2.3 prontas.**

- **Arquivos:** `src/features/processo-seletivo/componentes/FaixaDoTopo.module.css` e
  `FaixaDaInicial.module.css`; `src/features/equipe/` (`regras.ts`, `tipos.ts`, `conteudo.ts`, só
  comentário, `conteudo.test.ts`, `componentes/CartoesDaDiretoria.tsx` e `.module.css`);
  `src/app/(site)/(publicas)/equipe/page.tsx`, só comentário; `src/estilos/tokens.css`, 9 linhas
  removidas · **tokens novos:** nenhum.
- **Comandos:** `npm run verificar` 0 · `npx vitest run src/features/equipe` 0, 14/14, `cargos: 6`,
  `pessoas: 5` · `npm test` 0, 2742/2742 (na primeira passagem; depois só mudou CSS) · `npx playwright test equipe processo-seletivo pagina-inicial
  listas-anunciadas` 0: 218 passaram, 0 falhas, 6 pulados · varredura dos dois tokens em `src` e
  `tests`: 1, saída vazia.
- **RP-12:** com o agrupamento trocado por um cartão por cargo, código 1, 3 falhas de 14 (a ordem das
  cinco pessoas, os dois cargos juntos, cargos separados na lista); restaurado, 14/14.
- **O anel:** o traço fica por fora da altura da linha, 2 px em cima e 2 px embaixo (opção (a), decidida
  pelo líder técnico, a registrar como Q11). Pixels em comum com letra: 0 nas duas faixas e nas sete
  larguras, com 504 a 568 pixels de anel.
- **Antes, com o traço por dentro (D1):** cruzava o texto do próprio link, inicial 2, 1, 2, 2, 2, 3 e 2
  pixels (360, 390, 430, 480, 768, 1024 e 1280 px), topo 1 em 360 px e 0 nas outras; 8 testes vermelhos.
- **Cores forçadas (medida no Chromium, `forcedColors: 'active'`, duas faixas, 390 e 1280 px, sem teste
  novo):** 4 de 4 com um anel só, a borda do `::after`, `solid` 2 px, na cor do sistema; o contorno do
  link é `none`, e o de 44 px não volta.
- **Contraste corrigido no CSS do topo, lido no navegador (cores compostas no canvas):** link em hover
  sobre o círculo, 4,84:1 (dizia 4,76:1); link pressionado, `#664b70`, 6,29:1 (dizia `#654c71`, 6,28:1).
- **Melhorias de UI ou UX propostas:** nenhuma.
- **Incompleto:** nada nas três tarefas. `FaixaDaInicial.module.css` passou de 150 para 168 linhas.

**Terceira passagem (18/12/2026), por pedido novo do Gabriel (18:47), e não correção de achado:** o cartão
de quem ocupa dois cargos tem uma linha de cargo e uma descrição. Vale no lugar do par repetido das
passagens anteriores.

- **Arquivos, só em `src/features/equipe/`:** `regras.ts` (a junção), `tipos.ts`, `conteudo.ts` (só
  comentário), `conteudo.test.ts` e `componentes/CartoesDaDiretoria.tsx` e `.module.css` (saem o
  `Fragment` e a regra do espaço entre os pares) · **tokens novos:** nenhum.
- **Comandos:** `npx vitest run src/features/equipe` 0, 15/15, `cargos: 6`, `pessoas: 5` · `npm test` 0,
  2743/2743 · `npm run verificar` 0.
- **RP-12:** sem a minúscula, código 1, 3 falhas de 15; só com o primeiro cargo, código 1, 4 falhas de 15,
  entre elas a conferência peça por peça; restaurado, 15/15.
- **Incompleto:** a página não foi compilada nem vista no navegador depois deste ajuste, e o Playwright não
  rodou, a pedido do líder técnico. O `verificar:chave` leu a compilação anterior.

## dev-dados

- **Migrações:** `<números>` · **tabelas:** `<nomes>`
- **Acesso por linha:** `banco:rls` <código> · políticas: <n permissões, n recusas>
- **Tipos:** `banco:tipos:check` <código>
- **Incompleto:** <o que, ou "nada">

## guardiao-visual

**18/12/2026, tarefa 4.1.** Build de 18:17, sem recompilar (nenhum arquivo de `src/` mais novo que ele);
portas 3027 (publicado) e 3028 (não publicado), encerradas no fim. Chromium, movimento reduzido.

- **Comparado:** `/equipe` inteira contra o protótipo e o foco do link do Instagram nas duas faixas, em
  390 e 1280 px · a página em construção, nas mesmas larguras · 8 PNG em `prints/`, todos abertos e vistos:
  texto legível, nada cortado, rolagem horizontal 0 em `/equipe`.
- **O "Antes" do foco é injetado:** o CSS do anel da `main`, posto no site atual, só naquele navegador de
  teste, com a política de conteúdo desligada. O "Depois" é o site como está. Nos dois, o foco chegou por Tab.
  Contra as capturas reais da `main`, no recorte do parágrafo: 0 pixels diferentes nas duas faixas em
  1280; em 390, 20 na inicial (no máximo 1 nível de cor) e 51 em `/processo-seletivo` (no máximo 18).
- **Página em construção:** sha256 igual ao dos prints arquivados da `respostas-da-liga`, em 390 e 1280.
- **Diferenças:** 24 — 21 adaptação aprovada · 3 correção obrigatória · 0 melhoria a aprovar · 0 defeito (já com a
  segunda passagem)
- **Cada diferença, uma linha:**
  1. Cabeçalho, 1280 · 125 px contra 114 e links mais espaçados · adaptação (§3, alvo de toque)
  2. Cabeçalho, 1280 · só os destinos que existem, sem "Painel" · adaptação (§4, R3; páginas de outras releases)
  3. Cabeçalho · "Processo seletivo" em `#82558f` · adaptação (§3, ADR-0003)
  4. Cabeçalho, 390 · borda do botão de menu mais escura · adaptação (ADR-0003; já listada na
     `pagina-sobre-e-equipe`, diferença 5)
  5. Faixa · sem a frase "Gestão 2026" · adaptação (§7, Q2 (b) da `pagina-sobre-e-equipe`)
  6. Diretoria · os seis cargos do Estatuto, com cinco pessoas, contra oito · correção obrigatória (§6)
  7. Diretoria · sem círculo de foto · adaptação (Q3 (a))
  8. Diretoria · a terceira linha é a descrição do cargo, e não curso e semestre · adaptação (§7, Gabriel,
     12/12/2026)
  9. Diretoria · essa linha em `#645c50`, mais escura · adaptação (Q5 (a))
  10. Diretoria · o segundo cartão com os dois cargos numa linha de cargo e as duas descrições num
      parágrafo, na ordem do documento · adaptação (Gabriel, 12/12 e 18/12/2026, 18:47; Q1 (a))
  11. Diretoria · 4 + 1 em 1280 e 2 + 2 + 1 em 390, com cartões de alturas diferentes e o resto da última
      linha vazio · adaptação (Q2 (a))
  12. Sem o bloco "Ligantes" · adaptação (§5, 07/12/2026)
  13. Docentes · iniciais "MC" e "KG" no círculo · adaptação (§7, Q7 da `pagina-sobre-e-equipe`)
  14. Docentes · "Kerolyn Ramos Garcia" · correção obrigatória (§6)
  15. Docentes · "Orientadora Geral" e "pós-doutora" · adaptação (`conteudo-institucional.md` §4.1)
  16. Docentes, 390 · linhas quebram em outro ponto, pela margem interna de 26,4 px · adaptação (regra do
      degrau do `tokens.css`)
  17. Rodapé · só os destinos que existem, sem "Painel da diretoria" · adaptação (§4, R3)
  18. Rodapé · "Equipe" sublinhada, a página atual · adaptação (§3)
  19. Rodapé, 1280 · links com passo de 44 px · adaptação (§7, Q14 (a) da `pagina-sobre-e-equipe`)
  20. Rodapé, contato · ícones, sem o @, passo de 44 px; em 1280 o endereço ocupa duas linhas · adaptação (§7)
  21. Rodapé · e-mail e endereço certos · correção obrigatória (§6)
  22. Rodapé · última linha centralizada, sem o texto do protótipo · adaptação (§7)
  23. Foco, duas faixas · o anel tem a altura da linha, e não 48 px, e deixa de cruzar as linhas vizinhas;
      cantos um pouco menores; dos lados, igual · adaptação (Gabriel, 17/12/2026)
  24. Foco, duas faixas · traço de 2 px por fora da altura da linha, em cima e embaixo, e não por dentro, como
      dizia o D1 · adaptação (Q11 (a), gestor, 18/12/2026); motivo: por dentro, tocava o `@liacup.unb`
- **Não comparado:** nada do pedido. Não medido: outras larguras, hover e pressionado. Anel sobre letra foi
  conferido a olho, ampliado 4 vezes; a medida por pixel é do `qa-acessibilidade`.

**Segunda passagem, 18/12/2026, o ajuste do cartão do Christian.** Build de 19:01, sem recompilar; porta
3037, encerrada. Refeitos só `equipe-lado-a-lado-390.png` e `-1280.png`, abertos e vistos: texto legível,
nada cortado, rolagem horizontal 0. Os outros 6 PNG têm o mesmo sha256 de antes.

| Altura do conteúdo do cartão | 390, antes | 390, agora | 1280, antes | 1280, agora |
| --- | --- | --- | --- | --- |
| Christian | 248 px | 210 px | 167 px | 130 px |
| Eloah | 150 px | 150 px | 110 px | 110 px |

- **O que mudou:** a diferença 10, no texto acima. A 8 e a 11 continuam como estavam, com alturas menos
  desiguais; a página ficou 37 px mais curta nas duas larguras (2407 e 1380 px). **Diferença nova:** nenhuma.
- Em 390 px, o cargo do Christian quebra em duas linhas, como o da Ágata e o do Carlos; em 1280, cabe numa.
- A observação da primeira passagem, sobre o espaço entre os dois cargos em 390 px, deixou de valer e saiu.

## qa-acessibilidade

**Primeira passagem, até o vermelho** (tarefas 3.1 e 3.2, contra o código de hoje de `src/`). O verde
fica para depois da 2.1 e da 2.3.

- **Cobertura:** `/`, `/processo-seletivo` e `/equipe` × 360, 390, 430, 480, 768, 1024 e 1280 px, mais
  o `listas-anunciadas.spec.ts`, sem mudança. Execução dos quatro arquivos: código 1, 46 falham, 172
  passam, 6 pulados (o teste da ordem dos blocos, que roda num projeto só, como antes).
- **O anel, no pixel** (pixels do anel sobre letra, hoje):

| Faixa | 360 | 390 | 430 | 480 | 768 | 1024 | 1280 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Inicial | 282 | 288 | 272 | 298 | 142 | 134 | 145 |
| Topo de `/processo-seletivo` | 232 | 171 | 251 | 261 | 0 | 0 | 0 |

  De 614 a 664 pixels de anel e de 6.144 a 7.248 de letra por medida; 0 instáveis; contagem idêntica em 5
  repetições. No topo de `/processo-seletivo`, em 768, 1024 e 1280 px, o teste já passa hoje.
- **Medições que passam hoje:** contraste do anel, `--color-bg` `#f5ead8`, 4,84:1 contra
  `--color-accent-600` `#82558f` e 6,06:1 contra o círculo `#6f487f`; 9,05:1 contra `--color-accent-800`
  `#4e3260` e 6,47:1 contra o círculo `#68457b` · alvo 88,83 × 44 e 99,92 × 44 px · nenhuma linha de
  texto se move com o foco · axe 0 e rolagem horizontal 0 em `/equipe`, nas sete larguras.
- **Verificação nova demonstrada falhando:** o anel no pixel (11 de 14 medidas), o anel da inicial lendo
  o `::after` (7 de 7) e quatro testes da Equipe (28 de 28). Hoje a página dá `cargos: 0`, `pessoas: 0`,
  `docentes: 2` e 6 cartões. Com o desenho do D1 simulado no navegador, sem tocar em `src/`, o teste de
  pixel deu 0 em comum em 28 de 28 (duas faixas, sete larguras, com borda e com contorno); o spec da
  simulação foi apagado. **Isso não é o verde da 3.1.**
- **Diferença do D2:** o anel é medido entre duas capturas sem texto, e não entre as capturas 1 e 3. Na
  inicial, anel e letra têm a mesma cor, e o traço sobre o miolo da letra não contaria; e a suavização
  do texto mudava de uma captura para outra e dava vermelho falso.
- **Defeitos:** o design e o comentário do `FaixaDoTopo.module.css` dizem 9,11:1 e círculo `#69467c`; o
  medido é 9,05:1 e `#68457b`.
- **Sem cobertura:** o anel no modo de cores forçadas (D1); o anel no WebKit. **Não vistas falhando:** as
  conferências de contraste, alvo, texto parado e contorno inteiro dentro do teste do anel.

**Segunda passagem, o verde da 3.1 e da 3.2** (com a 2.1, a 2.2 e a 2.3 prontas, no `.next` das 18:17,
sem recompilar). Suíte e2e inteira: código 0, **743 passam, 0 falham, 18 pulados**. São 14 a mais que
antes, os do anel em cores forçadas.

- **O anel, no pixel:** 14 de 14 medidas com **0 em comum**, nas duas faixas e nas sete larguras. Na
  inicial, 504 a 508 pixels de anel contra 6.144 a 6.179 de letra; no topo de `/processo-seletivo`, 564
  a 568 contra 7.194 a 7.248. Contraste 4,84:1 contra `--color-accent-600` `#82558f` e 6,06:1 contra o
  círculo `#6f487f`; 9,05:1 contra `--color-accent-800` `#4e3260` e 6,47:1 contra o círculo `#68457b`.
  Alvo 88,83 × 44 e 99,92 × 44 px. Nenhuma linha de texto se move.
- **A Equipe:** `cargos: 6`, `pessoas: 5`, `docentes: 2`, 5 cartões, 0 títulos repetidos, nas sete
  larguras. 17 textos por largura, 0 abaixo de 4,5:1: nome 9,05:1, cargo 6,91:1, linha 5,53:1. Em
  1280 px, o quinto cartão fica na segunda linha, primeira coluna.
- **Foco por Tab nas páginas públicas:** a leitura passou a incluir o `::after`, só se desenhado e com
  contorno ou com borda nos quatro lados, e a parte que muda com o foco tem de ser visível. 77 controles
  por largura (101 em 1280 px), 2 com o anel no `::after`, 0 sem anel, 0 que mudam no hover.
- **Cores forçadas, novo:** 14 de 14. Contorno próprio `none`, um anel só, de 29 a 33 px de altura,
  13,99:1 na paleta simulada do Chromium, 0 pixels do traço sobre outra cor que não a superfície.
- **Vistos falhando (RP-12),** por injeção no navegador, em 390 e 1280 px, 2 de 2 em cada caso; a mesma
  cópia com regra vazia passou, e as cópias foram apagadas:
  - foco por Tab: `::after` escondido por `visibility`, `display` ou `opacity`, e borda transparente:
    `o foco não mostra anel novo; focado contorno nenhum, sombra none, ::after nenhum`; `::after`
    decorativo igual em repouso: `focado … borda do ::after 2px solid rgb(245, 234, 216) · em repouso …`
    a mesma;
  - anel no pixel, nas duas faixas: `1,00:1, abaixo de 3:1`, `alvo de 88,83 × 25,59 px, abaixo de 44`,
    `o anel não contorna o texto inteiro do link` e `o foco move o texto em volta`;
  - cores forçadas, nas duas faixas: `o contorno do próprio link é solid 2 px …, e não none`, com
    `o desenho do foco tem 52 px de altura`, e `nenhum pixel de anel`;
  - Equipe: `<li>::before com conteúdo "x"`, `não está alinhado pelo topo` e `fonte serif`.
- **Defeitos em `src/`:** nenhum. **Sem cobertura:** o anel no WebKit.

**Terceira passagem: o vermelho do cartão de quem ocupa dois cargos, e o anel no WebKit** (pedidos de
18/12/2026). No `.next` das 18:17, anterior ao ajuste do cartão, sem recompilar. Suíte e2e inteira:
código 1, 733 passam, **14 falham**, 18 pulados. As 14 são os dois testes da Equipe que mudaram, nas
sete larguras. O verde deles fica para depois do ajuste em `src/`.

- **A Equipe, o vermelho:** `esperado: "Vice-presidente e diretor(a) financeiro(a)"`, `recebido:
  "Vice-presidente"`; a descrição junta, a mesma coisa; `os cartões mostram 5 cargos abaixo do nome, e o
  §4.3 tem 6`; `cargo: 6 textos, e não 5, um por cartão`. O esperado sai do §4.3, com a junção escrita no
  teste; cada cargo e cada linha também são procurados sozinhos.
- **O teste novo distingue o certo do errado,** com o cartão trocado no navegador, em 390 px: juntado como
  no D3, passa, com `cargos: 6`, `pessoas: 5`, `docentes: 2` e 15 textos de contraste; cargo sumido, cargo
  no cartão da Helena, linhas trocadas de ordem e segundo cargo com maiúscula, vermelho nos quatro.
- **O anel no WebKit:** 4 de 4 (duas faixas, 390 e 1280 px), **0 pixels em comum**, igual em 5 repetições.

| WebKit | Pixels do anel · de letra | Pior contraste no pixel | Alvo |
| --- | --- | --- | --- |
| 390 px, inicial | 4.339 · 26.561 (3 por px) | 4,79:1, na borda suavizada do círculo | 88,83 × 44 px |
| 390 px, processo seletivo | 4.844 · 32.096 (3 por px) | 6,38:1, sobre o círculo | 99,92 × 44 px |
| 1280 px, inicial | 1.958 · 12.985 (2 por px) | 4,84:1 | 88,83 × 44 px |
| 1280 px, processo seletivo | 2.188 · 15.943 (2 por px) | 9,05:1 | 99,92 × 44 px |

- **O Tab no WebKit:** nem Tab nem Option+Tab param em link no WebKit do Playwright nesta máquina; param
  só em botão e nas perguntas. O foco vem do `focus()`, que dá `:focus-visible`, conferido. Então **o
  caminho do teclado até o link não foi medido no WebKit**; no Chromium foi.
- **WebKit visto falhando (RP-12):** contorno antigo, 278, 737 e 1.179 pixels sobre letra (em 1280 px, no
  processo seletivo, passa, como no Chromium, porque ali ele não cruzava); anel na cor do cartão, `1,00:1`
  e `1,87:1`; alvo de 25,59 e 28,8 px; sem `::after`, `nenhum pixel de anel`. Cópias apagadas.
- **Na medida:** as capturas passaram à escala da tela, e não reduzidas. No Chromium, 1 por px, as
  contagens seguem em 0 em comum.
- **Não explicado:** numa execução intermediária do WebKit, 2 de 20 testes pararam com `browser has been
  closed`, enquanto os outros 18 falhavam por `OffscreenCanvas`, que ele não tem e saiu da medida. Não se
  repetiu.

## revisor

**Passagem 1, 18/12/2026, sobre o diff inteiro: aprovado com ressalva.** Nenhum achado bloqueia. Nenhum
cenário das specs perdido; nenhum teste afrouxado no código lido; a §7 do `SEGURANCA.md` soma 157. Sem
terminal: o líder técnico leu o diff dos quatro specs que já existiam contra a `main` e confirmou que
nenhum limiar caiu.

| n | Achado | Destino |
| --- | --- | --- |
| 1 | Este relatório: a aprovação dos prints entrou no meio do bloco literal do Portão 1 | Corrigido; os dois blocos iguais à fonte, byte a byte |
| 2 | `README.md` e comentário do `conteudo.test.ts`: diziam que só o número de pessoas muda o teste | Corrigido |
| 3 | Faltavam aqui as passagens de depois dos prints, o cartão novo, o WebKit e os 747 | Corrigido |
| 4 | `design.md`: o D5 sem a Q6 ajustada, e "Questões em aberto" velho | Corrigido |
| 5 | `sobre-e-equipe.ts`: comentário velho sobre o §4.2 | Corrigido |
| 6 | Linha longa de comentário em dois arquivos | Corrigido |

**Passagem 2, 18/12/2026, só sobre as correções: aprovado com ressalva.** Os seis fechados. Três achados
de texto, baixos: A, a explicação do `equipe.spec.ts` no `README.md` não era exata, e com menos de quatro
pessoas a conferência das 4 colunas também falha; B, o D5 citava só o teste de unidade; C, este
relatório precisava desta passagem. Corrigidos junto com o achado do guardião, menos o caso de menos de
quatro pessoas, que fica como desvio.

**Passagem 3, 18/12/2026, só sobre a correção do achado A1 do guardião: REPROVADO.** Três bloqueantes, de
texto, e quatro desvios. O líder técnico parou e levou ao gestor (regra 4 da dieta). Nada foi corrigido.

| n | Gravidade | Achado | Destino |
| --- | --- | --- | --- |
| 1 | bloqueia | `DADOS-PESSOAIS.md` §1 e §6.3, D5 e `README.md`: afirmam que o banco tem os nomes hoje e que a chave pública os lê. Não foi medido em qual projeto o `seed.sql` foi carregado; em 14/12/2026 a `faq` de produção devolveu 0 linhas | Q12 |
| 2 | bloqueia | `DADOS-PESSOAIS.md` §6.3: "Sem a linha do `seed.sql`, o nome volta" diz o contrário do certo | Q12 |
| 3 | bloqueia | `README.md`, "Apagar dado pessoal": "duas coisas, as duas vindas do formulário" contradiz a §1 nova | Q12 |
| 4 | baixa | A abertura do documento não cita a §6.3 | Q12 |
| 5 | baixa | "Três lugares" omite o `conteudo-institucional.md` e a spec | Q12 |
| 6 | baixa | O `README.md` pede a retirada no banco sem dizer que o passo não existe e que o `banco:semear` não serve | Q12 |
| 7 | informativa | Quem sai também do §4.2 derruba o `sobre-e-equipe.ts`, que exige cinco fundadores | Q12 |

## guardiao-appsec

O guardião não escreve: o líder técnico registra o relatório em uma tela por passagem, com a lista de
achados inteira; a saída de comando e o aceite do Gabriel vão literais.

**Passagem 1, 18/12/2026, diff e checklist inteiros: APROVADO COM RESSALVAS.** Bloqueante 0, alta 0,
média 0, baixa 1, informativa 2. Leu 38 dos 39 arquivos (este, por regra, não). AS-02, 04, 07 e 17: sem
achado. AS-03, 05, 06 e 08 a 14: não se aplicam. AS-15: não verificado até o P23.

| n | Item · severidade | Achado | Destino |
| --- | --- | --- | --- |
| A1 | AS-16 · baixa · confirmado | O `DADOS-PESSOAIS.md` novo dizia que os nomes não estão no banco. O `supabase/seed.sql`, linhas 72 a 89, insere os cinco e as duas docentes, publicados, e o anônimo pode ler. Quem pedisse a retirada receberia uma resposta falsa | Primeira correção reprovada na passagem 3 do revisor; corrigido de novo pela Q12 (a). Os dados não mudaram: a retirada é da `papeis-da-diretoria-no-banco` (Q13 (a)) |
| A2 | AS-16 · informativa · confirmado | O documento não diz como a própria pessoa pede a retirada | Registrado na §6.4, com destino na `lancamento-r1`; a Q14 leva ao gestor |
| A3 | AS-01 · informativa · confirmado | A §7 diz que os dois prints da Equipe foram conferidos no Portão 2, que ainda não aconteceu | Fica, porque é o texto mandado pelo gestor; só é verdade na `main` se ele confirmar a conferência na aprovação |

- **Não verificado por ele:** o que o banco tem hoje nas tabelas `ligantes` e `docentes`.

**Passagem 2, 18/12/2026, só sobre a correção da Q12 a Q14: APROVADO.** Bloqueante 0, alta 0, média 0,
baixa 0, informativa 2. A1, A2 e A3 fechados. Nenhum pedido de comando.

| n | Item · severidade | Achado | Destino |
| --- | --- | --- | --- |
| N1 | AS-16 · informativa · confirmado | A linha da `lancamento-r1` no PLANO não cita a pendência da §6.4 do `DADOS-PESSOAIS.md` (como a própria pessoa pede a retirada). Critério: a linha nomeia a pendência | Desvio declarado; proposto ao gestor para o briefing da `lancamento-r1` |
| N2 | AS-16 com AS-10 · informativa · confirmado | A §6.3 cita só a política da `0009`; a leitura pela chave pública depende também da concessão em `0012_concessoes_de_tabela.sql:43`. O texto erra para o lado cauteloso. Critério: citar as duas | Desvio declarado; proposto para a `papeis-da-diretoria-no-banco` |

- **Não verificado por ele:** em qual projeto os nomes estão hoje, o texto do LIG-05 e do LIG-11, e os
  cabeçalhos da prévia (AS-15), que ficam para o P23.
- **Riscos aceitos pelo Gabriel nesta change:** nenhum.

## Líder técnico — conferência de escopo

Escopo de escrita é instrução, não trava: depois de cada passagem, o `git status` só pode mostrar
arquivos do escopo daquele agente. Escopos esperados — `especificador` `openspec/` ·
`dev-frontend` `src/` · `dev-dados` `src/` e `supabase/` · `guardiao-visual` prints da change ·
`qa-acessibilidade` `tests/` · `revisor` nenhum · `guardiao-appsec` nenhum.

- **Arquivos fora do escopo, por agente:** `especificador` (18/12/2026): nenhum. `HEAD` `20ac1b4`,
  167 commits alcançáveis, índice vazio e `main` remota iguais antes e depois.
- **Maquetes do Portão 1** (18/12/2026): script temporário, fora do repositório, com estilo injetado no
  site compilado da `main`; nenhum arquivo do repositório mudou. Uma primeira execução falhou porque a
  política de conteúdo do site recusou o estilo injetado; a segunda desligou a política só naquele
  navegador de teste local.
- **Recusa da barreira** (18/12/2026): o comando que gravava o `ambiente-decidido.txt` foi recusado,
  por citar o caminho da configuração. O texto foi gravado com a ferramenta de edição, pela regra do
  Gabriel de 23/11/2026 (`inicio-completo`).
- **Apply, até a parada dos prints** (18/12/2026): depois de cada passagem de `qa-acessibilidade` (duas),
  `dev-frontend` (duas) e `guardiao-visual` (uma), nenhum arquivo fora do escopo na leitura final. `HEAD`
  `10a64d9`, 168 commits alcançáveis, índice vazio, a branch remota `10a64d9` e a `main` remota
  `20ac1b4` iguais às de antes, e a conferência do ambiente com código 0. Uma cópia temporária do QA
  (`tests/e2e/zz-*.spec.ts`, para o RP-12) apareceu no meio da segunda passagem, e ele a apagou.
  O conjunto `21128245` foi lido no fim, e não entre uma passagem e outra: `active · 0 · never ·
  deletion,non_fast_forward,pull_request,required_status_checks`, igual à leitura do Portão 1.
- **Depois dos prints aprovados** (18/12/2026): `dev-frontend` e `qa-acessibilidade` em paralelo,
  `guardiao-visual` e `guardiao-appsec`, uma passagem de cada, e o `revisor`, três. Nenhum arquivo fora do escopo; `HEAD`, 168 commits,
  índice, branch remota e `main` remota iguais aos de antes, e a conferência do ambiente com código 0. O
  conjunto `21128245` foi lido depois de cada passagem, com a mesma saída de cima. As pastas temporárias
  do QA sumiram no fim da passagem dele.
- **Escrita do líder técnico em `src/` e `tests/`** (18/12/2026): só comentário. A quebra de linha de três
  (`CartoesDaDiretoria.tsx`, `tipos.ts` e `FaixaDaInicial.module.css`) e o texto de dois
  (`conteudo.test.ts` e `sobre-e-equipe.ts`, achados 2 e 5 do revisor).

## Líder técnico — exceções ao RP-03

Duas linhas de token saíram do `src/estilos/tokens.css`, e nenhuma outra mudou:

- `--font-size-nome-do-fundador`: decisão do Gabriel de 17/12/2026, recomendação (2), literal acima.
- `--font-size-nome-do-ocupante`, com o comentário do bloco dele: decisão do Gabriel de 18/12/2026, 17:53,
  literal acima. A linha foi redigida pelo gestor e aceita pelo Gabriel ("sim").

## Líder técnico — o que mudou no apply

- **Q11 (a), gestor, 18/12/2026 18:55.** O D1 punha o traço do anel por dentro da altura da linha. Assim ele tocava
  o próprio `@liacup.unb`: de 1 a 3 pixels na inicial, nas sete larguras, e 1 no topo de
  `/processo-seletivo`, em 360 px. Ficou (a), o traço 2 px por fora em cima e embaixo, com 0 pixels sobre
  letra nas 14 medidas. A alternativa (b), só a base 2 px mais baixa, também dá 0, com o anel assimétrico.
- **Um teste que já existia mudou.** A suíte inteira, depois da primeira implementação, deu 7 falhas em
  `paginas-publicas.spec.ts`, no foco de todo controle: ele só lia o contorno e a sombra do próprio
  link. O `qa-acessibilidade` o fez ler também o anel do `::after`, sem exceção por nome, e o viu falhar
  com o `::after` escondido, transparente e parado. Depois, a suíte deu 743 passam, 0 falham, 18 pulados;
  com o cartão novo e o WebKit, 747 passam, 0 falham, 18 pulados.
- **O cartão de quem ocupa dois cargos** (Gabriel, 18/12/2026, 18:47, literal acima): uma linha de cargo
  e uma descrição. Mudaram a spec, o D3, o código, os testes e os dois prints da Equipe.
- **O anel no WebKit** (pedido do gestor): 4 de 4 passam em `webkit-390` e `webkit-1280`, com 0 pixels
  sobre letra. O foco vem do `focus()`, porque o WebKit do Playwright não para em link com Tab.
- **D2:** os pixels do anel saem de duas capturas sem texto. A razão está no `design.md`.
- **Recusas da barreira** (18/12/2026): o `git diff` com `--output`, que gravaria o diff na ponte, foi
  recusado, porque essa opção escreve arquivo; a entrega traz os comandos de leitura no lugar. Um script
  com esse texto dentro também foi recusado, e o texto foi gravado com a ferramenta de edição.
- **Fora do escopo:** o comentário de `src/componentes/layout/RodapePublico.module.css`, linha 119, ainda
  diz 9,11:1 para o mesmo par de cores, que mede 9,05:1.
- **Suíte e Lighthouse** (18/12/2026, tarefa 4.2): `npx playwright test` 0 (747 passam, 18 pulados), `npm
  test` 0 (2743), `npm run verificar` 0 e `npm run test:desempenho` 0: 100 em desempenho, acessibilidade e
  SEO nas seis páginas publicadas, três execuções cada; no não publicado, 100, 100 e SEO 66, só impresso.

## Q12, Q13 e Q14: a parada da 3ª rodada do revisor

**O que foi ao gestor**, literal (ponte, 18/12/2026 19:14):

````markdown
Q12. Como corrigir os 3 pontos que o revisor bloqueou? (1) a afirmação não medida sobre o banco, no `DADOS-PESSOAIS.md` §1 e §6.3, no D5 e no `README.md`; (2) uma frase invertida na §6.3; (3) `README.md`:693, que ainda diz "duas coisas, as duas do formulário".

- (a) Corrijo os 3 e os 4 desvios dele, com o texto do fim desta entrega, e rodo `revisor` e guardião mais uma vez · custo: uma rodada além do limite.
- (b) Tiro a §6.3 e digo só que o `seed.sql` também traz os nomes · custo: quem pedir a retirada do nome não fica sabendo do banco, e a rodada é obrigatória do mesmo jeito.
- Recomendo (a), porque é o documento que responde a quem pergunta pelo próprio dado.

Q13. O que fazer com os nomes no `seed.sql` e, talvez, no banco?

- (a) Ficam, documentados, e a retirada entra na `papeis-da-diretoria-no-banco` (R2), que já trata o `seed.sql` no LB-03 · custo: até lá, uma retirada pedida exige um passo no banco que ainda não existe. A linha entra no PLANO nesta change.
- (b) Saem do `seed.sql` já nesta change · custo: muda a camada de dados numa change de tela, e não limpa o banco que já os tenha.
- Recomendo (a), porque os mesmos nomes já são públicos na página e no repositório, e nenhuma página lê essas tabelas.

Q14. Como a própria pessoa pede a retirada do nome? O documento só prevê a troca pedida pela liga (achado A2 do guardião).

- (a) Fica pendente, escrito, com destino na `lancamento-r1`, junto das docentes · custo: a lacuna continua até lá.
- (b) Pelo mesmo caminho da Q6: ela pede à pessoa do LIG-05 e, até a resposta, à presidência · custo: a liga ainda não confirmou isso.
- Recomendo (a). O site está fora do ar até a `lancamento-r1`.
````

**A resposta do gestor**, literal (ponte, 18/12/2026 19:25):

````markdown
Change: preparar-lancamento-2 · Etapa: decisões Q12 a Q14 · Data: 2026-12-18 19:25

# Para o líder técnico

Conferido pelo gestor no disco: HEAD `10a64d9`, 28 entradas na árvore, nenhuma fora do escopo; o texto do Christian no `conteudo.test.ts` igual ao pedido; `supabase/seed.sql:72-89` com as cinco pessoas e as duas docentes, `publicado` verdadeiro; a política "publico le o que esta publicado" para `anon` em `supabase/migrations/0009_politicas_conteudo.sql:35-37`.

**Os dois prints novos da Equipe, conferidos pelo gestor em 18/12/2026 19:20:** em 390 e 1280 px, o cartão do Christian tem uma linha de cargo, "Vice-presidente e diretor(a) financeiro(a)", e uma descrição só, as duas do §4.3 ligadas por ". ", como o Gabriel pediu. Os outros quatro cartões não mudaram. Na §7 do `SEGURANCA.md`, troque "conferidos pelo gestor no Portão 2" por "conferidos pelo gestor em 18/12/2026, antes do Portão 2 (ponte, 19:25)". Assim a frase já é verdadeira, sem depender da aprovação seguinte.

## Decisões

- **Q12: (a), com o texto que você mandou**, nos três pontos e nos quatro desvios do `revisor`, se forem só texto. A frase "com as políticas de leitura aplicadas" tem base na `0009_politicas_conteudo.sql:35-37`: cite o arquivo e as linhas na §6.3. **Sem nova passagem do `revisor`**: foi a 3ª rodada, e eu confiro o texto no disco no Portão 2. Desvio do `revisor` que não for só texto vira desvio declarado, não correção. O `guardiao-appsec` faz a passagem 2, só sobre o diff desta rodada, porque ele ainda não viu a correção do A1 dele.
- **Q13: (a).** Os nomes ficam no `seed.sql`, documentados, e a retirada entra na `papeis-da-diretoria-no-banco` (R2), com a linha no PLANO nesta change. Motivo: os mesmos nomes já são públicos na página e no repositório, e nenhuma página lê essas tabelas.
- **Q14: (a).** Pendente, escrito, com destino na `lancamento-r1`, junto das docentes. Diga no documento que fecha com o LIG-11 aprovado pela liga, porque a nota de privacidade proposta ali já dá o caminho (escrever para o e-mail da liga).
- **A medição do banco:** não peço ao Gabriel. O texto diz "não foi medido", e o que importa para a pessoa (o nome já é público no repositório) não muda com o número.

## O que fazer

1. A correção da Q12 e a troca da frase da §7 acima.
2. A passagem 2 do `guardiao-appsec`, só sobre o diff da rodada.
3. Archive, commit, PR, CI, P23 em /, /processo-seletivo e /equipe no host do deployment do sha exato, registrado e commitado antes do merge. Entrega do Portão 2 na ponte, com a linha "Lado do GitHub". Para.
````

**O que foi feito:** os três bloqueantes e os quatro desvios corrigidos, só texto, em `DADOS-PESSOAIS.md`,
`README.md` e `design.md`; a linha dos prints na §7 do `SEGURANCA.md`; e a linha da
`papeis-da-diretoria-no-banco` no PLANO. Sem nova passagem do `revisor`, por decisão do gestor.

## Conferência depois das últimas passagens

Depois da passagem 1 do guardião, da passagem 3 do revisor e da passagem 2 do guardião, sempre igual ao
de antes: `git status --porcelain` com 28 linhas, índice vazio, HEAD `10a64d9`, 168 commits, `main` remota
`20ac1b4`, a branch remota em `10a64d9`, a conferência do ambiente com código 0 e o conjunto `21128245` em
`active · 0 · never · deletion,non_fast_forward,pull_request,required_status_checks`.

## Archive, 18/12/2026

- `npx --no-install openspec archive preparar-lancamento-2 --yes`: 4 requisitos alterados e 1 acrescentado,
  em três specs. Os quatro caminhos da §6 e da §7 do `SEGURANCA.md` passaram ao do archive.
- **Ajuste depois das passagens:** a validação estrita da spec principal recusou o primeiro requisito da
  `pagina-equipe`, com 595 caracteres (o limite é 500). Saiu dele a frase sobre juntar os cargos e as
  descrições, que o cenário "Uma pessoa em dois cargos" já diz inteira, na spec e na cópia arquivada.
  Nenhum cenário mudou. O `revisor` e o guardião não viram esta troca; vai declarada ao gestor.

## Antes do envio e P23, 18/12/2026

**Antes do commit `66e1308ff4b724101d54d9f68ad41030e5f54598`**, na árvore final: `npm run verificar` 0;
`openspec validate --all --strict` 0, 15 de 15; `npm test` 0, 2743 de 2743 (rodado antes do último corte no
texto da spec); conferência do ambiente 0; busca de segredo 0, 0 achados; busca do link da Vercel 1, saída
vazia. O `npx playwright test` não foi repetido: desde os 747, só mudaram comentários e documentos, e o CI
do PR o roda inteiro.

**O segredo de proteção da Vercel.** `curl 8.7.1`. Linha do `.env`, contada com `grep -c` antes do uso: nome
1, aspas duplas 0, aspas simples 0, `#` 0, vazio ou espaço depois do `=` 0, espaço no fim 0, as duas últimas
depois de tirar o `\r`. `git rev-parse main` igual à `main` remota, `20ac1b4af7b2ddffadc3fc5f6aa57e7edb3ca4b7`.
As buscas do valor em `66e1308`, em `10a64d9`, na árvore e no índice: código 1 e saída vazia nas quatro. O
nome da variável no código: código 1, saída vazia.

**PR 35**, base `main`, `headRefOid` igual ao HEAD.

**P23 na prévia de `66e1308ff4b724101d54d9f68ad41030e5f54598`.** HEAD igual ao `ls-remote` da branch. As
duas formas do `gh api`, código 0:

```
deployments?sha=66e1308ff4b724101d54d9f68ad41030e5f54598  ->  8676354317 · Preview · vercel[bot] · o mesmo sha
deployments/8676354317/statuses  ->  success	https://portal-liacup-qyr9d6tzf-liacup1.vercel.app	vercel[bot]	2026-12-18T22:26:44Z
```

Host aceito pela regra antes de ler o segredo (`qyr9d6tzf`, sem hífen). `curl` com código 0 em `/`,
`/processo-seletivo` e `/equipe`. Linha de status e cabeçalhos conferidos, iguais nas três fora o
`X-Matched-Path`, com os nonces mascarados:

```
HTTP/1.1 200 OK
Content-Security-Policy: default-src 'self'; script-src 'self' 'nonce-…' 'strict-dynamic'; style-src 'self' 'nonce-…' 'unsafe-hashes' 'sha256-zlqnbDt84zf1iSefLU/ImC54isoprH/MRiVZGskwexk='; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'
Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()
Referrer-Policy: strict-origin-when-cross-origin
Strict-Transport-Security: max-age=63072000
X-Content-Type-Options: nosniff
X-Matched-Path: /  ·  /processo-seletivo  ·  /equipe
X-Robots-Tag: noindex
```

Vale para esse commit. O seguinte, que só registra esta seção, é medido de novo, e o resultado vai na
entrega da ponte.

## O CI do PR reprovou o anel da inicial, 18/12/2026

**Execução `50401777694`, sobre `74b305f`: vermelha.** 741 passam, 18 pulados, 6 falham, as seis na faixa da
inicial, em 390, 430 e 480 px: o anel de foco cruza 7 pixels de letra em volta do link (6 em cores
forçadas), e 0 no texto do link. Local, no Windows, as mesmas medidas dão 0.

**Causa:** nessas três larguras o link está no meio da linha, depois de "Instagram". O anel avança 4 px para
cada lado, e o espaço entre as palavras tem cerca de 4 px: o traço encosta no "m". No Windows sobrava uma
fração de pixel. É defeito da folga, e não do teste, que não mudou.

**O que o `dev-frontend` mediu**, nas 14 combinações de faixa e largura, no Windows:

| Versão | Pixels sobre letra | Efeito no texto em repouso |
| --- | --- | --- |
| Anel com 3 px de cada lado | 1 ou 2, no próprio link, em 10 testes | nenhum · descartada |
| Anel com 4 px e respiro fixo de 2 px no link | 0 | 4 das 14 quebram a linha em outro ponto; a inicial em 390 px passa de 3 para 4 linhas |
| Anel com 4 px e respiro fixo de 1 px no link | 0 | só a inicial em 390 px muda, de 3 para 4 linhas; de 320 a 1440 px, 8 de 2242 medidas mudam o número de linhas |

Entrou a de 1 px, para o CI medir no Linux. A escolha muda o texto em repouso e os prints do foco, e foi ao
gestor como Q15.

Com 1 px: `npm run verificar` 0; os testes do anel e do foco, 61 passam, 6 pulados, 0 falham.

**Execução `50406168405`, sobre `ba03f1b`, com 1 px: verde.** 747 passam, 0 falham, 18 pulados; 0 pixels
sobre letra nas 14 medidas do Chromium no Linux e nas 4 do WebKit.

## Q15 e Q16: o respiro do link

**O que foi pedido ao Gabriel e ao gestor**, literal (ponte, 18/12/2026 20:17):

````markdown
**PEDE AO GABRIEL:** olhar `preparar-lancamento-2-q15/inicial-390-antes.png` e `inicial-390-depois.png` e dizer se aprova o "depois". Muda isto: no celular de 390 px, o aviso da inicial passa de 3 para 4 linhas, e "seletivo." fica sozinho na última. A moldura em volta do link só aparece para quem navega por teclado.

Q15. Como dar folga ao anel sem ele tocar a palavra ao lado?

- (a) 1 px fixo de cada lado do link, nas duas faixas. É o que está no PR · custo: a quarta linha em 390 px na inicial. De 320 a 1440 px, o número de linhas muda em 8 de 2242 medidas.
- (b) 2 px de cada lado · custo: mais folga, mas a quebra de linha muda em 4 das 14 medidas, e a quarta linha em 390 px continua.
- (c) Anel mais estreito, com 3 px de cada lado, sem mexer no texto · custo: reprovado, toca o próprio link em 1 ou 2 pixels, em 10 testes.
- Recomendo (a), porque é a menor mudança que dá 0 pixels sobre letra no Linux, no Windows e no WebKit.

Q16. As passagens depois desta correção. O `revisor` já fez três, e a dieta manda você decidir.

- (a) `guardiao-visual` refaz os quatro prints do foco, e `revisor` e guardião passam só sobre esta rodada: duas linhas de CSS, os comentários delas, o D1 e o relatório · custo: uma passagem de cada.
- (b) Sem o `revisor`, como na Q12, e você confere o diff · custo: CSS novo sem revisão independente.
- Recomendo (a), porque desta vez é código, e não só texto.
````

**A resposta do Gabriel e a do gestor**, literal (ponte, 18/12/2026 20:55):

````markdown
Change: preparar-lancamento-2 · Etapa: decisões Q15 e Q16 · Data: 2026-12-18 20:55

# Para o líder técnico

Conferido pelo gestor: HEAD `ba03f1bed15cc1b1cff4065af1d5cc7ee1fd45aa`, igual ao remoto e ao `refs/pull/35/head`; PR 35 aberto, `mergeable_state` `clean`; 4 commits desde a `main`, nenhum com atribuição; o `ba03f1b` muda só duas linhas de CSS em `src/` (uma em cada faixa); `public`, `package*.json`, `.claude` e `.github` iguais à `main`; árvore limpa. As imagens `inicial-390-antes.png` e `inicial-390-depois.png` vistas.

## A resposta do Gabriel, literal

Pergunta (a sua entrega, levada pelo Gabriel ao gestor, 18/12/2026 20:49): se aprova o "depois" de `preparar-lancamento-2-q15/inicial-390-antes.png` e `inicial-390-depois.png`.

Resposta do Gabriel, 18/12/2026 20:49, literal: "prefiro a mais espaçada"

Leitura do gestor: "a mais espaçada" é o "depois", com o respiro de 1 px no link e o aviso em 4 linhas no celular. Registre a pergunta, a resposta e esta leitura.

## Decisões

- **Q15: (a).** 1 px de cada lado do link, nas duas faixas, como está no PR. Corrija o D1 com o respiro.
- **Q16: (a).** O `guardiao-visual` refaz os quatro prints do foco; o `revisor` e o `guardiao-appsec` passam uma vez, só sobre o diff desta rodada. Entram nela: as duas linhas de CSS e os comentários, o D1, o relatório, os prints novos e a frase tirada da spec `pagina-equipe` no archive, que nenhum dos dois viu. Achado de texto que não bloqueia vira desvio.
- **N1 do guardião:** aceito. A pendência da §6.4 do `DADOS-PESSOAIS.md` vai às minhas notas para o briefing da `lancamento-r1`.
- **N2 do guardião:** corrija aqui, nesta rodada: a §6.3 cita também a concessão de `supabase/migrations/0012_concessoes_de_tabela.sql:43`, ao lado da política da `0009`. É uma citação, e o `revisor` já passa sobre a rodada.
- **Desvios aceitos:** a frase tirada do requisito da `pagina-equipe` para caber nos 500 caracteres, porque o cenário já a diz; a correção do anel no PR antes da minha decisão.
- **Os prints do foco na §7:** "aprovados pelo Gabriel em 18/12/2026" (o "depois" da Q15). Eu confiro os quatro novos no Portão 2, contra o "depois" que ele aprovou.

## O que fazer

1. A Q16 (a) e a N2. As leituras do lado do GitHub depois de cada passagem.
2. Commit, push, CI do PR verde e o P23 do commit final em /, /processo-seletivo e /equipe, no host do deployment do sha exato, registrado e commitado antes do merge.
3. Entrega do Portão 2 na ponte, com o sha do topo, os quatro prints do foco novos em `preparar-lancamento-2-prints/` e a linha "Lado do GitHub". Para. O merge só com a minha aprovação no sha.
````

**O que foi feito:** o D1 com o respiro; a §6.3 do `DADOS-PESSOAIS.md` com a concessão da `0012` (N2 do
guardião); a linha dos prints do foco na §7 do `SEGURANCA.md`; e os quatro prints refeitos.

### guardiao-visual, terceira passagem, só o anel (18/12/2026)

**0 defeito.** Mesmo método, com build novo sobre `ba03f1b`; o CSS do "antes" também zera o respiro do link,
porque a `main` não o tem, e o "antes" deu 0 pixels diferentes do anterior. Seis diferenças entre o "depois"
novo e o antigo, todas do respiro aprovado na Q15:

| n | Onde | Diferença |
| --- | --- | --- |
| 1 | Inicial, 390 | O aviso passa de 3 para 4 linhas, com "seletivo." na última; parágrafo de 76,8 para 102,4 px |
| 2 | Inicial, 390 | Cartão de 296 para 321,5 px e faixa de 440 para 465,5 px; botão e círculo descem 25,6 px |
| 3 | Inicial, 390 | Contato e rodapé descem 25,6 px, com a mesma altura; página de 3049 para 3074 px |
| 4 | Inicial, 390 | Link e anel 1 px à direita; "para", 2 px |
| 5 | Inicial, 1280 | Link e anel 1 px à direita, 1 px para dentro da margem do texto; o resto da linha, 2 px; quebras e alturas iguais |
| 6 | `/processo-seletivo`, 390 e 1280 | Link e anel 1 px à direita; o resto da linha, 2 px; quebras e alturas iguais |

- O recorte da inicial em 390 px tem 0 pixels diferentes do `inicial-390-depois.png` que o Gabriel aprovou.
  Nos outros três há de 13 a 63 pixels com diferença pequena de cor, sem causa investigada.
- O foco não move nada: 182 elementos da inicial na mesma posição, em 390 e 1280 px.
- sha256 dos novos, iguais no repositório e na ponte: `bb0f6fe7…` (inicial 390), `a6eacb25…` (inicial 1280),
  `e4b903e5…` (processo seletivo 390) e `27c790bc…` (processo seletivo 1280). Os outros quatro não mudaram.
- Não verificado: outras larguras, hover e cores forçadas; a Equipe não foi reaberta.

### revisor, passagem 4, só a rodada do anel (Q16 (a), 18/12/2026)

**Aprovado com ressalva, 0 bloqueante.** Conferiu os 7 itens da rodada: o CSS só com token e sem mover o
texto no foco, o D1, a §6.3 contra as duas migrações, a §7, a frase tirada da `pagina-equipe`, os blocos
literais e os quatro prints. Cinco achados de texto, que viram desvio pela decisão do gestor:

| n | Gravidade | Achado |
| --- | --- | --- |
| 1 | baixa | `FaixaDoTopo.module.css` passou de 149 para 151 linhas; o limite da PADROES §2.2 fala de componente e não diz se vale para CSS |
| 2 | baixa | `REFERENCIA-VISUAL.md:130` não cita o respiro de 1 px nem a quarta linha em 390 px |
| 3 | informativa | `SEGURANCA.md:1075` diz dos quatro prints "o 'depois' que ele aprovou na Q15", e a pergunta ao Gabriel citava só a inicial em 390 px |
| 4 | informativa | `pagina-equipe`: a regra de juntar os cargos ficou só no cenário do Christian; outra pessoa com dois cargos não teria a forma escrita |
| 5 | informativa | Aqui, em "Antes do envio e P23", "o seguinte é medido de novo" não aconteceu com `74b305f` nem `ba03f1b`; o P23 que vale é o do commit final |

### guardiao-appsec, passagem 3, só a rodada do anel (Q16 (a), 18/12/2026)

**APROVADO.** Bloqueante 0, alta 0, média 0, baixa 0, informativa 1. O N2, da §6.3, fechado. AS-01, 02, 04,
07, 10 e 16 sem achado novo; AS-15 fica para o P23; os demais não se aplicam.

- **I1 · AS-01 · informativa · confirmado:** o mesmo ponto do achado 3 do revisor. O Gabriel viu o "depois" da
  inicial em 390 px; os outros três prints refeitos são conferidos pelo gestor no Portão 2. Critério: a linha
  ou este relatório distinguir as duas coisas, o que fica dito aqui. Desvio.
- **Pedidos de comando P1 a P5:** `git grep -c -a --untracked` do link da Vercel neste arquivo e de "vercel" nos
  quatro prints: código 1 e saída vazia nos cinco.
- **Riscos aceitos pelo Gabriel:** nenhum.

Depois de cada uma das três passagens desta rodada: HEAD `ba03f1b`, 171 commits, índice vazio, `main` remota
`20ac1b4`, a branch remota em `ba03f1b`, o ambiente com código 0 e o conjunto `21128245` em
`active · 0 · never · deletion,non_fast_forward,pull_request,required_status_checks`. O `git status` só mudou
pelos quatro prints, do `guardiao-visual`, e pelos quatro documentos do líder técnico.

## P23 da versão final do site, 18/12/2026

**Na prévia de `e2b1529cb120d4c2c7dcaf47eea446bfd0e26473`**, o commit com a versão final do site. HEAD igual ao
`ls-remote` da branch. Linha do `.env` contada antes do uso, com `grep -c`: nome 1, aspas duplas 0, aspas
simples 0, `#` 0, vazio ou espaço depois do `=` 0, espaço no fim 0, as duas últimas depois de tirar o `\r`. As
buscas do valor do segredo no commit, na árvore e no índice: código 1 e saída vazia nas três.

```
deployments?sha=e2b1529cb120d4c2c7dcaf47eea446bfd0e26473  ->  8677900755 · Preview · vercel[bot] · o mesmo sha
deployments/8677900755/statuses  ->  success	https://portal-liacup-1lssslji8-liacup1.vercel.app	vercel[bot]	2026-12-19T00:00:43Z
```

Host aceito pela regra antes de ler o segredo (`1lssslji8`, sem hífen). `curl` com código 0 em `/`,
`/processo-seletivo` e `/equipe`: `HTTP/1.1 200 OK` nas três, o `X-Matched-Path` de cada rota, o
`X-Robots-Tag: noindex` e os cinco cabeçalhos, com os mesmos valores do P23 de `66e1308`, acima.

Este registro entra num commit que só muda este arquivo. A medida desse commit, que é o topo do PR, vai na
entrega do Portão 2, na ponte.
