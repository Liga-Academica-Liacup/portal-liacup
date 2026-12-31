// @vitest-environment node
/*
 * PÔR, TROCAR E TIRAR A FOTO (change imagem-das-noticias, D3 a D5), pelas ações de criar e de salvar, com as
 * bibliotecas de verdade, o banco falso de `banco-da-sessao-falso.ts` e o armazenamento falso daqui. `ordem`
 * junta os pedidos aos dois, na ordem em que saíram. O armazenamento e o banco de verdade estão em
 * tests/banco/foto-do-painel.test.ts.
 */
import sharp from 'sharp'
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  aparelho,
  desmontarPainelFalso,
  montarPainelFalso,
  resultadoDe,
  SEGREDOS,
} from '../../../tests/banco-da-sessao-falso'
import {
  comoJpg,
  corEm,
  fotoComDados,
  lisa,
  pedacosDoWebp,
  SVG,
  VERMELHO,
} from '../../../tests/banco/fotos-geradas'
import * as tratamento from '@/lib/utils/tratar-foto'
import { criarNoticia, salvarNoticia } from './acoes'
import { apagarFotosSemDono } from './dados-da-foto'
import { estadoDaNoticiaNova } from './regras'
import type { EstadoDoFormulario } from './tipos'

vi.mock('next/headers', async () => {
  const falso = await import('../../../tests/banco-da-sessao-falso')
  return {
    headers: () => falso.cabecalhosDoNext.headers(),
    cookies: () => falso.cabecalhosDoNext.cookies(),
  }
})
vi.mock('next/cache', () => ({
  unstable_cache: <T>(funcao: T) => funcao,
  updateTag: () => {},
  revalidateTag: () => {},
}))
/* O que ficou para depois da resposta. */
const depois = vi.hoisted(() => ({ tarefas: [] as (() => unknown)[], quebra: false }))
vi.mock('next/server', async (original) => ({
  ...(await original<typeof import('next/server')>()),
  connection: async () => {},
  after: (tarefa: () => unknown) => {
    if (depois.quebra) throw new Error('fora de um pedido')
    depois.tarefas.push(tarefa)
  },
}))
vi.mock('@/lib/utils/tratar-foto', async (original) => {
  const real = await original<typeof import('@/lib/utils/tratar-foto')>()
  return { ...real, tratarFoto: vi.fn(real.tratarFoto) }
})

const ID = '0b9f6a52-7a0e-4c57-9f0e-1d2c3b4a5f60'
const VERSAO = '2031-06-10T12:00:00.123456+00:00'
const ANTIGA = 'aaaaaaaa-0000-4000-8000-000000000001'
const FORJADA = 'ffffffff-0000-4000-8000-00000000000f'
const SEGREDO_DO_ARMAZENAMENTO = 'detalhe-interno-do-armazenamento'
const CERTA = {
  titulo: 'Um título',
  categoria: 'liga',
  resumo: 'O resumo',
  data_noticia: '2031-06-10',
  fonte: '',
  link_externo: '',
}
const GRAVADA = { ...CERTA, fonte: null, link_externo: null }
const DESCRICAO = 'Estudantes conversam em roda'
const SEM_ERROS_NA_FOTO = { foto: null, foto_descricao: null }

type Campos = Record<string, string | File>
type Pedido = { metodo: string; endereco: string; corpo: unknown; cabecalhos: Headers }
type Resposta = (pedido: Pedido) => Promise<Response> | Response

let painel: ReturnType<typeof montarPainelFalso>
/** O que o armazenamento recebeu. */
let pedidos: Pedido[]
/** Os pedidos aos dois, na ordem: "banco GET", "guarda", "banco PATCH", "apaga". */
let ordem: string[]
let respostas: { envio: Resposta; apagar: Resposta; listar: Resposta }
/** A foto que a notícia tem no banco, ou `null`. */
let noBanco: string | null
/** A versão em que ela está, ou `null` se ela não existe mais. */
let versaoNoBanco: string | null
let gravar: () => Promise<Response>

const falhou = (status: number) => () =>
  Response.json({ statusCode: `${status}`, message: SEGREDO_DO_ARMAZENAMENTO }, { status })
const nomesPedidos = ({ corpo }: Pedido) => (corpo as { prefixes: string[] }).prefixes

const ACOES = {
  '/object/list/': 'lista',
  POST: 'guarda',
  DELETE: 'apaga',
} as const

async function armazenamento(url: URL, opcoes: RequestInit): Promise<Response> {
  const metodo = opcoes.method ?? 'GET'
  const lista = url.pathname.includes('/object/list/')
  const oQue = lista ? 'lista' : ACOES[metodo as 'POST' | 'DELETE']
  ordem.push(oQue)
  const cabecalhos = new Headers(opcoes.headers)
  const corpo = typeof opcoes.body === 'string' ? JSON.parse(opcoes.body) : opcoes.body
  const pedido = { metodo, endereco: url.pathname, corpo, cabecalhos }
  pedidos.push(pedido)
  expect(cabecalhos.get('authorization')).toMatch(/^Bearer acesso-\d+$/)
  const resposta = respostas[lista ? 'listar' : metodo === 'DELETE' ? 'apagar' : 'envio'](pedido)
  /* Como a rede: cancelado o pedido, ele rejeita. */
  return Promise.race([
    Promise.resolve(resposta),
    new Promise<never>((_, recusar) =>
      opcoes.signal?.addEventListener('abort', () => {
        ordem.push('cancelado')
        recusar(new DOMException(SEGREDO_DO_ARMAZENAMENTO, 'AbortError'))
      })
    ),
  ])
}

