// @vitest-environment node
/*
 * "REVISAR E PUBLICAR" E O SITE AVISADO DEPOIS DE SALVAR (change publicar-eventos, D3 e D5), com as bibliotecas de verdade e
 * a rede falsa. O resto de criar e de salvar está em acoes.test.ts.
 */
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  aparelho,
  desmontarPainelFalso,
  montarPainelFalso,
  resultadoDe,
  SEGREDOS,
} from '../../../tests/banco-da-sessao-falso'
import { criarEvento, salvarEvento } from './acoes'
import { estadoDoEventoNovo } from './regras-do-formulario'

vi.mock(
  'next/headers',
  async () => (await import('../../../tests/banco-da-sessao-falso')).cabecalhosDoNext
)
const doCache = vi.hoisted(() => ({ pedidos: [] as unknown[][] }))
vi.mock('next/cache', () => ({
  unstable_cache: <T>(funcao: T) => funcao,
  updateTag: (...pedido: unknown[]) => void doCache.pedidos.push(['updateTag', ...pedido]),
  revalidateTag: (...pedido: unknown[]) => void doCache.pedidos.push(['revalidateTag', ...pedido]),
}))
vi.mock('next/server', async (original) => ({
  ...(await original<typeof import('next/server')>()),
  connection: async () => {},
  after: () => void doCache.pedidos.push(['after']),
}))

const ID = '0b9f6a52-7a0e-4c57-9f0e-1d2c3b4a5f60'
const VERSAO = '2031-06-10T12:00:00.123456+00:00'
const MENSAGEM_DO_BANCO = 'detalhe-interno-do-banco'
const CERTO = {
  titulo: 'Um título que a pessoa escreveu',
  data: '2031-08-22',
  tipo: '',
  descricao: '',
  local: '',
  inicio: '19:00',
  fim: '21:00',
  observacao: '',
  inscricao_url: '',
}
const REVISAR = { destino: 'revisar-e-publicar' }
const EXPIRADA = [['updateTag', 'eventos'], ['after']]
const POR_TRAS = [['revalidateTag', 'eventos:sem-confirmacao', 'max'], ['after']]

const CRIAR = {
  nome: 'criar',
  acao: criarEvento,
  escondidos: {} as Record<string, string>,
  versao: '',
  lista: '/eventos?aviso=rascunho-salvo',
  semResposta: 'sem-confirmacao',
}
const SALVAR = {
  nome: 'salvar',
  acao: salvarEvento,
  escondidos: { id: ID, versao: VERSAO } as Record<string, string>,
  versao: VERSAO,
  lista: '/eventos?aviso=alteracoes-salvas',
  semResposta: 'indisponivel',
}

let painel: ReturnType<typeof montarPainelFalso>
let noBanco: { publicado: boolean } | null
let naGravacao: () => Promise<Response>
let destinosRecusados = 0

const gravacoes = () => painel.pedidos.filter(({ metodo }) => metodo !== 'GET')
const erroDoBanco = (code: string, status: number) => async () =>
  Response.json({ code, message: MENSAGEM_DO_BANCO }, { status })

function enviar(
  { acao, escondidos }: typeof CRIAR,
  campos: Record<string, string | string[]> = {}
) {
  const formulario = new FormData()
  for (const [nome, valor] of Object.entries({ ...CERTO, ...escondidos, ...campos }))
    for (const um of [valor].flat()) formulario.append(nome, um)
  return resultadoDe(acao(estadoDoEventoNovo(), formulario))
}

beforeEach(() => {
  doCache.pedidos = []
  noBanco = { publicado: false }
  painel = montarPainelFalso()
  painel.entrar()
  naGravacao = async () => Response.json([{ id: ID, alterado_em: VERSAO }])
  painel.bancoResponde(async () => {
    if (painel.pedidos.at(-1)?.metodo !== 'GET') return naGravacao()
    const quando = { data_evento: '2031-08-22T22:00:00+00:00', data_fim: null }
    return Response.json(noBanco ? [{ ...quando, ...noBanco }] : [])
  })
})
afterEach(() => {
  expect(painel.pedidos.filter(({ quem }) => quem !== 'sessao')).toEqual([])
  const registro = painel.registro.join('\n')
  expect(registro).not.toMatch(SEGREDOS)
  expect(registro).not.toContain(MENSAGEM_DO_BANCO)
  desmontarPainelFalso()
})
afterAll(() => {
  process.stdout.write(`Destinos inventados, recusados sem ida ao banco: ${destinosRecusados}\n`)
})

