// @vitest-environment node
/*
 * A SESSÃO, O COOKIE E AS DUAS GUARDAS (change entrar-no-painel, D2 e D3; spec entrada-no-painel),
 * com a biblioteca de verdade e um serviço de contas falso no lugar da rede. O `cookies()` do Next
 * é imitado, inclusive a recusa de gravar dentro de uma página.
 */
import { NextRequest } from 'next/server'
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { proxy } from '@/proxy'
import {
  cookiesPara,
  ENDERECO_FALSO,
  MARCA_DO_SERVICO,
  servicoDeContasFalso,
} from '../../../tests/servico-de-contas-falso'
import { exigirPainelNoAr, exigirPapelDaDiretoria } from './guarda-do-painel'
import { MILISSEGUNDOS_DE_TEMPO_LIMITE } from './pedido-ao-banco'
import { criarSessao, encerrarSessoesDaConta } from './sessao'

type Gravado = { valor: string; opcoes: Record<string, unknown> }
const navegador = { cookies: new Map<string, string>(), gravados: new Map<string, Gravado>() }
let numaPagina = false
/** Por onde o pedido chegou (change painel-em-subdominio). */
let host: string

vi.mock('next/headers', () => ({
  headers: async () => new Headers({ host }),
  cookies: async () => ({
    getAll: () => [...navegador.cookies].map(([name, value]) => ({ name, value })),
    set: (nome: string, valor: string, opcoes: Record<string, unknown>) => {
      if (numaPagina) throw new Error('Cookies can only be modified in a Server Action')
      navegador.gravados.set(nome, { valor, opcoes })
      if (opcoes.maxAge === 0) navegador.cookies.delete(nome)
      else navegador.cookies.set(nome, valor)
    },
  }),
}))
vi.mock('next/server', async (original) => ({
  ...(await original<typeof import('next/server')>()),
  connection: async () => {},
}))

const pessoa = (nome: string, papel?: string, resto: object = {}) => ({
  id: `id-${nome}`,
  email: `${nome}@example.com`,
  senha: `senha-de-${nome}`,
  app_metadata: papel ? { papel } : {},
  ...resto,
})

let contas: ReturnType<typeof pessoa>[]
let servico: ReturnType<typeof servicoDeContasFalso>
let registro: string[]
let cookiesConferidos = 0
let recusasDaGuarda = 0

beforeEach(() => {
  contas = [
    pessoa('ana', 'administrador'),
    pessoa('edu', 'editor'),
    pessoa('sem'),
    pessoa('ban', 'editor', { banned_until: '2099-01-01T00:00:00Z' }),
    pessoa('apa', 'editor', { deleted_at: '2026-01-01T00:00:00Z' }),
  ]
  servico = servicoDeContasFalso(contas)
  registro = []
  navegador.cookies.clear()
  navegador.gravados.clear()
  numaPagina = false
  host = 'painel.liacup.com.br'
  vi.stubGlobal('fetch', servico.buscar)
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', ENDERECO_FALSO)
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY', 'chave-de-mentira')
  vi.stubEnv('SITE_PUBLICADO', 'true')
  vi.stubEnv('PAINEL_PUBLICADO', 'true')
  for (const nivel of ['error', 'warn', 'log'] as const)
    vi.spyOn(console, nivel).mockImplementation((...partes) => {
      registro.push(partes.map(String).join(' '))
    })
})

afterEach(() => {
  /* Em nenhum caso a mensagem do serviço, um e-mail, uma senha ou um token chega ao registro. */
  expect(registro.join('\n')).not.toMatch(
    new RegExp(`${MARCA_DO_SERVICO}|@example|senha-de|acesso-|renovacao-`)
  )
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
})

const conta = (nome: string) => contas.find((c) => c.id === `id-${nome}`)!

/** Põe no navegador a sessão da conta, com a validade do token em segundos. */
function comSessaoDe(nome: string, validade?: number) {
  const sessao = servico.abrir(conta(nome), validade)
  for (const { name, value } of cookiesPara(sessao)) navegador.cookies.set(name, value)
  return sessao
}

