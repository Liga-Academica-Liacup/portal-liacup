/*
 * @vitest-environment node
 *
 * As migrações de acesso batem com as tabelas e com a lista nominal do verificador (change
 * papeis-da-diretoria-no-banco-2, D1, D5 e D6).
 *
 * Só lê arquivos: o que o banco de fato recusa é provado por tests/politicas/.
 */
import { createHash } from 'node:crypto'
import { readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import {
  COLECOES,
  COLUNAS_DAS_INSCRICOES,
  COLUNAS_DAS_INSCRICOES_NO_SITE,
  COLUNAS_DA_DIRETORIA,
  COLUNAS_DO_EDITAL,
  COLUNAS_DO_EDITAL_NO_SITE,
  COLUNAS_DO_PUBLICO,
  LISTA_NOMINAL,
} from '../../scripts/verificar-rls/lista-nominal.mjs'
import { colunasQueSaem, concessoesPorColuna } from './concessoes-por-coluna'

const PASTA = new URL('../../supabase/migrations/', import.meta.url)
const ler = (nome) =>
  readFileSync(new URL(nome, PASTA), 'utf8').replace(/\r/g, '').replace(/--.*$/gm, '')
const TODAS = readdirSync(PASTA)
  .filter((nome) => nome.endsWith('.sql'))
  .sort()
  .map(ler)
  .join('\n')

/*
 * As colunas de cada tabela, pelo `create table` e pelo `alter table … add column`, na ordem das migrações, menos as que
 * um `drop column` apagou (change publicar-eventos, D6).
 */
function colunasDasTabelas(sql) {
  const tabelas = {}
  for (const [, tabela, corpo] of sql.matchAll(/create table public\.(\w+) \(\n([\s\S]*?)\n\);/g)) {
    tabelas[tabela] = [...corpo.matchAll(/^ {2}([a-z_]+)\s/gm)].map(([, coluna]) => coluna)
  }
  for (const [, tabela, resto] of sql.matchAll(/alter table public\.(\w+)([^;]*);/g)) {
    for (const [, coluna] of resto.matchAll(/add column (?:if not exists )?(\w+)/g)) {
      tabelas[tabela].push(coluna)
    }
    const saem = colunasQueSaem(resto)
    tabelas[tabela] = tabelas[tabela].filter((coluna) => !saem.includes(coluna))
  }
  return tabelas
}
const TABELAS = colunasDasTabelas(TODAS)

describe('as concessões por coluna, da 0016 em diante', () => {
  // A 0016 tira tudo (`revoke all`) e concede coluna a coluna; as seguintes acrescentam
  // (0017: noticias.categoria e noticias.fonte). Nenhuma migração antes da 0016 concede
  // por coluna.
  const doPublico = concessoesPorColuna(TODAS, 'anon')

  it('são 16 tabelas, e as 11 coleções são as que têm autor_id', () => {
    expect(Object.keys(TABELAS)).toHaveLength(16)
    const comAutor = Object.keys(TABELAS).filter((t) => TABELAS[t].includes('autor_id'))
    expect(comAutor).toHaveLength(11)
    expect(comAutor.sort()).toEqual([...COLECOES].sort())
  })
  for (const tabela of COLECOES) {
    it(`${tabela}: o público lê todas as colunas menos autor_id, na migração e na lista`, () => {
      const esperadas = TABELAS[tabela].filter((coluna) => coluna !== 'autor_id').sort()
      expect(doPublico[tabela].select.inteira).toBe(false)
      expect([...doPublico[tabela].select.colunas].sort()).toEqual(esperadas)
      expect([...COLUNAS_DO_PUBLICO[tabela]].sort()).toEqual(esperadas)
    })
  }
})

describe('as colunas que a diretoria grava, da 0018 em diante', () => {
  // A 0018 tira o INSERT e o UPDATE da tabela e concede coluna a coluna; as seguintes acrescentam
  // e retiram. As quatro colunas do banco não são concedidas em tabela nenhuma.
  const DO_BANCO = ['id', 'criado_em', 'alterado_em', 'autor_id']
  const desdeA0018 = readdirSync(PASTA)
    .filter((nome) => nome.endsWith('.sql') && nome >= '0018')
    .sort()
    .map(ler)
    .join('\n')
  const gravadas = concessoesPorColuna(TODAS, 'authenticated')
  const daTabelaInteira = Object.entries(gravadas).flatMap(([tabela, { insert, update }]) =>
    [insert.inteira && `${tabela}: insert`, update.inteira && `${tabela}: update`].filter(Boolean)
  )

  it('a 0018 tira o INSERT e o UPDATE das 12 tabelas, e nada os devolve inteiros', () => {
    const retirada = /revoke insert, update on([^;]+)from authenticated;/.exec(desdeA0018)?.[1]
    const tabelas = [...(retirada ?? '').matchAll(/public\.(\w+)/g)].map(([, tabela]) => tabela)
    expect(tabelas.sort()).toEqual([...COLECOES, 'mensagens'].sort())
    expect(daTabelaInteira).toEqual([])
    expect(Object.keys(gravadas).sort()).toEqual(
      [...COLECOES, 'mensagens', 'edital', 'inscricoes'].sort()
    )
  })
  for (const tabela of COLECOES) {
    it(`${tabela}: a diretoria grava todas as colunas menos as quatro do banco`, () => {
      const esperadas = TABELAS[tabela].filter((coluna) => !DO_BANCO.includes(coluna)).sort()
      expect(TABELAS[tabela]).toHaveLength(esperadas.length + DO_BANCO.length)
      expect(gravadas[tabela].insert.colunas.sort()).toEqual(esperadas)
      expect(gravadas[tabela].update.colunas.sort()).toEqual(esperadas)
      expect([...COLUNAS_DA_DIRETORIA[tabela]].sort()).toEqual(esperadas)
    })
  }
  it('mensagens: só a situação, e nada na criação', () => {
    expect(gravadas.mensagens.insert.colunas).toEqual([])
    expect(gravadas.mensagens.update.colunas).toEqual(['situacao'])
  })
  it('edital: os seis campos dos dois lugares, só ao alterar', () => {
    expect(gravadas.edital.insert).toEqual({ inteira: false, colunas: [] })
    expect(gravadas.edital.update.colunas).toEqual(COLUNAS_DO_EDITAL)
    const doBanco = ['id', 'alterado_em']
    expect(TABELAS.edital.filter((coluna) => !doBanco.includes(coluna))).toEqual(COLUNAS_DO_EDITAL)
  })
  it('inscrições: os catorze campos dos dois lugares, só ao alterar', () => {
    expect(gravadas.inscricoes.insert).toEqual({ inteira: false, colunas: [] })
    expect(gravadas.inscricoes.update.colunas).toEqual(COLUNAS_DAS_INSCRICOES)
    const doBanco = ['id', 'alterado_em']
    expect(TABELAS.inscricoes.filter((coluna) => !doBanco.includes(coluna))).toEqual(
      COLUNAS_DAS_INSCRICOES
    )
  })
  it('a autoria das 11 coleções é a conta que cria', () => {
    const comPadrao = [
      ...desdeA0018.matchAll(
        /alter table public\.(\w+) alter column autor_id set default auth\.uid\(\);/g
      ),
    ].map(([, tabela]) => tabela)
    expect(comPadrao.sort()).toEqual([...COLECOES].sort())
  })
})

describe('a soma das concessões desconta o que foi retirado, como o Postgres', () => {
  const de = (...comandos) => concessoesPorColuna(comandos.join('\n'), 'authenticated').x.update
  const GRANT = 'grant insert (a), update (a, b) on public.x to authenticated;'

  it.each([
    ['soma duas concessões', [GRANT, 'grant update (c) on public.x to authenticated;'], 'a b c'],
    ['desconta a coluna', [GRANT, 'revoke update (b) on public.x from authenticated;'], 'a'],
    ['com outra operação junto', [GRANT, 'revoke\n  insert (a),\n  update (a)\n  on public.x from authenticated;'], 'b'], // prettier-ignore
    ['da tabela tira das colunas', [GRANT, 'revoke update on public.x from authenticated;'], ''],
    ['de todas as tabelas', [GRANT, 'revoke all on all tables in schema public from anon, authenticated;'], ''], // prettier-ignore
    ['de outra operação, não', [GRANT, 'revoke insert (a) on public.x from authenticated;'], 'a b'],
    ['de outro papel, não', [GRANT, 'revoke update (b) on public.x from anon;'], 'a b'],
    [
      'antes da concessão, não',
      ['revoke update (b) on public.x from authenticated;', GRANT],
      'a b',
    ],
    ['a coluna que saiu', [GRANT, 'alter table public.x drop column b;'], 'a'],
    ['a que saiu dentro de um `do`', [GRANT, 'do $$ begin\n  alter table public.x\n    drop column a,\n    drop column if exists b;\nend $$;'], ''], // prettier-ignore
    ['a que saiu e voltou nasce sem concessão', [GRANT, 'alter table public.x drop column b;', 'alter table public.x add column b text;'], 'a'], // prettier-ignore
    ['a que saiu de outra tabela, não', [GRANT, 'alter table public.y drop column b;'], 'a b'],
    ['outra mudança na tabela, não', [GRANT, 'alter table public.x alter column b drop default;'], 'a b'], // prettier-ignore
  ])('%s', (_nome, comandos, colunas) => {
    expect(de(...comandos)).toEqual({ inteira: false, colunas: colunas.split(' ').filter(Boolean) })
  })
  it('a da tabela inteira não vira lista de colunas', () => {
    expect(de('grant update on public.x to authenticated;')).toEqual({ inteira: true, colunas: [] })
  })
})

describe('as colunas de cada tabela', () => {
  const CRIADA = 'create table public.x (\n  a text,\n  b text\n);'
  it('a que entra, a que sai e a que sai e volta', () => {
    expect(colunasDasTabelas(`${CRIADA}\nalter table public.x add column c text;`).x).toEqual([
      'a',
      'b',
      'c',
    ])
    const saiu = `${CRIADA}\nalter table public.x drop column a;`
    expect(colunasDasTabelas(saiu).x).toEqual(['b'])
    expect(colunasDasTabelas(`${saiu}\nalter table public.x add column a text;`).x).toEqual([
      'b',
      'a',
    ])
  })
})

describe('a 0015, os endereços', () => {
  it('toda coluna de endereço que existe só aceita https, e são 9', () => {
    const deEndereco = COLECOES.flatMap((tabela) =>
      TABELAS[tabela]
        .filter((coluna) => /(^|_)(url|link)(_|$)/.test(coluna))
        .map((coluna) => `${tabela}.${coluna}`)
    )
    /* A restrição sai com a coluna (0025). */
    const restritas = [
      ...TODAS.matchAll(/alter table public\.(\w+)\s+(add constraint [^;]*);/g),
    ].flatMap(([, tabela, regras]) =>
      [...regras.matchAll(/check \((\w+) ~ '\^https:\/\/'\)/g)]
        .filter(([, coluna]) => TABELAS[tabela].includes(coluna))
        .map(([, coluna]) => `${tabela}.${coluna}`)
    )
    expect(restritas).toHaveLength(9)
    expect(restritas.sort()).toEqual(deEndereco.sort())
  })
})

describe('a 0014, o papel', () => {
  const papel = ler('0014_papel_da_diretoria.sql')

  it('a função roda com o poder do dono, com search_path fixo, e lê só app_metadata', () => {
    expect(papel).toMatch(/security definer\s+set search_path = ''/)
    expect(papel).toContain('raw_app_meta_data')
    expect(papel).not.toContain('raw_user_meta_data')
    expect(papel).toContain("in ('administrador', 'editor')")
  })
  it('só authenticated a executa', () => {
    expect(papel).toContain('revoke all on function privado.abre_o_banco() from public, anon;')
    const concessoes = [...papel.matchAll(/^grant .* to (\w+);$/gm)].map(([, quem]) => quem)
    expect(concessoes).toEqual(['authenticated', 'authenticated'])
  })
})

describe('a 0018, a conta banida ou apagada', () => {
  const conta = ler('0018_conta_autoria_e_tamanhos.sql')

  it('a função continua com o poder do dono, o search_path fixo e o papel de app_metadata', () => {
    expect(conta).toMatch(/security definer\s+set search_path = ''/)
    expect(conta).toContain("raw_app_meta_data ->> 'papel') in ('administrador', 'editor')")
    expect(conta).not.toContain('raw_user_meta_data')
  })
  it('exige a conta sem marca de apagada e sem banimento em vigor', () => {
    expect(conta).toContain('and conta.deleted_at is null')
    expect(conta).toContain('and (conta.banned_until is null or conta.banned_until <= now())')
  })
})

describe('a 0019, a contagem de tentativas', () => {
  const contagem = ler('0019_contagem_de_tentativas.sql')

  it('roda com o poder do dono, com search_path fixo, e só o anônimo a executa', () => {
    expect(contagem).toMatch(/security definer\s+set search_path = ''/)
    expect(contagem).toMatch(
      /revoke all on function public\.contar_tentativa\(text, text, text\)\s+from public, anon, authenticated, service_role;/
    )
    const concessoes = [...contagem.matchAll(/^grant .* to ([^;]+);$/gm)].map(([, quem]) => quem)
    expect(concessoes).toEqual(['anon'])
  })
  it('não cria tabela nem política', () => {
    expect(contagem).not.toMatch(/create (table|policy)/)
  })
})

describe('a 0020, a prova da contagem', () => {
  const prova = ler('0020_prova_da_contagem.sql')

  it('a função antiga sai antes de a nova entrar, e só o anônimo executa a nova', () => {
    const saida = prova.indexOf('drop function public.contar_tentativa(text, text, text);')
    expect(saida).toBeGreaterThan(-1)
    expect(prova.indexOf('create function public.contar_tentativa(')).toBeGreaterThan(saida)
    expect(prova).toMatch(/security definer\s+set search_path = ''/)
    expect(prova).toMatch(
      /revoke all on function public\.contar_tentativa\(text, text, text, text\)\s+from public, anon, authenticated, service_role;/
    )
    const deFuncao = [...prova.matchAll(/^grant (.*) on function .* to ([^;]+);$/gm)]
    expect(deFuncao.map(([, oQue, quem]) => [oQue, quem])).toEqual([['execute', 'anon']])
  })
  it('a tabela nasce com o controle por linha, sem política, e só a chave de serviço a alcança', () => {
    expect(prova).toContain('alter table public.prova_da_contagem enable row level security;')
    expect(prova).not.toMatch(/create policy/)
    expect(prova).toContain(
      'revoke all on table public.prova_da_contagem from public, anon, authenticated, service_role;'
    )
    const deTabela = [...prova.matchAll(/^grant (.*) on table (\S+) to ([^;]+);$/gm)]
    expect(deTabela.map(([, ...resto]) => resto)).toEqual([
      ['select, insert, delete', 'public.prova_da_contagem', 'service_role'],
    ])
  })
  it.each(['0020_prova_da_contagem.sql', '0021_limpeza_da_contagem.sql'])(
    '%s, a ordem na função: a forma, a prova, e só então travar, resumir, apagar e gravar',
    (nome) => {
      const corpo = /as \$\$([\s\S]*?)\$\$;/.exec(ler(nome))?.[1] ?? ''
      const passos = [
        "raise exception 'tentativa fora da forma'",
        'from public.prova_da_contagem',
        "raise exception 'tentativa sem a prova do site'",
        'hashtextextended(',
        'pg_advisory_xact_lock(',
        'delete from public.controle_de_origem',
        'insert into public.controle_de_origem',
      ].map((trecho) => corpo.indexOf(trecho))
      expect(passos).not.toContain(-1)
      expect(passos).toEqual([...passos].sort((a, b) => a - b))
    }
  )
})

describe('a 0021, a limpeza da contagem', () => {
  const limpeza = ler('0021_limpeza_da_contagem.sql')

  it('só troca o corpo: a mesma assinatura da 0020, o poder do dono e o search_path fixo', () => {
    const assinatura = /function (public\.contar_tentativa\([^)]*\))/
    const da0020 = ler('0020_prova_da_contagem.sql').split('create function ')[1]?.split('\n')[0]
    expect(assinatura.exec(limpeza)?.[1]).toBe(da0020)
    expect(limpeza).toMatch(/security definer\s+set search_path = ''/)
    expect(limpeza.match(/^(create|alter|drop|grant|revoke)\b.*/gm)).toHaveLength(1)
  })
  it('nenhuma limpeza relê a tabela para cada linha', () => {
    expect(limpeza).not.toMatch(/\bin \(\s*select antiga/)
  })
})

describe('a 0022, a sessão encerrada', () => {
  const sessao = ler('0022_sessao_encerrada.sql')
  const da0018 = ler('0018_conta_autoria_e_tamanhos.sql')

  it('só troca o corpo: o cabeçalho da função é o da 0018, e nada mais muda no banco', () => {
    const cabecalho = /function privado\.abre_o_banco\(\)\nreturns[\s\S]*?as \$\$/
    expect(cabecalho.exec(da0018)?.[0]).toMatch(/security definer\s+set search_path = ''/)
    expect(cabecalho.exec(sessao)?.[0]).toBe(cabecalho.exec(da0018)?.[0])
    expect(sessao.match(/^(create|alter|drop|grant|revoke|comment)\b.*/gm)).toEqual([
      'create or replace function privado.abre_o_banco()',
      'comment on function privado.abre_o_banco() is',
    ])
  })
  /* O resto do corpo, igual ao da 0018, é o papel, a conta apagada e o banimento, com o teste dela. */
  it('o corpo é o da 0018 mais a sessão, que é a do token e é daquela conta', () => {
    const corpo = (sql) => (/as \$\$([\s\S]*?)\$\$;/.exec(sql)?.[1] ?? '').replace(/\s+/g, ' ')
    const daSessao =
      ' and exists ( select 1 from auth.sessions as sessao' +
      " where sessao.id = (auth.jwt() ->> 'session_id')::uuid and sessao.user_id = conta.id )"
    expect(corpo(sessao)).toContain(daSessao)
    expect(corpo(sessao).replace(daSessao, '')).toBe(corpo(da0018))
  })
})

/*
 * O que o banco de fato recusa está em tests/politicas/foto-das-noticias.test.ts, e o texto de cada
 * regra, em lista-nominal.mjs. Aqui, o que nenhum dos dois diria: a migração só usa, no armazenamento,
 * o que quem não é dono dele pode fazer na hospedagem.
 */
describe('a 0023, a foto das notícias', () => {
  const foto = ler('0023_foto_das_noticias.sql')

  it('no armazenamento, só `insert` no balde e quatro `create policy`', () => {
    const comandos = foto
      .split(/;\s*$/m)
      .map((comando) => comando.trim().replace(/\s+/g, ' '))
      .filter((comando) => /\bstorage\./.test(comando))
    expect(comandos.map((c) => /^create policy "[^"]+" on storage\.objects /.test(c))).toEqual([
      false,
      true,
      true,
      true,
      true,
    ])
    expect(comandos[0]).toMatch(/^insert into storage\.buckets .* on conflict \(id\) do nothing$/)
  })
  it('a leitura diz sempre os dois nomes de operação, e nenhuma regra é de alterar', () => {
    const leituras = foto.split('create policy ').filter((regra) => /for select/.test(regra))
    expect(leituras).toHaveLength(2)
    for (const regra of leituras) {
      expect(regra).toMatch(/'object\.get_authenticated', 'object\.get_authenticated_info'/)
    }
    expect(foto).not.toMatch(/for (?:update|all)\b|object\.sign/)
  })
})

