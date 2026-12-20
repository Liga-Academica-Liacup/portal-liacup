-- O que o scripts/verificar-rls.mjs compara com a lista nominal
-- (papeis-da-diretoria-no-banco-2, D7). So le o catalogo, nos esquemas `public` e
-- `privado`. E UM comando so: no banco local a CLI recusa mais de um.
--
-- Cada linha e um fato: tipo, objeto, papel e detalhe. O dono de cada objeto fica de
-- fora das concessoes: ele sempre pode tudo. O papel PUBLIC e "qualquer um".
with esquemas as (
  select oid, nspname from pg_catalog.pg_namespace where nspname in ('public', 'privado')
),
relacoes as (
  select
    c.oid, c.relkind, c.relrowsecurity, c.relforcerowsecurity, c.relowner, c.relacl,
    e.nspname || '.' || c.relname as nome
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
  select 'visao', nome, '', case relkind when 'm' then 'materializada' else 'comum' end
  from relacoes where relkind in ('v', 'm')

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
  where p.schemaname in ('public', 'privado')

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
    'tabela nova de ' || pg_catalog.pg_get_userbyid(d.defaclrole)::text,
    case a.grantee when 0 then 'PUBLIC' else pg_catalog.pg_get_userbyid(a.grantee)::text end,
    a.privilege_type
  from pg_catalog.pg_default_acl d
  cross join lateral pg_catalog.aclexplode(d.defaclacl) a
  where d.defaclobjtype = 'r'
    and (d.defaclnamespace = 0 or d.defaclnamespace in (select oid from esquemas))
    and (a.grantee = 0 or pg_catalog.pg_get_userbyid(a.grantee) in ('anon', 'authenticated'))
)
select distinct tipo, objeto, papel, detalhe from fatos order by tipo, objeto, papel, detalhe;
