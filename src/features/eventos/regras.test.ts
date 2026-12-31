import { afterAll, afterEach, describe, expect, it, vi } from 'vitest'
import { conferirAlteracao } from '@/lib/supabase/contrato-de-escrita'
import {
  dataDoEventoParaGravar,
  enderecoDoLado,
  fimForaDoFormulario,
  fimParaMostrar,
  horarioDoEvento,
  inicioDoDiaEmBrasilia,
  ladoDaBusca,
  ladoDoEvento,
  quandoDoEvento,
  quandoParaGravar,
  quandoParaOFormulario,
  quandoParaSalvar,
  separarPeloDia,
} from './regras'
import type { ErroDoQuando, QuandoDigitado } from './tipos'

/*
 * A fronteira entre próximos e anteriores (change leitura-de-noticias-e-eventos, D4,
 * Q2 (a)): a meia-noite de hoje em Brasília, pela base de fusos, sem −3 fixo. O evento do
 * dia fica em próximos até a meia-noite. Cada caso conferido entra no contador (RP-12).
 */
const CASOS: ReadonlyArray<{ nome: string; agora: string; inicio: string }> = [
  {
    nome: '23h59 de D: o dia ainda é D',
    agora: '2031-06-10T23:59:00-03:00',
    inicio: '2031-06-10T03:00:00.000Z',
  },
  {
    nome: '00h01 de D+1: o dia já é D+1',
    agora: '2031-06-11T00:01:00-03:00',
    inicio: '2031-06-11T03:00:00.000Z',
  },
  {
    nome: '22h de D, que já é D+1 em UTC: o dia ainda é D',
    agora: '2031-06-10T22:00:00-03:00',
    inicio: '2031-06-10T03:00:00.000Z',
  },
  {
    nome: 'a meia-noite exata é o início do próprio dia',
    agora: '2031-06-11T00:00:00-03:00',
    inicio: '2031-06-11T03:00:00.000Z',
  },
  {
    nome: 'meio-dia de D',
    agora: '2031-06-10T12:00:00-03:00',
    inicio: '2031-06-10T03:00:00.000Z',
  },
  {
    nome: 'com horário de verão (dezembro de 2018, UTC−2)',
    agora: '2018-12-01T12:00:00-02:00',
    inicio: '2018-12-01T02:00:00.000Z',
  },
  {
    nome: 'no dia em que o horário de verão começou à meia-noite (04/11/2018)',
    agora: '2018-11-04T15:00:00-02:00',
    inicio: '2018-11-04T03:00:00.000Z',
  },
  {
    nome: 'no dia em que o horário de verão acabou (17/02/2019)',
    agora: '2019-02-17T15:00:00-03:00',
    inicio: '2019-02-17T03:00:00.000Z',
  },
]

let casosConferidos = 0

describe('inicioDoDiaEmBrasilia', () => {
  it.each(CASOS)('$nome', ({ agora, inicio }) => {
    expect(inicioDoDiaEmBrasilia(new Date(agora)).toISOString()).toBe(inicio)
    casosConferidos += 1
  })

  it('não altera o instante recebido', () => {
    const agora = new Date('2031-06-10T22:00:00-03:00')
    inicioDoDiaEmBrasilia(agora)
    expect(agora.toISOString()).toBe('2031-06-11T01:00:00.000Z')
    casosConferidos += 1
  })

  afterAll(() => {
    process.stdout.write(`Instantes da fronteira de Brasília conferidos: ${casosConferidos}\n`)
  })
})

