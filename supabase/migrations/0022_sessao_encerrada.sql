-- ============================================================================
-- recuperar-a-senha · 0022 — A sessao encerrada tambem fecha o banco (D5-A; Q5 (a))
-- ============================================================================
-- O DEFEITO, que vinha da 0014: quem entra no painel recebe um token de acesso, que vale ate 1 hora.
-- Sair em todos os aparelhos, ou trocar a senha, encerra a sessao, mas nao apaga o token que alguem
-- tenha copiado. Pelo portal ele ja nao entrava. Direto na API do banco, ainda lia as mensagens e
-- gravava conteudo ate vencer. Medido no banco local em 26/12/2026.
--
-- O QUE MUDA: o token diz de que sessao ele e, no `session_id`. A funcao passa a exigir que essa
-- sessao ainda exista em auth.sessions, e que seja daquela conta. Token que nao diz a sessao nao
-- abre. Todas as politicas da diretoria passam por esta funcao, entao valem na consulta seguinte.
--
-- POR QUE A CONTA TAMBEM SE CONFERE: sem isso, bastaria a sessao de qualquer pessoa estar aberta.
--
-- So muda o corpo da funcao. O papel e a conta banida ou apagada sao os da 0018. A assinatura, o dono
-- e as concessoes sao os da 0014: `create or replace` os mantem. O dono ja le auth.sessions, conferido
-- no banco local e no projeto de teste.
--
-- O resumo do corpo da funcao esta em scripts/verificar-rls/lista-nominal.mjs, que muda neste mesmo diff.
-- ============================================================================

create or replace function privado.abre_o_banco()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    (
      select (conta.raw_app_meta_data ->> 'papel') in ('administrador', 'editor')
         and conta.deleted_at is null
         and (conta.banned_until is null or conta.banned_until <= now())
         and exists (
           select 1
             from auth.sessions as sessao
            where sessao.id = (auth.jwt() ->> 'session_id')::uuid
              and sessao.user_id = conta.id
         )
        from auth.users as conta
       where conta.id = auth.uid()
    ),
    false
  );
$$;

comment on function privado.abre_o_banco() is
  'Verdadeiro so para conta com papel administrador ou editor em app_metadata, nem banida nem apagada, com a sessao do token ainda aberta. Sem conta, sem papel ou sem sessao, falso, nunca nulo.';
