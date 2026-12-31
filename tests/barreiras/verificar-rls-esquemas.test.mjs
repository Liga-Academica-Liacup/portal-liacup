/*
 * @vitest-environment node
 *
 * O verificador de acesso em todo esquema exposto, a regra do papel em visão e função, e o
 * GraphQL ligado (change papeis-da-diretoria-no-banco-3, D4, D5 e D6). O catálogo é
 * simulado: nenhum caso fala com banco. A prova no banco local, com os objetos plantados,
 * está no relatorio.md da change.
 *
 * As importações são por namespace, e não por nome, de propósito: assim o arquivo roda
 * contra o código de antes desta change, e cada caso aparece vermelho por si (RP-12).
 */
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import * as verificador from '../../scripts/verificar-rls/funcoes.mjs'
import * as nominal from '../../scripts/verificar-rls/lista-nominal.mjs'

const ler = (caminho) => readFileSync(new URL(`../../${caminho}`, import.meta.url), 'utf8')
const fato = (tipo, objeto, papel, detalhe) => ({ tipo, objeto, papel, detalhe })

// O `[api] schemas` do supabase/config.toml, lido aqui sem passar pelo código testado.
const doConfig = (texto) => {
  const api = /^\[api\]\s*$([\s\S]*?)(?=^\[)/m.exec(texto)?.[1] ?? ''
  const lista = /^schemas\s*=\s*\[([^\]]*)\]/m.exec(api)?.[1] ?? ''
  return [...lista.matchAll(/"([^"]+)"/g)].map(([, nome]) => nome)
}
const CONFIG = ler('supabase/config.toml')
const CONSULTA = ler('supabase/verificacoes/catalogo-de-acesso.sql')

// O que a consulta nova devolve além da lista nominal, num banco sem defeito.
const ESTADO = [
  ...['public', 'graphql_public', 'privado'].map((nome) => fato('esquema', nome, '', 'lido')),
  fato('graphql', 'pg_graphql', '', 'desligado'),
  ...['storage.buckets', 'storage.objects'].map((nome) =>
    fato('armazenamento', nome, '', 'rls ativo')
  ),
]
const CATALOGO = [...nominal.LISTA_NOMINAL, ...ESTADO]
const sem = (linhas, tipo, objeto) =>
  linhas.filter((linha) => !(linha.tipo === tipo && linha.objeto === objeto))

const PRODUCAO = 'p'.repeat(20)
const TESTE = 't'.repeat(20)
function conferir(linhas) {
  const ditas = []
  const codigo = verificador.executar({
    argumentos: [],
    lerEnv: () =>
      `SUPABASE_TESTE_URL=https://${TESTE}.supabase.co\n` +
      `NEXT_PUBLIC_SUPABASE_URL=https://${PRODUCAO}.supabase.co\n`,
    identificadorDeProducao: PRODUCAO,
    imprimir: (linha) => ditas.push(linha),
    consultar: (alvo) => ({
      falhou: false,
      texto: JSON.stringify(linhas),
      consultado: alvo.identificador,
    }),
  })
  return { codigo, saida: ditas.join('\n') }
}

