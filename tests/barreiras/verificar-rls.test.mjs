/*
 * @vitest-environment node
 *
 * O scripts/verificar-rls.mjs: o mascaramento (change papeis-da-diretoria-no-banco, D3) e a
 * comparação com a lista nominal (change papeis-da-diretoria-no-banco-2, D7). O script não é
 * rodado: ele chama a CLI do Supabase. O catálogo e a resposta dela são simulados.
 *
 * Nenhum segredo falso está escrito inteiro aqui: cada um é montado na hora.
 */
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import {
  argumentosDaCli,
  arquivosDaCli,
  executar,
  mascarar,
  regrasQuebradas,
} from '../../scripts/verificar-rls/funcoes.mjs'
import {
  LISTA_NOMINAL,
  SEM_EXIGIR_PAPEL_POR_DECISAO,
} from '../../scripts/verificar-rls/lista-nominal.mjs'
import { IDENTIFICADOR_DE_PRODUCAO } from '../../scripts/projetos-do-banco/funcoes.mjs'

const junto = (...pedacos) => pedacos.join('')
const SEGREDOS = [
  ['chave secreta nova', junto('sb_se', 'cret_', 'Ab1_-'.repeat(6)), '<TOKEN-OCULTO>'],
  [
    'JWT',
    junto('ey', 'J', 'a'.repeat(20), '.', 'b'.repeat(20), '.', 'c'.repeat(20)),
    '<TOKEN-OCULTO>',
  ],
  ['token pessoal', junto('sb', 'p_', 'd'.repeat(40)), '<TOKEN-OCULTO>'],
  ['token com sublinhado', junto('sb', 'p_fc', '_', 'e1_'.repeat(12)), '<TOKEN-OCULTO>'],
  ['cadeia de conexão', junto('postgres', 'ql://', 'u:senha', '@db.invalid/x'), '<CONEXAO-OCULTA>'],
]

describe('o mascaramento do verificar-rls', () => {
  for (const [nome, segredo, marca] of SEGREDOS) {
    it(`esconde: ${nome}`, () => {
      expect(mascarar(`antes ${segredo} depois`)).toBe(`antes ${marca} depois`)
    })
  }
  it('deixa igual o texto sem segredo, e devolve vazio para o que não é texto', () => {
    expect([mascarar('verificadas: 13'), mascarar(undefined)]).toEqual(['verificadas: 13', ''])
  })
  it('o script usa esta função, e não uma cópia dele', () => {
    const script = readFileSync(new URL('../../scripts/verificar-rls.mjs', import.meta.url), 'utf8')
    expect(script).toMatch(
      /import \{[^}]*\bexecutar\b[^}]*\} from '\.\/verificar-rls\/funcoes\.mjs'/
    )
    expect(script).not.toMatch(/(?:const|function)\s+mascarar\b/)
    expect(script).not.toMatch(/shell:\s*true/)
  })
})

// Identificadores de mentira, com o formato de um projeto.
const PRODUCAO = 'p'.repeat(20)
const TESTE = 't'.repeat(20)
const env = (teste, producao) =>
  `SUPABASE_TESTE_URL=https://${teste}.supabase.co\n` +
  `NEXT_PUBLIC_SUPABASE_URL=https://${producao}.supabase.co\n`

const fato = (tipo, objeto, papel, detalhe) => ({ tipo, objeto, papel, detalhe })
const semO = (tipo, objeto, papel = '', trecho = '') =>
  LISTA_NOMINAL.filter(
    (f) =>
      !(f.tipo === tipo && f.objeto === objeto && f.papel === papel && f.detalhe.startsWith(trecho))
  )

/*
 * As linhas que a consulta devolve além dos fatos (-3, D4 e D6): cada esquema lido, o estado do
 * GraphQL e as duas tabelas do armazenamento. Os casos sem elas, em verificar-rls-esquemas.test.mjs.
 */
const ESTADO = [
  ...['public', 'graphql_public', 'privado'].map((nome) => fato('esquema', nome, '', 'lido')),
  fato('graphql', 'pg_graphql', '', 'desligado'),
  ...['storage.buckets', 'storage.objects'].map((nome) =>
    fato('armazenamento', nome, '', 'rls ativo')
  ),
]

