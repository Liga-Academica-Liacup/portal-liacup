// @vitest-environment node
/*
 * ENVIAR, PUBLICAR, TIRAR DO AR E DESCARTAR O EDITAL (change edital-como-arquivo, D3 e D8), com as bibliotecas de verdade e o
 * banco falso de tests/edital-falso.ts. O que se confere é a ordem dos pedidos, o que fica na linha e no armazenamento, e o
 * aviso ao site. O banco de verdade está em tests/banco/edital-do-painel.test.ts.
 */
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  aparelho,
  desmontarPainelFalso,
  resultadoDe,
  SEGREDOS,
} from '../../../tests/banco-da-sessao-falso'
import { arquivoDe, comPeso, pdf } from '../../../tests/banco/pdfs-gerados'
import {
  DO_ARMAZENAMENTO,
  montarEditalFalso,
  recusaDoArmazenamento,
  recusaDoBanco,
  VAZIA,
} from '../../../tests/edital-falso'
import * as acoes from './acoes'
import { ERRO_DO_NUMERO, ERROS_DO_ARQUIVO } from './conteudo'
import { apagarEditaisSemDono } from './dados-do-arquivo'
import { estadoInicialDoEnvio } from './regras'

vi.mock(
  'next/headers',
  async () => (await import('../../../tests/banco-da-sessao-falso')).cabecalhosDoNext
)
const doNext = vi.hoisted(() => ({
  avisos: [] as unknown[][],
  depois: [] as (() => Promise<void>)[],
  telasRenovadas: 0,
}))
vi.mock('next/cache', () => ({
  unstable_cache: <T>(funcao: T) => funcao,
  updateTag: (...pedido: unknown[]) => void doNext.avisos.push(['updateTag', ...pedido]),
  revalidateTag: (...pedido: unknown[]) => void doNext.avisos.push(['revalidateTag', ...pedido]),
  refresh: () => void (doNext.telasRenovadas += 1),
}))
vi.mock('next/server', async (original) => ({
  ...(await original<typeof import('next/server')>()),
  connection: async () => {},
  after: (tarefa: () => Promise<void>) => void doNext.depois.push(tarefa),
}))

const nome = (final: string) => `aaaaaaaa-0000-4000-8000-0000000000${final}`
const [NO_SITE, A_ESPERA] = [nome('01'), nome('02')]
const DO_SITE = { numero: '02/2026', arquivo: NO_SITE, tamanho: 12 }
const DA_ESPERA = { espera_numero: '03/2026', espera_arquivo: A_ESPERA, espera_tamanho: 13 }
const CHEIA = { ...DO_SITE, ...DA_ESPERA }
const NOME_DO_APARELHO = 'nome-do-aparelho.pdf'

let falso: ReturnType<typeof montarEditalFalso>
let barrados = 0

beforeEach(() => {
  doNext.avisos = []
  doNext.depois = []
  doNext.telasRenovadas = 0
  falso = montarEditalFalso()
  falso.painel.entrar()
  const criado = new Date().toISOString()
  for (const arquivo of [NO_SITE, A_ESPERA])
    falso.arquivos.set(arquivo, { bytes: Buffer.from(arquivo), criado })
  falso.mudarALinha(CHEIA)
})
afterEach(() => {
  expect(falso.pedidos.filter(({ quem }) => quem !== 'sessao')).toEqual([])
  const registro = falso.painel.registro.join('\n')
  expect(registro).not.toMatch(SEGREDOS)
  expect(registro).not.toContain(DO_ARMAZENAMENTO)
  expect(registro).not.toContain(NOME_DO_APARELHO)
  expect(registro).not.toMatch(/[0-9a-f]{8}-[0-9a-f]{4}-|\d\d\/20\d\d/)
  desmontarPainelFalso()
})
afterAll(() => {
  process.stdout.write(`Ações do edital: 4, ${barrados} envios barrados sem pedido nenhum\n`)
})

