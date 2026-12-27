-- ============================================================================
-- seguranca-do-painel · 0018 — Conta, autoria e tamanhos (D3; Q5 (a), Q6 (a), Q7 (a))
-- ============================================================================
-- 1. Conta banida, enquanto durar o banimento, ou marcada como apagada nao abre o banco,
--    mesmo com papel valido e sessao aberta. A funcao le auth.users a cada consulta.
-- 2. `id`, `criado_em`, `alterado_em` e `autor_id` sao do banco: a diretoria grava as
--    outras colunas, uma a uma. A autoria sai do padrao da coluna, que e quem criou.
-- 3. Da mensagem recebida, a diretoria so muda a `situacao`.
-- 4. A descricao do evento vai ate 2.000 caracteres, e o local, ate 200.
--
-- A concessao da TABELA sai antes: revogar uma coluna nao afeta quem tem a tabela inteira.
-- O SELECT da diretoria, as politicas, o anonimo e o service_role nao mudam.
--
-- `arquivado` fica concedido nas fotos porque o gatilho da 0013 as altera como quem altera
-- o album. O gatilho que carimba `alterado_em` nao precisa de concessao: ela vale para o
-- comando de quem pede, e nao para o que o gatilho escreve na linha.
--
-- CONTRAPARTIDA: coluna nova so e gravada pela diretoria depois de um `grant` aqui.
--
-- As colunas e o resumo do corpo da funcao estao em scripts/verificar-rls/lista-nominal.mjs,
-- que muda neste mesmo diff.
-- ============================================================================

-- `create or replace` mantem o dono e as concessoes da 0014.
create or replace function privado.abre_o_banco()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    (
      select (conta.raw_app_meta_data ->> 'papel') in ('administrador', 'editor')
         and conta.deleted_at is null
         and (conta.banned_until is null or conta.banned_until <= now())
        from auth.users as conta
       where conta.id = auth.uid()
    ),
    false
  );
$$;

comment on function privado.abre_o_banco() is
  'Verdadeiro so para conta com papel administrador ou editor em app_metadata, nem banida nem apagada. Sem conta ou sem papel, falso, nunca nulo.';

revoke insert, update on
  public.noticias, public.eventos, public.conteudos_educativos, public.projetos,
  public.materiais, public.leituras, public.faq, public.ligantes, public.docentes,
  public.galeria_albuns, public.galeria_fotos, public.mensagens
  from authenticated;

grant
  insert
    (titulo, resumo, corpo, imagem_url, link_externo, data_noticia, categoria, fonte,
     publicado, arquivado, ordem),
  update
    (titulo, resumo, corpo, imagem_url, link_externo, data_noticia, categoria, fonte,
     publicado, arquivado, ordem)
  on public.noticias to authenticated;

grant
  insert
    (titulo, descricao, data_evento, local, inscricao_url,
     publicado, arquivado, ordem),
  update
    (titulo, descricao, data_evento, local, inscricao_url,
     publicado, arquivado, ordem)
  on public.eventos to authenticated;

grant
  insert
    (titulo, descricao, formato, link,
     publicado, arquivado, ordem),
  update
    (titulo, descricao, formato, link,
     publicado, arquivado, ordem)
  on public.conteudos_educativos to authenticated;

grant
  insert
    (titulo, descricao, eixo,
     publicado, arquivado, ordem),
  update
    (titulo, descricao, eixo,
     publicado, arquivado, ordem)
  on public.projetos to authenticated;

grant
  insert
    (titulo, descricao, arquivo_url, tipo,
     publicado, arquivado, ordem),
  update
    (titulo, descricao, arquivo_url, tipo,
     publicado, arquivado, ordem)
  on public.materiais to authenticated;

grant
  insert
    (titulo, autoria, referencia, link,
     publicado, arquivado, ordem),
  update
    (titulo, autoria, referencia, link,
     publicado, arquivado, ordem)
  on public.leituras to authenticated;

grant
  insert
    (pergunta, resposta,
     publicado, arquivado, ordem),
  update
    (pergunta, resposta,
     publicado, arquivado, ordem)
  on public.faq to authenticated;

grant
  insert
    (nome, cargo, curso, foto_url, eh_diretoria,
     publicado, arquivado, ordem),
  update
    (nome, cargo, curso, foto_url, eh_diretoria,
     publicado, arquivado, ordem)
  on public.ligantes to authenticated;

grant
  insert
    (nome, titulacao, formacao, foto_url,
     publicado, arquivado, ordem),
  update
    (nome, titulacao, formacao, foto_url,
     publicado, arquivado, ordem)
  on public.docentes to authenticated;

grant
  insert
    (titulo, descricao, data_album, capa_url,
     publicado, arquivado, ordem),
  update
    (titulo, descricao, data_album, capa_url,
     publicado, arquivado, ordem)
  on public.galeria_albuns to authenticated;

grant
  insert
    (album_id, arquivo_url, legenda,
     publicado, arquivado, ordem),
  update
    (album_id, arquivo_url, legenda,
     publicado, arquivado, ordem)
  on public.galeria_fotos to authenticated;

grant update (situacao) on public.mensagens to authenticated;

-- Sem conta (a chave de servico, o seed), auth.uid() e nulo, e a linha fica sem autoria.
alter table public.noticias alter column autor_id set default auth.uid();
alter table public.eventos alter column autor_id set default auth.uid();
alter table public.conteudos_educativos alter column autor_id set default auth.uid();
alter table public.projetos alter column autor_id set default auth.uid();
alter table public.materiais alter column autor_id set default auth.uid();
alter table public.leituras alter column autor_id set default auth.uid();
alter table public.faq alter column autor_id set default auth.uid();
alter table public.ligantes alter column autor_id set default auth.uid();
alter table public.docentes alter column autor_id set default auth.uid();
alter table public.galeria_albuns alter column autor_id set default auth.uid();
alter table public.galeria_fotos alter column autor_id set default auth.uid();

-- Sem texto e NULO: o texto '' tambem e recusado, como na `fonte` da 0017.
alter table public.eventos
  add constraint eventos_descricao_curta check (length(descricao) between 1 and 2000),
  add constraint eventos_local_curto check (length(local) between 1 and 200);