beforeEach(() => {
  pedidos = []
  ordem = []
  noBanco = ANTIGA
  versaoNoBanco = VERSAO
  depois.tarefas = []
  depois.quebra = false
  respostas = {
    envio: () => Response.json({ Id: 'x', Key: 'y' }),
    apagar: (pedido) => Response.json(nomesPedidos(pedido).map((name) => ({ name }))),
    listar: () => Response.json([]),
  }
  gravar = async () => Response.json([{ id: ID, alterado_em: VERSAO }])
  painel = montarPainelFalso()
  painel.entrar()
  painel.bancoResponde(async () => {
    const { metodo, busca } = painel.pedidos.at(-1)!
    ordem.push(`banco ${metodo}`)
    if (metodo !== 'GET') return gravar()
    /* Como o banco: pedida numa versão que não é a de agora, a linha não vem. */
    const pedida = busca.get('alterado_em') ?? `eq.${versaoNoBanco}`
    const achou = versaoNoBanco !== null && pedida === `eq.${versaoNoBanco}`
    return Response.json(achou ? [{ foto_arquivo: noBanco }] : [])
  })
  const semArmazenamento = fetch
  vi.stubGlobal('fetch', async (alvo: string | URL | Request, opcoes: RequestInit = {}) => {
    const url = new URL(alvo instanceof Request ? alvo.url : String(alvo))
    return url.pathname.startsWith('/storage/v1/')
      ? armazenamento(url, opcoes)
      : semArmazenamento(alvo, opcoes)
  })
  vi.mocked(tratamento.tratarFoto).mockClear()
})
let linhasNoRegistro = 0
afterEach(() => {
  const registro = painel.registro.join('\n')
  expect(registro).not.toMatch(SEGREDOS)
  expect(registro).not.toContain(SEGREDO_DO_ARMAZENAMENTO)
  /* Nenhum identificador, nem o da foto nem o da notícia. */
  expect(registro).not.toMatch(/[0-9a-f]{8}-[0-9a-f]{4}-/)
  expect(registro).not.toContain(DESCRICAO)
  linhasNoRegistro += painel.registro.length
  desmontarPainelFalso()
})
afterAll(() => {
  process.stdout.write(`A foto nas ações: ${linhasNoRegistro} linhas do registro conferidas\n`)
})

function montar(campos: Campos): FormData {
  const formulario = new FormData()
  for (const [nome, valor] of Object.entries({ ...CERTA, ...campos })) formulario.set(nome, valor)
  return formulario
}
const criar = (campos: Campos) => resultadoDe(criarNoticia(estadoDaNoticiaNova(''), montar(campos)))
const salvar = (campos: Campos) =>
  resultadoDe(salvarNoticia(estadoDaNoticiaNova(''), montar({ id: ID, versao: VERSAO, ...campos })))
const ACOES_QUE_GRAVAM = [
  ['criar', criar, 'banco POST'],
  ['salvar', salvar, 'banco PATCH'],
] as const

const foto = async () => comoJpg(await lisa(60, 40, VERMELHO).jpeg().toBuffer())
/** O que o navegador envia sem foto escolhida. */
const nenhuma = () => new File([], '', { type: 'application/octet-stream' })
const SALVA = '/noticias?aviso=alteracoes-salvas'
const CRIADA = '/noticias?aviso=rascunho-salvo'
const gravado = () => painel.pedidos.filter(({ metodo }) => metodo !== 'GET').at(-1)?.corpo
const nadaMudou = () => {
  expect(ordem.filter((oQue) => oQue !== 'banco GET')).toEqual([])
}
const daFoto = (estado: unknown) => (estado as EstadoDoFormulario).foto

