/*
 * @vitest-environment node
 *
 * A chave secreta de PRODUÇÃO só vem do terminal (change seguranca-do-painel, D1).
 *
 * Os quatro comandos de produção rodam aqui como processo, numa pasta temporária, com um
 * `.env` falso e o `fetch` trocado. O `fetch` falso anota cada pedido num arquivo: é a
 * contagem dele que prova os "0 pedidos". NENHUM CASO FAZ REDE NEM LÊ O `.env` DE VERDADE.
 * A chave aceita no `.env` é ignorada com aviso; repetida ou em outro lugar, é recusada.
 *
 * NENHUMA CHAVE FALSA ESTÁ ESCRITA INTEIRA AQUI: cada uma é montada na hora.
 */
import { spawnSync } from 'node:child_process'
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { afterAll, describe, expect, it } from 'vitest'
import {
  CHAVE_ACEITA,
  CHAVE_DE_TESTE,
  chavesForaDoLugar,
  OUTROS_ARQUIVOS,
  separarAceita,
} from '../../scripts/arquivo-de-variaveis/funcoes.mjs'
import {
  IDENTIFICADOR_DE_PRODUCAO,
  PROJETOS,
  SUFIXO_DA_ANTIGA,
} from '../../scripts/projetos-do-banco/funcoes.mjs'

const junto = (...pedacos) => pedacos.join('')
const emBase64 = (objeto) => Buffer.from(JSON.stringify(objeto)).toString('base64url')
const jwt = (papel, ref) =>
  [
    emBase64({ alg: 'HS256', typ: 'JWT' }),
    emBase64({ iss: 'supabase', ref, role: papel }),
    'V'.repeat(43),
  ].join('.')

const IDENTIFICADORES = { teste: 'testetestetestetest0', producao: 'producaoproducaopro1' }
const secreta = (marca) => junto('sb_se', 'cret_', marca, 'S'.repeat(20))
const publica = (marca) => junto('sb_publi', 'shable_', marca, 'P'.repeat(20))
const DO_TERMINAL = secreta('terminal')
const DO_ARQUIVO = secreta('arquivo')
const DE_TESTE = secreta('teste')
const ANTIGA_DE_PRODUCAO = jwt('service_role', IDENTIFICADORES.producao)
const ANTIGA_DE_TESTE = jwt('service_role', IDENTIFICADORES.teste)
// A mesma ideia do valor de prova do CI: um texto sem forma de chave.
const DE_PROVA = 'valor-de-prova-deste-teste-nao-e-segredo'

const NOME = PROJETOS.producao.servico
const NOME_ANTIGA = NOME + SUFIXO_DA_ANTIGA

const ENV = {
  [PROJETOS.teste.endereco]: `https://${IDENTIFICADORES.teste}.supabase.co`,
  [PROJETOS.teste.publica]: publica('teste'),
  [PROJETOS.teste.servico]: DE_TESTE,
  [PROJETOS.teste.publica + SUFIXO_DA_ANTIGA]: jwt('anon', IDENTIFICADORES.teste),
  [PROJETOS.teste.servico + SUFIXO_DA_ANTIGA]: ANTIGA_DE_TESTE,
  [PROJETOS.producao.endereco]: `https://${IDENTIFICADORES.producao}.supabase.co`,
  [PROJETOS.producao.publica]: publica('producao'),
  [PROJETOS.producao.publica + SUFIXO_DA_ANTIGA]: jwt('anon', IDENTIFICADORES.producao),
  [NOME]: DE_PROVA,
}
const montarEnv = (mudar = {}, linhasSoltas = []) =>
  [
    ...Object.entries({ ...ENV, ...mudar }).map(([nome, valor]) => `${nome}=${valor}`),
    ...linhasSoltas,
  ].join('\n')

const SEGREDOS = [DO_TERMINAL, DO_ARQUIVO, DE_TESTE, ANTIGA_DE_PRODUCAO, ANTIGA_DE_TESTE]
function semValor(saida) {
  for (const segredo of SEGREDOS) {
    expect(saida).not.toContain(segredo)
    expect(saida).not.toContain(segredo.slice(-20))
  }
  return saida
}

