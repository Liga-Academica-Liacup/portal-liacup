/* O QUE CADA FAIXA DIZ EM CADA ESTADO (change estado-das-inscricoes, D6 e D9). Nas páginas, src/app/(site)/(publicas)/inscricoes-nas-paginas.test.tsx. */
import { describe, expect, it } from 'vitest'
import { INSCRICOES_FECHADAS } from './regras-das-inscricoes'
import {
  etapasDaPagina,
  etapasDoCronograma,
  textosDaInicial,
  textosDaPagina,
} from './textos-das-inscricoes'
import type { SituacaoDasInscricoes } from './tipos'

const datas = {
  inicio: '2026-12-14',
  fim: '2027-01-08',
  fim_hora: '23:59',
  entrevistas_inicio: '2027-01-11',
  entrevistas_fim: '2027-01-15',
  resultado: '2027-01-18',
}
const ESTADOS: readonly SituacaoDasInscricoes[] = [
  INSCRICOES_FECHADAS,
  { estado: 'marcado', datas },
  { estado: 'aberto', datas, formulario: 'https://forms.gle/a' },
  { estado: 'encerrado', datas },
  { estado: 'indisponivel' },
]
const DESCONHECIDO = { estado: 'adiado' } as unknown as SituacaoDasInscricoes

describe.each([
  ['a página', textosDaPagina],
  ['a inicial', textosDaInicial],
] as const)('%s', (_, textos) => {
  it('o selo de cada estado, e nenhum quando não se sabe', () => {
    expect(ESTADOS.map((um) => textos(um).selo?.slice(0, 19) ?? null)).toEqual(
      [
        'Inscrições fechadas',
        'Inscrições fechadas',
        'Inscrições abertas',
        'Inscrições fechadas',
        null,
      ].map((selo, i) => (i === 2 && textos === textosDaPagina ? 'Inscrições abertas ' : selo))
    )
  })

  it('acusa estado sem tratamento', () => {
    expect(() => textos(DESCONHECIDO)).toThrow('estado das inscrições sem tratamento')
  })
})

it('com dois anos no processo, todas as datas das etapas levam o ano, e o selo, não', () => {
  const nomes = (de: (typeof ESTADOS)[number]) =>
    etapasDaPagina(de).etapas.map(({ data, nome }) => (data ? `${data} · ${nome}` : nome))
  const esperadas = [
    '14/12/2026 a 08/01/2027, até 23h59 · Inscrição por formulário',
    'Análise do produto',
    '11/01/2027 a 15/01/2027 · Entrevista online via Meet',
    '18/01/2027 · Resultado',
    'Integração',
  ]
  for (const i of [1, 2, 3]) expect(nomes(ESTADOS[i]!)).toEqual(esperadas)
  expect(textosDaPagina(ESTADOS[2]!).selo).toBe('Inscrições abertas até 08/01')
})

it('"Cronograma" só com datas à vista, e o título não muda', () => {
  expect(ESTADOS.map((um) => etapasDaPagina(um).titulo)).toEqual([
    { sobretitulo: 'Etapas', titulo: 'Como funciona' },
    { sobretitulo: 'Cronograma', titulo: 'Como funciona' },
    { sobretitulo: 'Cronograma', titulo: 'Como funciona' },
    { sobretitulo: 'Cronograma', titulo: 'Como funciona' },
    { sobretitulo: 'Etapas', titulo: 'Como funciona' },
  ])
  expect(etapasDoCronograma(datas).etapas.map(({ nome }) => nome)).toEqual([
    'Inscrição por formulário',
    'Entrevista online via Meet',
    'Resultado',
  ])
})