type Campos = Record<string, string | File>
const formularioCom = (campos: Campos) => {
  const formulario = new FormData()
  for (const [campo, valor] of Object.entries(campos)) formulario.set(campo, valor)
  return formulario
}
const guardados = () => [...falso.arquivos.keys()].sort()
const novoDe = (velhos: readonly string[]) => guardados().filter((um) => !velhos.includes(um))
const nadaMudou = () => {
  expect(falso.linha).toEqual(CHEIA)
  expect(guardados()).toEqual([NO_SITE, A_ESPERA])
  expect(doNext.avisos).toEqual([])
}
const nadaFoiPedido = () => {
  expect(falso.pedidos).toEqual([])
  nadaMudou()
  barrados += 1
}

const enviarPdf = (campos: Campos = {}) =>
  resultadoDe(
    acoes.enviarEdital(
      estadoInicialDoEnvio('do navegador'),
      formularioCom({
        numero: '04/2026',
        arquivo: arquivoDe(pdf(), NOME_DO_APARELHO),
        versao: falso.versao(),
        ...campos,
      })
    )
  )

const AVISO_CONFIRMADO = [['updateTag', 'edital']]
const AVISO_SEM_CONFIRMACAO = [['revalidateTag', 'edital:sem-confirmacao', 'max']]

const ACOES = [
  {
    nome: 'enviar',
    chamar: (campos: Campos) => enviarPdf(campos),
    /* `NOVO` no lugar do nome sorteado. */
    linha: {
      ...DO_SITE,
      espera_numero: '04/2026',
      espera_arquivo: 'NOVO',
      espera_tamanho: pdf().length,
    },
    ordem: ['lê a linha', 'guarda', 'grava', 'apaga'],
    sai: A_ESPERA,
    destino: '/processo-seletivo/publicar',
    semApagar: '/processo-seletivo/publicar',
    avisaOSite: false,
    guarda: true,
  },
  {
    nome: 'publicar',
    chamar: (campos: Campos) =>
      resultadoDe(acoes.publicarEdital(formularioCom({ versao: falso.versao(), ...campos }))),
    linha: { ...VAZIA, numero: '03/2026', arquivo: A_ESPERA, tamanho: 13 },
    ordem: ['lê a linha', 'grava', 'apaga'],
    sai: NO_SITE,
    destino: '/processo-seletivo?aviso=publicado',
    semApagar: '/processo-seletivo?aviso=publicado-sem-apagar',
    avisaOSite: true,
    guarda: false,
  },
  {
    nome: 'tirar do ar',
    chamar: (campos: Campos) =>
      resultadoDe(acoes.tirarEditalDoAr(formularioCom({ versao: falso.versao(), ...campos }))),
    linha: { ...VAZIA, ...DA_ESPERA },
    ordem: ['lê a linha', 'grava', 'apaga'],
    sai: NO_SITE,
    destino: '/processo-seletivo?aviso=fora-do-ar',
    semApagar: '/processo-seletivo?aviso=fora-do-ar-sem-apagar',
    avisaOSite: true,
    guarda: false,
  },
  {
    nome: 'descartar',
    chamar: (campos: Campos) =>
      resultadoDe(acoes.descartarEdital(formularioCom({ versao: falso.versao(), ...campos }))),
    linha: { ...VAZIA, ...DO_SITE },
    ordem: ['lê a linha', 'grava', 'apaga'],
    sai: A_ESPERA,
    destino: '/processo-seletivo?aviso=descartado',
    semApagar: '/processo-seletivo?aviso=descartado-sem-apagar',
    avisaOSite: false,
    guarda: false,
  },
]

it('são as quatro, e nenhuma outra', () => {
  expect(Object.keys(acoes).sort()).toEqual([
    'descartarEdital',
    'enviarEdital',
    'publicarEdital',
    'tirarEditalDoAr',
  ])
})

