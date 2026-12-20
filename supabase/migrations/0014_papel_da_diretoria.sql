-- ============================================================================
-- papeis-da-diretoria-no-banco-2 · 0014 — O papel da diretoria (LB-01, D1)
-- ============================================================================
-- Ate aqui, toda conta autenticada era tratada como diretoria. A partir daqui, so
-- abre o banco a conta com papel `administrador` ou `editor`.
--
-- O PAPEL MORA EM `app_metadata`, chave `papel`, que so a chave de servico escreve.
-- Nunca em `user_metadata`, que a propria conta edita.
--
-- A FUNCAO LE auth.users, E NAO O TOKEN DA SESSAO: papel retirado deixa de valer na
-- consulta seguinte, e nao quando a sessao vence.
--
-- `colaborador` existe no ADR-0001 e fica RECUSADO ate uma change dizer o que ele
-- pode (Q4 (a)).
--
-- O esquema `privado` nao e exposto pela API: a funcao so e chamada pelas politicas.
-- ============================================================================

create schema privado;
revoke all on schema privado from public;
grant usage on schema privado to authenticated;

comment on schema privado is
  'Funcoes de apoio das politicas. A API nao expoe este esquema, e ele nao guarda dado.';

-- `security definer` porque a conta nao pode ler auth.users. Sem argumento de proposito:
-- ela so responde sobre quem pergunta.
create function privado.abre_o_banco()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    (
      select (conta.raw_app_meta_data ->> 'papel') in ('administrador', 'editor')
        from auth.users as conta
       where conta.id = auth.uid()
    ),
    false
  );
$$;

comment on function privado.abre_o_banco() is
  'Verdadeiro so para conta com papel administrador ou editor em app_metadata. Sem conta ou sem papel, falso, nunca nulo.';

revoke all on function privado.abre_o_banco() from public, anon;
grant execute on function privado.abre_o_banco() to authenticated;

-- As politicas do anonimo nao mudam. `alter policy` mantem o nome, a operacao e o papel,
-- e falha se a politica nao existir. O `(select ...)` faz o banco avaliar a funcao uma
-- vez por consulta, e nao uma vez por linha.
do $$
declare
  t text;
  colecoes text[] := array[
    'noticias', 'eventos', 'conteudos_educativos', 'projetos',
    'materiais', 'leituras', 'faq', 'ligantes', 'docentes',
    'galeria_albuns', 'galeria_fotos'
  ];
begin
  foreach t in array colecoes loop
    execute format(
      'alter policy "diretoria le tudo" on public.%I
         using ((select privado.abre_o_banco()))', t);
    execute format(
      'alter policy "diretoria cria" on public.%I
         with check ((select privado.abre_o_banco()))', t);
    execute format(
      'alter policy "diretoria altera e arquiva" on public.%I
         using ((select privado.abre_o_banco()))
         with check ((select privado.abre_o_banco()))', t);
  end loop;
end $$;

alter policy "diretoria le as mensagens" on public.mensagens
  using ((select privado.abre_o_banco()));

alter policy "diretoria marca e arquiva mensagem" on public.mensagens
  using ((select privado.abre_o_banco()))
  with check ((select privado.abre_o_banco()));
