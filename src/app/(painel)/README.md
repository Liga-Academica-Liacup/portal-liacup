# Painel administrativo

As páginas do painel moram em `painel/`. O endereço que a pessoa vê depende de por onde ela chegou:

| Pasta                     | Em `painel.liacup.com.br` | Na prévia, junto do site  | O que é                                             |
| ------------------------- | ------------------------- | ------------------------- | --------------------------------------------------- |
| `painel/`                 | `/`                       | `/painel`                 | o início: hoje, de quem é a conta e o botão de sair |
| `painel/entrar/`          | `/entrar`                 | `/painel/entrar`          | a tela de entrada                                   |
| `painel/recuperar-senha/` | `/recuperar-senha`        | `/painel/recuperar-senha` | o pedido do link de troca                           |
| `painel/nova-senha/`      | `/nova-senha`             | `/painel/nova-senha`      | a troca, aberta por esse link                       |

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

- `layout.tsx` dá a moldura, sem o cabeçalho e o rodapé do site, proíbe a indexação e diz aos
  componentes de cliente o lado do pedido. Não é guarda.
- Página do painel não entra em `paginas-publicas.json`: não tem lugar no menu, no rodapé nem no mapa
  do site.
- `<Link>` para a tela de entrada leva `prefetch={false}`: abrir aquela tela apaga a sessão, e o Next
  abre os links antes do toque.
- Sem `loading.tsx`: com ele, a página começaria a responder antes de a guarda terminar.

Regra da camada: aqui só mora composição e carregamento de dados. Regra de negócio vive em
`features/<dominio>/regras.ts`, e acesso a banco em `features/<dominio>/dados.ts`.
