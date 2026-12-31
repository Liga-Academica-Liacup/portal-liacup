// @vitest-environment node
/*
 * CRIAR E SALVAR UM EVENTO (change painel-de-eventos, D3, D4, D6 e D7), com as bibliotecas de verdade e a rede falsa. O
 * banco de verdade está em tests/banco/eventos-do-painel.test.ts. O destino "Revisar e publicar", o aceito e os recusados,
 * está em acoes-de-revisar.test.ts.
 */
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  aparelho,
  cabecalhosDoNext,
  desmontarPainelFalso,
  montarPainelFalso,
  resultadoDe,
  SEGREDOS,
} from '../../../tests/banco-da-sessao-falso'
import { criarEvento, salvarEvento } from './acoes'
import { estadoDoEventoNovo } from './regras-do-formulario'
import { CAMPOS_DO_FORMULARIO } from './tipos'

vi.mock('next/headers', async () => {
  const falso = await import('../../../tests/banco-da-sessao-falso')
  /* Por função, para um caso poder trocar o que o aparelho responde. */
  return {
    headers: () => falso.cabecalhosDoNext.headers(),
    cookies: () => falso.cabecalhosDoNext.cookies(),
  }
})
/* Tudo o que se pedir ao cache do Next, com a etiqueta. */
const doCache = vi.hoisted(() => ({ pedidos: [] as unknown[][] }))
vi.mock('next/cache', () => ({
  unstable_cache: <T>(funcao: T) => funcao,
  updateTag: (...pedido: unknown[]) => void doCache.pedidos.push(['updateTag', ...pedido]),
  revalidateTag: (...pedido: unknown[]) => void doCache.pedidos.push(['revalidateTag', ...pedido]),
  revalidatePath: (...pedido: unknown[]) =>
    void doCache.pedidos.push(['revalidatePath', ...pedido]),
}))
vi.mock('next/server', async (original) => ({
  ...(await original<typeof import('next/server')>()),
  connection: async () => {},
  after: () => void doCache.pedidos.push(['after']),
}))

const ID = '0b9f6a52-7a0e-4c57-9f0e-1d2c3b4a5f60'
const VERSAO = '2031-06-10T12:00:00.123456+00:00'
const MENSAGEM_DO_BANCO = 'detalhe-interno-do-banco'
const TITULO = 'Um título que a pessoa escreveu'
const CERTO = {
  titulo: TITULO,
  data: '2031-08-22',
  tipo: 'Roda de conversa',
  descricao: 'Primeira linha\r\nsegunda',
  local: 'Auditório',
  inicio: '19:00',
  fim: '21:00',
  observacao: '',
  inscricao_url: '',
}
const GRAVADO = {
  titulo: TITULO,
  tipo: 'Roda de conversa',
  descricao: 'Primeira linha\nsegunda',
  local: 'Auditório',
  observacao: null,
  inscricao_url: null,
  data_evento: '2031-08-22T22:00:00.000Z',
  data_fim: '2031-08-23T00:00:00.000Z',
}
const SEM_ERRO = Object.fromEntries(CAMPOS_DO_FORMULARIO.map((campo) => [campo, null]))

/* O que o banco tem no evento que se edita. */
const COMUM = { data_evento: '2031-08-22T22:00:00+00:00', data_fim: null as string | null }
const FIM_NO_DIA_23 = { ...COMUM, data_fim: '2031-08-23T15:00:00+00:00' }
const SEM_INICIO = {
  data_evento: '2031-08-22T03:00:00+00:00',
  data_fim: '2031-08-23T00:00:00+00:00',
}
const FRASE_DO_DIA_23 =
  'O fim gravado é 23 de agosto de 2031, às 12h00, e este formulário só guarda o fim no mesmo dia do início. Informe outra hora de fim ou marque a caixa para apagar.'
const FRASE_SEM_INICIO =
  'Há um fim gravado, 22 de agosto de 2031, às 21h00, e nenhuma hora de início. Informe as duas horas ou marque a caixa para apagar o fim.'
const FRASE_SEM_LEITURA =
  'Há um fim gravado que esta tela não consegue mostrar. Informe a hora de fim ou marque a caixa para apagar.'