describe('pôr', () => {
  it('na notícia nova: guarda a foto tratada, e a notícia aponta para ela', async () => {
    const original = await fotoComDados()
    expect(await criar({ foto: comoJpg(original), foto_descricao: `  ${DESCRICAO}\r\n` })).toBe(
      CRIADA
    )
    expect(ordem).toEqual(['guarda', 'banco POST'])
    const [envio] = pedidos
    const nome = envio!.endereco.split('/').at(-1)
    expect(envio!.endereco).toBe(`/storage/v1/object/fotos-das-noticias/${nome}`)
    expect(gravado()).toEqual({ ...GRAVADA, foto_arquivo: nome, foto_descricao: DESCRICAO })
    expect(envio!.cabecalhos.get('content-type')).toBe('image/webp')
    expect(envio!.cabecalhos.get('cache-control')).toBe('max-age=0')
    expect(envio!.cabecalhos.get('x-upsert')).toBe('false')
    /* O que foi guardado é a versão nova, e não o original. */
    const guardado = envio!.corpo as Buffer
    expect(pedacosDoWebp(guardado)).toEqual(['VP8 '])
    expect(guardado.equals(original)).toBe(false)
    expect(painel.registro).toEqual([])
  })

  it('numa notícia sem foto: nada a apagar', async () => {
    noBanco = null
    expect(await salvar({ foto: await foto(), foto_descricao: DESCRICAO })).toBe(SALVA)
    expect(ordem).toEqual(['banco GET', 'guarda', 'banco PATCH'])
  })

  it('duas vezes a mesma foto: dois nomes, sorteados', async () => {
    const mesma = await foto()
    await criar({ foto: mesma, foto_descricao: DESCRICAO })
    await criar({ foto: mesma, foto_descricao: DESCRICAO })
    expect(new Set(pedidos.map(({ endereco }) => endereco)).size).toBe(2)
  })

  it('"Revisar e publicar" guarda a foto e leva à confirmação', async () => {
    const campos = { foto: await foto(), foto_descricao: DESCRICAO, destino: 'revisar-e-publicar' }
    expect(await criar(campos)).toBe(`/noticias/${ID}/publicar`)
    expect(ordem).toEqual(['guarda', 'banco POST'])
  })
})

describe('trocar e tirar', () => {
  it('trocar: lê a antiga, guarda a nova, grava com a versão e só então apaga a antiga', async () => {
    expect(await salvar({ foto: await foto(), foto_descricao: DESCRICAO })).toBe(SALVA)
    expect(ordem).toEqual(['banco GET', 'guarda', 'banco PATCH', 'apaga'])
    expect(nomesPedidos(pedidos[1]!)).toEqual([ANTIGA])
    expect(painel.pedidos[1]!.busca.get('alterado_em')).toBe(`eq.${VERSAO}`)
    expect(gravado()).toMatchObject({ foto_descricao: DESCRICAO })
    expect((gravado() as { foto_arquivo: string }).foto_arquivo).not.toBe(ANTIGA)
  })

  it('tirar: a notícia fica sem as duas, e o arquivo sai, mesmo com a descrição ainda escrita', async () => {
    const campos = { tirar_foto: 'sim', foto: nenhuma(), foto_descricao: DESCRICAO }
    expect(await salvar(campos)).toBe(SALVA)
    expect(ordem).toEqual(['banco GET', 'banco PATCH', 'apaga'])
    expect(gravado()).toEqual({ ...GRAVADA, foto_arquivo: null, foto_descricao: null })
    expect(nomesPedidos(pedidos[0]!)).toEqual([ANTIGA])
  })

  it('tirar com uma foto nova escolhida: a nova vence', async () => {
    const campos = { tirar_foto: 'sim', foto: await foto(), foto_descricao: DESCRICAO }
    expect(await salvar(campos)).toBe(SALVA)
    expect(ordem).toEqual(['banco GET', 'guarda', 'banco PATCH', 'apaga'])
    expect(gravado()).toMatchObject({ foto_descricao: DESCRICAO })
  })

  it('mudar só a descrição: a foto continua a mesma', async () => {
    expect(await salvar({ foto: nenhuma(), foto_descricao: 'Outra' })).toBe(SALVA)
    expect(gravado()).toEqual({ ...GRAVADA, foto_descricao: 'Outra' })
    expect(pedidos).toEqual([])
  })

  it('sem foto e sem descrição, numa notícia sem foto: só os seis campos', async () => {
    noBanco = null
    expect(await salvar({ foto: nenhuma(), foto_descricao: ' ' })).toBe(SALVA)
    expect(gravado()).toEqual(GRAVADA)
    expect(pedidos).toEqual([])
  })

  /* Com JavaScript, o Next dá este nome ao campo sem foto (busboy e react-server-dom, na versão instalada). */
  it.each(ACOES_QUE_GRAVAM)(
    '%s com o campo vazio chamado "undefined": nenhuma foto',
    async (_, acao) => {
      noBanco = null
      const campos = { foto: new File([], 'undefined'), foto_descricao: '' }
      expect(await acao(campos)).toMatch(/^\/noticias\?aviso=/)
      expect(gravado()).toEqual(GRAVADA)
      expect(tratamento.tratarFoto).not.toHaveBeenCalled()
    }
  )

  it('o arquivo de 0 bytes que alguém escolheu é erro, e não "nenhuma foto"', async () => {
    const estado = await salvar({ foto: new File([], 'foto.jpg'), foto_descricao: DESCRICAO })
    expect(daFoto(estado)?.erros.foto).toBe('Este arquivo não é uma foto JPG, PNG ou WebP.')
    nadaMudou()
  })

  it('sem os campos da foto no pedido: ela fica como está, e nem se pergunta por ela', async () => {
    expect(await salvar({})).toBe(SALVA)
    expect(ordem).toEqual(['banco PATCH'])
    expect(gravado()).toEqual(GRAVADA)
  })
})