/** Para onde a guarda manda: '404', o endereço do redirecionamento, ou a conta. */
async function guarda(qual: () => Promise<unknown> = exigirPapelDaDiretoria) {
  try {
    return await qual()
  } catch (erro) {
    const digest = String((erro as { digest?: string }).digest)
    if (digest.startsWith('NEXT_HTTP_ERROR_FALLBACK;404')) return '404'
    if (digest.startsWith('NEXT_REDIRECT')) return digest.split(';')[2]
    throw erro
  }
}

function conferirOpcoes(gravados: Iterable<Gravado>) {
  let vistos = 0
  for (const { opcoes } of gravados) {
    expect(opcoes).toEqual({
      httpOnly: true,
      secure: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 43_200,
    })
    vistos += 1
  }
  expect(vistos).toBeGreaterThan(0)
  cookiesConferidos += vistos
}

/** Como o serviço de contas falha, sem recusar ninguém. */
const FALHAS = {
  'fora do ar': async () => new Response('x', { status: 503 }),
  'com erro': async () => Response.json({ code: 500, msg: MARCA_DO_SERVICO }, { status: 500 }),
  'com o limite de pedidos cheio': async () =>
    Response.json({ code: 429, msg: MARCA_DO_SERVICO }, { status: 429 }),
  'recusando a chave': async () =>
    Response.json({ code: 401, msg: MARCA_DO_SERVICO }, { status: 401 }),
  'com uma resposta que não se entende': async () => new Response('<html>', { status: 418 }),
  'sem rede': async () => Promise.reject(new TypeError(MARCA_DO_SERVICO)),
}

describe('criar a sessão', () => {
  it.each(['ana', 'edu'])('%s entra, e o cookie tem as cinco proteções', async (nome) => {
    const resultado = await criarSessao(`${nome}@example.com`, `senha-de-${nome}`)
    expect(resultado).toMatchObject({ situacao: 'entrou', conta: { id: `id-${nome}` } })
    conferirOpcoes(navegador.gravados.values())
    expect(await guarda()).toMatchObject({
      id: `id-${nome}`,
      papel: conta(nome).app_metadata.papel,
    })
  })

  it('sessão grande vira pedaços, e os pedaços que sobram da antiga são apagados', async () => {
    Object.assign(conta('ana'), { user_metadata: { nota: 'x'.repeat(4000) } })
    await criarSessao('ana@example.com', 'senha-de-ana')
    expect(navegador.cookies.size).toBeGreaterThan(1)
    expect(await guarda()).toMatchObject({ id: 'id-ana' })
    await criarSessao('edu@example.com', 'senha-de-edu')
    expect([...navegador.cookies.keys()]).toEqual(['__Host-liacup-painel'])
    expect(await guarda()).toMatchObject({ id: 'id-edu' })
  })

  it.each([
    ['senha errada', 'ana@example.com', 'outra', 'recusada'],
    ['e-mail sem conta', 'ninguem@example.com', 'outra', 'recusada'],
    ['conta banida', 'ban@example.com', 'senha-de-ban', 'recusada'],
    ['conta apagada', 'apa@example.com', 'senha-de-apa', 'recusada'],
    ['conta sem papel', 'sem@example.com', 'senha-de-sem', 'sem-acesso'],
  ])(
    '%s: nada gravado e nenhuma sessão aberta no serviço',
    async (_caso, email, senha, situacao) => {
      expect(await criarSessao(email, senha)).toEqual({ situacao })
      expect(navegador.gravados.size).toBe(0)
      expect(servico.sessoesAbertas()).toBe(0)
      expect(registro).toEqual([])
    }
  )

  it.each([
    ['fora do ar', async () => new Response('x', { status: 503 }), 'rede'],
    ['sem rede', async () => Promise.reject(new Error('ECONNREFUSED')), 'rede'],
    [
      'chave errada',
      async () => Response.json({ msg: MARCA_DO_SERVICO }, { status: 401 }),
      '(401)',
    ],
    ['com excesso', async () => Response.json({ msg: MARCA_DO_SERVICO }, { status: 429 }), '(429)'],
  ])('serviço %s: indisponível, com uma linha fixa no registro', async (_caso, defeito, motivo) => {
    servico.quebrar(defeito)
    expect(await criarSessao('ana@example.com', 'senha-de-ana')).toEqual({
      situacao: 'indisponivel',
    })
    expect(registro).toHaveLength(1)
    expect(registro[0]).toContain(motivo)
    expect(navegador.gravados.size).toBe(0)
  })

  it('serviço que não responde: para em 5 segundos', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    servico.quebrar(() => new Promise(() => {}))
    const resposta = criarSessao('ana@example.com', 'senha-de-ana')
    await vi.advanceTimersByTimeAsync(MILISSEGUNDOS_DE_TEMPO_LIMITE)
    expect(await resposta).toEqual({ situacao: 'indisponivel' })
    expect(registro[0]).toContain('tempo esgotado')
  })

  it('sem a configuração: indisponível, e nenhum pedido', async () => {
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', '')
    expect(await criarSessao('ana@example.com', 'x')).toEqual({ situacao: 'indisponivel' })
    expect(servico.pedidos).toEqual([])
  })
})

