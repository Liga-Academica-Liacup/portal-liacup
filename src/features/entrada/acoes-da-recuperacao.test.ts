// @vitest-environment node
/*
 * PEDIR O LINK E TROCAR A SENHA (change recuperar-a-senha, D4 e D5; spec entrada-no-painel), com a
 * biblioteca de verdade e o serviço de contas falso no lugar da rede. O serviço de verdade é provado
 * em tests/banco/recuperar-senha.test.ts.
 */
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MILISSEGUNDOS_DE_TEMPO_LIMITE } from '@/lib/supabase/pedido-ao-banco'
import { medir } from '../../../tests/relogio-falso'
import {
  cookiesPara,
  ENDERECO_FALSO,
  MARCA_DO_SERVICO,
  servicoDeContasFalso,
} from '../../../tests/servico-de-contas-falso'
import { pedirLink, trocarSenha } from './acoes-da-recuperacao'
import { MENSAGENS_DA_ENTRADA, MENSAGENS_DA_RECUPERACAO } from './conteudo'
import { PISO_EM_MILISSEGUNDOS } from './piso'
import { PEDIDO_VAZIO, TROCA_VAZIA } from './regras'
import type { EstadoDoPedido } from './tipos'

const aparelho = new Map<string, string>()
let gravacoes: { nome: string; valor: string; opcoes: Record<string, unknown> }[]
let cabecalhos: Record<string, string>
/** O que a ação deixou para depois da resposta. */
let depois: (() => unknown)[]

vi.mock('next/headers', () => ({
  headers: async () => new Headers(cabecalhos),
  cookies: async () => ({
    getAll: () => [...aparelho].map(([name, value]) => ({ name, value })),
    set: (nome: string, valor: string, opcoes: Record<string, unknown>) => {
      gravacoes.push({ nome, valor, opcoes })
      if (opcoes.maxAge === 0) aparelho.delete(nome)
      else aparelho.set(nome, valor)
    },
  }),
}))
vi.mock('next/server', async (original) => ({
  ...(await original<typeof import('next/server')>()),
  connection: async () => {},
  after: (tarefa: () => unknown) => void depois.push(tarefa),
}))

const CODIGO = `codigo-do-link-${'c'.repeat(41)}`
const SENHA_NOVA = 'senha-nova e comprida'

const pessoa = (nome: string, resto: object = {}) => ({
  id: `id-${nome}`,
  email: `${nome}@example.com`,
  senha: `senha-antiga-de-${nome}`,
  app_metadata: { papel: 'editor' } as Record<string, unknown>,
  ...resto,
})

let contas: ReturnType<typeof pessoa>[]
let servico: ReturnType<typeof servicoDeContasFalso>
let registro: string[]
const numeros = { respostasIguais: 0, semEnvio: 0, semGastar: 0 }

beforeEach(() => {
  contas = [
    pessoa('ana'),
    pessoa('sem', { app_metadata: {} }),
    pessoa('ban', { banned_until: '2099-01-01T00:00:00Z' }),
    pessoa('apa', { deleted_at: '2026-01-01T00:00:00Z' }),
  ]
  servico = servicoDeContasFalso(contas)
  aparelho.clear()
  gravacoes = []
  registro = []
  depois = []
  cabecalhos = { host: 'painel.liacup.com.br', 'x-vercel-forwarded-for': '203.0.113.7' }
  vi.stubGlobal('fetch', servico.buscar)
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', ENDERECO_FALSO)
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY', 'chave-de-mentira')
  vi.stubEnv('SAL_DO_RESUMO_DE_ORIGEM', 'sal-de-mentira')
  vi.stubEnv('SITE_PUBLICADO', 'true')
  vi.stubEnv('PAINEL_PUBLICADO', 'true')
  for (const nivel of ['error', 'warn', 'log', 'info', 'debug'] as const)
    vi.spyOn(console, nivel).mockImplementation((...partes) => {
      registro.push(partes.map(String).join(' '))
    })
})

afterEach(() => {
  /* Em nenhum caso: a mensagem do serviço, e-mail, senha, código do link, token ou endereço. */
  expect(registro.join('\n')).not.toMatch(
    new RegExp(`${MARCA_DO_SERVICO}|@example|senha-|codigo-do|acesso-|renovacao-|sal-de|203\\.0`)
  )
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
})

const conta = (nome: string) => contas.find(({ id }) => id === `id-${nome}`)!