/* A divisão da lista guardada, a cada visita (change banco-sempre-acordado, D4). */
describe('separarPeloDia', () => {
  const evento = (id: string, dataEvento: string) => ({
    id,
    titulo: id,
    descricao: null,
    dataEvento,
    tipo: null,
    dataFim: null,
    local: null,
    observacao: null,
    inscricaoUrl: null,
  })
  const separar = (...datas: string[]) => {
    const eventos = datas.map((data) => evento(data, data))
    const lados = separarPeloDia(eventos, new Date('2031-06-10T22:00:00-03:00'))
    return [lados.proximos.map(({ id }) => id), lados.anteriores.map(({ id }) => id)]
  }

  it('compara instantes, e não o texto da data', () => {
    /* A meia-noite de Brasília em três fusos, e um milésimo antes dela em outros dois. */
    const naHora = ['2031-06-10T03:00:00+00:00', '2031-06-10T00:00:00-03:00', '2031-06-10 05:00+02']
    const antes = ['2031-06-10T02:59:59.999+00:00', '2031-06-10T11:59:59.999+09:00']
    expect(separar(...naHora, ...antes)).toEqual([naHora, antes])
  })

  it('data que não é um instante não derruba nem desarruma as outras', () => {
    const [proximos, anteriores] = separar(
      'infinity',
      'sem-data',
      '2031-07-02T12:00:00+00:00',
      '2031-07-01T12:00:00+00:00',
      '2031-06-01T12:00:00+00:00',
      '-infinity'
    )
    expect(proximos).toEqual([
      '2031-07-01T12:00:00+00:00',
      '2031-07-02T12:00:00+00:00',
      'infinity',
      'sem-data',
    ])
    expect(anteriores).toEqual(['2031-06-01T12:00:00+00:00', '-infinity'])
  })

  it('não altera a lista recebida, que é a mesma da visita seguinte', () => {
    const lista = [evento('b', '2031-07-02T12:00:00Z'), evento('a', '2031-07-01T12:00:00Z')]
    separarPeloDia(lista, new Date('2031-06-10T12:00:00Z'))
    expect(lista.map(({ id }) => id)).toEqual(['b', 'a'])
  })
})

/* A aba, a data e a hora do cartão (change pagina-eventos, D2 e D3). */
describe('a aba do endereço', () => {
  it.each([
    [undefined, 'proximos'],
    ['anteriores', 'anteriores'],
    ['proximos', 'proximos'],
    ['Anteriores', 'proximos'],
    ['outra', 'proximos'],
    ['', 'proximos'],
    [['anteriores', 'anteriores'], 'proximos'],
  ] as const)('?lista=%j é %s', (valor, lado) => {
    expect(ladoDaBusca(valor)).toBe(lado)
  })

  it('cada aba tem o próprio endereço', () => {
    expect(enderecoDoLado('proximos')).toBe('/eventos')
    expect(enderecoDoLado('anteriores')).toBe('/eventos?lista=anteriores')
  })
})

const AGORA = new Date('2026-12-21T12:00:00-03:00')

describe('a data e a hora do cartão, em Brasília', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  /* 22h de 22/08 em Brasília já é dia 23 em UTC. */
  it.each(['America/Sao_Paulo', 'UTC', 'Asia/Tokyo', 'Pacific/Honolulu'])(
    'não muda com o fuso do servidor em %s',
    (fuso) => {
      vi.stubEnv('TZ', fuso)
      expect(quandoDoEvento('2026-08-23T01:00:00+00:00', AGORA)).toEqual({
        dia: '22',
        mes: 'AGO',
        hora: '22h00',
        porExtenso: '22 de agosto de 2026',
        dataIso: '2026-08-22',
      })
    }
  )

  it('às 00h00 em ponto, sem hora; um minuto depois, com hora', () => {
    expect(quandoDoEvento('2026-08-22T03:00:00+00:00', AGORA)).toMatchObject({
      dia: '22',
      hora: null,
    })
    expect(quandoDoEvento('2026-08-22T03:01:00+00:00', AGORA)?.hora).toBe('00h01')
  })

  it('meia-noite universal é 21h00 da véspera em Brasília', () => {
    expect(quandoDoEvento('2026-08-22T00:00:00+00:00', AGORA)).toMatchObject({
      dia: '21',
      hora: '21h00',
    })
  })

  it('o ano acompanha o mês só quando não é o corrente', () => {
    expect(quandoDoEvento('2027-01-05T19:30:00-03:00', AGORA)).toMatchObject({
      dia: '05',
      mes: 'JAN 2027',
      hora: '19h30',
    })
    expect(quandoDoEvento('2025-12-31T19:00:00-03:00', AGORA)?.mes).toBe('DEZ 2025')
  })

  it('o ano corrente é o de Brasília: às 22h de 31/12, ainda é o ano velho', () => {
    const viradaEmUtc = new Date('2027-01-01T01:00:00Z')
    expect(quandoDoEvento('2026-12-31T19:00:00-03:00', viradaEmUtc)?.mes).toBe('DEZ')
    expect(quandoDoEvento('2027-01-01T19:00:00-03:00', viradaEmUtc)?.mes).toBe('JAN 2027')
  })

  it('o dia 1 por extenso é "1º"', () => {
    expect(quandoDoEvento('2026-03-01T19:00:00-03:00', AGORA)).toMatchObject({
      dia: '01',
      porExtenso: '1º de março de 2026',
    })
  })

  it('data que não é um instante devolve nulo, sem lançar', () => {
    expect(quandoDoEvento('infinity', AGORA)).toBeNull()
  })
})