/* O aviso ao site, só dos eventos: o de uma gravação confirmada, na hora e depois, e o de uma sem confirmação, por trás. */
const NA_HORA = [['updateTag', 'eventos'], ['after']]
const POR_TRAS = [['revalidateTag', 'eventos:sem-confirmacao', 'max'], ['after']]
const NENHUM: unknown[][] = []

const CRIAR = {
  nome: 'criar',
  acao: criarEvento,
  escondidos: {} as Record<string, string>,
  versao: '',
  metodo: 'POST',
  aviso: 'rascunho-salvo',
  semResposta: 'sem-confirmacao',
  confirmada: NENHUM,
  semConfirmacao: NENHUM,
}
const SALVAR = {
  nome: 'salvar',
  acao: salvarEvento,
  escondidos: { id: ID, versao: VERSAO } as Record<string, string>,
  versao: VERSAO,
  metodo: 'PATCH',
  aviso: 'alteracoes-salvas',
  semResposta: 'indisponivel',
  confirmada: NA_HORA as unknown[][],
  semConfirmacao: POR_TRAS as unknown[][],
}
const ACOES = [CRIAR, SALVAR]

type Resposta = () => Promise<Response>
let painel: ReturnType<typeof montarPainelFalso>
let naLeitura: Resposta
let naGravacao: Resposta
/** O que o caso espera que o site receba. Quem não diz nada espera nenhum aviso. */
let aoSite: unknown[][]
let barrados = 0
let semLeitura = 0

const guardado = (quando: typeof COMUM | null) =>
  void (naLeitura = async () => Response.json(quando ? [quando] : []))
const gravacoes = () => painel.pedidos.filter(({ metodo }) => metodo !== 'GET')
const erroDoBanco = (code: string, status: number) => async () =>
  Response.json({ code, message: MENSAGEM_DO_BANCO, details: TITULO }, { status })

function enviar({ acao, escondidos }: typeof CRIAR, campos: Record<string, string> = {}) {
  const formulario = new FormData()
  for (const [nome, valor] of Object.entries({ ...CERTO, ...escondidos, ...campos }))
    formulario.set(nome, valor)
  return resultadoDe(acao(estadoDoEventoNovo(), formulario))
}
const nadaFoiAoBanco = () => {
  expect(painel.pedidos, 'o banco recebeu pedido').toEqual([])
  barrados += 1
  semLeitura += 1
}
const nadaSeGravou = () => {
  expect(gravacoes(), 'o banco recebeu uma gravação').toEqual([])
  barrados += 1
}

beforeEach(() => {
  doCache.pedidos = []
  aoSite = NENHUM
  painel = montarPainelFalso()
  painel.entrar()
  guardado(COMUM)
  naGravacao = async () => Response.json([{ id: ID, alterado_em: VERSAO }])
  painel.bancoResponde(() => (painel.pedidos.at(-1)?.metodo === 'GET' ? naLeitura() : naGravacao()))
})
afterEach(() => {
  /* Em todo caso: só com a sessão, só nos eventos, só com o aviso ao site que o caso disse, e sem nada escapar ao registro. */
  expect(
    painel.pedidos.filter(({ quem, tabela }) => quem !== 'sessao' || tabela !== 'eventos')
  ).toEqual([])
  expect(doCache.pedidos, 'o aviso ao site').toEqual(aoSite)
  const registro = painel.registro.join('\n')
  expect(registro).not.toMatch(SEGREDOS)
  expect(registro).not.toContain(MENSAGEM_DO_BANCO)
  expect(registro).not.toContain(TITULO)
  desmontarPainelFalso()
})
afterAll(() => {
  process.stdout.write(
    `Ações dos eventos: ${ACOES.length} que gravam, ${barrados} envios barrados sem gravação, ${semLeitura} deles sem nenhum pedido ao banco\n`
  )
})