describe('as guardas', () => {
  it.each([
    [undefined, 'true'],
    ['TRUE', 'true'],
    ['true', undefined],
    ['true', 'TRUE'],
    [undefined, undefined],
  ])('SITE_PUBLICADO=%j e PAINEL_PUBLICADO=%j: 404 nas duas, sem pedido', async (site, painel) => {
    comSessaoDe('ana')
    vi.stubEnv('SITE_PUBLICADO', site)
    vi.stubEnv('PAINEL_PUBLICADO', painel)
    expect(await guarda(exigirPainelNoAr)).toBe('404')
    expect(await guarda()).toBe('404')
    expect(servico.pedidos).toEqual([])
    expect(navegador.gravados.size).toBe(0)
    recusasDaGuarda += 2
  })

  it.each(['liacup.com.br', 'www.liacup.com.br', 'painel.liacup.com.br.outro.site', ''])(
    'pelo endereço %j, com tudo ligado: 404 nas duas, sem pedido e sem tocar no cookie',
    async (deFora) => {
      comSessaoDe('ana')
      host = deFora
      expect(await guarda(exigirPainelNoAr)).toBe('404')
      expect(await guarda()).toBe('404')
      expect(servico.pedidos).toEqual([])
      expect(navegador.gravados.size).toBe(0)
      recusasDaGuarda += 2
    }
  )

  it('na prévia, onde os lados são um só, a guarda passa em qualquer endereço', async () => {
    comSessaoDe('ana')
    host = 'portal-git-branch.vercel.app'
    vi.stubEnv('VERCEL_ENV', 'preview')
    expect(await guarda()).toMatchObject({ id: 'id-ana' })
  })

  it('no ar: a da entrada passa sem sessão, e a do papel leva à entrada, sem pedido', async () => {
    expect(await guarda(exigirPainelNoAr)).toBeUndefined()
    expect(await guarda()).toBe('/entrar')
    expect(servico.pedidos).toEqual([])
    expect(navegador.gravados.size).toBe(0)
    recusasDaGuarda += 1
  })

  it.each([
    ['production', 'painel.liacup.com.br', '/entrar'],
    ['preview', 'portal-git-branch.vercel.app', '/painel/entrar'],
  ])('em %s, por %s, a recusa leva a %s, e "Sair" sem resposta, ao aviso', async (...caso) => {
    const [ambiente, por, entrada] = caso
    vi.stubEnv('VERCEL_ENV', ambiente)
    host = por
    const aoSair = () => guarda(() => exigirPapelDaDiretoria('entradaComAviso'))
    expect(await guarda()).toBe(entrada)
    /* Sem sessão, não há outro aparelho a avisar. */
    expect(await aoSair()).toBe(entrada)
    comSessaoDe('ana')
    servico.quebrar(async () => new Response('x', { status: 503 }))
    expect(await aoSair()).toBe(`${entrada}?aviso=outros-aparelhos`)
    recusasDaGuarda += 3
  })

  it('pergunta ao serviço a cada pedido, uma vez', async () => {
    comSessaoDe('ana')
    await guarda()
    await guarda()
    expect(servico.pedidos).toEqual(['user', 'user'])
  })

  it('RP-12: o cookie diz administrador, e o serviço diz que não: recusa', async () => {
    const sessao = servico.abrir(conta('sem'))
    sessao.user.app_metadata = { papel: 'administrador' }
    for (const { name, value } of cookiesPara(sessao)) navegador.cookies.set(name, value)
    expect(await guarda()).toBe('/entrar')
    expect(servico.pedidos).toEqual(['user'])
    recusasDaGuarda += 1
  })

  it.each([
    ['perde o papel', { app_metadata: {} }],
    ['vira colaborador', { app_metadata: { papel: 'colaborador' } }],
    ['é banida', { banned_until: '2099-01-01T00:00:00Z' }],
    ['é apagada, com o papel devolvido', { deleted_at: '2026-01-01T00:00:00Z' }],
  ])('a conta que %s com a sessão aberta é recusada no pedido seguinte', async (_c, mudanca) => {
    comSessaoDe('ana')
    expect(await guarda()).toMatchObject({ id: 'id-ana' })
    Object.assign(conta('ana'), mudanca)
    expect(await guarda()).toBe('/entrar')
    expect(navegador.cookies.size).toBe(0)
    recusasDaGuarda += 1
  })

  it.each([
    ['texto solto', 'qualquer'],
    ['base64 quebrado', 'base64-%%%'],
    ['objeto sem token', `base64-${Buffer.from('{"a":1}').toString('base64url')}`],
  ])('sessão inventada (%s): recusa, sem pedido, e apaga', async (_caso, valor) => {
    navegador.cookies.set('__Host-liacup-painel', valor)
    expect(await guarda()).toBe('/entrar')
    expect(servico.pedidos).toEqual([])
    expect(navegador.cookies.size).toBe(0)
    recusasDaGuarda += 1
  })

  it('token inventado: o serviço recusa', async () => {
    const sessao = { ...servico.abrir(conta('ana')), access_token: 'inventado' }
    for (const { name, value } of cookiesPara(sessao)) navegador.cookies.set(name, value)
    expect(await guarda()).toBe('/entrar')
    recusasDaGuarda += 1
  })

  it('serviço fora do ar: recusa, e o registro diz só a categoria', async () => {
    comSessaoDe('ana')
    servico.quebrar(async () => new Response('x', { status: 503 }))
    expect(await guarda()).toBe('/entrar')
    expect(registro).toEqual(['[painel] leitura indisponivel: rede'])
    recusasDaGuarda += 1
  })

  /* Change imagem-das-noticias, D2: o pedido da foto não encerra a sessão da página que a mostra. */
  describe('com o destino da porta da foto', () => {
    const naFoto = () => guarda(() => exigirPapelDaDiretoria('naoEncontrada'))

    it.each(Object.entries(FALHAS))(
      'o serviço %s: 404, sem tocar no cookie; sem esse destino, a entrada, e o cookie sai',
      async (_caso, falha) => {
        comSessaoDe('ana')
        const antes = [...navegador.cookies]
        servico.quebrar(falha)
        expect(await naFoto()).toBe('404')
        expect(navegador.gravados.size).toBe(0)
        expect([...navegador.cookies]).toEqual(antes)
        /* De volta o serviço, a mesma sessão vale. */
        servico.consertar()
        expect(await guarda()).toMatchObject({ id: 'id-ana' })
        servico.quebrar(falha)
        expect(await guarda()).toBe('/entrar')
        expect(navegador.cookies.size).toBe(0)
        recusasDaGuarda += 2
      }
    )

    it('o serviço que não responde: 404 em 5 segundos, sem tocar no cookie', async () => {
      vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
      comSessaoDe('ana')
      servico.quebrar(() => new Promise(() => {}))
      const resultado = naFoto()
      await vi.advanceTimersByTimeAsync(MILISSEGUNDOS_DE_TEMPO_LIMITE)
      expect(await resultado).toBe('404')
      expect(navegador.gravados.size).toBe(0)
      recusasDaGuarda += 1
    })

    it('o token vencido que não se renovou: 404, sem pedido e sem tocar no cookie', async () => {
      comSessaoDe('ana', -10)
      expect(await naFoto()).toBe('404')
      expect(servico.pedidos).toEqual([])
      expect(navegador.gravados.size).toBe(0)
      recusasDaGuarda += 1
    })

    it.each([
      ['sem sessão', () => {}, 0],
      ['sem sessão, com o serviço fora', () => servico.quebrar(FALHAS['fora do ar']), 0],
      ['conta sem papel', () => comSessaoDe('sem'), 1],
      ['conta banida', () => comSessaoDe('ban'), 1],
      ['conta apagada', () => comSessaoDe('apa'), 1],
      ['sessão inventada', () => navegador.cookies.set('__Host-liacup-painel', 'qualquer'), 1],
    ])('%s: como nas outras, a entrada, e o cookie sai', async (_caso, preparar, apagados) => {
      preparar()
      expect(await naFoto()).toBe('/entrar')
      expect(navegador.gravados.size).toBe(apagados)
      expect(navegador.cookies.size).toBe(0)
      recusasDaGuarda += 1
    })
  })

  /* Change painel-de-eventos, D7: salvar com o serviço fora não encerra a sessão de quem está escrevendo. */
  describe('com o destino de salvar', () => {
    const aoSalvar = () => guarda(() => exigirPapelDaDiretoria('semConta'))

    it.each(Object.entries(FALHAS))(
      'o serviço %s: devolve sem conta, sem tocar no cookie, e de volta a mesma sessão vale',
      async (_caso, falha) => {
        comSessaoDe('ana')
        const antes = [...navegador.cookies]
        servico.quebrar(falha)
        expect(await aoSalvar()).toBeNull()
        expect(navegador.gravados.size).toBe(0)
        expect([...navegador.cookies]).toEqual(antes)
        servico.consertar()
        expect(await aoSalvar()).toMatchObject({ id: 'id-ana' })
      }
    )

    it('o serviço que não responde: sem conta em 5 segundos, sem tocar no cookie', async () => {
      vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
      comSessaoDe('ana')
      servico.quebrar(() => new Promise(() => {}))
      const resultado = aoSalvar()
      await vi.advanceTimersByTimeAsync(MILISSEGUNDOS_DE_TEMPO_LIMITE)
      expect(await resultado).toBeNull()
      expect(navegador.gravados.size).toBe(0)
    })

    it('o token vencido que não se renovou: sem conta, sem pedido e sem tocar no cookie', async () => {
      comSessaoDe('ana', -10)
      expect(await aoSalvar()).toBeNull()
      expect(servico.pedidos).toEqual([])
      expect(navegador.gravados.size).toBe(0)
    })

    it.each([
      ['sem sessão', () => {}, 0],
      ['sem sessão, com o serviço fora', () => servico.quebrar(FALHAS['fora do ar']), 0],
      ['conta sem papel', () => comSessaoDe('sem'), 1],
      ['conta banida', () => comSessaoDe('ban'), 1],
      ['conta apagada', () => comSessaoDe('apa'), 1],
      ['sessão inventada', () => navegador.cookies.set('__Host-liacup-painel', 'qualquer'), 1],
    ])('%s: interrompe como nas outras, e o cookie sai', async (_caso, preparar, apagados) => {
      preparar()
      expect(await aoSalvar()).toBe('/entrar')
      expect(navegador.gravados.size).toBe(apagados)
      expect(navegador.cookies.size).toBe(0)
      recusasDaGuarda += 1
    })

    it('pelo endereço do site ou com o painel desligado, com o serviço fora: 404, sem pedido', async () => {
      comSessaoDe('ana')
      servico.quebrar(FALHAS['fora do ar'])
      host = 'liacup.com.br'
      expect(await aoSalvar()).toBe('404')
      host = 'painel.liacup.com.br'
      vi.stubEnv('PAINEL_PUBLICADO', undefined)
      expect(await aoSalvar()).toBe('404')
      expect(servico.pedidos).toEqual([])
      expect(navegador.gravados.size).toBe(0)
      recusasDaGuarda += 2
    })
  })

  it('numa página, recusa do mesmo jeito, sem conseguir apagar o cookie', async () => {
    comSessaoDe('sem')
    numaPagina = true
    expect(await guarda()).toBe('/entrar')
    expect(navegador.cookies.size).toBe(1)
    recusasDaGuarda += 1
  })

  it('a guarda nunca renova: token no fim passa, vencido é recusado', async () => {
    comSessaoDe('ana', 60)
    expect(await guarda()).toMatchObject({ id: 'id-ana' })
    comSessaoDe('ana', -10)
    expect(await guarda()).toBe('/entrar')
    expect(servico.pedidos).toEqual(['user'])
    recusasDaGuarda += 1
  })
})