describe('o identificador vem só do servidor', () => {
  it.each(ACOES_QUE_GRAVAM)('%s com o de outra foto no pedido: não é lido', async (_, acao) => {
    const forjado = { foto_arquivo: FORJADA, arquivo: FORJADA, fotoArquivo: FORJADA }
    expect(await acao(forjado)).toMatch(/^\/noticias\?aviso=/)
    expect(gravado()).toEqual(GRAVADA)
    await acao({ ...forjado, foto: await foto(), foto_descricao: DESCRICAO })
    expect((gravado() as { foto_arquivo: string }).foto_arquivo).toMatch(/^[0-9a-f-]{36}$/)
    /* Também como texto, no lugar do arquivo. */
    noBanco = null
    await acao({ ...forjado, foto: FORJADA })
    expect(gravado()).toEqual(GRAVADA)
    expect(JSON.stringify([painel.pedidos, pedidos])).not.toContain(FORJADA)
  })
})

describe.each(ACOES_QUE_GRAVAM)('%s: a foto e a descrição, uma com a outra', (qual, acao) => {
  beforeEach(() => void (noBanco = null))

  it('foto sem descrição, ou só com espaços: o erro na descrição', async () => {
    for (const foto_descricao of ['', ' \r\n ']) {
      const estado = await acao({ foto: await foto(), foto_descricao })
      expect(estado).toMatchObject({ aviso: 'invalida', valores: CERTA })
      expect(daFoto(estado)).toEqual({
        descricao: foto_descricao,
        tirar: false,
        erros: { foto: null, foto_descricao: 'Descreva a foto.' },
        escolherDeNovo: true,
        naoGuardada: false,
      })
    }
    nadaMudou()
  })

  it('descrição sem foto: o erro na foto', async () => {
    const estado = await acao({ foto: nenhuma(), foto_descricao: DESCRICAO })
    expect(daFoto(estado)).toEqual({
      descricao: DESCRICAO,
      tirar: false,
      erros: { foto: 'Escolha a foto ou apague a descrição.', foto_descricao: null },
      escolherDeNovo: false,
      naoGuardada: false,
    })
    nadaMudou()
  })

  it('200 caracteres passam, e 201, não', async () => {
    const estado = await acao({ foto: await foto(), foto_descricao: 'x'.repeat(201) })
    expect(daFoto(estado)?.erros).toEqual({ foto: null, foto_descricao: 'Use até 200 caracteres.' })
    nadaMudou()
    /* Um emoji conta um, como no banco. */
    await acao({ foto: await foto(), foto_descricao: '\u{1F98B}'.repeat(200) })
    expect(ordem).toContain('guarda')
  })

  it('todos os erros de uma vez, com o que foi digitado', async () => {
    const campos = { titulo: ' ', foto: comoJpg(SVG), foto_descricao: '' }
    const estado = await acao(campos)
    expect(estado).toMatchObject({
      aviso: 'invalida',
      versao: qual === 'salvar' ? VERSAO : '',
      valores: { ...CERTA, titulo: ' ' },
      erros: { titulo: 'Campo obrigatório.', resumo: null },
      foto: {
        erros: {
          foto: 'Este arquivo não é uma foto JPG, PNG ou WebP.',
          foto_descricao: 'Descreva a foto.',
        },
      },
    })
    nadaMudou()
  })

  it.each([
    ['nao-e-foto', 'Este arquivo não é uma foto JPG, PNG ou WebP.'],
    ['nao-abre', 'Não conseguimos abrir esta foto. Escolha outra.'],
    ['grande-demais', 'Esta foto é grande demais. Escolha uma menor.'],
    ['com-movimento', 'Esta imagem tem movimento. Escolha uma foto parada.'],
  ] as const)('recusada por %s: a frase, e nada é guardado', async (motivo, frase) => {
    vi.mocked(tratamento.tratarFoto).mockResolvedValueOnce({ ok: false, motivo })
    const estado = await acao({ foto: await foto(), foto_descricao: DESCRICAO })
    expect(estado).toMatchObject({ aviso: 'invalida', erros: { titulo: null } })
    expect(daFoto(estado)?.erros).toEqual({ foto: frase, foto_descricao: null })
    nadaMudou()
  })

  /* Q20: o tempo acabou na fila, e ninguém pode culpar a foto por isso. */
  it('sem vez na fila: a frase da foto não guardada, sem erro na foto, e nada é guardado', async () => {
    vi.mocked(tratamento.tratarFoto).mockResolvedValueOnce({ ok: false, motivo: 'sem-vez' })
    const estado = await acao({ foto: await foto(), foto_descricao: DESCRICAO })
    expect(estado).toEqual({
      valores: CERTA,
      versao: qual === 'salvar' ? VERSAO : '',
      erros: estadoDaNoticiaNova('').erros,
      aviso: 'recusada',
      foto: {
        descricao: DESCRICAO,
        tirar: false,
        erros: SEM_ERROS_NA_FOTO,
        escolherDeNovo: true,
        naoGuardada: true,
      },
    })
    nadaMudou()
  })

  it.each([
    ['o título vazio', { titulo: ' ' }, 'Campo obrigatório.', null],
    ['a foto sem descrição', { foto_descricao: '' }, null, 'Descreva a foto.'],
  ])('sem vez na fila, com %s: vem o erro do campo', async (_, campos, titulo, foto_descricao) => {
    vi.mocked(tratamento.tratarFoto).mockResolvedValueOnce({ ok: false, motivo: 'sem-vez' })
    const estado = await acao({ foto: await foto(), foto_descricao: DESCRICAO, ...campos })
    expect(estado).toMatchObject({ aviso: 'invalida', erros: { titulo } })
    expect(daFoto(estado)).toMatchObject({
      erros: { foto: null, foto_descricao },
      escolherDeNovo: true,
      naoGuardada: false,
    })
    nadaMudou()
  })

  it('o tratamento que falha de verdade: nem o original é guardado', async () => {
    const inteira = await lisa(300, 200).jpeg().toBuffer()
    const cortada = comoJpg(inteira.subarray(0, inteira.length / 2))
    const estado = await acao({ foto: cortada, foto_descricao: DESCRICAO })
    expect(daFoto(estado)?.erros.foto).toBe('Não conseguimos abrir esta foto. Escolha outra.')
    nadaMudou()
  })
})

