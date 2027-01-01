# Painel administrativo

As páginas do painel moram em `painel/`. O endereço que a pessoa vê depende de por onde ela chegou:

| Pasta                                       | Em `painel.liacup.com.br`               | Na prévia, junto do site    | O que é                                                           |
| ------------------------------------------- | --------------------------------------- | --------------------------- | ----------------------------------------------------------------- |
| `painel/`                                   | `/`                                     | `/painel`                   | o início: hoje, só de quem é a conta                              |
| `painel/noticias/`                          | `/noticias`                             | `/painel/noticias`          | a lista das notícias, também as que não estão no site             |
| `painel/noticias/nova/`                     | `/noticias/nova`                        | `/painel/noticias/nova`     | a notícia nova, que nasce rascunho                                |
| `painel/noticias/[id]/`                     | `/noticias/<código>`                    | `/painel/noticias/<código>` | a edição; a arquivada abre só para ler                            |
| `.../[id]/publicar/`                        | `.../<código>/publicar`                 | o mesmo, com `/painel`      | a confirmação de publicar                                         |
| `.../[id]/tirar-do-ar/`                     | `.../<código>/tirar-do-ar`              | o mesmo, com `/painel`      | a de tirar do ar                                                  |
| `.../[id]/arquivar/`                        | `.../<código>/arquivar`                 | o mesmo, com `/painel`      | a de arquivar; restaurar não pede confirmação                     |
| `painel/eventos/`                           | `/eventos`                              | `/painel/eventos`           | a lista dos eventos, também os que não estão no site              |
| `painel/eventos/novo/`                      | `/eventos/novo`                         | `/painel/eventos/novo`      | o evento novo, que nasce rascunho                                 |
| `painel/eventos/[id]/`                      | `/eventos/<código>`                     | `/painel/eventos/<código>`  | a edição; o arquivado abre só para ler                            |
| `.../eventos/[id]/<passo>/`                 | `/eventos/<código>/<passo>`             | o mesmo, com `/painel`      | as três confirmações, como as das notícias                        |
| `painel/processo-seletivo/`                 | `/processo-seletivo`                    | `/painel/processo-seletivo` | o edital e, embaixo, o cronograma e as inscrições                 |
| `.../processo-seletivo/<passo>/`            | `/processo-seletivo/<passo>`            | o mesmo, com `/painel`      | as três confirmações do edital: publicar, tirar do ar e descartar |
| `.../processo-seletivo/inscricoes/<passo>/` | `/processo-seletivo/inscricoes/<passo>` | o mesmo, com `/painel`      | as duas das inscrições: publicar e tirar do ar                    |
| `painel/entrar/`                            | `/entrar`                               | `/painel/entrar`            | a tela de entrada                                                 |
| `painel/recuperar-senha/`                   | `/recuperar-senha`                      | `/painel/recuperar-senha`   | o pedido do link de troca                                         |
| `painel/nova-senha/`                        | `/nova-senha`                           | `/painel/nova-senha`        | a troca, aberta por esse link                                     |

Quem liga o endereço curto à pasta é o `src/proxy.ts`. Com o painel no ar, `/painel/...` em
`painel.liacup.com.br` é página não encontrada. O painel fica fora do ar enquanto a variável
`PAINEL_PUBLICADO` não for `true`, e aí todo endereço de página dali leva ao site.

**Nenhum link escreve o endereço à mão.** Ele vem de `enderecosDoPainel(lado)`
(`src/lib/utils/painel-publicado.ts`). No servidor, o lado é `await ladoDestePedido()`; em componente
de cliente e em `error.tsx`, é `useLadoDoPainel()`, que o `layout.tsx` preenche.

**Toda página começa por `await exigirPapelDaDiretoria()`**, na primeira linha e fora de `try`
(`src/lib/supabase/guarda-do-painel.ts`). Conferir em `layout.tsx` não protege a página. As
exceções são as três de quem ainda não tem sessão: entrar, pedir o link e trocar a senha. Elas
começam por `await exigirPainelNoAr()`.

- `layout.tsx` tira o cabeçalho e o rodapé do site, proíbe a indexação e diz aos componentes de cliente
  o lado do pedido. Não é guarda.
- `TelaDoPainel.tsx` é a moldura de quem já entrou: o menu, a conta, "Voltar ao site" e "Sair". Cada
  página a usa **depois** da própria guarda, com a conta que ela devolveu. Tela nova entra na lista de
  destinos dali, e o menu só tem tela que existe.
- `telaDaConfirmacao.tsx` é o que as telas de confirmação têm em comum, nas duas seções. Cada `page.tsx` delas chama a guarda
  primeiro, na página e no título da aba. Passo novo é pasta nova, e entra em `PASSOS_COM_CONFIRMACAO`
  (`src/lib/utils/painel-publicado.ts`): um teste compara as duas listas.
- **O edital** não é uma lista de itens, e por isso não usa a `telaDaConfirmacao`: tem uma tela e três confirmações, sem
  identificador, com os endereços de `enderecosDoProcessoSeletivo(lado)`. **As inscrições** moram na mesma tela e seguem a
  mesma forma, com `enderecosDasInscricoes(lado)`. São duas features, e quem as junta é a página.
- **Toda ação que grava conteúdo** chama `pedidoTrazAOrigem()` (`src/lib/utils/origem-do-pedido.ts`) logo
  depois da guarda, e só então confere os campos e escreve. Os exemplos são `acoes.ts`, em
  `features/noticias` e em `features/eventos`, e `acoes-da-situacao.ts`. Quando o que muda pode estar no site, a função da
  feature que grava chama também `avisarOSite` (`src/lib/supabase/resposta-guardada.ts`).
- **Criar e salvar** chamam a guarda com `'semConta'`: sem resposta do serviço de contas, ela devolve `null`, e a instrução
  seguinte devolve o formulário com o texto. Só as quatro ações de `tests/acoes-sem-conta.mjs` podem, e nenhuma página.
- **As peças das telas** estão em `src/componentes/padroes/`, e os textos iguais entre as seções, em
  `src/lib/utils/textos-do-painel.ts`. Seção nova entra em `SECOES` (`src/lib/utils/painel-publicado.ts`).
- Página do painel não entra em `paginas-publicas.json`: não tem lugar no menu, no rodapé nem no mapa
  do site.
- `<Link>` para a tela de entrada leva `prefetch={false}`: abrir aquela tela apaga a sessão, e o Next
  abre os links antes do toque.
- Sem `loading.tsx`: com ele, a página começaria a responder antes de a guarda terminar.

Regra da camada: aqui só mora composição e carregamento de dados. Regra de negócio vive em
`features/<dominio>/regras.ts`, e acesso a banco em `features/<dominio>/dados.ts`.
