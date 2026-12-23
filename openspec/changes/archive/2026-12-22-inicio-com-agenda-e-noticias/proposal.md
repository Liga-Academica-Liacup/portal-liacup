# Proposta · inicio-com-agenda-e-noticias (R2-5)

16 tarefas, com as duas que as decisões do Gabriel de 22/12/2026 trouxeram: a change não se divide. Se a sessão não couber, vale a divisão do briefing: os itens 6 e 7
(tarefa 2.5 e parte da 3.2 e da 4.1) saem para uma change curta logo depois.

## Por quê

O PLANO §7, R2, diz: "A home ganha os blocos dinâmicos". As páginas `/noticias` e `/eventos` existem; falta a inicial, por
onde chega quase todo mundo, do Instagram e pelo celular. É a primeira página da R1 que passa a ler o banco. Por isso a
espera com o banco fora é a decisão principal (Q1).

## Regras desta change

- **A. A R1 continua igual.** Com a R2 desligada, a inicial é idêntica à de hoje, nos dois modos do `SITE_PUBLICADO`, e não
  consulta o banco. O retrato da R1 não se regrava.
- **B. Nenhuma escrita em produção, nenhuma conta, nenhum dado pessoal, nenhum evento ou notícia real.** Sem migração.

## O que muda

1. **O bloco "Próximos eventos"**, com a R2 ligada, logo depois dos números: o texto de apoio do §2.0, até três eventos, do
   mais perto ao mais distante, e "Ver agenda completa", que leva a `/eventos`. Sem evento futuro, os três últimos, com o
   título "Últimos eventos" (Gabriel, 22/12/2026 12:08).
2. **O bloco de notícias**, em seguida: "O que anda acontecendo", as três mais recentes e "Todas as notícias", que leva a
   `/noticias`.
3. **Os estados** sem eventos, sem notícias e indisponível, em cada bloco, sem derrubar o resto da página, num painel com a
   borboleta da liga (Gabriel, 22/12/2026 12:57, no lugar da Q3).
4. **A proteção contra o banco lento** (Q1). Tirar as novas tentativas vale também para `/noticias` e `/eventos`.
5. **Da `pagina-eventos`:** as abas dividem a largura por igual até 480 px, e o cartão com inscrição ganha o ícone de link
   externo.
6. **O `CarregandoNoticias` sai**, com o cartão fantasma dele: a inicial chega pronta do servidor, e só os testes o usam. O
   padrão dos estados mantém a variante de carregamento.
7. **As ressalvas de texto** do item 7 do briefing, inclusive o comentário do `ci.yml`, liberado pelo gestor.

O conteúdo educativo continua fora da inicial até a R5.

## Critérios de aceite

1. Lado a lado do `guardiao-visual` da inicial em 390 e 1280 px, com a R2 ligada, com cada diferença classificada; prints
   dos blocos com 0, 1, 2, 3 e mais de 3 eventos, sem evento futuro com 1, 2 e 3 anteriores, com 0, 1, 2 e 3 notícias, com os dois vazios e indisponível.
2. Com a R2 desligada: a inicial igual ao retrato, 0 pixels diferentes em 390 e 1280 px, e 0 consultas ao banco.
3. E2e nas 7 larguras, com a R2 ligada e desligada, nos dois modos do `SITE_PUBLICADO`, com e sem JavaScript; axe 0.
4. Lighthouse da inicial com a R2 ligada: desempenho ≥ 90, acessibilidade 100 e SEO 100; com a R2 desligada, sem perder nota.
5. A inicial com o banco fora responde no tempo que a Q1 decidir, medido.
6. `npm run verificar`, `npm test`, `npx playwright test`, `npm run test:banco`, `npm run test:banco:local`,
   `npm run banco:rls` e `npx --no-install openspec validate --all --strict` com código 0.
7. P23 e a prévia da branch conferidos com a R2 ligada.

## PEDE AO GABRIEL

Nenhum passo em painel nem em produção. Antes do merge, ver os prints: os dois blocos, os estados, as abas em 390 px e o
ícone no cartão de `/eventos`.

## Questões para o Portão 1

**Q1. Como a inicial se protege do banco lento ou fora.** Medido nesta máquina em 22/12 (`relatorio.md`). Com o cache quente
ou vencido, a inicial sai em 5 a 13 ms, com o banco fora ou não. Com o cache frio, como o código está, são **5,0 s em
branco** a cada visita, com o banco em 503, mudo ou inalcançável.