describe.each(ACOES)('$nome', (qual) => {
  const { metodo, versao, aviso, semResposta, confirmada, semConfirmacao } = qual
  const devolvido = { valores: CERTO, versao, erros: SEM_ERRO, fimGravado: null }

  it('grava só os campos do evento e leva à lista, com o aviso', async () => {
    aoSite = confirmada
    expect(await enviar(qual)).toBe(`/eventos?aviso=${aviso}`)
    expect(gravacoes()).toMatchObject([{ metodo }])
    expect(gravacoes()[0]?.corpo).toEqual(GRAVADO)
    expect(painel.registro).toEqual([])
  })

  it('na prévia, a lista é a de /painel', async () => {
    aoSite = confirmada
    vi.stubEnv('VERCEL_ENV', 'preview')
    aparelho.cabecalhos = { host: 'previa.vercel.app', origin: 'https://previa.vercel.app' }
    expect(await enviar(qual)).toBe(`/painel/eventos?aviso=${aviso}`)
  })

  it('só com o título e a data: os outros são nulos, às 00h00', async () => {
    aoSite = confirmada
    const vazios = { tipo: ' ', descricao: '', local: '', inicio: '', fim: '' }
    expect(await enviar(qual, vazios)).toBe(`/eventos?aviso=${aviso}`)
    expect(gravacoes()[0]?.corpo).toEqual({
      titulo: TITULO,
      tipo: null,
      descricao: null,
      local: null,
      observacao: null,
      inscricao_url: null,
      data_evento: '2031-08-22T03:00:00.000Z',
      data_fim: null,
    })
  })

  it.each([
    ['publicado', 'true'],
    ['arquivado', 'false'],
    ['ordem', '9'],
    ['autor_id', ID],
    ['alterado_em', VERSAO],
    ['data_evento', '2031-08-22T22:00:00Z'],
    ['data_fim', ''],
  ])('com %s no pedido: recusada, e nada vai ao banco', async (campo, valor) => {
    expect(await enviar(qual, { [campo]: valor })).toEqual({ ...devolvido, aviso: 'recusada' })
    nadaFoiAoBanco()
  })

  it('o que o Next põe no pedido sem JavaScript não é campo a mais', async () => {
    aoSite = confirmada
    expect(await enviar(qual, { $ACTION_REF_1: '', '$ACTION_1:0': '{}', $ACTION_KEY: 'k' })).toBe(
      `/eventos?aviso=${aviso}`
    )
  })

  it('sem sessão: leva à entrada, e nada vai ao banco', async () => {
    aparelho.cookies.clear()
    expect(await enviar(qual)).toBe('/entrar')
    nadaFoiAoBanco()
  })

  it('conta sem papel: leva à entrada, e nada vai ao banco', async () => {
    Object.assign(painel.ana, { app_metadata: {} })
    expect(await enviar(qual)).toBe('/entrar')
    nadaFoiAoBanco()
  })

  it.each(['liacup.com.br', 'www.liacup.com.br'])('pelo endereço %s: 404', async (host) => {
    aparelho.cabecalhos = { host, origin: `https://${host}` }
    expect(await enviar(qual)).toBe('404')
    nadaFoiAoBanco()
  })

  it('o serviço de contas sem resposta: o que foi digitado volta, a sessão fica, e depois grava', async () => {
    const antes = [...aparelho.cookies]
    painel.servico.quebrar(async () => new Response('x', { status: 503 }))
    expect(await enviar(qual)).toEqual({ ...devolvido, aviso: 'sem-conta' })
    /* Também sem origem e com campo a mais: quem responde é a guarda. */
    delete aparelho.cabecalhos.origin
    expect(await enviar(qual, { publicado: 'true' })).toEqual({ ...devolvido, aviso: 'sem-conta' })
    expect(painel.servico.pedidos).toEqual(['user', 'user'])
    nadaFoiAoBanco()
    expect([...aparelho.cookies]).toEqual(antes)
    expect(aparelho.gravacoes).toBe(0)
    expect(doCache.pedidos, 'sem gravar, o site não é avisado').toEqual([])
    aoSite = confirmada
    painel.servico.consertar()
    aparelho.cabecalhos.origin = 'https://painel.liacup.com.br'
    expect(await enviar(qual)).toBe(`/eventos?aviso=${aviso}`)
    expect(gravacoes()).toHaveLength(1)
  })

  it('o serviço de contas sem resposta, pelo endereço do site ou sem sessão: 404 e a entrada', async () => {
    painel.servico.quebrar(async () => new Response('x', { status: 503 }))
    aparelho.cabecalhos = { host: 'liacup.com.br', origin: 'https://liacup.com.br' }
    expect(await enviar(qual)).toBe('404')
    aparelho.cabecalhos = {
      host: 'painel.liacup.com.br',
      origin: 'https://painel.liacup.com.br',
    }
    aparelho.cookies.clear()
    expect(await enviar(qual)).toBe('/entrar')
    nadaFoiAoBanco()
  })

  it('sem origem: nada vai ao banco, e o que foi digitado volta', async () => {
    delete aparelho.cabecalhos.origin
    expect(await enviar(qual)).toEqual({ ...devolvido, aviso: 'sem-origem' })
    nadaFoiAoBanco()
    aparelho.cookies.clear()
    expect(await enviar(qual), 'sem sessão, quem responde é a guarda').toBe('/entrar')
    nadaFoiAoBanco()
  })

  it('todos os campos errados de uma vez, com o que foi digitado', async () => {
    const digitados = {
      titulo: '   ',
      data: '2031-02-30',
      tipo: 'x'.repeat(61),
      descricao: 'x'.repeat(2_001),
      local: 'x'.repeat(201),
      inicio: '',
      fim: '21:00',
      observacao: 'x'.repeat(121),
      inscricao_url: 'http://exemplo.org',
    }
    expect(await enviar(qual, digitados)).toEqual({
      valores: digitados,
      versao,
      aviso: 'invalida',
      fimGravado: null,
      erros: {
        titulo: 'Campo obrigatório.',
        data: 'Informe uma data que existe.',
        tipo: 'Use até 60 caracteres.',
        descricao: 'Use até 2.000 caracteres.',
        local: 'Use até 200 caracteres.',
        inicio: 'Informe a hora de início ou apague a de fim.',
        fim: null,
        observacao: 'Use até 120 caracteres.',
        inscricao_url: 'Informe um endereço completo, começando com https://.',
      },
    })
    nadaSeGravou()
  })

  it.each([
    ['sem permissão', erroDoBanco('42501', 403), 'recusada'],
    ['com a sessão que acabou no meio', erroDoBanco('PGRST303', 401), 'recusada'],
    ['com uma restrição do banco', erroDoBanco('23514', 400), 'recusada'],
    ['com o banco fora', erroDoBanco('PGRST002', 503), semResposta],
    ['sem rede', async () => Promise.reject(new TypeError(MENSAGEM_DO_BANCO)), semResposta],
  ])('%s ao gravar: o aviso, sem o detalhe do banco', async (_caso, resposta, esperado) => {
    naGravacao = resposta
    /* A recusa garante que nada mudou. */
    aoSite = esperado === 'recusada' ? NENHUM : semConfirmacao
    expect(await enviar(qual)).toEqual({ ...devolvido, aviso: esperado })
    expect(gravacoes()).toHaveLength(1)
  })

  it('o banco que não responde ao gravar: para em 5 segundos, com o que foi digitado', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    naGravacao = () => new Promise(() => {})
    aoSite = semConfirmacao
    let visto: unknown = 'esperando'
    void enviar(qual).then((resultado) => (visto = resultado))
    await vi.waitUntil(() => gravacoes().length === 1)
    await vi.advanceTimersByTimeAsync(4_000)
    expect(visto).toBe('esperando')
    await vi.advanceTimersByTimeAsync(1_000)
    expect(visto).toMatchObject({ valores: CERTO, aviso: semResposta })
  })

  it('a sessão que some depois da guarda: nada vai ao banco', async () => {
    const cookies = cabecalhosDoNext.cookies
    let leituras = 0
    vi.spyOn(cabecalhosDoNext, 'cookies').mockImplementation(async () => {
      leituras += 1
      if (leituras > 1) aparelho.cookies.clear()
      return cookies()
    })
    expect(await enviar(qual)).toMatchObject({
      aviso: qual === CRIAR ? 'recusada' : 'indisponivel',
      valores: CERTO,
    })
    nadaFoiAoBanco()
  })
})

