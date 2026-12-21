# Proposta · pagina-noticias (R2-3)

13 tarefas, dentro do limite: a proposta não divide a change. Se a sessão não couber, vale a divisão do briefing (a
migração da categoria primeiro, numa change própria, com o passo do Gabriel; a página depois).

## Por quê

O PLANO §7, R2, pede "lista, filtro por categoria e cartão com link externo, com `rel="noopener noreferrer"` (LB-19)". É a
primeira página que lê o banco. A camada de leitura já existe e foi medida (relatório, item 3: o cache de 5 minutos vale).
Falta a categoria no banco, a página e um jeito de deixar a página fora do ar até a R2, porque a R1 ainda não foi lançada e
o que estiver na `main` quando a liga ligar o `SITE_PUBLICADO` vai ao ar.

## Regras desta change

- **A. A R1 continua igual.** Com a R2 desligada, `/noticias` não aparece no menu, no rodapé, no mapa do site nem por
  endereço direto, nos dois modos do `SITE_PUBLICADO`, também na homologação (`release/1.0.0`). Um teste prova que as seis
  páginas da R1 ficam idênticas às de hoje. A forma é a Q1.
- **B. Nenhuma conta, nenhum dado pessoal e nenhuma notícia em produção.** Dados de exemplo só no banco local, nos testes,
  no projeto de teste e nas prévias de branch protegidas por login.
- **A decisão do Gabriel sobre a chave secreta de produção** (20/12/2026 23:52, "pode ser o momento 2") depende da regra
  A: se a página puder aparecer em produção antes do lançamento da R2, a change para e vai ao gestor.

## O que muda

1. **O registro** (tarefa 1.1): a entrega final da `leitura-de-noticias-e-eventos`, a conferência do gestor, a decisão
   do Gabriel sobre a chave, com a linha da chave na §6 do `SEGURANCA.md`, e as decisões deste Portão.
2. **O interruptor da R2** (Q1): desligado, `/noticias` responde como endereço que não existe, e nada a cita. A página
   não roda, então não lê o banco.
3. **A categoria** (Q3): uma coluna em `noticias` com dois valores fechados, lida pelo público, nos tipos, no verificador
   e nos dados de exemplo. Vai à produção pelo Gabriel (Q7).
4. **A página `/noticias`**, pela composição do protótipo: sobretítulo, título, abertura, filtro ("Todas" e as duas
   categorias), cartões das mais novas para as mais antigas, e o título do cartão com link externo abrindo em outra aba,
   com `rel="noopener noreferrer"` (LB-19). Os textos que não estão no `conteudo-institucional.md` são a Q4; a linha de
   fonte, a Q5; as imagens, a Q6.
5. **Os três estados:** carregando, vazio e banco indisponível. O indisponível usa o resultado próprio da camada e mostra
   uma frase neutra, sem texto do banco. A tela definitiva do aviso continua na `banco-sempre-acordado`.
6. **Item 8 do briefing:** a migração muda os tipos, que moram em `src/lib/supabase/`. Então as duas mensagens que mandam
   para o `.env.local` passam a mandar para o `.env`. O inventário da §5 não é tocado, e as linhas do
   `escrever-no-banco.test.mjs` ficam como estão (se o dev precisar tocá-lo, corrige junto).

## Critérios de aceite

1. Lado a lado do `guardiao-visual` em 390 e 1280 px contra o print da página Notícias, com cada diferença classificada.
2. E2e verde nas 7 larguras, com a R2 ligada e desligada e nos dois modos do `SITE_PUBLICADO`; axe 0; nenhuma rolagem
   horizontal; Lighthouse ≥ 90, acessibilidade ≥ 95 e SEO ≥ 95 em `/noticias` com a R2 ligada.
3. Com a R2 desligada: `/noticias` fora do menu, do rodapé, do mapa e do ar, e as seis rotas da R1 idênticas, por teste
   visto falhando com a trava removida.
4. A migração vista no banco local e no projeto de teste com o verificador VERIFICADO e a recusa de escrita pela chave
   publicável testada; os tipos conferidos, e o job `Tipos do banco` verde no push do merge.
5. `npm run verificar`, `npm test`, `npx playwright test`, `npm run test:banco`, `npm run test:banco:local`,
   `npm run banco:rls` e `npx --no-install openspec validate --all --strict` com código 0.
6. P23 em `/noticias` na prévia da branch, com a R2 ligada; o cache conferido na prévia (relatório, item 3, limite).

## PEDE AO GABRIEL

Uma lista única, no `design.md` ("Passos do Gabriel"), conferida pelo gestor antes:

- **Antes do código:** o item 2 do briefing, que a máquina não lê (relatório, item 2): em que ambiente da Vercel existe
  cada variável do banco e os quatro primeiros caracteres do ref de cada uma. A resposta decide a Q2.
