-- ============================================================================
-- pagina-noticias · 0017 — A categoria e a fonte das noticias (D3; Q3 (b), Q5 (b))
-- ============================================================================
-- 1. `categoria`: obrigatoria, com dois codigos fechados. `liga` sao as noticias da
--    liga; `paliativos`, as do campo dos cuidados paliativos no geral. Os rotulos que a
--    pagina mostra ficam no codigo: trocar o rotulo nao pede migracao.
-- 2. As linhas que ja existirem recebem `liga`, pelo padrao da coluna, e o padrao sai
--    nesta mesma migracao: toda linha nova diz a categoria, e a que nao diz e recusada.
-- 3. `fonte`: texto opcional e curto, de 1 a 120 caracteres. Sem fonte e NULO, e o
--    texto '' tambem e recusado, como nos enderecos da 0015.
-- 4. O publico le as duas colunas, no padrao da 0016 (coluna a coluna), e nao grava
--    em nenhuma. A diretoria ja tem SELECT, INSERT e UPDATE na tabela (0016), e a
--    politica decide quem e da diretoria.
--
-- A lista esperada pelo verificador esta em scripts/verificar-rls/lista-nominal.mjs, e
-- muda neste mesmo diff.
-- ============================================================================

alter table public.noticias
  add column categoria text not null default 'liga',
  add column fonte text;

alter table public.noticias
  add constraint noticias_categoria_fechada check (categoria in ('liga', 'paliativos')),
  add constraint noticias_fonte_curta check (length(fonte) between 1 and 120);

alter table public.noticias alter column categoria drop default;

comment on column public.noticias.categoria is
  'liga ou paliativos. Os rotulos ficam no codigo do site (change pagina-noticias, D3).';
comment on column public.noticias.fonte is
  'Quem assina ou de onde veio a noticia, opcional. Texto curto: de 1 a 120 caracteres.';

grant select (categoria, fonte) on public.noticias to anon;
