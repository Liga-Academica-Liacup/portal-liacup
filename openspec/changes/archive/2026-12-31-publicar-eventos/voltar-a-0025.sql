-- ============================================================================
-- publicar-eventos · O CAMINHO DE VOLTA DA 0025 (D6)
-- ============================================================================
-- NAO E MIGRACAO, e por isso nao esta em supabase/migrations/. So se roda por decisao do gestor; em
-- producao, pelo Gabriel. Foi ensaiado no banco local em 31/12/2026.
--
-- ANTES DE RODAR: nada precisa sair do ar. Nem o codigo novo nem o de antes leem esta coluna, e o site e
-- o painel funcionam com ela ou sem ela. O que passa a falhar com o codigo novo no repositorio sao as
-- conferencias, que nao esperam a coluna: `npm run banco:rls` e, em producao, o job "Tipos do banco".
--
-- A ORDEM COM A 0024: para voltar as duas, este vem primeiro, e o voltar-a-0024.sql depois. Aquele, sim,
-- pede o codigo de antes no ar. Se houver migracao aplicada depois da 0025, ela volta antes, pelo
-- caminho dela.
--
-- O QUE FAZ: recria `noticias.imagem_url` como a 0023 a deixou (vazia, so com `https`, lida pelo publico
-- e sem escrita da diretoria), e tira a 0025 da lista de migracoes aplicadas, para ela poder ser aplicada
-- outra vez.
--
-- O QUE NAO VOLTA: a posicao, porque a coluna vai para o fim da tabela; a escrita da diretoria, que a
-- 0023 ja tinha tirado; e valores, que nao havia: com algum, a 0025 teria se recusado.
--
-- E um comando so, e uma transacao: se algo falhar, nada muda. A segunda execucao falha.
-- ============================================================================

do $volta$
begin
  alter table public.noticias
    add column imagem_url text
      constraint noticias_imagem_url_https check (imagem_url ~ '^https://');

  comment on column public.noticias.imagem_url is
    'Sem uso desde a 0023: ninguem da diretoria a grava. Sai na change painel-de-eventos.';

  grant select (imagem_url) on public.noticias to anon;

  delete from supabase_migrations.schema_migrations where version = '0025';
end
$volta$;