/* O que o banco recusa está em tests/politicas/edital.test.ts. */
describe('a 0026, o edital', () => {
  const edital = ler('0026_edital_em_pdf.sql')
  const comandos = edital
    .split(/;\s*$/m)
    .map((comando) => comando.trim().replace(/\s+/g, ' '))
    .filter(Boolean)

  it('a tabela nasce com o controle por linha, e o público só lê o lugar do site', () => {
    const [criar, ligar] = comandos
    expect(criar).toMatch(/^create table public\.edital /)
    expect(ligar).toBe('alter table public.edital enable row level security')
    const doPublico = concessoesPorColuna(TODAS, 'anon').edital
    expect(doPublico.select).toEqual({ inteira: false, colunas: COLUNAS_DO_EDITAL_NO_SITE })
    expect([doPublico.insert.colunas, doPublico.update.colunas]).toEqual([[], []])
  })
  /* Pela API ninguém cria linha, então esta restrição não se prova por ela: só aqui e no relatório. */
  it('a linha é uma só, e a migração a cria vazia', () => {
    expect(edital).toContain('add constraint edital_uma_linha_so check (id = 1)')
    expect(comandos).toContain('insert into public.edital (id) values (1)')
  })
  it('ninguém cria nem apaga linha: as políticas são de ler e de alterar', () => {
    const politicas = comandos.filter((c) => /^create policy "[^"]+" on public\.edital /.test(c))
    expect(politicas.map((c) => / for (\w+) to (\w+) /.exec(c)?.slice(1).join(' '))).toEqual([
      'select anon',
      'select authenticated',
      'update authenticated',
    ])
    expect(edital).not.toMatch(/^grant[^;]*\b(?:insert|delete|all)\b/m)
  })
  it('no armazenamento, só `insert` no balde e quatro `create policy`', () => {
    const doArmazenamento = comandos.filter((comando) => /\bstorage\./.test(comando))
    const ehRegra = (c) => /^create policy "[^"]+" on storage\.objects /.test(c)
    expect(doArmazenamento.map(ehRegra)).toEqual([false, true, true, true, true])
    expect(doArmazenamento[0]).toMatch(
      /^insert into storage\.buckets .* on conflict \(id\) do nothing$/
    )
  })
  it('a leitura diz sempre os dois nomes de operação, e nenhuma regra é de alterar', () => {
    const regras = comandos.filter((c) => /^create policy "[^"]+" on storage\.objects /.test(c))
    const leituras = regras.filter((regra) => / for select /.test(regra))
    expect(leituras).toHaveLength(2)
    for (const regra of leituras) {
      expect(regra).toMatch(/'object\.get_authenticated', 'object\.get_authenticated_info'/)
    }
    for (const regra of regras) expect(regra).not.toMatch(/ for (?:update|all) |object\.sign/)
  })
})