const pasta = mkdtempSync(join(tmpdir(), 'chave-de-producao-'))
afterAll(() => rmSync(pasta, { recursive: true, force: true }))
cpSync(fileURLToPath(new URL('../../scripts', import.meta.url)), join(pasta, 'scripts'), {
  recursive: true,
})
// Os scripts copiados conhecem o projeto de produção de mentira, e não o de verdade.
const comum = join(pasta, 'scripts', 'projetos-do-banco', 'funcoes.mjs')
writeFileSync(
  comum,
  readFileSync(comum, 'utf8').replace(IDENTIFICADOR_DE_PRODUCAO, IDENTIFICADORES.producao)
)
// Uma linha por pedido: o projeto, o método e se a chave é a do terminal ou a do arquivo.
const ANOTADOS = join(pasta, 'pedidos.txt')
const fetchFalso = join(pasta, 'fetch-falso.mjs')
writeFileSync(
  fetchFalso,
  [
    "import { appendFileSync } from 'node:fs'",
    'globalThis.fetch = async (endereco, opcoes) => {',
    '  const url = new URL(endereco)',
    "  const apikey = new Headers(opcoes.headers).get('apikey')",
    `  const doArquivo = apikey === ${JSON.stringify(DO_ARQUIVO)} ? 'do-arquivo' : 'outra'`,
    `  const origem = apikey === process.env.${NOME} ? 'do-terminal' : doArquivo`,
    `  const linha = [url.hostname, opcoes.method, origem].join(' ')`,
    `  appendFileSync(${JSON.stringify(ANOTADOS)}, linha + '\\n')`,
    "  if (url.pathname.includes('/auth/')) return new Response('{\"users\":[]}')",
    "  if (url.pathname.includes('/storage/')) return new Response('[]')",
    "  if (url.pathname.endsWith('/prova_da_contagem') && opcoes.method === 'GET')",
    "    return new Response('[]')",
    "  if (opcoes.method === 'DELETE') return new Response('[]')",
    "  return new Response(null, { status: 200, headers: { 'content-range': '*/0' } })",
    '}',
  ].join('\n')
)

const limparArquivos = (raiz) => {
  for (const arquivo of ['.env', ...OUTROS_ARQUIVOS]) {
    rmSync(join(raiz, arquivo), { recursive: true, force: true })
  }
}

let execucoes = 0
function rodar({ script, argumentos }, { env = montarEnv(), outros = {}, terminal = {} }) {
  rmSync(ANOTADOS, { force: true })
  limparArquivos(pasta)
  for (const [arquivo, texto] of Object.entries({ '.env': env, ...outros })) {
    writeFileSync(join(pasta, arquivo), texto)
  }
  // A purga usa a biblioteca do Supabase, que só se acha a partir da pasta do projeto; o
  // `.env` dela é o da pasta em que roda, que aqui é a temporária.
  const caminho = script.startsWith('purgar')
    ? fileURLToPath(new URL(`../../scripts/${script}`, import.meta.url))
    : join(pasta, 'scripts', script)
  const r = spawnSync(
    process.execPath,
    ['--import', pathToFileURL(fetchFalso).href, caminho, ...argumentos],
    {
      cwd: pasta,
      env: { SYSTEMROOT: process.env.SYSTEMROOT ?? '', ...terminal },
      encoding: 'utf8',
      timeout: 30_000,
    }
  )
  execucoes += 1
  const pedidos = existsSync(ANOTADOS) ? readFileSync(ANOTADOS, 'utf8').trimEnd().split('\n') : []
  return { codigo: r.status, pedidos, saida: semValor(`${r.stdout}\n${r.stderr}`) }
}

const TERMINAL = { [NOME]: DO_TERMINAL }
const COMANDOS = [
  {
    nome: 'nomes-no-banco',
    script: 'nomes-no-banco.mjs',
    argumentos: [],
    naoExecutada: 2,
    terminal: TERMINAL,
  },
  {
    nome: 'conferir-chaves-do-banco',
    script: 'conferir-chaves-do-banco.mjs',
    argumentos: ['--fase', 'antes'],
    naoExecutada: 2,
    terminal: { ...TERMINAL, [NOME_ANTIGA]: ANTIGA_DE_PRODUCAO },
  },
  {
    nome: 'registrar-prova-da-contagem, listando',
    script: 'registrar-prova-da-contagem.mjs',
    argumentos: ['listar', '--projeto', 'producao'],
    naoExecutada: 2,
    terminal: TERMINAL,
  },
  {
    nome: 'purgar-dado-pessoal, simulando',
    script: 'purgar-dado-pessoal.mjs',
    argumentos: ['--simular'],
    naoExecutada: 1,
    terminal: TERMINAL,
  },
  {
    nome: 'purgar-dado-pessoal, apagando no serviço falso',
    script: 'purgar-dado-pessoal.mjs',
    argumentos: [],
    naoExecutada: 1,
    terminal: TERMINAL,
  },
]