// Roda a conferência com uma resposta simulada, e conta as chamadas à CLI.
function conferir({
  linhas = LISTA_NOMINAL,
  argumentos = [],
  textoDoEnv = env(TESTE, PRODUCAO),
  identificadorDeProducao = PRODUCAO,
  ...resposta
} = {}) {
  const ditas = []
  const pedidos = []
  const codigo = executar({
    argumentos,
    lerEnv: () => textoDoEnv,
    identificadorDeProducao,
    imprimir: (linha) => ditas.push(linha),
    consultar: (alvo) => {
      pedidos.push(alvo)
      return {
        falhou: false,
        texto: JSON.stringify([...linhas, ...ESTADO]),
        consultado: alvo.identificador ?? null,
        ...resposta,
      }
    },
  })
  return { codigo, saida: ditas.join('\n'), pedidos }
}

describe('a comparação com a lista nominal', () => {
  it('o banco igual à lista fica verde, com o projeto e as contagens', () => {
    const { codigo, saida } = conferir()
    expect(codigo).toBe(0)
    expect(saida).toContain(`VERIFICADO — TESTE — projeto ${TESTE}`)
    expect(saida).toMatch(
      /tabelas: 14 · visoes: 0 · funcoes: 5 · politicas: 47 · privilegios: \d{3}\b/
    )
    expect(saida).toContain(`lista nominal: ${LISTA_NOMINAL.length} · sobram: 0 · faltam: 0`)
  })
  it('a lista nominal não repete fato nenhum', () => {
    expect(new Set(LISTA_NOMINAL.map((f) => JSON.stringify(f))).size).toBe(LISTA_NOMINAL.length)
  })

  const A_MAIS = [
    ['uma visão', fato('visao', 'public.resumo', '', 'comum')],
    ['um TRUNCATE', fato('privilegio', 'public.faq', 'anon', 'TRUNCATE')],
    ['a leitura da autoria', fato('privilegio', 'public.faq.autor_id', 'anon', 'SELECT')],
    ['uma concessão a qualquer um', fato('privilegio', 'public.mensagens', 'PUBLIC', 'SELECT')],
    ['a concessão padrão', fato('privilegio', 'tabela nova de postgres', 'anon', 'SELECT')],
    ['uma função', fato('funcao', 'public.nova()', '', 'security invoker')],
  ]
  for (const [nome, sobra] of A_MAIS) {
    it(`falha e nomeia o que sobra: ${nome}`, () => {
      const { codigo, saida } = conferir({ linhas: [...LISTA_NOMINAL, sobra] })
      expect(codigo).toBe(1)
      const partes = [sobra.tipo, sobra.objeto, sobra.papel, sobra.detalhe].filter(Boolean)
      expect(saida).toContain(`SOBRA (achado)    ${partes.join(' · ')}`)
    })
  }

  it('uma política trocada mostra o esperado e o achado, um sob o outro', () => {
    const trocada = fato(
      'politica',
      'public.faq',
      'authenticated',
      'SELECT permissive using true check -'
    )
    const { codigo, saida } = conferir({
      linhas: [...semO('politica', 'public.faq', 'authenticated', 'SELECT'), trocada],
    })
    expect(codigo).toBe(1)
    const linhas = saida.split('\n')
    const esperado = linhas.findIndex((linha) => linha.includes('FALTA (esperado)'))
    const achado = linhas.findIndex((linha) => linha.includes('SOBRA (achado)'))
    expect(Math.abs(esperado - achado)).toBe(1)
    expect(linhas[esperado]).toContain('public.faq · authenticated · SELECT permissive')
    expect(linhas[esperado]).toContain('privado.abre_o_banco()')
    expect(linhas[achado]).toContain('using true')
  })
  it('falha e nomeia o que falta', () => {
    const { codigo, saida } = conferir({
      linhas: semO('privilegio', 'public.faq.resposta', 'anon', 'SELECT'),
    })
    expect(codigo).toBe(1)
    expect(saida).toContain('FALTA (esperado)  privilegio · public.faq.resposta · anon · SELECT')
  })
  it('a função com o corpo trocado é acusada, com o mesmo nome e as mesmas opções', () => {
    const daFuncao = (f) => f.tipo === 'funcao' && f.objeto === 'privado.abre_o_banco()'
    const outro = createHash('md5').update("select papel in ('administrador', 'x')").digest('hex')
    const linhas = LISTA_NOMINAL.map((f) =>
      daFuncao(f) ? { ...f, detalhe: f.detalhe.replace(/md5 [0-9a-f]{32}$/, `md5 ${outro}`) } : f
    )
    const { codigo, saida } = conferir({ linhas })
    expect(codigo).toBe(1)
    expect(saida).toContain(`FALTA (esperado)  funcao · ${LISTA_NOMINAL.find(daFuncao).objeto}`)
    expect(saida).toMatch(new RegExp(`SOBRA \\(achado\\) .*abre_o_banco.* md5 ${outro}`))
  })
  it('a quebra de linha na condição não é diferença', () => {
    const linhas = LISTA_NOMINAL.map((f) => ({ ...f, detalhe: f.detalhe.replaceAll(' ', '\n  ') }))
    expect(conferir({ linhas }).codigo).toBe(0)
  })
  it('a concessão padrão de outro papel da plataforma é dita, e não falha', () => {
    const aviso = fato('aviso', 'tabela nova de supabase_admin', 'anon', 'SELECT')
    const { codigo, saida } = conferir({ linhas: [...LISTA_NOMINAL, aviso] })
    expect(codigo).toBe(0)
    expect(saida).toContain('aviso · tabela nova de supabase_admin · anon · SELECT')
  })
})

