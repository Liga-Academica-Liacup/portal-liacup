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
 *   - o destino é a entrada: precisa do `prefetch={false}`, em qualquer arquivo do site. Ela se
 *     reconhece escrita (`/entrar` e, na prévia, `/painel/entrar`) e por
 *     `enderecosDoPainel(...).entrada` ou `.entradaComAviso`, com o lado vindo de onde vier: direto,
 *     guardado numa variável ou desmontado com `{ entrada }` (change enderecos-do-painel, D3 e D8);
 *   - nos arquivos do painel, o destino que não dá para ler (uma variável, uma função, `{...props}`)
 *     também precisa: ele pode ser a entrada.
 *
 * LIMITE: `router.prefetch(...)`, um componente que esconde o `<Link>` fora das pastas do painel e um
 * endereço que vem de outro arquivo sem ser pela função não são vistos.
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
const ENTRADA = /^(?:\/painel)?\/entrar(?:[/?#]|$)/
/** A função que diz os endereços das telas, e os campos dela que levam à entrada. */
const FUNCAO = 'enderecosDoPainel'
const CAMPOS_DA_ENTRADA = { entrada: '/entrar', entradaComAviso: '/entrar?aviso=' }

function arquivosDe(raiz, pasta) {
  return readdirSync(join(raiz, pasta), { withFileTypes: true }).flatMap((entrada) => {
    const caminho = `${pasta}/${entrada.name}`
    if (entrada.isDirectory()) return arquivosDe(raiz, caminho)
    return CODIGO.test(entrada.name) && !TESTE.test(entrada.name) ? [caminho] : []
  })
}

/** Cada nome do arquivo e o que ele guarda: um valor inteiro ou um campo de outro. */
function lerNomes(fonte) {
  const nomes = new Map()
  const funcoes = new Set([FUNCAO])
  const anotar = (nome, guardado) => nomes.set(nome, [...(nomes.get(nome) ?? []), guardado])
  const visitar = (no) => {
    if (ts.isImportSpecifier(no) && no.propertyName?.text === FUNCAO) funcoes.add(no.name.text)
    if (ts.isVariableDeclaration(no) && no.initializer) {
      if (ts.isIdentifier(no.name)) anotar(no.name.text, { valor: no.initializer })
      else
        for (const parte of no.name.elements)
          if (ts.isBindingElement(parte) && ts.isIdentifier(parte.name))
            anotar(parte.name.text, {
              de: no.initializer,
              campo: (parte.propertyName ?? parte.name).text,
            })
    }
    const troca = ts.isBinaryExpression(no) && no.operatorToken.kind === ts.SyntaxKind.EqualsToken
    if (troca && ts.isIdentifier(no.left)) anotar(no.left.text, { valor: no.right })
    ts.forEachChild(no, visitar)
  }
  visitar(fonte)
  return { nomes, funcoes }
}

const EMBRULHOS = [
  ts.isJsxExpression,
  ts.isParenthesizedExpression,
  ts.isAsExpression,
  ts.isSatisfiesExpression,
  ts.isNonNullExpression,
  ts.isAwaitExpression,
]
const abrir = (no) => (no && EMBRULHOS.some((eh) => eh(no)) ? abrir(no.expression) : no)

/** Como se lê um destino num arquivo: o texto dele, ou null se só se sabe ao rodar. */
function leitorDe(fonte) {
  const { nomes, funcoes } = lerNomes(fonte)
  let peloNome = false
  /** O que um nome guarda, sem se perder num que aponta para si mesmo. */
  const guardados = (no, vistos) =>
    ts.isIdentifier(no) && !vistos.has(no.text) ? (nomes.get(no.text) ?? []) : []

  /** Diz se é o objeto que a função devolve. */
  function saoOsEnderecos(cru, vistos = new Set()) {
    const no = abrir(cru)
    if (!no) return false
    if (ts.isCallExpression(no)) {
      const chamada = abrir(no.expression)
      return ts.isIdentifier(chamada)
        ? funcoes.has(chamada.text)
        : ts.isPropertyAccessExpression(chamada) && chamada.name.text === FUNCAO
    }
    const daqui = guardados(no, vistos)
    return daqui.some(({ valor }) => valor && saoOsEnderecos(valor, new Set(vistos).add(no.text)))
  }
  /** De vários valores possíveis, a entrada, se um deles for ela. */
  const aEntradaDe = (textos) => textos.find((t) => t !== null && ENTRADA.test(t)) ?? null

  function texto(cru, vistos = new Set()) {
    const no = abrir(cru)
    if (!no) return null
    const ler = (outro) => texto(outro, vistos)
    if (ts.isStringLiteralLike(no)) return no.text
    if (ts.isIdentifier(no)) {
      if (no.text in CONSTANTES) return CONSTANTES[no.text]
      const depois = new Set(vistos).add(no.text)
      const textos = guardados(no, vistos).map(({ valor, de, campo }) => {
        if (valor) return texto(valor, depois)
        return saoOsEnderecos(de) ? (CAMPOS_DA_ENTRADA[campo] ?? null) : null
      })
      if (textos.length > 0) peloNome = true
      return aEntradaDe(textos) ?? (textos.length === 1 ? textos[0] : null)
    }
    if (ts.isPropertyAccessExpression(no))
      return saoOsEnderecos(no.expression) ? (CAMPOS_DA_ENTRADA[no.name.text] ?? null) : null
    if (ts.isElementAccessExpression(no)) {
      if (!saoOsEnderecos(no.expression)) return null
      /* Com o campo escolhido ao rodar, pode ser ela. */
      const campo = ts.isStringLiteralLike(no.argumentExpression) && no.argumentExpression.text
      return campo === false ? CAMPOS_DA_ENTRADA.entrada : (CAMPOS_DA_ENTRADA[campo] ?? null)
    }
    if (ts.isConditionalExpression(no)) return aEntradaDe([ler(no.whenTrue), ler(no.whenFalse)])
    if (ts.isObjectLiteralExpression(no)) {
      const caminho = no.properties.find((p) => p.name?.getText(fonte) === 'pathname')
      return aEntradaDe([ler(caminho?.initializer)])
    }
    if (ts.isBinaryExpression(no)) {
      const lados = [ler(no.left), ler(no.right)]
      if (no.operatorToken.kind === ts.SyntaxKind.PlusToken) return juntar(lados)
      return aEntradaDe(lados)
    }
    if (ts.isTemplateExpression(no))
      return juntar([
        no.head.text,
        ...no.templateSpans.flatMap((t) => [ler(t.expression), t.literal.text]),
      ])
    return null
  }

  return (no) => {
    peloNome = false
    const lido = texto(no)
    /* O que veio de uma variável e não é a entrada continua sendo um destino que não se lê. */
    return peloNome && !(lido !== null && ENTRADA.test(lido)) ? null : lido
  }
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
    const lerDestino = leitorDe(fonte)
    const visitar = (no) => {
      const abre = ts.isJsxOpeningElement(no) || ts.isJsxSelfClosingElement(no)
      if (abre && no.tagName.getText(fonte) === nome) {
        r.links += 1
        const atributos = no.attributes.properties
        const valorDe = (qual) =>
          atributos.findLast((a) => ts.isJsxAttribute(a) && a.name.getText(fonte) === qual)
            ?.initializer
        const espalha = atributos.some(ts.isJsxSpreadAttribute)
        const destino = valorDe('href') ? lerDestino(valorDe('href')) : null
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
    /* Zero diria que a forma de escrever o endereço mudou e que este teste não a conhece. */
    expect(r.paraAEntrada).toBeGreaterThanOrEqual(1)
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

  /*
   * AS FORMAS DA change enderecos-do-painel (D8): `/entrar` escrito, a função no servidor e o contexto no
   * navegador, cada uma dentro e fora das pastas do painel.
   */
  const NO_SERVIDOR = 'enderecosDoPainel(await ladoDestePedido())'
  const NO_NAVEGADOR = 'enderecosDoPainel(useLadoDoPainel())'
  const DA_CHANGE = [
    ['/entrar escrito', '', 'href="/entrar"'],
    ['/entrar com busca', '', "href={'/entrar?aviso=x'}"],
    ['/entrar montado', '', 'href={`/entrar?de=${x}`}'],
    ['num objeto', '', "href={{ pathname: '/entrar' }}"],
    ['/entrar numa variável', "const destino = '/entrar'", 'href={destino}'],
    ['por uma escolha', '', "href={previa ? '/x' : '/entrar'}"],
    ...[
      ['pela função', NO_SERVIDOR],
      ['pelo contexto', NO_NAVEGADOR],
      ['com o lado numa variável', 'enderecosDoPainel(lado)'],
    ].flatMap(([nome, chamada]) => [
      [`${nome}, direto`, '', `href={(${chamada}).entrada}`],
      [`${nome}, direto, com aviso`, '', `href={${chamada}.entradaComAviso}`],
      [`${nome}, por variável`, `const telas = ${chamada}`, 'href={telas.entrada}'],
      [`${nome}, por variável do endereço`, `const ir = ${chamada}.entrada`, 'href={ir}'],
      [`${nome}, desmontado`, `const { entrada } = ${chamada}`, 'href={entrada}'],
      [
        `${nome}, desmontado com outro nome`,
        `const { entradaComAviso: ir } = ${chamada}`,
        'href={ir}',
      ],
      [
        `${nome}, desmontado de uma variável`,
        `const telas = ${chamada}\n  const { entrada } = telas`,
        'href={entrada}',
      ],
      [`${nome}, com busca`, '', `href={\`\${${chamada}.entrada}?de=x\`}`],
      [`${nome}, com o campo entre colchetes`, '', `href={${chamada}['entrada']}`],
      [`${nome}, com o campo escolhido ao rodar`, '', `href={${chamada}[qual]}`],
    ]),
  ]
  const comCorpo = (corpo, atributos) =>
    `import Link from 'next/link'\nexport default async function P() {\n  ${corpo}\n` +
    `  return <Link ${atributos}>x</Link>\n}\n`

  it.each(DA_CHANGE)(
    'RP-12, dentro e fora do painel, %s: reprova, e com prefetch={false} passa',
    (_caso, corpo, atributos) => {
      for (const arquivo of [PAGINA, 'src/componentes/ui/B.tsx']) {
        const sem = plantar({ [arquivo]: comCorpo(corpo, atributos) })
        expect(sem.problemas, arquivo).toHaveLength(1)
        expect(sem.problemas[0]).toContain('para a tela de entrada, sem prefetch={false}')
        const com = plantar({ [arquivo]: comCorpo(corpo, `${atributos} prefetch={false}`) })
        expect(com, arquivo).toEqual({ arquivos: 1, links: 1, paraAEntrada: 1, problemas: [] })
      }
    }
  )

  it('RP-12: a função importada com outro nome também reprova', () => {
    const texto =
      "import { enderecosDoPainel as telas } from '@/lib/utils/painel-publicado'\n" +
      link('href={telas(lado).entrada}')
    expect(plantar({ 'src/componentes/B.tsx': texto }).problemas).toHaveLength(1)
  })

  it('as outras telas não são a entrada: no painel, continuam sem se ler; fora dele, passam', () => {
    for (const [corpo, atributos] of [
      ['', `href={${NO_NAVEGADOR}.pedido}`],
      [`const { troca } = ${NO_NAVEGADOR}`, 'href={troca}'],
      ["const destino = '/entradas'", 'href={destino}'],
    ]) {
      const { problemas } = plantar({ [PAGINA]: comCorpo(corpo, atributos) })
      expect(problemas, atributos).toHaveLength(1)
      expect(problemas[0]).toContain('com destino que não dá para ler')
      const fora = plantar({ 'src/componentes/B.tsx': comCorpo(corpo, atributos) })
      expect(fora, atributos).toMatchObject({ links: 1, paraAEntrada: 0, problemas: [] })
    }
  })
})
