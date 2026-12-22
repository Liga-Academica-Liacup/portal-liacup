/*
 * @vitest-environment node
 *
 * Produção nunca lê dado de exemplo (change leitura-de-noticias-e-eventos, D8, Q4 (a)).
 * Sem banco e sem rede: só lê arquivos.
 *
 * - ARQUIVO DE EXEMPLO: todo arquivo com "exemplo" no caminho, sem diferenciar maiúsculas.
 * - CAMINHO DE PRODUÇÃO: todo arquivo de código de `src/` que não seja teste nem arquivo de
 *   exemplo, mais o `next.config.ts` (o `src/proxy.ts` já está em `src/`). Nenhum deles
 *   importa um arquivo de exemplo (import, `export ... from`, `import()` e `require()` com
 *   texto fixo, resolvendo o `@/`), nem nomeia um arquivo de exemplo num texto.
 * - MIGRAÇÕES: nenhuma traz a marca `[EXEMPLO]` nem cita um arquivo `.sql` de exemplo.
 * - O ARQUIVO DE EXEMPLO DO BANCO só é citado pela lista fechada: o script do banco local,
 *   o comando que carrega dados (que já recusa produção), os testes e os documentos. O
 *   `supabase/config.toml` pode citá-lo só em comentário: o `[db.seed]` está desligado.
 *
 * Limite dito: import montado em texto (`import(variavel)`) não é visto. O molde
 * `src/features/exemplo/` fica (Q4 (a)), e é este teste que impede o import dele.
 */
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { existsSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, posix } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterAll, describe, expect, it } from 'vitest'

const RAIZ = fileURLToPath(new URL('../../', import.meta.url))

const PULAR = new Set([
  'node_modules',
  '.git',
  '.next',
  'out',
  'coverage',
  'playwright-report',
  'test-results',
  '.lighthouseci',
])
const TEXTO = /\.(m?[jt]sx?|cjs|mts|json|css|sql|toml|ya?ml|md|txt|html)$/i
const CODIGO = /\.(m?[jt]sx?|cjs|mts|json|css)$/i
const DOCUMENTO = /\.(md|txt)$/i
const TESTE = /(\.(test|spec)\.|\/__tests__\/)/
const EXEMPLO = /exemplo/i
const QUEM_CARREGA = new Set([
  'scripts/banco-local.mjs',
  'scripts/escrever-no-banco.mjs',
  'scripts/escrever-no-banco/funcoes.mjs',
])

/** Os arquivos de texto da árvore, em caminho relativo com barra normal. */
function arquivosDe(raiz, pasta = '') {
  const lista = []
  for (const entrada of readdirSync(join(raiz, pasta), { withFileTypes: true })) {
    if (PULAR.has(entrada.name)) continue
    const caminho = pasta ? `${pasta}/${entrada.name}` : entrada.name
    if (entrada.isDirectory()) lista.push(...arquivosDe(raiz, caminho))
    else if (TEXTO.test(entrada.name)) lista.push(caminho)
  }
  return lista
}