describe('o cookie, pelas regras que o navegador cobra do nome `__Host-`', () => {
  /* Ele ignora, ao gravar e ao apagar, o cookie que não cumpre as três. */
  const oNavegadorAceita = (nome: string, { opcoes }: Gravado) =>
    nome.startsWith('__Host-') &&
    opcoes.secure === true &&
    opcoes.path === '/' &&
    !('domain' in opcoes)

  it.each([
    ['sair', () => encerrarSessoesDaConta()],
    ['a recusa da guarda', () => guarda()],
  ])('%s apaga cada pedaço de uma sessão grande', async (_caso, apagar) => {
    Object.assign(conta('ana'), { user_metadata: { nota: 'x'.repeat(4000) } })
    await criarSessao('ana@example.com', 'senha-de-ana')
    const pedacos = [...navegador.gravados]
    expect(pedacos.length).toBeGreaterThan(1)
    for (const [nome, gravado] of pedacos) expect(oNavegadorAceita(nome, gravado), nome).toBe(true)

    Object.assign(conta('ana'), { app_metadata: {} })
    navegador.gravados.clear()
    await apagar()
    expect([...navegador.gravados.keys()].sort()).toEqual(pedacos.map(([nome]) => nome).sort())
    for (const [nome, gravado] of navegador.gravados) {
      expect(oNavegadorAceita(nome, gravado), nome).toBe(true)
      expect(gravado).toMatchObject({ valor: '', opcoes: { maxAge: 0 } })
    }
    expect(navegador.cookies.size).toBe(0)
    cookiesConferidos += pedacos.length * 2
  })
})

