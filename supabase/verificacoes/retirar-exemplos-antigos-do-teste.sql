-- USO UNICO, SO NO PROJETO DE TESTE. NUNCA RODE EM PRODUCAO.
-- (papeis-da-diretoria-no-banco-2, D2, tarefa 3.2)
--
-- Tira as 27 linhas dos dados de exemplo antigos, medidas em 20/12/2026. Elas tem
-- identificador aleatorio, e o seed.sql novo so apaga por identificador fixo. Rode
-- ANTES do primeiro seed novo: as 2 fotos antigas apontam para o album de
-- identificador fixo, e o banco recusa apagar album com foto.
--
-- Um bloco `do` e um comando so: ou tudo acontece, ou nada. Ele para, sem apagar nada,
-- se alguma das 9 tabelas tiver um numero diferente do medido, ou se o seed novo ja
-- tiver rodado (ele tambem soma 27).
do $$
declare
  esperado constant jsonb := jsonb_build_object(
    'galeria_fotos', 2, 'galeria_albuns', 1, 'noticias', 3, 'eventos', 2,
    'conteudos_educativos', 2, 'projetos', 4, 'materiais', 2, 'leituras', 3, 'faq', 8
  );
  -- A foto antes do album, por causa do `on delete restrict`.
  tabelas constant text[] := array[
    'galeria_fotos', 'galeria_albuns', 'noticias', 'eventos',
    'conteudos_educativos', 'projetos', 'materiais', 'leituras', 'faq'
  ];
  t text;
  achadas bigint;
  soma bigint := 0;
begin
  lock table
    public.galeria_fotos, public.galeria_albuns, public.noticias, public.eventos,
    public.conteudos_educativos, public.projetos, public.materiais, public.leituras,
    public.faq
    in share row exclusive mode;

  if exists (select 1 from public.projetos where id = '00000000-0000-4000-8000-000000000101') then
    raise exception 'O seed novo ja rodou neste banco. Nada foi apagado.';
  end if;

  foreach t in array tabelas loop
    execute format('select count(*) from public.%I', t) into achadas;
    soma := soma + achadas;
    if achadas <> (esperado ->> t)::bigint then
      raise exception 'A tabela % tem % linhas, e o esperado era %. Nada foi apagado.',
        t, achadas, esperado ->> t;
    end if;
  end loop;
  if soma <> 27 then
    raise exception 'A soma das 9 tabelas e %, e o esperado era 27. Nada foi apagado.', soma;
  end if;

  foreach t in array tabelas loop
    execute format('delete from public.%I', t);
  end loop;
end $$;