- **Antes do PR:** as variáveis da Vercel que a Q1 e a Q2 pedirem.
- **No dia do merge** (Q7): token de produção criado no dia, contagem, migração, verificador de acesso em produção (que
  ainda não leu o `graphql_public`), contagem de novo e token apagado.

## Questões para o Portão 1

**Q1. Como a página fica escondida até a R2 (regra A).** Hoje as prévias têm `SITE_PUBLICADO=true`, e a homologação é uma
prévia (README, "Como fica na Vercel"). A Vercel só aceita variável por ramo nomeado, e os ramos das changes têm nome
aleatório: a prévia de branch precisa do valor geral, e a `release/1.0.0`, de uma exceção.

- (a) Um segundo interruptor, uma variável só da R2, lida na hora do pedido, que liga só com o texto exato `true`, como o
  `SITE_PUBLICADO` · custo: o Gabriel cria duas entradas na Vercel (prévia geral `true`; `release/1.0.0` com outro valor);
  se a exceção da `release/1.0.0` faltar, a homologação mostra `/noticias` desde a implantação até a conferência que o
  líder técnico faz ao atualizar a homologação; lançar a R2 é criar a variável em produção e implantar de novo.
- (b) Uma lista de releases publicadas numa variável (`r1,r2`), e cada página da lista única diz a release dela · custo:
  uma variável para todas as releases futuras, mas texto para interpretar, as páginas da R1 precisando ignorar a lista, e
  mais testes; os mesmos passos na Vercel e o mesmo risco da exceção.
- (c) A (a) mais uma trava no código: quando a hospedagem diz que o ramo é a `release/1.0.0`, a R2 fica desligada qualquer
  que seja a variável · custo: o código passa a conhecer um nome de ramo e uma variável da hospedagem, cuja presença na
  hora do pedido não foi conferida; a trava sai quando a R1 for lançada.
- Recomendo (a), porque repete o desenho que quem mantém já conhece e falha fechando; (c) se o gestor não aceitar a
  janela da homologação.

**Q2. Que banco as prévias de branch leem, com a R2 ligada.** Depende da leitura do Gabriel (item 2). A `release/1.0.0`
fica com a R2 desligada em qualquer opção, então o banco dela não pesa nesta change.

- (a) As prévias de branch leem o projeto de teste · custo: se hoje leem a produção, o Gabriel troca as duas variáveis do
  banco na prévia geral (a chave publicável de teste não é segredo); o P23 e o lado a lado na prévia mostram os dados de
  exemplo, permitidos pelo acordo §5; quando a R2 for homologada, a `release/1.0.0` vai precisar da exceção para não
  mostrar exemplo à liga.
- (b) As prévias leem a produção · custo: nada muda na Vercel, mas a prévia mostra só a lista vazia (regra B); os cartões
  só são conferidos na máquina, e o cache não é medido na Vercel, porque não se escreve em produção.
- Recomendo (a), porque é o único jeito de ver os cartões e medir o cache na hospedagem sem tocar a produção.

**Q3. As duas categorias.** "Notícias da liga" e "Paliativos no geral" estão só no protótipo (HTML e prints). Não achei
nenhuma das duas no `conteudo-institucional.md`, no `REFERENCIA-VISUAL.md`, no `RELATORIO-DIVERGENCIAS.md` nem no
`prototipo/README.md`. O documento de aceite (nível 2) não está no repositório (`HISTORICO-FASE-ANTERIOR.md`: um `.docx`
entregue à liga), e não o li.

- (a) Tratar como estrutura aprovada do protótipo · custo: se a liga não aprovou os rótulos como texto, vão ao ar sem
  aprovação (princípio 5).
- (b) Usar os dois como provisórios e o gestor leva à liga pelo documento de solicitação de insumos, com resposta antes
  do lançamento da R2 · custo: se a liga mudar só o rótulo, muda uma linha de código (o banco guarda um código, design
  D3); se mudar o número de categorias, é outra migração.
- (c) Sem categoria nesta change, até a liga responder · custo: a página sai sem filtro, contra o PLANO, e a migração vem
  depois, com outra ida à produção.
- Recomendo (b), porque a regra A deixa a página fora do ar até a resposta.

**Q4. Os textos da página que não estão no `conteudo-institucional.md`.** O documento só tem "Notícias — quadros 2 e 3
idênticos — Pendente" (§8). Do protótipo: o sobretítulo "Notícias", o título "O que a Liga tem feito" e a abertura
"Notícias da liga e do campo dos cuidados paliativos no geral. Os cards com o ícone de link abrem a publicação original em
uma nova aba." Sem fonte nenhuma: a descrição para buscador (a spec `seo` pede 70 a 160 caracteres do documento de
conteúdo), e os textos de carregando, de vazio, de categoria vazia e de banco indisponível. Proponho: vazio "Nenhuma
notícia publicada ainda." (o exemplo do `PADROES-DE-CODIGO.md` §4); categoria vazia "Nenhuma notícia nesta categoria
ainda."; indisponível "Não conseguimos carregar as notícias agora. Tente de novo em alguns minutos."; carregando
"Carregando as notícias."; descrição, a abertura inteira (135 caracteres).