describe('as regras que valem mesmo se o defeito entrar na lista', () => {
  it('função com o poder do dono sem search_path', () => {
    const linhas = LISTA_NOMINAL.map((f) =>
      f.objeto === 'privado.abre_o_banco()' && f.tipo === 'funcao'
        ? { ...f, detalhe: 'security definer' }
        : f
    )
    const { codigo, saida } = conferir({ linhas })
    expect(codigo).toBe(1)
    expect(saida).toContain('REGRA  privado.abre_o_banco(): roda com o poder do dono')
  })
  it('tabela sem controle de acesso', () => {
    const linhas = [
      ...semO('tabela', 'public.faq'),
      fato('tabela', 'public.faq', '', 'rls ausente'),
    ]
    expect(conferir({ linhas }).saida).toContain('REGRA  public.faq: sem controle de acesso')
  })
  it('tabela sem política, fora da exceção nomeada', () => {
    const { saida } = conferir({
      linhas: [...LISTA_NOMINAL, fato('tabela', 'public.nova', '', 'rls ativo')],
    })
    expect(saida).toContain('REGRA  public.nova: sem politica nenhuma')
    expect(saida).not.toContain('REGRA  public.controle_de_origem')
  })
  it('política sem concessão', () => {
    const linhas = LISTA_NOMINAL.filter(
      (f) => !(f.tipo === 'privilegio' && f.papel === 'anon' && f.objeto.startsWith('public.faq.'))
    )
    expect(conferir({ linhas }).saida).toContain(
      'REGRA  public.faq: politica sem concessao, para anon, em SELECT'
    )
  })
})

/*
 * A política aberta e a lista nominal entram no mesmo diff (achado A3 da auditoria): aqui
 * o fato está nos DOIS lados, então a comparação não acusa nada, e só a regra pode falhar.
 */