it('na edição de uma notícia com foto, apagar a descrição é um erro', async () => {
  const estado = await salvar({ foto: nenhuma(), foto_descricao: '' })
  expect(daFoto(estado)?.erros).toEqual({ foto: null, foto_descricao: 'Descreva a foto.' })
  nadaMudou()
})

/* D14: o erro da foto diria uma causa falsa a quem não mexeu nela. */
describe('outra pessoa mudou a notícia, e o pedido não traz foto nova', () => {
  const DEPOIS = '2031-06-10T12:05:00.654321+00:00'
  const SENTIDOS = [
    ['tirou a foto', null, DEPOIS, DESCRICAO],
    ['pôs uma foto', ANTIGA, DEPOIS, ''],
    ['mudou só o texto', ANTIGA, DEPOIS, DESCRICAO],
    ['apagou a notícia', null, null, DESCRICAO],
  ] as const
  const digitado = { ...CERTA, titulo: 'Outro título' }
  const daTela = (descricao: string) => ({
    descricao,
    tirar: false,
    erros: SEM_ERROS_NA_FOTO,
    escolherDeNovo: false,
    naoGuardada: false,
  })
  const soLeu = () => {
    expect(ordem).toEqual(['banco GET'])
    expect(painel.pedidos[0]!.busca.get('id')).toBe(`eq.${ID}`)
    expect(depois.tarefas).toEqual([])
  }

  it.each(SENTIDOS)(
    '%s: é conflito, com o texto e a descrição de volta',
    async (_, foto, versao, foto_descricao) => {
      noBanco = foto
      versaoNoBanco = versao
      expect(await salvar({ ...digitado, foto: nenhuma(), foto_descricao })).toEqual({
        valores: digitado,
        versao: VERSAO,
        erros: estadoDaNoticiaNova('').erros,
        aviso: 'conflito',
        foto: daTela(foto_descricao),
      })
      soLeu()
    }
  )

  it.each(SENTIDOS)(
    '%s, com o título vazio: primeiro o erro do título, e nenhum da foto',
    async (_, foto, versao, foto_descricao) => {
      noBanco = foto
      versaoNoBanco = versao
      const estado = await salvar({ titulo: ' ', foto: nenhuma(), foto_descricao })
      expect(estado).toMatchObject({
        aviso: 'invalida',
        versao: VERSAO,
        erros: { titulo: 'Campo obrigatório.', resumo: null },
      })
      expect(daFoto(estado)).toEqual(daTela(foto_descricao))
      soLeu()
    }
  )

  it('depois da leitura: quem recusa é a gravação, com a mesma versão', async () => {
    gravar = async () => Response.json([])
    const estado = await salvar({ foto: nenhuma(), foto_descricao: 'Outra' })
    expect(estado).toMatchObject({ aviso: 'conflito' })
    expect(ordem).toEqual(['banco GET', 'banco PATCH'])
    for (const { busca } of painel.pedidos) expect(busca.get('alterado_em')).toBe(`eq.${VERSAO}`)
  })
})

