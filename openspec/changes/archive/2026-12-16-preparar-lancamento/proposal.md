# Proposta · preparar-lancamento (R1-14)

## Por quê

O lançamento da R1 precisa de coisas que não dependem da liga: cabeçalhos de segurança, uma página
de "não encontrada" com a cara do site e o SEO do site inteiro (`PADROES-DE-CODIGO.md` §11.2). Hoje
nenhuma resposta traz política de conteúdo, um endereço inexistente mostra a página crua do
framework, e `sitemap.xml` e `robots.txt` não existem. Fazer isso agora, com o interruptor
desligado, deixa a `lancamento-r1` só com o que vem da liga e com o interruptor ligado.

**Nada aqui liga o site em produção.** `SITE_PUBLICADO` continua desligado, e a produção continua
com a raiz em construção e as demais rotas com 307 para `/` (Q3 abre exceção nominal só para
`/robots.txt` e `/sitemap.xml`).

## A dieta: a change se divide

Contadas com honestidade, os itens 1 a 4 do briefing dão **14 tarefas**; os itens 1 a 8, **22**
(os itens 5 a 8 somam 8: anel de foco 3, token 1, `DADOS-PESSOAIS.md` 1, nota de privacidade 3).
Pela regra do briefing, **esta change fica com os itens 1 a 4**; os itens 5 a 8 vão para a
`preparar-lancamento-2`, descrita no fim, sem spec delta aqui.

## O que muda

1. **Registros de depois do merge da `autonomia-dos-agentes`** (primeira tarefa), da entrega final
   na ponte de 2026-12-16 19:03: PR 31 MERGED em `bc4ad91`; CI `49913704887` com os 4 jobs verdes;
   branch apagada; conjunto de regras `21128245` igual antes e depois; prévia `8613187322`
   (`success`, `vercel[bot]`, sha `39bacc271a1e40f650e5e790f1167c1cc45fcb39`). Os três itens do
   Gabriel da tarefa 1.2 daquela change (o botão do `Banco acordado`, o aviso de falha e os nomes
   dos segredos) ficam registrados como **não vistos**.
2. **Cabeçalhos de segurança em toda resposta:** `Content-Security-Policy` (com `frame-ancestors
   'none'`), `Strict-Transport-Security`, `X-Content-Type-Options`, `Referrer-Policy` e
   `Permissions-Policy`. A forma da política de script é a Q1. Um teste lê os cabeçalhos em cada
   rota da lista única, nos dois modos, e o P23 os lê na prévia.
3. **Página 404 na composição do site:** cabeçalho, rodapé, um título e um link para a inicial,
   com o texto da Q2. Com o site não publicado, endereço inexistente continua indo para `/`.
4. **SEO do site inteiro:** `sitemap.xml` e `robots.txt` gerados da lista única (o que respondem
   com o site não publicado é a Q3); JSON-LD `Organization` na inicial, com nome, endereço do site,
   e-mail, Instagram e o vínculo com a UnB (liberado pela liga em 07/12/2026,
   `conteudo-institucional.md` §1); imagem de Open Graph nas páginas da lista (Q4); e o cenário
   "Endereço de prévia marcado pela hospedagem" (Q6).

**`Access-Control-Allow-Origin: *` da hospedagem nas páginas estáticas: não importa na R1.** A
resposta é pública e igual para todos, e o `*` não vale para pedido com credencial: um site de fora
não lê a homologação usando o cookie do link compartilhável de quem a visita. Passa a importar na R3,
quando houver resposta que depende de sessão. Não conferido: quais respostas trazem o cabeçalho;
o P23 desta change registra. Com a Q1 (a), as páginas deixam de ser estáticas, e o cabeçalho pode
sumir delas.

## Critérios de aceite

1. Os cabeçalhos do item 2 lidos por teste em cada rota da lista única, nos dois modos, na resposta
   307 e na 404; na prévia, pelo P23, com o commit achado pela API de deployments com o sha de 40
   caracteres (`SEGURANCA.md` §5).
2. RP-12 em cada verificação nova: cabeçalho retirado deixa o teste vermelho, nomeando cabeçalho e
   rota; página tirada da lista some do `sitemap.xml` e o contador cai; a conferência do `noindex`
   fica vermelha diante de um endereço sem ele (Q6).
