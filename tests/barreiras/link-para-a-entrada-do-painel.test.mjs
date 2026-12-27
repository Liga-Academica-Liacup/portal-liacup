/*
 * @vitest-environment node
 *
 * Nenhum `<Link>` do painel busca a tela de entrada antes do toque (change entrar-no-painel, 4.2).
 *
 * Para quem não programa: o `<Link>` do Next pede a página de destino assim que ele aparece na tela,
 * antes de alguém tocar nele. E pedir a tela de entrada apaga a sessão (src/lib/supabase/
 * renovar-sessao.ts). Um link desses dentro do painel desconectaria a pessoa sem ela fazer nada. Por
 * isso ele precisa de `prefetch={false}`, e este teste fica vermelho, com o arquivo e a linha, se um
 * aparecer sem.
 *
 * O QUE SE LÊ: todo `<Link>` de `next/link` em `src/`, com qualquer nome, menos nos arquivos de teste.
 *   - o destino é a entrada, escrita ou pela constante ENDERECO_DA_ENTRADA: precisa do
 *     `prefetch={false}`, em qualquer arquivo do site;
 *   - nos arquivos do painel, o destino que não dá para ler (uma variável, uma função, `{...props}`)
 *     também precisa: ele pode ser a entrada.
 *
 * LIMITE: `router.prefetch(...)` e um componente que esconde o `<Link>` fora das pastas do painel não
 * são vistos.
 */
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'
import { afterAll, describe, expect, it } from 'vitest'

