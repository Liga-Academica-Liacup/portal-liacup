-- LB-29 (papeis-da-diretoria-no-banco-2, D7 e Q6 (a)): o dono das tabelas ignora a
-- seguranca por linha mesmo forcada? Se `ignora_a_seguranca_por_linha` for verdadeiro,
-- forcar nao acrescenta protecao. Se for falso, a decisao volta ao gestor. So le.
select
  dono.rolname as dono,
  dono.rolsuper as e_superusuario,
  dono.rolbypassrls as ignora_a_seguranca_por_linha,
  count(*) as tabelas,
  count(*) filter (where c.relforcerowsecurity) as tabelas_com_seguranca_forcada
from pg_catalog.pg_class c
join pg_catalog.pg_namespace n on n.oid = c.relnamespace
join pg_catalog.pg_roles dono on dono.oid = c.relowner
where n.nspname = 'public' and c.relkind in ('r', 'p')
group by dono.rolname, dono.rolsuper, dono.rolbypassrls;
