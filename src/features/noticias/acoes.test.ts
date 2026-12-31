// @vitest-environment node
/*
 * CRIAR E SALVAR (change painel-de-noticias, D3 e D5), com as bibliotecas de verdade e a rede falsa. "0
 * pedidos" aqui é zero chamada ao banco. O banco de verdade está em tests/banco/noticias-do-painel.test.ts.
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
import { criarNoticia, salvarNoticia } from './acoes'
import { estadoDaNoticiaNova } from './regras'

vi.mock('next/headers', async () => {
  const falso = await import('../../../tests/banco-da-sessao-falso')
  /* Por função, para um caso poder trocar o que o aparelho responde. */
  return {
    headers: () => falso.cabecalhosDoNext.headers(),
    cookies: () => falso.cabecalhosDoNext.cookies(),
  }
})
/* O que se pediu ao cache do Next, na ordem (change publicar-noticias, D5). */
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
const TITULO = 'Um título que a pessoa escreveu'
const CERTA = {
  titulo: TITULO,
  categoria: 'liga',
  resumo: 'O resumo',
  data_noticia: '2031-06-10',
  fonte: '',
  link_externo: '',
}
const GRAVADA = { ...CERTA, fonte: null, link_externo: null }
const SEM_ERRO = {
  titulo: null,
  categoria: null,
  resumo: null,
  data_noticia: null,
  fonte: null,
  link_externo: null,
}

const CRIAR = {
  nome: 'criar',
  acao: criarNoticia,
  escondidos: {} as Record<string, string>,
  versao: '',
  metodo: 'POST',
  aviso: 'rascunho-salvo',
  semResposta: 'sem-confirmacao',
}
const SALVAR = {
  nome: 'salvar',
  acao: salvarNoticia,
  escondidos: { id: ID, versao: VERSAO } as Record<string, string>,
  versao: VERSAO,
  metodo: 'PATCH',
  aviso: 'alteracoes-salvas',
  semResposta: 'indisponivel',
}
const ACOES = [CRIAR, SALVAR]

let painel: ReturnType<typeof montarPainelFalso>
let barrados = 0

function enviar({ acao, escondidos }: typeof CRIAR, campos: Record<string, string> = {}) {
  const formulario = new FormData()
  for (const [nome, valor] of Object.entries({ ...CERTA, ...escondidos, ...campos }))
    formulario.set(nome, valor)
  return resultadoDe(acao(estadoDaNoticiaNova(''), formulario))
}
const nadaFoiAoBanco = () => {
  expect(painel.pedidos, 'o banco recebeu pedido').toEqual([])
  barrados += 1
}
const erroDoBanco = (code: string, status: number) => async () =>
  Response.json({ code, message: MENSAGEM_DO_BANCO, details: TITULO }, { status })

beforeEach(() => {
  doCache.pedidos = []
  painel = montarPainelFalso()
  painel.entrar()
  painel.bancoResponde(async () => Response.json([{ id: ID, alterado_em: VERSAO }]))
})
afterEach(() => {
  expect(painel.pedidos.filter(({ quem }) => quem !== 'sessao')).toEqual([])
  const registro = painel.registro.join('\n')
  expect(registro).not.toMatch(SEGREDOS)
  expect(registro).not.toContain(MENSAGEM_DO_BANCO)
  expect(registro).not.toContain(TITULO)
  desmontarPainelFalso()
})
afterAll(() => {
  process.stdout.write(
    `Ações das notícias: ${ACOES.length} que gravam, ${barrados} envios barrados sem pedido ao banco\n`
  )
})

