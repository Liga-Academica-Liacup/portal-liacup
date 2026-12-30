-- ============================================================================
-- imagem-das-noticias · 0023 — A foto da noticia (D1; Q1 (a), Q6 (a))
-- ============================================================================
-- 1. `foto_arquivo` e o nome do arquivo no balde, um uuid sorteado pelo servidor. Um uuid nao
--    consegue apontar para fora do portal. `foto_descricao` e o texto alternativo. Uma exige a
--    outra, e a mesma foto nao serve a duas noticias.
-- 2. `imagem_url` deixa de ser gravada pela diretoria. A leitura fica, porque o codigo no ar ainda
--    a pede entre esta migracao e o merge. A coluna sai na change painel-de-eventos.
-- 3. O balde e privado, com ate 1 MiB por arquivo e so WebP. O armazenamento confere o tipo que
--    quem envia declara, e nao o conteudo: a conferencia do conteudo e do portal.
-- 4. As regras valem so nesse balde e so para nome em forma de uuid. Conta sem papel nao tem
--    nenhuma. Nao ha regra de alterar: ninguem grava por cima, move nem troca o nome.
--
-- POR QUE CADA REGRA DIZ A OPERACAO: a leitura simples deixaria um visitante ASSINAR um endereco de
-- um ano para a foto publicada, e ele continuaria abrindo depois de a noticia sair do ar (M2 do
-- relatorio). O mesmo no envio: o endereco de envio assinado sobrevive a sessao encerrada. Na
-- leitura vao SEMPRE OS DOIS NOMES: ha relato de que so o primeiro recusa tudo na hospedagem
-- (https://github.com/supabase/supabase/issues/55765).
--
-- "NENHUMA NOTICIA USA" enxerga rascunho, publicada, tirada do ar e arquivada, porque a consulta
-- roda como a diretoria, que le todas. Se um dia ela deixar de ler alguma, o arquivo dessa noticia
-- passaria a poder ser apagado: tests/politicas/foto-das-noticias.test.ts prova os quatro estados.
--
-- NA HOSPEDAGEM, quem aplica a migracao nao e dono de storage.objects: so `create policy` nela e
-- `insert` em storage.buckets, como na documentacao. O `do nothing` e para reaplicar depois do
-- caminho de volta, que nao consegue apagar o balde. Se o que ficou for diferente, o verificador falha.
--
-- O CAMINHO DE VOLTA: voltar-a-0023.sql, na pasta da change.
--
-- As colunas, o balde e as regras estao em scripts/verificar-rls/lista-nominal.mjs, que muda neste
-- mesmo diff.
-- ============================================================================

alter table public.noticias
  add column foto_arquivo uuid,
  add column foto_descricao text;

alter table public.noticias
  add constraint noticias_foto_de_uma_so unique (foto_arquivo),
  add constraint noticias_foto_descricao_curta
    check (length(foto_descricao) between 1 and 200 and foto_descricao ~ '[^[:space:]]'),
  add constraint noticias_foto_com_descricao
    check ((foto_arquivo is null) = (foto_descricao is null));

comment on column public.noticias.foto_arquivo is
  'O nome do arquivo no balde fotos-das-noticias. Sorteado pelo servidor, nunca lido do pedido.';
comment on column public.noticias.foto_descricao is
  'O que se ve na foto, para quem nao a ve: de 1 a 200 caracteres. Sem nome de pessoa.';
comment on column public.noticias.imagem_url is
  'Sem uso desde a 0023: ninguem da diretoria a grava. Sai na change painel-de-eventos.';

grant select (foto_arquivo, foto_descricao) on public.noticias to anon;

grant
  insert (foto_arquivo, foto_descricao),
  update (foto_arquivo, foto_descricao)
  on public.noticias to authenticated;

revoke
  insert (imagem_url),
  update (imagem_url)
  on public.noticias from authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  values ('fotos-das-noticias', 'fotos-das-noticias', false, 1048576, array['image/webp'])
  on conflict (id) do nothing;

create policy "publico abre a foto da noticia publicada" on storage.objects
  for select to anon
  using (
    bucket_id = 'fotos-das-noticias'
    and storage.allow_any_operation(
      array['object.get_authenticated', 'object.get_authenticated_info']
    )
    and exists (
      select 1
        from public.noticias as noticia
       where noticia.foto_arquivo::text = storage.objects.name
         and noticia.publicado
         and not noticia.arquivado
    )
  );

-- As duas de apagar entram aqui porque o armazenamento le a linha que apaga.
create policy "diretoria abre e lista as fotos" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'fotos-das-noticias'
    and name ~ '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$'
    and storage.allow_any_operation(
      array[
        'object.get_authenticated', 'object.get_authenticated_info', 'object.list',
        'object.delete', 'object.delete_many'
      ]
    )
    and (select privado.abre_o_banco())
  );

create policy "diretoria envia foto" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'fotos-das-noticias'
    and name ~ '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$'
    and storage.allow_any_operation(array['object.upload'])
    and (select privado.abre_o_banco())
  );

create policy "diretoria apaga foto que nenhuma noticia usa" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'fotos-das-noticias'
    and name ~ '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$'
    and storage.allow_any_operation(array['object.delete', 'object.delete_many'])
    and (select privado.abre_o_banco())
    and not exists (
      select 1
        from public.noticias as noticia
       where noticia.foto_arquivo::text = storage.objects.name
    )
  );