describe.each([CRIAR, SALVAR])('$nome, com "Revisar e publicar"', (qual) => {
  it('guarda e leva à confirmação, sem publicar', async () => {
    expect(await enviar(qual, REVISAR)).toBe(`/eventos/${ID}/publicar`)
    expect(gravacoes()).toHaveLength(1)
    expect(Object.keys(gravacoes()[0]?.corpo ?? {}).sort()).toEqual([
      'data_evento',
      'data_fim',
      'descricao',
      'inscricao_url',
      'local',
      'observacao',
      'tipo',
      'titulo',
    ])
  })

  it('sem o destino, vai à lista', async () => {
    expect(await enviar(qual)).toBe(qual.lista)
  })

  it('na prévia, a confirmação é a de /painel', async () => {
    vi.stubEnv('VERCEL_ENV', 'preview')
    aparelho.cabecalhos = { host: 'previa.vercel.app', origin: 'https://previa.vercel.app' }
    expect(await enviar(qual, REVISAR)).toBe(`/painel/eventos/${ID}/publicar`)
  })

  it.each([
    '',
    'publicar',
    'Revisar-e-publicar',
    'revisar-e-publicar ',
    'https://outro.example/',
    '//outro.example',
    ['revisar-e-publicar', 'https://outro.example/'],
  ])('o destino %j recusa tudo, sem ir ao banco', async (...destino) => {
    expect(await enviar(qual, { destino: destino.flat() })).toEqual({
      ...estadoDoEventoNovo(),
      aviso: 'recusada',
      valores: CERTO,
      versao: qual.versao,
    })
    expect(painel.pedidos).toEqual([])
    expect(doCache.pedidos).toEqual([])
    destinosRecusados += 1
  })

  it('com um campo errado, nada se guarda, e a tela mostra o erro', async () => {
    expect(await enviar(qual, { ...REVISAR, titulo: '' })).toMatchObject({
      aviso: 'invalida',
      erros: { titulo: 'Campo obrigatório.' },
    })
    expect(gravacoes()).toEqual([])
  })

  it('com o serviço de contas fora: o texto e a sessão ficam, e nada vai ao banco', async () => {
    const antes = [...aparelho.cookies]
    painel.servico.quebrar(async () => new Response('x', { status: 503 }))
    expect(await enviar(qual, REVISAR)).toMatchObject({
      aviso: 'sem-conta',
      valores: CERTO,
      versao: qual.versao,
    })
    expect(painel.pedidos).toEqual([])
    expect([...aparelho.cookies]).toEqual(antes)
    expect(aparelho.gravacoes).toBe(0)
  })

  it('sem a confirmação do banco, não vai à confirmação de publicar', async () => {
    naGravacao = erroDoBanco('PGRST002', 503)
    expect(await enviar(qual, REVISAR)).toMatchObject({ aviso: qual.semResposta, valores: CERTO })
  })
})

it('num evento que já está no site, o destino não vale: vai à lista', async () => {
  noBanco = { publicado: true }
  expect(await enviar(SALVAR, REVISAR)).toBe(SALVAR.lista)
  expect(gravacoes()).toHaveLength(1)
})

describe('o site logo depois', () => {
  it.each([true, false])(
    'salvar um evento, publicado %s: a visita seguinte busca de novo',
    async (publicado) => {
      noBanco = { publicado }
      await enviar(SALVAR)
      expect(doCache.pedidos).toEqual(EXPIRADA)
    }
  )

  it('com "Revisar e publicar" também', async () => {
    await enviar(SALVAR, REVISAR)
    expect(doCache.pedidos).toEqual(EXPIRADA)
  })

  it.each([
    ['com o banco fora', erroDoBanco('PGRST002', 503)],
    ['sem rede', async () => Promise.reject(new TypeError(MENSAGEM_DO_BANCO))],
  ])('salvar %s: a guardada continua valendo, e só se renova por trás', async (_caso, resposta) => {
    naGravacao = resposta
    await enviar(SALVAR)
    expect(doCache.pedidos).toEqual(POR_TRAS)
  })

  it.each([
    ['o evento que mudou', async () => Response.json([])],
    ['sem permissão', erroDoBanco('42501', 403)],
    ['com uma restrição do banco', erroDoBanco('23514', 400)],
  ])('salvar, %s: nada mudou, e o site não é avisado', async (_caso, resposta) => {
    naGravacao = resposta
    await enviar(SALVAR)
    expect(gravacoes()).toHaveLength(1)
    expect(doCache.pedidos).toEqual([])
  })

  /* Os que param antes de gravar. O `aviso` prova que o caso parou onde o nome diz. */
  describe.each([CRIAR, SALVAR])('$nome não avisa', (qual) => {
    it.each([
      [
        'sem conta',
        'sem-conta',
        {},
        () => painel.servico.quebrar(async () => new Response('x', { status: 503 })),
      ],
      ['sem origem', 'sem-origem', {}, () => delete aparelho.cabecalhos.origin],
      ['com um campo a mais', 'recusada', { publicado: 'true' }, () => {}],
      ['com um destino inventado', 'recusada', { destino: 'publicar' }, () => {}],
      ['com um campo inválido', 'invalida', { titulo: '' }, () => {}],
    ])('%s', async (_caso, aviso, campos, preparar) => {
      preparar()
      expect(await enviar(qual, { ...REVISAR, ...campos })).toMatchObject({ aviso })
      expect(gravacoes()).toEqual([])
      expect(doCache.pedidos).toEqual([])
    })
  })

  it.each([
    ['com o identificador malformado', 'recusada', { id: 'novo' }],
    ['com a versão malformada', 'recusada', { versao: 'now' }],
    ['com a versão antiga, vista na leitura', 'conflito', {}],
  ])('salvar, %s: nada se grava, e o site não é avisado', async (_caso, aviso, campos) => {
    noBanco = null
    expect(await enviar(SALVAR, campos)).toMatchObject({ aviso })
    expect(gravacoes()).toEqual([])
    expect(doCache.pedidos).toEqual([])
  })

  it.each([
    ['confirmado', async () => Response.json([{ id: ID }])],
    ['sem confirmação', erroDoBanco('PGRST002', 503)],
    ['recusado pelo banco', erroDoBanco('23514', 400)],
  ])('criar, %s, não expira nada: o evento nasce rascunho', async (_caso, resposta) => {
    naGravacao = resposta
    await enviar(CRIAR)
    await enviar(CRIAR, REVISAR)
    expect(gravacoes()).toHaveLength(2)
    expect(doCache.pedidos).toEqual([])
  })
})