describe.each(ACOES)('$nome', (acao) => {
  const { chamar, sai } = acao
  const tela = (aviso: string) => `/processo-seletivo?aviso=${aviso}`
  /** O que não foi feito com certeza volta ao formulário, ao enviar, ou à tela, nas outras. */
  const naoFeito = acao.guarda
    ? expect.objectContaining({ aviso: 'recusada', numero: '04/2026' })
    : tela('nao-feito')

  it('dá certo: grava, só depois apaga o que saiu, e leva ao lugar certo', async () => {
    expect(await chamar({})).toBe(acao.destino)
    const novos = novoDe([NO_SITE, A_ESPERA])
    const linha = JSON.parse(JSON.stringify(falso.linha).replace(novos[0] ?? 'nenhum', 'NOVO'))
    expect(linha).toEqual(acao.linha)
    expect(falso.ordem()).toEqual(acao.ordem)
    expect(novos).toHaveLength(acao.guarda ? 1 : 0)
    expect(guardados()).not.toContain(sai)
    expect(falso.arquivos.size).toBe(acao.guarda ? 2 : 1)
    expect(doNext.avisos).toEqual(acao.avisaOSite ? AVISO_CONFIRMADO : [])
    expect(falso.painel.registro).toEqual([])
  })

  it('na prévia, tudo fica em /painel', async () => {
    vi.stubEnv('VERCEL_ENV', 'preview')
    aparelho.cabecalhos = { host: 'previa.vercel.app', origin: 'https://previa.vercel.app' }
    expect(await chamar({})).toBe(`/painel${acao.destino}`)
  })

  it.each<[string, () => void, string]>([
    ['sem sessão', () => aparelho.cookies.clear(), '/entrar'],
    ['sem o papel', () => void Object.assign(falso.painel.ana, { app_metadata: {} }), '/entrar'],
    [
      'com o serviço de contas fora',
      () => falso.painel.servico.quebrar(async () => new Response('x', { status: 503 })),
      '/entrar',
    ],
    [
      'pelo endereço do site',
      () => {
        aparelho.cabecalhos = { host: 'liacup.com.br', origin: 'https://liacup.com.br' }
      },
      '404',
    ],
    ['com o painel desligado', () => vi.stubEnv('PAINEL_PUBLICADO', 'false'), '404'],
    [
      'sem sessão, sem origem e malformado',
      () => {
        aparelho.cookies.clear()
        delete aparelho.cabecalhos.origin
      },
      '/entrar',
    ],
  ])('a guarda, %s: nada é pedido nem muda', async (_, preparar, destino) => {
    preparar()
    expect(await chamar({ versao: 'x' })).toBe(destino)
    nadaFoiPedido()
  })

  it('sem origem, ou com a versão malformada: nada é pedido nem muda', async () => {
    for (const versao of ['', 'now', `${falso.versao()}x`]) {
      expect(await chamar({ versao }), versao).toEqual(naoFeito)
      nadaFoiPedido()
    }
    delete aparelho.cabecalhos.origin
    expect(await chamar({})).toEqual(naoFeito)
    nadaFoiPedido()
  })

  it('com a versão antiga: nada muda, e a tela mostra como está', async () => {
    const versao = falso.versao()
    falso.mudarALinha({})
    expect(await chamar({ versao })).toBe(tela('mudou-antes'))
    expect(falso.ordem()).toEqual(['lê a linha'])
    nadaMudou()
  })

  it('outra pessoa muda entre a leitura e a gravação: nada muda, e o que se enviou é apagado', async () => {
    falso.provocar(({ oQue }) => {
      if (oQue === 'grava') falso.mudarALinha({})
      return undefined
    })
    expect(await chamar({})).toBe(tela('mudou-antes'))
    nadaMudou()
  })

  it('a leitura da linha falha: nada muda', async () => {
    falso.provocar(({ oQue }) => (oQue === 'lê a linha' ? recusaDoBanco(503, 'x') : undefined))
    expect(await chamar({})).toEqual(naoFeito)
    expect(falso.ordem()).toEqual(['lê a linha'])
    nadaMudou()
  })

  it.each([
    ['sem permissão', 403, '42501'],
    ['com a sessão que acabou', 401, 'PGRST303'],
    ['por uma restrição', 400, '23514'],
  ])('a gravação recusada %s: nada muda, e o que se enviou é apagado', async (_, status, code) => {
    falso.provocar(({ oQue }) => (oQue === 'grava' ? recusaDoBanco(status, code) : undefined))
    expect(await chamar({})).toEqual(naoFeito)
    nadaMudou()
  })

  it.each([
    ['e não gravou', () => recusaDoBanco(503, 'PGRST002'), false],
    ['mas gravou', () => 'perde' as const, true],
  ])(
    'a gravação que não respondeu, %s: nada é apagado, e a tela pede para conferir',
    async (_, resposta, gravou) => {
      falso.provocar(({ oQue }) => (oQue === 'grava' ? resposta() : undefined))
      expect(await chamar({})).toBe(tela('sem-confirmacao'))
      expect(falso.ordem()).not.toContain('apaga')
      expect(guardados()).toEqual(expect.arrayContaining([NO_SITE, A_ESPERA]))
      expect(novoDe([NO_SITE, A_ESPERA])).toHaveLength(acao.guarda ? 1 : 0)
      if (!gravou) expect(falso.linha).toEqual(CHEIA)
      else expect(falso.linha).not.toEqual(CHEIA)
      expect(doNext.avisos).toEqual(acao.avisaOSite ? AVISO_SEM_CONFIRMACAO : [])
    }
  )

  it.each([
    ['responde com erro', () => recusaDoArmazenamento(503)],
    ['não apaga e não diz', () => Response.json([])],
  ])('o apagar que %s: a mudança vale, e o arquivo sobra', async (_, resposta) => {
    falso.provocar(({ oQue }) => (oQue === 'apaga' ? resposta() : undefined))
    expect(await chamar({})).toBe(acao.semApagar)
    expect(falso.linha).not.toEqual(CHEIA)
    expect(guardados()).toContain(sai)
    expect(falso.painel.registro).toEqual(['[edital] arquivo nao apagado'])
    expect(doNext.avisos).toEqual(acao.avisaOSite ? AVISO_CONFIRMADO : [])
  })
})