/** O estado que a ação devolve, '404', ou o endereço para onde ela leva. */
async function resultado<T>(acao: Promise<T>) {
  try {
    return await acao
  } catch (erro) {
    const digest = String((erro as { digest?: string }).digest)
    if (digest.startsWith('NEXT_HTTP_ERROR_FALLBACK;404')) return '404'
    if (digest.startsWith('NEXT_REDIRECT')) return digest.split(';')[2]
    throw erro
  }
}

const formulario = (campos: Record<string, string>) => {
  const dados = new FormData()
  for (const [nome, valor] of Object.entries(campos)) dados.set(nome, valor)
  return dados
}

const pedir = (email: string, extras: Record<string, string> = {}) =>
  medir(() => resultado(pedirLink(PEDIDO_VAZIO, formulario({ email, ...extras }))))

/** Roda o que ficou para depois da resposta, com o relógio falso. */
async function terminar() {
  for (const tarefa of depois.splice(0)) await medir(async () => tarefa())
}

describe('pedir o link', () => {
  it('com conta, sem conta, no limite e com o envio falhando: a mesma resposta, no mesmo tempo', async () => {
    const vistas: string[] = []
    const tempos: number[] = []
    const ver = async (email: string) => {
      const { resposta, duracao } = await pedir(email)
      await terminar()
      /* O e-mail devolvido é o que a própria pessoa digitou; o resto tem de ser igual. */
      vistas.push(JSON.stringify({ ...(resposta as EstadoDoPedido), email: '' }))
      tempos.push(duracao)
    }
    await ver('ana@example.com')
    await ver('ninguem@example.com')
    expect(servico.enviados).toEqual(['ana@example.com'])
    expect(registro).toEqual([])

    servico.quebrar(async () => Response.json({ msg: MARCA_DO_SERVICO }, { status: 429 }))
    await ver('ana@example.com')
    expect(registro).toEqual(['[painel] leitura indisponivel: resposta do banco (429)'])
    servico.consertar()

    servico.contarCom(async () => Response.json(false))
    await ver('ana@example.com')
    expect(servico.enviados).toHaveLength(1)

    expect(vistas).toHaveLength(4)
    expect(new Set(vistas)).toEqual(
      new Set([JSON.stringify({ situacao: 'pedido', email: '', erro: null })])
    )
    expect(Math.min(...tempos)).toBeGreaterThanOrEqual(PISO_EM_MILISSEGUNDOS)
    expect(Math.max(...tempos) - Math.min(...tempos)).toBeLessThanOrEqual(50)
    numeros.respostasIguais = vistas.length
  })

  it('o envio só começa depois da resposta, com o e-mail da forma de contar', async () => {
    const { resposta } = await pedir(' Ana@Example.com ')
    expect(resposta).toEqual({ situacao: 'pedido', email: 'Ana@Example.com', erro: null })
    expect(servico.pedidos).toEqual(['rpc/contar_tentativa'])
    expect(depois).toHaveLength(1)
    await terminar()
    expect(servico.pedidos).toEqual(['rpc/contar_tentativa', 'recover'])
    expect(servico.enviados).toEqual(['ana@example.com'])
    expect(servico.contagens[0]?.tipo).toBe('recuperar')
  })

  it('não grava cookie nenhum, nem mexe no que já havia', async () => {
    for (const { name, value } of cookiesPara(servico.abrir(conta('ana'))))
      aparelho.set(name, value)
    await pedir('ana@example.com')
    await terminar()
    expect(servico.enviados).toHaveLength(1)
    expect(gravacoes).toEqual([])
    expect(aparelho.size).toBe(1)
  })

  it('o destino do link não vem do formulário nem do cabeçalho', async () => {
    /* Na prévia, qualquer `Host` abre o painel: fora dela, a guarda já recusaria este. */
    vi.stubEnv('VERCEL_ENV', 'preview')
    Object.assign(cabecalhos, {
      host: 'outro.site',
      origin: 'https://outro.site',
      'x-forwarded-host': 'outro.site',
    })
    const enviado = vi.fn(servico.buscar)
    vi.stubGlobal('fetch', enviado)
    await pedir('ana@example.com', { redirectTo: 'https://outro.site', destino: '//outro.site' })
    await terminar()
    expect(servico.enviados).toHaveLength(1)
    expect(JSON.stringify(enviado.mock.calls)).not.toContain('outro.site')
    expect(JSON.stringify(enviado.mock.calls)).not.toContain('redirect_to')
  })

  it.each([
    ['sem rede', async () => Promise.reject(new Error(MARCA_DO_SERVICO)), 'rede'],
    ['fora', async () => new Response(MARCA_DO_SERVICO, { status: 503 }), 'rede'],
    ['que não responde', () => new Promise<Response>(() => {}), 'tempo esgotado'],
  ])(
    'serviço %s: a resposta não muda, e o registro diz só a categoria',
    async (_c, falha, motivo) => {
      servico.quebrar(falha)
      expect((await pedir('ana@example.com')).resposta).toMatchObject({ situacao: 'pedido' })
      await terminar()
      expect(registro).toEqual([`[painel] leitura indisponivel: ${motivo}`])
    }
  )

  it.each([
    ['ausente', ''],
    ['malformado', 'ana'],
    ['comprido demais', `${'a'.repeat(243)}@example.com`],
  ])('e-mail %s: erro no campo, na hora, sem contar nem enviar', async (_caso, email) => {
    const { resposta, duracao } = await pedir(email)
    expect(resposta).toMatchObject({ situacao: 'inicio', erro: MENSAGENS_DA_ENTRADA.emailInvalido })
    expect(duracao).toBeLessThan(PISO_EM_MILISSEGUNDOS / 2)
    expect(servico.pedidos).toEqual([])
    expect(depois).toEqual([])
    numeros.semEnvio += 1
  })

  it('sem o sal ou sem a contagem: indisponível para qualquer e-mail, com o piso, e nada enviado', async () => {
    const respostas = []
    for (const preparar of [
      () => servico.contarCom(async () => Response.json({ message: 'x' }, { status: 500 })),
      () => vi.stubEnv('SAL_DO_RESUMO_DE_ORIGEM', ''),
    ]) {
      preparar()
      for (const email of ['ana@example.com', 'ninguem@example.com']) {
        const { resposta, duracao } = await pedir(email)
        expect(resposta).toEqual({ situacao: 'indisponivel', email, erro: null })
        expect(duracao).toBeGreaterThanOrEqual(PISO_EM_MILISSEGUNDOS)
        respostas.push(resposta)
        numeros.semEnvio += 1
      }
    }
    expect(respostas).toHaveLength(4)
    expect(depois).toEqual([])
    expect(servico.enviados).toEqual([])
  })

  it('no limite, nada é enviado', async () => {
    servico.contarCom(async () => Response.json(false))
    await pedir('ana@example.com')
    expect(depois).toEqual([])
    numeros.semEnvio += 1
  })
})

