# Relatório — preparar-lancamento

Cada agente escreve a própria seção; a do agente que não entrou recebe uma linha dizendo por quê.
Número quando houver número. Incompleto declarado incompleto.

## Origem da change

Briefing R1-14 do gestor, na ponte (`para-o-dev.md`, "Change: preparar-lancamento · Etapa: briefing
(Portão 1 pendente) · Data: 2026-12-16 19:20"), cópia em
`liacup-ponte/historico/2026-12-16-1920-preparar-lancamento-briefing.md`.

## Questões do Portão 1, entregues ao gestor na ponte em 16/12/2026 19:45

As Q1 a Q6 estão literais em `proposal.md`, "Questões para o gestor (Portão 1)". A Q7 é da entrega,
literal:

> Q7. (Minha, desta entrega.) A tabela da R1 no PLANO §7 não tem linha para R1-14 nem R1-15. (a)
> esta change acrescenta as duas linhas (e a da `-2`) numa tarefa a mais, 15 no total · (b) fica
> para a R1-15. Recomendo (a): o plano volta a dizer o que está em obra, dentro do limite.

## Portão 1 aprovado pelo gestor, 16/12/2026 19:55 — literal (`para-o-dev.md`)

````
Change: preparar-lancamento · Etapa: Portão 1 aprovado · Data: 2026-12-16 19:55

# Para o líder técnico

**Portão 1 aprovado pelo gestor**, 16/12/2026, com a divisão: itens 1 a 4 nesta change, 5 a 8 na `preparar-lancamento-2`. Conferido: branch `feat/preparar-lancamento` em `7fc32a1` no remoto, os três prints da Q4. Registre literal no `relatorio.md`.

## Decisões do gestor

- **Q1 (a):** nonce por pedido. Se o Lighthouse de desempenho cair abaixo de 90 em alguma página da lista, pare e traga como Qn, com o número medido.
- **Q2 (a):** "Página não encontrada" e o link "Voltar para a página inicial".
- **Q3 (a):** `Disallow: /` e sitemap 404 com o site não publicado, pelas duas exceções de endereço exato no interruptor.
- **Q4 (a):** logo centrada no creme com as duas borboletas lilás. Na imagem final, confira que a logo continua legível com recorte quadrado central (600 × 600) e mostre esse recorte no Portão 2.
- **Q5 (a):** o código fica com `https://liacup.com.br`. A inversão do redirecionamento no painel da Vercel entra no meu pedido consolidado ao Gabriel antes da `lancamento-r1`. Registre isso como pendência com destino.
- **Q6 (a).**
- **Q7 (a):** as linhas da R1-14, da `-2` e da R1-15 no PLANO §7, numa tarefa a mais (15 no total).

Os conflitos que você apontou para a `preparar-lancamento-2` (44 px contra a constitution, a retirada do token, a nota de privacidade) ficam para o briefing dela: eu levo ao Gabriel o que for dele antes de escrever. Não faça nada deles aqui.

Próximo passo: `/opsx:apply` nesta branch, a partir da tarefa 1.1, até o Portão 2 na ponte (PR aberto, CI verde, P23 na prévia pelas formas da §5). Pare no Portão 2.
````

**Pendência com destino (Q5 (a)):** a inversão do redirecionamento de domínio (hoje
`liacup.com.br` responde 308 para `www`), no painel da Vercel, é passo do Gabriel; o gestor a leva
no pedido consolidado antes da `lancamento-r1`. Até lá, canônico, mapa e JSON-LD apontam para
`https://liacup.com.br`.

## Líder técnico — tarefa 1.1, registros de depois do merge da `autonomia-dos-agentes`

Fonte: `liacup-ponte/historico/2026-12-16-1903-autonomia-dos-agentes-entrega-final.md`, conferida
pelo gestor no GitHub (`para-o-dev.md` de 16/12/2026 19:20).

- PR 31 MERGED em 2026-12-16T21:50:50Z, commit de merge
  `bc4ad912e9139be21721d95630a17bd1bba490ab`.
- CI do push na `main`: `49913704887`, os 4 jobs verdes (Tipos do banco, Build para a barreira da
  chave, Verificacoes, Chave fora do pacote).
- Branch `chore/autonomia-dos-agentes` apagada no remoto e na máquina.
- Conjunto de regras `21128245` igual antes e depois do merge: `active 0 never
  deletion,non_fast_forward,pull_request,required_status_checks`.
- Prévia do segundo commit: deployment `8613187322`, `success`, `vercel[bot]`, sha
  `39bacc271a1e40f650e5e790f1167c1cc45fcb39` (40 caracteres).
- Os três itens do Gabriel da tarefa 1.2 daquela change (o botão do `Banco acordado`, o aviso de
  falha e os nomes dos segredos): **não vistos**, até ele responder.

## especificador

- **Artefatos:** `openspec/changes/preparar-lancamento/proposal.md`, `design.md`, `tasks.md`,
  `specs/cabecalhos-de-seguranca/spec.md` (nova, 4 requisitos), `specs/seo/spec.md` (6 acrescentados),
  `specs/navegacao-publica/spec.md` (1 acrescentado) e `.openspec.yaml` · **11 requisitos** · **14
  tarefas**. Dieta: itens 1 a 4 = 14 tarefas; itens 1 a 8 = 22; os itens 5 a 8 foram para a seção
  "Para a preparar-lancamento-2" da proposta (estimativa 10 tarefas), sem spec delta.
- **Questões em aberto:** Q1 política de script (recomendo (a) nonce); Q2 texto da 404 (recomendo
  (a) "Página não encontrada" / "Voltar para a página inicial"); Q3 robots e sitemap não publicados
  (recomendo (a) `Disallow: /` e 404); Q4 composição da imagem de compartilhamento (recomendo (a)
  logo sobre creme); Q5 host do canônico e do mapa, que hoje redireciona 308 (recomendo (a) manter e
  levar a inversão do redirecionamento à `lancamento-r1`); Q6 o que o cenário da prévia cobre
  (recomendo (a) cabeçalho da hospedagem pelo P23). Conflitos: Purpose da spec `seo`; tabela da R1 do
  PLANO sem linha para R1-14 e R1-15; para a `-2`, token contra RP-03 e nota de privacidade contra o
  princípio 5 e a spec da lista única.
- **Incompleto:** não rodei `openspec instructions` nem `openspec validate` (esta passagem não tem
  terminal); segui o `schema.yaml` e os modelos de `node_modules/@fission-ai/openspec/schemas/spec-driven/`.
  Códigos de saída do `validate --strict` e do `validate --all --strict`: **não medidos**, para o
  líder técnico rodar. Não conferidos: se o cabeçalho do config chega à resposta 307; se o estilo
  embutido do framework exige `'unsafe-inline'`; as medidas de `assets/logo-liacup.png`; quais
  respostas trazem `Access-Control-Allow-Origin: *`. O `.openspec.yaml` foi criado por mim (não
  existia).

## dev-frontend

Tarefas 2.1, 3.2, 4.1 e 4.2, em 16/12/2026.

- **Arquivos:** M `next.config.ts` (4 cabeçalhos fixos, exceção aprovada) · M `src/proxy.ts` (política com
  nonce nos três caminhos; exceções exatas `/robots.txt` e `/sitemap.xml`) · M `src/app/layout.tsx`
  (`await connection()`) · A `src/app/not-found.tsx` e `.module.css` · A `src/app/robots.ts`,
  `src/app/sitemap.ts` (`force-dynamic`) · A `src/app/imagem-de-compartilhamento/route.tsx` e
  `ComposicaoDaImagem.tsx` (`force-static`) · A `src/app/(site)/(publicas)/_inicio/dados-da-organizacao.ts`,
  `.test.ts` e `DadosEstruturadosDaLiga.tsx` · M `src/app/(site)/(publicas)/page.tsx` · M
  `src/lib/utils/metadados.ts` e `.test.ts` · A `src/lib/utils/politica-de-conteudo.ts`, `valor-do-token.ts` e os
  dois testes · A `src/componentes/ui/desenho-da-borboleta.ts`, M `BorboletaDaLiga.tsx` (mesmo desenho,
  agora compartilhado) · M `src/componentes/layout/RodapePublico.tsx` (só comentário) · **tokens novos:**
  nenhum; a imagem lê `--color-bg`, `--color-accent-100` a `-400`, as duas opacidades e a espessura da
  antena do `tokens.css` na compilação.
- **Comandos:** `npm run verificar` código 0 (181 arquivos varridos, 0 valor à mão) · `npm test` código 0,
  30 arquivos, 2558 testes, 0 falhas · `npm run build` código 0 · `npx playwright test` **código 1: 572
  passaram, 7 falharam, 18 pulados**. As 7 são o mesmo teste antigo, `tests/e2e/interruptor.spec.ts:203`, nas 7
  larguras: `/robots.txt recebeu 200, Location ausente (esperado 307 para /)`, o comportamento de antes da Q3
  (a). Atualizá-lo é do `qa-acessibilidade` (tarefa 2.2/4.3).
- **Curl local** (3000 publicado, 3001 não): os cinco cabeçalhos na 200, na **307 de `/sobre`** e na 404;
  nonce diferente a cada resposta. `/endereco-que-nao-existe` 404 / 307; `/em-construcao` publicado 404.
  `/robots.txt`: publicado 200 `Allow: /` + `Sitemap: https://liacup.com.br/sitemap.xml`; não publicado 200
  `Disallow: /`. `/sitemap.xml`: publicado 200 com 6 `<loc>`; não publicado 404, corpo vazio. Nenhum
  `Location` nos quatro. `/arquivo.txt`, `/outro.xml` e `/ROBOTS.TXT` no não publicado: 307.
  `/imagem-de-compartilhamento`: 200 `image/png` 1200 × 630 (não publicado: 307). `og:image` absoluto, 1200,
  630, alt "Logo da LIACUP" nas páginas da lista; 0 na raiz não publicada. JSON-LD: 1 bloco na inicial
  publicada, 0 na raiz não publicada. 404: `<title>Página não encontrada · LIACUP</title>`, `noindex`, um
  `h1`, nenhum `aria-current`; menu lateral abre e fecha nela e na inicial, em 390 px.
- **RP-12 do JSON-LD:** com a sigla trocada, vermelho: `campo "alternateName": no JSON-LD "LIACUPX", no
  documento "LIACUP"` (1 falha, 5 passaram); de volta, `Campos do JSON-LD conferidos contra o documento: 8`.
- **Risco do D4, JavaScript da raiz não publicada** (Chromium, 390 e 1280 px iguais): antes 7 scripts,
  472.909 bytes (141.272 transferidos); depois 8 scripts, 500.884 bytes (151.491 transferidos), +10.219
  transferidos, o código cliente do menu que a 404 raiz leva a toda rota.
- **Imagem contra o esboço `composicao-a.png`:** 756.000 pixels, 3.844 com diferença acima de 8 de 255, a maior
  de 41 (reamostragem da logo e das bordas). Recorte central 600 × 600: a logo fica inteira (x 380 a 820, y 95 a
  535) e legível. O recorte ficou fora do repositório, com o líder técnico.
- **PARADA, a decidir (Q1):** a política barra estilo embutido do framework. O `next/image` escreve
  `style="color:transparent"` em toda imagem (`node_modules/next/dist/shared/lib/get-img-props.js:409`), e o
  navegador registra `style-src-attr`: 1 violação na raiz não publicada, 2 na 404, em `/sobre`,
  `/processo-seletivo`, `/projetos` e `/equipe`, 4 na inicial e em `/contato`, 0 na vitrine. Nenhuma violação de
  script. A tela não muda (o estilo só esconde o texto alternativo enquanto a imagem carrega). Não afrouxei.
  Opções para o gestor: (a) `'unsafe-hashes' 'sha256-zlqnbDt84zf1iSefLU/ImC54isoprH/MRiVZGskwexk='` em
  `style-src`, que libera só esse valor exato; (b) anular o estilo nas 5 imagens (`style` próprio no
  `<Image>`), sem tocar na política, mudando a página em construção (**não medido**: se a tela fica igual
  pixel a pixel); (c) aceitar e declarar as violações, o que contradiz a spec ("nenhuma violação").
- **Melhorias de UI ou UX propostas:** nenhuma.
- **Incompleto:** as violações acima, à espera da decisão. Não medidos: Lighthouse (4.4), `npm run dev` com a
  política (o `style-src` só com nonce pode quebrar o estilo em desenvolvimento; a documentação do Next usa ali
  `'unsafe-inline'`, que eu não pus), a imagem nas redes de verdade e o comportamento na Vercel.

## dev-dados

- **Migrações:** `<números>` · **tabelas:** `<nomes>`
- **Acesso por linha:** `banco:rls` <código> · políticas: <n permissões, n recusas>
- **Tipos:** `banco:tipos:check` <código>
- **Incompleto:** <o que, ou "nada">

## guardiao-visual

- **Comparado:** <n> páginas × <larguras> · lado a lado em `openspec/changes/<change>/prints/`
- **Diferenças:** <n> — <n> adaptação aprovada · <n> correção obrigatória · <n> melhoria a
  aprovar · <n> defeito
- **Cada diferença, uma linha:** <onde · o que mudou · caso>
- **Não comparado:** <qual página e por quê, ou "nada">

## qa-acessibilidade

- **Cobertura:** <páginas> × <larguras>
- **Medições:** axe <n> violações · rolagem horizontal <n> larguras com defeito · alvos <n>
  medidos / <n> abaixo de 44 px · foco <n> / <n> sem foco visível
- **Verificação nova demonstrada falhando:** <qual, ou "nenhuma verificação nova">
- **Defeitos:** <arquivo · largura · o que> · **sem cobertura:** <o que, ou "nada">

## revisor

- **Veredito:** <aprovado | aprovado com ressalva | reprovado>
- **Conferiu:** <n> arquivos · <n> critérios de aceite · <n> regras
- **Achados:** <arquivo · o que está errado · regra violada, ou "nenhum">
- **Não conseguiu conferir:** <o que, ou "nada">

## guardiao-appsec

O guardião não escreve: o líder técnico registra o relatório em uma tela por passagem, com a lista
de achados inteira; a saída de comando e o aceite do Gabriel vão literais.

- **Veredito:** <BLOQUEADO | APROVADO COM RESSALVAS | APROVADO> · bloqueante <n> · alta <n> ·
  média <n> · baixa <n> · informativa <n> · conferência <completa | curta (AS-01 e AS-09)>
- **Achados:** <código · severidade · confiança · arquivo:linha · cenário · critério, ou "nenhum">
- **Pedidos de comando:** <Pn · AS-xx · comando · saída literal, mascarada · código de saída; ou
  Pn · AS-xx · recusado · motivo; ou "nenhum">
- **Riscos aceitos pelo Gabriel:** <código · achado · aceite literal do Gabriel · motivo · prazo ·
  change que resolve · data, ou "nenhum">

## Líder técnico — conferência de escopo

Escopo de escrita é instrução, não trava: depois de cada passagem, o `git status` só pode mostrar
arquivos do escopo daquele agente. Escopos esperados — `especificador` `openspec/` ·
`dev-frontend` `src/` · `dev-dados` `src/` e `supabase/` · `guardiao-visual` prints da change ·
`qa-acessibilidade` `tests/` · `revisor` nenhum · `guardiao-appsec` nenhum.

- **Arquivos fora do escopo, por agente:** <agente · arquivo, ou "nenhum em nenhuma passagem">
