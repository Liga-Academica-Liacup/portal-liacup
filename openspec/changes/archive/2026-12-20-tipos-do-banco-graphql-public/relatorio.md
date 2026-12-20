# Relatório — tipos-do-banco-graphql-public

## Portão 1

Aprovado pelo gestor no próprio briefing, na ponte, 20/12/2026 16:35, literal: "**Q10: (a).** Correção imediata, numa
change curta só para isso. **O Portão 1 dela fica aprovado por este briefing**, com o escopo fechado abaixo: traga direto
o Portão 2."

## A falha, literal

Execução `50665107720`, `main` em `53f69f623f54c9187e4e53bbe95693f5c62a260d`, job "Tipos do banco", código 1:

```text
Tipos do banco — projeto yrmingntgzsojwnqfhmn

  regerado agora: 720 linha(s)
  versionado:     692 linha(s)

  linhas comparadas: 720

=== DIVERGENTE — tipos do banco ===

  só o banco tem:      28 linha(s)
  só o versionado tem: 0 linha(s)

  Só o banco tem (5 de 28; o número é o da linha no regerado):
    linha 15: graphql_public: {
    linha 16: Tables: {
    linha 17: [_ in never]: never
    linha 18: }
    linha 19: Views: {

  Só o versionado tem: nenhuma linha.

  Ou o esquema do banco mudou, ou a plataforma mudou o que gera sem o esquema mudar,
  ou alguém editou o arquivo à mão. Rode `npm run banco:tipos`, confira o diff e
  versione o resultado.
```

O mesmo job estava verde na execução `50647335760`, da `main`, às 13:00 do mesmo dia. Os outros três jobs da
`50665107720` ficaram verdes.

## A medida da causa

- **O gerador, no projeto de teste:** traz o mesmo esquema, e o arquivo também passa a 720 linhas. Fora o
  `graphql_public`, só a versão do PostgREST difere do versionado (`17.1` no teste, `14.18` em produção).
- **A API dos dois projetos**, perguntada com a chave pública por um esquema que não existe: "Only the following schemas
  are exposed: public, graphql_public".
- **A entrada GraphQL dos dois projetos**, com a chave pública: "pg_graphql extension is not enabled." Por ela, nada do
  banco sai hoje. No teste, a lista de extensões também não a traz.
- **O que a change anterior podia ter mudado:** a chamada que o job faz ao gerador é a mesma; as migrações `0014` a `0016`
  ainda não estão em produção; e o token de teste foi recusado em produção, com 403, em 20/12/2026.
- **O Gabriel mexeu nisso?** Pergunta: "hoje, quando você conferiu os painéis do Supabase, mudou alguma coisa em 'Exposed
  schemas' ou em GraphQL?" Resposta dele, 20/12/2026 16:30, literal: "nao mexi".

**Hipótese, não provada:** a plataforma mudou o que o gerador traz, sem o esquema mudar. Já aconteceu em dezembro de 2026, com a
mesma CLI 2.115.0 (README, "`DIVERGENTE` sem ninguém ter mexido no banco"; relatório da `banco-acordado-e-tipos`). Uma
busca na internet não achou anúncio.

**A regra do README para linha de função:** manda parar e avisar. `graphql` é uma função, o trabalho parou, e o gestor
decidiu pela Q10 (a).

## Líder técnico — o arquivo

- **Como foi feito:** gerado do projeto de teste em 20/12/2026, com a linha da versão trocada para `14.18`. O token desta
  máquina não alcança produção.
- **`git diff --numstat main -- src/lib/supabase/tipos.ts`:** `28 0`. Só linhas acrescentadas: 25 do tipo do esquema e 3
  das constantes.
- **Não medido:** as 28 linhas contra produção, uma a uma. O log mostra 5, e elas são iguais. A contagem bate: 720 linhas,
  28 a mais e 0 a menos. A prova é o job na `main`, depois do merge.
- **Quem escreveu:** a proposta, as tarefas e o arquivo são do líder técnico, sem `especificador` nem `dev-dados`: o
  briefing fechou o escopo, e o arquivo é saída de ferramenta.
- **Recusa da barreira:** um comando que gravava o `ambiente-decidido.txt` citava a configuração do Claude Code e foi
  recusado. Os arquivos foram gravados pela ferramenta de escrita.

## Agentes que não entraram

`especificador`, `dev-frontend`, `dev-dados`, `guardiao-visual` e `qa-acessibilidade`: não há tela nem código escrito à
mão.

## `revisor` — passagem 1, 20/12/2026

**Veredito: APROVADO.** 6 de 6 arquivos. As 28 linhas são 25 (15 a 39) e 3 (711 a 713), sem segredo nem dado; a versão segue
`14.18`. Quem usa os tipos (`navegador.ts`, `servidor.ts` e `tests/politicas/clientes.ts`) continua no esquema `public`,
o padrão da biblioteca: nada muda.