3. e2e verde nas 7 larguras, nos dois modos do interruptor, e no WebKit em 390 e 1280 px; axe 0;
   nenhuma rolagem horizontal; nenhuma violação da política de conteúdo nas páginas medidas.
4. Lighthouse: desempenho ≥ 90, acessibilidade ≥ 95 e SEO ≥ 95 nas páginas da lista.
5. Produção não publicada idêntica: raiz em construção, pixel a pixel em 390 e 1280 px, e as outras
   rotas com 307 para `/` (salvo a exceção da Q3).
6. `guardiao-visual` nos prints da 404 em 390 e 1280 px.

## Questões para o gestor (Portão 1)

**Q1. A política de script (CSP).** Sem `'unsafe-inline'` e sem mais nada, **não dá com o App
Router**: o framework põe script embutido em toda página (a documentação dele só mostra a política
sem nonce com `'unsafe-inline'`; `design.md`, D2). Hash à mão também não dá, porque o script embutido
muda por página e por compilação.

- (a) Nonce por pedido · custo: **toda página passa a ser renderizada a cada visita** (a
  documentação diz: sem prerenderização estática, sem cache na borda, mais carga no servidor); o
  interruptor já roda a cada pedido, então o código cresce pouco; o desempenho ≥ 90 precisa ser
  medido de novo.
- (b) Hash pela integridade de recurso, experimental · custo: recurso marcado como experimental
  pela documentação; cobre os arquivos de script, e **não está provado** que cobre o script
  embutido; se não cobrir, as páginas quebram, e só o e2e mostra.
- (c) `'unsafe-inline'` em script, com o resto estrito (`object-src 'none'`, `base-uri 'self'`,
  `frame-ancestors 'none'`) · custo: a política não protege contra script injetado; na R1 não há
  entrada de visitante nem HTML montado com dado variável (AS-03, AS-04), mas o guardião pode dar
  achado de AS-15, e aceitar esse risco é do Gabriel.
- Recomendo (a), porque é o caminho documentado e estável; se o desempenho cair abaixo de 90, o dev
  para e volta como Qn, sem trocar de opção sozinho.

**Q2. O texto da 404** (rótulo de interface, registrado na `REFERENCIA-VISUAL.md` §7).

- (a) Título "Página não encontrada" e link "Voltar para a página inicial" · custo: nenhum.
- (b) Título "Esta página não existe" e link "Ir para o início" · custo: "início" é menos claro
  como destino do link (§11.1: o link diz o destino).
- Recomendo (a), porque é a frase que quem chega já reconhece, e o link nomeia o destino.

**Q3. `robots.txt` e `sitemap.xml` com o site não publicado em produção.** Hoje os dois levam 307
para `/` (o interruptor manda tudo que não é imagem nem fonte para a raiz).

- (a) `robots.txt` com `Disallow: /` e `sitemap.xml` com 404, sem redirecionar, até o
  `SITE_PUBLICADO` ligar; ligado, os dois viram os da lista sozinhos · custo: o interruptor ganha
  duas exceções por endereço exato, e o critério "as outras rotas com 307" ganha essas duas,
  nomeadas.
- (b) Igual a (a), mas o `sitemap.xml` responde 200 com a lista vazia · custo: o mesmo de (a), e
  um mapa válido e vazio é sinal estranho ao buscador.
- (c) Deixar como hoje · custo: o buscador segue o 307, recebe a página em construção no lugar do
  `robots.txt` e trata como "sem regra"; nada impede indexar a raiz em construção.
- Recomendo (a), a do gestor, porque diz ao buscador exatamente o que está acontecendo e se desfaz
  sozinha no lançamento.

**Q4. A imagem de Open Graph** (1200 × 630 px, sem foto e sem texto além do que está na logo).
Arquivos: a logo em `assets/logo-liacup.png` (a maior variante; `logo-liacup-512.png` se a maior
não servir), o desenho da borboleta do site (vetor, o mesmo das páginas) e as cores dos tokens. Os
prints das três ficam com o líder técnico, fora do repositório.

- (a) A logo centrada sobre o creme do fundo do site (`--color-bg`), com duas borboletas pequenas
  em lilás (`--color-accent-300` e `-400`) nos cantos opostos · custo: o mais discreto; em miniatura,
  a logo fica pequena.