describe('a política da conta autenticada exige o papel, mesmo constando na lista', () => {
  const ABRE = '( SELECT privado.abre_o_banco() AS abre_o_banco)'
  const REGRA = 'REGRA  public.nova: politica que alcanca conta autenticada sem exigir'

  // Uma tabela nova, com a política e a concessão dela, no banco e na lista.
  function comNaLista(papel, detalhe) {
    const operacao = detalhe.split(' ')[0]
    const operacoes = operacao === 'ALL' ? ['SELECT', 'INSERT', 'UPDATE', 'DELETE'] : [operacao]
    const novos = [
      fato('tabela', 'public.nova', '', 'rls ativo'),
      fato('politica', 'public.nova', papel, detalhe),
      ...papel
        .split(',')
        .flatMap((um) => operacoes.map((op) => fato('privilegio', 'public.nova', um, op))),
    ]
    const tamanho = LISTA_NOMINAL.length
    LISTA_NOMINAL.push(...novos)
    try {
      const resultado = conferir({ linhas: [...LISTA_NOMINAL] })
      expect(resultado.saida).toContain('sobram: 0 · faltam: 0')
      return resultado
    } finally {
      LISTA_NOMINAL.length = tamanho
    }
  }

  const so = (condicao) => `SELECT permissive using ${condicao} check -`
  const ABERTAS = [
    ['using (true)', 'authenticated', so('true')],
    ['a função OR true', 'authenticated', so(`(${ABRE} OR true)`)],
    ['o OR dentro de um AND', 'authenticated', so(`((${ABRE} OR true) AND publicado)`)],
    ['o AND dentro de um OR', 'authenticated', so(`((${ABRE} AND publicado) OR true)`)],
    ['a função negada', 'authenticated', so(`(NOT ${ABRE})`)],
    ['a função só comparada', 'authenticated', so(`(${ABRE} IS NOT NULL)`)],
    ['a função num CASE', 'authenticated', so(`CASE WHEN ${ABRE} THEN true ELSE true END`)],
    ['o nome da função num texto', 'authenticated', so(`(titulo <> '${ABRE} AND ${ABRE}'::text)`)],
    ['um AND só dentro do texto', 'authenticated', so(`(x = ') AND ${ABRE} AND ('::text)`)],
    ['uma coluna com o nome da função', 'authenticated', so('"privado.abre_o_banco()"')],
    ['outra função, de nome parecido', 'authenticated', so('public.abre_o_banco()')],
    ['PUBLIC sozinho', 'public', so('true')],
    ['junto de outro papel', 'anon,authenticated', so('true')],
    ['só o check aberto', 'authenticated', `UPDATE permissive using ${ABRE} check true`],
    ['só o using aberto', 'authenticated', `UPDATE permissive using true check ${ABRE}`],
    ['o check do INSERT', 'authenticated', 'INSERT permissive using - check true'],
    ['ALL', 'authenticated', 'ALL permissive using true check -'],
    ['sem condição nenhuma', 'authenticated', so('-')],
  ]
  for (const [nome, papel, detalhe] of ABERTAS) {
    it(`falha: ${nome}`, () => {
      const { codigo, saida } = comNaLista(papel, detalhe)
      expect(codigo).toBe(1)
      expect(saida).toContain(REGRA)
      expect(saida).toContain('regras quebradas: 1')
    })
  }

  const FECHADAS = [
    ['a forma de hoje', 'authenticated', so(ABRE)],
    ['a função sem o select', 'authenticated', so('privado.abre_o_banco()')],
    ['junto de outra condição', 'authenticated', so(`(${ABRE} AND (a OR b))`)],
    ['num AND dentro de outro', 'authenticated', so(`(a AND (b AND ${ABRE}))`)],
    ['texto com parêntese e aspas', 'authenticated', so(`((x = 'd''(água'::text) AND ${ABRE})`)],
    ['using e check', 'authenticated', `ALL permissive using ${ABRE} check ${ABRE}`],
    ['só o anônimo', 'anon', so('true')],
  ]
  for (const [nome, papel, detalhe] of FECHADAS) {
    it(`passa: ${nome}`, () => {
      const { codigo, saida } = comNaLista(papel, detalhe)
      expect(saida).not.toContain('REGRA')
      expect(codigo).toBe(0)
    })
  }

  it('a exceção vale só para a política inteira que ela nomeia', () => {
    const aberta = fato('politica', 'public.nova', 'authenticated', so('true'))
    const concessao = fato('privilegio', 'public.nova', 'authenticated', 'SELECT')
    const outra = { ...aberta, detalhe: so('(1 = 1)') }
    const excecao = new Map([[`public.nova | authenticated | ${so('true')}`, 'motivo']])
    expect(regrasQuebradas([aberta, concessao], undefined, excecao)).toEqual([])
    expect(regrasQuebradas([outra, concessao], undefined, excecao)).toHaveLength(1)
  })
  it('hoje não há exceção nenhuma', () => {
    expect([...SEM_EXIGIR_PAPEL_POR_DECISAO]).toEqual([])
  })
})