/* O início e o fim no cartão (change publicar-eventos, D1): o fim só aparece quando é certo. */
describe('as horas do cartão, em Brasília', () => {
  const FUSOS = ['America/Sao_Paulo', 'UTC', 'Asia/Tokyo']
  let conferidos = 0
  afterEach(() => {
    vi.unstubAllEnvs()
  })
  afterAll(() => {
    process.stdout.write(`Horas do cartão, em ${FUSOS.length} fusos do servidor: ${conferidos}\n`)
  })

  const INICIO = '2027-08-22T22:00:00+00:00'
  const SEM_HORA = '2027-08-22T03:00:00+00:00'
  const SO_O_INICIO = { visivel: '19h00', porExtenso: '19h00' }

  describe.each(FUSOS)('com o servidor em %s', (fuso) => {
    it.each([
      /* Às 21h00 de Brasília já é o dia seguinte em UTC, e continua a ser o mesmo dia. */
      ['no mesmo dia', INICIO, '2027-08-23T00:00:00+00:00', '19h00', '21h00'],
      ['no último minuto do dia', INICIO, '2027-08-23T02:59:00+00:00', '19h00', '23h59'],
      /* Dezembro de 2018, UTC−2: com −3 fixo, seriam 18h00 e 22h30. */
      ['no horário de verão', '2018-12-01T21:00:00Z', '2018-12-02T01:30:00Z', '19h00', '23h30'],
      /* No dia em que ele começou, 24h00 foi 01h00. */
      ['no dia sem meia-noite', '2018-11-04T03:00:00Z', '2018-11-04T04:00:00Z', '01h00', '02h00'],
    ])('o fim %s aparece', (_caso, dataEvento, dataFim, inicio, fim) => {
      vi.stubEnv('TZ', fuso)
      expect(horarioDoEvento({ dataEvento, dataFim })).toEqual({
        visivel: `${inicio} – ${fim}`,
        porExtenso: `das ${inicio} às ${fim}`,
      })
      expect(fimParaMostrar({ data_evento: dataEvento, data_fim: dataFim })).toBe(dataFim)
      conferidos += 1
    })

    it.each([
      ['que não há', INICIO, null, SO_O_INICIO],
      ['no dia seguinte', INICIO, '2027-08-23T15:00:00+00:00', SO_O_INICIO],
      ['à meia-noite, que já é o dia seguinte', INICIO, '2027-08-23T03:00:00+00:00', SO_O_INICIO],
      ['igual ao início', INICIO, INICIO, SO_O_INICIO],
      ['antes do início', INICIO, '2027-08-22T21:00:00+00:00', SO_O_INICIO],
      ['que não é um instante', INICIO, 'infinity', SO_O_INICIO],
      ['num evento sem hora de início', SEM_HORA, '2027-08-23T00:00:00+00:00', null],
      /* Depois de 00h00 no horário de verão, que em UTC−3 seriam 23h00 da véspera. */
      ['sem início, no horário de verão', '2018-12-01T02:00:00Z', '2018-12-01T21:00:00Z', null],
      ['num evento sem data', 'infinity', '2027-08-23T00:00:00+00:00', null],
    ])('o fim %s não aparece', (_caso, dataEvento, dataFim, esperado) => {
      vi.stubEnv('TZ', fuso)
      expect(horarioDoEvento({ dataEvento, dataFim })).toEqual(esperado)
      expect(fimParaMostrar({ data_evento: dataEvento, data_fim: dataFim })).toBeNull()
      /* A mesma regra diz, no formulário, que ele não cabe. */
      if (dataFim)
        expect(fimForaDoFormulario({ data_evento: dataEvento, data_fim: dataFim })).not.toBeNull()
      conferidos += 1
    })
  })

  it('o fim que não vem depois do início, no mesmo dia, não leva a frase de outro dia', () => {
    const gravado = { data_evento: INICIO, data_fim: '2027-08-22T21:00:00+00:00' }
    expect(fimForaDoFormulario(gravado)).toEqual({ motivo: 'outro-dia', gravado: null })
  })
})

