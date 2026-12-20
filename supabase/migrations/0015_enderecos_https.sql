-- ============================================================================
-- papeis-da-diretoria-no-banco-2 · 0015 — So endereco https (LB-19, D5)
-- ============================================================================
-- Estas colunas viram link ou imagem numa pagina publica. Com `javascript:`, o link
-- roda codigo no navegador de quem clica; com `http:`, trafega aberto.
--
-- Vazio e NULO: o texto '' tambem e recusado. A leitura confere de novo, em
-- src/features/<dominio>.
--
-- Se ja houver linha fora do padrao, a migracao falha em vez de escolher o que fazer.
-- ============================================================================

alter table public.noticias
  add constraint noticias_imagem_url_https check (imagem_url ~ '^https://'),
  add constraint noticias_link_externo_https check (link_externo ~ '^https://');

alter table public.eventos
  add constraint eventos_inscricao_url_https check (inscricao_url ~ '^https://');

alter table public.conteudos_educativos
  add constraint conteudos_educativos_link_https check (link ~ '^https://');

alter table public.leituras
  add constraint leituras_link_https check (link ~ '^https://');

alter table public.materiais
  add constraint materiais_arquivo_url_https check (arquivo_url ~ '^https://');

alter table public.ligantes
  add constraint ligantes_foto_url_https check (foto_url ~ '^https://');

alter table public.docentes
  add constraint docentes_foto_url_https check (foto_url ~ '^https://');

alter table public.galeria_albuns
  add constraint galeria_albuns_capa_url_https check (capa_url ~ '^https://');

alter table public.galeria_fotos
  add constraint galeria_fotos_arquivo_url_https check (arquivo_url ~ '^https://');
