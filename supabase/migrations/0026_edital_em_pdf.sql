-- ============================================================================
-- edital-como-arquivo · 0026 — O edital em PDF (D1 e D2; Q1 (a))
-- ============================================================================
-- 1. `edital` e uma linha so, com dois lugares: o do site e o da espera (`espera_…`). Cada um tem o
--    numero, o arquivo e o tamanho, os tres preenchidos ou os tres vazios. Publicar e uma gravacao:
--    nunca ha dois no site, nem um instante sem nenhum. Nao e colecao: nao tem `publicado`,
--    `arquivado` nem `autor_id`, e nao fica registrado quem publicou.
-- 2. Quem visita le so o lugar do site, coluna a coluna. Nao le o da espera nem `alterado_em`, que
--    contaria a hora em que ele chegou. A diretoria le tudo e altera os seis campos. Ninguem cria nem
--    apaga linha pela API, nem com a chave de servico, que so le, para a contagem.
-- 3. O armazenamento `editais` e privado, so PDF, ate 3.670.016 bytes (3,5 MB). Ele confere o tipo que
--    quem envia declara, e nao o conteudo: a conferencia do conteudo e do portal.
-- 4. As regras do armazenamento seguem a 0023, e os motivos estao la: cada uma diz a operacao, para
--    ninguem assinar um endereco que continue abrindo depois; na leitura vao os dois nomes; nao ha
--    regra de alterar, entao ninguem grava por cima, move nem troca o nome.
-- 5. So se apaga o arquivo que nenhum dos dois lugares usa. A consulta roda como a diretoria, que le
--    os dois. Se um dia ela deixar de ler o da espera, o arquivo dele passaria a poder ser apagado:
--    tests/politicas/edital.test.ts prova os dois.
--
-- O `do nothing` e para reaplicar depois do caminho de volta, que nao consegue apagar o armazenamento.
-- Se o que ficou for diferente, o verificador falha.
--
-- EM PRODUCAO, DEPOIS DA 0024 E DA 0025.
--
-- O CAMINHO DE VOLTA: voltar-a-0026.sql, na pasta da change.
--
-- A tabela, o armazenamento e as regras estao em scripts/verificar-rls/lista-nominal.mjs, que muda
-- neste mesmo diff.
-- ============================================================================

create table public.edital (
  id             smallint primary key default 1,
  numero         text,
  arquivo        uuid,
  tamanho        integer,
  espera_numero  text,
  espera_arquivo uuid,
  espera_tamanho integer,
  alterado_em    timestamptz not null default now()
);

alter table public.edital enable row level security;

alter table public.edital
  add constraint edital_uma_linha_so check (id = 1),
  add constraint edital_do_site_inteiro
    check ((numero is null) = (arquivo is null) and (arquivo is null) = (tamanho is null)),
  add constraint edital_da_espera_inteiro
    check (
      (espera_numero is null) = (espera_arquivo is null)
      and (espera_arquivo is null) = (espera_tamanho is null)
    ),
  add constraint edital_arquivos_diferentes check (arquivo <> espera_arquivo),
  add constraint edital_numero_na_forma check (numero ~ '^[0-9]{2}/[0-9]{4}$'),
  add constraint edital_espera_numero_na_forma check (espera_numero ~ '^[0-9]{2}/[0-9]{4}$'),
  add constraint edital_tamanho_no_limite check (tamanho between 1 and 3670016),
  add constraint edital_espera_tamanho_no_limite check (espera_tamanho between 1 and 3670016);

create trigger tocar_alterado_em before update on public.edital
  for each row execute function public.tocar_alterado_em();

comment on table public.edital is
  'Uma linha so: o edital do site e o que esta a espera. O arquivo pode trazer o nome de quem assina.';
comment on column public.edital.numero is 'O numero do edital do site, como 02/2026.';
comment on column public.edital.arquivo is
  'O nome do arquivo no armazenamento editais. Sorteado pelo servidor, nunca lido do pedido.';
comment on column public.edital.tamanho is 'Em bytes, ate 3.670.016: o mesmo limite do armazenamento.';
comment on column public.edital.espera_arquivo is
  'O arquivo que ainda nao esta no site. Quem visita nao o le nem o abre.';
comment on column public.edital.alterado_em is 'A versao que a tela viu: toda gravacao a confere.';

-- A plataforma concede tabela nova a chave de servico. Aqui ela so conta.
revoke all on table public.edital from public, anon, authenticated, service_role;
grant select (numero, arquivo, tamanho) on public.edital to anon;
grant select on public.edital to authenticated;
grant
  update (numero, arquivo, tamanho, espera_numero, espera_arquivo, espera_tamanho)
  on public.edital to authenticated;
grant select on public.edital to service_role;

-- A linha e sempre visivel, tambem vazia: assim, "sem edital" e "recusado" sao respostas diferentes.
create policy "publico le o edital do site" on public.edital
  for select to anon using (true);

create policy "diretoria le o edital" on public.edital
  for select to authenticated using ((select privado.abre_o_banco()));

create policy "diretoria altera o edital" on public.edital
  for update to authenticated
  using ((select privado.abre_o_banco()))
  with check ((select privado.abre_o_banco()));

insert into public.edital (id) values (1);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  values ('editais', 'editais', false, 3670016, array['application/pdf'])
  on conflict (id) do nothing;

create policy "publico abre o edital do site" on storage.objects
  for select to anon
  using (
    bucket_id = 'editais'
    and storage.allow_any_operation(
      array['object.get_authenticated', 'object.get_authenticated_info']
    )
    and exists (
      select 1 from public.edital as edital where edital.arquivo::text = storage.objects.name
    )
  );

-- As duas de apagar entram aqui porque o armazenamento le a linha que apaga.
create policy "diretoria abre e lista os editais" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'editais'
    and name ~ '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$'
    and storage.allow_any_operation(
      array[
        'object.get_authenticated', 'object.get_authenticated_info', 'object.list',
        'object.delete', 'object.delete_many'
      ]
    )
    and (select privado.abre_o_banco())
  );

create policy "diretoria envia edital" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'editais'
    and name ~ '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$'
    and storage.allow_any_operation(array['object.upload'])
    and (select privado.abre_o_banco())
  );

create policy "diretoria apaga edital que nenhum lugar usa" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'editais'
    and name ~ '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$'
    and storage.allow_any_operation(array['object.delete', 'object.delete_many'])
    and (select privado.abre_o_banco())
    and not exists (
      select 1
        from public.edital as edital
       where edital.arquivo::text = storage.objects.name
          or edital.espera_arquivo::text = storage.objects.name
    )
  );
