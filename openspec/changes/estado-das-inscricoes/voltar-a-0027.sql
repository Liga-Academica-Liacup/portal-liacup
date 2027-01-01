-- ============================================================================
-- estado-das-inscricoes · O CAMINHO DE VOLTA DA 0027 (D1)
-- ============================================================================
-- NAO E MIGRACAO, e por isso nao esta em supabase/migrations/. So se roda por decisao do gestor; em
-- producao, pelo Gabriel. Foi ensaiado no banco local em 31/12/2026.
--
-- ANTES DE RODAR, o codigo de antes volta ao ar. O novo pede a tabela `inscricoes`: sem ela, o site diz
-- que nao foi possivel conferir, e a tela do painel tambem.
--
-- A ORDEM COM AS OUTRAS: este vem primeiro, antes do voltar-a-0026.sql.
--
-- O QUE FAZ: apaga a tabela `inscricoes`, com as politicas, as concessoes e o gatilho dela, e tira a 0027
-- da lista de migracoes aplicadas, para ela poder ser aplicada outra vez.
--
-- O QUE SE PERDE: as datas e o link do site e os do rascunho. Anote-os antes, se precisar. O formulario
-- continua no Google. Nenhuma outra tabela muda.
--
-- E um comando so, e uma transacao: se algo falhar, nada muda. A segunda execucao falha.
-- ============================================================================

do $volta$
begin
  drop table public.inscricoes;

  delete from supabase_migrations.schema_migrations where version = '0027';
end
$volta$;