const trocar = async (codigo: string = CODIGO, senha: string = SENHA_NOVA) => {
  const { resposta } = await medir(() =>
    resultado(trocarSenha(TROCA_VAZIA, formulario({ codigo, senha })))
  )
  /* O que volta à tela nunca traz o código nem a senha. */
  expect(JSON.stringify(resposta)).not.toMatch(/codigo-do|senha-/)
  return resposta
}
const VENCIDO = { situacao: 'vencido', erro: null }

/** O código não entrou, e nada mudou: a senha, os cookies e as sessões. */
function nadaMudou(nome: string, sessoes = 0) {
  expect(conta(nome).senha).toBe(`senha-antiga-de-${nome}`)
  expect(gravacoes).toEqual([])
  expect(servico.sessoesAbertas()).toBe(sessoes)
}

describe('trocar a senha', () => {
  it('troca, encerra os outros aparelhos, abre este e leva ao painel', async () => {
    servico.darCodigo(conta('ana'), CODIGO)
    servico.abrir(conta('ana'))
    servico.abrir(conta('ana'))
    const deOutra = servico.abrir(conta('sem'))
    expect(await trocar()).toBe('/')
    expect(servico.pedidos).toEqual(['rpc/contar_tentativa', 'verify', 'PUT user', 'logout others'])
    expect(conta('ana').senha).toBe(SENHA_NOVA)
    /* A nova, deste aparelho, e a da outra conta. */
    expect(servico.sessoesAbertas()).toBe(2)
    expect(deOutra.user.id).toBe('id-sem')
    expect(gravacoes).toHaveLength(1)
    expect(gravacoes[0]).toMatchObject({
      nome: '__Host-liacup-painel',
      opcoes: { httpOnly: true, secure: true, sameSite: 'lax', path: '/', maxAge: 43_200 },
    })
    expect(Object.keys(servico.contagens[0] ?? {})).not.toContain('email_resumido')
    expect(registro).toEqual([])
  })

  it('o cookie antigo deste aparelho, em pedaços, some inteiro e dá lugar ao novo', async () => {
    const grande = pessoa('gra', { user_metadata: { nota: 'x'.repeat(4000) } })
    for (const { name, value } of cookiesPara(servico.abrir(grande))) aparelho.set(name, value)
    expect(aparelho.size).toBeGreaterThan(1)
    servico.darCodigo(conta('ana'), CODIGO)
    expect(await trocar()).toBe('/')
    expect([...aparelho.keys()]).toEqual(['__Host-liacup-painel'])
  })

  it('o código usado de novo não vale mais, e a senha não muda outra vez', async () => {
    servico.darCodigo(conta('ana'), CODIGO)
    await trocar()
    expect(await trocar(CODIGO, 'senha-de quem achou o link')).toEqual(VENCIDO)
    expect(conta('ana').senha).toBe(SENHA_NOVA)
  })

  it('vencido, inventado, de conta banida e de apagada: a mesma resposta, e nada muda', async () => {
    servico.darCodigo(conta('ban'), CODIGO)
    servico.darCodigo(conta('apa'), `${CODIGO}-apa`)
    const vistas = [
      await trocar(),
      await trocar(`${CODIGO}-apa`),
      await trocar(`${CODIGO}-inventado`),
    ]
    for (const vista of vistas) expect(vista).toEqual(VENCIDO)
    for (const nome of ['ban', 'apa']) nadaMudou(nome)
    expect(registro).toEqual([])
  })

  it('banida que o serviço deixou passar: a mesma resposta, e a sessão do código se encerra', async () => {
    const quase = pessoa('ana', { banned_until: '2099-01-01T00:00:00Z' })
    servico.quebrar(
      async () => Response.json(servico.abrir(quase)),
      (pedido) => pedido === 'verify'
    )
    expect(await trocar()).toEqual(VENCIDO)
    expect(servico.pedidos.at(-1)).toBe('logout local')
    nadaMudou('ana')
  })

  it.each([undefined, 'colaborador'])(
    'conta com o papel %j: sem acesso, a senha não muda, e nenhuma sessão fica',
    async (papel) => {
      conta('sem').app_metadata = { papel }
      servico.darCodigo(conta('sem'), CODIGO)
      expect(await trocar()).toEqual({ situacao: 'sem-acesso', erro: null })
      expect(servico.pedidos.slice(1)).toEqual(['verify', 'logout local'])
      nadaMudou('sem')
    }
  )

  it.each([
    ['curta', 'senha-curta', MENSAGENS_DA_RECUPERACAO.senhaCurta],
    ['longa demais', `senha-${'x'.repeat(67)}`, MENSAGENS_DA_RECUPERACAO.senhaLonga],
    ['vazia', '', MENSAGENS_DA_RECUPERACAO.senhaCurta],
  ])('senha %s: erro no campo, e o link continua valendo', async (_caso, senha, erro) => {
    servico.darCodigo(conta('ana'), CODIGO)
    expect(await trocar(CODIGO, senha)).toEqual({ situacao: 'inicio', erro })
    expect(servico.pedidos).toEqual([])
    expect(servico.codigosValendo()).toBe(1)
    nadaMudou('ana')
    expect(await trocar()).toBe('/')
    numeros.semGastar += 1
  })

  it.each([
    ['ausente', ''],
    ['fora da forma', 'x'],
    ['com espaço', `${CODIGO} x`],
  ])('código %s: não vale, sem contar nem perguntar', async (_caso, codigo) => {
    expect(await trocar(codigo)).toEqual(VENCIDO)
    expect(servico.pedidos).toEqual([])
  })

  it('no limite, ou sem a contagem: não pergunta, e o link continua valendo', async () => {
    servico.darCodigo(conta('ana'), CODIGO)
    servico.contarCom(async () => Response.json(false))
    expect(await trocar()).toEqual({ situacao: 'limite', erro: null })
    servico.contarCom(async () => Response.json(null))
    expect(await trocar()).toEqual({ situacao: 'indisponivel', erro: null })
    expect(servico.pedidos).toEqual(['rpc/contar_tentativa', 'rpc/contar_tentativa'])
    expect(servico.codigosValendo()).toBe(1)
    nadaMudou('ana')
    numeros.semGastar += 2
  })

  it('senha igual à antiga: o mesmo de uma troca, e os outros aparelhos saem', async () => {
    conta('ana').senha = SENHA_NOVA
    servico.darCodigo(conta('ana'), CODIGO)
    servico.abrir(conta('ana'))
    expect(await trocar()).toBe('/')
    expect(servico.sessoesAbertas()).toBe(1)
    expect(aparelho.size).toBe(1)
    expect(registro).toEqual([])
  })

  const fora = async () => Response.json({ msg: MARCA_DO_SERVICO }, { status: 500 })
  const mudo = () => new Promise<Response>(() => {})

  it.each([
    ['cai ao gastar o código', 'verify', fora],
    ['não responde ao gastar o código', 'verify', mudo],
    ['cai ao gravar a senha', 'PUT user', fora],
    ['não responde ao gravar a senha', 'PUT user', mudo],
  ])('o serviço %s: indisponível, sem cookie e sem sessão aberta', async (_caso, qual, falha) => {
    servico.darCodigo(conta('ana'), CODIGO)
    servico.quebrar(falha, (pedido) => pedido === qual)
    expect(await trocar()).toEqual({ situacao: 'indisponivel', erro: null })
    expect(registro).toHaveLength(1)
    nadaMudou('ana')
  })

  it.each([
    ['cai', fora],
    ['não responde', mudo],
  ])('o serviço %s ao encerrar os outros: entra, com o aviso', async (_caso, falha) => {
    servico.darCodigo(conta('ana'), CODIGO)
    servico.abrir(conta('ana'))
    servico.quebrar(falha, (pedido) => pedido === 'logout others')
    expect(await trocar()).toBe('/?aviso=outros-aparelhos')
    expect(conta('ana').senha).toBe(SENHA_NOVA)
    expect(aparelho.size).toBe(1)
    expect(registro).toHaveLength(1)
  })

  it('na prévia, leva ao endereço com /painel, com e sem o aviso', async () => {
    vi.stubEnv('VERCEL_ENV', 'preview')
    Object.assign(cabecalhos, {
      host: 'portal-git-branch.vercel.app',
      'x-forwarded-host': 'painel.liacup.com.br',
    })
    servico.darCodigo(conta('ana'), CODIGO)
    expect(await trocar()).toBe('/painel')
    servico.darCodigo(conta('ana'), CODIGO)
    servico.quebrar(fora, (pedido) => pedido === 'logout others')
    expect(await trocar()).toBe('/painel?aviso=outros-aparelhos')
  })

  it('senha que o serviço acha fraca: indisponível, sem sessão, e o registro diz o código', async () => {
    servico.darCodigo(conta('ana'), CODIGO)
    servico.quebrar(
      async () =>
        Response.json(
          { code: 'weak_password', msg: MARCA_DO_SERVICO, weak_password: { reasons: ['pwned'] } },
          { status: 422 }
        ),
      (pedido) => pedido === 'PUT user'
    )
    expect(await trocar()).toEqual({ situacao: 'indisponivel', erro: null })
    expect(registro[0]).toContain('(422)')
    nadaMudou('ana')
  })
})