describe('D4: todo esquema que a API expõe', () => {
  it('a lista do verificador é a do [api] schemas do config.toml', () => {
    expect(doConfig(CONFIG)).toEqual(['public', 'graphql_public'])
    expect(nominal.ESQUEMAS_EXPOSTOS).toEqual(doConfig(CONFIG))
    expect(nominal.ESQUEMA_PRIVADO).toBe('privado')
  })
  it('um esquema exposto que o verificador não conhece é acusado', () => {
    const comMais = CONFIG.replace(
      'schemas = ["public", "graphql_public"]',
      'schemas = ["public", "graphql_public", "extra"]'
    )
    expect(comMais).not.toBe(CONFIG)
    expect(verificador.esquemasExpostosDesconhecidos?.(comMais)).toEqual(['extra'])
    expect(verificador.esquemasExpostosDesconhecidos?.(CONFIG)).toEqual([])
  })
  it('a consulta lê os esquemas da lista, e só eles', () => {
    const lidos = /nspname in \(([^)]*)\)/.exec(CONSULTA)?.[1]
    const lista = [...(nominal.ESQUEMAS_EXPOSTOS ?? []), nominal.ESQUEMA_PRIVADO]
    expect(lidos).toBe(lista.map((nome) => `'${nome}'`).join(', '))
    // A das políticas segue a mesma lista, e não uma cópia.
    expect(CONSULTA).not.toMatch(/schemaname in \('/)
  })
  it('o catálogo que não leu o graphql_public não fica verde', () => {
    const { codigo, saida } = conferir(sem(CATALOGO, 'esquema', 'graphql_public'))
    expect(codigo).toBe(1)
    expect(saida).toContain('NAO VERIFICADO')
    expect(saida).toContain('graphql_public')
  })
  it('uma tabela sem controle de acesso no graphql_public falha, com o nome', () => {
    const plantada = fato('tabela', 'graphql_public.plantada', '', 'rls ausente')
    const { codigo, saida } = conferir([...CATALOGO, plantada])
    expect(codigo).toBe(1)
    expect(saida).toContain('graphql_public.plantada: sem controle de acesso por linha')
  })
  it('o verde cita cada esquema lido, com a contagem, e diz de onde veio a lista', () => {
    const { codigo, saida } = conferir(CATALOGO)
    expect(codigo).toBe(0)
    expect(saida).toMatch(/public \(exposto\): tabelas 15 · visoes 0 · funcoes 3 ·/)
    expect(saida).toMatch(/graphql_public \(exposto\): tabelas 0 · visoes 0 · funcoes 1 ·/)
    expect(saida).toMatch(/privado \(nao exposto\): tabelas 0 · visoes 0 · funcoes 1 ·/)
    expect(saida).toContain('a lista da hospedagem nao fica no banco e nao foi lida')
  })
  it('a função do graphql_public está na lista nominal, como medida (M2)', () => {
    const funcao = nominal.LISTA_NOMINAL.filter(
      (f) => f.tipo === 'funcao' && f.objeto.startsWith('graphql_public.')
    )
    expect(funcao).toHaveLength(1)
    expect(funcao[0].detalhe).toBe('security invoker, corpo md5 4b822d188772a248642fbe43342f9f17')
  })
})

describe('D5: a regra do papel em visão, visão materializada e função', () => {
  const alcance = (objeto, papel) => fato('alcance', objeto, papel, 'alcancavel')
  /* Sem a única exceção de hoje, que tem o próprio teste, para contar só o que se planta. */
  const SEM_A_CONTAGEM = CATALOGO.filter((f) => !f.objeto.includes('contar_tentativa'))
  const VISAO = 'public.plantada_visao'
  const MATERIALIZADA = 'public.plantada_materializada'
  const FUNCAO = 'public.plantada_funcao()'
  const DEFEITOS = [
    [
      'a visão com os direitos do dono, lida por anon',
      [fato('visao', VISAO, '', 'comum, direitos do dono'), alcance(VISAO, 'anon')],
      VISAO,
    ],
    [
      'a visão materializada lida por authenticated',
      [fato('visao', MATERIALIZADA, '', 'materializada'), alcance(MATERIALIZADA, 'authenticated')],
      MATERIALIZADA,
    ],
    [
      'a função com o poder do dono, executável por anon',
      [
        fato('funcao', FUNCAO, '', 'security definer, search_path="", corpo md5 x'),
        fato('privilegio', FUNCAO, 'anon', 'EXECUTE'),
      ],
      FUNCAO,
    ],
  ]
  for (const [caso, plantados, objeto] of DEFEITOS) {
    it(`${caso}: falha, mesmo com o objeto na lista nominal`, () => {
      // regrasQuebradas não olha a lista nominal: é como se o objeto estivesse nela.
      const quebras = verificador.regrasQuebradas([...SEM_A_CONTAGEM, ...plantados])
      expect(quebras.filter((q) => q.startsWith(`${objeto}:`))).toHaveLength(1)
    })
    it(`${caso}: a exceção nomeada não falha, e aparece com o motivo`, () => {
      const mapa = new Map([[objeto, 'motivo de mentira']])
      const r = verificador.regrasDoPapelNaApi?.([...SEM_A_CONTAGEM, ...plantados], mapa)
      expect(r).toEqual({ quebras: [], excecoes: [{ objeto, motivo: 'motivo de mentira' }] })
    })
  }
  it('a visão lida pela concessão de PUBLIC também conta', () => {
    const plantados = [
      fato('visao', VISAO, '', 'comum, direitos do dono'),
      fato('privilegio', VISAO, 'PUBLIC', 'SELECT'),
    ]
    expect(
      verificador.regrasDoPapelNaApi?.([...SEM_A_CONTAGEM, ...plantados]).quebras
    ).toHaveLength(1)
  })
  it('visão e função que respeitam as políticas não falham', () => {
    const plantados = [
      fato('visao', VISAO, '', 'comum, direitos de quem consulta'),
      alcance(VISAO, 'anon'),
      fato('funcao', FUNCAO, '', 'security invoker, corpo md5 x'),
      fato('privilegio', FUNCAO, 'anon', 'EXECUTE'),
    ]
    expect(verificador.regrasDoPapelNaApi?.([...SEM_A_CONTAGEM, ...plantados])).toEqual({
      quebras: [],
      excecoes: [],
    })
  })
  it('a função com o poder do dono no esquema privado fica fora: não é exposto', () => {
    const { quebras, excecoes } = verificador.regrasDoPapelNaApi(CATALOGO)
    expect(quebras).toEqual([])
    expect(excecoes.map(({ objeto }) => objeto)).not.toContain('privado.abre_o_banco()')
  })
  it('a única exceção é a contagem de tentativas, só para anon, e sem ela o verificador falha', () => {
    /* A função do GraphQL não entra: não roda com o poder do dono (Q6). */
    const nomes = [...nominal.ABERTOS_A_API_POR_DECISAO.keys()]
    expect(nomes).toEqual([
      'public.contar_tentativa(prova text, tipo text, endereco_resumido text, email_resumido text)',
    ])
    expect(verificador.regrasDoPapelNaApi?.(CATALOGO, new Map()).quebras).toEqual([
      expect.stringContaining(`${nomes[0]}: funcao com o poder do dono, executavel por anon.`),
    ])
  })
  it('a consulta diz se a visão roda com os direitos de quem consulta, e quem a alcança', () => {
    expect(CONSULTA).toContain('security_invoker')
    expect(CONSULTA).toMatch(/'alcance'/)
  })
})

/* Change imagem-das-noticias, D1. A prova no banco local, com os defeitos plantados, está no relatório. */
describe('o armazenamento: os baldes e as regras de acesso aos arquivos', () => {
  const BALDE = 'fotos-das-noticias'
  const comOBalde = (detalhe) => [
    ...sem(CATALOGO, 'balde', BALDE),
    fato('balde', BALDE, '', detalhe),
  ]

  it('sem defeito: o verde diz quantos baldes e quantas regras leu, e os limites do balde', () => {
    const { codigo, saida } = conferir(CATALOGO)
    expect(codigo).toBe(0)
    expect(saida).toContain('armazenamento — baldes: 2 · regras de acesso aos arquivos: 8')
    expect(saida).toContain(`${BALDE}: privado, ate 1048576 bytes, so image/webp`)
    expect(saida).toContain('editais: privado, ate 3670016 bytes, so application/pdf')
  })
  it.each([
    ['público', 'publico, ate 1048576 bytes, so image/webp'],
    ['com um tipo a mais', 'privado, ate 1048576 bytes, so image/svg+xml e image/webp'],
    ['com qualquer tipo', 'privado, ate 1048576 bytes, qualquer tipo'],
    ['com limite maior', 'privado, ate 52428800 bytes, so image/webp'],
    ['sem limite', 'privado, sem limite proprio de tamanho, so image/webp'],
  ])('o balde %s falha, com o nome', (_caso, detalhe) => {
    const { codigo, saida } = conferir(comOBalde(detalhe))
    expect(codigo).toBe(1)
    expect(saida).toContain(`SOBRA (achado)    balde · ${BALDE} · ${detalhe}`)
  })
  it('o balde público falha pela regra, mesmo se entrar na lista nominal', () => {
    const quebras = verificador.regrasQuebradas(comOBalde('publico, qualquer tipo'))
    expect(quebras).toEqual([expect.stringContaining(`balde ${BALDE}: publico.`)])
  })
  it('uma regra a mais, e uma a menos: falha, com o nome dela e quem ela alcança', () => {
    const criada = fato(
      'regra',
      'storage.objects "feita no painel"',
      'anon',
      'SELECT permissive using true check -'
    )
    const aMais = conferir([...CATALOGO, criada])
    expect(aMais.codigo).toBe(1)
    expect(aMais.saida).toContain(
      'SOBRA (achado)    regra · storage.objects "feita no painel" · anon · SELECT'
    )
    const envio = 'storage.objects "diretoria envia foto"'
    const aMenos = conferir(sem(CATALOGO, 'regra', envio))
    expect(aMenos.codigo).toBe(1)
    expect(aMenos.saida).toContain(`FALTA (esperado)  regra · ${envio} · authenticated · INSERT`)
  })
  it('a regra que alcança conta sem exigir o papel falha, mesmo se entrar na lista nominal', () => {
    const daLista = nominal.LISTA_NOMINAL.filter(({ tipo }) => tipo === 'regra')
    expect(daLista).toHaveLength(8)
    expect(verificador.regrasQuebradas([...CATALOGO])).toEqual([])
    for (const papel of ['authenticated', 'public', 'anon,authenticated']) {
      const aberta = fato(
        'regra',
        'storage.objects "aberta"',
        papel,
        `INSERT permissive using - check (bucket_id = '${BALDE}'::text)`
      )
      expect(verificador.regrasQuebradas([...CATALOGO, aberta])).toEqual([
        expect.stringContaining('storage.objects "aberta": politica que alcanca conta autenticada'),
      ])
    }
  })
  it('o controle por linha desligado nos arquivos falha', () => {
    const { codigo, saida } = conferir([
      ...sem(CATALOGO, 'armazenamento', 'storage.objects'),
      fato('armazenamento', 'storage.objects', '', 'rls ausente'),
    ])
    expect(codigo).toBe(1)
    expect(saida).toContain('REGRA  storage.objects: sem controle de acesso por linha')
  })
  it.each(['storage.buckets', 'storage.objects'])(
    'o catálogo que não leu %s não fica verde',
    (nome) => {
      const { codigo, saida } = conferir(sem(CATALOGO, 'armazenamento', nome))
      expect(codigo).toBe(1)
      expect(saida).toContain('NAO VERIFICADO')
      expect(saida).toContain(`nao leu o armazenamento (${nome})`)
    }
  )
  it('a consulta lê os baldes, com os três limites, e as regras de todo o armazenamento', () => {
    expect(CONSULTA).toMatch(/b\.public[\s\S]*b\.file_size_limit[\s\S]*b\.allowed_mime_types/)
    expect(CONSULTA).toMatch(/where p\.schemaname = 'storage'\n/)
  })
})

describe('D6: a entrada GraphQL ligada', () => {
  it('ligada: falha, dizendo que está ligada', () => {
    const ligado = [
      ...sem(CATALOGO, 'graphql', 'pg_graphql'),
      fato('graphql', 'pg_graphql', '', 'ligado 1.6.1'),
    ]
    const { codigo, saida } = conferir(ligado)
    expect(codigo).toBe(1)
    expect(saida).toContain('=== FALHA')
    expect(saida).toContain('GraphQL ligado')
  })
  it('o catálogo que não disse o estado do GraphQL não fica verde', () => {
    const { codigo, saida } = conferir(sem(CATALOGO, 'graphql', 'pg_graphql'))
    expect(codigo).toBe(1)
    expect(saida).toContain('NAO VERIFICADO')
  })
  it('desligada: o verde diz que está desligada', () => {
    const { codigo, saida } = conferir(CATALOGO)
    expect(codigo).toBe(0)
    expect(saida).toContain('GraphQL desligado')
  })
  it('a consulta lê o estado da extensão', () => {
    expect(CONSULTA).toMatch(/extname = 'pg_graphql'/)
  })
})