/* A data a gravar (change seguranca-do-painel, D7), lida de volta por `quandoDoEvento`. */
describe('a data do evento a gravar', () => {
  let idasEVoltas = 0
  afterEach(() => {
    vi.unstubAllEnvs()
  })
  afterAll(() => {
    process.stdout.write(`Datas de evento conferidas, ida e volta: ${idasEVoltas}\n`)
  })

  const FUSOS = ['America/Sao_Paulo', 'UTC', 'Asia/Tokyo', 'Pacific/Honolulu']
  const DATAS: [string, string | null, string][] = [
    ['2027-08-22', '19:00', '2027-08-22T22:00:00.000Z'],
    ['2027-08-22', '22:30', '2027-08-23T01:30:00.000Z'],
    ['2027-08-22', null, '2027-08-22T03:00:00.000Z'],
    ['2028-02-29', '00:01', '2028-02-29T03:01:00.000Z'],
    ['2026-12-31', '23:59', '2027-01-01T02:59:00.000Z'],
    /* Horário de verão, UTC−2: com −3 fixo, uma hora de diferença. */
    ['2018-12-01', '19:00', '2018-12-01T21:00:00.000Z'],
    ['2018-12-01', null, '2018-12-01T02:00:00.000Z'],
    /* A véspera, o dia e o dia seguinte do começo dele, em 04/11/2018. */
    ['2018-11-03', '23:59', '2018-11-04T02:59:00.000Z'],
    ['2018-11-04', '01:00', '2018-11-04T03:00:00.000Z'],
    ['2018-11-05', null, '2018-11-05T02:00:00.000Z'],
    /* Às 24h00 de 16/02/2019 o relógio voltou para 23h00: 23h30 aconteceu duas vezes. */
    ['2019-02-16', '23:30', '2019-02-17T01:30:00.000Z'],
    ['2019-02-17', null, '2019-02-17T03:00:00.000Z'],
  ]

  describe.each(FUSOS)('com o servidor em %s', (fuso) => {
    it.each(DATAS)('%s, %s', (dia, hora, esperado) => {
      vi.stubEnv('TZ', fuso)
      const gravada = dataDoEventoParaGravar(dia, hora)
      expect(gravada).toBe(esperado)
      expect(quandoDoEvento(esperado, AGORA)).toMatchObject({
        dataIso: dia,
        hora: hora && hora.replace(':', 'h'),
      })
      expect(conferirAlteracao('eventos', { data_evento: gravada }).aceito).toBe(true)
      idasEVoltas += 1
    })
  })

  it('00h00 digitada é gravada como "sem hora"', () => {
    expect(dataDoEventoParaGravar('2027-08-22', '00:00')).toBe(
      dataDoEventoParaGravar('2027-08-22', null)
    )
  })

  it.each([
    ['2027-02-30', null],
    ['2027-02-29', '19:00'],
    ['2027-13-01', null],
    ['2027-00-10', null],
    ['2027-08-22', '24:00'],
    ['2027-08-22', '19:60'],
    ['2027-08-22', '9:00'],
    ['2027-08-22', ''],
    ['22/08/2027', null],
    ['', null],
    /* O relógio pulou de 23h59 para 01h00: a meia-noite e 00h30 não existiram nesse dia. */
    ['2018-11-04', '00:30'],
    ['2018-11-04', null],
  ])('%j, %j não existe: nulo', (dia, hora) => {
    expect(dataDoEventoParaGravar(dia, hora)).toBeNull()
  })
})