const RAIZ = fileURLToPath(new URL('../../', import.meta.url))
const CODIGO = /\.[cm]?[jt]sx$/
const TESTE = /\.(test|spec)\.[cm]?[jt]sx?$/
const DO_PAINEL = /^src\/(?:app\/(?:.*\/)?\(painel\)|features\/entrada)\//
const CONSTANTES = { ENDERECO_DA_ENTRADA: '/painel/entrar', ENDERECO_DO_PAINEL: '/painel' }
const ENTRADA = /^\/painel\/entrar(?:[/?#]|$)/

function arquivosDe(raiz, pasta) {
  return readdirSync(join(raiz, pasta), { withFileTypes: true }).flatMap((entrada) => {
    const caminho = `${pasta}/${entrada.name}`
    if (entrada.isDirectory()) return arquivosDe(raiz, caminho)
    return CODIGO.test(entrada.name) && !TESTE.test(entrada.name) ? [caminho] : []
  })
}

/** O texto de um destino, ou null se só se sabe ao rodar. */
function texto(no) {
  if (!no) return null
  if (ts.isStringLiteralLike(no)) return no.text
  if (ts.isIdentifier(no)) return CONSTANTES[no.text] ?? null
  if (ts.isJsxExpression(no) || ts.isParenthesizedExpression(no) || ts.isAsExpression(no))
    return texto(no.expression)
  if (ts.isBinaryExpression(no) && no.operatorToken.kind === ts.SyntaxKind.PlusToken)
    return juntar([texto(no.left), texto(no.right)])
  if (ts.isTemplateExpression(no))
    return juntar([
      no.head.text,
      ...no.templateSpans.flatMap((t) => [texto(t.expression), t.literal.text]),
    ])
  return null
}
/** Basta o começo para saber que é a entrada: `/painel/entrar?x=${y}`. */
function juntar(partes) {
  const fim = partes.indexOf(null)
  if (fim === -1) return partes.join('')
  const comeco = partes.slice(0, fim).join('')
  return ENTRADA.test(comeco) ? comeco : null
}

function conferir(raiz) {
  const r = { arquivos: 0, links: 0, paraAEntrada: 0, problemas: [] }
  for (const arquivo of arquivosDe(raiz, 'src')) {
    const fonte = ts.createSourceFile(
      arquivo,
      readFileSync(join(raiz, arquivo), 'utf8'),
      ts.ScriptTarget.Latest,
      true
    )
    r.arquivos += 1
    const nome = fonte.statements.find(
      (i) => ts.isImportDeclaration(i) && i.moduleSpecifier.text === 'next/link'
    )?.importClause?.name?.text
    if (!nome) continue
    const visitar = (no) => {
      const abre = ts.isJsxOpeningElement(no) || ts.isJsxSelfClosingElement(no)
      if (abre && no.tagName.getText(fonte) === nome) {
        r.links += 1
        const atributos = no.attributes.properties
        const valorDe = (qual) =>
          atributos.findLast((a) => ts.isJsxAttribute(a) && a.name.getText(fonte) === qual)
            ?.initializer
        const espalha = atributos.some(ts.isJsxSpreadAttribute)
        const destino = valorDe('href') ? texto(valorDe('href')) : null
        const ehAEntrada = destino !== null && ENTRADA.test(destino)
        if (ehAEntrada) r.paraAEntrada += 1
        const incerto = DO_PAINEL.test(arquivo) && (destino === null || espalha)
        const semBusca = valorDe('prefetch')?.expression?.kind === ts.SyntaxKind.FalseKeyword
        /* Um `{...props}` depois do atributo poderia trocá-lo. */
        const vale = semBusca && !ts.isJsxSpreadAttribute(atributos.at(-1))
        if ((ehAEntrada || incerto) && !vale) {
          const linha = fonte.getLineAndCharacterOfPosition(no.getStart(fonte)).line + 1
          const motivo = ehAEntrada ? 'para a tela de entrada' : 'com destino que não dá para ler'
          r.problemas.push(`${arquivo}:${linha} <${nome}> ${motivo}, sem prefetch={false}`)
        }
      }
      ts.forEachChild(no, visitar)
    }
    visitar(fonte)
  }
  return r
}

const temporarias = []
function plantar(arquivos) {
  const raiz = mkdtempSync(join(tmpdir(), 'link-para-a-entrada-'))
  temporarias.push(raiz)
  for (const [caminho, conteudo] of Object.entries(arquivos)) {
    mkdirSync(dirname(join(raiz, caminho)), { recursive: true })
    writeFileSync(join(raiz, caminho), conteudo)
  }
  return conferir(raiz)
}
afterAll(() => temporarias.forEach((raiz) => rmSync(raiz, { recursive: true, force: true })))

const PAGINA = 'src/app/(painel)/painel/page.tsx'
const link = (atributos) =>
  `import Link from 'next/link'\nexport default () => <Link ${atributos}>x</Link>\n`

describe('nenhum <Link> busca a tela de entrada antes do toque', () => {
  it('o repositório', () => {
    const r = conferir(RAIZ)
    process.stdout.write(
      `arquivos lidos: ${r.arquivos} · <Link>: ${r.links} · para a entrada: ${r.paraAEntrada} · ` +
        `problemas: ${r.problemas.length}\n`
    )
    expect(r.problemas).toEqual([])
    expect(r.links).toBeGreaterThan(5)
  })

  it.each([
    ['escrito', 'href="/painel/entrar"'],
    ['entre chaves, com busca', "href={'/painel/entrar?de=x'}"],
    ['pela constante', 'href={ENDERECO_DA_ENTRADA}'],
    ['montado', 'href={`${ENDERECO_DO_PAINEL}/entrar`}'],
    ['montado, com um pedaço que não se lê', 'href={`/painel/entrar?de=${x}`}'],
    ['somado', "href={ENDERECO_DO_PAINEL + '/entrar'}"],
    ['com prefetch ligado', 'href="/painel/entrar" prefetch'],
    ['com prefetch de uma variável', 'href="/painel/entrar" prefetch={busca}'],
    ['com os atributos espalhados depois', 'href="/painel/entrar" prefetch={false} {...props}'],
    ['com destino que não dá para ler', 'href={destino}'],
    ['com tudo espalhado', '{...props}'],
  ])('RP-12, no painel, %s: reprova', (_caso, atributos) => {
    const { problemas } = plantar({ [PAGINA]: link(atributos) })
    expect(problemas).toHaveLength(1)
    expect(problemas[0]).toContain(`${PAGINA}:2 <Link>`)
  })

  it('RP-12: com outro nome, ou fora do painel, também reprova', () => {
    const outro =
      'import Ir from \'next/link\'\nexport const A = () => <Ir href="/painel/entrar" />\n'
    const r = plantar({
      'src/features/entrada/componentes/A.tsx': outro,
      'src/componentes/B.tsx': link('href="/painel/entrar"'),
    })
    expect(r.problemas).toHaveLength(2)
  })

  it('passam: com prefetch={false}, para outro lugar, e o <a>, que não busca nada', () => {
    const r = plantar({
      [PAGINA]: link('prefetch={false} href="/painel/entrar"'),
      'src/app/(painel)/painel/b/page.tsx': link('href={destino} prefetch={false}'),
      'src/app/(painel)/painel/c/page.tsx': link('href="/"'),
      'src/app/(painel)/painel/d/page.tsx': link('href="/painel/entradas"'),
      'src/app/(site)/page.tsx': link('href={destino}'),
      'src/features/entrada/E.tsx': 'export const E = () => <a href="/painel/entrar">x</a>\n',
    })
    expect(r).toEqual({ arquivos: 6, links: 5, paraAEntrada: 1, problemas: [] })
  })
})