/* O que o banco recusa está em tests/politicas/inscricoes.test.ts. */
describe('a 0027, as inscrições', () => {
  const inscricoes = ler('0027_inscricoes.sql')
  const comandos = inscricoes
    .split(/;\s*$/m)
    .map((comando) => comando.trim().replace(/\s+/g, ' '))
    .filter(Boolean)

  it('a tabela nasce com o controle por linha, e o público só lê o lugar do site', () => {
    const [criar, ligar] = comandos
    expect(criar).toMatch(/^create table public\.inscricoes /)
    expect(ligar).toBe('alter table public.inscricoes enable row level security')
    const doPublico = concessoesPorColuna(TODAS, 'anon').inscricoes
    expect(doPublico.select).toEqual({ inteira: false, colunas: COLUNAS_DAS_INSCRICOES_NO_SITE })
    expect([doPublico.insert.colunas, doPublico.update.colunas]).toEqual([[], []])
  })
  it('a linha é uma só, a migração a cria vazia, e só a versão tem padrão além dela', () => {
    expect(inscricoes).toContain('add constraint inscricoes_uma_linha_so check (id = 1)')
    expect(comandos).toContain('insert into public.inscricoes (id) values (1)')
    expect(comandos[0].match(/\w+ \w+( primary key| not null)? default/g)).toHaveLength(2)
  })
  it('ninguém cria nem apaga linha, e nenhuma coluna diz se está aberta', () => {
    const politicas = comandos.filter((c) => /^create policy /.test(c))
    expect(politicas.map((c) => / for (\w+) to (\w+) /.exec(c)?.slice(1).join(' '))).toEqual([
      'select anon',
      'select authenticated',
      'update authenticated',
    ])
    expect(inscricoes).not.toMatch(/^grant[^;]*\b(?:insert|delete|all)\b/m)
    expect(TABELAS.inscricoes.join(' ')).not.toMatch(/abert|estado/)
  })
})