- (b) Dividida ao meio: à esquerda, o roxo escuro (`--color-accent-800`) com uma borboleta grande
  nos tons claros; à direita, o creme com a logo · custo: mais marcante; o recorte quadrado de
  algumas redes pode cortar uma das metades.
- (c) A borboleta grande ao centro sobre o lilás claro (`--color-accent-200`), com a logo pequena
  embaixo · custo: a borboleta domina, e a liga é menos reconhecível pela logo.
- Recomendo (a), porque sobrevive a qualquer recorte e é o par de cores que a página inicial já
  usa.

**Q5. O endereço do site no mapa, no canônico e no JSON-LD.** O canônico de hoje é
`https://liacup.com.br` (`PADROES-DE-CODIGO.md` §11.1 e spec `seo`), e esse endereço responde 308
para `https://www.liacup.com.br` (`SEGURANCA.md` §5, modo base). Mapa e canônico apontando para um
endereço que redireciona são sinais trocados ao buscador.

- (a) Manter `https://liacup.com.br` no código e levar à `lancamento-r1` a inversão do
  redirecionamento no painel do domínio (`www` para o domínio sem `www`), que é do Gabriel · custo:
  até lá, o mapa aponta para endereço que redireciona; nenhum documento muda agora.
- (b) Trocar tudo para `https://www.liacup.com.br` · custo: muda o §11.1 dos padrões (nível 3 da
  hierarquia, acima desta proposta) e um cenário da spec `seo`.
- (c) Deixar como está · custo: o sinal trocado vai ao ar no lançamento.
- Recomendo (a), porque não mexe em documento de nível 3 e resolve no lugar certo, antes do
  lançamento.

**Q6. O cenário "Endereço de prévia marcado pela hospedagem".** O cenário original (arquivado na
`pagina-processo-seletivo`) era sobre a **nota de SEO medida num endereço com `noindex`**, com só a
auditoria `is-crawlable` desligada (§11.3). O briefing o descreve como **"prévias e homologação com
noindex, produção sem"**. Quem põe o `noindex` hoje é a hospedagem, não o código.

- (a) O cabeçalho da hospedagem, conferido pelo P23 na prévia e na produção; a nota de SEO medida na
  prévia fica fora, declarada · custo: nenhum código; o RP-12 é a mesma conferência apontada para a
  produção (sem `noindex`), que fica vermelha; a prévia não deixa de ter `noindex` para a
  demonstração.
- (b) O site emite o próprio `noindex` fora da produção · custo: uma leitura nova de variável de
  ambiente da hospedagem; um erro nela tira a produção do buscador.
- (c) (a) mais o Lighthouse na prévia, com a regra do `is-crawlable` · custo: forma nova de comando
  com o segredo da prévia na §5 do `SEGURANCA.md`, que é do Gabriel aceitar.
- Recomendo (a), porque já é o que a homologação faz hoje, verificado, e não põe a produção em risco.

## Conflitos encontrados

- **Purpose da spec `seo`** diz que sitemap, robots e dados estruturados são da `lancamento-r1`. O
  líder técnico ajusta a frase no archive (a spec delta não muda Purpose).
- **`PLANO-DE-DESENVOLVIMENTO.md` §7:** a tabela da R1 termina na `lancamento-r1` (linha 12) e cita
  nela cabeçalhos, sitemap, 404 e nota de privacidade. Esta change e a `-2` não têm linha. Fica para o
  gestor dizer se esta change acrescenta as linhas; não está nas tarefas.

## Fora de escopo

- `SITE_PUBLICADO`, Search Console, fotos, Equipe com um cartão por pessoa (`lancamento-r1`).
- CI e ressalvas de processo (R1-15).
- Os itens 5 a 8 do briefing (`preparar-lancamento-2`, abaixo).
- Lighthouse rodando na prévia (Q6 (c), se não escolhida).
- Manifesto web e ícones de 192 e 512 px.

## Capacidades

### Novas

- `cabecalhos-de-seguranca`: os cabeçalhos de toda resposta, a política de conteúdo e a verificação
  deles a cada alteração e na prévia.

### Modificadas

- `seo`: mapa do site, arquivo de robôs, dados estruturados, imagem de compartilhamento e o
  `noindex` fora da produção (só requisitos acrescentados).