/* ---------- O PAINEL (change painel-de-eventos, D4 e D5) --------------------------------- */

describe('de que lado da agenda o evento está', () => {
  /* Às 23h00 de 10/06 em Brasília já é dia 11 em UTC. */
  const AS_23H = new Date('2031-06-10T23:00:00-03:00')
  const evento = (dataEvento: string) => ({
    id: dataEvento,
    titulo: '',
    descricao: null,
    dataEvento,
    tipo: null,
    dataFim: null,
    local: null,
    observacao: null,
    inscricaoUrl: null,
  })

  it.each([
    ['2031-06-10T19:00:00-03:00', 'proximos'],
    ['2031-06-10T00:00:00-03:00', 'proximos'],
    ['2031-06-09T23:59:59-03:00', 'anteriores'],
    ['2031-06-11T00:00:00-03:00', 'proximos'],
    ['infinity', 'proximos'],
    ['-infinity', 'anteriores'],
  ] as const)('%s: %s, como no site', (dataEvento, lado) => {
    expect(ladoDoEvento(dataEvento, AS_23H)).toBe(lado)
    expect(separarPeloDia([evento(dataEvento)], AS_23H)[lado]).toHaveLength(1)
  })
})

describe('o dia, o início e o fim do formulário', () => {
  const FUSOS = ['America/Sao_Paulo', 'UTC', 'Asia/Tokyo']
  let conferidos = 0
  afterEach(() => {
    vi.unstubAllEnvs()
  })
  afterAll(() => {
    process.stdout.write(`Dia, início e fim conferidos, em ${FUSOS.length} fusos: ${conferidos}\n`)
  })

  /** "2027-08-22 19:00 21:00". Um traço é o campo vazio. */
  const digitado = (texto: string): QuandoDigitado => {
    const [data = '', inicio = '', fim = ''] = texto.split(' ').map((c) => (c === '-' ? '' : c))
    return { data, inicio, fim }
  }
  const DIA = '2027-08-22'

  describe.each(FUSOS)('com o servidor em %s', (fuso) => {
    /* A última coluna é o que a edição mostra depois. */
    it.each<[string, string, string | null, string]>([
      [`${DIA} - -`, '2027-08-22T03:00:00.000Z', null, `${DIA} - -`],
      [`${DIA} 00:00 -`, '2027-08-22T03:00:00.000Z', null, `${DIA} - -`],
      [`${DIA} 19:00 -`, '2027-08-22T22:00:00.000Z', null, `${DIA} 19:00 -`],
      [
        `${DIA} 19:00 21:00`,
        '2027-08-22T22:00:00.000Z',
        '2027-08-23T00:00:00.000Z',
        `${DIA} 19:00 21:00`,
      ],
      [
        `${DIA} 00:01 23:59`,
        '2027-08-22T03:01:00.000Z',
        '2027-08-23T02:59:00.000Z',
        `${DIA} 00:01 23:59`,
      ],
      /* Horário de verão, UTC−2: com −3 fixo, uma hora de diferença. */
      [
        '2018-12-01 19:00 23:30',
        '2018-12-01T21:00:00.000Z',
        '2018-12-02T01:30:00.000Z',
        '2018-12-01 19:00 23:30',
      ],
      ['2018-12-01 - -', '2018-12-01T02:00:00.000Z', null, '2018-12-01 - -'],
      /* No dia em que ele começou, a meia-noite não existiu, e o resto do dia, sim. */
      [
        '2018-11-04 01:00 02:00',
        '2018-11-04T03:00:00.000Z',
        '2018-11-04T04:00:00.000Z',
        '2018-11-04 01:00 02:00',
      ],
    ])('%s grava, e volta igual', (texto, data_evento, data_fim, volta) => {
      vi.stubEnv('TZ', fuso)
      const quando = { data_evento, data_fim }
      expect(quandoParaGravar(digitado(texto))).toEqual({ aceito: true, quando })
      expect(conferirAlteracao('eventos', quando).aceito).toBe(true)
      expect(quandoParaOFormulario(quando)).toEqual(digitado(volta))
      expect(fimForaDoFormulario(quando)).toBeNull()
      conferidos += 1
    })

    it.each<[string, Partial<Record<keyof QuandoDigitado, ErroDoQuando>>]>([
      /* O fim igual ao início ou antes dele, também 00h00. */
      [`${DIA} 19:00 19:00`, { fim: 'fim-antes' }],
      [`${DIA} 19:00 18:59`, { fim: 'fim-antes' }],
      [`${DIA} 19:00 00:00`, { fim: 'fim-antes' }],
      /* O fim sem início, ou com o início às 00h00. */
      [`${DIA} - 21:00`, { inicio: 'fim-sem-inicio' }],
      [`${DIA} 00:00 21:00`, { inicio: 'fim-sem-inicio' }],
      [`${DIA} - 00:00`, { inicio: 'fim-sem-inicio' }],
      /* O que não existe. */
      ['- - -', { data: 'obrigatorio' }],
      ['2027-02-30 19:00 21:00', { data: 'nao-existe' }],
      ['0000-01-01 - -', { data: 'nao-existe' }],
      ['22/08/2027 - -', { data: 'nao-existe' }],
      ['infinity - -', { data: 'nao-existe' }],
      [`${DIA} 24:00 -`, { inicio: 'nao-existe' }],
      [`${DIA} 9:00 -`, { inicio: 'nao-existe' }],
      [`${DIA} 19:00:00 -`, { inicio: 'nao-existe' }],
      [`${DIA} 19:00 21:60`, { fim: 'nao-existe' }],
      [`${DIA} - 25:00`, { fim: 'nao-existe' }],
      /* O relógio pulou de 23h59 para 01h00. Informar uma hora resolve: o erro é no início. */
      ['2018-11-04 - -', { inicio: 'nao-existe' }],
      ['2018-11-04 00:30 -', { inicio: 'nao-existe' }],
      ['2018-11-04 01:00 00:30', { fim: 'nao-existe' }],
      /* Tudo de uma vez. */
      ['- 24:00 25:00', { data: 'obrigatorio', inicio: 'nao-existe', fim: 'nao-existe' }],
      ['2027-02-30 - 21:00', { data: 'nao-existe', inicio: 'fim-sem-inicio' }],
    ])('%s é recusado, com o campo', (texto, erros) => {
      vi.stubEnv('TZ', fuso)
      expect(quandoParaGravar(digitado(texto))).toEqual({ aceito: false, erros })
      conferidos += 1
    })
  })

  /* "O fim que este formulário não sabe mostrar" (ajuste 2 do gestor, 31/12/2026). */
  describe('o fim gravado por fora do painel', () => {
    const INICIO = '2027-08-22T22:00:00+00:00'
    const SEM_HORA = '2027-08-22T03:00:00+00:00'
    const NO_DIA_23 = {
      quando: { data_evento: INICIO, data_fim: '2027-08-23T15:00:00+00:00' },
      fora: { motivo: 'outro-dia', gravado: { dia: '23 de agosto de 2027', hora: '12h00' } },
    }
    const SEM_INICIO = {
      quando: { data_evento: SEM_HORA, data_fim: '2027-08-23T00:00:00+00:00' },
      fora: { motivo: 'sem-inicio', gravado: { dia: '22 de agosto de 2027', hora: '21h00' } },
    }

    it.each([
      ['em outro dia', NO_DIA_23],
      ['sem hora de início', SEM_INICIO],
      [
        'à meia-noite, que já é o dia seguinte',
        {
          quando: { data_evento: INICIO, data_fim: '2027-08-23T03:00:00+00:00' },
          fora: { motivo: 'outro-dia', gravado: { dia: '23 de agosto de 2027', hora: '00h00' } },
        },
      ],
      [
        'em outro dia e sem início',
        {
          quando: { data_evento: SEM_HORA, data_fim: '2027-08-23T15:00:00+00:00' },
          fora: { motivo: 'sem-inicio', gravado: { dia: '23 de agosto de 2027', hora: '12h00' } },
        },
      ],
      [
        'que não é um instante',
        {
          quando: { data_evento: INICIO, data_fim: 'infinity' },
          fora: { motivo: 'outro-dia', gravado: null },
        },
      ],
    ])('%s: é reconhecido, e o campo do fim vem vazio', (_nome, { quando, fora }) => {
      for (const fuso of FUSOS) {
        vi.stubEnv('TZ', fuso)
        expect(fimForaDoFormulario(quando)).toEqual(fora)
        expect(quandoParaOFormulario(quando)).toMatchObject({ data: DIA, fim: '' })
        conferidos += 1
      }
    })

    it('sem fim, ou com o fim que cabe nos campos, não há o que perguntar', () => {
      const cabe = { data_evento: INICIO, data_fim: '2027-08-23T02:59:00+00:00' }
      expect(fimForaDoFormulario(cabe)).toBeNull()
      expect(quandoParaOFormulario(cabe)).toEqual(digitado(`${DIA} 19:00 23:59`))
      expect(fimForaDoFormulario({ data_evento: SEM_HORA, data_fim: null })).toBeNull()
    })

    it.each([
      ['em outro dia', NO_DIA_23.quando],
      ['sem hora de início', SEM_INICIO.quando],
    ])(
      '%s: salvar sem mexer é recusado no campo do fim; com a caixa, o fim sai',
      (_nome, gravado) => {
        const comoAbriu = quandoParaOFormulario(gravado)
        expect(quandoParaSalvar(comoAbriu, false, gravado)).toEqual({
          aceito: false,
          erros: { fim: 'fim-gravado' },
        })
        expect(quandoParaSalvar(comoAbriu, true, gravado)).toEqual({
          aceito: true,
          quando: { data_evento: new Date(gravado.data_evento).toISOString(), data_fim: null },
        })
      }
    )

    it('uma hora de fim válida substitui a gravada, com ou sem a caixa', () => {
      const quando = {
        data_evento: '2027-08-22T22:00:00.000Z',
        data_fim: '2027-08-23T00:00:00.000Z',
      }
      for (const gravado of [NO_DIA_23.quando, SEM_INICIO.quando])
        for (const caixa of [true, false])
          expect(quandoParaSalvar(digitado(`${DIA} 19:00 21:00`), caixa, gravado)).toEqual({
            aceito: true,
            quando,
          })
    })

    it('uma hora de fim que não vale continua recusada, mesmo com a caixa', () => {
      for (const caixa of [true, false])
        expect(quandoParaSalvar(digitado(`${DIA} 19:00 18:00`), caixa, NO_DIA_23.quando)).toEqual({
          aceito: false,
          erros: { fim: 'fim-antes' },
        })
    })

    it('mudar o dia do evento não resolve calado, e os outros erros saem juntos', () => {
      expect(quandoParaSalvar(digitado('2027-08-23 10:00 -'), false, NO_DIA_23.quando)).toEqual({
        aceito: false,
        erros: { fim: 'fim-gravado' },
      })
      expect(quandoParaSalvar(digitado('- 24:00 -'), false, NO_DIA_23.quando)).toEqual({
        aceito: false,
        erros: { data: 'obrigatorio', inicio: 'nao-existe', fim: 'fim-gravado' },
      })
    })

    it('no evento comum, o fim em branco apaga o gravado, e o início não muda', () => {
      const gravado = { data_evento: INICIO, data_fim: '2027-08-23T00:00:00+00:00' }
      for (const caixa of [true, false])
        expect(quandoParaSalvar(digitado(`${DIA} 19:00 -`), caixa, gravado)).toEqual({
          aceito: true,
          quando: { data_evento: '2027-08-22T22:00:00.000Z', data_fim: null },
        })
    })
  })
})