/* Sem o `refresh`, dois avisos iguais seguidos deixam o navegador com a tela velha. Quem prova isso é o a-edital.painel.ts. */
it('todo desvio para a tela do edital a renova, dê certo ou não, e nenhum outro', async () => {
  const renovou = async (chamar: () => Promise<unknown>) => {
    doNext.telasRenovadas = 0
    const visto = await chamar()
    return [visto, doNext.telasRenovadas]
  }
  const tela = (aviso: string) => `/processo-seletivo?aviso=${aviso}`
  const velha = falso.versao()
  falso.mudarALinha({})
  for (const { nome: qual, chamar } of ACOES)
    expect(await renovou(() => chamar({ versao: velha })), qual).toEqual([tela('mudou-antes'), 1])
  for (const { nome: qual, chamar, destino } of ACOES) {
    falso.mudarALinha(CHEIA)
    const renova = destino.includes('?aviso=') ? 1 : 0
    expect((await renovou(() => chamar({})))[1], qual).toBe(renova)
  }
  expect((await renovou(() => enviarPdf({ numero: 'x' })))[1], 'com erro no campo').toBe(0)
})

describe('o que não vale para o estado de agora', () => {
  it.each([
    ['publicar', 1, DO_SITE],
    ['tirar do ar', 2, DA_ESPERA],
    ['descartar', 3, DO_SITE],
  ] as const)('%s', async (_, qual, linha) => {
    falso.mudarALinha({ ...VAZIA, ...linha })
    expect(await ACOES[qual]!.chamar({})).toBe('/processo-seletivo?aviso=nao-vale')
    expect(falso.ordem()).toEqual(['lê a linha'])
    expect(falso.linha).toEqual({ ...VAZIA, ...linha })
    expect(guardados()).toEqual([NO_SITE, A_ESPERA])
    expect(doNext.avisos).toEqual([])
  })

  it('sem nada a apagar: publicar o primeiro, e enviar sem outro à espera', async () => {
    falso.mudarALinha({ ...VAZIA, ...DA_ESPERA })
    expect(await ACOES[1]!.chamar({})).toBe('/processo-seletivo?aviso=publicado')
    expect(await ACOES[0]!.chamar({})).toBe('/processo-seletivo/publicar')
    expect(falso.ordem()).not.toContain('apaga')
  })
})

