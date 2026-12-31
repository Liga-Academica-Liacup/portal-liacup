-- ============================================================================
-- painel-de-eventos · 0024 — O tipo, o fim e a observacao do evento (D1)
-- ============================================================================
-- 1. `tipo` ("Roda de conversa") vai de 1 a 60 caracteres, e `observacao` ("Aberto ao publico"), de 1 a
--    120. Sem texto e NULO: o texto '' e o texto so com espacos sao recusados.
-- 2. `data_fim` e um instante, como `data_evento`, e e sempre depois dele. Igual tambem e recusado.
-- 3. Os tres sao opcionais. So acrescenta: as linhas que ja existem ficam com os tres nulos, e o codigo
--    no ar, que pede as colunas pelo nome, funciona antes e depois desta migracao.
-- 4. O publico le as tres, coluna a coluna, no padrao da 0016, e nao grava em nenhuma. A diretoria as
--    grava, no padrao da 0018. As politicas de `eventos` nao mudam: elas valem para a linha inteira.
--
-- O QUE O BANCO NAO CONFERE: que o fim seja no mesmo dia do inicio, nem que o inicio tenha hora. Sao
-- regras do servidor do portal (D4). Quem e da diretoria e fala direto com o banco pode gravar um fim
-- no dia seguinte.
--
-- O CAMINHO DE VOLTA: voltar-a-0024.sql, na pasta da change.
--
-- As colunas estao em scripts/verificar-rls/lista-nominal.mjs, que muda neste mesmo diff.
-- ============================================================================

alter table public.eventos
  add column tipo text,
  add column data_fim timestamptz,
  add column observacao text;

alter table public.eventos
  add constraint eventos_tipo_curto
    check (length(tipo) between 1 and 60 and tipo ~ '[^[:space:]]'),
  add constraint eventos_observacao_curta
    check (length(observacao) between 1 and 120 and observacao ~ '[^[:space:]]'),
  add constraint eventos_fim_depois_do_inicio check (data_fim > data_evento);

comment on column public.eventos.tipo is
  'O que o evento e, em texto livre e opcional: de 1 a 60 caracteres.';
comment on column public.eventos.data_fim is
  'Quando acaba, opcional e sempre depois de data_evento. O mesmo dia e regra do servidor, e nao daqui.';
comment on column public.eventos.observacao is
  'Uma linha curta e opcional, de 1 a 120 caracteres. Vai ao site: sem dado de pessoa.';

grant select (tipo, data_fim, observacao) on public.eventos to anon;

grant
  insert (tipo, data_fim, observacao),
  update (tipo, data_fim, observacao)
  on public.eventos to authenticated;
