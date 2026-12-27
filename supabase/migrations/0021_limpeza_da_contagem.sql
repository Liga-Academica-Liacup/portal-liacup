-- ============================================================================
-- recuperar-a-senha · 0021 — A limpeza da contagem nao fica lenta com a tabela cheia
-- ============================================================================
-- O DEFEITO, que vinha da 0019 e passou para a 0020: as duas limpezas procuravam as linhas a apagar
-- numa segunda leitura da mesma tabela. O banco guarda o plano da funcao; feito com a tabela quase
-- vazia, ele refazia essa leitura para cada linha. Com 30.000 linhas, a chamada passava do limite de
-- 3 segundos da chave publica, e ninguem entrava. Visto na suite de politicas em 26/12/2026.
--
-- POR QUE NAO ESTA NA 0020: ela ja estava aplicada no projeto de teste.
--
-- So muda o corpo da funcao. A assinatura, os limites, a ordem (forma, prova, contagem), o dono e as
-- concessoes sao os da 0020: `create or replace` os mantem.
-- ============================================================================

create or replace function public.contar_tentativa(prova text, tipo text, endereco_resumido text, email_resumido text default null)
returns boolean
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  teto constant bigint := 30000;
  forma constant text := '^[A-Za-z0-9_-]{43}$';
  trava_do_email bigint;
  trava_do_endereco bigint;
  par text;
  agora timestamptz;
  do_email bigint;
  do_endereco bigint;
  do_par bigint;
  total bigint;
begin
  -- 1. A forma, antes de qualquer conta: nunca um e-mail, nem um texto enorme. A mensagem nao
  -- repete o que recebeu.
  if not coalesce(
    prova ~ forma and endereco_resumido ~ forma and case
      when tipo in ('entrar', 'recuperar') then email_resumido ~ forma
      when tipo = 'trocar' then email_resumido is null
      else false
    end,
    false
  ) then
    raise exception 'tentativa fora da forma' using errcode = '22023';
  end if;

  -- 2. A prova. Quem nao e o site para aqui, sem travar, gravar nem apagar nada.
  if not exists (
    select 1 from public.prova_da_contagem as registrada
     where registrada.resumo_da_prova = encode(sha256(convert_to(prova, 'UTF8')), 'hex')
  ) then
    raise exception 'tentativa sem a prova do site' using errcode = '42501';
  end if;

  -- 3. Contar e registrar e um passo so: quem chega com o mesmo e-mail ou endereco espera. Sempre na
  -- mesma ordem, para dois pedidos cruzados nao esperarem um pelo outro. Sem e-mail, a trava dele e
  -- o par sao nulos: `least` e `greatest` ignoram o nulo, e nenhuma linha e igual a ele.
  trava_do_email := hashtextextended(email_resumido, 0);
  trava_do_endereco := hashtextextended(endereco_resumido, 0);
  par := encode(sha256(convert_to(email_resumido || '.' || endereco_resumido, 'UTF8')), 'hex');
  perform pg_advisory_xact_lock(least(trava_do_email, trava_do_endereco));
  perform pg_advisory_xact_lock(greatest(trava_do_email, trava_do_endereco));
  agora := clock_timestamp();

  -- So uma chamada limpa por vez; as outras seguem, sem esperar. Num passo so, sem comparar a tabela
  -- com ela mesma.
  if pg_try_advisory_xact_lock(hashtextextended('limpeza da contagem', 0)) then
    delete from public.controle_de_origem where momento < agora - interval '24 hours';
  end if;

  select count(*) filter (where linha.resumo_do_endereco = email_resumido),
         count(*) filter (where linha.resumo_do_endereco = endereco_resumido),
         count(*) filter (where linha.resumo_do_endereco = par)
    into do_email, do_endereco, do_par
    from public.controle_de_origem as linha
   where linha.resumo_do_endereco in (email_resumido, endereco_resumido, par)
     and linha.momento > agora - case tipo
           when 'entrar' then interval '15 minutes'
           else interval '1 hour'
         end;

  if tipo = 'entrar' and (do_par >= 5 or do_endereco >= 20 or do_email >= 30) then
    return false;
  end if;
  if tipo = 'recuperar' and (do_email >= 3 or do_endereco >= 10) then
    return false;
  end if;
  if tipo = 'trocar' and do_endereco >= 10 then
    return false;
  end if;

  insert into public.controle_de_origem (resumo_do_endereco, momento)
  select resumo, agora from unnest(array[email_resumido, endereco_resumido, par]) as resumo
   where resumo is not null;

  select count(*) into total from public.controle_de_origem;
  if total > teto then
    -- `array(...)` faz a lista das mais antigas uma vez so, seja qual for o plano do banco.
    delete from public.controle_de_origem
     where id = any (array(
       select antiga.id from public.controle_de_origem as antiga
        order by antiga.momento
        limit total - teto
          for update skip locked
     ));
  end if;

  return true;
end;
$$;