describe('sair', () => {
  it('encerra todos os aparelhos e apaga o cookie', async () => {
    servico.abrir(conta('ana'))
    comSessaoDe('ana')
    expect(await encerrarSessoesDaConta()).toBe(true)
    expect(servico.sessoesAbertas()).toBe(0)
    expect(navegador.cookies.size).toBe(0)
    expect([...navegador.gravados.values()][0]).toMatchObject({
      valor: '',
      opcoes: { maxAge: 0, path: '/' },
    })
  })

  it('com o serviço fora do ar, apaga o cookie do mesmo jeito', async () => {
    comSessaoDe('ana')
    servico.quebrar(async () => new Response('x', { status: 503 }))
    expect(await encerrarSessoesDaConta()).toBe(false)
    expect(navegador.cookies.size).toBe(0)
  })
})

describe('a sessão no src/proxy.ts', () => {
  const FOTO = '/noticias/foto/aaaaaaaa-0000-4000-8000-000000000001'
  const pedir = (endereco: string, method = 'GET') => {
    const cookie = [...navegador.cookies].map(([n, v]) => `${n}=${v}`).join('; ')
    return proxy(
      new NextRequest(new URL(endereco, 'http://localhost:3000'), {
        method,
        headers: { host, ...(cookie ? { cookie } : {}) },
      })
    )
  }
  const doisLados = (resposta: Awaited<ReturnType<typeof proxy>>) =>
    resposta.cookies.getAll().map(({ name, value, ...opcoes }) => ({ name, value, opcoes }))

  it('com o token válido, estende as 12 horas sem falar com o serviço', async () => {
    comSessaoDe('ana')
    const gravados = doisLados(await pedir('/'))
    expect(gravados.map(({ name, value }) => [name, value])).toEqual([...navegador.cookies])
    conferirOpcoes(
      gravados.map(({ value, opcoes }) => ({
        valor: value,
        opcoes: { ...opcoes, expires: undefined },
      }))
    )
    expect(servico.pedidos).toEqual([])
  })

  it.each(['GET', 'POST'])(
    'com o token vencido, renova uma vez (%s) e acerta o pedido',
    async (metodo) => {
      comSessaoDe('ana', -10)
      const antigo = navegador.cookies.get('__Host-liacup-painel')
      const resposta = await pedir('/', metodo)
      const [gravado] = doisLados(resposta)
      expect(gravado?.value).not.toBe(antigo)
      expect(servico.pedidos).toEqual(['token refresh_token'])
      /* A página lê o cookie do pedido, que já é o novo. */
      expect(resposta.headers.get('x-middleware-request-cookie')).toContain(gravado?.value)
      navegador.cookies.set('__Host-liacup-painel', gravado!.value)
      expect(await guarda()).toMatchObject({ id: 'id-ana' })
    }
  )

  it('no POST com o token válido não grava nada, para não disputar com a ação', async () => {
    comSessaoDe('ana')
    expect(doisLados(await pedir('/', 'POST'))).toEqual([])
    expect(doisLados(await pedir('/entrar', 'POST'))).toEqual([])
  })

  it('renovação recusada apaga o cookie, sem a mensagem do serviço no registro', async () => {
    comSessaoDe('ana', -10)
    Object.assign(conta('ana'), { banned_until: '2099-01-01T00:00:00Z' })
    const [gravado] = doisLados(await pedir('/'))
    expect(gravado).toMatchObject({ value: '', opcoes: { maxAge: 0, path: '/' } })
    expect(registro).toEqual([])
  })

  it('serviço fora do ar: o pedido segue, e o cookie fica como estava', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    comSessaoDe('ana', -10)
    servico.quebrar(async () => new Response('x', { status: 503 }))
    const resposta = pedir('/')
    await vi.advanceTimersByTimeAsync(MILISSEGUNDOS_DE_TEMPO_LIMITE)
    expect(doisLados(await resposta)).toEqual([])
    expect(registro).toEqual(['[painel] leitura indisponivel: tempo esgotado'])
  })

  /* Com o token vencido, a renovação falha bem no pedido da foto (change imagem-das-noticias, D2). O 429 e o 401
     a biblioteca trata como recusa, e apagaria a sessão. */
  it.each(
    Object.entries(FALHAS).flatMap(([caso, falha]) =>
      [FOTO, '/noticias'].map((endereco) => [caso, endereco, falha] as const)
    )
  )('a renovação com o serviço %s, em %s: o cookie fica', async (_caso, endereco, falha) => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    comSessaoDe('ana', -10)
    const antes = [...navegador.cookies]
    servico.quebrar(falha)
    const pedido = pedir(endereco)
    await vi.advanceTimersByTimeAsync(MILISSEGUNDOS_DE_TEMPO_LIMITE)
    const resposta = await pedido
    expect(doisLados(resposta)).toEqual([])
    /* A guarda, que roda depois, recebe o cookie de sempre. */
    expect(resposta.headers.get('x-middleware-request-cookie')).toBe(
      antes.map(([n, v]) => `${n}=${v}`).join('; ')
    )
    expect(registro).toHaveLength(1)
  })

  it('na porta da foto: o token válido não grava nada, e o vencido se renova', async () => {
    comSessaoDe('ana')
    expect(doisLados(await pedir(FOTO))).toEqual([])
    vi.stubEnv('VERCEL_ENV', 'preview')
    expect(doisLados(await pedir(`/painel${FOTO}`))).toEqual([])
    expect(servico.pedidos).toEqual([])
    comSessaoDe('ana', -10)
    expect(doisLados(await pedir(`/painel${FOTO}`))).toMatchObject([{ opcoes: { maxAge: 43_200 } }])
    expect(servico.pedidos).toEqual(['token refresh_token'])
  })

  it('ao abrir a entrada, apaga nos dois lados, sem falar com o serviço', async () => {
    comSessaoDe('ana')
    for (const endereco of ['/entrar', '/%65ntrar']) {
      const resposta = await pedir(endereco)
      expect(doisLados(resposta)).toMatchObject([{ value: '', opcoes: { maxAge: 0, path: '/' } }])
      expect(resposta.headers.get('x-middleware-request-cookie') ?? '').not.toContain(
        '__Host-liacup-painel'
      )
    }
    expect(servico.pedidos).toEqual([])
  })

  it.each(['GET', 'POST'])(
    'nas duas telas da recuperação não faz nada (%s), com a sessão válida ou vencida',
    async (metodo) => {
      for (const validade of [3600, -10]) {
        comSessaoDe('ana', validade)
        for (const endereco of ['/recuperar-senha', '/nova-senha?codigo=x'])
          expect(doisLados(await pedir(endereco, metodo))).toEqual([])
      }
      expect(servico.pedidos).toEqual([])
    }
  )

  it('fora do painel, ou com ele desligado, não toca na sessão', async () => {
    comSessaoDe('ana', -10)
    /* No endereço do painel, só o arquivo de robôs não é dele (enderecos-do-painel, D4). */
    expect(doisLados(await pedir('/robots.txt'))).toEqual([])
    vi.stubEnv('VERCEL_ENV', 'preview')
    for (const endereco of ['/', '/sobre', '/painelx', '/entrar'])
      expect(doisLados(await pedir(endereco))).toEqual([])
    vi.stubEnv('VERCEL_ENV', undefined)
    vi.stubEnv('PAINEL_PUBLICADO', 'false')
    for (const endereco of ['/', '/entrar', '/painel', '/painel/entrar'])
      expect(doisLados(await pedir(endereco))).toEqual([])
    expect(servico.pedidos).toEqual([])
  })

  it('na prévia, a entrada, a recuperação e o início fazem o mesmo, com /painel', async () => {
    vi.stubEnv('VERCEL_ENV', 'preview')
    comSessaoDe('ana')
    expect(doisLados(await pedir('/painel/entrar'))).toMatchObject([{ value: '' }])
    for (const endereco of ['/painel/recuperar-senha', '/painel/nova-senha?codigo=x'])
      expect(doisLados(await pedir(endereco))).toEqual([])
    expect(doisLados(await pedir('/painel'))).toMatchObject([{ opcoes: { maxAge: 43_200 } }])
  })

  it('no endereço do painel, /painel/entrar não é a entrada, e não apaga a sessão', async () => {
    comSessaoDe('ana')
    for (const endereco of ['/painel/entrar', '/nao-existe'])
      expect(doisLados(await pedir(endereco))).toMatchObject([{ opcoes: { maxAge: 43_200 } }])
  })

  it('pelo endereço do site, não toca na sessão, nem com ela vencida', async () => {
    comSessaoDe('ana', -10)
    host = 'www.liacup.com.br'
    for (const endereco of ['/', '/sobre', '/entrar', '/painel', '/painel/entrar'])
      for (const metodo of ['GET', 'POST']) {
        const resposta = await pedir(endereco, metodo)
        expect(doisLados(resposta)).toEqual([])
        /* O pedido segue como veio: nem o cookie dele muda. */
        const adiante = resposta.headers.get('x-middleware-request-cookie')
        expect(adiante).toBe([...navegador.cookies].map(([n, v]) => `${n}=${v}`).join('; '))
      }
    expect(servico.pedidos).toEqual([])
  })

  it('sem sessão, não grava nada', async () => {
    expect(doisLados(await pedir('/'))).toEqual([])
    expect(doisLados(await pedir('/entrar'))).toEqual([])
  })
})

afterAll(() => {
  process.stdout.write(
    `Sessão do painel: ${cookiesConferidos} cookies conferidos, ${recusasDaGuarda} recusas das guardas\n`
  )
})
