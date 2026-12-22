# Design · inicio-com-agenda-e-noticias

## Contexto

O motivo e as questões estão na [proposta](proposal.md). O texto supõe a opção recomendada em cada Qn.

**Lido no repositório em 22/12/2026, na `main` `3911f55`:**

- **A inicial** (`src/app/(site)/(publicas)/page.tsx`) só compõe, sem ler o banco.
- **A camada** (`src/lib/supabase/leitura.ts`): `lerDoBanco` espera até 5 s, cancela o pedido no limite e nunca lança. O
  `postgrest-js` instalado repete sozinho o 503, o 520 e a falha de rede, e tem a opção `retry` para desligar isso.
- **`CarregandoNoticias`**: só o `ResultadoDasNoticias.test.tsx` o importa. O `CartaoFantasmaDaNoticia`: só ele. O
  `Fantasma` continua usado na vitrine. O texto `carregando` do `conteudo.ts` fica sem uso com a saída.
- **O banco falso do e2e** tem 3 próximos e 2 notícias publicadas, responde 203 de propósito, para o Next não guardar a
  resposta no cache, e o modo `lento` demora 3 s, mais que o 1,5 s da Q1.
- **O contrato do botão** tem a variante `claro`, cheia. O protótipo mostra "Ver agenda completa" só com contorno.

**Não medido, e fica dito:** o trabalho depois da resposta na Vercel; o que o Supabase devolve com o projeto pausado; leitor
de tela real.

## Decisões

### D1. Quando os blocos existem

- Cada bloco pergunta a `estaNaLista` pela página dele (`/eventos`, `/noticias`), a cada pedido, antes de qualquer leitura.
  Com a R2 desligada: nenhuma consulta e nenhuma marca no HTML. O `proxy.ts` e a lista única não mudam.
- Ordem: hero, números, agenda, notícias, faixa do processo seletivo, contato.
- As duas leituras correm em paralelo, com limite 3 cada. Sem `<Suspense>` e sem `loading.tsx`: a página chega pronta. Uma
  leitura que falha não afeta o outro bloco.
- A rota lê e passa por props; uma feature não importa de outra.

### D2. A espera (Q1 (c))

- `retry` desligado no cliente de leitura pública. Vale para `/noticias`, `/eventos` e a inicial.
- `lerDoBanco` ganha uma espera máxima opcional, que as duas funções de listar repassam. A inicial pede 1,5 s, uma constante
  com nome; as páginas não pedem nada e continuam em 5 s.
- Passada a espera, quem chamou recebe `indisponivel`, o pedido **não** é cancelado, e o resto da leitura vai para o `after`
  do Next. Aos 5 s, o pedido é cancelado, como hoje.
- O registro do servidor continua sem mensagem do banco nem valor de variável (AS-06). O fim da leitura em segundo plano
  nunca vira erro sem tratamento.
- **Como se prova.** Unidade: a espera, o pedido não cancelado em 1,5 s e cancelado em 5 s, e uma tentativa só. E2e: o tempo
  da resposta, e o banco falso dizendo que o pedido chegou ao fim. O enchimento do cache não cabe no e2e, porque o banco
  falso responde 203; o líder técnico repete a medição do `relatorio.md` com o `leitura.ts` da change.
- **Limite:** a prévia lê o projeto de teste, que responde rápido, e não há como forçar a lentidão nela sem mudar o banco. A
  prévia tem de mostrar que o `after` funciona lá, com a leitura terminando e a 2ª visita vindo do cache (condição 1 do
  gestor na Q1). Se não funcionar, o efeito é o da opção (b), e nunca uma espera maior, e isso vai dito no Portão 2, com a
  medida.

### D3. O bloco da agenda

- Fundo `--color-accent-800`; coluna do texto de 320 px e coluna dos eventos livre, com vão de 48 px; uma coluna no celular.
  Medidas do protótipo por token; token novo só sem degrau que sirva, com a origem no comentário.
- À esquerda: sobretítulo "Agenda", h2 "Próximos eventos", o apoio do §2.0 e "Ver agenda completa".
- **A linha do evento** (Q2 (a)): fundo creme a 8% (token novo), grade de 78 px, livre e automática. Dia e mês, h3,
  "local · hora" e, com link, a etiqueta "Inscrição prévia" e o ícone. Sem local ou sem hora, some a parte e o " · ". O ano
  acompanha o mês quando não é o corrente. O leitor de tela recebe a data por extenso.
- O quadro da data, as regras de data e a camada do link se reaproveitam dentro de `features/eventos/`. No mouse, no foco e
  pressionada, a linha com link se destaca; sem link, fica parada; com movimento reduzido, não sobe.
- **Um ou dois eventos:** a linha ocupa a largura toda da coluna e, no computador, o conjunto fica centrado na altura do texto ao lado (dois: gestor, 22/12/2026 10:50).
- **O botão:** uma variante nova no contrato, de contorno para fundo escuro, com repouso, hover, pressionado e foco. A
  `claro` seria mais simples, mas é cheia, e o protótipo não é. As outras variantes não mudam.