/* A recusa com um valor plantado foi provada no banco local, no relatório da change publicar-eventos. */
describe('a 0025, o endereço de imagem antigo', () => {
  const retirada = ler('0025_sem_imagem_url_nas_noticias.sql')

  it('num comando só: trava a tabela, conta, se recusa com a contagem e só então apaga', () => {
    expect(retirada.trim()).toMatch(/^do \$retirada\$[\s\S]*\$retirada\$;$/)
    const passos = [
      'lock table public.noticias in access exclusive mode;',
      'select count(*) into com_valor from public.noticias where imagem_url is not null;',
      'if com_valor > 0 then',
      'raise exception',
      'alter table public.noticias drop column imagem_url;',
    ].map((trecho) => retirada.indexOf(trecho))
    expect(passos).not.toContain(-1)
    expect(passos).toEqual([...passos].sort((a, b) => a - b))
  })
  it('a mensagem só leva a contagem, e nada mais muda no banco', () => {
    expect(/raise exception '[^']*',([^;]*);/.exec(retirada)?.[1]?.trim()).toBe('com_valor')
    expect(retirada.match(/\b(alter|drop|create|grant|revoke|update|delete|insert)\b/g)).toEqual([
      'alter',
      'drop',
    ])
  })
})

describe('o corpo das funções', () => {
  // Sem tirar os comentários: os de dentro do corpo também vão para o banco.
  const inteiras = readdirSync(PASTA)
    .filter((nome) => nome.endsWith('.sql'))
    .sort()
    .map((nome) => readFileSync(new URL(nome, PASTA), 'utf8').replaceAll('\r\n', '\n'))
    .join('\n')
  /*
   * A última definição vale: é ela que fica no banco. O nome é o que o catálogo escreve, sem o
   * `default` do parâmetro. A função apagada sai: `drop function` só com os tipos (0020).
   */
  const semPadrao = (nome) => nome.replace(/ default [^,)]+/g, '')
  const soOsTipos = (nome) => nome.replace(/\w+ (\w+)(?=[,)])/g, '$1')
  const apagadas = [...inteiras.matchAll(/^drop function ([\w.]+\([^)]*\));$/gm)].map(([, n]) => n)
  const corpos = Object.fromEntries(
    [
      ...inteiras.matchAll(
        /^create (?:or replace )?function ([\w.]+\([^)]*\))\n[\s\S]*?^as \$\$([\s\S]*?)\$\$;/gm
      ),
    ]
      .map(([, nome, corpo]) => [semPadrao(nome), createHash('md5').update(corpo).digest('hex')])
      .filter(([nome]) => !apagadas.includes(soOsTipos(nome)))
  )
  // A do graphql_public é da plataforma e não vem de migração: o corpo dela foi medido no
  // banco local e no projeto de teste (M2 da papeis-da-diretoria-no-banco-3), e é conferido
  // em verificar-rls-esquemas.test.mjs.
  const daLista = Object.fromEntries(
    LISTA_NOMINAL.filter(
      ({ tipo, objeto }) => tipo === 'funcao' && !objeto.startsWith('graphql_public.')
    ).map(({ objeto, detalhe }) => [objeto, /, corpo md5 ([0-9a-f]{32})$/.exec(detalhe)?.[1]])
  )

  it('são 4 funções, com a antiga apagada, e o resumo de cada uma na lista é o da migração', () => {
    expect(apagadas).toEqual(['public.contar_tentativa(text, text, text)'])
    expect(Object.keys(corpos)).toHaveLength(4)
    expect(daLista).toEqual(corpos)
  })
})
