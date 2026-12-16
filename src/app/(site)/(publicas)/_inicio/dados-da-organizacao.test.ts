import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { afterAll, describe, expect, it } from 'vitest'
import { montarDadosDaOrganizacao, serializarDados } from './dados-da-organizacao'

/*
 * Confere cada valor dos dados estruturados da inicial contra o documento de
 * conteúdo (preparar-lancamento, tarefa 4.2; spec seo, "Os dados da
 * inicial"). Lê o docs/conteudo-institucional.md de verdade, seção 1: valor
 * trocado no código, ou no documento, deixa o teste vermelho, nomeando o
 * campo e os dois valores. O endereço do site vem do PADROES-DE-CODIGO.md,
 * seção 11.1, onde o canônico é decidido.
 *
 * Imprime, no fim, quantos campos conferiu (RP-12).
 */
const RAIZ = process.cwd()
const CONTEUDO = readFileSync(join(RAIZ, 'docs/conteudo-institucional.md'), 'utf8')
const PADROES = readFileSync(join(RAIZ, 'docs/PADROES-DE-CODIGO.md'), 'utf8')

/** O texto da segunda coluna da linha da tabela da seção 1 com este campo. */
function celulaDaSecao1(campo: string): string {
  const secao = CONTEUDO.split(/^## /m).find((parte) => parte.startsWith('1. Identidade'))
  const linha = secao
    ?.split('\n')
    .find((texto) => new RegExp(`^\\|\\s*${campo}\\s*\\|`).test(texto))
  const celula = linha?.split('|')[2]
  if (celula === undefined) throw new Error(`A linha "${campo}" não está na seção 1 do documento.`)
  return celula.trim()
}

/** Tira o negrito e o código do Markdown: "**`@liacup.unb`** — confirmado" vira "@liacup.unb — confirmado". */
function semMarcacao(texto: string): string {
  return texto.replace(/[*`]/g, '')
}

const camposConferidos: string[] = []

function conferir(campo: string, noJsonLd: unknown, noDocumento: unknown) {
  expect(
    noJsonLd,
    `campo "${campo}": no JSON-LD "${String(noJsonLd)}", no documento "${String(noDocumento)}"`
  ).toEqual(noDocumento)
  camposConferidos.push(campo)
}

describe('dados estruturados da inicial', () => {
  const dados = montarDadosDaOrganizacao()

  it('são do tipo organização, no vocabulário schema.org', () => {
    conferir('@context', dados['@context'], 'https://schema.org')
    conferir('@type', dados['@type'], 'Organization')
  })

  it('têm o nome e a sigla do documento', () => {
    conferir('name', dados.name, celulaDaSecao1('Nome'))
    conferir('alternateName', dados.alternateName, celulaDaSecao1('Sigla'))
  })

  it('têm o e-mail e o Instagram do documento', () => {
    conferir('email', dados.email, semMarcacao(celulaDaSecao1('E-mail')))
    const arroba = /@([a-z0-9._]+)/.exec(semMarcacao(celulaDaSecao1('Instagram')))?.[1]
    conferir('sameAs', dados.sameAs, [`https://www.instagram.com/${arroba}/`])
  })

  it('têm o endereço do site decidido nos padrões, seção 11.1', () => {
    const endereco = /montado a partir de `metadataBase` com `([^`]+)`/.exec(PADROES)?.[1]
    conferir('url', dados.url, endereco)
  })

  it('têm a Universidade de Brasília como organização da qual a liga faz parte', () => {
    expect(celulaDaSecao1('Vínculo')).toMatch(/da UnB$/)
    expect(semMarcacao(celulaDaSecao1('Nome e marca da UnB'))).toMatch(/^Uso autorizado/)
    expect(CONTEUDO).toContain(dados.parentOrganization.name)
    conferir('parentOrganization', dados.parentOrganization, {
      '@type': 'CollegeOrUniversity',
      name: 'Universidade de Brasília',
    })
  })

  it('não deixam nenhum valor fechar a tag do script', () => {
    const texto = serializarDados({ ...dados, name: '</script><script>alert(1)</script>' })
    expect(texto).not.toContain('<')
    expect(JSON.parse(texto).name).toBe('</script><script>alert(1)</script>')
  })

  afterAll(() => {
    process.stdout.write(
      `Campos do JSON-LD conferidos contra o documento: ${camposConferidos.length} ` +
        `(${camposConferidos.join(', ')})\n`
    )
  })
})
