-- ============================================================================
-- publicar-eventos · 0025 — Sai o endereco de imagem antigo das noticias (D6)
-- ============================================================================
-- 1. `noticias.imagem_url` esta sem uso desde a 0023, que pos a foto num balde e tirou da diretoria a
--    escrita desta coluna. Nenhum codigo a le, nem o do portal que ja estava no ar.
-- 2. SE RECUSA SE HOUVER ALGUM VALOR. A mensagem diz quantas noticias tem, e nunca o valor. Quem
--    decide o que fazer com ele e uma pessoa, e nao a migracao.
-- 3. A trava, a contagem e a retirada sao um comando so, e uma transacao: ninguem grava entre a
--    contagem e a retirada, e, se ela se recusa, nada muda, nem a lista de migracoes.
-- 4. Com a coluna saem a restricao de `https` da 0015, a leitura do publico da 0016 e o comentario.
--
-- EM PRODUCAO, SO DEPOIS DA 0024: o codigo que vai ao ar com esta migracao le as colunas da 0024.
--
-- O CAMINHO DE VOLTA: voltar-a-0025.sql, na pasta da change.
--
-- As colunas estao em scripts/verificar-rls/lista-nominal.mjs, que muda neste mesmo diff.
-- ============================================================================

do $retirada$
declare
  com_valor bigint;
begin
  lock table public.noticias in access exclusive mode;

  select count(*) into com_valor from public.noticias where imagem_url is not null;
  if com_valor > 0 then
    raise exception 'imagem_url ainda tem valor em % noticia(s): a coluna fica. Nada mudou.', com_valor;
  end if;

  alter table public.noticias drop column imagem_url;
end
$retirada$;
