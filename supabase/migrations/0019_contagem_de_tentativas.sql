-- ============================================================================
-- entrar-no-painel · 0019 — A contagem de tentativas de entrar e de recuperar a senha (D5)
-- ============================================================================
-- Uma funcao, um indice e nenhuma tabela: as tentativas vao para `controle_de_origem` (0008),
-- que continua sem politica nenhuma (0011).
--
-- O QUE ELA RECEBE: o tipo e dois resumos, do e-mail e do endereco, feitos pelo servidor do site
-- com o sal secreto. O sal nao esta no banco. O QUE ELA RESPONDE: pode ou nao pode.
--
-- OS LIMITES FICAM AQUI, e nao no pedido:
--   entrar     em 15 minutos: 5 do mesmo e-mail e endereco juntos, 20 do endereco, 30 do e-mail;
--   recuperar  em 1 hora: 3 do e-mail, 10 do endereco.
-- Tentativa recusada nao e registrada: quem insiste nao adia a propria liberacao.
--
-- ABERTA AO PUBLICO, COM O PODER DO DONO, POR DECISAO (Q4 (a)): a tabela nao tem politica, e o
-- site chama com a chave publica. Sem o sal ninguem calcula o resumo de outra pessoa, entao quem a
-- chama direto nao tranca ninguem. O motivo esta em scripts/verificar-rls/lista-nominal.mjs.
--
-- O TETO, 30.000 linhas, segura quem chama direto com resumos inventados. Sao cerca de 10.000
-- tentativas em 24 horas, muito acima do uso da diretoria, em poucos megabytes. Cheia, saem as
-- mais antigas, e ninguem fica trancado; o que se perde e a forca do limite.
-- ============================================================================

-- A limpeza e o teto procuram pelo momento. O indice da 0008 comeca pelo resumo.
create index controle_de_origem_momento_idx on public.controle_de_origem (momento);

create function public.contar_tentativa(tipo text, email_resumido text, endereco_resumido text)
returns boolean
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  teto constant bigint := 30000;
  forma constant text := '^[A-Za-z0-9_-]{43}$';
  trava_do_email constant bigint := hashtextextended(email_resumido, 0);
  trava_do_endereco constant bigint := hashtextextended(endereco_resumido, 0);
  par constant text := encode(sha256(convert_to(email_resumido || '.' || endereco_resumido, 'UTF8')), 'hex');
  agora timestamptz;
  do_email bigint;
  do_endereco bigint;
  do_par bigint;
  total bigint;
begin
  -- So entra na tabela o que tem a forma de um resumo: nunca um e-mail, nem um texto enorme.
  if not coalesce(
    tipo in ('entrar', 'recuperar') and email_resumido ~ forma and endereco_resumido ~ forma,
    false
  ) then
    raise exception 'tentativa fora da forma' using errcode = '22023';
  end if;

  -- Contar e registrar e um passo so: quem chega com o mesmo e-mail ou endereco espera. Sempre na
  -- mesma ordem, para dois pedidos cruzados nao esperarem um pelo outro.
  perform pg_advisory_xact_lock(least(trava_do_email, trava_do_endereco));
  perform pg_advisory_xact_lock(greatest(trava_do_email, trava_do_endereco));
  agora := clock_timestamp();

  delete from public.controle_de_origem
   where id in (
     select antiga.id from public.controle_de_origem as antiga
      where antiga.momento < agora - interval '24 hours'
        for update skip locked
   );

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

  insert into public.controle_de_origem (resumo_do_endereco, momento)
  values (email_resumido, agora), (endereco_resumido, agora), (par, agora);

  select count(*) into total from public.controle_de_origem;
  if total > teto then
    delete from public.controle_de_origem
     where id in (
       select antiga.id from public.controle_de_origem as antiga
        order by antiga.momento
        limit total - teto
          for update skip locked
     );
  end if;

  return true;
end;
$$;

comment on function public.contar_tentativa(text, text, text) is
  'Conta uma tentativa de entrar ou de recuperar a senha, so por resumos com sal, e diz se ela pode seguir. Apaga o que passou de 24 horas.';

-- A plataforma concede funcao nova a todos os papeis da API. So a chave publica do site a usa.
revoke all on function public.contar_tentativa(text, text, text)
  from public, anon, authenticated, service_role;
grant execute on function public.contar_tentativa(text, text, text) to anon;