describe.each(ACOES_QUE_GRAVAM)('%s: nada se faz com o arquivo antes da hora', (_, acao) => {
  const comFoto = async () => {
    const arquivo = await foto()
    const lido = vi.spyOn(File.prototype, 'arrayBuffer')
    return { campos: { foto: arquivo, foto_descricao: DESCRICAO }, lido }
  }
  const ninguemAbriu = (lido: { mock: { calls: unknown[] } }) => {
    expect(tratamento.tratarFoto).not.toHaveBeenCalled()
    expect(lido.mock.calls).toHaveLength(0)
    expect(ordem).toEqual([])
  }

  it('sem sessão: quem responde é a guarda, e o arquivo nem é aberto', async () => {
    const { campos, lido } = await comFoto()
    aparelho.cookies.clear()
    expect(await acao(campos)).toBe('/entrar')
    ninguemAbriu(lido)
  })

  it('conta sem papel: o mesmo', async () => {
    const { campos, lido } = await comFoto()
    Object.assign(painel.ana, { app_metadata: {} })
    expect(await acao(campos)).toBe('/entrar')
    ninguemAbriu(lido)
  })

  it('pelo endereço do site: 404, o mesmo', async () => {
    const { campos, lido } = await comFoto()
    aparelho.cabecalhos = { host: 'liacup.com.br', origin: 'https://liacup.com.br' }
    expect(await acao(campos)).toBe('404')
    ninguemAbriu(lido)
  })

  /* Change painel-de-eventos, D7. */
  it('o serviço de contas sem resposta: o mesmo, e a tela pede para escolher de novo', async () => {
    const { campos, lido } = await comFoto()
    painel.servico.quebrar(async () => new Response('x', { status: 503 }))
    const estado = await acao(campos)
    expect(estado).toMatchObject({ aviso: 'sem-conta' })
    expect(daFoto(estado)).toMatchObject({ descricao: DESCRICAO, escolherDeNovo: true })
    ninguemAbriu(lido)
  })

  it('sem origem: a foto não é aberta, e a tela pede para escolher de novo', async () => {
    const { campos, lido } = await comFoto()
    delete aparelho.cabecalhos.origin
    const estado = await acao(campos)
    expect(estado).toMatchObject({ aviso: 'sem-origem' })
    expect(daFoto(estado)).toMatchObject({ descricao: DESCRICAO, escolherDeNovo: true })
    ninguemAbriu(lido)
  })
})

it('salvar com o identificador malformado: a foto não é aberta', async () => {
  expect(await salvar({ id: 'nova', foto: await foto(), foto_descricao: DESCRICAO })).toMatchObject(
    {
      aviso: 'recusada',
    }
  )
  expect(tratamento.tratarFoto).not.toHaveBeenCalled()
  expect(ordem).toEqual([])
})

