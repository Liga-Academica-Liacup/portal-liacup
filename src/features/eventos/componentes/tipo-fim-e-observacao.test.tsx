/*
 * O TIPO, O FIM E A OBSERVAÇÃO NO SITE (change publicar-eventos, D1): as 16 combinações deles com o link de inscrição, nas
 * duas abas de /eventos e na inicial. O CSS não roda no jsdom: o que é dele se confere no texto, e a medida, no navegador.
 */
import { readFileSync } from 'node:fs'
import { render, screen, within } from '@testing-library/react'
import type { ReactNode } from 'react'
import { afterAll, describe, expect, it } from 'vitest'
import type { EventoPublico, LadoDaAgenda } from '../tipos'
import { CartaoDoEvento } from './CartaoDoEvento'
import { LinhaDoEvento } from './LinhaDoEvento'

const SEM_NADA: EventoPublico = {
  id: 'a',
  titulo: 'Um título',
  tipo: null,
  descricao: null,
  dataEvento: '2027-08-22T22:00:00+00:00',
  dataFim: null,
  local: 'Auditório',
  observacao: null,
  inscricaoUrl: null,
}
const COM = {
  tipo: { tipo: 'Roda de conversa' },
  fim: { dataFim: '2027-08-23T00:00:00+00:00' },
  observacao: { observacao: 'Aberto ao público' },
  link: { inscricaoUrl: 'https://example.com/i' },
}
type Parte = keyof typeof COM
const PARTES = Object.keys(COM) as Parte[]
const COMBINACOES = Array.from({ length: 2 ** PARTES.length }, (_, n) =>
  PARTES.filter((_parte, i) => n & (1 << i))
)
const eventoCom = (partes: readonly Parte[], resto: Partial<EventoPublico> = {}) =>
  Object.assign({}, SEM_NADA, ...partes.map((parte) => COM[parte]), resto) as EventoPublico

type Lugar = readonly [string, (evento: EventoPublico) => ReactNode, LadoDaAgenda, boolean]
const LUGARES: readonly Lugar[] = [
  ['/eventos, "Próximos"', (e) => <CartaoDoEvento evento={e} lado="proximos" />, 'proximos', true],
  [
    '/eventos, "Anteriores"',
    (e) => <CartaoDoEvento evento={e} lado="anteriores" />,
    'anteriores',
    true,
  ],
  ['a inicial', (e) => <LinhaDoEvento evento={e} lado="proximos" />, 'proximos', false],
  [
    'os últimos da inicial',
    (e) => <LinhaDoEvento evento={e} lado="anteriores" />,
    'anteriores',
    false,
  ],
]

let medidas = 0
afterAll(() => {
  process.stdout.write(`Combinações de tipo, fim, observação e link: ${medidas}\n`)
  expect(medidas).toBe(64)
})

/** O que o leitor de tela ouve, na ordem: o texto, menos o que está fora da leitura. */
const ouvido = (raiz: Element) => {
  const copia = raiz.cloneNode(true) as Element
  for (const mudo of copia.querySelectorAll('[aria-hidden="true"]')) mudo.remove()
  return copia.textContent
}

describe.each(LUGARES)('%s', (_, desenhar, lado, ehCartao) => {
  it.each(COMBINACOES.map((partes) => [partes.join(', ') || 'nada', partes] as const))(
    'com %s: só o que existe, na ordem da tela, sem nada vazio',
    (_nome, partes) => {
      const { container } = render(desenhar(eventoCom(partes)))
      const tem = (parte: Parte) => partes.includes(parte)
      const comLink = tem('link') && lado === 'proximos'
      const horas = tem('fim') ? 'das 19h00 às 21h00' : '19h00'
      const titulo = comLink ? 'Um título (abre em nova aba)' : 'Um título'
      const inscricao = comLink ? ['Inscrição prévia'] : []
      const tipo = tem('tipo') ? ['Roda de conversa'] : []
      const esperado = ehCartao
        ? [
            ...tipo,
            titulo,
            'Auditório',
            horas,
            ...(tem('observacao') ? ['Aberto ao público'] : []),
            ...inscricao,
          ]
        : [titulo, `Auditório · ${horas}`, ...tipo, ...inscricao]
      const partesLidas = [...container.querySelectorAll('h2, h3, p')]
      expect(partesLidas.map(ouvido)).toEqual(esperado)

      const cartao = screen.getByRole('article')
      expect(cartao.textContent?.includes('19h00 – 21h00')).toBe(tem('fim'))
      /* O ícone do link é um desenho: não tem texto. */
      const vazios = [...cartao.querySelectorAll('*')].filter(
        (e) => !e.textContent?.trim() && !e.closest('svg') && !e.querySelector('svg')
      )
      expect(vazios).toEqual([])
      expect(within(cartao).queryAllByRole('link')).toHaveLength(comLink ? 1 : 0)
      medidas += 1
    }
  )
})

const FORA_DO_CERTO: [string, Partial<EventoPublico>, string | null][] = [
  ['em outro dia', { dataFim: '2027-08-23T15:00:00+00:00' }, '19h00'],
  ['antes do início', { dataFim: '2027-08-22T20:00:00+00:00' }, '19h00'],
  ['que não é uma data', { dataFim: 'infinity' }, '19h00'],
  [
    'sem hora de início',
    { dataEvento: '2027-08-22T03:00:00Z', dataFim: '2027-08-22T23:00:00Z' },
    null,
  ],
]
it.each(FORA_DO_CERTO)('um fim %s: só o que é certo', (_, extra, hora) => {
  for (const [, desenhar] of LUGARES) {
    const { unmount } = render(desenhar(eventoCom([], extra)))
    const horas = screen.getByRole('article').textContent?.match(/\d\dh\d\d/g) ?? []
    expect(horas).toEqual(hora ? [hora] : [])
    unmount()
  }
})

it('o intervalo não se parte, nem ao lado de um local comprido', () => {
  for (const [, desenhar] of LUGARES) {
    const { unmount } = render(desenhar(eventoCom(['fim'], { local: 'Auditório '.repeat(16) })))
    expect(screen.getByText('19h00 – 21h00').className).toContain('intervalo')
    unmount()
  }
  const css = readFileSync('src/features/eventos/componentes/HorasDoEvento.module.css', 'utf8')
  expect(css).toMatch(/\.intervalo \{\s*white-space: nowrap;\s*\}/)
})

it('na inicial, o tipo comprido quebra dentro da largura das etiquetas; no celular, na da linha', () => {
  const css = readFileSync('src/features/eventos/componentes/LinhaDoEvento.module.css', 'utf8')
  const [noComputador = '', noCelular = ''] = css.split('@media (max-width: 768px)')
  expect(noComputador).toMatch(
    /\.etiquetas \{[^}]*max-width: var\(--largura-maxima-das-etiquetas-da-agenda\)/
  )
  expect(noCelular).toMatch(/\.etiquetas \{\s*max-width: none;/)
})

it('na inicial, "local · hora" é um texto só: partido, o navegador desenha as letras em outro lugar', () => {
  render(<LinhaDoEvento evento={SEM_NADA} lado="proximos" />)
  expect(screen.getByText('Auditório · 19h00').childNodes).toHaveLength(1)
})
