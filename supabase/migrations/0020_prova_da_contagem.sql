-- ============================================================================
-- recuperar-a-senha · 0020 — A contagem de tentativas so atende o site (D2; Q1 (a) e Q4 (a))
-- ============================================================================
-- O QUE HAVIA DE ERRADO: a contagem da 0019 atendia qualquer um com a chave publica. Umas 10.000
-- chamadas com resumos inventados enchiam o teto e apagavam as tentativas de verdade.
--
-- A PROVA: o site manda, em cada chamada, um valor derivado do sal dele. O banco guarda so o sha256
-- desse valor, com o nome do ambiente. Quem registra e scripts/registrar-prova-da-contagem.mjs.
-- SEM PROVA REGISTRADA, NINGUEM ENTRA NO PAINEL.
--
-- A FUNCAO ANTIGA SAI: com um parametro a mais, as duas conviveriam, e a antiga ficaria aberta.
--
-- OS LIMITES:
--   entrar     em 15 minutos: 5 do mesmo e-mail e endereco juntos, 20 do endereco, 30 do e-mail;
--   recuperar  em 1 hora: 3 do e-mail, 10 do endereco;
--   trocar     em 1 hora: 10 do endereco. Quem troca a senha chega por um link, sem e-mail: por isso
--              o e-mail e o ultimo parametro, com `default null`, obrigatorio nos outros dois e
--              recusado neste.
-- Tentativa recusada nao e registrada: quem insiste nao adia a propria liberacao.
--
-- O TETO, 30.000 linhas, continua, para o tamanho da tabela. Agora so o site chega a ele.
--
-- A FUNCAO CONTINUA ABERTA AO PUBLICO, COM O PODER DO DONO, POR DECISAO: o motivo esta em
-- scripts/verificar-rls/lista-nominal.mjs.
-- ============================================================================

create table public.prova_da_contagem (
  rotulo          text primary key check (rotulo ~ '^[a-z][a-z0-9-]{2,29}$'),
  -- So 64 letras e numeros de um sha256: a prova em claro tem outra forma, e e recusada.
  resumo_da_prova text not null check (resumo_da_prova ~ '^[0-9a-f]{64}$'),
  registrada_em   timestamptz not null default now()
);

comment on table public.prova_da_contagem is
  'Sem dado pessoal. O sha256 da prova de cada ambiente do site que pode contar tentativas. Nunca a prova nem o sal.';

-- Ligada e sem politica nenhuma: recusa tudo ao publico e a diretoria. A funcao le como dona.
alter table public.prova_da_contagem enable row level security;

-- A plataforma concede tabela nova aos papeis da API. O script so le, registra e apaga.
revoke all on table public.prova_da_contagem from public, anon, authenticated, service_role;
grant select, insert, delete on table public.prova_da_contagem to service_role;

drop function public.contar_tentativa(text, text, text);

create function public.contar_tentativa(prova text, tipo text, endereco_resumido text, email_resumido text default null)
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
  if tipo = 'trocar' and do_endereco >= 10 then
    return false;
  end if;

  insert into public.controle_de_origem (resumo_do_endereco, momento)
  select resumo, agora from unnest(array[email_resumido, endereco_resumido, par]) as resumo
   where resumo is not null;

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

comment on function public.contar_tentativa(text, text, text, text) is
  'Conta uma tentativa de entrar, de recuperar ou de trocar a senha, so por resumos com sal e so com a prova do site, e diz se ela pode seguir. Apaga o que passou de 24 horas.';

-- A plataforma concede funcao nova a todos os papeis da API. So a chave publica do site a usa.
revoke all on function public.contar_tentativa(text, text, text, text)
  from public, anon, authenticated, service_role;
grant execute on function public.contar_tentativa(text, text, text, text) to anon;