Três achados baixos, só neste relatório, e os três corrigidos: a falha literal estava cortada nas três últimas linhas; o
precedente bem medido é o de dezembro de 2026, e não o de 18/11; e faltava citar a regra do README para linha de função.

## `guardiao-appsec` — passagem 1, levantamento, 20/12/2026, checklist inteiro

**Veredito: APROVADO COM RESSALVAS**, à espera de 9 pedidos de comando. Bloqueante 0 · alta 0 · média 0 · baixa 1 ·
informativa 3. Nenhum achado nasce das 28 linhas. Classificação confirmada: passo 1.

- **Achado 1 · AS-10 · baixa · de antes desta change** (lacuna confirmada, exploração em hipótese):
  `catalogo-de-acesso.sql:8` e `:57`, `lista-nominal.mjs:2-4`, `tipos.ts:15`. A API expõe `public` e `graphql_public`, e o
  verificador só lê `public` e `privado`. Uma tabela sem RLS, ou uma função com poder do dono, criada no `graphql_public`
  ficaria alcançável com a chave pública, e o verificador diria VERIFICADO. Critério: ele lê todo esquema exposto, e é
  visto falhando com um objeto plantado ali. Prazo: R2, antes de uma página ler o banco.
- **Achado 2 · AS-10 · informativa · de antes:** `SEGURANCA.md:181-208` e `config.toml:11`. A §3 não cita os esquemas
  expostos nem o GraphQL. Se alguém ligar a extensão no painel, nasce uma segunda entrada da API, com as mesmas políticas
  (conhecimento geral, não medido), e nada avisa. Critério: a §3 diz o que é exposto e que o GraphQL está desligado, com
  conferência ou limite declarado.
- **Achado 3 · AS-10 · informativa · desta change:** `proposal.md:11-12` e `ci.yml:239-274`. O arquivo veio do teste, e o
  job que o compara com produção só roda na `main`. Critério: o job sai VERIFICADO depois do merge, registrado na entrega.
- **Achado 4 · AS-10, com AS-02 e AS-04 · informativa · de antes:** `SEGURANCA.md:1126`, `:1129`, `:1130` e `:1132`. LB-01,
  LB-19, LB-20 e LB-30 estão como resolvidas, e a migração de produção ainda não aconteceu. Critério: a migração hoje, ou as
  linhas voltam na primeira tarefa da `-3` (Q11). Até lá, nenhuma conta em produção.

**Os pedidos**, todos na lista fechada. P1 a P8 (`git grep -c -a --untracked -e '<padrão>' -- <este relatório>`, com os
padrões `sb_secret_`, `sb_publishable_`, `sbp_`, `eyJ`, `gh[pousr]_`, `github_pat_`, `postgres…://` e o do link da
Vercel): saída vazia e código 1 nos oito. P9 (`git diff main -- src/lib/supabase/tipos.ts`): 28 linhas acrescentadas,
nenhuma retirada, só as do `graphql_public`.

## Líder técnico — conferência de escopo e suíte, 20/12/2026

- **Arquivos fora do escopo, por agente:** nenhum em nenhuma passagem. Árvore, índice (vazio), `HEAD` `53f69f6`, 192
  commits, `main` remota e conjunto `21128245` (ativo, 0 dispensas, 4 regras) iguais antes e depois.
- **Suíte:** `npm run verificar` 0; `npm test` 0, 2978 testes; `openspec validate --all --strict` 0, 16 de 16;
  `git diff --exit-code main -- src/app public` 0; `conferir-ambiente-local.mjs` 0, 21 comparados e 1 aceito.

## `revisor` — passagem 2, 20/12/2026, depois da correção do relatório

**Veredito: APROVADO.** As três correções conferem com as fontes. Uma informativa: dizer que os 9 pedidos do guardião
rodaram. Rodaram: P1 a P8 com saída vazia e código 1, e o P9 com as 28 linhas.

## `guardiao-appsec` — passagem 2, decisão, 20/12/2026, checklist inteiro

**Veredito: APROVADO.** Bloqueante 0 · alta 0 · média 0 · baixa 0 · informativa 2, as duas de antes desta change. Nenhum
pedido de comando. Nenhum risco aceito da §6 é tocado.

- **I1 · AS-10:** o verificador não lê o `graphql_public`, e nada acusa se a `pg_graphql` for ligada. É o achado 1 do
  levantamento, que o classificou como baixa. Fica valendo a mais alta, baixa, até o gestor decidir o destino (Q12).
- **I2 · AS-10:** as quatro linhas que saíram da §6 antes da migração de produção. É o achado 4, já decidido pela Q11.

As leituras de antes e depois das duas passagens ficaram iguais.