describe('só ao salvar', () => {
  const devolvido = { valores: CERTO, versao: VERSAO, erros: SEM_ERRO, fimGravado: null }

  it('lê o fim e grava com o identificador, a versão aberta e fora do arquivo', async () => {
    aoSite = NA_HORA
    await enviar(SALVAR)
    expect(painel.pedidos.map(({ metodo }) => metodo)).toEqual(['GET', 'PATCH'])
    for (const { busca } of painel.pedidos) {
      expect(busca.get('id')).toBe(`eq.${ID}`)
      expect(busca.get('alterado_em')).toBe(`eq.${VERSAO}`)
      expect(busca.get('arquivado')).toBe('eq.false')
    }
  })

  it('outra pessoa salvou ou arquivou antes: conflito, visto na leitura ou ao gravar', async () => {
    guardado(null)
    expect(await enviar(SALVAR)).toEqual({ ...devolvido, aviso: 'conflito' })
    nadaSeGravou()
    guardado(COMUM)
    naGravacao = async () => Response.json([])
    expect(await enviar(SALVAR)).toEqual({ ...devolvido, aviso: 'conflito' })
  })

  it('o evento que mudou, com um campo errado: o erro vem primeiro', async () => {
    guardado(null)
    expect(await enviar(SALVAR, { titulo: '' })).toMatchObject({
      aviso: 'invalida',
      versao: VERSAO,
      erros: { titulo: 'Campo obrigatório.' },
    })
    nadaSeGravou()
  })

  it.each([
    ['com o banco fora', erroDoBanco('PGRST002', 503)],
    ['sem rede', async () => Promise.reject(new TypeError(MENSAGEM_DO_BANCO))],
  ])('%s na leitura do fim: nada se grava, nem com o fim informado', async (_caso, resposta) => {
    naLeitura = resposta
    const envios: Record<string, string>[] = [
      {},
      { fim: '' },
      { ha_fim_gravado: 'sim', apagar_fim_gravado: 'sim' },
    ]
    for (const campos of envios) {
      expect(await enviar(SALVAR, campos)).toMatchObject({
        aviso: 'indisponivel',
        versao: VERSAO,
        valores: { ...CERTO, fim: campos.fim ?? CERTO.fim },
      })
      nadaSeGravou()
    }
  })

  it.each([
    ['id', ''],
    ['id', 'novo'],
    ['id', `${ID},publicado.eq.true`],
    ['versao', ''],
    ['versao', 'now'],
    ['versao', `${VERSAO}x`],
  ])('%s = %j: recusada, sem pedido, e não volta à tela', async (campo, valor) => {
    expect(await enviar(SALVAR, { [campo]: valor })).toMatchObject({
      aviso: 'recusada',
      versao: campo === 'versao' ? '' : VERSAO,
    })
    nadaFoiAoBanco()
  })

  it('no evento comum, o fim em branco apaga o gravado', async () => {
    aoSite = NA_HORA
    guardado({ ...COMUM, data_fim: '2031-08-23T00:00:00+00:00' })
    expect(await enviar(SALVAR, { fim: '' })).toBe('/eventos?aviso=alteracoes-salvas')
    expect(gravacoes()[0]?.corpo).toMatchObject({ data_fim: null })
  })
})