describe('que projeto respondeu', () => {
  const NAO_VERIFICADO = /NAO VERIFICADO[\s\S]*verificadas: 0/

  it('outro projeto respondeu: não verificado, e os dois são citados', () => {
    const { codigo, saida } = conferir({ consultado: PRODUCAO })
    expect(codigo).toBe(1)
    expect(saida).toMatch(NAO_VERIFICADO)
    expect(saida).toContain(`Respondeu o projeto ${PRODUCAO}, e o pedido era: projeto ${TESTE}`)
  })
  it('a CLI não disse que projeto respondeu: não verificado', () => {
    const { codigo, saida } = conferir({ consultado: null })
    expect(codigo).toBe(1)
    expect(saida).toMatch(NAO_VERIFICADO)
  })
  it('--producao consulta produção, e sem opção consulta teste', () => {
    expect(conferir({ argumentos: ['--producao'] }).pedidos[0].identificador).toBe(PRODUCAO)
    expect(conferir().pedidos[0].identificador).toBe(TESTE)
  })
  it('--local não lê o .env nem cita projeto', () => {
    const { codigo, saida, pedidos } = conferir({ argumentos: ['--local'], textoDoEnv: null })
    expect(codigo).toBe(0)
    expect(pedidos[0].local).toBe(true)
    expect(saida).toContain('VERIFICADO — LOCAL — banco local')
  })

  const RECUSADOS = [
    ['os blocos do .env trocados', { textoDoEnv: env(PRODUCAO, TESTE) }],
    ['o .env ausente', { textoDoEnv: '' }],
    ['uma opção desconhecida', { argumentos: ['--prod'] }],
    ['as duas opções juntas', { argumentos: ['--local', '--producao'] }],
  ]
  for (const [nome, opcoes] of RECUSADOS) {
    it(`para antes de chamar a CLI: ${nome}`, () => {
      const { codigo, saida, pedidos } = conferir(opcoes)
      expect(codigo).toBe(1)
      expect(saida).toMatch(NAO_VERIFICADO)
      expect(pedidos).toEqual([])
    })
  }
  it('sem outro valor, o projeto de produção é o conhecido', () => {
    const textoDoEnv = env(TESTE, IDENTIFICADOR_DE_PRODUCAO)
    const alvos = []
    executar({
      argumentos: ['--producao'],
      lerEnv: () => textoDoEnv,
      imprimir: () => {},
      consultar: (alvo) => {
        alvos.push(alvo.identificador)
        return { falhou: true, texto: '', consultado: null }
      },
    })
    expect(alvos).toEqual([IDENTIFICADOR_DE_PRODUCAO])
  })
})

describe('a resposta da CLI que não é o catálogo nunca fica verde', () => {
  const token = junto('sb', 'p_', 'f'.repeat(40))
  const RESPOSTAS = [
    ['a CLI falhou', { falhou: true, texto: `npm warn x\nUnauthorized ${token}` }],
    ['texto solto', { texto: 'Connecting' }],
    ['um erro com código zero', { texto: '{"_tag":"Error","error":{"message":"recusado"}}' }],
    ['lista vazia', { texto: '[]' }],
    ['linhas de outra consulta', { texto: '[{"a":1}]' }],
  ]
  for (const [nome, resposta] of RESPOSTAS) {
    it(nome, () => {
      const { codigo, saida } = conferir(resposta)
      expect(codigo).toBe(1)
      expect(saida).toContain('NAO VERIFICADO')
      expect(saida).not.toContain(token)
      expect(saida).not.toContain('npm warn')
    })
  }
  it('lê também a resposta em objeto, com `rows`', () => {
    const rows = [...LISTA_NOMINAL, ...ESTADO]
    expect(conferir({ texto: JSON.stringify({ rows }) }).codigo).toBe(0)
  })
})

describe('a chamada da CLI', () => {
  const remoto = { local: false, identificador: TESTE }

  it('no remoto, vai o projeto pedido, e a pasta só tem a consulta', () => {
    const argumentos = argumentosDaCli(remoto)
    expect(argumentos.join(' ')).toContain(`--linked --project-ref ${TESTE} `)
    expect(argumentos).not.toContain('--local')
    expect(arquivosDaCli(remoto)).toEqual(['supabase/verificacoes/catalogo-de-acesso.sql'])
  })
  it('no local, não vai projeto nenhum', () => {
    const argumentos = argumentosDaCli({ local: true })
    expect(argumentos).toContain('--local')
    expect(argumentos.join(' ')).not.toMatch(/--linked|--project-ref/)
    /* A CLI lê a configuração inteira, com o modelo do e-mail que ela cita. */
    expect(arquivosDaCli({ local: true })).toEqual([
      'supabase/config.toml',
      'supabase/modelos',
      'supabase/verificacoes/catalogo-de-acesso.sql',
    ])
  })
})