- **Contrastes sobre `--color-accent-800`**, já medidos no repositório com os mesmos pares: creme 9,05:1, `--color-accent-200`
  8,51:1, `--color-accent-300` 6,76:1. Sobre a linha a 8%, o ícone, a borda do botão e o anel de foco em creme: a medir, com
  4,5:1 no texto e 3:1 no resto.

### D3b. Sem evento futuro, os últimos (decisão do Gabriel, 22/12/2026 12:08; forma do gestor, 12:20)

- Uma função de `features/eventos/dados.ts` lê os próximos e, só se eles vierem `disponivel` e vazios, os anteriores, e diz
  de que lado são os itens. A rota chama essa função no lugar de `listarProximosEventos`. As duas leituras em série dividem o
  mesmo 1,5 s: a segunda recebe o que sobrou da espera, e as duas podem terminar no `after`.
- Se a segunda falhar ou não couber no tempo, vale "nenhum evento": já se sabe que não há futuro, e a frase continua
  verdadeira. A visita seguinte encontra os anteriores guardados.
- Título "Últimos eventos" (provisório, vai à liga); a frase do §2.0 acima das linhas, com o mesmo link; as linhas sem link,
  sem etiqueta e sem destaque, como na aba "Anteriores"; "Ver agenda completa" com o endereço da aba.
- Os 0 anteriores são o caso de nenhum evento, como antes.
- Banco falso: modos com 1, 2 e 3 ou mais anteriores e nenhum futuro, sem mudar os que existem.

### D4. O bloco das notícias

- Fundo da página, sobretítulo "Notícias", h2 "O que anda acontecendo", "Todas as notícias" (variante `secundario`) à
  direita, e embaixo do título no celular.
- Grade de três colunas com vão de 24 px, uma até 768 px. Com 1 ou 2 notícias, elas ocupam as colunas a partir da esquerda,
  como em `/noticias`.
- O `CartaoDaNoticia` ganha o nível do título: 2 por padrão, 3 na inicial. O HTML de `/noticias` não muda.
- Sem a área de imagem até a R3.

### D5. Os estados (Q3 (a))

- Um parágrafo na área dos cartões, com o título e o botão do bloco no lugar. As frases saem do `conteudo.ts` de cada
  feature, juntando título e apoio, sem cópia.
- O `@liacup.unb` é link para o Instagram, em nova aba, com nome acessível que diz o destino, alvo de 44 px e anel de foco
  sem cruzar letra, como o do aviso da faixa.
- Rótulos novos, do protótipo e provisórios: "Agenda", "Próximos eventos", "Ver agenda completa", "O que anda acontecendo" e
  "Todas as notícias".

### D5b. Os estados em painel (pedido do Gabriel, 22/12/2026 12:57; forma do gestor, 13:15)

Substitui o parágrafo da D5, que o Gabriel achou "largado".

- O `EstadoDaLista` ganha uma apresentação em painel, para dentro de um bloco: a mesma borboleta no círculo (lilás no vazio,
  sálvia no indisponível), num tamanho menor, h3 em Caprasimo, apoio e **uma** ação. No computador, uma linha; no celular,
  empilhado. A apresentação das páginas não muda. A largura da coluna dos cartões, o raio e a superfície do cartão do bloco.
- **Altura:** no computador, a de um cartão do bloco mais uma linha do apoio, no máximo (gestor, 22/12/2026). No celular, empilhado, a mais baixa que o texto e o alvo de
  44 px permitem, medida.
- **Entre 1025 e cerca de 1250 px**, a coluna ao lado do texto é estreita para o painel: em estado, ele desce para baixo do
  texto quando não cabe com 826 px, sem corte de largura novo (os padrões só aceitam 480, 768 e 1024).
- **A coluna do texto da agenda é a mesma em todos os estados** (recomendação do gestor, aprovada pelo Gabriel, 22/12/2026 16:03): 336 px, com 35 px de vão, com eventos,
  últimos eventos, vazio e indisponível. Assim "Próximos eventos" fica em uma linha, também no Linux, onde o título mede 322 px, e o
  painel ocupa a coluna dos cartões. O protótipo tem 320 e 48 px; a coluna dos cartões muda 3 px.
- **O título do painel pode quebrar uma vez** noutra máquina: em 1280 px sobram 13% no Windows e 2% no Linux. Por isso a altura
  aceita uma linha a mais, sem fonte menor.
- O `@liacup.unb` do painel da agenda é texto, porque o botão já leva ao Instagram; acima dos últimos eventos continua link.
- **O painel vazio das notícias não tem botão** (Gabriel, 22/12/2026 14:44): a ação dele é o `@liacup.unb` da frase, um link em
  nova aba. Assim "Acompanhar no Instagram" não aparece duas vezes seguidas. Vale sempre, e não só com os dois blocos vazios.
- "Tentar de novo" é um `<a>` comum para `/`, como nas páginas.
- **Sem link para página vazia:** `listarEventosDaInicial` diz se a agenda está vazia de verdade, com as duas leituras
  respondidas; só então "Ver agenda completa" sai. "Todas as notícias" sai com a leitura respondida e vazia.
