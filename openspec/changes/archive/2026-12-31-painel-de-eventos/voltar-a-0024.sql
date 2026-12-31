-- ============================================================================
-- painel-de-eventos · O CAMINHO DE VOLTA DA 0024 (D1)
-- ============================================================================
-- NAO E MIGRACAO, e por isso nao esta em supabase/migrations/. So se roda por decisao do gestor; em
-- producao, pelo Gabriel. Foi ensaiado no banco local em 31/12/2026.
--
-- ANTES DE RODAR, nesta ordem:
--   1. o codigo de antes volta ao ar. O novo pede as tres colunas: sem elas, a lista de eventos do
--      painel ainda abre, mas abrir a edicao, criar e salvar falham;
--   2. se houver migracao aplicada depois da 0024, ela volta primeiro, pelo caminho dela.
--
-- O QUE FAZ: apaga as tres colunas e tira a 0024 da lista de migracoes aplicadas, para ela poder ser
-- aplicada outra vez.
--
-- O QUE SE PERDE: o tipo, o fim e a observacao de todos os eventos. O resto de `eventos` fica inteiro.
--
-- E um comando so, e uma transacao: se algo falhar, nada muda. A segunda execucao falha.
-- ============================================================================

do $volta$
begin
  -- As tres restricoes, os comentarios e as concessoes das colunas saem com elas.
  alter table public.eventos
    drop column tipo,
    drop column data_fim,
    drop column observacao;

  delete from supabase_migrations.schema_migrations where version = '0024';
end
$volta$;