const IMPORTS = [
  /\b(?:import|export)\s+(?:type\s+)?(?:[^'"`;]*?\s+from\s+)?(['"])([^'"\n]+)\1/g,
  /\b(?:import|require)\s*\(\s*(['"`])([^'"`$\n]+)\1\s*\)/g,
]
/* Texto que nomeia arquivo: termina numa extensão, ou é caminho de módulo. */
const TEXTOS = /(['"`])([^'"`\s]*exemplo[^'"`\s]*)\1/gi
const NOMEIA_ARQUIVO = /(\.(m?[jt]sx?|cjs|json|csv|sql|txt)$)|^(@\/|\.{1,2}\/|src\/)/i

/** O caminho que o import alcança, relativo à raiz, ou o próprio texto (pacote). */
function resolver(raiz, origem, alvo) {
  let base
  if (alvo.startsWith('@/')) base = `src/${alvo.slice(2)}`
  else if (alvo.startsWith('.')) base = posix.normalize(posix.join(posix.dirname(origem), alvo))
  else return alvo
  for (const fim of ['', '.ts', '.tsx', '.js', '.jsx', '.mjs', '/index.ts', '/index.tsx']) {
    const candidato = join(raiz, base + fim)
    if (existsSync(candidato) && statSync(candidato).isFile()) return base + fim
  }
  return base
}

function conferir(raiz) {
  const todos = arquivosDe(raiz)
  const producao = todos.filter(
    (f) =>
      (f.startsWith('src/') || f === 'next.config.ts') &&
      CODIGO.test(f) &&
      !TESTE.test(f) &&
      !EXEMPLO.test(f)
  )
  const migracoes = todos.filter((f) => /^supabase\/migrations\/[^/]+\.sql$/.test(f))
  const doBanco = todos
    .filter((f) => /^supabase\/[^/]+\.sql$/.test(f) && EXEMPLO.test(f))
    .map((f) => posix.basename(f))
  const violacoes = []

  for (const arquivo of producao) {
    const texto = readFileSync(join(raiz, arquivo), 'utf8')
    const alvos = new Set()
    for (const forma of IMPORTS) {
      for (const [, , alvo] of texto.matchAll(forma)) {
        alvos.add(alvo)
        const alcancado = resolver(raiz, arquivo, alvo)
        if (EXEMPLO.test(alcancado)) violacoes.push(`${arquivo} importa ${alcancado}`)
      }
    }
    for (const [, , nome] of texto.matchAll(TEXTOS)) {
      if (!alvos.has(nome) && NOMEIA_ARQUIVO.test(nome)) {
        violacoes.push(`${arquivo} nomeia o arquivo de exemplo "${nome}"`)
      }
    }
  }

  for (const migracao of migracoes) {
    const texto = readFileSync(join(raiz, migracao), 'utf8')
    if (/\[EXEMPLO\]/i.test(texto)) violacoes.push(`${migracao} traz a marca [EXEMPLO]`)
    const citado = /[\w-]*exemplo[\w-]*\.sql/i.exec(texto)
    if (citado) violacoes.push(`${migracao} cita o arquivo de exemplo ${citado[0]}`)
  }

  let citacoes = 0
  for (const arquivo of todos) {
    if (producao.includes(arquivo) || migracoes.includes(arquivo) || EXEMPLO.test(arquivo)) continue
    const linhas = readFileSync(join(raiz, arquivo), 'utf8').split('\n')
    const citam = linhas.filter((linha) => doBanco.some((nome) => linha.includes(nome)))
    if (citam.length === 0) continue
    citacoes += citam.length
    const permitido =
      QUEM_CARREGA.has(arquivo) ||
      arquivo.startsWith('tests/') ||
      DOCUMENTO.test(arquivo) ||
      (arquivo === 'supabase/config.toml' && citam.every((l) => /^\s*#/.test(l)))
    if (!permitido) violacoes.push(`${arquivo} cita o arquivo de exemplo do banco, fora da lista`)
  }

  return { producao: producao.length, migracoes: migracoes.length, citacoes, violacoes }
}

const relatar = (rotulo, r) =>
  process.stdout.write(
    `${rotulo}: arquivos do caminho de produção lidos: ${r.producao} · migrações: ` +
      `${r.migracoes} · citações do arquivo de exemplo do banco: ${r.citacoes} · ` +
      `violações: ${r.violacoes.length}\n${r.violacoes.map((v) => `  - ${v}\n`).join('')}`
  )

/* ---------- as árvores falsas, numa pasta temporária -------------------------------- */

const temporarias = []
function arvore(arquivos) {
  const raiz = mkdtempSync(join(tmpdir(), 'producao-sem-exemplo-'))
  temporarias.push(raiz)
  for (const [caminho, conteudo] of Object.entries(arquivos)) {
    mkdirSync(dirname(join(raiz, caminho)), { recursive: true })
    writeFileSync(join(raiz, caminho), conteudo)
  }
  return raiz
}
afterAll(() => temporarias.forEach((raiz) => rmSync(raiz, { recursive: true, force: true })))

const LIMPA = {
  'next.config.ts': 'export default {}\n',
  'src/proxy.ts': "import { a } from '@/lib/a'\nexport const b = a\n",
  'src/lib/a.ts': "export const a = 'voce@exemplo.com'\n",
  'src/features/exemplo/dados.ts': 'export const exemplos = []\n',
  'src/features/noticias/dados.test.ts': "import '@/features/exemplo/dados'\n",
  'supabase/dados-de-exemplo.sql': "insert into x values ('[EXEMPLO]');\n",
  'supabase/migrations/0001_base.sql': '-- o dado de exemplo mora fora\ncreate table x ();\n',
  'scripts/banco-local.mjs': "const arquivo = 'supabase/dados-de-exemplo.sql'\n",
  'tests/barreiras/x.test.mjs': "const SEED = 'supabase/dados-de-exemplo.sql'\n",
  'README.md': 'Carregue `supabase/dados-de-exemplo.sql`.\n',
  'supabase/config.toml': '# carrega supabase/dados-de-exemplo.sql por conta própria\n',
}

describe('produção nunca lê dado de exemplo', () => {
  it('a árvore falsa com três violações fica vermelha, nomeando cada uma', () => {
    const r = conferir(
      arvore({
        ...LIMPA,
        'src/features/noticias/noticias-exemplo.ts': 'export const n = []\n',
        'src/features/noticias/dados.ts': "import { n } from './noticias-exemplo'\nexport { n }\n",
        'src/lib/ler.ts':
          "import { readFileSync } from 'node:fs'\n" +
          "export const ler = () => readFileSync('supabase/dados-de-exemplo.sql', 'utf8')\n",
        'supabase/migrations/0002_dados.sql': "insert into x values ('[EXEMPLO] notícia');\n",
      })
    )
    relatar('árvore falsa', r)
    expect(r.violacoes).toEqual([
      'src/features/noticias/dados.ts importa src/features/noticias/noticias-exemplo.ts',
      'src/lib/ler.ts nomeia o arquivo de exemplo "supabase/dados-de-exemplo.sql"',
      'supabase/migrations/0002_dados.sql traz a marca [EXEMPLO]',
    ])
  })

  it('migração que cita o arquivo, e arquivo fora da lista que o cita, ficam vermelhos', () => {
    const r = conferir(
      arvore({
        ...LIMPA,
        'supabase/migrations/0002_carga.sql': '\\i dados-de-exemplo.sql\n',
        'scripts/outro.mjs': "const f = 'supabase/dados-de-exemplo.sql'\n",
        'supabase/config.toml': "[db.seed]\nsql_paths = ['./dados-de-exemplo.sql']\n",
      })
    )
    relatar('árvore falsa, citações', r)
    expect(r.violacoes).toEqual([
      'supabase/migrations/0002_carga.sql cita o arquivo de exemplo dados-de-exemplo.sql',
      'scripts/outro.mjs cita o arquivo de exemplo do banco, fora da lista',
      'supabase/config.toml cita o arquivo de exemplo do banco, fora da lista',
    ])
  })

  it('a árvore falsa limpa fica verde, e conta o que leu', () => {
    const r = conferir(arvore(LIMPA))
    relatar('árvore falsa limpa', r)
    expect(r).toEqual({ producao: 3, migracoes: 1, citacoes: 4, violacoes: [] })
  })

  /* Lê o repositório inteiro: 0,2 s com o disco em cache, 5,5 s sem. Daí os 30 s de limite. */
  it('o repositório fica verde, e diz quanto conferiu', () => {
    const r = conferir(RAIZ)
    relatar('repositório', r)
    expect(r.violacoes).toEqual([])
    expect(r.producao).toBeGreaterThan(50)
    expect(r.migracoes).toBe(17)
    expect(r.citacoes).toBeGreaterThan(0)
  }, 30_000)
})
