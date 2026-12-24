# Painel administrativo

As páginas do painel moram em `painel/`: `/painel/entrar`, a tela de entrada, e `/painel`, que hoje
só mostra de quem é a conta e o botão de sair. O painel fica fora do ar enquanto a variável
`PAINEL_PUBLICADO` não for `true`.

**Toda página começa por `await exigirPapelDaDiretoria()`**, na primeira linha e fora de `try`
(`src/lib/supabase/guarda-do-painel.ts`). Conferir em `layout.tsx` não protege a página. A única
exceção é a de entrar, que começa por `await exigirPainelNoAr()`.

- `layout.tsx` dá a moldura, sem o cabeçalho e o rodapé do site, e proíbe a indexação.
- Página do painel não entra em `paginas-publicas.json`: não tem lugar no menu, no rodapé nem no mapa
  do site.
- `<Link>` para `/painel/entrar` leva `prefetch={false}`: abrir aquela tela apaga a sessão, e o Next
  abre os links antes do toque.
- Sem `loading.tsx`: com ele, a página começaria a responder antes de a guarda terminar.

Regra da camada: aqui só mora composição e carregamento de dados. Regra de negócio vive em
`features/<dominio>/regras.ts`, e acesso a banco em `features/<dominio>/dados.ts`.