describe.each(ACOES)('$nome', (qual) => {
  const { metodo, versao, aviso, semResposta } = qual

  it('grava só os seis campos e leva à lista, com o aviso', async () => {
    const forjados = {
      publicado: 'true',
      arquivado: 'true',
      ordem: '9',
      autor_id: ID,
      criado_em: VERSAO,
      alterado_em: VERSAO,
      corpo: 'x',
      imagem_url: 'https://exemplo.org/a.png',
      destino: 'https://outro.site',
      id: ID,
    }
    expect(await enviar(qual, forjados)).toBe(`/noticias?aviso=${aviso}`)
    expect(painel.pedidos).toMatchObject([{ metodo, tabela: 'noticias', quem: 'sessao' }])
    expect(painel.pedidos[0]?.corpo).toEqual(GRAVADA)
    expect(painel.registro).toEqual([])
  })

  /* Change publicar-noticias, D4. O identificador é o do banco, e não o que o pedido disser. */
  it('"Revisar e publicar" grava o mesmo e leva à confirmação de publicar', async () => {
    const revisar = { destino: 'revisar-e-publicar', publicado: 'true' }
    expect(await enviar(qual, revisar)).toBe(`/noticias/${ID}/publicar`)
    expect(painel.pedidos).toHaveLength(1)
    expect(painel.pedidos[0]?.corpo).toEqual(GRAVADA)
    vi.stubEnv('VERCEL_ENV', 'preview')
    expect(await enviar(qual, revisar)).toBe(`/painel/noticias/${ID}/publicar`)
  })

  it.each(['', 'publicar', 'Revisar-e-publicar', '//outro.site', '/noticias/x/arquivar'])(
    'o destino %j é a lista',
    async (destino) => {
      expect(await enviar(qual, { destino })).toBe(`/noticias?aviso=${aviso}`)
    }
  )

  it('"Revisar e publicar" com um campo errado: o erro, como em "Salvar"', async () => {
    const campos = { destino: 'revisar-e-publicar', titulo: '' }
    expect(await enviar(qual, campos)).toMatchObject({
      aviso: 'invalida',
      erros: { titulo: 'Campo obrigatório.' },
    })
    nadaFoiAoBanco()
  })

  it('na prévia, a lista é a de /painel', async () => {
    vi.stubEnv('VERCEL_ENV', 'preview')
    aparelho.cabecalhos = { host: 'previa.vercel.app', origin: 'https://previa.vercel.app' }
    expect(await enviar(qual)).toBe(`/painel/noticias?aviso=${aviso}`)
  })

  it('sem sessão: leva à entrada, e nada é gravado', async () => {
    aparelho.cookies.clear()
    expect(await enviar(qual)).toBe('/entrar')
    nadaFoiAoBanco()
  })

  it('conta sem papel: leva à entrada, e nada é gravado', async () => {
    Object.assign(painel.ana, { app_metadata: {} })
    expect(await enviar(qual)).toBe('/entrar')
    nadaFoiAoBanco()
  })

  it.each(['liacup.com.br', 'www.liacup.com.br'])('pelo endereço %s: 404', async (host) => {
    aparelho.cabecalhos = { host, origin: `https://${host}` }
    expect(await enviar(qual)).toBe('404')
    nadaFoiAoBanco()
  })

  /* Change painel-de-eventos, D7. */
  it('o serviço de contas sem resposta: o que foi digitado volta, a sessão fica, e depois grava', async () => {
    const antes = [...aparelho.cookies]
    painel.servico.quebrar(async () => new Response('x', { status: 503 }))
    const devolvido = { valores: CERTA, versao, erros: SEM_ERRO, aviso: 'sem-conta' }
    expect(await enviar(qual)).toEqual(devolvido)
    /* Também sem origem: quem responde é a guarda. */
    delete aparelho.cabecalhos.origin
    expect(await enviar(qual)).toEqual(devolvido)
    expect(painel.servico.pedidos).toEqual(['user', 'user'])
    nadaFoiAoBanco()
    expect(doCache.pedidos).toEqual([])
    expect([...aparelho.cookies]).toEqual(antes)
    expect(aparelho.gravacoes).toBe(0)
    painel.servico.consertar()
    aparelho.cabecalhos.origin = 'https://painel.liacup.com.br'
    expect(await enviar(qual)).toBe(`/noticias?aviso=${aviso}`)
    expect(painel.pedidos).toHaveLength(1)
  })

  it('o serviço de contas sem resposta, pelo endereço do site ou sem sessão: como antes', async () => {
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

  it('sem origem: nada é gravado, e o que foi digitado volta', async () => {
    delete aparelho.cabecalhos.origin
    expect(await enviar(qual)).toEqual({
      valores: CERTA,
      versao,
      erros: SEM_ERRO,
      aviso: 'sem-origem',
    })
    nadaFoiAoBanco()
  })

  it('sem origem e sem sessão: quem responde é a guarda', async () => {
    delete aparelho.cabecalhos.origin
    aparelho.cookies.clear()
    expect(await enviar(qual)).toBe('/entrar')
    nadaFoiAoBanco()
  })

  it('todos os campos errados de uma vez, com o que foi digitado', async () => {
    const digitados = {
      titulo: '   ',
      categoria: 'outra',
      resumo: 'x'.repeat(501),
      data_noticia: '2031-02-30',
      fonte: 'x'.repeat(121),
      link_externo: 'http://exemplo.org',
    }
    expect(await enviar(qual, digitados)).toEqual({
      valores: digitados,
      versao,
      aviso: 'invalida',
      erros: {
        titulo: 'Campo obrigatório.',
        categoria: 'Escolha uma categoria.',
        resumo: 'Use até 500 caracteres.',
        data_noticia: 'Informe uma data que existe.',
        fonte: 'Use até 120 caracteres.',
        link_externo: 'Informe um endereço completo, começando com https://.',
      },
    })
    nadaFoiAoBanco()
  })

  it.each([
    ['sem permissão', erroDoBanco('42501', 403), 'recusada'],
    ['com a sessão que acabou no meio', erroDoBanco('PGRST303', 401), 'recusada'],
    ['com uma restrição do banco', erroDoBanco('23514', 400), 'recusada'],
    ['com o banco fora', erroDoBanco('PGRST002', 503), semResposta],
    ['sem rede', async () => Promise.reject(new TypeError(MENSAGEM_DO_BANCO)), semResposta],
  ])('%s: o aviso, sem o detalhe do banco', async (_caso, resposta, esperado) => {
    painel.bancoResponde(resposta)
    expect(await enviar(qual)).toEqual({
      valores: CERTA,
      versao,
      erros: SEM_ERRO,
      aviso: esperado,
    })
    expect(painel.pedidos).toHaveLength(1)
  })

  it('o banco que não responde: para em 5 segundos, com o que foi digitado', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    painel.bancoResponde(() => new Promise(() => {}))
    let visto: unknown = 'esperando'
    void enviar(qual).then((resultado) => (visto = resultado))
    await vi.waitUntil(() => painel.pedidos.length === 1)
    await vi.advanceTimersByTimeAsync(4_000)
    expect(visto).toBe('esperando')
    await vi.advanceTimersByTimeAsync(1_000)
    expect(visto).toMatchObject({ valores: CERTA, aviso: semResposta })
  })

  it('a sessão que some entre a guarda e o banco: recusada, sem pedido', async () => {
    const cookies = cabecalhosDoNext.cookies
    let leituras = 0
    vi.spyOn(cabecalhosDoNext, 'cookies').mockImplementation(async () => {
      leituras += 1
      if (leituras > 1) aparelho.cookies.clear()
      return cookies()
    })
    expect(await enviar(qual)).toMatchObject({ aviso: 'recusada', valores: CERTA })
    nadaFoiAoBanco()
  })
})

describe('só ao salvar', () => {
  it('o serviço de contas sem resposta, com a versão malformada: ela não volta à tela', async () => {
    painel.servico.quebrar(async () => new Response('x', { status: 503 }))
    expect(await enviar(SALVAR, { versao: 'now' })).toMatchObject({
      aviso: 'sem-conta',
      versao: '',
    })
    nadaFoiAoBanco()
  })

  it('acha a linha pelo identificador e pela versão que a pessoa abriu', async () => {
    await enviar(SALVAR)
    const { busca } = painel.pedidos[0]!
    expect(busca.get('id')).toBe(`eq.${ID}`)
    expect(busca.get('alterado_em')).toBe(`eq.${VERSAO}`)
  })

  it('confirmada: o site busca a versão nova já, e de novo depois', async () => {
    await enviar(SALVAR)
    expect(doCache.pedidos).toEqual([['updateTag', 'noticias'], ['after']])
  })

  it('sem confirmação: a resposta guardada do site continua valendo até a nova chegar', async () => {
    painel.bancoResponde(erroDoBanco('PGRST002', 503))
    expect(await enviar(SALVAR)).toMatchObject({ aviso: 'indisponivel' })
    expect(doCache.pedidos).toEqual([
      ['revalidateTag', 'noticias:sem-confirmacao', 'max'],
      ['after'],
    ])
  })

  it('o que não mudou nada não mexe no site', async () => {
    painel.bancoResponde(async () => Response.json([]))
    await enviar(SALVAR)
    painel.bancoResponde(erroDoBanco('42501', 403))
    await enviar(SALVAR)
    await enviar(SALVAR, { titulo: '' })
    expect(doCache.pedidos).toEqual([])
  })

  it('a arquivada não se altera: a condição vai no pedido que grava', async () => {
    await enviar(SALVAR)
    expect(painel.pedidos[0]!.busca.get('arquivado')).toBe('eq.false')
  })

  it('outra pessoa salvou antes: conflito, com o digitado e a versão que ela abriu', async () => {
    painel.bancoResponde(async () => Response.json([]))
    expect(await enviar(SALVAR)).toEqual({
      valores: CERTA,
      versao: VERSAO,
      erros: SEM_ERRO,
      aviso: 'conflito',
    })
  })

  it.each([
    ['id', ''],
    ['id', 'nova'],
    ['id', `${ID},publicado.eq.true`],
    ['versao', ''],
    ['versao', 'now'],
    ['versao', `${VERSAO}x`],
  ])('%s = %j: recusada, sem pedido, e não volta à tela', async (campo, valor) => {
    const resultado = await enviar(SALVAR, { [campo]: valor })
    expect(resultado).toMatchObject({
      aviso: 'recusada',
      versao: campo === 'versao' ? '' : VERSAO,
    })
    nadaFoiAoBanco()
  })
})

it('criar não mexe no site, com ou sem resposta: a notícia nasce rascunho', async () => {
  await enviar(CRIAR)
  painel.bancoResponde(erroDoBanco('PGRST002', 503))
  await enviar(CRIAR)
  expect(painel.pedidos).toHaveLength(2)
  expect(doCache.pedidos).toEqual([])
})
