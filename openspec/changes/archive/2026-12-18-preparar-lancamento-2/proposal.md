# Proposta · preparar-lancamento-2 (R1-14b)

## Por quê

Restam três itens da `preparar-lancamento` que não dependem da liga, e uma decisão do Gabriel de
12/12/2026 ainda não aplicada: na Equipe, um cartão por pessoa. Hoje o nome do Christian aparece em
dois cartões, o anel de foco do link do Instagram risca as letras vizinhas nas duas faixas escuras, e
os nomes da diretoria estão publicados no código sem finalidade, base legal nem prazo escritos.

## O que muda

1. **O registro** da entrega final da `limpeza-do-ci-e-processo-2`, a saída dos blocos do Gabriel, a
   linha do Achado 2 na §6 do `SEGURANCA.md` e os três desvios de texto.
2. **O anel de foco** do link do Instagram, no topo de `/processo-seletivo` e na faixa da inicial. O
   alvo continua com 44 px; o anel passa a ter a altura da linha de texto e não cruza letra nenhuma. A
   cor não muda. O botão da faixa da inicial também não.
3. **O token `--font-size-nome-do-fundador` sai.** A Equipe não precisa dele: o título do cartão usa
   um token que já existe, de 18 px.
4. **`docs/DADOS-PESSOAIS.md`** ganha a entrada dos nomes da diretoria.
5. **A Equipe com cinco cartões, um por pessoa:** o nome é o título; embaixo, o cargo e a descrição. O
   cartão do Christian traz os dois cargos numa linha e as duas descrições num parágrafo (ajuste do
   Gabriel, 18/12/2026).

**Dieta: o item 5 cabe.** São 13 tarefas, numa sessão. Se o Portão 1 ou o apply passar de 15, o item 5
sai para uma change própria, logo depois desta.

