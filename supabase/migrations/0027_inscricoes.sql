-- ============================================================================
-- estado-das-inscricoes · 0027 — O cronograma e o link do formulario (D1 e D5)
-- ============================================================================
-- 1. `inscricoes` e uma linha so, com dois lugares, como o `edital` (0026): o do site e o do rascunho
--    (`rascunho_…`). Cada um tem sete campos, todos preenchidos ou todos vazios. Publicar e uma gravacao.
-- 2. NAO HA COLUNA "ABERTA": ela poderia contradizer as datas. Quem diz o estado e o portal, a cada visita.
-- 3. O banco confere a ordem das datas, os anos, a hora sem segundos e o link, que so pode ser o de
--    responder a um formulario do Google. A regra do link e a mesma do codigo, em
--    src/features/processo-seletivo/regras-do-cronograma.ts, e tests/banco/inscricoes-do-painel.test.ts
--    compara as duas.
-- 4. Quem visita le so os sete campos do site. O link publicado antes do inicio pode ser lido por quem
--    consultar o banco direto; a pagina nao o mostra. A diretoria le tudo e altera os catorze campos.
--    Ninguem cria nem apaga linha pela API, e a chave de servico so le. Nao fica registrado quem publicou.
--
-- EM PRODUCAO, DEPOIS DA 0026.
--
-- O CAMINHO DE VOLTA: voltar-a-0027.sql, na pasta da change.
--
-- A tabela esta em scripts/verificar-rls/lista-nominal.mjs, que muda neste mesmo diff.
-- ============================================================================

create table public.inscricoes (
  id                          smallint primary key default 1,
  inicio                      date,
  fim                         date,
  fim_hora                    time,
  entrevistas_inicio          date,
  entrevistas_fim             date,
  resultado                   date,
  formulario                  text,
  rascunho_inicio             date,
  rascunho_fim                date,
  rascunho_fim_hora           time,
  rascunho_entrevistas_inicio date,
  rascunho_entrevistas_fim    date,
  rascunho_resultado          date,
  rascunho_formulario         text,
  alterado_em                 timestamptz not null default now()
);

alter table public.inscricoes enable row level security;

-- Com a ordem certa, conferir o ano do inicio e o do resultado confere todos.
alter table public.inscricoes
  add constraint inscricoes_uma_linha_so check (id = 1),
  add constraint inscricoes_do_site_inteiro
    check (
      num_nulls(
        inicio, fim, fim_hora, entrevistas_inicio, entrevistas_fim, resultado, formulario
      ) in (0, 7)
    ),
  add constraint inscricoes_do_rascunho_inteiro
    check (
      num_nulls(
        rascunho_inicio, rascunho_fim, rascunho_fim_hora, rascunho_entrevistas_inicio,
        rascunho_entrevistas_fim, rascunho_resultado, rascunho_formulario
      ) in (0, 7)
    ),
  add constraint inscricoes_na_ordem
    check (
      inicio <= fim and fim <= entrevistas_inicio and entrevistas_inicio <= entrevistas_fim
      and entrevistas_fim <= resultado
    ),
  add constraint inscricoes_rascunho_na_ordem
    check (
      rascunho_inicio <= rascunho_fim and rascunho_fim <= rascunho_entrevistas_inicio
      and rascunho_entrevistas_inicio <= rascunho_entrevistas_fim
      and rascunho_entrevistas_fim <= rascunho_resultado
    ),
  add constraint inscricoes_anos
    check (inicio >= date '2000-01-01' and resultado <= date '2100-12-31'),
  add constraint inscricoes_rascunho_anos
    check (rascunho_inicio >= date '2000-01-01' and rascunho_resultado <= date '2100-12-31'),
  add constraint inscricoes_hora_sem_segundos
    check (extract(second from fim_hora) = 0 and fim_hora < time '24:00'),
  add constraint inscricoes_rascunho_hora_sem_segundos
    check (extract(second from rascunho_fim_hora) = 0 and rascunho_fim_hora < time '24:00'),
  add constraint inscricoes_formulario_do_google
    check (
      char_length(formulario) <= 300
      and formulario ~ '^https://(docs\.google\.com/forms/d/e/[A-Za-z0-9_-]+/viewform|forms\.gle/[A-Za-z0-9_-]+)$'
    ),
  add constraint inscricoes_rascunho_formulario_do_google
    check (
      char_length(rascunho_formulario) <= 300
      and rascunho_formulario ~ '^https://(docs\.google\.com/forms/d/e/[A-Za-z0-9_-]+/viewform|forms\.gle/[A-Za-z0-9_-]+)$'
    );

create trigger tocar_alterado_em before update on public.inscricoes
  for each row execute function public.tocar_alterado_em();

comment on table public.inscricoes is
  'Uma linha so: o cronograma do site e o rascunho dele. Nao diz se as inscricoes estao abertas: isso sai das datas.';
comment on column public.inscricoes.fim_hora is
  'No horario de Brasilia, sem segundos. 23:59 vale ate o fim desse minuto.';
comment on column public.inscricoes.formulario is
  'O endereco de responder a um formulario do Google, sem nada depois dele.';
comment on column public.inscricoes.rascunho_inicio is
  'O que ainda nao esta no site. Quem visita nao le nenhum campo do rascunho.';
comment on column public.inscricoes.alterado_em is
  'A versao que a tela viu: toda gravacao a confere.';

-- A plataforma concede tabela nova a chave de servico. Aqui ela so conta.
revoke all on table public.inscricoes from public, anon, authenticated, service_role;
grant
  select (inicio, fim, fim_hora, entrevistas_inicio, entrevistas_fim, resultado, formulario)
  on public.inscricoes to anon;
grant select on public.inscricoes to authenticated;
grant
  update (
    inicio, fim, fim_hora, entrevistas_inicio, entrevistas_fim, resultado, formulario,
    rascunho_inicio, rascunho_fim, rascunho_fim_hora, rascunho_entrevistas_inicio,
    rascunho_entrevistas_fim, rascunho_resultado, rascunho_formulario
  )
  on public.inscricoes to authenticated;
grant select on public.inscricoes to service_role;

-- A linha e sempre visivel, tambem vazia: assim, "nada publicado" e "recusado" sao respostas diferentes.
create policy "publico le o cronograma do site" on public.inscricoes
  for select to anon using (true);

create policy "diretoria le as inscricoes" on public.inscricoes
  for select to authenticated using ((select privado.abre_o_banco()));

create policy "diretoria altera as inscricoes" on public.inscricoes
  for update to authenticated
  using ((select privado.abre_o_banco()))
  with check ((select privado.abre_o_banco()));

insert into public.inscricoes (id) values (1);