- `navegacao-publica`: a página de não encontrada com a moldura do site (requisito acrescentado).

A spec delta segue as recomendações de Q1 a Q6. Decisão diferente no Portão 1 muda o requisito
afetado antes do `/opsx:apply`.

## Impacto

- **Código:** o interruptor, a configuração do framework, o layout raiz, a 404, os geradores de
  `robots.txt`, `sitemap.xml` e da imagem de compartilhamento, a função de metadados e a inicial.
  Nenhuma dependência nova (o gerador de imagem vem com o framework).
- **Testes:** e2e novos (cabeçalhos, 404, SEO); unidade da função de metadados e do JSON-LD.
- **Documentos:** `SEGURANCA.md` §3 (linha da change), `REFERENCIA-VISUAL.md` §7 (rótulo da 404),
  `README.md` (o que o `robots.txt` faz em cada modo).
- **Guardião:** checklist inteiro, passo 1 (o interruptor, a configuração do framework e o
  `SEGURANCA.md` estão no gatilho).
- **RP-14:** aplica-se à 404; o resto não muda tela.
- **Exceção de escopo a aprovar:** o `dev-frontend` também escreve `next.config.ts`, fora de `src/`.

## Para a preparar-lancamento-2

**Escopo:** itens 5 a 8 do briefing. **Estimativa: 10 tarefas** (anel de foco 3, token 1,
`DADOS-PESSOAIS.md` 1, nota de privacidade 3, suíte inteira 1, revisor e guardião 1).

- **Item 5, anel de foco do Instagram nas duas faixas escuras** (topo de `/processo-seletivo` e faixa
  da inicial, Q12 (c) da `inicio-completo`). Qn: (a) tirar a caixa de 44 px desses dois links pela
  exceção de link dentro de texto do critério 2.5.8 da WCAG 2.2 (cuidado: a constitution exige 44 px
  em todo alvo, nível 1; a exceção precisa de decisão do Gabriel); (b) manter 44 px e afastar o anel
  do texto (deslocamento do contorno); (c) trocar a cor do anel só ali. Prints antes e depois em 390
  e 1280 px.
- **Item 6, o token órfão `--font-size-nome-do-fundador`** (`src/estilos/tokens.css:412`; busca
  feita: nenhum uso fora dessa linha). **Conflito:** RP-03 e a spec `design-tokens` exigem que a
  diferença do `tokens.css` mostre só linhas acrescentadas, e o `CLAUDE.md` põe token existente entre
  o que não muda sem decisão escrita do Gabriel. Qn: (a) remover com a decisão do Gabriel registrada
  como exceção do RP-03; (b) manter com comentário "sem uso".
- **Item 7, `DADOS-PESSOAIS.md`:** a entrada dos nomes da diretoria (autorização da liga pelo
  Christian, 07/12/2026; prazo ligado ao mandato de 1 ano, Estatuto Art. 11º § 4º, mês exato no
  LIG-05; quem retira o nome ao fim da gestão). Sem Qn além do mês, que espera a liga.
- **Item 8, nota de privacidade.** **Conflito no nível 1:** o princípio 5 da constitution manda o
  texto da liga ir ao ar "como está" e proíbe inventar; um texto do gestor no ar antes de a liga
  aprovar só entra com decisão do Gabriel. **Conflito no nível 4:** a spec `navegacao-publica` diz
  que o rodapé SHALL mostrar só páginas da lista única, e o briefing quer a página fora da lista com
  link no rodapé. O PLANO §11 diz que pendência da liga não segura entrega, mas o §12 diz que "o que
  falta fica fora da tela, não aparece como rascunho". Qn: (a) publicar com a origem "proposta do
  gestor, a validar pela liga", com decisão do Gabriel e emenda da spec da lista; (b) esperar a liga e
  publicar já aprovada; (c) a página entra na lista, com a coluna do rodapé. Proposta de texto, para
  a Qn: "Este site não coleta dados de quem o visita e não usa cookies de rastreamento. Os nomes da
  diretoria aparecem com autorização da Liga. Para pedir a retirada de um nome, escreva para
  liacup.unb@gmail.com." **A conferir antes:** a hospedagem guarda registro de acesso (endereço de
  IP) por conta própria; "não coleta dados" pode não ser verdade sem essa ressalva.
