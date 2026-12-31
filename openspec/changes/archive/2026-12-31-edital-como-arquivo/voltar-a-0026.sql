-- ============================================================================
-- edital-como-arquivo · O CAMINHO DE VOLTA DA 0026 (D2)
-- ============================================================================
-- NAO E MIGRACAO, e por isso nao esta em supabase/migrations/. So se roda por decisao do gestor; em
-- producao, pelo Gabriel. Foi ensaiado no banco local em 31/12/2026.
--
-- ANTES DE RODAR, nesta ordem:
--   1. o codigo de antes volta ao ar. O novo pede a tabela `edital`, e sem ela a pagina do processo
--      seletivo diz que nao foi possivel conferir, e a tela do painel nao abre;
--   2. o armazenamento `editais` e esvaziado no painel do Supabase (Storage, "Empty bucket"). Por SQL
--      o arquivo nao sai. Com arquivo nele, este comando para e nada muda: sem isso, um PDF com o nome
--      de quem assina ficaria guardado sem nada que levasse a ele.
--
-- A ORDEM COM AS OUTRAS: para voltar as tres, este vem primeiro, depois o voltar-a-0025.sql e por fim o
-- voltar-a-0024.sql.
--
-- O QUE FAZ: tira as quatro regras do armazenamento, apaga a tabela `edital`, com as politicas, as
-- concessoes e o gatilho dela, e tira a 0026 da lista de migracoes aplicadas, para ela poder ser aplicada
-- outra vez.
--
-- O QUE SE PERDE: o numero e o tamanho dos dois editais, e os arquivos, que ja sairam no passo 2. O
-- original e da liga. Nenhuma outra tabela muda.
--
-- O QUE SOBRA: o armazenamento `editais`, vazio e fechado, porque sem regra ninguem o abre. O banco recusa
-- apaga-lo por SQL; ele sai pelo painel. Enquanto ele existir, `npm run banco:rls` da versao anterior fica
-- vermelho, porque a lista dela nao o traz.
--
-- E um comando so, e uma transacao: se algo falhar, nada muda. A segunda execucao falha.
-- ============================================================================

do $volta$
declare
  arquivos bigint;
begin
  -- As regras saem antes da contagem: a retirada trava os arquivos, e ninguem envia entre as duas.
  drop policy "publico abre o edital do site" on storage.objects;
  drop policy "diretoria abre e lista os editais" on storage.objects;
  drop policy "diretoria envia edital" on storage.objects;
  drop policy "diretoria apaga edital que nenhum lugar usa" on storage.objects;

  select count(*) into arquivos from storage.objects where bucket_id = 'editais';
  if arquivos > 0 then
    raise exception 'o armazenamento editais ainda tem % arquivo(s): esvazie-o antes. Nada mudou.',
      arquivos;
  end if;

  drop table public.edital;

  delete from supabase_migrations.schema_migrations where version = '0026';
end
$volta$;