/* A tabela do D5. */
describe('o que falha', () => {
  const trocar = async () => salvar({ foto: await foto(), foto_descricao: DESCRICAO })
  const erroDoBanco = (code: string, status: number) => async () =>
    Response.json({ code, message: SEGREDO_DO_ARMAZENAMENTO }, { status })
  const nomeDaNova = () => pedidos[0]!.endereco.split('/').at(-1)

  it.each([
    ['recusado', falhou(403)],
    ['com o serviço fora', falhou(503)],
    ['sem rede', () => Promise.reject(new TypeError(SEGREDO_DO_ARMAZENAMENTO))],
    ['com uma resposta que não é JSON', () => new Response('<html>', { status: 502 })],
  ] as const)('o envio, %s: nada é gravado, e a antiga fica', async (_, envio) => {
    respostas.envio = envio
    for (const [acao, campos] of [
      [salvar, { foto: await foto(), foto_descricao: DESCRICAO }],
      [criar, { foto: await foto(), foto_descricao: DESCRICAO }],
    ] as const) {
      const estado = await acao(campos)
      expect(estado).toMatchObject({ aviso: 'recusada', valores: CERTA })
      expect(daFoto(estado)).toEqual({
        descricao: DESCRICAO,
        tirar: false,
        erros: SEM_ERROS_NA_FOTO,
        escolherDeNovo: true,
        naoGuardada: true,
      })
    }
    expect(ordem).toEqual(['banco GET', 'guarda', 'guarda'])
    expect(painel.registro).toEqual(Array(2).fill('[noticias] foto nao guardada'))
  })

  it('o envio que não responde: para em 5 segundos, e o pedido é cancelado', async () => {
    const campos = { foto: await foto(), foto_descricao: DESCRICAO }
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    respostas.envio = () => new Promise(() => {})
    let visto: unknown = 'esperando'
    void criar(campos).then((resultado) => (visto = resultado))
    await vi.waitUntil(() => ordem.includes('guarda'))
    await vi.advanceTimersByTimeAsync(4_900)
    expect(visto).toBe('esperando')
    await vi.advanceTimersByTimeAsync(200)
    expect(daFoto(visto)).toMatchObject({ naoGuardada: true })
    expect(ordem).toEqual(['guarda', 'cancelado'])
  })

  it.each([
    ['conflito', async () => Response.json([]), 'conflito'],
    ['recusada', erroDoBanco('42501', 403), 'recusada'],
    ['invalida', erroDoBanco('23514', 400), 'recusada'],
  ] as const)(
    'a gravação, com %s: a nova é apagada, e a antiga fica',
    async (_, resposta, aviso) => {
      gravar = resposta
      const estado = await trocar()
      expect(estado).toMatchObject({ aviso, versao: VERSAO })
      expect(daFoto(estado)).toMatchObject({ escolherDeNovo: true, naoGuardada: false })
      expect(ordem).toEqual(['banco GET', 'guarda', 'banco PATCH', 'apaga'])
      expect(nomesPedidos(pedidos[1]!)).toEqual([nomeDaNova()])
    }
  )

  it('ao criar, recusada: a nova é apagada', async () => {
    gravar = erroDoBanco('42501', 403)
    expect(await criar({ foto: await foto(), foto_descricao: DESCRICAO })).toMatchObject({
      aviso: 'recusada',
    })
    expect(ordem).toEqual(['guarda', 'banco POST', 'apaga'])
    expect(nomesPedidos(pedidos[1]!)).toEqual([nomeDaNova()])
  })

  it.each([
    ['com o banco fora', erroDoBanco('PGRST002', 503)],
    ['sem rede', async () => Promise.reject(new TypeError(SEGREDO_DO_ARMAZENAMENTO))],
  ])('a gravação sem resposta, %s: nenhuma das duas é apagada', async (_, resposta) => {
    gravar = resposta
    expect(await trocar()).toMatchObject({ aviso: 'indisponivel' })
    expect(await criar({ foto: await foto(), foto_descricao: DESCRICAO })).toMatchObject({
      aviso: 'sem-confirmacao',
    })
    expect(ordem).toEqual(['banco GET', 'guarda', 'banco PATCH', 'guarda', 'banco POST'])
    expect(depois.tarefas).toHaveLength(1)
  })

  it('tirar sem resposta do banco: a foto fica', async () => {
    gravar = erroDoBanco('PGRST002', 503)
    expect(await salvar({ tirar_foto: 'sim' })).toMatchObject({ aviso: 'indisponivel' })
    expect(ordem).toEqual(['banco GET', 'banco PATCH'])
  })

  it.each([
    ['com erro', falhou(503)],
    ['sem apagar nada, e sem erro', () => Response.json([])],
  ] as const)('apagar, %s: a notícia está salva, e só o registro diz', async (_, apagar) => {
    respostas.apagar = apagar
    expect(await trocar()).toBe(SALVA)
    expect(await salvar({ tirar_foto: 'sim' })).toBe(SALVA)
    gravar = async () => Response.json([])
    expect(await trocar()).toMatchObject({ aviso: 'conflito' })
    expect(painel.registro.filter((linha) => !linha.includes('escrita nao feita'))).toEqual(
      Array(3).fill('[noticias] foto nao apagada')
    )
  })

  it.each<[string, Record<string, string>, boolean]>([
    ['trocar', { foto_descricao: DESCRICAO }, true],
    ['tirar', { tirar_foto: 'sim' }, false],
  ])('%s sem conseguir ler a foto de agora: nada é guardado', async (_, campos, comFoto) => {
    painel.bancoResponde(erroDoBanco('PGRST002', 503))
    const estado = await salvar(comFoto ? { ...campos, foto: await foto() } : campos)
    expect(estado).toMatchObject({ aviso: 'indisponivel', valores: CERTA, versao: VERSAO })
    expect(daFoto(estado)).toEqual({
      descricao: campos.foto_descricao ?? '',
      tirar: 'tirar_foto' in campos,
      erros: SEM_ERROS_NA_FOTO,
      escolherDeNovo: comFoto,
      naoGuardada: false,
    })
    expect(pedidos).toEqual([])
    expect(painel.pedidos.map(({ metodo }) => metodo)).toEqual(['GET'])
    expect(depois.tarefas).toEqual([])
  })

  /* A frase é a de "O banco não responde" (spec painel-de-noticias): sem confirmação, com a versão salva. */
  it.each([
    ['com o banco fora', erroDoBanco('PGRST002', 503), DESCRICAO],
    ['com o banco fora, sem descrição', erroDoBanco('PGRST002', 503), ''],
    ['sem rede', async () => Promise.reject(new TypeError(SEGREDO_DO_ARMAZENAMENTO)), DESCRICAO],
  ])(
    'salvar o texto sem conseguir ler a foto de agora, %s: nada é gravado nem apagado, e tudo volta à tela',
    async (_, resposta, descricao) => {
      painel.bancoResponde(resposta)
      expect(await salvar({ foto: nenhuma(), foto_descricao: descricao })).toEqual({
        valores: CERTA,
        versao: VERSAO,
        erros: estadoDaNoticiaNova('').erros,
        aviso: 'indisponivel',
        foto: {
          descricao,
          tirar: false,
          erros: SEM_ERROS_NA_FOTO,
          escolherDeNovo: false,
          naoGuardada: false,
        },
      })
      expect(pedidos).toEqual([])
      expect(painel.pedidos.map(({ metodo }) => metodo)).toEqual(['GET'])
      expect(depois.tarefas).toEqual([])
    }
  )

  it('o texto salva no envio seguinte, com a mesma versão, quando o banco volta', async () => {
    painel.bancoResponde(erroDoBanco('PGRST002', 503))
    const { versao } = (await salvar({ foto_descricao: DESCRICAO })) as EstadoDoFormulario
    painel.bancoResponde(async () =>
      painel.pedidos.at(-1)!.metodo === 'GET'
        ? Response.json([{ foto_arquivo: ANTIGA }])
        : Response.json([{ id: ID, alterado_em: VERSAO }])
    )
    expect(await salvar({ foto_descricao: DESCRICAO, versao })).toBe(SALVA)
  })
})

