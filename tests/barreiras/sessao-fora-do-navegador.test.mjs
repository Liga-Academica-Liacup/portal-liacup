/*
 * @vitest-environment node
 *
 * Nenhum componente de navegador importa a sessão do painel (change entrar-no-painel, 2.2; spec
 * entrada-no-painel: o navegador não fala direto com o serviço de contas).
 *
 * Para quem não programa: um arquivo que começa com 'use client' vai para o navegador, junto com
 * tudo o que ele importa, direto ou por outro arquivo. Este teste segue essas importações e fica
 * vermelho, com o caminho, se alguma chega aos arquivos da sessão ou ao pacote `@supabase/ssr`.
 * Importação só de tipo não conta: ela some na compilação. Arquivo que começa com 'use server'
 * também não: o navegador recebe só o endereço da ação, e nada do que ela importa.
 *
 * O TRATAMENTO DA FOTO também não vai (change imagem-das-noticias, D3): nem ele, nem a biblioteca de imagem.
 */
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, posix } from 'node:path'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'
import { afterAll, describe, expect, it } from 'vitest'

const RAIZ = fileURLToPath(new URL('../../', import.meta.url))
const PROIBIDOS = [
  'src/lib/supabase/cookie-da-sessao.ts',
  'src/lib/supabase/renovar-sessao.ts',
  'src/lib/supabase/sessao.ts',
  'src/lib/supabase/recuperar-senha.ts',
  'src/lib/supabase/guarda-do-painel.ts',
  '@supabase/ssr',
  'src/features/noticias/dados-da-foto.ts',
  'src/lib/utils/tratar-foto.ts',
  'sharp',
]
const CODIGO = /\.[cm]?[jt]sx?$/
const TESTE = /\.(test|spec)\.[cm]?[jt]sx?$/

function arquivosDe(raiz, pasta) {
  return readdirSync(join(raiz, pasta), { withFileTypes: true }).flatMap((entrada) => {
    const caminho = `${pasta}/${entrada.name}`
    if (entrada.isDirectory()) return arquivosDe(raiz, caminho)
    return CODIGO.test(entrada.name) && !TESTE.test(entrada.name) ? [caminho] : []
  })
}

/** O arquivo de `src/` que o import alcança, ou o nome do pacote. */
function resolver(raiz, origem, alvo) {
  let base
  if (alvo.startsWith('@/')) base = `src/${alvo.slice(2)}`
  else if (alvo.startsWith('.')) base = posix.join(posix.dirname(origem), alvo)
  else return alvo
  const fins = ['.ts', '.tsx', '.mts', '.js', '.jsx', '.mjs', '/index.ts', '/index.tsx', '']
  const fim = fins.find((f) => CODIGO.test(base + f) && existsSync(join(raiz, base + f)))
  return fim === undefined ? alvo : base + fim
}

/** Se o arquivo vai para o navegador, e o que ele importa em tempo de execução. */
function ler(raiz, arquivo) {
  const texto = readFileSync(join(raiz, arquivo), 'utf8')
  const fonte = ts.createSourceFile(arquivo, texto, ts.ScriptTarget.Latest, true)
  const alvos = []
  const visitar = (no) => {
    const estatico = ts.isImportDeclaration(no) || ts.isExportDeclaration(no)
    if (estatico && no.moduleSpecifier) {
      const nomes = no.importClause?.namedBindings
      const soTipo =
        no.isTypeOnly ||
        no.importClause?.isTypeOnly ||
        (nomes &&
          ts.isNamedImports(nomes) &&
          !no.importClause.name &&
          nomes.elements.length > 0 &&
          nomes.elements.every((e) => e.isTypeOnly))
      if (!soTipo) alvos.push(no.moduleSpecifier.text)
    }
    if (
      ts.isCallExpression(no) &&
      (no.expression.kind === ts.SyntaxKind.ImportKeyword ||
        no.expression.getText(fonte) === 'require') &&
      no.arguments[0] &&
      ts.isStringLiteralLike(no.arguments[0])
    )
      alvos.push(no.arguments[0].text)
    ts.forEachChild(no, visitar)
  }
  visitar(fonte)
  const primeira = fonte.statements[0]
  const diretiva =
    primeira !== undefined &&
    ts.isExpressionStatement(primeira) &&
    ts.isStringLiteral(primeira.expression) &&
    primeira.expression.text
  return {
    doNavegador: diretiva === 'use client',
    importa: diretiva === 'use server' ? [] : alvos.map((alvo) => resolver(raiz, arquivo, alvo)),
  }
}

