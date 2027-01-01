// @vitest-environment node
/*
 * PUBLICAR, TIRAR DO AR, ARQUIVAR E RESTAURAR UM EVENTO (change publicar-eventos, D3 e D5), com as bibliotecas de verdade e
 * a rede falsa. O banco de verdade está em tests/banco/eventos-do-painel.test.ts, e as 12 combinações, em
 * tests/banco/ciclo-de-vida.test.ts.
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
import * as acoes from './acoes-da-situacao'

vi.mock('next/headers', async () => {
  const falso = await import('../../../tests/banco-da-sessao-falso')
  /* Por função, para um caso poder trocar o que o aparelho responde. */
  return {
    headers: () => falso.cabecalhosDoNext.headers(),
    cookies: () => falso.cabecalhosDoNext.cookies(),
  }
})
const doCache = vi.hoisted(() => ({ pedidos: [] as unknown[][] }))
vi.mock('next/cache', () => ({
  unstable_cache: <T>(funcao: T) => funcao,
  updateTag: (...pedido: unknown[]) => void doCache.pedidos.push(['updateTag', ...pedido]),
  revalidateTag: (...pedido: unknown[]) => void doCache.pedidos.push(['revalidateTag', ...pedido]),
  refresh: () => {},
}))
vi.mock('next/server', async (original) => ({
  ...(await original<typeof import('next/server')>()),
  connection: async () => {},
  after: () => void doCache.pedidos.push(['after']),
}))

const ID = '0b9f6a52-7a0e-4c57-9f0e-1d2c3b4a5f60'
const VERSAO = '2031-06-10T12:00:00.123456+00:00'
const MENSAGEM_DO_BANCO = 'detalhe-interno-do-banco'
const TITULO = 'Um título mandado no pedido'
const ACHAR = { id: `eq.${ID}`, alterado_em: `eq.${VERSAO}`, select: 'alterado_em' }

const ACOES = [
  {
    nome: 'publicarEvento',
    de: { arquivado: 'eq.false', publicado: 'eq.false' },
    grava: { publicado: true },
    aviso: 'publicada',
  },
  {
    nome: 'tirarEventoDoAr',
    de: { arquivado: 'eq.false', publicado: 'eq.true' },
    grava: { publicado: false },
    aviso: 'fora-do-ar',
  },
  {
    nome: 'arquivarEvento',
    de: { arquivado: 'eq.false' },
    grava: { arquivado: true, publicado: false },
    aviso: 'arquivada',
  },
  {
    nome: 'restaurarEvento',
    de: { arquivado: 'eq.true' },
    grava: { arquivado: false, publicado: false },
    aviso: 'restaurada',
  },
] as const

let painel: ReturnType<typeof montarPainelFalso>
let barrados = 0

const nadaFoiAoBanco = () => {
  expect(painel.pedidos, 'o banco recebeu pedido').toEqual([])
  expect(doCache.pedidos, 'o site foi avisado').toEqual([])
  barrados += 1
}
const erroDoBanco = (code: string, status: number) => async () =>
  Response.json({ code, message: MENSAGEM_DO_BANCO, details: TITULO }, { status })

beforeEach(() => {
  doCache.pedidos = []
  painel = montarPainelFalso()
  painel.entrar()
  painel.bancoResponde(async () => Response.json([{ alterado_em: VERSAO }]))
})
afterEach(() => {
  expect(painel.pedidos.filter(({ quem }) => quem !== 'sessao')).toEqual([])
  const registro = painel.registro.join('\n')
  expect(registro).not.toMatch(SEGREDOS)
  expect(registro).not.toContain(MENSAGEM_DO_BANCO)
  expect(registro).not.toContain(TITULO)
  expect(registro).not.toContain(ID)
  desmontarPainelFalso()
})
afterAll(() => {
  process.stdout.write(
    `Ações da situação dos eventos: ${ACOES.length}, ${barrados} envios barrados sem pedido ao banco\n`
  )
})

it('são as quatro, e nenhuma outra', () => {
  expect(Object.keys(acoes).sort()).toEqual(ACOES.map(({ nome }) => nome).sort())
})