for (const comando of COMANDOS) {
  describe(comando.nome, () => {
    const recusada = (opcoes, citado) => {
      const r = rodar(comando, opcoes)
      expect([r.codigo, r.pedidos]).toEqual([comando.naoExecutada, []])
      expect(r.saida).toContain('NAO EXECUTADA')
      expect(r.saida).toContain(citado)
      return r
    }
    const avisos = ({ saida }) => saida.split('\n').filter((linha) => linha.includes('AVISO'))
    const AVISO = [expect.stringContaining(`${NOME} do .env ignorada`)]
    it('a chave aceita no .env, sem chave no terminal: ignorada com aviso, 0 pedidos', () => {
      const env = montarEnv({ [NOME]: DO_ARQUIVO })
      const r = recusada({ env }, `${NOME} não está no terminal`)
      expect(avisos(r)).toEqual(AVISO)
      expect(r.saida).not.toContain('tem forma de chave secreta')
    })
    it('a chave aceita no .env, com a certa no terminal: roda só com a do terminal', () => {
      const env = montarEnv({ [NOME]: DO_ARQUIVO })
      const r = rodar(comando, { env, terminal: comando.terminal })
      expect(r.codigo).toBe(0)
      expect(avisos(r)).toEqual(AVISO)
      expect(r.pedidos.some((p) => p.endsWith(' do-terminal'))).toBe(true)
      expect(r.pedidos.filter((p) => p.endsWith(' do-arquivo'))).toEqual([])
    })
    it('a chave aceita repetida no .env, também comentada: recusada, 0 pedidos', () => {
      const linha = `${NOME}=${DO_ARQUIVO}`
      for (const outra of [linha, `# ${linha}`]) {
        const env = montarEnv({ [NOME]: DO_ARQUIVO }, [outra])
        recusada({ env, terminal: comando.terminal }, 'uma vez só')
      }
    })
    it('a chave em outro arquivo que o site lê ou em outro nome, também comentada: recusada', () => {
      const { terminal } = comando
      const linha = `${NOME}=${DO_ARQUIVO}`
      recusada({ terminal, outros: { '.env.local': linha } }, `${NOME}, no .env.local,`)
      recusada({ terminal, env: montarEnv({ GUARDADA: DO_ARQUIVO }) }, 'GUARDADA, no .env,')
      recusada({ terminal, env: montarEnv({}, [`# VELHA=${DO_ARQUIVO}`]) }, 'VELHA, no .env,')
    })
    it('a de serviço antiga de produção no .env: recusada', () => {
      const env = montarEnv({ [NOME_ANTIGA]: ANTIGA_DE_PRODUCAO })
      recusada({ env, terminal: comando.terminal }, `${NOME_ANTIGA}, no .env,`)
    })
    it('sem chave no terminal, com o valor de prova no .env ou sem a linha: 0 pedidos', () => {
      const citado = `${NOME} não está no terminal`
      const semLinha = montarEnv()
        .split('\n')
        .filter((linha) => !linha.startsWith(`${NOME}=`))
        .join('\n')
      recusada({}, citado)
      recusada({ terminal: { [NOME]: '' } }, citado)
      recusada({ env: semLinha }, citado)
    })
    it('no terminal, um valor sem forma de chave secreta: 0 pedidos', () => {
      const terminal = { ...comando.terminal, [NOME]: DE_PROVA }
      const r = recusada({ terminal }, `${NOME} não está no formato da chave secreta nova`)
      expect(r.saida).not.toContain(DE_PROVA)
    })
    it('a chave do terminal é a usada, e o valor de prova do .env é ignorado', () => {
      const r = rodar(comando, { terminal: comando.terminal })
      expect(r.codigo).toBe(0)
      const deProducao = r.pedidos.filter((p) => p.startsWith(IDENTIFICADORES.producao))
      expect(deProducao.some((p) => p.endsWith(' do-terminal'))).toBe(true)
    })
  })
}