describe('o envio', () => {
  const estado = (erros: { numero?: string; arquivo?: string }, numero: string) => ({
    numero,
    versao: falso.versao(),
    erros: { numero: null, arquivo: null, ...erros },
    aviso: 'invalida',
  })

  it('guarda os bytes como vieram, com nome sorteado, tipo PDF e sem o nome do aparelho', async () => {
    await enviarPdf()
    const [novo] = novoDe([NO_SITE, A_ESPERA])
    expect(novo).toMatch(/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/)
    expect(falso.arquivos.get(novo!)!.bytes.equals(pdf())).toBe(true)
    const envio = falso.pedidos.find(({ oQue }) => oQue === 'guarda')!
    expect(envio.cabecalhos.get('content-type')).toBe('application/pdf')
    expect(envio.cabecalhos.get('cache-control')).toBe('max-age=0')
    const tudo = falso.pedidos.map(({ caminho, cabecalhos, corpo }) => [
      caminho,
      [...cabecalhos],
      corpo instanceof Uint8Array ? '' : corpo,
    ])
    expect(JSON.stringify(tudo)).not.toContain(NOME_DO_APARELHO)
  })

  it('número e arquivo errados: os dois erros de uma vez, e o que foi digitado volta', async () => {
    expect(await enviarPdf({ numero: ' 4/26 ', arquivo: new File([], '') })).toEqual(
      estado({ numero: ERRO_DO_NUMERO, arquivo: ERROS_DO_ARQUIVO['sem-arquivo'] }, '4/26')
    )
    nadaFoiPedido()
  })

  it.each([
    ['vazio', arquivoDe('')],
    ['grande-demais', arquivoDe(comPeso(3_670_017))],
    ['nao-e-pdf', arquivoDe('texto')],
    ['cortado', arquivoDe(pdf().subarray(0, -40))],
    ['com-programa', arquivoDe(pdf({ catalogo: '/JS(x)' }))],
    ['com-protecao', arquivoDe(pdf({ trailer: '/Encrypt 5 0 R' }))],
  ] as const)('%s: a frase dele, e nada é guardado', async (motivo, arquivo) => {
    expect(await enviarPdf({ arquivo })).toEqual(
      estado({ arquivo: ERROS_DO_ARQUIVO[motivo] }, '04/2026')
    )
    nadaFoiPedido()
  })

  it('no limite do peso, passa', async () => {
    expect(await enviarPdf({ arquivo: arquivoDe(comPeso(3_670_016)) })).toBe(
      '/processo-seletivo/publicar'
    )
    expect(falso.linha.espera_tamanho).toBe(3_670_016)
  })

  it('o armazenamento que não guarda: nada é gravado, e o de antes continua', async () => {
    falso.provocar(({ oQue }) => (oQue === 'guarda' ? recusaDoArmazenamento(503) : undefined))
    expect(await enviarPdf()).toMatchObject({ aviso: 'recusada', numero: '04/2026' })
    expect(falso.ordem()).toEqual(['lê a linha', 'guarda'])
    expect(falso.painel.registro).toEqual(['[edital] arquivo nao guardado'])
    nadaMudou()
  })

  it('campos a mais no pedido não valem nada', async () => {
    await enviarPdf({ arquivo_nome: nome('77'), espera_arquivo: nome('77'), tamanho: '1' })
    expect(JSON.stringify(falso.linha)).not.toContain(nome('77'))
    expect(falso.linha.espera_tamanho).toBe(pdf().length)
  })
})