describe('o fim gravado que o formulário não sabe mostrar', () => {
  const NA_TELA = { ha_fim_gravado: 'sim' }
  const MARCADA = { ...NA_TELA, apagar_fim_gravado: 'sim' }

  it.each([
    ['em outro dia', FIM_NO_DIA_23, FRASE_DO_DIA_23, '19:00'],
    ['sem hora de início', SEM_INICIO, FRASE_SEM_INICIO, ''],
  ])('%s, com o fim em branco: recusado, e nada muda', async (_caso, quando, frase, inicio) => {
    guardado(quando)
    /* Também sem o campo escondido: quem sabe do fim é o banco. */
    for (const campos of [NA_TELA, {}, { ha_fim_gravado: 'nao' }]) {
      expect(await enviar(SALVAR, { ...campos, inicio, fim: '' })).toEqual({
        valores: { ...CERTO, inicio, fim: '' },
        versao: VERSAO,
        aviso: 'invalida',
        erros: { ...SEM_ERRO, fim: frase },
        fimGravado: { apagar: false },
      })
      nadaSeGravou()
    }
  })

  it.each([
    ['em outro dia', FIM_NO_DIA_23],
    ['sem hora de início', SEM_INICIO],
  ])('%s: a caixa apaga, e uma hora de fim substitui', async (_caso, quando) => {
    guardado(quando)
    /* Dois envios. */
    aoSite = [...NA_HORA, ...NA_HORA]
    expect(await enviar(SALVAR, { ...MARCADA, fim: '' })).toBe('/eventos?aviso=alteracoes-salvas')
    expect(await enviar(SALVAR, NA_TELA)).toBe('/eventos?aviso=alteracoes-salvas')
    expect(gravacoes().map(({ corpo }) => corpo)).toEqual([{ ...GRAVADO, data_fim: null }, GRAVADO])
  })

  it('com outro campo errado, os dois erros vêm juntos, e a caixa marcada continua marcada', async () => {
    guardado(FIM_NO_DIA_23)
    expect(await enviar(SALVAR, { ...NA_TELA, fim: '', titulo: '' })).toMatchObject({
      erros: { titulo: 'Campo obrigatório.', fim: FRASE_DO_DIA_23 },
      fimGravado: { apagar: false },
    })
    expect(await enviar(SALVAR, { ...MARCADA, fim: '', titulo: '' })).toMatchObject({
      erros: { titulo: 'Campo obrigatório.', fim: null },
      fimGravado: { apagar: true },
    })
    nadaSeGravou()
  })

  /* A versão mudou, e o fim não se leu: a caixa não pode ficar sem a frase que diz do que ela trata. */
  it('o evento que mudou, com outro campo errado: os dois erros vêm juntos, e a caixa como veio', async () => {
    guardado(null)
    expect(await enviar(SALVAR, { ...NA_TELA, fim: '', titulo: '' })).toMatchObject({
      aviso: 'invalida',
      versao: VERSAO,
      erros: { ...SEM_ERRO, titulo: 'Campo obrigatório.', fim: FRASE_SEM_LEITURA },
      fimGravado: { apagar: false },
    })
    /* O erro da hora digitada vence a frase. */
    expect(await enviar(SALVAR, { ...NA_TELA, fim: '18:00' })).toMatchObject({
      aviso: 'invalida',
      erros: { fim: expect.stringContaining('O fim precisa ser depois do início') },
      fimGravado: { apagar: false },
    })
    /* Marcada, a pessoa já respondeu: não há erro no fim, e a marca fica. */
    expect(await enviar(SALVAR, { ...MARCADA, fim: '', titulo: '' })).toMatchObject({
      aviso: 'invalida',
      erros: { ...SEM_ERRO, titulo: 'Campo obrigatório.' },
      fimGravado: { apagar: true },
    })
    nadaSeGravou()
  })

  /* Q18: a frase só aparece enquanto falta a resposta, e uma hora de fim que serve é resposta. */
  it.each([
    ['com a versão aberta', FIM_NO_DIA_23],
    ['com a versão mudada', null],
  ])(
    '%s, uma hora de fim que serve e outro campo errado: a hora volta, sem erro no fim',
    async (_caso, quando) => {
      guardado(quando)
      expect(await enviar(SALVAR, { ...NA_TELA, titulo: '' })).toEqual({
        valores: { ...CERTO, titulo: '' },
        versao: VERSAO,
        aviso: 'invalida',
        erros: { ...SEM_ERRO, titulo: 'Campo obrigatório.' },
        fimGravado: { apagar: false },
      })
      nadaSeGravou()
    }
  )

  it('sem resposta ao gravar, a caixa continua como veio', async () => {
    aoSite = POR_TRAS
    guardado(FIM_NO_DIA_23)
    naGravacao = erroDoBanco('PGRST002', 503)
    expect(await enviar(SALVAR, { ...MARCADA, fim: '' })).toMatchObject({
      aviso: 'indisponivel',
      erros: SEM_ERRO,
      fimGravado: { apagar: true },
    })
  })

  /* Nada foi lido: a frase não tem o dia, e a caixa não some. */
  it('sem o serviço de contas, sem a origem ou em conflito: a caixa e o erro do fim continuam', async () => {
    const esperar = async (aviso: string) => {
      expect(await enviar(SALVAR, { ...NA_TELA, fim: '' })).toMatchObject({
        aviso,
        erros: { ...SEM_ERRO, fim: FRASE_SEM_LEITURA },
        fimGravado: { apagar: false },
      })
      nadaSeGravou()
    }
    guardado(null)
    await esperar('conflito')
    delete aparelho.cabecalhos.origin
    await esperar('sem-origem')
    painel.servico.quebrar(async () => new Response('x', { status: 503 }))
    await esperar('sem-conta')
  })
})
