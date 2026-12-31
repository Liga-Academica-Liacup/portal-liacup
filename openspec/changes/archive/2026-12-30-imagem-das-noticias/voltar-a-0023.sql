-- ============================================================================
-- imagem-das-noticias · O CAMINHO DE VOLTA DA 0023 (D1)
-- ============================================================================
-- NAO E MIGRACAO, e por isso nao esta em supabase/migrations/. So se roda por decisao do gestor; em
-- producao, pelo Gabriel. Foi ensaiado no banco local em 30/12/2026.
--
-- ANTES DE RODAR, nesta ordem:
--   1. o codigo de antes volta ao ar. O novo pede `foto_arquivo`, e sem ela o site diz
--      "indisponivel";
--   2. o balde `fotos-das-noticias` e esvaziado no painel do Supabase (Storage, "Empty bucket"). Por
--      SQL o arquivo nao sai. Com arquivo no balde, este comando para e nada muda: sem isso, a foto
--      de uma pessoa ficaria guardada sem nenhuma noticia que levasse a ela.
--
-- O QUE FAZ: tira as quatro regras, devolve a escrita de `imagem_url`, apaga as duas colunas e tira a
-- 0023 da lista de migracoes aplicadas, para ela poder ser aplicada outra vez.
--
-- O QUE SE PERDE: as fotos e as descricoes. O que `noticias` tinha antes da 0023 fica inteiro.
--
-- O QUE SOBRA: o balde, vazio e fechado, porque sem regra ninguem o abre. O banco recusa apaga-lo por
-- SQL; ele sai pelo painel. Com ele, `npm run banco:rls` da versao anterior continua verde: ela nao
-- le o armazenamento.
--
-- E um comando so, e uma transacao: se algo falhar, nada muda. A segunda execucao falha.
-- ============================================================================

do $volta$
declare
  arquivos bigint;
begin
  select count(*) into arquivos from storage.objects where bucket_id = 'fotos-das-noticias';
  if arquivos > 0 then
    raise exception 'o balde fotos-das-noticias ainda tem % arquivo(s): esvazie-o antes. Nada mudou.',
      arquivos;
  end if;

  drop policy "publico abre a foto da noticia publicada" on storage.objects;
  drop policy "diretoria abre e lista as fotos" on storage.objects;
  drop policy "diretoria envia foto" on storage.objects;
  drop policy "diretoria apaga foto que nenhuma noticia usa" on storage.objects;

  grant insert (imagem_url), update (imagem_url) on public.noticias to authenticated;
  comment on column public.noticias.imagem_url is null;

  -- As tres restricoes e as concessoes das duas colunas saem com elas.
  alter table public.noticias
    drop column foto_arquivo,
    drop column foto_descricao;

  delete from supabase_migrations.schema_migrations where version = '0023';
end
$volta$;