describe('o que não muda, e a chave antiga', () => {
  it('só o projeto de teste: a chave dele no .env, e a de produção não é pedida', () => {
    for (const [script, argumentos] of [
      ['nomes-no-banco.mjs', ['--retirar', '--projeto', 'teste', '--esperado', '0']],
      ['conferir-chaves-do-banco.mjs', ['--fase', 'antes', '--projeto', 'teste']],
      ['purgar-dado-pessoal.mjs', ['--teste', '--simular']],
      ['registrar-prova-da-contagem.mjs', ['listar', '--projeto', 'teste']],
    ]) {
      const r = rodar({ script, argumentos }, {})
      expect([script, r.codigo]).toEqual([script, 0])
      expect(r.pedidos.length).toBeGreaterThan(0)
      expect(r.pedidos.every((p) => p.startsWith(IDENTIFICADORES.teste))).toBe(true)
    }
  })
  it('a conferência das chaves pede ao terminal também a de serviço antiga', () => {
    const conferir = { script: 'conferir-chaves-do-banco.mjs', argumentos: ['--fase', 'antes'] }
    const r = rodar(conferir, { terminal: TERMINAL })
    expect([r.codigo, r.pedidos]).toEqual([2, []])
    expect(r.saida).toContain(`${NOME_ANTIGA} não está no terminal`)
  })
})

describe('chavesForaDoLugar', () => {
  const noEnv = (texto) => chavesForaDoLugar([{ arquivo: '.env', texto }])
  it('o nome da chave de teste é o do projeto', () => {
    expect(CHAVE_DE_TESTE).toBe(PROJETOS.teste.servico)
  })
  it('a chave de teste no lugar dela, nova ou antiga, e valor sem forma: nada', () => {
    expect(noEnv(montarEnv())).toEqual([])
    expect(noEnv('')).toEqual([])
  })
  it('acha entre aspas, com export, com CRLF, no meio do valor e em linha repetida', () => {
    const texto = [
      `A="${DO_ARQUIVO}"`,
      `export B='${DO_ARQUIVO}'`,
      `C: ${DO_ARQUIVO}`,
      `D=Bearer ${ANTIGA_DE_PRODUCAO}`,
      `D=${DO_ARQUIVO}`,
    ].join('\r\n')
    expect(noEnv(texto).map(({ nome }) => nome)).toEqual(['A', 'B', 'C', 'D', 'D'])
  })
  it('a chave de teste só vale na forma do nome dela, e uma vez por linha', () => {
    const { servico } = PROJETOS.teste
    const antiga = servico + SUFIXO_DA_ANTIGA
    expect(noEnv(`${servico}=${ANTIGA_DE_TESTE}`)).toEqual([{ nome: servico, arquivo: '.env' }])
    expect(noEnv(`${antiga}=${DE_TESTE}`)).toEqual([{ nome: antiga, arquivo: '.env' }])
    expect(noEnv(`${servico}=${DE_TESTE} # ${DO_ARQUIVO}`)).toHaveLength(1)
  })
  it('sem nome, ou com a chave no lugar do nome, diz a linha e nunca o valor', () => {
    const achados = noEnv(`X=1\n# guardar isto ${DO_ARQUIVO}\n${DO_ARQUIVO}=1\n"${DO_ARQUIVO}"`)
    expect(achados.map(({ nome }) => nome)).toEqual(['linha 2', 'linha 3', 'linha 4'])
    semValor(JSON.stringify(achados))
  })
  it('separarAceita: só o nome e o arquivo do aceite, e uma vez só', () => {
    expect(CHAVE_ACEITA).toEqual({ nome: NOME, arquivo: '.env' })
    const separar = (texto, arquivo = '.env') => {
      const { aceita, fora } = separarAceita(chavesForaDoLugar([{ arquivo, texto }]))
      return [aceita?.nome ?? null, fora.length]
    }
    const linha = `${NOME}=${DO_ARQUIVO}`
    expect(separar('')).toEqual([null, 0])
    expect(separar(linha)).toEqual([NOME, 0])
    expect(separar(`${linha}\nX=${DO_ARQUIVO}`)).toEqual([NOME, 1])
    expect(separar(`${linha}\n#${linha}`)).toEqual([null, 2])
    // Duas chaves na mesma linha também são duas.
    expect(separar(`${linha} # ${DO_TERMINAL}`)).toEqual([null, 2])
    expect(separar(linha, '.env.local')).toEqual([null, 1])
    expect(separar(`${NOME_ANTIGA}=${ANTIGA_DE_PRODUCAO}`)).toEqual([null, 1])
  })
  it('a chave pública, nova ou antiga, não é segredo', () => {
    expect(noEnv(`A=${publica('x')}\nB=${jwt('anon', 'x')}`)).toEqual([])
  })
})

