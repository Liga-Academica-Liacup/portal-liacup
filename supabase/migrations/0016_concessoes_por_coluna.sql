-- ============================================================================
-- papeis-da-diretoria-no-banco-2 · 0016 — Concessoes por coluna (LB-20, LB-30, D6)
-- ============================================================================
-- 1. O publico le as colecoes coluna a coluna, sem `autor_id`, que aponta a conta de
--    quem escreveu.
-- 2. anon e authenticated ficam so com o que usam: saem TRUNCATE, TRIGGER, REFERENCES
--    e, no Postgres 17, MAINTAIN. O `revoke all` tira todos, em qualquer versao, e os
--    `grant` abaixo devolvem o que a 0012 ja dava.
-- 3. Tabela nova nasce sem concessao nenhuma para os dois.
--
-- CONTRAPARTIDA: coluna nova so e lida pelo publico depois de um `grant` aqui, e pedir
-- todas as colunas com a chave publica da erro.
--
-- O service_role nao muda. O gatilho da 0013 roda como quem altera o album, que segue
-- com UPDATE nas fotos.
--
-- A lista esperada pelo verificador esta em scripts/verificar-rls/lista-nominal.mjs:
-- concessao nova muda os dois no mesmo diff.
-- ============================================================================

revoke all on all tables in schema public from anon, authenticated;

-- A diretoria: o mesmo da 0012. Quem decide se a conta e da diretoria e a politica.
grant select, insert, update on
  public.noticias, public.eventos, public.conteudos_educativos, public.projetos,
  public.materiais, public.leituras, public.faq, public.ligantes, public.docentes,
  public.galeria_albuns, public.galeria_fotos, public.mensagens
  to authenticated;

-- O formulario de contato: o anonimo escreve e nao le.
grant insert on public.mensagens to anon;

-- O publico, coluna a coluna.
grant select
  (id, titulo, resumo, corpo, imagem_url, link_externo, data_noticia,
   publicado, arquivado, criado_em, alterado_em, ordem)
  on public.noticias to anon;

grant select
  (id, titulo, descricao, data_evento, local, inscricao_url,
   publicado, arquivado, criado_em, alterado_em, ordem)
  on public.eventos to anon;

grant select
  (id, titulo, descricao, formato, link,
   publicado, arquivado, criado_em, alterado_em, ordem)
  on public.conteudos_educativos to anon;

grant select
  (id, titulo, descricao, eixo,
   publicado, arquivado, criado_em, alterado_em, ordem)
  on public.projetos to anon;

grant select
  (id, titulo, descricao, arquivo_url, tipo,
   publicado, arquivado, criado_em, alterado_em, ordem)
  on public.materiais to anon;

grant select
  (id, titulo, autoria, referencia, link,
   publicado, arquivado, criado_em, alterado_em, ordem)
  on public.leituras to anon;

grant select
  (id, pergunta, resposta,
   publicado, arquivado, criado_em, alterado_em, ordem)
  on public.faq to anon;

grant select
  (id, nome, cargo, curso, foto_url, eh_diretoria,
   publicado, arquivado, criado_em, alterado_em, ordem)
  on public.ligantes to anon;

grant select
  (id, nome, titulacao, formacao, foto_url,
   publicado, arquivado, criado_em, alterado_em, ordem)
  on public.docentes to anon;

grant select
  (id, titulo, descricao, data_album, capa_url,
   publicado, arquivado, criado_em, alterado_em, ordem)
  on public.galeria_albuns to anon;

grant select
  (id, album_id, arquivo_url, legenda,
   publicado, arquivado, criado_em, alterado_em, ordem)
  on public.galeria_fotos to anon;

-- Vale para as tabelas criadas por quem roda as migracoes. As concessoes padrao de outro
-- papel da plataforma, se houver, nao se retiram daqui: o verificador as mostra.
alter default privileges in schema public
  revoke all on tables from anon, authenticated;