describe.each(ACOES)('$nome', ({ nome, de, grava, aviso }) => {
  /** Envia o formulário, e devolve para onde a pessoa foi. */
  const enviar = (campos: Record<string, string> = {}) => {
    const formulario = new FormData()
    for (const [campo, valor] of Object.entries({ id: ID, versao: VERSAO, ...campos }))
      formulario.set(campo, valor)
    return resultadoDe(acoes[nome](formulario))
  }

  it('grava só a mudança dela, na versão e na situação de partida, e leva à lista', async () => {
    const forjados = {
      publicado: 'true',
      arquivado: 'true',
      situacao: 'publicada',
      titulo: TITULO,
      autor_id: ID,
      acao: 'publicar',
      aviso: 'rascunho-salvo',
      destino: 'https://outro.site',
      busca: 'x',
    }
    expect(await enviar(forjados)).toBe(`/eventos?aviso=${aviso}`)
    expect(painel.pedidos).toHaveLength(1)
    const [pedido] = painel.pedidos
    expect(pedido).toMatchObject({ metodo: 'PATCH', tabela: 'eventos', quem: 'sessao' })
    expect(pedido!.corpo).toEqual(grava)
    expect(Object.fromEntries(pedido!.busca)).toEqual({ ...ACHAR, ...de })
    expect(painel.registro).toEqual([])
  })

  it('confirmada: o site busca a versão nova já, e de novo depois', async () => {
    await enviar()
    expect(doCache.pedidos).toEqual([['updateTag', 'eventos'], ['after']])
  })

  it('na prévia, a lista é a de /painel', async () => {
    vi.stubEnv('VERCEL_ENV', 'preview')
    aparelho.cabecalhos = { host: 'previa.vercel.app', origin: 'https://previa.vercel.app' }
    expect(await enviar()).toBe(`/painel/eventos?aviso=${aviso}`)
  })

  it('sem sessão: leva à entrada, e nada muda', async () => {
    aparelho.cookies.clear()
    expect(await enviar()).toBe('/entrar')
    nadaFoiAoBanco()
  })

  it('conta sem papel: leva à entrada, e nada muda', async () => {
    Object.assign(painel.ana, { app_metadata: {} })
    expect(await enviar()).toBe('/entrar')
    nadaFoiAoBanco()
  })

  /* Não há texto digitado a perder, e a ação para aqui. */
  it('o serviço de contas sem resposta: leva à entrada, e nada muda', async () => {
    painel.servico.quebrar(async () => new Response('x', { status: 503 }))
    expect(await enviar()).toMatch(/^\/entrar/)
    nadaFoiAoBanco()
  })

  it.each(['liacup.com.br', 'www.liacup.com.br'])('pelo endereço %s: 404', async (host) => {
    aparelho.cabecalhos = { host, origin: `https://${host}` }
    expect(await enviar()).toBe('404')
    nadaFoiAoBanco()
  })

  it('sem origem: nada muda, e o aviso diz que não deu', async () => {
    delete aparelho.cabecalhos.origin
    expect(await enviar()).toBe('/eventos?aviso=nao-feito')
    nadaFoiAoBanco()
  })

  it('sem origem, malformado e sem sessão: quem responde é a guarda', async () => {
    delete aparelho.cabecalhos.origin
    aparelho.cookies.clear()
    expect(await enviar({ id: 'x' })).toBe('/entrar')
    nadaFoiAoBanco()
  })

  it.each([
    ['id', ''],
    ['id', 'novo'],
    ['id', `${ID},publicado.eq.true`],
    ['versao', ''],
    ['versao', 'now'],
    ['versao', `${VERSAO}x`],
  ])('%s = %j: nada muda, sem pedido', async (campo, valor) => {
    expect(await enviar({ [campo]: valor })).toBe('/eventos?aviso=nao-feito')
    nadaFoiAoBanco()
  })

  it.each([
    ['nenhuma linha na versão e na situação', async () => Response.json([]), 'mudou-antes'],
    ['sem permissão', erroDoBanco('42501', 403), 'nao-feito'],
    ['com a sessão que acabou no meio', erroDoBanco('PGRST303', 401), 'nao-feito'],
    ['com uma restrição do banco', erroDoBanco('23514', 400), 'nao-feito'],
  ])('%s: o aviso é da lista fechada, e o site não é avisado', async (_, resposta, esperado) => {
    painel.bancoResponde(resposta)
    expect(await enviar()).toBe(`/eventos?aviso=${esperado}`)
    expect(painel.pedidos).toHaveLength(1)
    expect(doCache.pedidos).toEqual([])
  })

  it.each([
    ['com o banco fora', erroDoBanco('PGRST002', 503)],
    ['sem rede', async () => Promise.reject(new TypeError(MENSAGEM_DO_BANCO))],
  ])('%s: não houve confirmação, e a guardada do site continua valendo', async (_, resposta) => {
    painel.bancoResponde(resposta)
    expect(await enviar()).toBe('/eventos?aviso=sem-confirmacao')
    expect(doCache.pedidos).toEqual([
      ['revalidateTag', 'eventos:sem-confirmacao', 'max'],
      ['after'],
    ])
  })

  it('o banco que não responde: em 5 segundos, sem confirmação', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    painel.bancoResponde(() => new Promise(() => {}))
    let visto: unknown = 'esperando'
    void enviar().then((resultado) => (visto = resultado))
    await vi.waitUntil(() => painel.pedidos.length === 1)
    await vi.advanceTimersByTimeAsync(4_000)
    expect(visto).toBe('esperando')
    await vi.advanceTimersByTimeAsync(1_000)
    expect(visto).toBe('/eventos?aviso=sem-confirmacao')
  })

  it('a sessão que some entre a guarda e o banco: não feito, sem pedido', async () => {
    const cookies = cabecalhosDoNext.cookies
    let leituras = 0
    vi.spyOn(cabecalhosDoNext, 'cookies').mockImplementation(async () => {
      leituras += 1
      if (leituras > 1) aparelho.cookies.clear()
      return cookies()
    })
    expect(await enviar()).toBe('/eventos?aviso=nao-feito')
    nadaFoiAoBanco()
  })
})