describe('os arquivos sem dono', () => {
  const HORA = 3_600_000
  const AGORA = Date.parse('2031-06-10T12:00:00Z')
  const nome = (n: number) => `${String(n).padStart(8, '0')}-0000-4000-8000-000000000000`
  const arquivo = (n: number, horas: number) => ({
    id: nome(n),
    name: nome(n),
    created_at: new Date(AGORA - horas * HORA).toISOString(),
  })
  /** O armazenamento com estes arquivos, do mais velho para o mais novo, e o banco com estes em uso. */
  const comArquivos = (arquivos: ReturnType<typeof arquivo>[], emUso: string[] = []) => {
    const lista = arquivos.toSorted((a, b) => a.created_at.localeCompare(b.created_at))
    respostas.listar = ({ corpo }) => {
      const { limit, offset, sortBy } = corpo as Record<'limit' | 'offset', number> & {
        sortBy: unknown
      }
      expect(sortBy).toEqual({ column: 'created_at', order: 'asc' })
      return Response.json(lista.slice(offset, offset + limit))
    }
    painel.bancoResponde(async () => {
      const pedida = painel.pedidos.at(-1)!.busca.get('foto_arquivo') ?? ''
      return Response.json(
        emUso.filter((n) => pedida.includes(n)).map((foto_arquivo) => ({ foto_arquivo }))
      )
    })
  }
  const apagados = () => pedidos.filter(({ metodo }) => metodo === 'DELETE').flatMap(nomesPedidos)

  it('só depois de salvar uma foto, e só depois da resposta', async () => {
    await criar({})
    await salvar({ foto_descricao: 'Outra' })
    await salvar({ tirar_foto: 'sim' })
    expect(await criar({ foto: await foto(), foto_descricao: '' })).toMatchObject({
      aviso: 'invalida',
    })
    /* As duas de salvar são o aviso ao site (publicar-noticias, D5). */
    expect(depois.tarefas).toHaveLength(2)
    ordem = []
    await criar({ foto: await foto(), foto_descricao: DESCRICAO })
    expect(depois.tarefas).toHaveLength(3)
    expect(ordem).toEqual(['guarda', 'banco POST'])
    await depois.tarefas[2]!()
    expect(ordem).toEqual(['guarda', 'banco POST', 'lista'])
  })

  it('apaga os com mais de 24 horas que nenhuma notícia usa, e mais nenhum', async () => {
    comArquivos(
      [arquivo(1, 48), arquivo(2, 25), arquivo(3, 24), arquivo(4, 23), arquivo(5, 0)],
      [nome(1)]
    )
    await apagarFotosSemDono(AGORA)
    expect(apagados()).toEqual([nome(2)])
    /* Pergunta pelo uso em qualquer situação: nada de `publicado` nem de `arquivado`. */
    expect([...painel.pedidos[0]!.busca.keys()].sort()).toEqual(['foto_arquivo', 'select'])
    expect(painel.registro).toEqual([])
  })

  it('no máximo 20 de cada vez, os mais velhos', async () => {
    comArquivos(Array.from({ length: 30 }, (_, n) => arquivo(n, 100 - n)))
    await apagarFotosSemDono(AGORA)
    expect(apagados()).toEqual(Array.from({ length: 20 }, (_, n) => nome(n)))
  })

  it('acha os sem dono também atrás de uma página inteira de fotos em uso', async () => {
    const emUso = Array.from({ length: 100 }, (_, n) => arquivo(n, 500 - n))
    comArquivos(
      [...emUso, arquivo(200, 30), arquivo(201, 1)],
      emUso.map(({ name }) => name)
    )
    await apagarFotosSemDono(AGORA)
    expect(apagados()).toEqual([nome(200)])
  })

  it('sem data que se leia, o arquivo fica', async () => {
    comArquivos([{ ...arquivo(1, 48), created_at: '' }])
    await apagarFotosSemDono(AGORA)
    expect(ordem).toEqual(['lista'])
  })

  it.each([
    ['listar', () => void (respostas.listar = falhou(503))],
    ['saber o que está em uso', () => painel.bancoResponde(erro503)],
    ['apagar', () => void (respostas.apagar = falhou(503))],
    ['apagar, com um que ficou', () => void (respostas.apagar = () => Response.json([]))],
  ])('sem conseguir %s: uma linha fixa no registro', async (oQue, quebrar) => {
    comArquivos([arquivo(1, 48)])
    quebrar()
    await apagarFotosSemDono(AGORA)
    if (!oQue.startsWith('apagar')) expect(apagados()).toEqual([])
    expect(painel.registro.filter((linha) => !linha.includes('leitura indisponivel'))).toEqual([
      '[noticias] fotos sem dono nao apagadas',
    ])
  })
  const erro503 = async () => Response.json({ message: SEGREDO_DO_ARMAZENAMENTO }, { status: 503 })

  it('a limpeza que não consegue nem começar não diz à pessoa que a foto não foi salva', async () => {
    depois.quebra = true
    expect(await criar({ foto: await foto(), foto_descricao: DESCRICAO })).toBe(CRIADA)
    expect(painel.registro).toEqual(['[noticias] fotos sem dono nao apagadas'])
  })
})

it('a foto que chega ao armazenamento abre, com a cor certa', async () => {
  await criar({ foto: await foto(), foto_descricao: DESCRICAO })
  const guardado = pedidos[0]!.corpo as Buffer
  expect(await sharp(guardado).metadata()).toMatchObject({ format: 'webp', width: 60, height: 40 })
  expect((await corEm(guardado, 5, 5))[0]).toBeGreaterThan(150)
})