- (a) Só tirar as novas tentativas da biblioteca, na leitura pública inteira. Em 503 ou inalcançável, 6 a 11 ms · custo: com
  o banco mudo ou lento, ainda até 5 s; e uma falha passageira de rede vira "indisponível" naquela visita.
- (b) A (a), mais um limite de 1,5 s só nos blocos da inicial, com a leitura cancelada nele · custo: se o banco responder em
  mais de 1,5 s, o cache nunca enche, e os blocos ficam indisponíveis enquanto a lentidão durar (2ª visita: 1.522 ms, ainda
  indisponível).
- (c) A (a), e a inicial para de esperar em 1,5 s, mas a leitura continua depois da resposta, até os 5 s, e enche o cache
  (2ª visita: 6 ms, com os dados) · custo: poucas linhas a mais na camada, com o `after` do Next. Na Vercel, isso foi lido,
  não medido, e a prévia não deixa forçar um banco lento (design D2).
- Recomendo (c), porque ninguém espera mais de 1,5 s pelos blocos e a lentidão se resolve sozinha na visita seguinte.

Descartada: carregar os blocos depois da página, porque sem JavaScript eles não apareceriam.

**Q2. O cartão de evento na inicial.** O briefing pede a composição do protótipo e "o cartão que a `pagina-eventos` firmou",
e os dois são diferentes: o da inicial é uma linha compacta, creme sobre roxo, sem descrição.

- (a) A linha do protótipo, com as regras do cartão firmado: data e hora de Brasília, sem hora às 00h00, o cartão inteiro
  como link de inscrição, o ícone, e "Inscrição prévia" no lugar da etiqueta do tipo · custo: um componente novo; o que é
  comum se reaproveita dentro da feature.
- (b) O cartão de `/eventos` como é, sobre o roxo · custo: longe do protótipo, e três cartões claros e altos no celular.
- Recomendo (a), porque é a tela que a liga aprovou, com as regras que o Gabriel já viu.

**Q3. Os textos e a forma dos estados.** Todas as frases já existem nas páginas; nenhuma é nova.

- sem eventos: "Nosso próximo encontro está sendo preparado. Enquanto isso, acompanhe a Liga no Instagram @liacup.unb."
- sem notícias: "Nenhuma notícia publicada ainda."
- eventos indisponíveis: "Não conseguimos carregar os eventos agora. Tente de novo em alguns minutos."
- notícias indisponíveis: "Não conseguimos carregar as notícias agora. Tente de novo em alguns minutos."

As opções:

- (a) Uma linha calma na área dos cartões, com o título e o botão do bloco no lugar, e o @ como link do Instagram · custo:
  aparência diferente da dos estados das páginas.
- (b) O estado inteiro das páginas, com a borboleta e os botões · custo: ocupa muito da inicial e, com o banco fora, aparece
  duas vezes seguidas.
- Recomendo (a), porque a inicial tem outros blocos, e o aviso não pode pesar mais que eles.

## Achado, para a `banco-sempre-acordado`

A consulta dos próximos eventos leva a meia-noite de Brasília no endereço, e por isso o cache dela esfria todo dia. Com o
banco fora de um dia para o outro, o bloco de eventos fica indisponível, e o de notícias continua com a última resposta boa.
Lido no código, não medido. Esta change não muda isso.

## Fora de escopo

O painel (R3), a imagem das notícias e o tipo do evento (R3), o conteúdo educativo (R5), o aviso definitivo de banco
indisponível e a rotina que impede a pausa (`banco-sempre-acordado`), qualquer evento ou notícia real, a nota de privacidade,
migração e `.claude/`.

## Capacidades

- **`pagina-inicial`:** 9 requisitos novos e 2 modificados (os blocos ausentes e a ordem).
- **`leitura-de-noticias-e-eventos`:** 2 novos (uma tentativa só; esperar menos que o tempo limite).
- **`pagina-eventos`:** 2 novos (a largura das abas; o ícone do cartão).
- **`pagina-noticias`:** 1 modificado (o aviso do carregamento é de quem o usa).

## Impacto

- **Código:** `src/app/(site)/(publicas)/page.tsx`, `src/features/eventos/`, `src/features/noticias/`, `src/lib/supabase/`,
  o contrato do botão, `scripts/medir-desempenho.mjs`, `tests/`. Nenhuma dependência nova.
- **Documentos:** `SEGURANCA.md`, `README.md`, PLANO e um comentário do `ci.yml`.
- **Guardião:** checklist inteiro (`src/lib/supabase/`, `scripts/`, `.github/` e `SEGURANCA.md` estão na lista do gatilho).