**Maquetes** (18/12/2026), em `C:\Projetos\liacup-ponte\preparar-lancamento-2-prints\portao-1\`:
`maquete-equipe-1280.png`, `maquete-equipe-390.png` e `maquete-foco.png`.

## Critérios de aceite

1. Anel: nenhum pixel sobre letra, contraste de pelo menos 3:1 e alvo de pelo menos 44 px, nas duas
   faixas e nas sete larguras, por teste visto falhando contra o CSS de hoje (RP-12).
2. Equipe: texto idêntico ao §4.3, cinco cartões, nenhum título repetido, por teste.
3. Lado a lado em 390 e 1280 px de `/equipe` e do foco, com cada diferença classificada, e os prints
   aprovados pelo Gabriel.
4. e2e verde nas sete larguras e nos dois modos do interruptor, axe 0, nenhuma rolagem horizontal.
   Lighthouse ≥ 90, acessibilidade ≥ 95 e SEO ≥ 95 em `/`, `/processo-seletivo` e `/equipe`.
5. Com o site não publicado, `/processo-seletivo` e `/equipe` respondem 307 para `/`.
6. `npm run verificar`, `npm test`, `npx playwright test` e `openspec validate --all --strict` com
   código 0.
7. P23 nas três rotas, no deployment do sha exato, commitado antes do merge; merge preso ao sha.

## Questões para o Portão 1

As tarefas seguem as recomendações. **Dependem do Gabriel:** a Q4 (b), por escrito. A Q7 e a Q8 tocam a
liga e a lei: sugiro que o gestor as leve a ele.

**Q1. A ordem dos cartões.**

- (a) A do documento, pelo primeiro cargo de cada pessoa: Eloah, Christian, Helena, Ágata, Carlos ·
  custo: em 390 px, 98 px de vazio abaixo da Eloah (150 px de altura, ao lado dos 248 px do Christian).
- (b) Christian por último · custo: o vice-presidente aparece depois dos diretores, e a ordem deixa de
  ser a do Estatuto.
- Recomendo (a), porque a ordem dos cargos tem significado e o vazio é pequeno.

**Q2. A grade.**

- (a) 4 colunas no desktop e 2 no celular, como no protótipo e hoje, com os cartões alinhados pelo
  topo · custo: em 1280 px, o Carlos fica sozinho na segunda linha, à esquerda.
- (b) 5 colunas acima de 1024 px · custo: diverge do protótipo, e quatro dos cinco nomes quebram em
  duas linhas (com 4 colunas, só o da Ágata).
- Recomendo (a), porque mantém a composição aprovada.

**Q3. O círculo de foto.** O briefing diz "fica como está, sem foto", e hoje não há círculo nenhum nos
cartões da diretoria.

- (a) Continua sem círculo · custo: nenhum; os círculos voltam com as fotos.
- (b) Entra o círculo vazio do protótipo · custo: muda a spec e mostra cinco círculos cinza.
- Recomendo (a), que é a leitura literal de "como está".

**Q4. O token `--font-size-nome-do-ocupante`** (15,5 px) fica sem uso depois do item 5.

- (a) Fica no arquivo, com o destino `lancamento-r1` registrado · custo: um órfão novo no lugar do que
  sai.
- (b) Sai junto, com o bloco de comentário dele · custo: uma segunda exceção ao RP-03, que só o Gabriel
  dá, por escrito. A diferença do `tokens.css` deixa de ser "só essa linha".
- Recomendo (b) se a frase do Gabriel vier antes do apply; senão, (a).

**Q5. A cor da descrição do cargo.**

- (a) `--color-neutral-700`, 5,53:1 · é a terceira linha do protótipo, corrigida para passar em AA (o
  `--color-neutral-600` dele mede 3,61:1) · custo: a cor muda em relação a hoje.
- (b) `--color-accent-700`, como hoje · custo: cargo e descrição ficam com a mesma cor e o mesmo
  tamanho, e no cartão do Christian se misturam.
- Recomendo (a), porque separa o cargo da descrição.

**Q6. Quem retira o nome ao fim da gestão.** Não achei regra de passagem de gestão no README nem nos
documentos; só o §9 do conteúdo a cita, para os números.

- (a) A nova presidência pede, e quem mantém o repositório troca os nomes por uma change · custo:
  depende de a nova presidência saber disso.
- (b) O Secretário(a)-Geral, que cuida do cadastro dos membros (§4.3), pede, com a mesma execução ·
  custo: dá ao cargo uma tarefa que a liga não confirmou.
- Recomendo (a), porque é quem assume que tem interesse em corrigir a página. Nos dois casos, o passo
  manual vai também para o README (constitution, princípio 1).

**Q7. A base legal.** A constitution (princípio 6) pede finalidade, base legal e prazo, e o briefing
não traz a base. Isto não é parecer jurídico.

- (a) Legítimo interesse em identificar quem responde pela liga, a base que o documento já usa para as
  mensagens, com a autorização da liga registrada · custo: ninguém com formação jurídica conferiu.
- (b) Consentimento · custo: pede o aceite de cada uma das cinco pessoas, e não só o do Christian; até
  lá, a entrada fica incompleta.
- Recomendo (a), dizendo no documento que a base não passou por revisão jurídica.

**Q8. O que a autorização do Christian cobre.** Em 07/12/2026 a liga mandou **só os primeiros nomes**;
os nomes completos vieram do Estatuto (§4.2), por decisão do Gabriel. O guardião já apontou isso (A2 da
`respostas-da-liga`).

- (a) O documento diz exatamente isso, citando o §4.3 · custo: fica escrito que falta a confirmação da
  liga para o nome completo.
- (b) Pedir a confirmação ao Christian antes do merge · custo: a change passa a depender da liga.
- Recomendo (a), e que o gestor ponha a confirmação na solicitação de insumos, sem segurar a change.

**Q9. Os nomes das duas docentes.** O relatório da `respostas-da-liga` previu a entrada para "diretoria
e docentes"; o briefing pede só a diretoria, e o mandato de 1 ano não vale para elas.

- (a) O documento declara que os nomes delas também estão no site e que a entrada está pendente, na
  `lancamento-r1` · custo: pendência escrita.
- (b) A entrada delas entra aqui · custo: alguém precisa decidir prazo e quem retira.
- Recomendo (a), porque não inventa prazo e não deixa o documento dizer menos do que o site mostra.

**Q10. Quando o Gabriel aprova os prints.** O briefing os leva a ele no Portão 2, mas a §7 do
`SEGURANCA.md` pede, no mesmo diff, quem aprovou cada binário, e o repositório é público.

- (a) Uma parada curta antes do commit: os prints vão à ponte, o Gabriel aprova, e só então entram com
  a linha da §7 · custo: uma ida e volta a mais. É o que se fez na `respostas-da-liga`.
- (b) Os prints ficam só na ponte, e o relatório guarda o nome e o sha256 de cada um · custo: a prova
  visual fica fora do repositório.
- Recomendo (a), porque mantém a prova na change e não muda o sha depois do Portão 2.

## O que fica dito sem solução

**Retirar um nome do site não o retira do histórico do Git,** que é público. Os cinco nomes já estão
lá. O `DADOS-PESSOAIS.md` vai declarar isso.

## Fora de escopo

- A nota de privacidade: só com o LIG-11 aprovado, na change que aplicar o retorno da liga.
- Fotos, conteúdo novo e qualquer mudança no `conteudo-institucional.md`.
- O mês do fim do mandato: "a confirmar pela liga (LIG-05 da solicitação de insumos)".
- Banco (R2), `SITE_PUBLICADO` e a atualização da `release/1.0.0`.
- As formas raras de YAML da verificação das ações (`lancamento-r1`).

## Capacidades

### Modificadas

- `pagina-equipe` (3 requisitos): um cartão por pessoa, com o nome como título.
- `pagina-inicial` (1 requisito): o anel do link da faixa não cruza o texto.
- `pagina-processo-seletivo` (1 requisito novo): o foco do link do Instagram na faixa do topo.

## Impacto

- **Código:** `src/features/equipe/`, os estilos das duas faixas em `src/features/processo-seletivo/`,
  `src/estilos/tokens.css` e `tests/e2e/`. Nenhuma dependência nova e nenhum token novo.
- **Documentos:** `docs/DADOS-PESSOAIS.md`, `docs/REFERENCIA-VISUAL.md`, `docs/SEGURANCA.md`,
  `docs/PLANO-DE-DESENVOLVIMENTO.md` e `README.md`.
- **Do Gabriel:** aprovar os prints (RP-14) e, se quiser a Q4 (b), uma frase.
- **Guardião:** checklist inteiro, pelo `SEGURANCA.md`, `DADOS-PESSOAIS.md` e PLANO no diff.
- **Desvio do briefing:** a branch é `claude/project-thread-dawmtp`, nome dado pelo ambiente da sessão.