- (a) Os textos do protótipo e os propostos entram como provisórios, e o gestor leva todos à liga junto com a Q3; o
  `conteudo-institucional.md` ganha a seção com a aprovação dela · custo: até lá, a spec `seo` fica com uma exceção dita
  para a descrição de `/noticias`.
- (b) A change espera a liga antes da página · custo: a tarefa da página para, e a change não fecha nesta sessão.
- Recomendo (a), porque nada disso vai ao ar antes da R2.

**Q5. A linha de fonte e o texto alternativo do cartão.** O protótipo mostra "data · Diretoria de Comunicação" ou "data ·
Fonte externa", e cada imagem com uma legenda própria. Nenhum dos dois tem coluna.

- (a) O cartão mostra só a data · custo: diferença visual a classificar; a fonte volta com o painel, com outra migração.
- (b) Uma coluna de fonte, de texto livre e opcional, na mesma migração · custo: um campo a mais no banco, na concessão e
  nos tipos; o texto é da diretoria (R3), e nos dados de exemplo vem marcado [EXEMPLO].
- (c) A (b) mais uma coluna de texto alternativo da imagem · custo: só faz sentido se a Q6 mostrar imagem.
- Recomendo (b), porque a migração já vai à produção e a coluna depois custa outra ida.

**Q6. As imagens.** `imagem_url` aceita qualquer endereço `https`, e a política de conteúdo só permite `'self'` e `data:`
(guardião I3 da change anterior). A spec `navegacao-publica` exige nenhum pedido a domínio externo.

- (a) Sem imagem até a R3: o cartão não mostra a área da imagem · custo: diferença visual a classificar; política de
  conteúdo igual.
- (b) Só do armazenamento do próprio projeto do banco · custo: não existe armazenamento configurado; o endereço muda por
  ambiente (teste e produção), e a política de conteúdo ganha o host do projeto montado na hora do pedido; o envio da
  imagem é do painel (R3).
- (c) Lista fechada de hosts · custo: cada host entra na política de conteúdo; a spec de "nenhum pedido a domínio externo"
  muda; quem visita passa a ser visto por terceiros; endereço de rede social expira.
- Recomendo (a), porque não há notícia real até a R3 e a imagem chega com quem a envia.

**Q7. A migração em produção: antes ou depois do merge.** O job `Tipos do banco`, no push da `main`, compara os tipos com
a produção. O líder técnico não pode rodar de novo uma execução.

- (a) No dia do merge, depois do Portão 2 e antes do merge · custo: a produção fica alguns minutos à frente da `main` com
  uma coluna que o código de hoje não lê; voltar atrás é uma migração que tira a coluna; o push do merge sai verde.
- (b) Depois do merge, no mesmo dia, como na `-2` · custo: o `Tipos do banco` fica vermelho na `main` até a migração, e só
  um push novo ou o Gabriel rodando de novo o job o deixa verde (vermelho na `main` é correção imediata).
- Recomendo (a), porque a coluna nova não quebra a `main` de hoje e o merge chega verde.

## Fora de escopo

Eventos e a agenda, a home, o painel e qualquer escrita pela página (R3), paginação, o aviso definitivo de
indisponibilidade, `SITE_PUBLICADO` em produção, qualquer notícia real, armazenamento de imagens, o `.env.example` (design
D10) e `.claude/`.

## Capacidades

- **Nova:** `pagina-noticias` (6 requisitos).
- **Modificadas:** `publicacao-do-site` (1 requisito novo: o interruptor da R2), `camada-de-dados` (1 novo: a categoria),
  `leitura-de-noticias-e-eventos` (1 novo: a categoria na leitura).

## Impacto

- **Código:** `supabase/` (migração 0017, dados de exemplo), `src/lib/supabase/` (tipos e duas mensagens),
  `src/features/noticias/`, `src/app/(site)/`, a lista única, `src/proxy.ts`, o mapa do site, `tests/`, a configuração
  do e2e e, se precisar, o `ci.yml` (a R2 ligada e desligada). Nenhuma dependência nova.
- **Documentos:** `SEGURANCA.md` (§3 e §6), `README.md`, PLANO.
- **Guardião:** checklist inteiro (`supabase/`, `src/lib/supabase/`, `src/proxy.ts` e `SEGURANCA.md` estão na lista do
  gatilho).
