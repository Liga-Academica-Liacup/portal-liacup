// @vitest-environment node
/*
 * A TROCA DO ANO NO RETRATO DA R1 (change estado-das-inscricoes, Q7 (a)), com os retratos de verdade: só o ano da
 * linha "©" muda, e toda outra diferença da página continua a aparecer.
 */
import { readdirSync, readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import { comOAnoDoRodape } from '../e2e/ano-do-rodape'

const PASTA = 'tests/e2e/retrato-da-r1/'
const arvores = readdirSync(PASTA)
  .filter((nome) => nome.startsWith('publicado-'))
  .flatMap((nome) => {
    const { paginas } = JSON.parse(readFileSync(PASTA + nome, 'utf8')) as {
      paginas: Record<string, { arvore: string }>
    }
    return Object.values(paginas).map(({ arvore }) => arvore)
  })
const GRAVADO = '© 2026 LIACUP'
const inicial = arvores.find((arvore) => arvore.includes('2026 ano de fundação')) ?? ''
const esperada = (arvore: string, ano: number) => {
  const lida = comOAnoDoRodape(arvore, ano)
  return 'arvore' in lida ? lida.arvore : lida.problema
}

it('nas seis páginas das sete larguras, muda só o ano do "©", e nenhum outro 2026', () => {
  expect(arvores).toHaveLength(6 * 7)
  for (const arvore of arvores) {
    const partes = arvore.split(GRAVADO)
    expect(partes).toHaveLength(2)
    expect(esperada(arvore, 2031)).toBe(partes.join('© 2031 LIACUP'))
    expect(esperada(arvore, 2026)).toBe(arvore)
  }
  expect(esperada(inicial, 2031)).toContain('2026 ano de fundação')
})

it.each([
  ['o ano errado', GRAVADO, '© 2030 LIACUP'],
  ['o ano que ficou no do retrato', GRAVADO, GRAVADO],
  ['sem o ano', GRAVADO, '© LIACUP'],
  ['outra palavra na mesma linha', GRAVADO, '© 2031 LIGA'],
  ['outra linha', '2026 ano de fundação', '2031 ano de fundação'],
])('a página com %s continua diferente do retrato', (_caso, de, para) => {
  const certa = inicial.replace(GRAVADO, '© 2031 LIACUP')
  expect(esperada(inicial, 2031)).toBe(certa)
  const pagina = de === GRAVADO ? inicial.replace(de, para) : certa.replace(de, para)
  expect(pagina).not.toBe(certa)
  expect(esperada(inicial, 2031)).not.toBe(pagina)
})

it.each([
  ['sem a linha', inicial.replace('©', ''), 'o retrato tem 0 linhas "©", e precisa ter 1'],
  ['com duas', `${inicial}\n  - text: ${GRAVADO}`, 'o retrato tem 2 linhas "©", e precisa ter 1'],
  ['sem o ano', inicial.replace(GRAVADO, '© LIACUP'), 'a linha "©" do retrato não tem o ano'],
  [
    'com ela fora do rodapé',
    inicial.replace('- contentinfo:', '- main:'),
    'a linha "©" do retrato não está no rodapé',
  ],
])('um retrato %s é falha, e não comparação pulada', (_caso, arvore, problema) => {
  expect(arvore).not.toBe(inicial)
  expect(comOAnoDoRodape(arvore, 2031)).toEqual({ problema: expect.stringContaining(problema) })
})