it('o prazo de cada passo é um: 5 segundos', async () => {
  servico.darCodigo(conta('ana'), CODIGO)
  servico.quebrar(() => new Promise(() => {}))
  const { duracao } = await medir(() =>
    trocarSenha(TROCA_VAZIA, formulario({ codigo: CODIGO, senha: SENHA_NOVA }))
  )
  expect(duracao).toBeGreaterThanOrEqual(MILISSEGUNDOS_DE_TEMPO_LIMITE)
  expect(duracao).toBeLessThan(MILISSEGUNDOS_DE_TEMPO_LIMITE + 500)
})

it.each([
  ['true', undefined],
  [undefined, 'true'],
])('SITE_PUBLICADO=%j e PAINEL_PUBLICADO=%j: 404 nas duas, sem nenhum pedido', async (s, p) => {
  vi.stubEnv('SITE_PUBLICADO', s)
  vi.stubEnv('PAINEL_PUBLICADO', p)
  servico.darCodigo(conta('ana'), CODIGO)
  expect((await pedir('ana@example.com')).resposta).toBe('404')
  expect(await trocar()).toBe('404')
  expect(servico.pedidos).toEqual([])
  expect(depois).toEqual([])
  numeros.semEnvio += 1
})

it.each(['liacup.com.br', 'www.liacup.com.br', 'outro.site'])(
  'pelo endereço %s, com o painel ligado: 404 nas duas, sem nenhum pedido',
  async (host) => {
    Object.assign(cabecalhos, { host, 'x-forwarded-host': 'painel.liacup.com.br' })
    servico.darCodigo(conta('ana'), CODIGO)
    expect((await pedir('ana@example.com')).resposta).toBe('404')
    expect(await trocar()).toBe('404')
    expect(servico.pedidos).toEqual([])
    expect(depois).toEqual([])
    nadaMudou('ana')
    numeros.semEnvio += 1
  }
)

afterAll(() => {
  process.stdout.write(
    `Recuperação da senha: ${numeros.respostasIguais} respostas iguais ao pedido · ` +
      `${numeros.semEnvio} pedidos sem envio · ${numeros.semGastar} trocas recusadas sem gastar o código\n`
  )
})
