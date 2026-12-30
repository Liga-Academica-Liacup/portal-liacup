-- O que o scripts/verificar-rls.mjs compara com a lista nominal
-- (papeis-da-diretoria-no-banco-2, D7; papeis-da-diretoria-no-banco-3, D4 a D6). So le o
-- catalogo. E UM comando so: no banco local a CLI recusa mais de um.
--
-- OS ESQUEMAS: os que a API expoe (os do [api] schemas do supabase/config.toml, iguais a
-- ESQUEMAS_EXPOSTOS de scripts/verificar-rls/lista-nominal.mjs, e um teste confere) e o
-- privado. O banco nao guarda a lista que a hospedagem expoe (medida M3 da -3): por isso a
-- lista e escrita aqui.
--
-- Cada linha e um fato: tipo, objeto, papel e detalhe. O dono de cada objeto fica de
-- fora das concessoes: ele sempre pode tudo. O papel PUBLIC e "qualquer um". Os tipos
-- esquema, alcance, graphql e armazenamento nao vao a lista nominal: o verificador os usa nas
-- regras.
--
-- O ARMAZENAMENTO (imagem-das-noticias, D1): cada balde e cada regra de acesso aos arquivos. As
-- concessoes que a plataforma da as tabelas dele nao entram: nao sao nossas, e podem mudar sem
-- aviso.
with esquemas as (
  select oid, nspname from pg_catalog.pg_namespace
  where nspname in ('public', 'graphql_public', 'privado')
),
relacoes as (
  select
    c.oid, c.relkind, c.relrowsecurity, c.relforcerowsecurity, c.relowner, c.relacl,
    e.nspname || '.' || c.relname as nome,
    -- A visao comum roda com os direitos do dono, salvo security_invoker ligado.
    coalesce((
      select lower(o.option_value) in ('true', 'on', '1', 'yes')
      from pg_catalog.pg_options_to_table(c.reloptions) o
      where o.option_name = 'security_invoker'
    ), false) as invoker
  from pg_catalog.pg_class c
  join esquemas e on e.oid = c.relnamespace
  where c.relkind in ('r', 'p', 'f', 'v', 'm')
),
funcoes as (
  select
    p.oid, p.prosecdef, p.proconfig, p.proowner, p.proacl,
    -- O corpo em `begin atomic` nao fica em prosrc. So o CRLF vira LF: um CR sozinho
    -- encerra comentario, e tira-lo esconderia uma diferenca de verdade.
    md5(replace(
      coalesce(pg_catalog.pg_get_function_sqlbody(p.oid), p.prosrc), chr(13) || chr(10), chr(10)
    )) as corpo,
    e.nspname || '.' || p.proname
      || '(' || pg_catalog.pg_get_function_identity_arguments(p.oid) || ')' as nome
  from pg_catalog.pg_proc p
  join esquemas e on e.oid = p.pronamespace
),
fatos as (
  select
    'tabela' as tipo, nome as objeto, '' as papel,
    case when relrowsecurity then 'rls ativo' else 'rls ausente' end
      || case when relforcerowsecurity then ' e forcado' else '' end as detalhe
  from relacoes where relkind in ('r', 'p', 'f')

  union all
  select
    'visao', nome, '',
    case
      when relkind = 'm' then 'materializada'
      when invoker then 'comum, direitos de quem consulta'
      else 'comum, direitos do dono'
    end
  from relacoes where relkind in ('v', 'm')

  -- Quem da API alcanca cada visao, por concessao propria, de PUBLIC ou herdada.
  union all
  select 'alcance', r.nome, p.rolname::text, 'alcancavel'
  from relacoes r
  cross join pg_catalog.pg_roles p
  where r.relkind in ('v', 'm')
    and p.rolname in ('anon', 'authenticated')
    and (
      pg_catalog.has_table_privilege(
        p.oid, r.oid, 'SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER'
      )
      or pg_catalog.has_any_column_privilege(p.oid, r.oid, 'SELECT, INSERT, UPDATE, REFERENCES')
    )

  union all
  select
    'funcao', nome, '',
    case when prosecdef then 'security definer' else 'security invoker' end
      || coalesce(', ' || array_to_string(proconfig, ', '), '')
      || ', corpo md5 ' || corpo
  from funcoes

  union all
  select
    'politica', p.schemaname || '.' || p.tablename, array_to_string(p.roles, ','),
    p.cmd || ' ' || lower(p.permissive)
      || ' using ' || coalesce(p.qual, '-')
      || ' check ' || coalesce(p.with_check, '-')
  from pg_catalog.pg_policies p
  where p.schemaname in (select nspname from esquemas)

  union all
  select
    'privilegio', r.nome,
    case a.grantee when 0 then 'PUBLIC' else pg_catalog.pg_get_userbyid(a.grantee)::text end,
    a.privilege_type
  from relacoes r
  cross join lateral pg_catalog.aclexplode(r.relacl) a
  where a.grantee <> r.relowner

  union all
  select
    'privilegio', r.nome || '.' || c.attname,
    case a.grantee when 0 then 'PUBLIC' else pg_catalog.pg_get_userbyid(a.grantee)::text end,
    a.privilege_type
  from relacoes r
  join pg_catalog.pg_attribute c on c.attrelid = r.oid and c.attnum > 0 and not c.attisdropped
  cross join lateral pg_catalog.aclexplode(c.attacl) a
  where a.grantee <> r.relowner

  union all
  select
    'privilegio', 'esquema ' || n.nspname,
    case a.grantee when 0 then 'PUBLIC' else pg_catalog.pg_get_userbyid(a.grantee)::text end,
    a.privilege_type
  from pg_catalog.pg_namespace n
  cross join lateral pg_catalog.aclexplode(n.nspacl) a
  where n.nspname = 'privado' and a.grantee <> n.nspowner

  -- Nas funcoes, o que cada papel da API de fato consegue, por concessao propria ou pela
  -- de PUBLIC, que e o padrao do Postgres.
  union all
  select 'privilegio', f.nome, p.rolname::text, 'EXECUTE'
  from funcoes f
  cross join pg_catalog.pg_roles p
  where p.rolname in ('anon', 'authenticated', 'service_role')
    and pg_catalog.has_function_privilege(p.oid, f.oid, 'EXECUTE')

  -- A concessao padrao de tabela nova para quem usa a API sem a chave de servico. A dos
  -- objetos criados por `postgres`, que roda as migracoes, e falha; a de outro papel da
  -- plataforma so e mostrada.
  union all
  select
    case when pg_catalog.pg_get_userbyid(d.defaclrole) = 'postgres'
      then 'privilegio' else 'aviso' end,
    'tabela nova de ' || pg_catalog.pg_get_userbyid(d.defaclrole)::text
      || case when d.defaclnamespace = 0 then ''
        else ' em ' || (select nspname from esquemas where oid = d.defaclnamespace) end,
    case a.grantee when 0 then 'PUBLIC' else pg_catalog.pg_get_userbyid(a.grantee)::text end,
    a.privilege_type
  from pg_catalog.pg_default_acl d
  cross join lateral pg_catalog.aclexplode(d.defaclacl) a
  where d.defaclobjtype = 'r'
    and (d.defaclnamespace = 0 or d.defaclnamespace in (select oid from esquemas))
    and (a.grantee = 0 or pg_catalog.pg_get_userbyid(a.grantee) in ('anon', 'authenticated'))

  -- Cada esquema lido: o verificador confere que leu todos os da lista dele.
  union all
  select 'esquema', nspname, '', 'lido' from esquemas

  -- A entrada GraphQL: ligada abre uma segunda porta de leitura (D6).
  union all
  select
    'graphql', 'pg_graphql', '',
    coalesce(
      (select 'ligado ' || extversion from pg_catalog.pg_extension where extname = 'pg_graphql'),
      'desligado'
    )

  -- Os baldes. Lista de tipos vazia e, para o armazenamento, o mesmo que nenhuma: qualquer um.
  union all
  select
    'balde', b.id, '',
    case when coalesce(b.public, false) then 'publico' else 'privado' end
      || ', ' || coalesce('ate ' || b.file_size_limit || ' bytes', 'sem limite proprio de tamanho')
      || ', ' || coalesce(
        'so ' || nullif(array_to_string(
          array(select t from unnest(b.allowed_mime_types) as t order by t), ' e '
        ), ''),
        'qualquer tipo'
      )
  from storage.buckets b

  -- As regras de todas as tabelas do armazenamento, com o nome, para quem le achar a que sobra.
  union all
  select
    'regra', p.schemaname || '.' || p.tablename || ' "' || p.policyname || '"',
    array_to_string(p.roles, ','),
    p.cmd || ' ' || lower(p.permissive)
      || ' using ' || coalesce(p.qual, '-')
      || ' check ' || coalesce(p.with_check, '-')
  from pg_catalog.pg_policies p
  where p.schemaname = 'storage'

  -- As duas tabelas que guardam os baldes e os arquivos. Com o controle por linha desligado, as
  -- regras deixariam de valer; e sem estas linhas, nada prova que o armazenamento foi lido.
  union all
  select
    'armazenamento', 'storage.' || c.relname, '',
    case when c.relrowsecurity then 'rls ativo' else 'rls ausente' end
  from pg_catalog.pg_class c
  join pg_catalog.pg_namespace n on n.oid = c.relnamespace
  where n.nspname = 'storage' and c.relname in ('buckets', 'objects')
)
select distinct tipo, objeto, papel, detalhe from fatos order by tipo, objeto, papel, detalhe;