/*
 * A conferência do ambiente local, como processo, numa cópia com um `.git` escrito à mão:
 * a `main` aponta para a árvore vazia, e o registro da change aceita os arquivos vigiados
 * da cópia. Assim, sem chave no arquivo, ela sai com 0, e o 1 só vem da chave.
 */
describe('conferir-ambiente-local, com a chave de volta a um arquivo de variáveis', () => {
  const raiz = join(pasta, 'ambiente')
  const casa = join(pasta, 'casa')
  for (const caminho of ['.git/objects', '.git/refs/heads', 'openspec/changes/x']) {
    mkdirSync(join(raiz, caminho), { recursive: true })
  }
  mkdirSync(casa)
  cpSync(fileURLToPath(new URL('../../scripts', import.meta.url)), join(raiz, 'scripts'), {
    recursive: true,
  })
  const ARVORE_VAZIA = '4b825dc642cb6eb9a060e54bf8d69288fbee4904'
  const CONFIG_LIMPO = '[core]\n\trepositoryformatversion = 0\n'
  writeFileSync(join(raiz, '.git/HEAD'), 'ref: refs/heads/main\n')
  writeFileSync(join(raiz, '.git/config'), CONFIG_LIMPO)
  writeFileSync(join(raiz, '.git/refs/heads/main'), `${ARVORE_VAZIA}\n`)

  const rodarConferencia = () => {
    const r = spawnSync(
      process.execPath,
      [join(raiz, 'scripts/conferir-ambiente-local.mjs'), '--change', 'x'],
      {
        env: {
          PATH: process.env.PATH,
          SYSTEMROOT: process.env.SYSTEMROOT ?? '',
          HOME: casa,
          USERPROFILE: casa,
        },
        encoding: 'utf8',
        timeout: 30_000,
      }
    )
    execucoes += 1
    return { codigo: r.status, saida: semValor(`${r.stdout}\n${r.stderr}`) }
  }
  // As linhas que aceitam os arquivos vigiados da cópia; a da chave entra depois delas.
  const registro = join(raiz, 'openspec/changes/x/ambiente-decidido.txt')
  let dosArquivos = ''
  const conferir = (arquivos, daChave = '') => {
    limparArquivos(raiz)
    writeFileSync(registro, dosArquivos + daChave)
    for (const [arquivo, texto] of Object.entries(arquivos)) {
      writeFileSync(join(raiz, arquivo), texto)
    }
    return rodarConferencia()
  }
  // O registro sai da própria conferência: o caminho e o sha256 de cada diferença.
  const linhas = [...conferir({}).saida.matchAll(/só no disco: (\S+) · sha256 ([0-9a-f]{64})/g)]
  dosArquivos = linhas.map(([, c, sha]) => `arquivo ${c} ${sha}  # teste\n`).join('')
  const ACEITE = `chave ${NOME} .env  # aceite de teste`
  const DA_CHAVE = `${NOME}=${DO_ARQUIVO}`

  it('sem arquivo nenhum, ou só com a chave de teste e o valor de prova: código 0', () => {
    expect(linhas.length).toBeGreaterThan(0)
    expect(conferir({}).codigo).toBe(0)
    expect(conferir({ '.env': montarEnv() }).codigo).toBe(0)
  })
  it('com a linha do registro, uma vez no .env: aceita, dita e contada, código 0', () => {
    const r = conferir({ '.env': montarEnv({ [NOME]: DO_ARQUIVO }) }, ACEITE)
    expect(r.saida).toContain(`ACEITA · chave secreta: ${NOME}, no .env · ${ACEITE}`)
    expect(r.saida).toContain('chaves secretas aceitas por decisão: 1')
    expect(r.saida).not.toContain('PARA')
    expect(r.codigo).toBe(0)
  })
  it('com a linha, mas repetida, em outro nome ou em outro arquivo: código 1', () => {
    for (const [arquivo, texto, citado, aceitas] of [
      ['.env', `${DA_CHAVE}\n${DA_CHAVE}`, NOME, 0],
      ['.env', `${DA_CHAVE}\n# ${DA_CHAVE}`, NOME, 0],
      ['.env', `GUARDADA=${DO_ARQUIVO}`, 'GUARDADA', 0],
      ['.env', `${DA_CHAVE}\nGUARDADA=${DO_ARQUIVO}`, 'GUARDADA', 1],
      ['.env.local', DA_CHAVE, NOME, 0],
    ]) {
      const r = conferir({ [arquivo]: texto }, ACEITE)
      expect(r.codigo).toBe(1)
      expect(r.saida).toContain(`PARA · ${citado}, no ${arquivo},`)
      expect(r.saida).toContain(`chaves secretas aceitas por decisão: ${aceitas}`)
      expect(r.saida).not.toContain('PARA · registro')
    }
  })
  it('a linha do registro sem chave achada: só o aviso, código 0', () => {
    const r = conferir({ '.env': montarEnv() }, ACEITE)
    expect(r.saida).toContain(`AVISO · linha do registro sem diferença: ${ACEITE}`)
    expect(r.codigo).toBe(0)
  })
  it('a linha do registro com outro nome não aceita nada, e para', () => {
    const r = conferir({ '.env': DA_CHAVE }, `${ACEITE}\nchave GUARDADA .env  # x`)
    expect(r.codigo).toBe(1)
    expect(r.saida).toContain('PARA · registro · linha')
    expect(r.saida).toContain(`ACEITA · chave secreta: ${NOME}, no .env`)
  })
  it('a chave aceita é dita também quando para antes de rodar o Git', () => {
    writeFileSync(join(raiz, '.git/config'), '[alias]\n\tx = y\n')
    const r = conferir({ '.env': DA_CHAVE }, ACEITE)
    writeFileSync(join(raiz, '.git/config'), CONFIG_LIMPO)
    expect(r.codigo).toBe(1)
    expect(r.saida).toContain('parou antes de rodar o Git')
    expect(r.saida).toContain(`ACEITA · chave secreta: ${NOME}, no .env`)
  })
  it('sem a linha do registro, com o nome dela: código 1, com o nome e o arquivo', () => {
    const r = conferir({ '.env': montarEnv({ [NOME]: DO_ARQUIVO }) })
    expect(r.codigo).toBe(1)
    expect(r.saida).toContain(`PARA · ${NOME}, no .env, tem forma de chave secreta`)
    // O resto da conferência continua a ser feito e dito.
    expect(r.saida).toContain('arquivos comparados:')
  })
  /* 30 s, o prazo que o teste já dá a cada processo: com a máquina ocupada, 5 s não bastam. */
  it('com outro nome, comentada, ou em cada um dos outros arquivos: código 1', () => {
    const outroNome = conferir({ '.env': montarEnv({ GUARDADA: DO_ARQUIVO }) })
    expect(outroNome.codigo).toBe(1)
    expect(outroNome.saida).toContain('GUARDADA, no .env,')
    expect(conferir({ '.env': `#${NOME}=${DO_ARQUIVO}` }).codigo).toBe(1)
    for (const arquivo of OUTROS_ARQUIVOS) {
      const r = conferir({ [arquivo]: `X=${DO_ARQUIVO}` })
      expect(r.codigo).toBe(1)
      expect(r.saida).toContain(`X, no ${arquivo},`)
    }
  }, 30_000)
  it('o que para antes de rodar o Git não esconde a chave', () => {
    writeFileSync(join(raiz, '.git/config'), '[alias]\n\tx = y\n')
    const r = conferir({ '.env': `X=${DO_ARQUIVO}` })
    writeFileSync(join(raiz, '.git/config'), CONFIG_LIMPO)
    expect(r.codigo).toBe(1)
    expect(r.saida).toContain('parou antes de rodar o Git')
    expect(r.saida).toContain('X, no .env,')
  })
  it('um arquivo que existe e não se lê para, em vez de passar por ausente', () => {
    limparArquivos(raiz)
    mkdirSync(join(raiz, '.env.local'))
    const r = rodarConferencia()
    limparArquivos(raiz)
    expect(r.codigo).toBe(1)
  })
})

afterAll(() => {
  process.stdout.write(`chave de produção · processos conferidos: ${execucoes}\n`)
})