- **Últimos eventos:** a frase ocupa a largura da coluna dos cartões. **A etiqueta** tem a largura do texto em toda largura.

### D6. O que sai

`CarregandoNoticias`, `CartaoFantasmaDaNoticia`, o texto `carregando` das notícias e os testes dos três. Ficam a variante
`carregando` do `EstadoDaLista`, com os testes dela, e o `Fantasma`.

### D7. Os ajustes em `/eventos`

- As abas dividem a largura por igual até 480 px. Acima disso, nada muda.
- O ícone de link externo no título do cartão com inscrição, decorativo, no padrão do cartão de notícia.

### D8. Os testes

| O que                                                               | Onde                | Vermelho antes                       |
| ------------------------------------------------------------------- | ------------------- | ------------------------------------ |
| espera, tentativas, linha do evento, estados, trava dos blocos      | unidade             | contra o código de hoje              |
| a inicial com a R2 ligada nas 7 larguras, 3 eventos e 2 notícias    | e2e, R2 ligada      | blocos ausentes                      |
| 0, 1, 2 e mais de 3 eventos, 0, 1 e 3 notícias, os dois vazios, fora, lento, sem JavaScript | e2e, em série       | limite, texto ou espera trocados     |
| regra A: retrato, pixel e 0 consultas                               | e2e, R2 desligada   | pergunta à lista removida            |
| abas até 480 px e ícone                                             | e2e, R2 ligada      | contra o código de hoje              |

- **O banco falso** ganha os modos `um-evento`, `dois-eventos`, `uma-noticia`, `tres-noticias`, `muitos` (mais de 3 próximos e mais de 3 notícias), `lento-curto` (1 s, abaixo
  da espera) e `mudo`, e a contagem de pedidos que chegaram ao fim e de cancelados. O modo `normal` não muda.
- Os estados da inicial rodam em série no fim do projeto `eventos-estados`, e não num projeto próprio (desvio do
  `qa-acessibilidade`, aceito pelo líder técnico: o efeito é o mesmo, com um projeto a menos).
- As visitas à inicial com a R2 ligada passam a somar duas consultas: as contagens das specs que já existem são conferidas, e
  nenhuma é afrouxada.
- **O pixel:** o "antes" é capturado na tarefa 1.1, com o `src/` ainda igual à `main`, com movimento reduzido.

### D9. O Lighthouse

O modo "R2 ligada" do `medir-desempenho.mjs` mede `/`, `/noticias` e `/eventos`; o da R2 desligada continua com as 6 da R1. Os
mínimos não mudam. No `ci.yml`, só o comentário.

### D10. Os documentos

- `SEGURANCA.md`: a data da 3.19 (`:3-4`, 21 e 22 de dezembro) e o "como todo servidor do e2e" (`:686-687`), que não vale para
  o banco falso, que não carrega o `.env`; §3, a terceira rota que lê o banco; §5, as linhas do inventário que se deslocarem;
  §7, os prints.
- `README.md`: `:68-72`, os cinco processos do e2e e as portas deles; `:1033`, o que `/noticias.html` responde com a R2
  ligada, **pedido antes de escrever**; `:1081-1082`, só três nomes do `.env` (o achado I4 da `pagina-eventos`); e a seção da
  `R2_PUBLICADA` passa a citar a inicial.
- Comentários: `dados.ts:6-7` dos eventos, `medir-desempenho.mjs:35-36` e `ci.yml:192`.
- PLANO §7: o que entrou, os rótulos à espera da liga e o achado do cache dos eventos na `banco-sempre-acordado`.

### D11. Quem entra

| Quem                         | Escreve                                                              |
| ---------------------------- | -------------------------------------------------------------------- |
| `dev-dados`                  | `src/lib/supabase/`, os `dados.ts` e os testes deles                 |
| `dev-frontend`               | o resto de `src/`                                                    |
| `qa-acessibilidade`          | `tests/` e o `playwright.config.ts`                                  |
| `guardiao-visual`            | `openspec/changes/inicio-com-agenda-e-noticias/prints/`              |
| Líder técnico                | documentos, `scripts/medir-desempenho.mjs`, `ci.yml` e `relatorio.md` |
| `revisor`, `guardiao-appsec` | nada; o guardião com o checklist inteiro                             |

## Riscos e contrapartidas

- [A inicial da R1 mudar sem querer] → retrato sem regravação, comparação de pixel e contagem de consultas.
- [Sem novas tentativas, uma falha passageira de rede vira "indisponível"] → só com o cache frio e só naquela visita: a falha
  não fica guardada.
- [O tempo do e2e variar no CI] → a página com o banco mudo ou lento tem de responder em menos de 2,5 s: o 1,5 s da espera
  mais folga, e longe dos 5 s.
- [O job `Verificacoes` ficar mais lento] → medido na 4.3 e comparado com o da `main` (22m4s no merge anterior).

## Plano de implantação

Merge com a R2 desligada em produção e na homologação: para o visitante nada muda. Para voltar atrás, reverter o merge.