describe('a limpeza', () => {
  const HORA = 60 * 60 * 1000
  const orfao = nome('55')
  beforeEach(() => {
    falso.arquivos.set(orfao, { bytes: Buffer.from('x'), criado: new Date().toISOString() })
  })

  /** O que ficou para depois da resposta: a limpeza e o segundo aviso ao site. */
  const fazerODepois = async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    const tarefas = doNext.depois.splice(0).map((tarefa) => tarefa())
    await vi.runAllTimersAsync()
    await Promise.all(tarefas)
  }
  const envelhecer = () => {
    const criado = new Date(Date.now() - 25 * HORA).toISOString()
    for (const guardado of falso.arquivos.values()) guardado.criado = criado
  }

  it.each(ACOES)(
    'depois de $nome: sai o velho sem dono, e nunca o do site nem o da espera',
    async ({ chamar, destino }) => {
      envelhecer()
      expect(await chamar({})).toBe(destino)
      expect(falso.ordem(), 'só depois da resposta').not.toContain('lista')
      /* Os que ficaram também são velhos: quem os segura é a linha. */
      envelhecer()
      await fazerODepois()
      const emUso = [falso.linha.arquivo, falso.linha.espera_arquivo].filter((um) => um !== null)
      expect(emUso.length).toBeGreaterThan(0)
      expect(guardados()).toEqual(emUso.sort())
    }
  )

  it('lê a linha na hora em que roda, e não a de quando o passo foi dado', async () => {
    envelhecer()
    await ACOES[3]!.chamar({})
    /* Outra pessoa pôs o arquivo em uso antes de a limpeza rodar. */
    falso.mudarALinha({ ...DA_ESPERA, espera_arquivo: orfao })
    await fazerODepois()
    expect(guardados()).toEqual([NO_SITE, orfao])
    expect(
      falso.ordem().filter((um) => um === 'apaga'),
      'nem pediu'
    ).toHaveLength(1)
  })

  it('o que é de agora fica, e o passo que não gravou não a pede', async () => {
    await ACOES[2]!.chamar({})
    await fazerODepois()
    expect(falso.ordem()).toContain('lista')
    expect(guardados(), 'é de agora').toContain(orfao)

    falso.pedidos.length = 0
    envelhecer()
    await enviarPdf({ numero: 'x' })
    for (const resposta of [() => recusaDoBanco(403, '42501'), () => 'perde' as const])
      for (const { chamar } of ACOES) {
        falso.provocar(({ oQue }) => (oQue === 'grava' ? resposta() : undefined))
        falso.mudarALinha(CHEIA)
        await chamar({})
      }
    await fazerODepois()
    expect(falso.ordem()).toContain('grava')
    expect(falso.ordem()).not.toContain('lista')
  })

  it('apaga o sem dono de mais de 24 horas, e nunca os dois da linha', async () => {
    await apagarEditaisSemDono(Date.now() + 23 * HORA)
    expect(guardados()).toContain(orfao)
    await apagarEditaisSemDono(Date.now() + 25 * HORA)
    expect(guardados()).toEqual([NO_SITE, A_ESPERA])
    expect(falso.pedidos.at(-1)!.corpo).toEqual({ prefixes: [orfao] })
  })

  it('sem a linha, nada se apaga', async () => {
    falso.provocar(({ oQue }) => (oQue === 'lê a linha' ? Response.json([]) : undefined))
    await apagarEditaisSemDono(Date.now() + 25 * HORA)
    expect(falso.ordem()).not.toContain('apaga')
    expect(falso.painel.registro).toEqual(['[edital] arquivos sem dono nao apagados'])
  })
})