function conferir(raiz) {
  const lidos = new Map(arquivosDe(raiz, 'src').map((arquivo) => [arquivo, ler(raiz, arquivo)]))
  const doNavegador = [...lidos].filter(([, { doNavegador }]) => doNavegador).map(([a]) => a)
  const problemas = []
  for (const comeco of doNavegador) {
    const vistos = new Set([comeco])
    const fila = [[comeco]]
    while (fila.length > 0) {
      const caminho = fila.shift()
      for (const alvo of lidos.get(caminho.at(-1))?.importa ?? []) {
        if (vistos.has(alvo)) continue
        vistos.add(alvo)
        if (PROIBIDOS.includes(alvo)) problemas.push([...caminho, alvo].join(' -> '))
        else fila.push([...caminho, alvo])
      }
    }
  }
  return { arquivos: lidos.size, doNavegador: doNavegador.length, problemas }
}

const temporarias = []
function plantar(arquivos) {
  const raiz = mkdtempSync(join(tmpdir(), 'sessao-no-navegador-'))
  temporarias.push(raiz)
  for (const [caminho, conteudo] of Object.entries(arquivos)) {
    mkdirSync(dirname(join(raiz, caminho)), { recursive: true })
    writeFileSync(join(raiz, caminho), conteudo)
  }
  return conferir(raiz)
}
afterAll(() => temporarias.forEach((raiz) => rmSync(raiz, { recursive: true, force: true })))

describe('a sessão do painel não vai para o navegador', () => {
  it('o repositório: nenhum componente de navegador chega a ela', () => {
    for (const proibido of PROIBIDOS.filter((p) => p.startsWith('src/')))
      expect(existsSync(join(RAIZ, proibido)), proibido).toBe(true)
    const r = conferir(RAIZ)
    process.stdout.write(
      `sessão fora do navegador: arquivos lidos: ${r.arquivos} · do navegador: ${r.doNavegador} · ` +
        `problemas: ${r.problemas.length}\n`
    )
    expect(r.problemas).toEqual([])
    expect(r.arquivos).toBeGreaterThan(50)
    expect(r.doNavegador).toBeGreaterThan(0)
  }, 30_000)

  const SESSAO = { 'src/lib/supabase/sessao.ts': 'export const criarSessao = 1\n' }
  it.each([
    [
      'direto',
      { 'src/a.tsx': "'use client'\nimport { criarSessao } from '@/lib/supabase/sessao'" },
    ],
    [
      'o pacote',
      { 'src/a.tsx': "'use client'\nimport { createBrowserClient } from '@supabase/ssr'" },
    ],
    ['a biblioteca de imagem', { 'src/a.tsx': "'use client'\nimport sharp from 'sharp'" }],
    [
      'o tratamento da foto, que a carrega na hora',
      {
        'src/a.tsx': "'use client'\nimport { tratarFoto } from '@/lib/utils/tratar-foto'",
        'src/lib/utils/tratar-foto.ts': "export const tratarFoto = () => import('sharp')",
      },
    ],
    [
      'por outro arquivo',
      {
        'src/a.tsx': "'use client'\nimport './b'",
        'src/b.ts': "export * from './lib/supabase/sessao'",
      },
    ],
    [
      'por import() na hora',
      { 'src/a.tsx': "'use client'\nconst f = () => import('@/lib/supabase/sessao')" },
    ],
    [
      'por um arquivo com o use server fora do topo',
      {
        'src/a.tsx': "'use client'\nimport './b'",
        'src/b.ts': "import './lib/supabase/sessao'\n'use server'",
      },
    ],
  ])('RP-12, vermelho: %s', (_caso, arquivos) => {
    expect(plantar({ ...SESSAO, ...arquivos }).problemas).toHaveLength(1)
  })

  it('importar uma ação do servidor pode', () => {
    const r = plantar({
      ...SESSAO,
      'src/a.tsx': "'use client'\nimport { entrar } from './acoes'",
      'src/acoes.ts': "'use server'\nimport { criarSessao } from '@/lib/supabase/sessao'",
    })
    expect(r).toEqual({ arquivos: 3, doNavegador: 1, problemas: [] })
  })

  it('no servidor pode, e importar só o tipo também', () => {
    const r = plantar({
      ...SESSAO,
      'src/a.tsx': "import { criarSessao } from '@/lib/supabase/sessao'",
      'src/b.tsx': "'use client'\nimport type { X } from '@/lib/supabase/sessao'",
      'src/c.tsx': "'use client'\nimport { type X } from '@/lib/supabase/sessao'",
    })
    expect(r).toEqual({ arquivos: 4, doNavegador: 2, problemas: [] })
  })
})
